import type { PatientInfo } from '../../types/upload'
import { BLOOD_GROUPS, GENDERS } from './patientForm'

/** Best-effort parse of Firestore `patient` map (legacy uploads may omit). */
export function coercePatientInfo(raw: unknown): PatientInfo | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  const fullName = String(o.fullName ?? '').trim()
  const patientId = String(o.patientId ?? '').trim()
  const age = Number(o.age)
  const gender = String(o.gender ?? '').trim()
  const bloodGroup = String(o.bloodGroup ?? '').trim()
  const contactNumber = String(o.contactNumber ?? '').trim()
  const hospitalName = String(o.hospitalName ?? '').trim()
  const testDate = String(o.testDate ?? '').trim()
  if (!fullName || !patientId || !Number.isFinite(age) || !gender || !bloodGroup || !contactNumber || !hospitalName || !testDate) {
    return null
  }
  if (!BLOOD_GROUPS.includes(bloodGroup as (typeof BLOOD_GROUPS)[number])) return null
  if (!GENDERS.includes(gender as (typeof GENDERS)[number])) return null

  const doctorName = o.doctorName != null ? String(o.doctorName).trim() : ''
  const symptomsNotes = o.symptomsNotes != null ? String(o.symptomsNotes).trim() : ''

  return {
    fullName,
    patientId,
    age: Math.round(age),
    gender,
    bloodGroup,
    contactNumber,
    hospitalName,
    testDate,
    doctorName: doctorName || undefined,
    symptomsNotes: symptomsNotes || undefined,
  }
}
