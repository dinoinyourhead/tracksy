'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { register } from '@/lib/actions/auth'
import { useFormStatus } from 'react-dom'
import { Loader2, UserPlus } from 'lucide-react'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-primary hover:bg-indigo-600 text-white font-medium shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none"
    >
      {pending ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : (
        <>
          <UserPlus className="w-5 h-5" />
          <span>Konto erstellen</span>
        </>
      )}
    </button>
  )
}

export default function RegisterPage() {
  const [state, formAction] = useActionState(register, null)

  return (
    <div className="w-full glass rounded-2xl p-8 shadow-2xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 via-indigo-500 to-purple-500 bg-clip-text text-transparent mb-2">
          Registrieren
        </h1>
        <p className="text-muted-foreground text-sm">
          Erstelle dein kostenloses Tracksy-Konto
        </p>
      </div>

      <form action={formAction} className="space-y-6">
        {state?.error && (
          <div className="p-3.5 rounded-lg bg-destructive/15 border border-destructive/20 text-destructive text-sm font-medium animate-in fade-in duration-300">
            {state.error}
          </div>
        )}

        <div className="space-y-2">
          <label htmlFor="email" className="block text-sm font-medium text-zinc-300">
            E-Mail-Adresse
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="w-full px-4 py-3 rounded-lg border border-border bg-zinc-900/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 placeholder:text-zinc-600"
            placeholder="name@beispiel.de"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="block text-sm font-medium text-zinc-300">
            Passwort
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            className="w-full px-4 py-3 rounded-lg border border-border bg-zinc-900/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 placeholder:text-zinc-600"
            placeholder="Mindestens 6 Zeichen"
          />
        </div>

        <SubmitButton />
      </form>

      <div className="mt-8 text-center text-sm text-muted-foreground">
        Bereits ein Konto?{' '}
        <Link href="/login" className="font-semibold text-primary hover:text-indigo-400 transition-colors">
          Jetzt anmelden
        </Link>
      </div>
    </div>
  )
}
