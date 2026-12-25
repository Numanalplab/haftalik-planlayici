import {
  ArrowLeftRight,
  Check,
  Moon,
  Pencil,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react'
import { CATEGORY_META, TIME_SLOT_META } from '../types/planner'
import type { TimeBlock, TimeSlotId } from '../types/planner'

interface SolarSlotMeta {
  axisLabel: string
  ticks: readonly string[]
  icon: typeof Sunrise
  timeTextClass: string
  nodeIdleClass: string
  nodeDoneClass: string
}

const SOLAR_SLOT_META: Record<TimeSlotId, SolarSlotMeta> = {
  morning: {
    axisLabel: '09:00',
    ticks: ['10:00', '11:00', '12:00'],
    icon: Sunrise,
    timeTextClass: 'text-amber-700 dark:text-yellow-300',
    nodeIdleClass:
      'border-amber-400 bg-amber-50 text-amber-600 shadow-xs hover:bg-amber-100 dark:border-yellow-300/85 dark:bg-slate-900 dark:text-yellow-300 dark:shadow-[0_0_12px_rgba(253,224,71,0.45)] dark:hover:bg-slate-800',
    nodeDoneClass:
      'border-amber-500 bg-amber-400 text-slate-950 shadow-xs dark:border-yellow-300 dark:bg-yellow-300 dark:text-slate-950 dark:shadow-[0_0_12px_rgba(253,224,71,0.55)]',
  },
  earlyAfternoon: {
    axisLabel: '13:00',
    ticks: ['14:00', '15:00'],
    icon: Sun,
    timeTextClass: 'text-orange-700 dark:text-amber-300',
    nodeIdleClass:
      'border-orange-400 bg-orange-50 text-orange-600 shadow-xs hover:bg-orange-100 dark:border-orange-400/85 dark:bg-slate-900 dark:text-amber-300 dark:shadow-[0_0_12px_rgba(249,115,22,0.45)] dark:hover:bg-slate-800',
    nodeDoneClass:
      'border-orange-500 bg-orange-500 text-white shadow-xs dark:border-amber-400 dark:bg-orange-500 dark:text-white dark:shadow-[0_0_12px_rgba(249,115,22,0.55)]',
  },
  lateAfternoon: {
    axisLabel: '16:00',
    ticks: ['17:00', '18:00'],
    icon: Sunset,
    timeTextClass: 'text-rose-700 dark:text-rose-300',
    nodeIdleClass:
      'border-rose-400 bg-rose-50 text-rose-600 shadow-xs hover:bg-rose-100 dark:border-rose-400/85 dark:bg-slate-900 dark:text-rose-300 dark:shadow-[0_0_12px_rgba(244,63,94,0.45)] dark:hover:bg-slate-800',
    nodeDoneClass:
      'border-rose-500 bg-rose-500 text-white shadow-xs dark:border-rose-400 dark:bg-rose-500 dark:text-white dark:shadow-[0_0_12px_rgba(244,63,94,0.55)]',
  },
  evening: {
    axisLabel: '18:30+',
    ticks: ['20:00', '22:00'],
    icon: Moon,
    timeTextClass: 'text-indigo-800 dark:text-violet-300',
    nodeIdleClass:
      'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-xs hover:bg-indigo-100 dark:border-violet-400/85 dark:bg-indigo-950 dark:text-violet-200 dark:shadow-[0_0_14px_rgba(139,92,246,0.5)] dark:hover:bg-indigo-900',
    nodeDoneClass:
      'border-indigo-600 bg-indigo-600 text-white shadow-xs dark:border-violet-400 dark:bg-violet-600 dark:text-white dark:shadow-[0_0_14px_rgba(139,92,246,0.6)]',
  },
}

interface TimeBlockCardProps {
  block: TimeBlock
  isLast?: boolean
  onToggleComplete: () => void
  onEdit: () => void
  onSwap: () => void
}

export function TimeBlockCard({
  block,
  isLast = false,
  onToggleComplete,
  onEdit,
  onSwap,
}: TimeBlockCardProps) {
  const categoryMeta = CATEGORY_META[block.category]
  const slotMeta = TIME_SLOT_META[block.slotId]
  const solarMeta = SOLAR_SLOT_META[block.slotId]
  const SolarIcon = solarMeta.icon
  const hasCustomTime =
    block.timeRange.trim() !== '' &&
    block.timeRange.trim() !== slotMeta.defaultTime

  return (
    <div className="relative flex items-stretch gap-2.5 sm:gap-3.5">
      {/* Sol sabit sütun: saat etiketleri, ince saat çizgileri ve düğüm kanalı */}
      <div className="flex w-16 shrink-0 items-stretch sm:w-20">
        <div className="flex min-w-0 flex-1 flex-col items-end pt-3 pr-1.5">
          <span
            className={`text-[11px] font-extrabold leading-none tracking-tight tabular-nums sm:text-xs ${solarMeta.timeTextClass} ${
              block.completed ? 'opacity-70' : ''
            }`}
          >
            {solarMeta.axisLabel}
          </span>

          <div
            aria-hidden="true"
            className={`flex flex-1 flex-col items-end justify-evenly py-2 ${
              isLast ? 'pb-1' : ''
            }`}
          >
            {solarMeta.ticks.map((tick) => (
              <div key={tick} className="flex items-center gap-1">
                <span className="hidden text-[9px] font-medium leading-none tabular-nums text-slate-400 sm:inline dark:text-slate-500">
                  {tick}
                </span>
                <span className="h-px w-2 bg-slate-300/90 dark:bg-slate-700" />
              </div>
            ))}
          </div>
        </div>

        {/* Düğüm kanalı (merkezi mobilde 52px, sm+ 68px -> kesintisiz güneş şeridiyle hizalı) */}
        <div className="relative flex w-6 shrink-0 flex-col items-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onToggleComplete()
            }}
            aria-label={
              block.completed
                ? `${block.title} tamamlandı işaretini kaldır`
                : `${block.title} tamamlandı olarak işaretle`
            }
            title={
              block.completed
                ? 'Tamamlandı (geri almak için tıkla)'
                : 'Tamamlandı olarak işaretle'
            }
            className={`relative z-10 mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition focus:outline-none focus:ring-2 focus:ring-amber-300 sm:h-7 sm:w-7 dark:focus:ring-amber-400/40 ${
              block.completed
                ? solarMeta.nodeDoneClass
                : solarMeta.nodeIdleClass
            }`}
          >
            {block.completed ? (
              <Check className="h-3.5 w-3.5 stroke-[3]" />
            ) : (
              <SolarIcon className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Sağ sütun: zaman dilimine hizalanmış görev kartı */}
      <div className={`min-w-0 flex-1 ${isLast ? '' : 'pb-3.5'}`}>
        <article
          className={`group relative flex items-start gap-2.5 rounded-2xl border border-l-4 px-3.5 py-2.5 shadow-xs transition active:scale-[0.99] sm:gap-3 sm:px-4 sm:py-3 ${categoryMeta.borderClass} ${
            block.completed
              ? 'border-slate-200 bg-slate-50/90 opacity-70 dark:border-slate-800 dark:bg-slate-900/60'
              : `${categoryMeta.cardBorderClass} ${categoryMeta.bgClass} hover:shadow-sm`
          }`}
        >
          {/* Kart içi onay kutusu */}
          <button
            type="button"
            role="checkbox"
            aria-checked={block.completed}
            aria-label={`${block.title} tamamlandı olarak işaretle`}
            onClick={(e) => {
              e.stopPropagation()
              onToggleComplete()
            }}
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-500/40 ${
              block.completed
                ? categoryMeta.checkboxActiveClass
                : 'border-slate-300 bg-white text-transparent hover:border-slate-500 dark:border-slate-600 dark:bg-slate-900 dark:hover:border-slate-400'
            }`}
          >
            <Check className="h-3.5 w-3.5 stroke-[3]" />
          </button>

          {/* Kart gövdesi (tıklanınca düzenleme modalını açar) */}
          <button
            type="button"
            onClick={onEdit}
            className="flex min-w-0 flex-1 flex-col pr-1 text-left focus:outline-none"
          >
            <div className="flex w-full flex-wrap items-center gap-1.5 pr-14 sm:gap-2 sm:pr-24">
              <span className="text-[11px] font-bold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                {slotMeta.label}
              </span>
              {hasCustomTime && (
                <span className="rounded-md bg-white/85 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-slate-600 ring-1 ring-slate-200/80 dark:bg-slate-900/80 dark:text-slate-300 dark:ring-slate-700">
                  {block.timeRange}
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${categoryMeta.badgeClass}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${categoryMeta.dotClass}`}
                />
                {categoryMeta.label}
              </span>
            </div>

            <h3
              className={`mt-1.5 text-sm font-bold leading-snug sm:text-base ${
                block.completed
                  ? 'text-slate-500 line-through decoration-slate-400 dark:text-slate-500 dark:decoration-slate-600'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {block.title}
            </h3>

            {block.description && (
              <p
                className={`mt-0.5 text-xs leading-relaxed sm:text-sm ${
                  block.completed
                    ? 'text-slate-400 dark:text-slate-500'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {block.description}
              </p>
            )}
          </button>

          {/* Sağ üst hızlı aksiyonlar: Taşı/Yer Değiştir & Düzenle */}
          <div className="absolute top-2.5 right-2.5 flex items-center gap-0.5 sm:top-3 sm:right-3 sm:gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onSwap()
              }}
              title="Taşı / Yer Değiştir"
              aria-label={`${block.title} bloğunu taşı veya yer değiştir`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-transparent text-slate-400 transition hover:border-indigo-200 hover:bg-white hover:text-indigo-600 dark:text-slate-500 dark:hover:border-indigo-500/40 dark:hover:bg-slate-900 dark:hover:text-indigo-300"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onEdit()
              }}
              title="Düzenle"
              aria-label={`${block.title} bloğunu düzenle`}
              className="inline-flex h-7 items-center gap-1 rounded-lg px-1.5 text-[11px] font-medium text-slate-400 transition hover:bg-white hover:text-indigo-600 dark:text-slate-500 dark:hover:bg-slate-900 dark:hover:text-indigo-300"
            >
              <Pencil className="h-3 w-3" />
              <span className="hidden sm:inline">Düzenle</span>
            </button>
          </div>
        </article>
      </div>
    </div>
  )
}
