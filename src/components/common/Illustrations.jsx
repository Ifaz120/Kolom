// Small line-art illustrations. They inherit colour from currentColor so they follow the theme.

export function NibMark({ className = '', ...props }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" {...props}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M9.5 3h13c.4 5.4 1.9 8.4 1.9 11.2 0 2.9-1.6 5.3-3.7 7.6L16 29.5l-4.7-7.7C9.2 19.500 7.600 17.100 7.600 14.200 7.600 11.400 9.100 8.400 9.500 3Zm6.500 8.300a2.100 2.100 0 1 0 0 4.200 2.100 2.100 0 0 0 0-4.200Z"
      />
      <path d="M16 15.500v13" stroke="var(--nib-cut, var(--background))" strokeWidth="1.1" strokeLinecap="round" fill="none" />
      <path d="M9.800 6h12.400" stroke="var(--nib-cut, var(--background))" strokeWidth="1" strokeLinecap="round" opacity="0.55" fill="none" />
    </svg>
  )
}

export function NotebookIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 200 140" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M100 30c-14-9-38-11-64-6v76c26-5 50-3 64 6 14-9 38-11 64-6V24c-26-5-50-3-64 6Z" fill="var(--paper)" />
      <path d="M100 30v76" />
      <path d="M48 42c14-2 28-1 40 4M48 56c14-2 28-1 40 4M48 70c14-2 28-1 40 4" opacity="0.4" />
      <path d="M112 46c12-5 26-6 40-4M112 60c12-5 26-6 40-4" opacity="0.4" />
      <path d="M44 28v70" stroke="var(--margin)" opacity="0.7" />
      <g transform="rotate(32 150 92)">
        <path d="M146 62h8l2 38-6 12-6-12 2-38Z" fill="var(--background)" />
        <path d="M150 104v8M146 70h8" />
      </g>
      <path d="M26 122c30 4 118 4 148 0" opacity="0.35" />
    </svg>
  )
}

export function TornPageIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 220 180" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M50 18h104l12 8v100l-9 6 8 7-10 7 8 7-12 6H50V18Z" fill="var(--paper)" transform="rotate(-4 110 90)" />
      <g transform="rotate(-4 110 90)">
        <path d="M70 18v146" stroke="var(--margin)" opacity="0.7" />
        <path d="M82 50h62M82 70h50M82 90h58M82 110h34" opacity="0.4" />
        <path d="M146 24l-8 24 14 4" opacity="0.5" />
      </g>
      <path d="M150 150c10-18 20-30 36-34M178 112l8 4-4 8" opacity="0.7" />
      <path d="M30 168c40 4 120 4 160 0" opacity="0.3" />
    </svg>
  )
}

export function NibIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 240 320" className={className} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M70 30h100c3 52 20 82 20 110 0 28-14 52-34 72l-36 66-36-66c-20-20-34-44-34-72 0-28 17-58 20-110Z" fill="currentColor" fillOpacity="0.06" />
        <path d="M120 150v128" />
        <circle cx="120" cy="124" r="14" />
        <path d="M78 62h84M72 86h96" opacity="0.4" />
        <path d="M96 30c0 20 3 36 8 48M144 30c0 20-3 36-8 48" opacity="0.4" />
      </g>
      <path d="M20 300c34-10 54 8 92-2 40-10 60 6 108-4" fill="none" stroke="var(--margin)" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
    </svg>
  )
}
