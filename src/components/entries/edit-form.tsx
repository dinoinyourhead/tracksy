'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { updateEntry } from '@/lib/actions/entries'
import { useFormStatus } from 'react-dom'
import { Loader2, ArrowLeft, Save, Clock } from 'lucide-react'
import RadialTimePicker from '@/components/ui/radial-time-picker'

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
      className="flex items-center gap-2 py-2.5 px-5 rounded-xl bg-primary hover:bg-indigo-650 text-white font-semibold text-sm shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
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

  // Extract local date and local 24h time parts from UTC ISO strings
  const getLocalDateAnd24hTime = (isoString: string | null) => {
    if (!isoString) return { date: '', time: '' }
    const dateObj = new Date(isoString)
    const pad = (n: number) => String(n).padStart(2, '0')
    
    const year = dateObj.getFullYear()
    const month = pad(dateObj.getMonth() + 1)
    const day = pad(dateObj.getDate())
    const hours = pad(dateObj.getHours())
    const minutes = pad(Math.round(dateObj.getMinutes() / 15) * 15 % 60)
    
    return {
      date: `${year}-${month}-${day}`,
      time: `${hours}:${minutes}`
    }
  }

  const startLocal = getLocalDateAnd24hTime(entry.started_at)
  const endLocal = getLocalDateAnd24hTime(entry.ended_at || new Date().toISOString())

  const [date, setDate] = useState(startLocal.date)
  const [startedAtTime, setStartedAtTime] = useState(startLocal.time)
  const [endedAtTime, setEndedAtTime] = useState(endLocal.time)
  const [projectId, setProjectId] = useState(entry.project_id || '')
  const [categoryId, setCategoryId] = useState(entry.category_id || '')

  // Popover toggle states
  const [showStartPicker, setShowStartPicker] = useState(false)
  const [showEndPicker, setShowEndPicker] = useState(false)

  // Local component-to-UTC assembly
  const assembleDateTimeToISO = (dateStr: string, timeStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number)
    const [hour, minute] = timeStr.split(':').map(Number)
    const dateObj = new Date(year, month - 1, day, hour, minute)
    return dateObj.toISOString()
  }

  const [state, formAction] = useActionState(async (prevState: unknown, formData: FormData) => {
    // Project selection validation
    const selectedProj = formData.get('projectId') as string
    if (!selectedProj) {
      return { error: 'Bitte wähle ein Projekt aus.' }
    }

    try {
      const startISO = assembleDateTimeToISO(date, startedAtTime)
      const endISO = assembleDateTimeToISO(date, endedAtTime)

      if (new Date(startISO) > new Date(endISO)) {
        return { error: 'Die Startzeit muss vor der Endzeit liegen.' }
      }

      formData.set('startedAt', startISO)
      formData.set('endedAt', endISO)
      formData.set('redirectPath', '/entries') // Redirect to /entries list on success
    } catch {
      return { error: 'Fehler beim Formatieren der Uhrzeiten.' }
    }

    return await updateEntryWithId(prevState, formData)
  }, null)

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
              className="w-full px-4 py-3 rounded-xl border border-border bg-zinc-900/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all placeholder:text-zinc-650 text-sm font-medium"
              placeholder="z.B. Besprechung"
            />
          </div>

          {/* Project & Category Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="projectId" className="block text-sm font-medium text-zinc-300">
                Projekt <span className="text-red-500">*</span>
              </label>
              <select
                id="projectId"
                name="projectId"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full px-3 py-3 rounded-xl border border-border bg-zinc-900/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm font-medium cursor-pointer"
              >
                {projects.length !== 1 && (
                  <option value="">-- Projekt wählen --</option>
                )}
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
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-3 rounded-xl border border-border bg-zinc-900/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm font-medium cursor-pointer"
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

          {/* Date Selector */}
          <div className="space-y-2">
            <label htmlFor="date" className="block text-sm font-medium text-zinc-300">
              Datum
            </label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-zinc-900/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all text-sm font-medium cursor-pointer"
            />
          </div>

          {/* Start & End Time Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-300">
                Startzeit
              </label>
              <button
                type="button"
                onClick={() => setShowStartPicker(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-border bg-zinc-900/50 rounded-xl hover:bg-zinc-800/50 text-zinc-150 text-sm font-bold font-mono transition-colors"
              >
                <Clock className="w-4 h-4 text-zinc-500" />
                <span>{startedAtTime} Uhr</span>
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-300">
                Endzeit
              </label>
              <button
                type="button"
                onClick={() => setShowEndPicker(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-border bg-zinc-900/50 rounded-xl hover:bg-zinc-800/50 text-zinc-150 text-sm font-bold font-mono transition-colors"
              >
                <Clock className="w-4 h-4 text-zinc-500" />
                <span>{endedAtTime} Uhr</span>
              </button>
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

      {/* Start Time Radial Picker Popover */}
      <RadialTimePicker
        isOpen={showStartPicker}
        onClose={() => setShowStartPicker(false)}
        value={startedAtTime}
        onChange={setStartedAtTime}
        label="Startzeit wählen"
      />

      {/* End Time Radial Picker Popover */}
      <RadialTimePicker
        isOpen={showEndPicker}
        onClose={() => setShowEndPicker(false)}
        value={endedAtTime}
        onChange={setEndedAtTime}
        label="Endzeit wählen"
      />
    </div>
  )
}
