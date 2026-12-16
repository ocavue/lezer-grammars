import * as stylex from '@stylexjs/stylex'

import { spacing } from '../tokens/spacing.stylex.ts'

const iconStyles = stylex.create({
  sm: {
    width: spacing.iconSm,
    height: spacing.iconSm,
    flexShrink: 0,
  },
  md: {
    width: spacing.iconMd,
    height: spacing.iconMd,
    flexShrink: 0,
  },
  lg: {
    width: spacing.iconLg,
    height: spacing.iconLg,
    flexShrink: 0,
  },
})

interface IconProps {
  size?: 'sm' | 'md' | 'lg'
}

export function BrandMarkIcon({ size = 'lg' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="4.5" r="2.25" />
      <circle cx="6" cy="18.5" r="2.25" />
      <circle cx="18" cy="18.5" r="2.25" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 6.75V10" />
      <path d="M10.5 13.5L7.4 16.7" />
      <path d="M13.5 13.5L16.6 16.7" />
    </svg>
  )
}

export function SearchIcon({ size = 'sm' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20L16.2 16.2" />
    </svg>
  )
}

export function SunIcon({ size = 'sm' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5V4.5" />
      <path d="M12 19.5V21.5" />
      <path d="M4.9 4.9L6.3 6.3" />
      <path d="M17.7 17.7L19.1 19.1" />
      <path d="M2.5 12H4.5" />
      <path d="M19.5 12H21.5" />
      <path d="M4.9 19.1L6.3 17.7" />
      <path d="M17.7 6.3L19.1 4.9" />
    </svg>
  )
}

export function MoonIcon({ size = 'sm' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a6.8 6.8 0 0 0 11 11Z" />
    </svg>
  )
}

export function MonitorIcon({ size = 'sm' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8.5 20H15.5" />
      <path d="M12 16V20" />
    </svg>
  )
}

export function CopyIcon({ size = 'sm' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

export function CheckIcon({ size = 'sm' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 13L9.5 17.5L19 7.5" />
    </svg>
  )
}

export function ResetIcon({ size = 'sm' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  )
}

export function TreeIcon({ size = 'sm' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 4v14a2 2 0 0 0 2 2h4" />
      <path d="M6 10h6" />
      <rect x="12" y="7" width="8" height="6" rx="1.5" />
      <rect x="12" y="16" width="8" height="5" rx="1.5" />
    </svg>
  )
}

export function WrapIcon({ size = 'sm' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 6h18" />
      <path d="M3 12h15a3 3 0 1 1 0 6h-4" />
      <path d="M16 15l-3 3 3 3" />
      <path d="M3 18h6" />
    </svg>
  )
}

export function GitHubIcon({ size = 'md' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2C6.48 2 2 6.58 2 12.22c0 4.51 2.87 8.33 6.84 9.68.5.09.68-.22.68-.49 0-.24-.01-1.04-.01-1.89-2.78.62-3.37-1.2-3.37-1.2-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.35 9.35 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.22C22 6.58 17.52 2 12 2Z" />
    </svg>
  )
}

export function ChevronRightIcon({ size = 'sm' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  )
}

export function ChevronDownIcon({ size = 'sm' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

export function CloseIcon({ size = 'md' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12" />
      <path d="M18 6l-12 12" />
    </svg>
  )
}

export function ExternalLinkIcon({ size = 'sm' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 5h5v5" />
      <path d="M10 14L19 5" />
      <path d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4" />
    </svg>
  )
}

export function ArrowRightIcon({ size = 'sm' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  )
}

export function TerminalIcon({ size = 'sm' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 17l6-5-6-5" />
      <path d="M12 19h8" />
    </svg>
  )
}

export function BoltIcon({ size = 'md' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8Z" />
    </svg>
  )
}

export function ShieldIcon({ size = 'md' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3Z" />
      <path d="M9.5 12l1.8 1.8 3.7-3.8" />
    </svg>
  )
}

export function PackageIcon({ size = 'md' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
      <path d="M12 12l8-4.5" />
      <path d="M12 12v9" />
      <path d="M12 12L4 7.5" />
    </svg>
  )
}

export function LayersIcon({ size = 'md' }: IconProps) {
  return (
    <svg
      {...stylex.props(iconStyles[size])}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3l9 4.5-9 4.5-9-4.5L12 3Z" />
      <path d="M3 12l9 4.5 9-4.5" />
      <path d="M3 16.5L12 21l9-4.5" />
    </svg>
  )
}
