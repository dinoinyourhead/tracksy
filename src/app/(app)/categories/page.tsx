import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Plus, Edit3, Tag } from 'lucide-react'
import DeleteCategoryButton from '@/components/categories/delete-button'

export const revalidate = 0 // Disable caching for dynamic data updates

export default async function CategoriesPage() {
  const supabase = await createClient()
  const { data: categories, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true })

  if (error) {
    return (
      <div className="p-4 bg-destructive/15 border border-destructive/20 text-destructive rounded-xl">
        Fehler beim Laden der Kategorien: {error.message}
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Kategorien</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Organisiere deine Zeiteinträge nach Tätigkeitsbereichen (z.B. Meeting, Entwicklung).
          </p>
        </div>
        <Link
          href="/categories/new"
          className="flex items-center gap-2 py-2.5 px-4 rounded-xl bg-primary hover:bg-indigo-600 text-white font-medium text-sm shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Neue Kategorie</span>
        </Link>
      </div>

      {/* Categories Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2.5">
          <Tag className="w-5 h-5 text-emerald-400" />
          <span>Deine Kategorien ({categories?.length || 0})</span>
        </h2>

        {!categories || categories.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center border-dashed border-border/80">
            <Tag className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-zinc-300">Keine Kategorien vorhanden</h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto mt-1 mb-6">
              Erstelle deine erste Kategorie, um deine Arbeitszeiten nach Tätigkeiten zu filtern.
            </p>
            <Link
              href="/categories/new"
              className="inline-flex items-center gap-2 py-2 px-4 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-foreground font-medium text-sm transition-colors"
            >
              Kategorie anlegen
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <div
                key={category.id}
                className="glass glass-hover rounded-2xl p-5 flex flex-col justify-between h-40 group relative overflow-hidden"
                style={{ borderLeft: `4px solid ${category.color}` }}
              >
                <div>
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl" role="img" aria-label="category icon">
                        {category.icon}
                      </span>
                      <h3 className="font-bold text-lg text-zinc-200 group-hover:text-white transition-colors truncate max-w-[180px]">
                        {category.name}
                      </h3>
                    </div>
                    {/* Color indicator */}
                    <div
                      className="w-3 h-3 rounded-full shadow-sm"
                      style={{ backgroundColor: category.color }}
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center border-t border-border/40 pt-3 mt-4">
                  <span className="text-xs text-zinc-500 font-medium">
                    Erstellt: {new Date(category.created_at).toLocaleDateString('de-DE')}
                  </span>
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/categories/${category.id}/edit`}
                      className="p-2 text-zinc-500 hover:text-white transition-colors"
                      title="Kategorie bearbeiten"
                    >
                      <Edit3 className="w-4.5 h-4.5" />
                    </Link>
                    <DeleteCategoryButton id={category.id} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
