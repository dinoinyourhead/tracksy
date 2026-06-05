'use client'

import { useState, useTransition } from 'react'
import { deleteAccount } from '@/lib/actions/account'
import { AlertTriangle, Loader2, LogOut, User } from 'lucide-react'
import { logout } from '@/lib/actions/auth'

export default function SettingsForm({ email }: { email: string }) {
  const [confirmText, setConfirmText] = useState('')
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    if (confirmText !== 'DELETE') return

    if (
      confirm(
        'Bist du absolut sicher? Diese Aktion kann nicht rückgängig gemacht werden. Alle deine Projekte, Kategorien und Zeiteinträge werden unwiderruflich gelöscht.'
      )
    ) {
      startTransition(async () => {
        const res = await deleteAccount(confirmText)
        if (res?.error) {
          alert(res.error)
        }
      })
    }
  }

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Profile Info Card */}
      <div className="glass rounded-2xl p-6 border border-border/40 space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2.5">
          <User className="w-5 h-5 text-indigo-400" />
          <span>Profil-Informationen</span>
        </h2>

        <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-900/30 border border-border/30">
          <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-300 font-bold text-lg border border-border">
            {email.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-xs text-zinc-500 font-medium">E-Mail-Adresse</p>
            <p className="text-sm font-semibold text-zinc-200">{email}</p>
          </div>
        </div>

        <form action={logout}>
          <button
            type="submit"
            className="flex items-center gap-2 py-2.5 px-4 rounded-xl border border-border bg-zinc-900/40 hover:bg-zinc-800 text-zinc-300 font-medium text-sm transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Konto abmelden</span>
          </button>
        </form>
      </div>

      {/* Danger Zone Card */}
      <div className="glass rounded-2xl p-6 border border-red-500/20 bg-red-950/5 space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-2.5 text-red-400">
          <AlertTriangle className="w-5 h-5" />
          <span>Gefahrenbereich</span>
        </h2>

        <div className="space-y-4">
          <p className="text-zinc-300 text-sm leading-relaxed">
            Wenn du dein Konto löschst, werden alle deine erfassten Zeiten, Projekte und Kategorien
            unwiderruflich von unseren Servern entfernt. Diese Aktion ist DSGVO-konform und kann
            nicht rückgängig gemacht werden.
          </p>

          <div className="space-y-3.5 p-4 rounded-xl bg-red-500/5 border border-red-500/10">
            <label htmlFor="confirm" className="block text-xs font-semibold text-red-300 uppercase tracking-wider">
              Zur Bestätigung &quot;DELETE&quot; eingeben:
            </label>
            <input
              id="confirm"
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              disabled={isPending}
              placeholder="DELETE"
              className="w-full sm:w-64 px-4 py-2.5 rounded-lg border border-red-500/20 bg-zinc-950/50 text-red-200 placeholder:text-red-900/50 focus:outline-none focus:ring-1 focus:ring-red-500 text-sm font-mono tracking-widest font-semibold"
            />
          </div>

          <button
            onClick={handleDelete}
            disabled={confirmText !== 'DELETE' || isPending}
            className="flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-destructive hover:bg-red-650 text-white font-semibold text-sm shadow-md shadow-red-500/10 hover:shadow-red-500/20 active:scale-[0.98] transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <AlertTriangle className="w-4 h-4" />
                <span>Konto endgültig löschen</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
