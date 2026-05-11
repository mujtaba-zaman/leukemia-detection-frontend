import { useEffect, useId, useState } from 'react'
import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import {
  User,
  Mail,
  Phone,
  MapPin,
  Microscope,
  Percent,
  Flame,
  FileDown,
  Target,
  Camera,
  Trash2,
  Loader2,
} from 'lucide-react'
import { GlassCard } from '../components/GlassCard'
import { Logo } from '../components/Logo'
import { useAuth } from '../hooks/useAuth'
import { isFirebaseConfigured } from '../services/firebase'
import {
  canEditTeamProfile,
  removeTeamProfilePhoto,
  subscribeTeamPhotoUrls,
  uploadTeamProfilePhoto,
  type TeamPhotoUrls,
} from '../services/aboutTeamApi'

const MotionSection = motion.section
const MotionDiv = motion.div

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.06 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
}

interface TeamMember {
  name: string
  role: string
  age: number
  email: string
  phone: string
  address: string
  /** Optional static image (e.g. dev); Firebase URL overrides when set. */
  photoSrc?: string
  initials: string
}

const TEAM: TeamMember[] = [
  {
    name: 'Muhammad Mujtaba Zaman',
    role: 'Project Founder',
    age: 22,
    email: 'syedmujtabaarif@gmail.com',
    phone: '03362198016',
    address: 'Karachi, Pakistan',
    initials: 'MM',
  },
  {
    name: 'Minhal Zehra',
    role: 'Project Co-Founder',
    age: 22,
    email: 'minhalzehra@gmail.com',
    phone: '033152864381',
    address: 'Karachi, Pakistan',
    initials: 'MZ',
  },
]

const FEATURES: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: 'Leukemia Detection',
    description: 'Screen blood cell imagery with a dedicated model pipeline tuned for blast vs. healthy patterns.',
    icon: Microscope,
  },
  {
    title: 'AI Confidence',
    description: 'Clear confidence scores so clinicians can interpret model certainty alongside the image.',
    icon: Percent,
  },
  {
    title: 'Grad-CAM Heatmap',
    description: 'Visual attention maps highlight regions that influenced the prediction for transparency.',
    icon: Flame,
  },
  {
    title: 'PDF Report',
    description: 'Export structured summaries for records, supervision, or patient communication workflows.',
    icon: FileDown,
  },
]

