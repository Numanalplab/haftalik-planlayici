import { useEffect, useState } from 'react'
import { ArrowLeftRight, Check, Clock, Pencil, X } from 'lucide-react'
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  DAY_META,
  DAY_ORDER,
  TIME_SLOT_META,
  TIME_SLOT_ORDER,
} from '../types/planner'
import type {
  Category,
  DayKey,
  DayPlan,
  TimeBlock,
  TimeSlotId,
} from '../types/planner'
import type { BlockUpdates } from '../hooks/usePlannerStore'

export type BlockModalTab = 'edit' | 'swap'

interface BlockEditModalProps {
  dayKey: DayKey
  slotId: TimeSlotId
  block: TimeBlock
  allDays: Record<DayKey, DayPlan>
  initialTab?: BlockModalTab
  onSave: (updates: BlockUpdates) => void
  onSwap: (targetDay: DayKey, targetSlot: TimeSlotId) => void
  onClose: () => void
}

export function BlockEditModal({
  dayKey,
  slotId,
  block,
  allDays,
  initialTab = 'edit',
  onSave,
  onSwap,
  onClose,
}: BlockEditModalProps) {
  const [activeTab, setActiveTab] = useState<BlockModalTab>(initialTab)
  const [title, setTitle] = useState(block.title)
  const [description, setDescription] = useState(block.description)
  const [timeRange, setTimeRange] = useState(block.timeRange)
  const [category, setCategory] = useState<Category>(block.category)
  const [completed, setCompleted] = useState(block.completed)

  const [targetDay, setTargetDay] = useState<DayKey>(dayKey)
  const [targetSlot, setTargetSlot] = useState<TimeSlotId>(() => {
    const nextIdx =
      (TIME_SLOT_ORDER.indexOf(slotId) + 1) % TIME_SLOT_ORDER.length
    return TIME_SLOT_ORDER[nextIdx]
  })

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    onSave({
      title: title.trim() || 'Başlıksız Blok',
      description: description.trim(),
      timeRange: timeRange.trim() || TIME_SLOT_META[slotId].defaultTime,
      category,
      completed,
    })
    onClose()
  }

  const isSameSlot = targetDay === dayKey && targetSlot === slotId
  const targetPreviewBlock = allDays[targetDay].blocks[targetSlot]
  const sourceCategoryMeta = CATEGORY_META[block.category]

  const handleSwapConfirm = () => {
    if (isSameSlot) return
    onSwap(targetDay, targetSlot)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] sm:items-center sm:p-4 dark:bg-black/70"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="block-edit-title"
    >
      <div
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6 dark:border dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-200 sm:hidden dark:bg-slate-700" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              {DAY_META[dayKey].fullLabel} • {TIME_SLOT_META[slotId].label}
            </p>
            <h2
              id="block-edit-title"
              className="mt-0.5 text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              {activeTab === 'edit'
                ? 'Zaman Bloğunu Düzenle'
                : 'Taşı / Yer Değiştir'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Düzenle / Taşı sekmesi */}
        <div
          className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'edit'}
            onClick={() => setActiveTab('edit')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'edit'
                ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-800 dark:text-indigo-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Düzenle</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'swap'}
            onClick={() => setActiveTab('swap')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'swap'
                ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-800 dark:text-indigo-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>Taşı / Yer Değiştir</span>
          </button>
        </div>

        {activeTab === 'edit' ? (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="block-title-input"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Başlık
              </label>
              <input
                id="block-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn. Lisansüstü Ders Bloğu"
                autoFocus
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="block-time-input"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Saat Aralığı
              </label>
              <div className="relative">
                <Clock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  id="block-time-input"
                  type="text"
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                  placeholder="Örn. 09:30–12:00"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="block-desc-input"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Açıklama / Alt Notlar
              </label>
              <textarea
                id="block-desc-input"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Bu blokta odaklanılacak detayları yaz..."
                className="w-full resize-none rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <span className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Kategori
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CATEGORY_ORDER.map((cat) => {
                  const meta = CATEGORY_META[cat]
                  const isActive = category === cat
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-semibold transition ${
                        isActive
                          ? `border-transparent ${meta.activeRingClass}`
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.dotClass}`}
                      />
                      <span className="truncate">{meta.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200">
              <input
                type="checkbox"
                checked={completed}
                onChange={(e) => setCompleted(e.target.checked)}
                className="sr-only"
              />
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-md border-2 transition ${
                  completed
                    ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500'
                    : 'border-slate-300 bg-white text-transparent dark:border-slate-600 dark:bg-slate-900'
                }`}
              >
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </span>
              Bu blok tamamlandı olarak işaretlensin
            </label>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                İptal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                Kaydet
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Kaynak Blok Özeti */}
            <div
              className={`rounded-xl border border-l-4 p-3 ${sourceCategoryMeta.cardBorderClass} ${sourceCategoryMeta.borderClass} ${sourceCategoryMeta.bgClass}`}
            >
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-bold text-slate-600 dark:text-slate-300">
                  Kaynak: {DAY_META[dayKey].fullLabel} •{' '}
                  {TIME_SLOT_META[slotId].label}
                </span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${sourceCategoryMeta.badgeClass}`}
                >
                  {sourceCategoryMeta.label}
                </span>
              </div>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                {block.title}
              </p>
            </div>

            {/* Hedef Gün Seçici */}
            <div>
              <span className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Hedef Gün
              </span>
              <div className="grid grid-cols-7 gap-1">
                {DAY_ORDER.map((dKey) => {
                  const isSelected = targetDay === dKey
                  return (
                    <button
                      key={dKey}
                      type="button"
                      onClick={() => setTargetDay(dKey)}
                      className={`rounded-xl border py-2 text-center text-xs font-bold transition ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs dark:border-indigo-500 dark:bg-indigo-500'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {DAY_META[dKey].shortLabel}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Hedef Zaman Dilimi Seçici */}
            <div>
              <span className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Hedef Zaman Dilimi ({DAY_META[targetDay].fullLabel})
              </span>
              <div className="space-y-2">
                {TIME_SLOT_ORDER.map((sId) => {
                  const slotMeta = TIME_SLOT_META[sId]
                  const existing = allDays[targetDay].blocks[sId]
                  const existingMeta = CATEGORY_META[existing.category]
                  const isCurrentSource = targetDay === dayKey && sId === slotId
                  const isSelected = targetSlot === sId

                  return (
                    <button
                      key={sId}
                      type="button"
                      disabled={isCurrentSource}
                      onClick={() => setTargetSlot(sId)}
                      className={`flex w-full items-start justify-between gap-2 rounded-xl border p-2.5 text-left transition ${
                        isCurrentSource
                          ? 'cursor-not-allowed border-dashed border-slate-300 bg-slate-100/70 opacity-60 dark:border-slate-700 dark:bg-slate-950/40'
                          : isSelected
                            ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500 dark:border-indigo-400 dark:bg-indigo-950/40 dark:ring-indigo-400'
                            : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {slotMeta.label}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {slotMeta.defaultTime}
                          </span>
                          {isCurrentSource && (
                            <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              Mevcut Konum
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-300">
                          Şu an: {existing.title}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${existingMeta.badgeClass}`}
                      >
                        {existingMeta.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {!isSameSlot && (
              <p className="rounded-xl border border-indigo-200 bg-indigo-50/60 px-3 py-2 text-xs text-indigo-900 dark:border-indigo-500/30 dark:bg-indigo-950/40 dark:text-indigo-200">
                <strong>“{block.title}”</strong> ile{' '}
                <strong>
                  {DAY_META[targetDay].fullLabel}{' '}
                  {TIME_SLOT_META[targetSlot].label}
                </strong>{' '}
                slotundaki <strong>“{targetPreviewBlock.title}”</strong> yer
                değiştirecek.
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                İptal
              </button>
              <button
                type="button"
                disabled={isSameSlot}
                onClick={handleSwapConfirm}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                <ArrowLeftRight className="h-4 w-4" />
                <span>Yer Değiştir</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
