'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { updateProject } from '@/lib/actions/projects'
import { useFormStatus } from 'react-dom'
import { Loader2, ArrowLeft, Save, Archive } from 'lucide-react'

const COLOR_PRESETS = [
  '#6366f1', // Indigo
  '#10b981', // Emerald
  '#8b5cf6', // Violet
  '#f43f5e', // Rose
  '#f59e0b', // Amber
  '#0ea5e9', // Sky
  '#ec4899', // Pink
  '#14b8a6', // Teal
]

const ICON_PRESETS = ['📁', '💻', '🎨', '📝', '📞', '🚀', '📊', '🛠️', '☕', '💡']

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex items-center gap-2 py-2.5 px-5 rounded-xl bg-primary hover:bg-indigo-600 text-white font-medium text-sm shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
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

interface EditProjectFormProps {
  project: {
    id: string
    name: string
    color: string
    icon: string
    is_archived: boolean
  }
}

export default function EditProjectForm({ project }: EditProjectFormProps) {
  // Bind project ID as the first parameter of the Server Action
  const updateProjectWithId = updateProject.bind(null, project.id)
  const [state, formAction] = useActionState(updateProjectWithId, null)

  const [selectedColor, setSelectedColor] = useState(project.color)
  const [selectedIcon, setSelectedIcon] = useState(project.icon)
  const [isArchived, setIsArchived] = useState(project.is_archived)

  return (
    <div className="space-y-6 max-w-xl">
      {/* Header back navigation */}
      <div className="flex items-center gap-4">
        <Link
          href="/projects"
          className="p-2 bg-zinc-900 border border-border/80 hover:bg-zinc-800 text-zinc-300 rounded-xl transition-colors"
          title="Zurück zur Übersicht"
        >
          <ArrowLeft className="w-4.5 h-4.5" />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Projekt bearbeiten</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Passe Name, Aussehen und Archivierungsstatus an.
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

          {/* Hidden inputs to capture state values */}
          <input type="hidden" name="color" value={selectedColor} />
          <input type="hidden" name="icon" value={selectedIcon} />
          <input type="hidden" name="is_archived" value={isArchived ? 'true' : 'false'} />

          {/* Project Name */}
          <div className="space-y-2">
            <label htmlFor="name" className="block text-sm font-medium text-zinc-300">
              Projektname
            </label>
            <input
              id="name"
              name="name"
              type="text"
              defaultValue={project.name}
              required
              className="w-full px-4 py-3 rounded-lg border border-border bg-zinc-900/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-zinc-600 text-sm"
              placeholder="z.B. Website Redesign"
              maxLength={100}
            />
          </div>

          {/* Icon Selector Presets */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-300">Projekt-Symbol (Icon)</label>
            <div className="flex flex-wrap gap-2">
              {ICON_PRESETS.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setSelectedIcon(icon)}
                  className={`text-2xl w-11 h-11 flex items-center justify-center rounded-xl border transition-all ${
                    selectedIcon === icon
                      ? 'border-primary bg-primary/10 shadow-sm scale-105'
                      : 'border-border/80 bg-zinc-900/30 hover:bg-zinc-800/50 hover:scale-102'
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          {/* Color Presets & Custom Selector */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-300">Farbe</label>
            <div className="flex flex-wrap items-center gap-3">
              {COLOR_PRESETS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`w-9 h-9 rounded-full border-2 transition-all relative ${
                    selectedColor === color
                      ? 'border-white scale-110 shadow-lg'
                      : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}

              {/* Custom Native Color Picker */}
              <div className="relative flex items-center justify-center w-9 h-9 rounded-full border border-border bg-zinc-900/50 hover:bg-zinc-850 cursor-pointer overflow-hidden">
                <input
                  type="color"
                  value={selectedColor}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <span className="text-lg font-bold text-zinc-400 pointer-events-none">+</span>
              </div>
            </div>
          </div>

          {/* Project Archive Status */}
          <div className="space-y-2 pt-2">
            <label className="block text-sm font-medium text-zinc-300">Status</label>
            <button
              type="button"
              onClick={() => setIsArchived(!isArchived)}
              className={`flex items-center gap-3 w-full p-4 rounded-xl border text-left transition-all ${
                isArchived
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                  : 'border-border bg-zinc-900/20 text-zinc-400 hover:bg-zinc-800/30'
              }`}
            >
              <Archive className={`w-5 h-5 ${isArchived ? 'text-amber-400' : 'text-zinc-500'}`} />
              <div>
                <p className="text-sm font-semibold">Projekt archivieren</p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Archivierte Projekte werden in den Auswahllisten ausgeblendet, bleiben aber in Berichten sichtbar.
                </p>
              </div>
            </button>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-border/40 pt-5 mt-4">
            <Link
              href="/projects"
              className="py-2.5 px-4 rounded-xl border border-border bg-zinc-900/40 hover:bg-zinc-800 text-zinc-300 font-medium text-sm transition-colors"
            >
              Abbrechen
            </Link>
            <SubmitButton />
          </div>
        </form>
      </div>
    </div>
  )
}
