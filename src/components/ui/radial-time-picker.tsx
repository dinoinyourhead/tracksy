'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Keyboard, Clock, X } from 'lucide-react'

interface RadialTimePickerProps {
  isOpen: boolean
  onClose: () => void
  value: string // "HH:mm" in 24h format
  onChange: (value: string) => void
  label?: string
}

export default function RadialTimePicker({
  isOpen,
  onClose,
  value,
  onChange,
  label = 'Zeit auswählen',
}: RadialTimePickerProps) {
  // Parse initial 24h value
  const parseInitialTime = (timeStr: string) => {
    let initialHour = 12
    let initialMinute = 0

    if (timeStr && timeStr.includes(':')) {
      const [h24, m] = timeStr.split(':').map(Number)
      if (!isNaN(h24) && !isNaN(m)) {
        initialHour = h24 >= 0 && h24 < 24 ? h24 : 12
        initialMinute = Math.round(m / 15) * 15 % 60
      }
    }
    return { hour: initialHour, minute: initialMinute }
  }

  const initial = parseInitialTime(value)
  const [hour, setHour] = useState(initial.hour)
  const [minute, setMinute] = useState(initial.minute)
  
  // 'hours' | 'minutes' dial mode
  const [mode, setMode] = useState<'hours' | 'minutes'>('hours')
  const [isKeyboardMode, setIsKeyboardMode] = useState(false)
  
  // Keyboard inputs state
  const [kbHour, setKbHour] = useState(String(initial.hour))
  const [kbMinute, setKbMinute] = useState(String(initial.minute).padStart(2, '0'))

  const dialRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  // Synchronize internal state when value opens or changes
  useEffect(() => {
    if (isOpen) {
      const current = parseInitialTime(value)
      setHour(current.hour)
      setMinute(current.minute)
      setKbHour(String(current.hour))
      setKbMinute(String(current.minute).padStart(2, '0'))
      setMode('hours')
      setIsKeyboardMode(false)
    }
  }, [isOpen, value])

  if (!isOpen) return null

  // Math variables for clock dial
  const dialRadius = 95
  const center = 110

  // Calculate angle and update hour or minute
  const handleDialInteraction = (clientX: number, clientY: number) => {
    if (!dialRef.current) return
    const rect = dialRef.current.getBoundingClientRect()
    const x = clientX - rect.left - center
    const y = clientY - rect.top - center

    // Distance from center determines inner vs outer ring (for 24h clock)
    const dist = Math.sqrt(x * x + y * y)

    // Angle relative to top (12 / 00)
    const angleRad = Math.atan2(y, x)
    const angleDeg = angleRad * (180 / Math.PI)
    let deg = (angleDeg + 90) % 360
    if (deg < 0) deg += 360

    if (mode === 'hours') {
      let index = Math.round(deg / 30)
      if (index === 0) index = 12

      // Inner ring: dist < 63 -> represents 13 to 23, and 00 (as 0)
      // Outer ring: dist >= 63 -> represents 1 to 12
      let selectedHour = index
      if (dist < 63) {
        selectedHour = index === 12 ? 0 : index + 12
      }
      setHour(selectedHour)
      setKbHour(String(selectedHour))
    } else {
      // Snapping to 15-minute intervals: 0, 15, 30, 45
      // Each 15 mins is 90 degrees
      const selectedMinute = Math.round(deg / 90) * 15 % 60
      setMinute(selectedMinute)
      setKbMinute(String(selectedMinute).padStart(2, '0'))
    }
  }

  // Mouse & Touch events handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
    handleDialInteraction(e.clientX, e.clientY)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    e.preventDefault()
    handleDialInteraction(e.clientX, e.clientY)
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    if (mode === 'hours') {
      // Auto switch to minutes mode after selecting hours
      setTimeout(() => setMode('minutes'), 300)
    }
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true)
    if (e.touches[0]) {
      handleDialInteraction(e.touches[0].clientX, e.touches[0].clientY)
    }
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return
    if (e.touches[0]) {
      handleDialInteraction(e.touches[0].clientX, e.touches[0].clientY)
    }
  }

  const handleOk = () => {
    let finalHour = hour
    let finalMinute = minute

    if (isKeyboardMode) {
      let parsedHour = parseInt(kbHour, 10)
      let parsedMinute = parseInt(kbMinute, 10)

      if (isNaN(parsedHour) || parsedHour < 0 || parsedHour > 23) {
        parsedHour = 12
      }
      if (isNaN(parsedMinute) || parsedMinute < 0 || parsedMinute > 59) {
        parsedMinute = 0
      }

      // Snap keyboard minutes to nearest 15 mins
      parsedMinute = Math.round(parsedMinute / 15) * 15 % 60

      finalHour = parsedHour
      finalMinute = parsedMinute
    }

    const pad = (n: number) => String(n).padStart(2, '0')
    const time24 = `${pad(finalHour)}:${pad(finalMinute)}`
    onChange(time24)
    onClose()
  }

  // Outer ring hour elements (1–12) at 0.82 radius
  const hourPositionsOuter = Array.from({ length: 12 }, (_, i) => {
    const hVal = i + 1
    const angle = ((hVal * 30 - 90) * Math.PI) / 180
    const x = center + dialRadius * 0.82 * Math.cos(angle)
    const y = center + dialRadius * 0.82 * Math.sin(angle)
    return { value: hVal, label: String(hVal), x, y }
  })

  // Inner ring hour elements (13–23, 00) at 0.52 radius
  const hourPositionsInner = Array.from({ length: 12 }, (_, i) => {
    const index = i + 1 // 1 to 12
    const hVal = index === 12 ? 0 : index + 12
    const angle = ((index * 30 - 90) * Math.PI) / 180
    const x = center + dialRadius * 0.52 * Math.cos(angle)
    const y = center + dialRadius * 0.52 * Math.sin(angle)
    return { value: hVal, label: index === 12 ? '00' : String(hVal), x, y }
  })

  // Snapped minute elements angles (00, 15, 30, 45) at 0.80 radius
  const minutePositions = [
    { value: 0, label: '00', angle: -Math.PI / 2 },
    { value: 15, label: '15', angle: 0 },
    { value: 30, label: '30', angle: Math.PI / 2 },
    { value: 45, label: '45', angle: Math.PI },
  ].map((item) => {
    const x = center + dialRadius * 0.8 * Math.cos(item.angle)
    const y = center + dialRadius * 0.8 * Math.sin(item.angle)
    return { ...item, x, y }
  })

  // Pointer position coordinates
  const getPointerCoords = () => {
    let angle = 0
    let rFactor = 0.8
    if (mode === 'hours') {
      const isInner = hour === 0 || hour >= 13
      rFactor = isInner ? 0.52 : 0.82
      const angleIndex = isInner ? (hour === 0 ? 12 : hour - 12) : hour
      angle = ((angleIndex * 30 - 90) * Math.PI) / 180
    } else {
      angle = ((minute * 6 - 90) * Math.PI) / 180
      rFactor = 0.8
    }
    return {
      x: center + dialRadius * rFactor * Math.cos(angle),
      y: center + dialRadius * rFactor * Math.sin(angle),
    }
  }

  const pointerEnd = getPointerCoords()

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 animate-in fade-in duration-200">
      <div 
        className="glass border border-border/80 rounded-3xl w-full max-w-[340px] overflow-hidden shadow-2xl p-6 flex flex-col gap-6 animate-in zoom-in-95 duration-250 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Title */}
        <div className="flex justify-between items-center border-b border-border/30 pb-2">
          <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">
            {label}
          </span>
          <button 
            onClick={onClose} 
            className="text-zinc-500 hover:text-zinc-300 p-1 hover:bg-zinc-800/50 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top Digital Display (24h) */}
        <div className="flex justify-center items-center bg-zinc-900/60 border border-border/40 rounded-2xl p-4">
          <div className="flex items-center text-4xl font-extrabold tracking-tight text-zinc-100 font-mono">
            {/* Hour Selector Box */}
            <button
              onClick={() => {
                setIsKeyboardMode(false)
                setMode('hours')
              }}
              className={`px-4 py-1.5 rounded-xl transition-all ${
                !isKeyboardMode && mode === 'hours'
                  ? 'bg-primary text-white shadow-md shadow-indigo-500/20'
                  : 'hover:bg-zinc-800 text-zinc-450'
              }`}
            >
              {String(hour).padStart(2, '0')}
            </button>
            <span className="mx-2 text-zinc-600">:</span>
            {/* Minute Selector Box */}
            <button
              onClick={() => {
                setIsKeyboardMode(false)
                setMode('minutes')
              }}
              className={`px-4 py-1.5 rounded-xl transition-all ${
                !isKeyboardMode && mode === 'minutes'
                  ? 'bg-primary text-white shadow-md shadow-indigo-500/20'
                  : 'hover:bg-zinc-800 text-zinc-450'
              }`}
            >
              {String(minute).padStart(2, '0')}
            </button>
            <span className="text-sm font-bold text-zinc-500 ml-2.5">Uhr</span>
          </div>
        </div>

        {/* Middle Clock Face / Keyboard Mode Selector */}
        <div className="flex justify-center items-center h-[230px] relative">
          {isKeyboardMode ? (
            <div className="flex items-center gap-3 animate-in fade-in duration-200">
              <div className="flex flex-col items-center">
                <span className="text-zinc-500 text-[10px] uppercase font-bold mb-1">Stunde</span>
                <input
                  type="number"
                  min="0"
                  max="23"
                  value={kbHour}
                  onChange={(e) => setKbHour(e.target.value)}
                  className="w-16 h-16 text-center text-2xl font-bold rounded-xl border border-border bg-zinc-900/60 focus:outline-none focus:ring-2 focus:ring-primary text-zinc-100 font-mono"
                />
              </div>
              <span className="text-2xl font-bold text-zinc-500 mt-4">:</span>
              <div className="flex flex-col items-center">
                <span className="text-zinc-500 text-[10px] uppercase font-bold mb-1">Minute</span>
                <input
                  type="number"
                  min="0"
                  max="59"
                  step="15"
                  value={kbMinute}
                  onChange={(e) => setKbMinute(e.target.value)}
                  className="w-16 h-16 text-center text-2xl font-bold rounded-xl border border-border bg-zinc-900/60 focus:outline-none focus:ring-2 focus:ring-primary text-zinc-100 font-mono"
                />
              </div>
            </div>
          ) : (
            <div
              ref={dialRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleMouseUp}
              className="w-[220px] h-[220px] rounded-full bg-zinc-900/40 border border-border/40 relative cursor-pointer select-none shadow-inner animate-in fade-in duration-200"
            >
              {/* Dial center pin */}
              <div className="w-2 h-2 rounded-full bg-primary absolute left-[106px] top-[106px] z-10 shadow shadow-indigo-500/50" />

              {/* Hand/Pointer line */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <line
                  x1={center}
                  y1={center}
                  x2={pointerEnd.x}
                  y2={pointerEnd.y}
                  stroke="#6366f1"
                  strokeWidth="2.5"
                />
                <circle
                  cx={pointerEnd.x}
                  cy={pointerEnd.y}
                  r="13"
                  fill="#6366f1"
                  className="shadow shadow-indigo-500/50"
                />
              </svg>

              {/* Numbers grid */}
              {mode === 'hours' ? (
                <>
                  {/* Outer Ring Hours (1-12) */}
                  {hourPositionsOuter.map((p) => {
                    const isSelected = hour === p.value
                    return (
                      <div
                        key={`outer-${p.value}`}
                        className={`absolute w-7 h-7 flex items-center justify-center text-xs font-bold rounded-full transition-all -ml-3.5 -mt-3.5 ${
                          isSelected ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                        style={{ left: p.x, top: p.y, zIndex: isSelected ? 5 : 2 }}
                      >
                        {p.label}
                      </div>
                    )
                  })}
                  {/* Inner Ring Hours (13-23, 00) */}
                  {hourPositionsInner.map((p) => {
                    const isSelected = hour === p.value
                    return (
                      <div
                        key={`inner-${p.value}`}
                        className={`absolute w-7 h-7 flex items-center justify-center text-[10px] font-semibold rounded-full transition-all -ml-3.5 -mt-3.5 ${
                          isSelected ? 'text-white' : 'text-zinc-500 hover:text-zinc-350'
                        }`}
                        style={{ left: p.x, top: p.y, zIndex: isSelected ? 5 : 2 }}
                      >
                        {p.label}
                      </div>
                    )
                  })}
                </>
              ) : (
                minutePositions.map((p) => {
                  const isSelected = minute === p.value
                  return (
                    <div
                      key={p.value}
                      className={`absolute w-7 h-7 flex items-center justify-center text-xs font-bold rounded-full transition-all -ml-3.5 -mt-3.5 ${
                        isSelected ? 'text-white font-extrabold' : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                      style={{ left: p.x, top: p.y, zIndex: isSelected ? 5 : 2 }}
                    >
                      {p.label}
                    </div>
                  )
                })
              )}
            </div>
          )}
        </div>

        {/* Bottom Actions Row */}
        <div className="flex justify-between items-center border-t border-border/30 pt-4">
          <button
            onClick={() => setIsKeyboardMode(!isKeyboardMode)}
            className="p-2 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50 rounded-xl transition-colors"
            title={isKeyboardMode ? 'Uhr anzeigen' : 'Tastatureingabe'}
          >
            {isKeyboardMode ? <Clock className="w-5 h-5" /> : <Keyboard className="w-5 h-5" />}
          </button>
          
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-border/40 hover:bg-zinc-800/50 text-zinc-300 font-semibold text-xs rounded-xl transition-colors"
            >
              Abbrechen
            </button>
            <button
              onClick={handleOk}
              className="px-4 py-2 bg-primary hover:bg-indigo-650 text-white font-semibold text-xs rounded-xl shadow shadow-indigo-500/20 transition-all hover:shadow-indigo-500/35"
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
