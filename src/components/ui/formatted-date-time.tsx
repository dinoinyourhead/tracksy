'use client'

import React, { useState, useEffect } from 'react'

interface FormattedDateTimeProps {
  isoString: string
  type: 'date' | 'time'
  endedIsoString?: string | null // Optional for time range
}

export default function FormattedDateTime({
  isoString,
  type,
  endedIsoString,
}: FormattedDateTimeProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!isoString) return null

  // Localized string in user's browser timezone
  const getFormattedString = () => {
    const startedDate = new Date(isoString)
    
    if (type === 'date') {
      return startedDate.toLocaleDateString('de-DE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    }

    if (type === 'time') {
      const startStr = startedDate.toLocaleTimeString('de-DE', {
        hour: '2-digit',
        minute: '2-digit',
      })
      if (endedIsoString === undefined) {
        return startStr
      }
      
      const endStr = endedIsoString
        ? new Date(endedIsoString).toLocaleTimeString('de-DE', {
            hour: '2-digit',
            minute: '2-digit',
          })
        : 'jetzt'
      return `${startStr} - ${endStr}`
    }

    return startedDate.toLocaleString('de-DE')
  }

  // Consistent UTC format for SSR (prevents hydration warnings)
  const getSsrFallbackString = () => {
    const startedDate = new Date(isoString)
    const pad = (n: number) => String(n).padStart(2, '0')

    if (type === 'date') {
      return `${pad(startedDate.getUTCDate())}.${pad(startedDate.getUTCMonth() + 1)}.${startedDate.getUTCFullYear()}`
    }
    
    if (type === 'time') {
      const startStr = `${pad(startedDate.getUTCHours())}:${pad(startedDate.getUTCMinutes())}`
      if (endedIsoString === undefined) {
        return startStr
      }
      const endStr = endedIsoString
        ? `${pad(new Date(endedIsoString).getUTCHours())}:${pad(new Date(endedIsoString).getUTCMinutes())}`
        : 'jetzt'
      return `${startStr} - ${endStr}`
    }

    return startedDate.toUTCString()
  }

  return (
    <span className="font-medium tracking-tight">
      {mounted ? getFormattedString() : getSsrFallbackString()}
    </span>
  )
}
