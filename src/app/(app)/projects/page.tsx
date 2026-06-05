import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Plus, Edit3, Folder, Archive } from 'lucide-react'
import DeleteProjectButton from '@/components/projects/delete-button'

export const revalidate = 0 // Disable caching for dynamic data updates

export default async function ProjectsPage() {
  const supabase = await createClient()
  const { data: projects, error } = await supabase
    .from('projects')
    .select('*')
    .order('name', { ascending: true })

  if (error) {
    return (
      <div className="p-4 bg-destructive/15 border border-destructive/20 text-destructive rounded-xl">
        Fehler beim Laden der Projekte: {error.message}
      </div>
    )
  }

  const activeProjects = projects?.filter((p) => !p.is_archived) || []
  const archivedProjects = projects?.filter((p) => p.is_archived) || []

  return (
    <div className="space-y-8">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Projekte</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Organisiere deine Zeiteinträge nach Projekten.
          </p>
        </div>
        <Link
          href="/projects/new"
          className="flex items-center gap-2 py-2.5 px-4 rounded-xl bg-primary hover:bg-indigo-600 text-white font-medium text-sm shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Neues Projekt</span>
        </Link>
      </div>

      {/* Active Projects Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2.5">
          <Folder className="w-5 h-5 text-indigo-400" />
          <span>Aktive Projekte ({activeProjects.length})</span>
        </h2>

        {activeProjects.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center border-dashed border-border/80">
            <Folder className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-zinc-300">Keine aktiven Projekte</h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto mt-1 mb-6">
              Erstelle dein erstes Projekt, um deine Arbeitszeiten besser zu kategorisieren.
            </p>
            <Link
              href="/projects/new"
              className="inline-flex items-center gap-2 py-2 px-4 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-foreground font-medium text-sm transition-colors"
            >
              Projekt anlegen
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeProjects.map((project) => (
              <div
                key={project.id}
                className="glass glass-hover rounded-2xl p-5 flex flex-col justify-between h-40 group relative overflow-hidden"
                style={{ borderLeft: `4px solid ${project.color}` }}
              >
                <div>
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl" role="img" aria-label="project icon">
                        {project.icon}
                      </span>
                      <h3 className="font-bold text-lg text-zinc-200 group-hover:text-white transition-colors truncate max-w-[180px]">
                        {project.name}
                      </h3>
                    </div>
                    {/* Color Dot indicator */}
                    <div
                      className="w-3 h-3 rounded-full shadow-sm"
                      style={{ backgroundColor: project.color }}
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center border-t border-border/40 pt-3 mt-4">
                  <span className="text-xs text-zinc-500 font-medium">
                    Erstellt: {new Date(project.created_at).toLocaleDateString('de-DE')}
                  </span>
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/projects/${project.id}/edit`}
                      className="p-2 text-zinc-500 hover:text-white transition-colors"
                      title="Projekt bearbeiten"
                    >
                      <Edit3 className="w-4.5 h-4.5" />
                    </Link>
                    <DeleteProjectButton id={project.id} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Archived Projects Section */}
      {archivedProjects.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-border/40">
          <h2 className="text-xl font-bold flex items-center gap-2.5 text-zinc-500">
            <Archive className="w-5 h-5" />
            <span>Archivierte Projekte ({archivedProjects.length})</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 opacity-60 hover:opacity-80 transition-opacity">
            {archivedProjects.map((project) => (
              <div
                key={project.id}
                className="glass rounded-2xl p-5 flex flex-col justify-between h-40 border-l-4 border-zinc-700 bg-zinc-950/20"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl opacity-60" role="img" aria-label="project icon">
                        {project.icon}
                      </span>
                      <h3 className="font-bold text-lg text-zinc-400 line-through truncate max-w-[180px]">
                        {project.name}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center border-t border-border/40 pt-3 mt-4">
                  <span className="text-xs text-zinc-600">Archiviert</span>
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/projects/${project.id}/edit`}
                      className="p-2 text-zinc-500 hover:text-white transition-colors"
                      title="Archivierung bearbeiten"
                    >
                      <Edit3 className="w-4.5 h-4.5" />
                    </Link>
                    <DeleteProjectButton id={project.id} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
