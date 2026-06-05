'use client'

import { exportToExcel } from '@/lib/export/excel'
import { exportToPdf } from '@/lib/export/pdf'
import { FileSpreadsheet, FileText } from 'lucide-react'

interface ExportEntry {
  started_at: string
  ended_at: string | null
  note: string
  project: { name: string } | null
  category: { name: string } | null
}

export default function ExportButtons({ entries }: { entries: ExportEntry[] }) {
  return (
    <div className="flex gap-2 w-full sm:w-auto">
      <button
        onClick={() => exportToExcel(entries)}
        disabled={entries.length === 0}
        className="flex-1 sm:flex-initial flex items-center justify-center gap-2 py-2 px-3.5 rounded-xl border border-border bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white font-medium text-xs transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
      >
        <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
        <span>Excel-Export</span>
      </button>
      <button
        onClick={() => exportToPdf(entries)}
        disabled={entries.length === 0}
        className="flex-1 sm:flex-initial flex items-center justify-center gap-2 py-2 px-3.5 rounded-xl border border-border bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white font-medium text-xs transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
      >
        <FileText className="w-4 h-4 text-rose-400" />
        <span>PDF-Export</span>
      </button>
    </div>
  )
}
