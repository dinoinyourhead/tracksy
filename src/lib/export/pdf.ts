import jsPDF from 'jspdf'
import 'jspdf-autotable'

interface ExportEntry {
  started_at: string
  ended_at: string | null
  note: string
  project: { name: string } | null
  category: { name: string } | null
}

export function exportToPdf(entries: ExportEntry[]) {
  const doc = new jsPDF()

  // Header Title
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.setTextColor(17, 24, 39) // Slate-900
  doc.text('Tracksy — Zeiteinträge', 14, 20)

  // Subheader Metadata
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(107, 114, 128) // Slate-500
  doc.text(
    `Exportdatum: ${new Date().toLocaleDateString('de-DE')} | Einträge: ${entries.length}`,
    14,
    27
  )

  const headers = [['Datum', 'Start', 'Ende', 'Dauer (h)', 'Projekt', 'Kategorie', 'Notiz']]

  const body = entries.map((e) => {
    const started = new Date(e.started_at)
    const ended = e.ended_at ? new Date(e.ended_at) : null
    let duration = 0
    if (ended) {
      duration = (ended.getTime() - started.getTime()) / 3600000
    } else {
      duration = (new Date().getTime() - started.getTime()) / 3600000
    }

    return [
      started.toLocaleDateString('de-DE'),
      started.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
      ended
        ? ended.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
        : 'läuft...',
      duration.toFixed(2),
      e.project?.name || '',
      e.category?.name || '',
      e.note || '',
    ]
  })

  // Generate Table
  ;(doc as unknown as { autoTable: (options: unknown) => void }).autoTable({
    startY: 32,
    head: headers,
    body: body,
    theme: 'striped',
    headStyles: { fillColor: [79, 70, 229] }, // Indigo-600
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    columnStyles: {
      6: { cellWidth: 50 }, // Wrap note descriptions
    },
  })

  // Save/Download Trigger
  doc.save(`tracksy-zeiten-${new Date().toISOString().split('T')[0]}.pdf`)
}
