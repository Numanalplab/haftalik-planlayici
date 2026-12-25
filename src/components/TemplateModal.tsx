import { useEffect, useState } from 'react'
import {
  BookmarkPlus,
  Calendar,
  CalendarPlus,
  Check,
  Copy,
  Layers,
  Trash2,
  X,
} from 'lucide-react'
import {
  formatIsoDate,
  formatWeekRangeLabel,
  getMondayOfWeek,
  getNextMondayIso,
  parseIsoDate,
} from '../data/defaultTemplates'
import type { CloneWeekOptions } from '../data/defaultTemplates'
import { BUILTIN_TEMPLATE_IDS } from '../types/planner'
import type { PlanTemplate, WeekPlan } from '../types/planner'

export type TemplateModalMode = 'create-week' | 'save-template'

interface TemplateModalProps {
  initialMode: TemplateModalMode
  activeWeek: WeekPlan
  templates: PlanTemplate[]
  onCreateFromTemplate: (templateId: string, weekStartIso: string) => void
  onCreateFromClone: (weekStartIso: string, options: CloneWeekOptions) => void
  onSaveAsTemplate: (name: string, description: string) => void
  onDeleteCustomTemplate: (templateId: string) => void
  onClose: () => void
}

export function TemplateModal({
  initialMode,
  activeWeek,
  templates,
  onCreateFromTemplate,
  onCreateFromClone,
  onSaveAsTemplate,
  onDeleteCustomTemplate,
  onClose,
}: TemplateModalProps) {
  const [mode, setMode] = useState<TemplateModalMode>(initialMode)
  const [weekStartIso, setWeekStartIso] = useState(() =>
    getNextMondayIso(activeWeek.weekStart),
  )
  const [sourceType, setSourceType] = useState<'template' | 'clone'>('template')
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    templates[0]?.id ?? 'normal-donem',
  )
  const [resetBlockChecks, setResetBlockChecks] = useState(true)
  const [carryOverIncompleteGoals, setCarryOverIncompleteGoals] = useState(true)
  const [confirmDeleteTemplateId, setConfirmDeleteTemplateId] = useState<
    string | null
  >(null)

  const [templateName, setTemplateName] = useState('')
  const [templateDescription, setTemplateDescription] = useState('')
  const [templateError, setTemplateError] = useState('')

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const alignedMonday = getMondayOfWeek(parseIsoDate(weekStartIso))
  const alignedMondayIso = formatIsoDate(alignedMonday)
  const previewDateRange = formatWeekRangeLabel(alignedMonday)

  const customTemplates = templates.filter(
    (tpl) => !BUILTIN_TEMPLATE_IDS.includes(tpl.id),
  )

  const resolvedSelectedTemplateId = templates.some(
    (t) => t.id === selectedTemplateId,
  )
    ? selectedTemplateId
    : (templates[0]?.id ?? 'normal-donem')

  const incompleteGoalsCount = activeWeek.goalGroups.reduce(
    (sum, group) => sum + group.items.filter((i) => !i.completed).length,
    0,
  )

  const handleCreateWeekSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (sourceType === 'template') {
      onCreateFromTemplate(resolvedSelectedTemplateId, alignedMondayIso)
    } else {
      onCreateFromClone(alignedMondayIso, {
        resetBlockChecks,
        carryOverIncompleteGoals,
      })
    }
    onClose()
  }

  const handleSaveTemplateSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = templateName.trim()
    if (!trimmed) {
      setTemplateError('Lütfen şablon için bir ad girin.')
      return
    }
    onSaveAsTemplate(trimmed, templateDescription.trim())
    onClose()
  }

  const handleDeleteTemplate = (templateId: string) => {
    onDeleteCustomTemplate(templateId)
    setConfirmDeleteTemplateId(null)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] sm:items-center sm:p-4 dark:bg-black/70"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-modal-title"
    >
      <div
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-xl sm:rounded-2xl sm:p-6 dark:border dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-200 sm:hidden dark:bg-slate-700" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="template-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              {mode === 'create-week'
                ? 'Yeni Hafta Oluştur'
                : 'Bu Haftayı Şablon Olarak Kaydet'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {mode === 'create-week'
                ? 'Yeni bir tarih aralığı seçip şablondan veya mevcut haftadan başlat.'
                : `${activeWeek.dateRangeLabel} haftasını tekrar kullanmak üzere şablon olarak sakla.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Sekme Geçişi */}
        <div
          className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'create-week'}
            onClick={() => setMode('create-week')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition sm:text-sm ${
              mode === 'create-week'
                ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-800 dark:text-indigo-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <CalendarPlus className="h-4 w-4 shrink-0" />
            <span>Yeni Hafta</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'save-template'}
            onClick={() => setMode('save-template')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition sm:text-sm ${
              mode === 'save-template'
                ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-800 dark:text-indigo-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <BookmarkPlus className="h-4 w-4 shrink-0" />
            <span>Şablon Kaydet</span>
          </button>
        </div>

        {mode === 'create-week' ? (
          <form onSubmit={handleCreateWeekSubmit} className="mt-4 space-y-4">
            {/* Hafta Başlangıç Tarihi */}
            <div>
              <label
                htmlFor="new-week-date"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Hafta Başlangıç Tarihi
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  id="new-week-date"
                  type="date"
                  value={weekStartIso}
                  onChange={(e) => {
                    if (e.target.value) setWeekStartIso(e.target.value)
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/20"
                />
              </div>
              <p className="mt-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300 dark:ring-1 dark:ring-indigo-500/30">
                Oluşturulacak Aralık: {previewDateRange}
              </p>
            </div>

            {/* Kaynak Seçimi */}
            <div>
              <span className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Kaynak Seçimi
              </span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setSourceType('template')}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                    sourceType === 'template'
                      ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500 dark:border-indigo-400 dark:bg-indigo-950/40 dark:ring-indigo-400'
                      : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <Layers className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      Şablondan Oluştur
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      Hazır veya özel şablon seç
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSourceType('clone')}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                    sourceType === 'clone'
                      ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500 dark:border-indigo-400 dark:bg-indigo-950/40 dark:ring-indigo-400'
                      : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <Copy className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      Mevcut Haftayı Klonla
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      Aktif haftadan kopyala
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {sourceType === 'template' ? (
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Şablon Seçin ({templates.length})
                </span>
                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {templates.map((tpl) => {
                    const isSelected = resolvedSelectedTemplateId === tpl.id
                    const isBuiltin = BUILTIN_TEMPLATE_IDS.includes(tpl.id)
                    const isConfirmingDelete =
                      confirmDeleteTemplateId === tpl.id

                    return (
                      <div
                        key={tpl.id}
                        className={`rounded-xl border p-3 transition ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-50/60 ring-1 ring-indigo-500 dark:border-indigo-400 dark:bg-indigo-950/40 dark:ring-indigo-400'
                            : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedTemplateId(tpl.id)}
                            className="flex min-w-0 flex-1 items-start gap-2.5 text-left focus:outline-none"
                          >
                            <span
                              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                                isSelected
                                  ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-400 dark:bg-indigo-400 dark:text-slate-950'
                                  : 'border-slate-300 dark:border-slate-600'
                              }`}
                            >
                              {isSelected && (
                                <Check className="h-2.5 w-2.5 stroke-[3]" />
                              )}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-bold text-slate-900 sm:text-sm dark:text-slate-100">
                                  {tpl.name}
                                </span>
                                <span
                                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                                    isBuiltin
                                      ? 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                      : 'bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 dark:ring-1 dark:ring-purple-500/30'
                                  }`}
                                >
                                  {isBuiltin ? 'Varsayılan' : 'Özel'}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                                {tpl.description}
                              </p>
                            </div>
                          </button>

                          {!isBuiltin && !isConfirmingDelete && (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteTemplateId(tpl.id)}
                              title="Özel şablonu sil"
                              aria-label={`${tpl.name} şablonunu sil`}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        {isConfirmingDelete && (
                          <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] text-rose-900 dark:border-rose-500/40 dark:bg-rose-950/50 dark:text-rose-200">
                            <span>Bu özel şablon silinsin mi?</span>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteTemplate(tpl.id)}
                                className="rounded-md bg-rose-600 px-2 py-1 font-semibold text-white hover:bg-rose-700"
                              >
                                Sil
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteTemplateId(null)}
                                className="rounded-md border border-rose-300 bg-white px-2 py-1 font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-slate-900 dark:text-rose-200 dark:hover:bg-slate-800"
                              >
                                İptal
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Klonlanacak kaynak:{' '}
                  <strong className="text-slate-900 dark:text-slate-100">
                    {activeWeek.dateRangeLabel}
                  </strong>
                </p>

                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-800 sm:text-sm dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={resetBlockChecks}
                    onChange={(e) => setResetBlockChecks(e.target.checked)}
                    className="sr-only"
                  />
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${
                      resetBlockChecks
                        ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                        : 'border-slate-300 bg-white text-transparent dark:border-slate-600 dark:bg-slate-900'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                  <span>
                    <strong className="block font-semibold">
                      Zaman bloğu tamamlandı tiklerini sıfırla
                    </strong>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Yeni haftadaki 28 blok tamamlanmamış olarak başlar.
                    </span>
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-slate-800 sm:text-sm dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={carryOverIncompleteGoals}
                    onChange={(e) =>
                      setCarryOverIncompleteGoals(e.target.checked)
                    }
                    className="sr-only"
                  />
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${
                      carryOverIncompleteGoals
                        ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500'
                        : 'border-slate-300 bg-white text-transparent dark:border-slate-600 dark:bg-slate-900'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                  <span>
                    <strong className="block font-semibold">
                      Tamamlanmamış hedefleri alt takip kutularına devret
                    </strong>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Yalnızca bitmeyen hedef maddeleri ({incompleteGoalsCount}{' '}
                      madde) yeni haftaya taşınır.
                    </span>
                  </span>
                </label>
              </div>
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
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                <CalendarPlus className="h-4 w-4" />
                <span>Yeni Haftayı Oluştur</span>
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSaveTemplateSubmit} className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="custom-template-name"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Şablon Adı
              </label>
              <input
                id="custom-template-name"
                type="text"
                value={templateName}
                onChange={(e) => {
                  setTemplateName(e.target.value)
                  if (templateError) setTemplateError('')
                }}
                placeholder="Örn: Tez + 2 Sahne"
                autoFocus
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/20"
              />
              {templateError && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {templateError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="custom-template-desc"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Kısa Açıklama (İsteğe Bağlı)
              </label>
              <input
                id="custom-template-desc"
                type="text"
                value={templateDescription}
                onChange={(e) => setTemplateDescription(e.target.value)}
                placeholder="Örn: Tez teslimine yakın çift sahneli dengeli tempo"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/20"
              />
            </div>

            {customTemplates.length > 0 && (
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Kayıtlı Özel Şablonlarınız ({customTemplates.length})
                </p>
                <ul className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
                  {customTemplates.map((tpl) => {
                    const isConfirming = confirmDeleteTemplateId === tpl.id
                    return (
                      <li
                        key={tpl.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-900"
                      >
                        <span className="min-w-0 flex-1 truncate font-semibold text-slate-800 dark:text-slate-200">
                          {tpl.name}
                        </span>
                        {isConfirming ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDeleteTemplate(tpl.id)}
                              className="rounded-md bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
                            >
                              Sil
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteTemplateId(null)}
                              className="rounded-md border border-slate-300 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                              İptal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteTemplateId(tpl.id)}
                            aria-label={`${tpl.name} şablonunu sil`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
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
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                <BookmarkPlus className="h-4 w-4" />
                <span>Şablonu Kaydet</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
