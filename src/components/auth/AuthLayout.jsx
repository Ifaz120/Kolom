import { NibMark } from '@/components/common/Illustrations'

// A pen lying on the sheet, its tip at the end of the last word. It points away from the writing,
// toward the hand that holds it, so it never covers the text above.
function RestingPen() {
  return (
    <span className="absolute bottom-[0.55em] left-1 size-0" aria-hidden="true">
      <svg viewBox="-60 -420 120 420" className="absolute bottom-0 left-0 h-[26rem] w-[7.5rem] origin-bottom -translate-x-1/2 rotate-[142deg] text-primary [--nib-cut:var(--paper)]">
        <path d="M-22-92h44l5-26v-302h-54v302Z" fill="var(--ink)" />
        <path d="M-27-128h54v9h-54Z" fill="var(--margin)" />
        <NibMark x="-57.500" y="-106" width="115" height="115" />
      </svg>
    </span>
  )
}

// Login and Register: a written sheet beside the form. On a phone it is a slim strip above it.
export default function AuthLayout({ quote, children }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start lg:gap-16">
      <aside className="index-card mx-auto flex w-full max-w-md overflow-hidden [--margin-x:1.5rem] lg:hidden">
        <div className="ruled index-card--pad flex-1 pr-4 pb-2 [--line:1.75rem] [--ruled-top:0.5rem]">
          <p lang="bn" className="font-bangla text-xl leading-(--line) font-medium text-margin">কলম</p>
          <p className="font-display leading-(--line)">{quote}</p>
        </div>
      </aside>

      <aside className="index-card hidden min-h-[38rem] flex-col overflow-hidden [--line:3.5rem] [--margin-x:4.5rem] [--pad:1.75rem] lg:flex">
        <div className="index-card--pad pt-8 pr-8 pb-4">
          <p lang="bn" className="font-bangla text-6xl leading-tight font-medium text-margin">কলম</p>
          <p className="text-muted-foreground">the pen you revised with, before apps.</p>
        </div>
        <div className="ruled index-card--pad flex-1 pr-10 [--ruled-top:0.5rem]">
          <p className="font-display text-[2.5rem] leading-(--line) tracking-[-0.015em]">
            {quote}
            <span className="relative">
              <RestingPen />
            </span>
          </p>
        </div>
      </aside>

      {children}
    </div>
  )
}
