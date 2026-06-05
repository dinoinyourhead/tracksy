import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Plus, Edit3, Clock, Calendar } from 'lucide-react'
import TimerWidget from '@/components/entries/timer-widget'
import ManualTrackingWidget from '@/components/entries/manual-tracking-widget'
import EntryFilters from '@/components/entries/entry-filters'
import ExportButtons from '@/components/entries/export-buttons'
import DeleteEntryButton from '@/components/entries/delete-button'
import FormattedDateTime from '@/components/ui/formatted-date-time'

export const revalidate = 0 // Dynamic data, disable caching

interface PageProps {
  searchParams: Promise<{
    project?: string
    category?: string
    range?: string
  }>
}

// Helper to format duration in hours and minutes
function formatDuration(startedAt: string, endedAt: string | null) {
  const start = new Date(startedAt).getTime()
  const end = endedAt ? new Date(endedAt).getTime() : new Date().getTime()
  const diffMs = Math.max(0, end - start)

  const hours = Math.floor(diffMs / 3600000)
  const minutes = Math.floor((diffMs % 3600000) / 60000)

  if (hours > 0) {
    return `${hours} Std. ${minutes} Min.`
  }
  return `${minutes} Min.`
}

// Helper to calculate decimal hours
function getDecimalHours(startedAt: string, endedAt: string | null) {
  const start = new Date(startedAt).getTime()
  const end = endedAt ? new Date(endedAt).getTime() : new Date().getTime()
  const diffMs = Math.max(0, end - start)
  return (diffMs / 3600000).toFixed(2)
}

