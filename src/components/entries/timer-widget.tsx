'use client'

import { useState, useEffect, useTransition } from 'react'
import { startTimer, stopTimer } from '@/lib/actions/entries'
import { createClient } from '@/lib/supabase/client'
import { Play, Square, Clock } from 'lucide-react'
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

interface TimerWidgetProps {
  activeTimer: {
    id: string
    started_at: string
    note: string
    project_id: string | null
    category_id: string | null
  } | null
  projects: Project[]
  categories: Category[]
  userId: string
}

export default function TimerWidget({ activeTimer, projects, categories, userId }: TimerWidgetProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [note, setNote] = useState('')
  const [projectId, setProjectId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [elapsedTime, setElapsedTime] = useState('00:00:00')

  // Keep note, project, and category input values updated if timer starts/stops
  useEffect(() => {
    if (activeTimer) {
      setNote(activeTimer.note || '')
      setProjectId(activeTimer.project_id || '')
      setCategoryId(activeTimer.category_id || '')
    } else {
      setNote('')
      setProjectId('')
      setCategoryId('')
    }
  }, [activeTimer])

  // Count tick calculation for active timer
  useEffect(() => {
    if (!activeTimer) {
      setElapsedTime('00:00:00')
      return
    }

    const calculateElapsed = () => {
      const start = new Date(activeTimer.started_at).getTime()
      const now = new Date().getTime()
      const diff = Math.max(0, now - start)

      const hours = Math.floor(diff / 3600000)
      const minutes = Math.floor((diff % 3600000) / 60000)
      const seconds = Math.floor((diff % 60000) / 1000)

      const pad = (num: number) => String(num).padStart(2, '0')
      setElapsedTime(`${pad(hours)}:${pad(minutes)}:${pad(seconds)}`)
    }

    calculateElapsed()
    const interval = setInterval(calculateElapsed, 1000)

    return () => clearInterval(interval)
  }, [activeTimer])

  // Realtime subscription for multi-tab synchronization
  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel('timer-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'time_entries',
          filter: `user_id=eq.${userId}`,
        },
        () => {
          router.refresh()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId, router])

  const handleStart = () => {
    startTransition(async () => {
      const res = await startTimer(projectId || null, categoryId || null, note)
      if (res?.error) {
        alert('Fehler beim Starten des Timers: ' + res.error)
      }
    })
  }

  const handleStop = () => {
    if (!activeTimer) return
    startTransition(async () => {
      const res = await stopTimer(activeTimer.id)
      if (res?.error) {
        alert('Fehler beim Stoppen des Timers: ' + res.error)
      }
    })
  }

  return (
    <div className={`glass rounded-2xl p-5 border transition-all duration-300 flex flex-col justify-between h-full min-h-[296px] ${
      activeTimer 
        ? 'border-indigo-500/30 bg-indigo-950/5 shadow-lg shadow-indigo-500/5' 
        : 'border-border/60'
    }`}>
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-border/30 pb-2.5">
        <Clock className="w-5 h-5 text-indigo-400" />
        <h3 className="text-sm font-bold text-zinc-200">Live-Zeiterfassung</h3>
        <span className="text-[10px] text-zinc-500 font-semibold bg-zinc-800/60 border border-border/40 px-2 py-0.5 rounded-full ml-auto">
          Timer
        </span>
      </div>

      {/* Input Fields Stack */}
      <div className="space-y-3.5 py-3 flex-1 flex flex-col justify-center">
        {/* Note input */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
            Beschreibung / Notiz
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            disabled={!!activeTimer || isPending}
            placeholder={activeTimer ? 'Timer läuft...' : 'Woran arbeitest du gerade?'}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-zinc-900/30 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-zinc-650 text-xs font-medium"
          />
        </div>

        {/* Dropdowns Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Projekt
            </label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              disabled={!!activeTimer || isPending}
              className="w-full px-2 py-2.5 rounded-xl border border-border bg-zinc-900/40 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-xs font-semibold cursor-pointer"
            >
              <option value="">-- Projekt wählen --</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.icon} {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Kategorie
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={!!activeTimer || isPending}
              className="w-full px-2 py-2.5 rounded-xl border border-border bg-zinc-900/40 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-xs font-semibold cursor-pointer"
            >
              <option value="">-- Kategorie wählen --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Action Row */}
      <div className="flex items-center justify-between pt-3.5 border-t border-border/20 mt-1">
        <div className="font-mono text-xl font-bold tracking-wider text-zinc-100 bg-zinc-900/40 border border-border/40 px-3.5 py-1.5 rounded-xl">
          {elapsedTime}
        </div>

        {activeTimer ? (
          <button
            onClick={handleStop}
            disabled={isPending}
            className="flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-destructive hover:bg-red-650 text-white font-semibold text-xs shadow-md shadow-red-500/10 hover:shadow-red-500/20 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
          >
            <Square className="w-3.5 h-3.5 fill-white" />
            <span>Stoppen</span>
          </button>
        ) : (
          <button
            onClick={handleStart}
            disabled={isPending}
            className="flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-primary hover:bg-indigo-650 text-white font-semibold text-xs shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Starten</span>
          </button>
        )}
      </div>
    </div>
  )
}
