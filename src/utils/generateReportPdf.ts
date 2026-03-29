import { jsPDF } from 'jspdf'

async function imageUrlToDataUrl(url: string): Promise<{ dataUrl: string; fmt: 'PNG' | 'JPEG' }> {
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

export interface ReportPdfInput {
  imageUrl: string
  category: string
  confidence: number
}

export async function generateReportPdf({ imageUrl, category, confidence }: ReportPdfInput): Promise<void> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const margin = 16

  doc.setFillColor(10, 15, 28)
  doc.rect(0, 0, pageW, doc.internal.pageSize.getHeight(), 'F')

  doc.setTextColor(0, 245, 255)
  doc.setFontSize(18)
  doc.text('Leukemia Detection — Analysis Report', margin, 24)

  doc.setTextColor(200, 210, 230)
  doc.setFontSize(11)
  doc.text(`Category: ${category}`, margin, 38)
  doc.text(`Confidence: ${confidence}%`, margin, 46)

  try {
    const { dataUrl, fmt } = await imageUrlToDataUrl(imageUrl)
    const imgW = pageW - margin * 2
    const imgH = 90
    doc.addImage(dataUrl, fmt, margin, 54, imgW, imgH, undefined, 'FAST')
  } catch {
    doc.setTextColor(148, 163, 184)
    doc.text('(Image could not be embedded — open the web report for the full image.)', margin, 60)
  }

  doc.setTextColor(100, 116, 139)
  doc.setFontSize(9)
  doc.text('This report is generated from mock predictions for demonstration.', margin, 155)
  doc.save(`leukemia-detection-report-${Date.now()}.pdf`)
}
