import { jsPDF } from 'jspdf'
import type { PatientInfo } from '../../types/upload'

async function imageToEmbed(url: string): Promise<{ dataUrl: string; fmt: 'PNG' | 'JPEG' }> {
  if (url.startsWith('data:image')) {
    const fmt = url.includes('image/png') ? 'PNG' : 'JPEG'
    return { dataUrl: url, fmt }
  }
  const res = await fetch(url, { mode: 'cors' })
  if (!res.ok) throw new Error('Could not load image for PDF')
  const blob = await res.blob()
  const fmt: 'PNG' | 'JPEG' = blob.type.includes('png') ? 'PNG' : 'JPEG'
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
  return { dataUrl, fmt }
}

function fillPageBg(doc: jsPDF, pageW: number, pageH: number) {
  doc.setFillColor(10, 15, 28)
  doc.rect(0, 0, pageW, pageH, 'F')
}

function ensureY(doc: jsPDF, y: number, neededMm: number, pageW: number, pageH: number, margin: number): number {
  if (y + neededMm > pageH - margin) {
    doc.addPage()
    fillPageBg(doc, pageW, pageH)
    return margin + 12
  }
  return y
}

export interface ReportPdfInput {
  patient?: PatientInfo | null
  imageUrl: string
  category: string
  categoryLabel: string
  confidence: number
  stage: string | null
  heatmapUrl: string | null
  summaryText: string
}

export async function generateReportPdf({
  patient,
  imageUrl,
  category,
  categoryLabel,
  confidence,
  stage,
  heatmapUrl,
  summaryText,
}: ReportPdfInput): Promise<void> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  const margin = 14
  let y = 22

  fillPageBg(doc, pageW, pageH)

  doc.setTextColor(0, 245, 255)
  doc.setFontSize(16)
  doc.text('Blood smear analysis report', margin, y)
  y += 10

  if (patient) {
    doc.setTextColor(200, 210, 230)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('Patient information', margin, y)
    y += 6
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    const rows: string[] = [
      `Name: ${patient.fullName}`,
      `Patient ID: ${patient.patientId}`,
      `Age: ${patient.age} years`,
      `Gender: ${patient.gender}`,
      `Blood group: ${patient.bloodGroup}`,
      `Contact: ${patient.contactNumber}`,
      `Hospital / laboratory: ${patient.hospitalName}`,
      `Test date: ${patient.testDate}`,
    ]
    if (patient.doctorName) rows.push(`Doctor: ${patient.doctorName}`)
    for (const line of rows) {
      y = ensureY(doc, y, 8, pageW, pageH, margin)
      doc.text(line, margin, y)
      y += 5.5
    }
    if (patient.symptomsNotes) {
      y = ensureY(doc, y, 20, pageW, pageH, margin)
      const noteLines = doc.splitTextToSize(`Symptoms / notes: ${patient.symptomsNotes}`, pageW - margin * 2)
      doc.text(noteLines, margin, y)
      y += Math.min(24, noteLines.length * 4.2) + 2
    }
    doc.setDrawColor(70, 85, 110)
    y = ensureY(doc, y, 6, pageW, pageH, margin)
    doc.line(margin, y, pageW - margin, y)
    y += 8
  }

  doc.setTextColor(0, 245, 255)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  y = ensureY(doc, y, 10, pageW, pageH, margin)
  doc.text('Analysis results', margin, y)
  y += 8
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(200, 210, 230)
  doc.text(`Predicted class: ${category} — ${categoryLabel}`, margin, y)
  y += 6
  doc.text(`Confidence: ${confidence}%`, margin, y)
  y += 6
  doc.text(
    `Stage / severity: ${stage && stage.trim() ? stage : 'Stage information not provided'}`,
    margin,
    y,
  )
  y += 8

  doc.setTextColor(148, 163, 184)
  doc.setFontSize(8)
  const summaryLines = doc.splitTextToSize(summaryText, pageW - margin * 2)
  for (const line of summaryLines) {
    y = ensureY(doc, y, 5, pageW, pageH, margin)
    doc.text(line, margin, y)
    y += 3.6
  }
  y += 6

  const imgW = (pageW - margin * 2 - 4) / 2
  const imgH = 62
  y = ensureY(doc, y, imgH + 16, pageW, pageH, margin)

  try {
    const { dataUrl, fmt } = await imageToEmbed(imageUrl)
    doc.setTextColor(180, 190, 210)
    doc.setFontSize(9)
    doc.text('Uploaded image', margin, y)
    doc.addImage(dataUrl, fmt, margin, y + 2, imgW, imgH, undefined, 'FAST')
  } catch {
    doc.setTextColor(248, 113, 113)
    doc.setFontSize(9)
    doc.text('Uploaded image could not be embedded (CORS).', margin, y + 4)
  }

  if (heatmapUrl) {
    try {
      const { dataUrl, fmt } = await imageToEmbed(heatmapUrl)
      doc.setTextColor(180, 190, 210)
      doc.setFontSize(9)
      doc.text('Grad-CAM / saliency', margin + imgW + 8, y)
      doc.addImage(dataUrl, fmt, margin + imgW + 8, y + 2, imgW, imgH, undefined, 'FAST')
    } catch {
      doc.setTextColor(248, 113, 113)
      doc.setFontSize(8)
      doc.text('Heatmap could not be embedded.', margin + imgW + 8, y + 4)
    }
  } else {
    doc.setTextColor(148, 163, 184)
    doc.setFontSize(8)
    doc.text('Heatmap: not provided', margin + imgW + 8, y + 4)
  }

  y += imgH + 14
  y = ensureY(doc, y, 16, pageW, pageH, margin)
  doc.setTextColor(100, 116, 139)
  doc.setFontSize(8)
  doc.text(
    'Visual explanation: warm colors on the heatmap indicate regions that influenced the prediction.',
    margin,
    y,
  )
  y += 8
  doc.text(`Generated ${new Date().toLocaleString()}`, margin, y)

  doc.save(`blood-smear-report-${Date.now()}.pdf`)
}
