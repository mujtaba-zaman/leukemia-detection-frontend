import { BLOOD_GROUPS, GENDERS, type PatientFormState } from '../utils/patientForm'

const inputClass =
  'w-full rounded-xl border border-[color:var(--ld-input-border)] bg-[var(--ld-input-bg)] px-3 py-2.5 text-sm text-[var(--ld-text)] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-[border-color,box-shadow] duration-200 placeholder:text-[var(--ld-text-muted)] focus:border-[color:var(--ld-input-focus)] focus:outline-none focus:ring-1 focus:ring-[color:var(--ld-input-focus)]'

const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--ld-text-muted)]'

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null
  return <p className="mt-1 text-xs text-[var(--ld-danger-text)]">{msg}</p>
}

interface PatientInfoFormProps {
  value: PatientFormState
  errors: Record<string, string>
  onChange: (patch: Partial<PatientFormState>) => void
}

export function PatientInfoForm({ value, errors, onChange }: PatientInfoFormProps) {
  return (
    <div className="rounded-2xl border border-[color:var(--ld-card-border)]/80 bg-[var(--ld-card)]/40 p-5 shadow-[var(--ld-shadow-card)] backdrop-blur-md sm:p-6">
      <div className="mb-6 border-b border-[color:var(--ld-card-border)] pb-4">
        <h2 className="text-lg font-semibold text-[var(--ld-text)]">Patient information</h2>
        <p className="mt-1 text-sm text-[var(--ld-text-secondary)]">
          Required for analysis reports and PDF export. Optional fields help clinical context.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="pi-fullName" className={labelClass}>
            Full name <span className="text-[var(--ld-danger-text)]">*</span>
          </label>
          <input
            id="pi-fullName"
            type="text"
            autoComplete="name"
            className={inputClass}
            value={value.fullName}
            onChange={(e) => onChange({ fullName: e.target.value })}
            placeholder="As on medical record"
          />
          <FieldError msg={errors.fullName} />
        </div>

        <div>
          <label htmlFor="pi-patientId" className={labelClass}>
            Patient ID <span className="text-[var(--ld-danger-text)]">*</span>
          </label>
          <input
            id="pi-patientId"
            type="text"
            className={inputClass}
            value={value.patientId}
            onChange={(e) => onChange({ patientId: e.target.value })}
            placeholder="Unique ID or MRN"
          />
          <FieldError msg={errors.patientId} />
        </div>

        <div>
          <label htmlFor="pi-age" className={labelClass}>
            Age <span className="text-[var(--ld-danger-text)]">*</span>
          </label>
          <input
            id="pi-age"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            className={inputClass}
            value={value.age}
            onChange={(e) => onChange({ age: e.target.value.replace(/\D/g, '') })}
            placeholder="Years (whole number)"
          />
          <FieldError msg={errors.age} />
        </div>

        <div>
          <label htmlFor="pi-gender" className={labelClass}>
            Gender <span className="text-[var(--ld-danger-text)]">*</span>
          </label>
          <select
            id="pi-gender"
            className={inputClass}
            value={value.gender}
            onChange={(e) => onChange({ gender: e.target.value })}
          >
            <option value="">Select…</option>
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <FieldError msg={errors.gender} />
        </div>

        <div>
          <label htmlFor="pi-blood" className={labelClass}>
            Blood group <span className="text-[var(--ld-danger-text)]">*</span>
          </label>
          <select
            id="pi-blood"
            className={inputClass}
            value={value.bloodGroup}
            onChange={(e) => onChange({ bloodGroup: e.target.value })}
          >
            <option value="">Select…</option>
            {BLOOD_GROUPS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <FieldError msg={errors.bloodGroup} />
        </div>

        <div>
          <label htmlFor="pi-contact" className={labelClass}>
            Contact number <span className="text-[var(--ld-danger-text)]">*</span>
          </label>
          <input
            id="pi-contact"
            type="tel"
            autoComplete="tel"
            className={inputClass}
            value={value.contactNumber}
            onChange={(e) => onChange({ contactNumber: e.target.value })}
            placeholder="+92 300 1234567"
          />
          <FieldError msg={errors.contactNumber} />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="pi-hospital" className={labelClass}>
            Hospital / laboratory <span className="text-[var(--ld-danger-text)]">*</span>
          </label>
          <input
            id="pi-hospital"
            type="text"
            className={inputClass}
            value={value.hospitalName}
            onChange={(e) => onChange({ hospitalName: e.target.value })}
            placeholder="Facility name"
          />
          <FieldError msg={errors.hospitalName} />
        </div>

        <div>
          <label htmlFor="pi-testDate" className={labelClass}>
            Test date <span className="text-[var(--ld-danger-text)]">*</span>
          </label>
          <input
            id="pi-testDate"
            type="date"
            className={inputClass}
            value={value.testDate}
            onChange={(e) => onChange({ testDate: e.target.value })}
          />
          <FieldError msg={errors.testDate} />
        </div>

        <div>
          <label htmlFor="pi-doctor" className={labelClass}>
            Doctor name <span className="text-[var(--ld-text-muted)] font-normal normal-case">(optional)</span>
          </label>
          <input
            id="pi-doctor"
            type="text"
            className={inputClass}
            value={value.doctorName}
            onChange={(e) => onChange({ doctorName: e.target.value })}
            placeholder="Referring physician"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="pi-notes" className={labelClass}>
            Symptoms / notes <span className="text-[var(--ld-text-muted)] font-normal normal-case">(optional)</span>
          </label>
          <textarea
            id="pi-notes"
            rows={3}
            className={`${inputClass} resize-y min-h-[5rem]`}
            value={value.symptomsNotes}
            onChange={(e) => onChange({ symptomsNotes: e.target.value })}
            placeholder="Clinical notes, symptoms, or specimen context"
          />
        </div>
      </div>
    </div>
  )
}
