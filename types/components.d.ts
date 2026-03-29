import type { HTMLAttributes, ReactNode } from 'react'

export interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  hover?: boolean
}

export interface LoadingScreenProps {
  label?: string
}