function TeamAvatar({
  member,
  photoUrl,
  editable,
  uploading,
  removing,
  disabled,
  onPickFile,
  onRemovePhoto,
}: {
  member: TeamMember
  photoUrl?: string | null
  editable: boolean
  uploading: boolean
  removing: boolean
  disabled: boolean
  onPickFile: (file: File) => void
  onRemovePhoto: () => void
}) {
  const inputId = useId()
  const src = photoUrl || member.photoSrc
  const hasPhoto = Boolean(src)
  const busy = uploading || removing

  return (
    <div className="group relative mx-auto mb-6 w-fit">
      <div
        className={[
          'absolute -inset-1 rounded-full opacity-80 blur-md transition-opacity duration-300',
          'bg-gradient-to-br from-[var(--ld-bar-start)] to-[var(--ld-bar-end)]',
          'group-hover:opacity-100',
        ].join(' ')}
        aria-hidden
      />
      <div
        className={[
          'relative flex h-36 w-36 items-center justify-center overflow-hidden rounded-full sm:h-40 sm:w-40',
          'ring-[3px] ring-[var(--ld-card-border)] shadow-[var(--ld-shadow-card)]',
          'transition-transform duration-300 ease-out group-hover:scale-[1.04]',
          'bg-[var(--ld-page-secondary)]',
        ].join(' ')}
      >
        {src ? (
          <img
            src={src}
            alt={member.name}
            className="pointer-events-none h-full w-full min-h-full min-w-full select-none object-cover object-center"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center bg-[var(--ld-table-head-bg)]">
            <User
              className="absolute h-16 w-16 text-[var(--ld-text-muted)] opacity-[0.18] sm:h-[4.5rem] sm:w-[4.5rem]"
              strokeWidth={1}
              aria-hidden
            />
            <span className="relative text-2xl font-bold tracking-tight text-[var(--ld-text-secondary)] sm:text-3xl">
              {member.initials}
            </span>
          </div>
        )}

        {editable && (
          <>
            <input
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="sr-only"
              disabled={disabled || busy}
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file) onPickFile(file)
              }}
            />
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-end rounded-full">
              <div
                className={[
                  'pointer-events-auto flex items-center justify-center gap-1.5 rounded-b-full px-2 pb-2.5 pt-10',
                  'bg-gradient-to-t from-black/75 via-black/45 to-transparent',
                  'opacity-100 sm:opacity-0 sm:transition-opacity sm:duration-200 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100',
                ].join(' ')}
              >
                <label
                  htmlFor={inputId}
                  title={hasPhoto ? 'Change photo' : 'Upload photo'}
                  className={[
                    'inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25',
                    'bg-white/15 text-white shadow-sm backdrop-blur-sm transition-[background-color,transform] hover:bg-white/25 active:scale-95',
                    disabled || busy ? 'pointer-events-none opacity-40' : '',
                  ].join(' ')}
                >
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  ) : (
                    <Camera className="h-4 w-4" aria-hidden />
                  )}
                  <span className="sr-only">{hasPhoto ? 'Change profile photo' : 'Upload profile photo'}</span>
                </label>
                {hasPhoto && (
                  <button
                    type="button"
                    title="Remove photo"
                    disabled={disabled || busy}
                    onClick={() => onRemovePhoto()}
                    className={[
                      'inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25',
                      'bg-white/15 text-white shadow-sm backdrop-blur-sm transition-[background-color,transform] hover:bg-red-500/35 active:scale-95',
                      disabled || busy ? 'pointer-events-none opacity-40' : '',
                    ].join(' ')}
                  >
                    {removing ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    ) : (
                      <Trash2 className="h-4 w-4" aria-hidden />
                    )}
                    <span className="sr-only">Remove profile photo</span>
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function TeamMemberCard({
  member,
  photoUrl,
  showUpload,
  uploading,
  removing,
  firebaseReady,
  onUploadFile,
  onRemovePhoto,
}: {
  member: TeamMember
  photoUrl?: string | null
  showUpload: boolean
  uploading: boolean
  removing: boolean
  firebaseReady: boolean
  onUploadFile: (file: File) => void
  onRemovePhoto: () => void
}) {
  return (
    <MotionDiv variants={itemVariants}>
      <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
        className="h-full"
      >
        <GlassCard className="flex h-full flex-col text-center" hover>
          <TeamAvatar
            member={member}
            photoUrl={photoUrl}
            editable={showUpload}
            uploading={uploading}
            removing={removing}
            disabled={!firebaseReady}
            onPickFile={onUploadFile}
            onRemovePhoto={onRemovePhoto}
          />
          <h3 className="text-lg font-bold tracking-tight text-[var(--ld-text)]">{member.name}</h3>
          <p className="mt-1 text-sm font-semibold text-[var(--ld-nav-active-text)]">{member.role}</p>
          <p className="mt-3 text-sm text-[var(--ld-text-secondary)]">Age: {member.age}</p>
          <ul className="mt-4 space-y-2.5 text-left text-sm text-[var(--ld-text-secondary)]">
            <li className="flex gap-2 break-all">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ld-btn-primary)]" aria-hidden />
              <a
                href={`mailto:${member.email}`}
                className="text-[var(--ld-text)] underline-offset-2 hover:underline"
              >
                {member.email}
              </a>
            </li>
            <li className="flex gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ld-btn-primary)]" aria-hidden />
              <a
                href={`tel:${member.phone.replace(/\s/g, '')}`}
                className="text-[var(--ld-text)] underline-offset-2 hover:underline"
              >
                {member.phone}
              </a>
            </li>
            <li className="flex gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ld-btn-primary)]" aria-hidden />
              <span>{member.address}</span>
            </li>
          </ul>
          {showUpload && (
            <p className="mt-4 text-center text-xs text-[var(--ld-text-muted)]">
              Use the camera and trash icons on your portrait (circle). Images: JPEG, PNG, WebP, GIF · max 5 MB.
            </p>
          )}
        </GlassCard>
      </motion.div>
    </MotionDiv>
  )
}

