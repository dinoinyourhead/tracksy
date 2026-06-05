'use client'

import { deleteEntry } from '@/lib/actions/entries'
import { Trash2 } from 'lucide-react'
import { useTransition } from 'react'

export default function DeleteEntryButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition()

  const handleDelete = () => {
    if (confirm('Möchtest du diesen Zeiteintrag wirklich löschen?')) {
      startTransition(async () => {
        const res = await deleteEntry(id)
        if (res?.error) {
          alert('Fehler beim Löschen des Eintrags: ' + res.error)
        }
      })
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      className="p-1.5 text-zinc-500 hover:text-destructive transition-colors disabled:opacity-50"
      title="Eintrag löschen"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  )
}
