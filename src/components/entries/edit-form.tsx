'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { updateEntry } from '@/lib/actions/entries'
import { useFormStatus } from 'react-dom'
import { Loader2, ArrowLeft, Save } from 'lucide-react'

interface Project {
  id: string
  name: string
  color: string
  icon: string
}

interface Category {
  id: string
  name: string
  color: string
  icon: string
}

interface EditEntryFormProps {
  entry: {
    id: string
    note: string
    project_id: string | null
    category_id: string | null
    started_at: string
    ended_at: string | null
  }
  projects: Project[]
  categories: Category[]
}

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex items-center gap-2 py-2.5 px-5 rounded-xl bg-primary hover:bg-indigo-600 text-white font-medium text-sm shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
    >
      {pending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <>
          <Save className="w-4 h-4" />
          <span>Änderungen speichern</span>
        </>
      )}
    </button>
  )
}

export default function EditEntryForm({ entry, projects, categories }: EditEntryFormProps) {
  const updateEntryWithId = updateEntry.bind(null, entry.id)
  const [state, formAction] = useActionState(updateEntryWithId, null)

  const getISOStringForInput = (isoString: string | null) => {
    if (!isoString) return ''
    const date = new Date(isoString)
    const tzOffset = date.getTimezoneOffset() * 60000
    return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16)
  }

  const [startedAt, setStartedAt] = useState(getISOStringForInput(entry.started_at))
  const [endedAt, setEndedAt] = useState(
    getISOStringForInput(entry.ended_at || new Date().toISOString())
  )

  return (
    <div className="space-y-6 max-w-xl">
      {/* Header back navigation */}
      <div className="flex items-center gap-4">
        <Link
          href="/entries"
          className="p-2 bg-zinc-900 border border-border/80 hover:bg-zinc-800 text-zinc-300 rounded-xl transition-colors"
          title="Zurück zur Übersicht"
        >
          <ArrowLeft className="w-4.5 h-4.5" />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Eintrag bearbeiten</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Passe die Beschreibung, Zeiten oder Zuweisungen an.
          </p>
        </div>
      </div>

      <div className="glass rounded-2xl p-6 sm:p-8 shadow-xl">
        <form action={formAction} className="space-y-6">
          {state?.error && (
            <div className="p-3.5 rounded-lg bg-destructive/15 border border-destructive/20 text-destructive text-sm font-medium animate-in fade-in duration-300">
              {state.error}
            </div>
          )}

          {/* Description (Note) */}
          <div className="space-y-2">
            <label htmlFor="note" className="block text-sm font-medium text-zinc-300">
              Beschreibung / Notiz
            </label>
            <input
              id="note"
              name="note"
              type="text"
              defaultValue={entry.note}
              className="w-full px-4 py-3 rounded-lg border border-border bg-zinc-900/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-zinc-600 text-sm"
              placeholder="z.B. Besprechung"
            />
          </div>

          {/* Project & Category Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="projectId" className="block text-sm font-medium text-zinc-300">
                Projekt
              </label>
              <select
                id="projectId"
                name="projectId"
                defaultValue={entry.project_id || ''}
                className="w-full px-3 py-3 rounded-lg border border-border bg-zinc-900/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm font-medium cursor-pointer"
              >
                <option value="">-- Keins --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.icon} {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="categoryId" className="block text-sm font-medium text-zinc-300">
                Kategorie
              </label>
              <select
                id="categoryId"
                name="categoryId"
                defaultValue={entry.category_id || ''}
                className="w-full px-3 py-3 rounded-lg border border-border bg-zinc-900/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm font-medium cursor-pointer"
              >
                <option value="">-- Keine --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Start & End Date Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="startedAt" className="block text-sm font-medium text-zinc-300">
                Startzeit
              </label>
              <input
                id="startedAt"
                name="startedAt"
                type="datetime-local"
                required
                value={startedAt}
                onChange={(e) => setStartedAt(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-zinc-900/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm font-medium cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="endedAt" className="block text-sm font-medium text-zinc-300">
                Endzeit
              </label>
              <input
                id="endedAt"
                name="endedAt"
                type="datetime-local"
                required
                value={endedAt}
                onChange={(e) => setEndedAt(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-zinc-900/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm font-medium cursor-pointer"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-border/40 pt-5 mt-4">
            <Link
              href="/entries"
              className="py-2.5 px-4 rounded-xl border border-border bg-zinc-900/40 hover:bg-zinc-800 text-zinc-300 font-medium text-sm transition-colors"
            >
              Abbrechen
            </Link>
            <SubmitButton />
          </div>
        </form>
      </div>
    </div>
  )
}
