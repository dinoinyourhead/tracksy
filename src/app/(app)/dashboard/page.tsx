import { getDashboardData } from '@/lib/queries/aggregations'
import ChartDaily from '@/components/dashboard/chart-daily'
import ChartByProject from '@/components/dashboard/chart-by-project'
import ChartByCategory from '@/components/dashboard/chart-by-category'
import { Calendar, Folder, Clock, BarChart3, PieChart } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ManualTrackingWidget from '@/components/entries/manual-tracking-widget'

export const revalidate = 0 // Dynamic data updates

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch aggregation stats
  const data = await getDashboardData()

  // Fetch active projects
  const { data: dbProjects } = await supabase
    .from('projects')
    .select('id, name, color, icon')
    .eq('is_archived', false)
    .order('name', { ascending: true })

  // Fetch categories
  const { data: dbCategories } = await supabase
    .from('categories')
    .select('id, name, color, icon')
    .order('name', { ascending: true })

  const projects = dbProjects || []
  const categories = dbCategories || []

  return (
    <div className="space-y-8">
      {/* Header section */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Deine persönliche Zeit-Statistiken im Überblick.
        </p>
      </div>

      {/* Tracking section */}
      <div>
        <ManualTrackingWidget projects={projects} categories={categories} />
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* KPI 7 Days */}
        <div className="glass glass-hover rounded-2xl p-6 flex items-center justify-between border-l-4 border-indigo-500">
          <div className="space-y-1">
            <span className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">
              Letzte 7 Tage
            </span>
            <div className="text-3xl font-extrabold tracking-tight text-zinc-100">
              {data.totalHours7d.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} h
            </div>
            <p className="text-zinc-500 text-xs font-medium">Geleistete Arbeitszeit</p>
          </div>
          <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 30 Days */}
        <div className="glass glass-hover rounded-2xl p-6 flex items-center justify-between border-l-4 border-emerald-500">
          <div className="space-y-1">
            <span className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">
              Letzte 30 Tage
            </span>
            <div className="text-3xl font-extrabold tracking-tight text-zinc-100">
              {data.totalHours30d.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} h
            </div>
            <p className="text-zinc-500 text-xs font-medium">Gesamt-Arbeitszeit</p>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        {/* KPI Active Projects */}
        <div className="glass glass-hover rounded-2xl p-6 flex items-center justify-between border-l-4 border-purple-500">
          <div className="space-y-1">
            <span className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">
              Aktive Projekte
            </span>
            <div className="text-3xl font-extrabold tracking-tight text-zinc-100">
              {data.activeProjectsCount}
            </div>
            <p className="text-zinc-500 text-xs font-medium">Nicht archivierte Ordner</p>
          </div>
          <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
            <Folder className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Progression Chart (Span 2 columns on desktop) */}
        <div className="glass rounded-2xl p-6 lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-zinc-200">Stundenverlauf (Letzte 7 Tage)</h2>
          </div>
          <ChartDaily data={data.dailyHours} />
        </div>

        {/* Project Distribution Chart (Span 1 column) */}
        <div className="glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <PieChart className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold text-zinc-200">Projekte (Letzte 30 Tage)</h2>
          </div>
          <ChartByProject data={data.projectDistribution} />
        </div>

        {/* Category Distribution Chart (Span 3 columns / full width below) */}
        <div className="glass rounded-2xl p-6 lg:col-span-3 space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-400 rotate-90" />
            <h2 className="text-lg font-bold text-zinc-200">Kategorien (Letzte 30 Tage)</h2>
          </div>
          <ChartByCategory data={data.categoryDistribution} />
        </div>
      </div>
    </div>
  )
}