export function About() {
  const { user } = useAuth()
  const [photoUrls, setPhotoUrls] = useState<TeamPhotoUrls>({})
  const [uploadingEmail, setUploadingEmail] = useState<string | null>(null)
  const [removingEmail, setRemovingEmail] = useState<string | null>(null)
  const [uploadErr, setUploadErr] = useState<string | null>(null)

  useEffect(() => {
    return subscribeTeamPhotoUrls(
      setPhotoUrls,
      (e) => console.error('Team photos subscription:', e),
    )
  }, [])

  const userEmail = user?.email?.trim().toLowerCase() ?? null

  async function handleUpload(memberEmail: string, file: File) {
    if (!user?.uid || !user.email) return
    setUploadErr(null)
    setUploadingEmail(memberEmail)
    try {
      await uploadTeamProfilePhoto(user.uid, user.email, file)
    } catch (e) {
      setUploadErr(e instanceof Error ? e.message : 'Upload failed')
    } finally {
      setUploadingEmail(null)
    }
  }

  async function handleRemovePhoto(memberEmail: string) {
    if (!user?.uid || !user.email) return
    setUploadErr(null)
    setRemovingEmail(memberEmail)
    try {
      await removeTeamProfilePhoto(user.uid, user.email)
    } catch (e) {
      setUploadErr(e instanceof Error ? e.message : 'Could not remove photo')
    } finally {
      setRemovingEmail(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <MotionSection
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mb-14 text-center md:mb-16"
      >
        <Logo size="page" className="mx-auto" />
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-[var(--ld-text)] sm:mt-7 sm:text-4xl md:text-5xl">
          About Our Project
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[var(--ld-text-secondary)] sm:text-lg">
          We are building an accessible, clinician-minded platform for blood cell imaging: upload a
          slide, receive AI-assisted leukemia screening with confidence metrics, Grad-CAM overlays,
          and exportable PDF reports — all within a consistent, theme-aware experience for day and
          night use.
        </p>
      </MotionSection>

      <MotionSection
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-60px' }}
        variants={containerVariants}
        className="mb-14 md:mb-16"
      >
        <MotionDiv variants={itemVariants} className="mb-8 text-center md:mb-10">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--ld-text)] sm:text-3xl">
            Our Team
          </h2>
          <p className="mt-2 text-sm text-[var(--ld-text-secondary)] sm:text-base">
            The people behind the Leukemia Detection System
          </p>
        </MotionDiv>
        {!isFirebaseConfigured && (
          <p className="mb-6 text-center text-sm text-[var(--ld-text-muted)]">
            Sign in with a team account and configure Firebase to upload profile photos.
          </p>
        )}
        {uploadErr && (
          <p className="mb-6 text-center text-sm text-[var(--ld-danger-text)]">{uploadErr}</p>
        )}
        <div className="grid gap-8 md:grid-cols-2 md:gap-10">
          {TEAM.map((member) => {
            const key = member.email.toLowerCase()
            const showUpload =
              Boolean(userEmail && userEmail === key && canEditTeamProfile(userEmail))
            return (
              <TeamMemberCard
                key={member.email}
                member={member}
                photoUrl={photoUrls[key]}
                showUpload={showUpload}
                uploading={uploadingEmail === key}
                removing={removingEmail === key}
                firebaseReady={isFirebaseConfigured}
                onUploadFile={(file) => void handleUpload(key, file)}
                onRemovePhoto={() => void handleRemovePhoto(key)}
              />
            )
          })}
        </div>
      </MotionSection>

      <MotionSection
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-60px' }}
        variants={containerVariants}
        className="mb-14 md:mb-16"
      >
        <MotionDiv variants={itemVariants}>
          <GlassCard className="relative overflow-hidden">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[var(--ld-btn-primary)]/10 blur-3xl" />
            <div className="relative flex flex-col gap-4 md:flex-row md:items-start md:gap-10">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[var(--ld-card-border)] bg-[var(--ld-page-secondary)] text-[var(--ld-btn-primary)]">
                <Target className="h-7 w-7" aria-hidden />
              </div>
              <div>
                <h2 className="text-xl font-bold tracking-tight text-[var(--ld-text)] sm:text-2xl">
                  Project mission
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ld-text-secondary)] sm:text-base">
                  Our mission is to shorten the path from microscope to insight: give labs and
                  educators a trustworthy interface that pairs modern deep learning with
                  explainability (Grad-CAM), clear confidence readouts, and documentation-ready PDFs
                  — without compromising readability in dark or light environments.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ld-text-secondary)] sm:text-base">
                  We prioritize responsible use: this tool supports screening workflows and learning;
                  final clinical decisions remain with qualified professionals.
                </p>
              </div>
            </div>
          </GlassCard>
        </MotionDiv>
      </MotionSection>

      <MotionSection
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-60px' }}
        variants={containerVariants}
      >
        <MotionDiv variants={itemVariants} className="mb-8 text-center md:mb-10">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--ld-text)] sm:text-3xl">
            Platform highlights
          </h2>
          <p className="mt-2 text-sm text-[var(--ld-text-secondary)] sm:text-base">
            Core capabilities of the system
          </p>
        </MotionDiv>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => {
            const Icon = f.icon
            return (
              <MotionDiv key={f.title} variants={itemVariants}>
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  className="h-full"
                >
                  <GlassCard className="flex h-full flex-col" hover>
                    <div className="mb-4 inline-flex rounded-xl border border-[var(--ld-card-border)] bg-[var(--ld-page-secondary)] p-2.5 text-[var(--ld-btn-primary)]">
                      <Icon className="h-5 w-5" aria-hidden />
                    </div>
                    <h3 className="font-semibold text-[var(--ld-text)]">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ld-text-secondary)]">
                      {f.description}
                    </p>
                  </GlassCard>
                </motion.div>
              </MotionDiv>
            )
          })}
        </div>
      </MotionSection>
    </div>
  )
}
