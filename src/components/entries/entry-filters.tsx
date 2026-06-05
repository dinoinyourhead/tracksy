'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Filter, X } from 'lucide-react'

interface FilterProps {
  projects: { id: string; name: string; icon: string }[]
  categories: { id: string; name: string; icon: string }[]
}

export default function EntryFilters({ projects, categories }: FilterProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const projectVal = searchParams.get('project') || ''
  const categoryVal = searchParams.get('category') || ''
  const rangeVal = searchParams.get('range') || 'all'

  const updateFilters = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== 'all') {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    router.push(`/entries?${params.toString()}`)
  }

  const clearFilters = () => {
    router.push('/entries')
  }

  const hasActiveFilters = projectVal || categoryVal || rangeVal !== 'all'

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 glass rounded-2xl border border-border/40">
      <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
        <div className="flex items-center gap-2 text-zinc-400 text-sm font-semibold mr-2">
          <Filter className="w-4 h-4" />
          <span>Filtern nach:</span>
        </div>

        {/* Project Selector */}
        <select
          value={projectVal}
          onChange={(e) => updateFilters('project', e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-border bg-zinc-900/30 text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary font-medium"
        >
          <option value="">Alle Projekte</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.icon} {p.name}
            </option>
          ))}
        </select>

        {/* Category Selector */}
        <select
          value={categoryVal}
          onChange={(e) => updateFilters('category', e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-border bg-zinc-900/30 text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary font-medium"
        >
          <option value="">Alle Kategorien</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>

        {/* Range Selector */}
        <select
          value={rangeVal}
          onChange={(e) => updateFilters('range', e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-border bg-zinc-900/30 text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary font-medium"
        >
          <option value="all">Gesamter Zeitraum</option>
          <option value="7d">Letzte 7 Tage</option>
          <option value="30d">Letzte 30 Tage</option>
        </select>
      </div>

      {hasActiveFilters && (
        <button
          onClick={clearFilters}
          className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer py-1 px-2.5 rounded-lg bg-zinc-850 hover:bg-zinc-800"
        >
          <X className="w-3.5 h-3.5" />
          <span>Zurücksetzen</span>
        </button>
      )}
    </div>
  )
}
