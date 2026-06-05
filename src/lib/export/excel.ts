import ExcelJS from 'exceljs'

interface ExportEntry {
  started_at: string
  ended_at: string | null
  note: string
  project: { name: string } | null
  category: { name: string } | null
}

export async function exportToExcel(entries: ExportEntry[]) {
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Zeiteinträge')

  ws.columns = [
    { header: 'Datum', key: 'date', width: 15 },
    { header: 'Start', key: 'start', width: 10 },
    { header: 'Ende', key: 'end', width: 10 },
    { header: 'Dauer (Std.)', key: 'duration', width: 15 },
    { header: 'Projekt', key: 'project', width: 25 },
    { header: 'Kategorie', key: 'category', width: 25 },
    { header: 'Notiz / Beschreibung', key: 'note', width: 45 },
  ]

  // Add styling to headers
  ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
  ws.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4F46E5' }, // Indigo-600
  }

  for (const e of entries) {
    const started = new Date(e.started_at)
    const ended = e.ended_at ? new Date(e.ended_at) : null
    
    // Duration in hours
    let duration = 0
    if (ended) {
      duration = (ended.getTime() - started.getTime()) / 3600000
    } else {
      duration = (new Date().getTime() - started.getTime()) / 3600000
    }

    ws.addRow({
      date: started.toLocaleDateString('de-DE'),
      start: started.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
      end: ended
        ? ended.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
        : 'läuft...',
      duration: duration.toFixed(2),
      project: e.project?.name || '',
      category: e.category?.name || '',
      note: e.note || '',
    })
  }

  // Generate buffer and trigger browser download
  const buffer = await wb.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `tracksy-zeiten-${new Date().toISOString().split('T')[0]}.xlsx`
  a.click()
  URL.revokeObjectURL(url)
}
