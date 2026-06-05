'use client'

import { deleteCategory } from '@/lib/actions/categories'
import { Trash2 } from 'lucide-react'
import { useTransition } from 'react'

export default function DeleteCategoryButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    if (
      confirm(
        'Möchtest du diese Kategorie wirklich löschen? Zugeordnete Zeiteinträge bleiben bestehen, verlieren aber ihre Kategoriezuordnung.'
      )
    ) {
      startTransition(async () => {
        try {
          await deleteCategory(id)
        } catch (err) {
          const errMsg = err instanceof Error ? err.message : String(err)
          alert('Fehler beim Löschen der Kategorie: ' + errMsg)
        }
      })
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      className="p-2 text-zinc-500 hover:text-destructive transition-colors disabled:opacity-50"
      title="Kategorie löschen"
    >
      <Trash2 className="w-4.5 h-4.5" />
    </button>
  )
}
