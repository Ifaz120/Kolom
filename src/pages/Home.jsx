import { Link } from 'react-router-dom'
import { ArrowRight, NotebookPen, ShieldCheck, Smartphone } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const features = [
  {
    icon: ShieldCheck,
    title: 'Secure institutional login',
    text: 'Only verified .ac.bd email accounts can get in, with email verification and Google sign-in checks.',
  },
  {
    icon: NotebookPen,
    title: 'Private notes',
    text: 'Create, edit and delete notes that only you can read, enforced by Firestore security rules.',
  },
  {
    icon: Smartphone,
    title: 'Access from any device',
    text: 'A responsive workspace that works on your phone, tablet and laptop. Your notes follow you.',
  },
]

export default function Home() {
  const { user } = useAuth()

  return (
    <div className="space-y-14">
      <section className="py-8 text-center sm:py-14">
        <Badge variant="secondary" className="mb-4">For IIUC and institutional users</Badge>
        <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Your private campus workspace, <span className="text-primary">verified and secure.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          Campus Workspace gives students and staff with an institutional email a safe place to keep their notes.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {user ? (
            <Button asChild size="lg">
              <Link to="/dashboard">Go to Dashboard <ArrowRight /></Link>
            </Button>
          ) : (
            <>
              <Button asChild size="lg">
                <Link to="/login">Sign in</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/register">Create account</Link>
              </Button>
            </>
          )}
        </div>
      </section>

      <section aria-label="Features" className="grid gap-4 md:grid-cols-3">
        {features.map(({ icon: Icon, title, text }) => (
          <Card key={title}>
            <CardHeader>
              <span className="mb-2 flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Icon className="size-5" />
              </span>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{text}</CardDescription>
            </CardHeader>
            <CardContent />
          </Card>
        ))}
      </section>
    </div>
  )
}
