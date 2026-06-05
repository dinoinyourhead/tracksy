import Link from 'next/link'
import { HelpCircle } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="relative min-h-screen flex items-center justify-center bg-background px-4 py-12">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[30%] -left-[20%] w-[70%] h-[70%] rounded-full bg-indigo-500/5 blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-md glass rounded-2xl p-8 text-center shadow-2xl">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-indigo-500/10 rounded-full text-indigo-400">
            <HelpCircle className="w-12 h-12" />
          </div>
        </div>

        <h1 className="text-3xl font-extrabold mb-2 bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">
          404 — Nicht gefunden
        </h1>
        
        <p className="text-zinc-400 text-sm leading-relaxed mb-8">
          Die gesuchte Seite existiert leider nicht oder du hast keine Berechtigung, darauf zuzugreifen.
        </p>

        <Link
          href="/dashboard"
          className="inline-block w-full py-3 px-4 rounded-lg bg-primary hover:bg-indigo-600 text-white font-medium text-sm shadow-md transition-colors"
        >
          Zurück zum Dashboard
        </Link>
      </div>
    </div>
  )
}
