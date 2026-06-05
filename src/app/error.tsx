'use client'

import { useEffect } from 'react'
import { AlertCircle } from 'lucide-react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="relative z-10 w-full max-w-md glass rounded-2xl p-8 text-center shadow-2xl border-red-500/10">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-red-500/10 rounded-full text-red-400">
            <AlertCircle className="w-12 h-12" />
          </div>
        </div>

        <h1 className="text-3xl font-extrabold mb-2 bg-gradient-to-r from-red-400 to-rose-500 bg-clip-text text-transparent">
          Unerwarteter Fehler
        </h1>

        <p className="text-zinc-400 text-sm leading-relaxed mb-6">
          Ein unerwarteter Fehler ist aufgetreten. Bitte versuche es erneut oder kehre zum Dashboard zurück.
        </p>

        {error.message && (
          <div className="p-3 bg-zinc-900/60 border border-border/40 text-left text-xs font-mono text-zinc-500 rounded-lg mb-8 overflow-x-auto">
            {error.message}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => reset()}
            className="flex-1 py-3 px-4 rounded-lg bg-primary hover:bg-indigo-600 text-white font-medium text-sm transition-colors cursor-pointer"
          >
            Erneut versuchen
          </button>
          <Link
            href="/dashboard"
            className="flex-1 py-3 px-4 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-foreground font-medium text-sm transition-colors text-center inline-block"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
