import { NibMark } from '@/components/common/Illustrations'

// Shown instead of the app when the Firebase settings are missing. Without it the page is blank.
export default function SetupMessage({ missing }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-4 py-12">
      <NibMark className="size-10 text-primary" />
      <h1 className="mt-4 text-3xl leading-tight font-semibold">Kolom isn&apos;t set up yet</h1>
      <p className="mt-3 text-muted-foreground">
        Some Firebase settings are missing, so the app can&apos;t start. If you&apos;re here to study, please try again later.
      </p>
      <h2 className="mt-8 text-lg font-semibold">If you run this site</h2>
      <p className="mt-1 text-muted-foreground">
        Copy <code>.env.example</code> to <code>.env</code>, fill in these values from the Firebase Console, then restart or redeploy.
      </p>
      <ul className="mt-3 space-y-1 text-sm wrap-anywhere">
        {missing.map((name) => (
          <li key={name}>
            <code>{name}</code>
          </li>
        ))}
      </ul>
    </main>
  )
}
