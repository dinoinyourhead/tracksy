'use client'

import { useState, useEffect, useTransition } from 'react'
import { startTimer, stopTimer } from '@/lib/actions/entries'
import { createClient } from '@/lib/supabase/client'
import { Play, Square, Loader2 } from 'lucide-react'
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
          // Trigger route data refresh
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
      try {
        await startTimer(projectId || null, categoryId || null, note)
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err)
        alert('Fehler beim Starten des Timers: ' + errMsg)
      }
    })
  }

  const handleStop = () => {
    if (!activeTimer) return
    startTransition(async () => {
      try {
        await stopTimer(activeTimer.id)
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err)
        alert('Fehler beim Stoppen des Timers: ' + errMsg)
      }
    })
  }

  return (
    <div className={`glass rounded-2xl p-5 border transition-all duration-300 ${
      activeTimer 
        ? 'border-indigo-500/30 bg-indigo-950/5 shadow-lg shadow-indigo-500/5' 
        : 'border-border/60'
    }`}>
      <div className="flex flex-col lg:flex-row items-center gap-4">
        {/* Note input */}
        <div className="w-full lg:flex-1">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            disabled={!!activeTimer || isPending}
            placeholder={activeTimer ? 'Timer läuft...' : 'Woran arbeitest du gerade?'}
            className="w-full px-4 py-3 rounded-xl border border-border bg-zinc-900/30 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-zinc-600 text-sm font-medium"
          />
        </div>

        {/* Project Selector */}
        <div className="w-full sm:w-1/2 lg:w-48">
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            disabled={!!activeTimer || isPending}
            className="w-full px-3 py-3 rounded-xl border border-border bg-zinc-900/40 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm font-medium cursor-pointer"
          >
            <option value="">-- Projekt wählen --</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.icon} {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Category Selector */}
        <div className="w-full sm:w-1/2 lg:w-48">
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            disabled={!!activeTimer || isPending}
            className="w-full px-3 py-3 rounded-xl border border-border bg-zinc-900/40 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm font-medium cursor-pointer"
          >
            <option value="">-- Kategorie wählen --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon} {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Display Timer or Actions */}
        <div className="flex items-center justify-between w-full lg:w-auto gap-5 border-t lg:border-t-0 border-border/40 pt-4 lg:pt-0">
          {/* Ticking time output */}
          <div className="font-mono text-2xl font-bold tracking-wider text-zinc-100 min-w-[110px] text-center">
            {elapsedTime}
          </div>

          {activeTimer ? (
            <button
              onClick={handleStop}
              disabled={isPending}
              className="flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-destructive hover:bg-red-600 text-white font-semibold text-sm shadow-md shadow-red-500/10 hover:shadow-red-500/20 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Square className="w-4 h-4 fill-white" />
                  <span>Stoppen</span>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleStart}
              disabled={isPending}
              className="flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-primary hover:bg-indigo-600 text-white font-semibold text-sm shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  <span>Starten</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
