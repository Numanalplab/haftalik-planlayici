import { DAY_ORDER } from '../types/planner'
import type { DayCompletionStat } from '../hooks/usePlannerStore'
import type { DayKey, DayPlan } from '../types/planner'

interface DayTabsProps {
  days: Record<DayKey, DayPlan>
  selectedDay: DayKey
  todayKey: DayKey
  statsByDay: Record<DayKey, DayCompletionStat>
  onSelectDay: (dayKey: DayKey) => void
  onUpdateDaySubtitle: (dayKey: DayKey, subtitle: string) => void
}

export function DayTabs({
  days,
  selectedDay,
  todayKey,
  statsByDay,
  onSelectDay,
  onUpdateDaySubtitle,
}: DayTabsProps) {
  const activeDay = days[selectedDay]
  const activeStat = statsByDay[selectedDay]

  return (
    <section className="space-y-3" aria-label="Gün seçimi">
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {DAY_ORDER.map((dayKey) => {
          const day = days[dayKey]
          const stat = statsByDay[dayKey]
          const isSelected = dayKey === selectedDay
          const isToday = dayKey === todayKey
          const isAllDone = stat.completed === stat.total

          return (
            <button
              key={dayKey}
              type="button"
              onClick={() => onSelectDay(dayKey)}
              className={`relative flex min-w-[66px] shrink-0 flex-col items-center justify-center rounded-2xl border px-3 py-2.5 text-center transition ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm dark:border-indigo-500 dark:bg-indigo-500'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500/50 dark:hover:bg-slate-800'
              }`}
            >
              {isToday && (
                <span
                  title="Bugün"
                  className={`absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full ${
                    isSelected ? 'bg-amber-300' : 'bg-indigo-500 dark:bg-indigo-400'
                  }`}
                />
              )}
              <span className="text-sm font-bold leading-tight">
                {day.shortLabel}
              </span>
              <span
                className={`mt-1 rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
                  isSelected
                    ? 'bg-white/20 text-white'
                    : isAllDone
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {stat.completed}/{stat.total}
              </span>
            </button>
          )
        })}
      </div>

      {/* Seçili günün tam adı ve düzenlenebilir alt başlığı */}
      <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {activeDay.fullLabel}
            </h2>
            {selectedDay === todayKey && (
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 dark:ring-1 dark:ring-indigo-500/40">
                Bugün
              </span>
            )}
          </div>
          <input
            type="text"
            value={activeDay.subtitle}
            onChange={(e) => onUpdateDaySubtitle(selectedDay, e.target.value)}
            placeholder="Günün odağını veya alt başlığını yaz..."
            aria-label={`${activeDay.fullLabel} alt başlığı`}
            className="mt-1 -ml-1 w-full rounded-lg border border-transparent bg-transparent px-1 py-0.5 text-sm font-medium text-slate-600 transition placeholder:text-slate-400 hover:border-slate-200 hover:bg-slate-50 focus:border-indigo-300 focus:bg-white focus:text-slate-900 focus:outline-none dark:text-slate-400 dark:placeholder:text-slate-500 dark:hover:border-slate-700 dark:hover:bg-slate-800/70 dark:focus:border-indigo-500 dark:focus:bg-slate-950 dark:focus:text-slate-100"
          />
        </div>

        <div className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {activeStat.completed === activeStat.total
            ? 'Tüm bloklar tamamlandı'
            : `${activeStat.completed} / ${activeStat.total} blok tamamlandı`}
        </div>
      </div>
    </section>
  )
}
