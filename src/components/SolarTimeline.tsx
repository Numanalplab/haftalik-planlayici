import { useEffect, useState } from 'react'
import { TimeBlockCard } from './TimeBlockCard'
import { TIME_SLOT_ORDER } from '../types/planner'
import type { DayPlan, TimeSlotId } from '../types/planner'

interface SolarTimelineProps {
  dayPlan: DayPlan
  isToday: boolean
  onToggleBlockCompleted: (slotId: TimeSlotId) => void
  onEditBlock: (slotId: TimeSlotId) => void
  onSwapBlock: (slotId: TimeSlotId) => void
}

const START_MINUTES = 9 * 60 // 09:00
const END_MINUTES = 23 * 60 // 23:00

function getCurrentSolarStyle(minutes: number): {
  dotClass: string
  badgeClass: string
} {
  if (minutes < 12 * 60 + 30) {
    return {
      dotClass:
        'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)] dark:bg-yellow-300',
      badgeClass:
        'bg-amber-100 text-amber-900 ring-amber-300/80 dark:bg-amber-950/90 dark:text-yellow-200 dark:ring-yellow-400/50',
    }
  }
  if (minutes < 16 * 60) {
    return {
      dotClass:
        'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.8)] dark:bg-orange-400',
      badgeClass:
        'bg-orange-100 text-orange-900 ring-orange-300/80 dark:bg-orange-950/90 dark:text-orange-200 dark:ring-orange-400/50',
    }
  }
  if (minutes < 18 * 60 + 15) {
    return {
      dotClass:
        'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)] dark:bg-rose-400',
      badgeClass:
        'bg-rose-100 text-rose-900 ring-rose-300/80 dark:bg-rose-950/90 dark:text-rose-200 dark:ring-rose-400/50',
    }
  }
  return {
    dotClass:
      'bg-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.85)] dark:bg-violet-400',
    badgeClass:
      'bg-indigo-100 text-indigo-900 ring-indigo-300/80 dark:bg-violet-950/95 dark:text-violet-200 dark:ring-violet-400/50',
  }
}

export function SolarTimeline({
  dayPlan,
  isToday,
  onToggleBlockCompleted,
  onEditBlock,
  onSwapBlock,
}: SolarTimelineProps) {
  const [now, setNow] = useState<Date>(() => new Date())

  useEffect(() => {
    if (!isToday) return
    const timer = window.setInterval(() => {
      setNow(new Date())
    }, 60_000)
    return () => window.clearInterval(timer)
  }, [isToday])

  const totalMinutes = now.getHours() * 60 + now.getMinutes()
  const clampedRatio = Math.min(
    1,
    Math.max(0, (totalMinutes - START_MINUTES) / (END_MINUTES - START_MINUTES)),
  )
  const markerTopPercent = 4 + clampedRatio * 92
  const formattedTime = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes(),
  ).padStart(2, '0')}`
  const solarNowStyle = getCurrentSolarStyle(totalMinutes)

  return (
    <section
      className="relative overflow-x-clip"
      aria-label={`${dayPlan.fullLabel} zaman akışı`}
    >
      {/* Yukarıdan aşağıya kesintisiz güneş döngüsü gradyan şeridi */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-3 bottom-3 left-[52px] z-0 w-1.5 -translate-x-1/2 rounded-full opacity-95 sm:left-[68px] sm:w-2 dark:shadow-[0_0_14px_rgba(251,191,36,0.18)]"
        style={{
          background:
            'linear-gradient(180deg, #fde047 0%, #fbbf24 24%, #f97316 52%, #f43f5e 74%, #8b5cf6 88%, #312e81 100%)',
        }}
      />

      {/* Bugün için canlı "Şimdi" işaretçisi (09:00–23:00 aralığı) */}
      {isToday && (
        <div
          aria-hidden="true"
          title={`Şimdi: ${formattedTime}`}
          className="pointer-events-none absolute right-0 left-0 z-20 -translate-y-1/2 transition-all duration-700"
          style={{ top: `${markerTopPercent}%` }}
        >
          <span
            className={`absolute left-[52px] h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white sm:left-[68px] dark:ring-slate-950 ${solarNowStyle.dotClass}`}
          />
          <span
            className={`absolute left-0 w-[39px] -translate-y-1/2 rounded-md px-1 py-0.5 text-center text-[9px] font-bold leading-none ring-1 sm:w-[55px] sm:text-[10px] ${solarNowStyle.badgeClass}`}
          >
            Şimdi
          </span>
        </div>
      )}

      <div className="relative z-10 flex flex-col">
        {TIME_SLOT_ORDER.map((slotId, index) => {
          const block = dayPlan.blocks[slotId]
          return (
            <TimeBlockCard
              key={block.id}
              block={block}
              isLast={index === TIME_SLOT_ORDER.length - 1}
              onToggleComplete={() => onToggleBlockCompleted(slotId)}
              onEdit={() => onEditBlock(slotId)}
              onSwap={() => onSwapBlock(slotId)}
            />
          )
        })}
      </div>
    </section>
  )
}
