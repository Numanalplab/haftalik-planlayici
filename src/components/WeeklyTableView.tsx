import { ArrowLeftRight, Check, Clock } from 'lucide-react'
import {
  CATEGORY_META,
  DAY_ORDER,
  TIME_SLOT_META,
  TIME_SLOT_ORDER,
} from '../types/planner'
import type { DayCompletionStat } from '../hooks/usePlannerStore'
import type { DayKey, DayPlan, TimeSlotId } from '../types/planner'

interface WeeklyTableViewProps {
  days: Record<DayKey, DayPlan>
  todayKey: DayKey
  statsByDay: Record<DayKey, DayCompletionStat>
  onToggleBlockCompleted: (dayKey: DayKey, slotId: TimeSlotId) => void
  onEditBlock: (dayKey: DayKey, slotId: TimeSlotId) => void
  onSwapBlock: (dayKey: DayKey, slotId: TimeSlotId) => void
}

export function WeeklyTableView({
  days,
  todayKey,
  statsByDay,
  onToggleBlockCompleted,
  onEditBlock,
  onSwapBlock,
}: WeeklyTableViewProps) {
  return (
    <section
      className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:block dark:border-slate-800 dark:bg-slate-900"
      aria-label="Haftalık tablo görünümü"
    >
      <div className="overflow-x-auto">
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-100/80 dark:border-slate-800 dark:bg-slate-950/60">
              <th className="w-32 px-3 py-3 text-xs font-bold tracking-wide text-slate-600 uppercase dark:text-slate-400">
                Zaman Dilimi
              </th>
              {DAY_ORDER.map((dayKey) => {
                const day = days[dayKey]
                const stat = statsByDay[dayKey]
                const isToday = dayKey === todayKey
                return (
                  <th
                    key={dayKey}
                    className={`border-l border-slate-200 px-2.5 py-3 align-top dark:border-slate-800 ${
                      isToday ? 'bg-indigo-50/70 dark:bg-indigo-950/40' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-xs font-bold ${
                          isToday
                            ? 'text-indigo-700 dark:text-indigo-300'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {day.fullLabel}
                      </span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          stat.completed === stat.total
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300'
                            : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {stat.completed}/{stat.total}
                      </span>
                    </div>
                    {day.subtitle && (
                      <p className="mt-1 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {day.subtitle}
                      </p>
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>

          <tbody>
            {TIME_SLOT_ORDER.map((slotId) => {
              const slotMeta = TIME_SLOT_META[slotId]
              return (
                <tr
                  key={slotId}
                  className="border-b border-slate-200 last:border-b-0 dark:border-slate-800"
                >
                  <th
                    scope="row"
                    className="bg-slate-50/80 px-3 py-3 align-top text-xs dark:bg-slate-950/40"
                  >
                    <div className="font-bold text-slate-800 dark:text-slate-200">
                      {slotMeta.label}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {slotMeta.defaultTime}
                    </div>
                  </th>

                  {DAY_ORDER.map((dayKey) => {
                    const block = days[dayKey].blocks[slotId]
                    const categoryMeta = CATEGORY_META[block.category]
                    return (
                      <td
                        key={`${dayKey}-${slotId}`}
                        className="border-l border-slate-200 p-1.5 align-top dark:border-slate-800"
                      >
                        <div
                          className={`group flex h-full min-h-[122px] flex-col rounded-xl border border-l-4 p-2 transition ${categoryMeta.borderClass} ${
                            block.completed
                              ? 'border-slate-200/80 bg-slate-50 opacity-70 dark:border-slate-800 dark:bg-slate-950/60'
                              : `${categoryMeta.cardBorderClass} ${categoryMeta.bgClass} hover:shadow-xs`
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={block.completed}
                              aria-label={`${days[dayKey].fullLabel} ${block.title} tamamlandı olarak işaretle`}
                              onClick={(e) => {
                                e.stopPropagation()
                                onToggleBlockCompleted(dayKey, slotId)
                              }}
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                                block.completed
                                  ? categoryMeta.checkboxActiveClass
                                  : 'border-slate-300 bg-white text-transparent hover:border-slate-500 dark:border-slate-600 dark:bg-slate-900 dark:hover:border-slate-400'
                              }`}
                            >
                              <Check className="h-3 w-3 stroke-[3]" />
                            </button>

                            <div className="flex min-w-0 items-center gap-1">
                              <span
                                className={`truncate rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${categoryMeta.badgeClass}`}
                              >
                                {categoryMeta.label}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  onSwapBlock(dayKey, slotId)
                                }}
                                title="Taşı / Yer Değiştir"
                                aria-label={`${days[dayKey].fullLabel} ${block.title} bloğunu taşı veya yer değiştir`}
                                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-slate-400 opacity-70 transition hover:bg-white hover:text-indigo-600 hover:opacity-100 dark:text-slate-500 dark:hover:bg-slate-900 dark:hover:text-indigo-300"
                              >
                                <ArrowLeftRight className="h-3 w-3" />
                              </button>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onEditBlock(dayKey, slotId)}
                            className="mt-1.5 flex flex-1 flex-col text-left focus:outline-none"
                          >
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                              <Clock className="h-2.5 w-2.5" />
                              {block.timeRange}
                            </span>
                            <span
                              className={`mt-1 line-clamp-2 text-xs font-bold leading-snug ${
                                block.completed
                                  ? 'text-slate-500 line-through decoration-slate-400 dark:text-slate-500 dark:decoration-slate-600'
                                  : 'text-slate-900 dark:text-slate-100'
                              }`}
                            >
                              {block.title}
                            </span>
                            {block.description && (
                              <span
                                className={`mt-1 line-clamp-3 text-[11px] leading-snug ${
                                  block.completed
                                    ? 'text-slate-400 dark:text-slate-500'
                                    : 'text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {block.description}
                              </span>
                            )}
                          </button>
                        </div>
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
