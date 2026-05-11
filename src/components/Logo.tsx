import type { ReactNode } from 'react'

/** Served from `public/brand/lds-logo.png` — capsule glass + rotating border: `index.css` `.lds-logo-frame-*` */
const LOGO_SRC = '/brand/lds-logo.png'

interface LogoProps {
  className?: string
  /** `auth`: login / register. `nav`: sidebar. `page`: in-page hero (e.g. About). */
  size?: 'auth' | 'nav' | 'page'
}

function LogoCapsule({ mod, children }: { mod: 'nav' | 'page' | 'auth'; children: ReactNode }) {
  return (
    <span className="lds-logo-frame-outer max-w-full shrink-0">
      <span className="lds-logo-frame-rotator" aria-hidden />
      <span className={['lds-logo-frame-inner', `lds-logo-frame-inner--${mod}`].join(' ')}>{children}</span>
    </span>
  )
}

export function Logo({ className = '', size = 'nav' }: LogoProps) {
  if (size === 'page') {
    return (
      <div className={['flex flex-col items-center', className].join(' ')}>
        <LogoCapsule mod="page">
          <img
            src={LOGO_SRC}
            alt="Leukemia Detection System — LDS"
            className="h-auto w-[min(72vw,188px)] max-h-[104px] object-contain object-center select-none sm:w-[min(64vw,208px)] sm:max-h-[118px]"
            width={208}
            height={118}
            decoding="async"
            draggable={false}
          />
        </LogoCapsule>
      </div>
    )
  }

  if (size === 'auth') {
    return (
      <div className={['flex flex-col items-center', className].join(' ')}>
        <LogoCapsule mod="auth">
          <img
            src={LOGO_SRC}
            alt="Leukemia Detection System — LDS"
            className="h-auto w-[min(88vw,216px)] max-h-[min(42vh,210px)] object-contain object-center select-none sm:w-[min(92vw,244px)] sm:max-h-[min(38vh,236px)]"
            width={244}
            height={244}
            decoding="async"
            draggable={false}
          />
        </LogoCapsule>
      </div>
    )
  }

  return (
    <div className={['flex min-w-0 items-center', className].join(' ')}>
      <LogoCapsule mod="nav">
        <img
          src={LOGO_SRC}
          alt="LDS — Leukemia Detection System"
          className="h-9 w-auto max-w-[min(100%,148px)] shrink-0 object-contain object-center select-none sm:h-10 sm:max-w-[min(100%,162px)]"
          width={162}
          height={40}
          decoding="async"
          draggable={false}
        />
      </LogoCapsule>
    </div>
  )
}