export default async function EntriesPage({ searchParams }: PageProps) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Resolve filters from URL
  const { project, category, range } = await searchParams

  // Fetch active timer (ended_at is null)
  // Using limit(1) instead of maybeSingle() to avoid errors when race conditions
  // cause multiple running timers (e.g. two tabs starting simultaneously)
  const { data: activeTimers } = await supabase
    .from('time_entries')
    .select('id, started_at, note, project_id, category_id')
    .eq('user_id', user.id)
    .is('ended_at', null)
    .order('started_at', { ascending: false })
    .limit(1)

  const activeTimer = activeTimers?.[0] ?? null

  // Fetch projects list for filter selection (active only)
  const { data: dbProjects } = await supabase
    .from('projects')
    .select('id, name, color, icon')
    .eq('user_id', user.id)
    .eq('is_archived', false)
    .order('name', { ascending: true })

  // Fetch categories list for filter selection
  const { data: dbCategories } = await supabase
    .from('categories')
    .select('id, name, color, icon')
    .eq('user_id', user.id)
    .order('name', { ascending: true })

  // Build filtered time entries query
  let entriesQuery = supabase
    .from('time_entries')
    .select(
      `
      id,
      started_at,
      ended_at,
      note,
      project_id,
      category_id,
      project:projects(id, name, color, icon),
      category:categories(id, name, color, icon)
    `
    )
    .eq('user_id', user.id)
    .order('started_at', { ascending: false })

  if (project) {
    entriesQuery = entriesQuery.eq('project_id', project)
  }

  if (category) {
    entriesQuery = entriesQuery.eq('category_id', category)
  }

  if (range === '7d') {
    const limitDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    entriesQuery = entriesQuery.gte('started_at', limitDate)
  } else if (range === '30d') {
    const limitDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    entriesQuery = entriesQuery.gte('started_at', limitDate)
  }

  const { data: entries, error } = await entriesQuery

  if (error) {
    return (
      <div className="p-4 bg-destructive/15 border border-destructive/20 text-destructive rounded-xl">
        Fehler beim Laden der Zeiteinträge: {error.message}
      </div>
    )
  }

  const activeProjects = dbProjects || []
  const activeCategories = dbCategories || []
  
  const pastEntries = (entries || []).map((e) => {
    // Normalize Supabase joint query arrays to single objects
    const proj = Array.isArray(e.project) ? e.project[0] : e.project
    const cat = Array.isArray(e.category) ? e.category[0] : e.category

    return {
      id: e.id,
      started_at: e.started_at,
      ended_at: e.ended_at,
      note: e.note,
      project_id: e.project_id,
      category_id: e.category_id,
      project: proj ? { id: proj.id as string, name: proj.name as string, color: proj.color as string, icon: proj.icon as string } : null,
      category: cat ? { id: cat.id as string, name: cat.name as string, color: cat.color as string, icon: cat.icon as string } : null,
    }
  })

  return (
    <div className="space-y-8">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Zeiteinträge</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Starte den Timer oder erfasse Zeiten manuell.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <ExportButtons entries={pastEntries} />
          <Link
            href="/entries/new"
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary hover:bg-indigo-600 text-white font-medium text-xs shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-[0.98] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Manueller Eintrag</span>
          </Link>
        </div>
      </div>

      {/* Tracking section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2">
          <ManualTrackingWidget projects={activeProjects} categories={activeCategories} />
        </div>
        <div className="lg:col-span-1">
          <TimerWidget
            activeTimer={activeTimer}
            projects={activeProjects}
            categories={activeCategories}
            userId={user.id}
          />
        </div>
      </div>

      {/* Filters section */}
      <EntryFilters projects={activeProjects} categories={activeCategories} />

      {/* Time Entries Table / Grid */}
      <div className="glass rounded-2xl overflow-hidden border border-border/40">
        {pastEntries.length === 0 ? (
          <div className="p-12 text-center">
            <Clock className="w-12 h-12 text-zinc-650 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-zinc-300">Keine Zeiteinträge gefunden</h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto mt-1">
              Erfasse deinen ersten Zeiteintrag oben über den Live-Timer oder füge ihn manuell hinzu.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border/40 bg-zinc-900/30 text-zinc-400 text-xs font-semibold uppercase tracking-wider">
                  <th className="px-6 py-4">Datum</th>
                  <th className="px-6 py-4">Beschreibung / Notiz</th>
                  <th className="px-6 py-4">Projekt</th>
                  <th className="px-6 py-4">Kategorie</th>
                  <th className="px-6 py-4">Zeitraum</th>
                  <th className="px-6 py-4 text-right">Dauer</th>
                  <th className="px-6 py-4 text-right">Aktionen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30 text-sm font-medium">
                {pastEntries.map((e) => {
                  const isRunning = !e.ended_at
                  return (
                    <tr
                      key={e.id}
                      className={`hover:bg-zinc-800/10 transition-colors ${
                        isRunning ? 'bg-indigo-500/5 text-indigo-200' : 'text-zinc-300'
                      }`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-zinc-500" />
                          <span>
                          <FormattedDateTime isoString={e.started_at} type="date" />
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={e.note ? 'text-zinc-200' : 'text-zinc-500 italic'}>
                          {e.note || 'Keine Beschreibung'}
                        </span>
                        {isRunning && (
                          <span className="ml-2.5 inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-indigo-500/20 text-indigo-400 animate-pulse">
                            läuft...
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {e.project ? (
                          <div className="flex items-center gap-2">
                            <span className="text-base">{e.project.icon}</span>
                            <span
                              className="px-2 py-0.5 rounded text-xs font-semibold border"
                              style={{
                                borderColor: `${e.project.color}33`,
                                backgroundColor: `${e.project.color}15`,
                                color: e.project.color,
                              }}
                            >
                              {e.project.name}
                            </span>
                          </div>
                        ) : (
                          <span className="text-zinc-650">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {e.category ? (
                          <div className="flex items-center gap-2">
                            <span className="text-base">{e.category.icon}</span>
                            <span
                              className="px-2 py-0.5 rounded text-xs font-semibold border"
                              style={{
                                borderColor: `${e.category.color}33`,
                                backgroundColor: `${e.category.color}15`,
                                color: e.category.color,
                              }}
                            >
                              {e.category.name}
                            </span>
                          </div>
                        ) : (
                          <span className="text-zinc-650">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-zinc-400">
                        <FormattedDateTime isoString={e.started_at} type="time" endedIsoString={e.ended_at} />
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        {isRunning ? (
                          <div className="font-semibold text-indigo-400 animate-pulse">
                            läuft...
                          </div>
                        ) : (
                          <>
                            <div className="font-semibold text-zinc-150">
                              {formatDuration(e.started_at, e.ended_at)}
                            </div>
                            <div className="text-xs text-zinc-500">
                              {getDecimalHours(e.started_at, e.ended_at)} Std.
                            </div>
                          </>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {!isRunning && (
                            <Link
                              href={`/entries/${e.id}/edit`}
                              className="p-1.5 text-zinc-500 hover:text-white transition-colors"
                              title="Eintrag bearbeiten"
                            >
                              <Edit3 className="w-4 h-4" />
                            </Link>
                          )}
                          <DeleteEntryButton id={e.id} />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
