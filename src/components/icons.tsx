/**
 * Icon set — minimal, consistent stroke icons.
 * Each icon inherits color via `currentColor` and is sized by its wrapper.
 */
import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const base: IconProps = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

/* ----------------------------------------------------------- Services */

export const IconCode = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15" />
  </svg>
)

export const IconGlobe = (p: IconProps) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.6 2.6 3.9 5.8 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.8-3.9-9S9.4 5.6 12 3z" />
  </svg>
)

export const IconCart = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M3 3h2l2.4 12.3a2 2 0 0 0 2 1.7h7.7a2 2 0 0 0 2-1.6L21 8H6" />
    <circle cx="9.5" cy="20" r="1.4" />
    <circle cx="17.5" cy="20" r="1.4" />
  </svg>
)

export const IconIntegration = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="3" y="3" width="7" height="7" rx="1.6" />
    <rect x="14" y="14" width="7" height="7" rx="1.6" />
    <path d="M10 6.5h4a3 3 0 0 1 3 3V14M6.5 10v4a3 3 0 0 0 3 3H14" />
  </svg>
)

export const IconPayment = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="2.5" y="5" width="19" height="14" rx="2.4" />
    <path d="M2.5 9.5h19M6.5 15.5h3" />
  </svg>
)

export const IconMicroservices = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="9" y="2.5" width="6" height="6" rx="1.4" />
    <rect x="2.5" y="15.5" width="6" height="6" rx="1.4" />
    <rect x="15.5" y="15.5" width="6" height="6" rx="1.4" />
    <path d="M12 8.5v3.5M12 12H5.5v3.5M12 12h6.5v3.5" />
  </svg>
)

export const IconAutomation = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M12 2.8v2.4M12 18.8v2.4M4.2 12H1.8M22.2 12h-2.4M5.6 5.6 4 4M20 20l-1.6-1.6M18.4 5.6 20 4M4 20l1.6-1.6" />
    <circle cx="12" cy="12" r="3.6" />
  </svg>
)

/* -------------------------------------------------------- Why ENIORA */

export const IconQuality = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="m6 3 6 4 6-4-1.5 7.5L18 21l-6-2.5L6 21l1.5-10.5z" />
  </svg>
)

export const IconScalable = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M3 21V8M9 21V4M15 21v-9M21 21V9" />
  </svg>
)

export const IconCleanCode = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M7 4c-2 0-3 1-3 3v2c0 1.4-.6 2-2 2 1.4 0 2 .6 2 2v2c0 2 1 3 3 3M17 4c2 0 3 1 3 3v2c0 1.4.6 2 2 2-1.4 0-2 .6-2 2v2c0 2-1 3-3 3" />
    <path d="M12 8.5v7" />
  </svg>
)

export const IconPerformance = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M5 19a8 8 0 1 1 14 0" />
    <path d="M12 13.5 16 8" />
    <circle cx="12" cy="14" r="1.3" fill="currentColor" stroke="none" />
  </svg>
)

export const IconSecurity = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M12 2.5 5 5.5v5c0 4.6 3 8.4 7 9.9 4-1.5 7-5.3 7-9.9v-5z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
)

export const IconMaintain = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M14.5 6.5a4 4 0 0 0-5.4 5.4l-6 6 2 2 6-6a4 4 0 0 0 5.4-5.4l-2.3 2.3-2-2z" />
    <path d="m15.5 15.5 4 4" />
  </svg>
)

/* ---------------------------------------------------------- Showcase */

export const IconStore = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M3.5 9 5 4h14l1.5 5M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9" />
    <path d="M3.5 9a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0M9.5 20v-5h5v5" />
  </svg>
)

export const IconSystem = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M3 21h18M5 21V7l7-4 7 4v14" />
    <path d="M9 21v-4h6v4M9.5 8h1M13.5 8h1M9.5 12h1M13.5 12h1" />
  </svg>
)

export const IconCrm = (p: IconProps) => (
  <svg {...base} {...p}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3.5 20a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.6M17.5 20a5.5 5.5 0 0 0-3-4.9" />
  </svg>
)

export const IconLink = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M9.5 14.5 14.5 9.5" />
    <path d="M8 11 6 13a3.5 3.5 0 0 0 5 5l2-2M16 13l2-2a3.5 3.5 0 0 0-5-5l-2 2" />
  </svg>
)

export const IconDashboard = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="2.4" />
    <path d="M7 15v2M11.5 11v6M16 8v9" />
  </svg>
)

export const IconBot = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="4" y="8" width="16" height="11" rx="2.6" />
    <path d="M12 4.5V8M8 3.5h8" />
    <circle cx="9" cy="13.5" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="13.5" r="1.1" fill="currentColor" stroke="none" />
    <path d="M2.5 12.5v3M21.5 12.5v3" />
  </svg>
)

export const IconApi = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="3" y="4" width="18" height="6" rx="1.6" />
    <rect x="3" y="14" width="18" height="6" rx="1.6" />
    <path d="M6.5 7h.01M6.5 17h.01M10 7h7M10 17h7" />
  </svg>
)

/* ------------------------------------------------------------- Misc */

export const IconArrowRight = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

export const IconArrowDown = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M12 5v14M6 13l6 6 6-6" />
  </svg>
)

export const IconCheck = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="m5 12 5 5L19 7" />
  </svg>
)

export const IconMail = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="2.5" y="4.5" width="19" height="15" rx="2.4" />
    <path d="m3 6.5 9 6 9-6" />
  </svg>
)

export const IconPhone = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M6.5 3.5h3l1.5 4.5-2.2 1.5a12 12 0 0 0 5.7 5.7l1.5-2.2 4.5 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z" />
  </svg>
)

export const IconViber = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M12 3.2c-5 0-8 2.9-8 7.3 0 2.1.9 3.9 2.4 5.2v3.6l3.1-1.7c.8.2 1.6.2 2.5.2 5 0 8-2.9 8-7.3S17 3.2 12 3.2z" />
    <path d="M9.2 8.1c.3-.2.7-.1.9.2l.7 1c.2.3.2.6 0 .9l-.4.4c-.1.2-.1.3 0 .5.4.8 1 1.4 1.8 1.8.2.1.4.1.5 0l.4-.4c.3-.2.6-.2.9 0l1 .7c.3.2.4.6.2.9-.4.8-1.2 1.1-2 .9-2.5-.7-4.4-2.6-5.1-5.1-.2-.8.1-1.5.9-1.9z" />
  </svg>
)

export const IconLocation = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
)

export const IconClock = (p: IconProps) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.5 2" />
  </svg>
)

export const IconMenu = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
)

export const IconClose = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

export const IconGithub = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
  </svg>
)

export const IconLinkedin = (p: IconProps) => (
  <svg {...base} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="2.4" />
    <path d="M7 10v7M7 7v.01M11 17v-4a2 2 0 0 1 4 0v4M11 17v-7" />
  </svg>
)

export const IconSpark = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
  </svg>
)
