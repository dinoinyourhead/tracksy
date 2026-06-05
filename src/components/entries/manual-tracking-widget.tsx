'use client'

import { useActionState, useState } from 'react'
import { createManualEntry } from '@/lib/actions/entries'
import { useFormStatus } from 'react-dom'
import { Loader2, Plus, Clock } from 'lucide-react'
import RadialTimePicker from '@/components/ui/radial-time-picker'
import { useRouter } from 'next/navigation'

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

interface ManualTrackingWidgetProps {
  projects: Project[]
  categories: Category[]
  redirectPath?: string
}

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-primary hover:bg-indigo-650 text-white font-semibold text-sm shadow-md shadow-indigo-500/10 hover:shadow-indigo-505/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer w-full lg:w-auto min-w-[150px]"
    >
      {pending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <>
          <Plus className="w-4 h-4" />
          <span>Eintrag buchen</span>
        </>
      )}
    </button>
  )
}

export default function ManualTrackingWidget({
  projects,
  categories,
  redirectPath = '',
}: ManualTrackingWidgetProps) {
  const router = useRouter()

  // Pre-fill local date
  const getTodayLocalDateString = () => {
    const d = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  }

  // Pre-fill start / end times
  const get24hString = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0')
    const hours = d.getHours()
    // Snap minutes to nearest 15 mins (0, 15, 30, 45)
    const minutes = Math.round(d.getMinutes() / 15) * 15 % 60
    return `${pad(hours)}:${pad(minutes)}`
  }

  const now = new Date()
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)

  const [date, setDate] = useState(getTodayLocalDateString())
  const [startedAtTime, setStartedAtTime] = useState(get24hString(oneHourAgo))
  const [endedAtTime, setEndedAtTime] = useState(get24hString(now))
  const [note, setNote] = useState('')
  const [categoryId, setCategoryId] = useState('')

  // Project pre-selection rule: if projects.length === 1, auto-select it. Otherwise select empty.
  const [projectId, setProjectId] = useState(() => {
    return projects.length === 1 ? projects[0].id : ''
  })

  // Time picker popover triggers
  const [showStartPicker, setShowStartPicker] = useState(false)
  const [showEndPicker, setShowEndPicker] = useState(false)

  // Local component-to-UTC assembly
  const assembleDateTimeToISO = (dateStr: string, timeStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number)
    const [hour, minute] = timeStr.split(':').map(Number)
    const dateObj = new Date(year, month - 1, day, hour, minute)
    return dateObj.toISOString()
  }

  // Action State Wrapper for form
    const [state, formAction] = useActionState(async (prevState: unknown, formData: FormData) => {
    // Validation
    const proj = formData.get('projectId') as string
    if (!proj) {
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
      if (redirectPath) {
        formData.set('redirectPath', redirectPath)
      }
    } catch {
      return { error: 'Fehler beim Formatieren der Uhrzeiten.' }
    }

    const res = await createManualEntry(prevState, formData)

    if (res?.success) {
      // Clear forms
      setNote('')
      setCategoryId('')
      const freshNow = new Date()
      const freshHourAgo = new Date(freshNow.getTime() - 60 * 60 * 1000)
      setStartedAtTime(get24hString(freshHourAgo))
      setEndedAtTime(get24hString(freshNow))
      setDate(getTodayLocalDateString())
      if (projects.length > 1) {
        setProjectId('')
      }
      // Trigger Next.js UI refresh
      router.refresh()
    }

    return res
  }, null)

  return (
    <div className="glass border border-border/60 rounded-2xl p-5 shadow-lg shadow-zinc-950/20 space-y-4">
      <div className="flex items-center gap-2 border-b border-border/30 pb-2.5">
        <Clock className="w-5 h-5 text-indigo-400" />
        <h3 className="text-sm font-bold text-zinc-200">Manuelle Zeiterfassung</h3>
        <span className="text-[10px] text-zinc-500 font-semibold bg-zinc-800/60 border border-border/40 px-2 py-0.5 rounded-full ml-auto">
          Fokus
        </span>
      </div>

      <form action={formAction} className="space-y-4">
        {state?.error && (
          <div className="p-3 rounded-xl bg-destructive/15 border border-destructive/20 text-destructive text-xs font-semibold animate-in fade-in duration-200">
            {state.error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          {/* Note Input */}
          <div className="lg:col-span-4 space-y-1.5">
            <label htmlFor="widget-note" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Beschreibung / Notiz
            </label>
            <div className="relative">
              <input
                id="widget-note"
                name="note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Woran hast du gearbeitet?"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-zinc-900/40 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-xs font-medium placeholder:text-zinc-600"
              />
            </div>
          </div>

          {/* Project Dropdown */}
          <div className="lg:col-span-2 space-y-1.5">
            <label htmlFor="widget-projectId" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Projekt <span className="text-red-500">*</span>
            </label>
            <select
              id="widget-projectId"
              name="projectId"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full px-2 py-2.5 rounded-xl border border-border bg-zinc-900/40 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-xs font-semibold cursor-pointer"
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

          {/* Category Dropdown */}
          <div className="lg:col-span-2 space-y-1.5">
            <label htmlFor="widget-categoryId" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Kategorie
            </label>
            <select
              id="widget-categoryId"
              name="categoryId"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-2 py-2.5 rounded-xl border border-border bg-zinc-900/40 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-xs font-semibold cursor-pointer"
            >
              <option value="">-- Keine --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Date Picker */}
          <div className="lg:col-span-2 space-y-1.5">
            <label htmlFor="widget-date" className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Datum
            </label>
            <div className="relative">
              <input
                id="widget-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-zinc-900/40 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-xs font-semibold cursor-pointer"
              />
            </div>
          </div>

          {/* Time Picker Buttons */}
          <div className="lg:col-span-2 grid grid-cols-2 gap-2">
            {/* Start Time */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Start
              </label>
              <button
                type="button"
                onClick={() => setShowStartPicker(true)}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 border border-border bg-zinc-900/40 rounded-xl hover:bg-zinc-800/40 text-zinc-200 text-xs font-bold font-mono transition-colors"
              >
                <span>{startedAtTime}</span>
              </button>
            </div>

            {/* End Time */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Ende
              </label>
              <button
                type="button"
                onClick={() => setShowEndPicker(true)}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 border border-border bg-zinc-900/40 rounded-xl hover:bg-zinc-800/40 text-zinc-200 text-xs font-bold font-mono transition-colors"
              >
                <span>{endedAtTime}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Save Row */}
        <div className="flex justify-end pt-2 border-t border-border/20">
          <SubmitButton />
        </div>
      </form>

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
