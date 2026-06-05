import { createClient } from '@/lib/supabase/server'

export interface DailyHour {
  dateStr: string // e.g. "06.06."
  hours: number
}

export interface DistributionItem {
  name: string
  value: number
  color: string
  icon: string
}

export interface DashboardData {
  totalHours7d: number
  totalHours30d: number
  activeProjectsCount: number
  dailyHours: DailyHour[]
  projectDistribution: DistributionItem[]
  categoryDistribution: DistributionItem[]
}

export async function getDashboardData(): Promise<DashboardData> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error('Nicht authentifiziert.')

  // Fetch entries from the last 30 days
  const date30DaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  const { data: entries, error } = await supabase
    .from('time_entries')
    .select(
      `
      id,
      started_at,
      ended_at,
      project_id,
      category_id,
      project:projects(id, name, color, icon),
      category:categories(id, name, color, icon)
    `
    )
    .eq('user_id', user.id)
    .gte('started_at', date30DaysAgo)

  if (error) throw error

  // Fetch active projects count
  const { count: activeProjectsCount } = await supabase
    .from('projects')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('is_archived', false)

  const rawEntries = entries || []
  const now = new Date()

  // Durations calculation helper
  const getDurationHours = (startedAt: string, endedAt: string | null) => {
    const start = new Date(startedAt).getTime()
    const end = endedAt ? new Date(endedAt).getTime() : now.getTime()
    return Math.max(0, end - start) / 3600000
  }

  // 1. Total Hours
  const limit7d = now.getTime() - 7 * 24 * 60 * 60 * 1000
  let total7d = 0
  let total30d = 0

  rawEntries.forEach((e) => {
    const duration = getDurationHours(e.started_at, e.ended_at)
    total30d += duration
    if (new Date(e.started_at).getTime() >= limit7d) {
      total7d += duration
    }
  })

  // 2. Daily Hours (Last 7 days, including 0-hour days)
  const dailyHours: DailyHour[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
    const label = d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) + '.'
    
    // Filter entries that fall on this day (local date matching)
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
    const dayEnd = dayStart + 24 * 60 * 60 * 1000

    let dayHoursSum = 0
    rawEntries.forEach((e) => {
      const entryTime = new Date(e.started_at).getTime()
      if (entryTime >= dayStart && entryTime < dayEnd) {
        dayHoursSum += getDurationHours(e.started_at, e.ended_at)
      }
    })

    dailyHours.push({
      dateStr: label,
      hours: Number(dayHoursSum.toFixed(2)),
    })
  }

  // 3. Project Distribution (last 30 days)
  const projectMap = new Map<string, { name: string; hours: number; color: string; icon: string }>()
  rawEntries.forEach((e) => {
    const duration = getDurationHours(e.started_at, e.ended_at)
    const projRaw = Array.isArray(e.project) ? e.project[0] : e.project
    const project = projRaw as { name: string; color: string; icon: string; id: string } | null
    const name = project?.name || 'Kein Projekt'
    const color = project?.color || '#3f3f46' // Zinc-700 fallback
    const icon = project?.icon || '📁'
    const key = project?.id || 'none'

    const existing = projectMap.get(key) || { name, hours: 0, color, icon }
    existing.hours += duration
    projectMap.set(key, existing)
  })

  const projectDistribution: DistributionItem[] = Array.from(projectMap.values())
    .map((p) => ({
      name: p.name,
      value: Number(p.hours.toFixed(2)),
      color: p.color,
      icon: p.icon,
    }))
    .filter((p) => p.value > 0)
    .sort((a, b) => b.value - a.value)

  // 4. Category Distribution (last 30 days)
  const categoryMap = new Map<string, { name: string; hours: number; color: string; icon: string }>()
  rawEntries.forEach((e) => {
    const duration = getDurationHours(e.started_at, e.ended_at)
    const catRaw = Array.isArray(e.category) ? e.category[0] : e.category
    const category = catRaw as { name: string; color: string; icon: string; id: string } | null
    const name = category?.name || 'Keine Kategorie'
    const color = category?.color || '#52525b' // Zinc-600 fallback
    const icon = category?.icon || '🏷️'
    const key = category?.id || 'none'

    const existing = categoryMap.get(key) || { name, hours: 0, color, icon }
    existing.hours += duration
    categoryMap.set(key, existing)
  })

  const categoryDistribution: DistributionItem[] = Array.from(categoryMap.values())
    .map((c) => ({
      name: c.name,
      value: Number(c.hours.toFixed(2)),
      color: c.color,
      icon: c.icon,
    }))
    .filter((c) => c.value > 0)
    .sort((a, b) => b.value - a.value)

  return {
    totalHours7d: Number(total7d.toFixed(2)),
    totalHours30d: Number(total30d.toFixed(2)),
    activeProjectsCount: activeProjectsCount || 0,
    dailyHours,
    projectDistribution,
    categoryDistribution,
  }
}
