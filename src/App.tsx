import { useCallback, useEffect, useMemo, useState } from 'react'
import { CheckCircle2, AlertCircle, X } from 'lucide-react'
import { BlockEditModal } from './components/BlockEditModal'
import type { BlockModalTab } from './components/BlockEditModal'
import { DayTabs } from './components/DayTabs'
import { HeaderBar } from './components/HeaderBar'
import type { DesktopViewMode } from './components/HeaderBar'
import { SolarTimeline } from './components/SolarTimeline'
import { TemplateModal } from './components/TemplateModal'
import type { TemplateModalMode } from './components/TemplateModal'
import { WeeklyGoals } from './components/WeeklyGoals'
import { WeeklyTableView } from './components/WeeklyTableView'
import { usePlannerStore } from './hooks/usePlannerStore'
import { useTheme } from './hooks/useTheme'
import { exportWeekPlanToPdf } from './utils/exportPdf'
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  DAY_META,
  TIME_SLOT_META,
} from './types/planner'
import type { DayKey, TimeSlotId } from './types/planner'

interface ToastMessage {
  id: number
  text: string
  variant: 'success' | 'error'
}

function getTodayKey(): DayKey {
  const jsDay = new Date().getDay()
  const map: Record<number, DayKey> = {
    0: 'sun',
    1: 'mon',
    2: 'tue',
    3: 'wed',
    4: 'thu',
    5: 'fri',
    6: 'sat',
  }
  return map[jsDay] ?? 'mon'
}

export function App() {
  const { theme, toggleTheme } = useTheme()
  const {
    activeWeek,
    weeks,
    templates,
    stats,
    hasPreviousWeek,
    hasNextWeek,
    canDeleteActiveWeek,
    selectWeek,
    goToPreviousWeek,
    goToNextWeek,
    deleteActiveWeek,
    updateBlock,
    toggleBlockCompleted,
    swapBlocks,
    updateDaySubtitle,
    updateMainFocus,
    updateDateRangeLabel,
    createNewWeekFromTemplate,
    createNewWeekFromClone,
    saveActiveWeekAsTemplate,
    deleteCustomTemplate,
    addGoalItem,
    toggleGoalItem,
    removeGoalItem,
    exportBackupJson,
    importBackupJson,
  } = usePlannerStore()

  const todayKey = useMemo(() => getTodayKey(), [])
  const [selectedDay, setSelectedDay] = useState<DayKey>(todayKey)
  const [desktopViewMode, setDesktopViewMode] =
    useState<DesktopViewMode>('daily')
  const [editingTarget, setEditingTarget] = useState<{
    dayKey: DayKey
    slotId: TimeSlotId
    initialTab: BlockModalTab
  } | null>(null)
  const [templateModalMode, setTemplateModalMode] =
    useState<TemplateModalMode | null>(null)
  const [isExportingPdf, setIsExportingPdf] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)

  const showToast = useCallback(
    (text: string, variant: 'success' | 'error' = 'success') => {
      setToast({ id: Date.now(), text, variant })
    },
    [],
  )

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3500)
    return () => window.clearTimeout(timer)
  }, [toast])

  const handleDeleteActiveWeek = () => {
    const label = activeWeek.dateRangeLabel
    const deleted = deleteActiveWeek()
    if (deleted) {
      showToast(`“${label}” haftası silindi.`)
    } else {
      showToast('Son kalan hafta silinemez.', 'error')
    }
  }

  const handleExportPdf = async () => {
    if (isExportingPdf) return
    setIsExportingPdf(true)
    try {
      const filename = await exportWeekPlanToPdf(activeWeek, stats)
      showToast(`Tek sayfa yatay A4 PDF indirildi (${filename}).`)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'PDF oluşturulurken beklenmeyen bir hata oluştu.'
      showToast(message, 'error')
    } finally {
      setIsExportingPdf(false)
    }
  }

  const handleExportBackup = () => {
    const json = exportBackupJson()
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    const dateStamp = new Date().toISOString().slice(0, 10)
    anchor.href = url
    anchor.download = `haftalik-planlayici-yedek-${dateStamp}.json`
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)
    URL.revokeObjectURL(url)
    showToast('JSON yedeği indirildi.')
  }

  const handleImportBackupFile = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : ''
      const result = importBackupJson(content)
      showToast(result.message, result.ok ? 'success' : 'error')
    }
    reader.onerror = () => {
      showToast('Dosya okunurken bir hata oluştu.', 'error')
    }
    reader.readAsText(file, 'utf-8')
  }

  const activeDayPlan = activeWeek.days[selectedDay]
  const editingBlock = editingTarget
    ? activeWeek.days[editingTarget.dayKey].blocks[editingTarget.slotId]
    : null

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <HeaderBar
        activeWeek={activeWeek}
        weeks={weeks}
        stats={stats}
        hasPreviousWeek={hasPreviousWeek}
        hasNextWeek={hasNextWeek}
        canDeleteActiveWeek={canDeleteActiveWeek}
        desktopViewMode={desktopViewMode}
        theme={theme}
        onToggleTheme={toggleTheme}
        onChangeDesktopViewMode={setDesktopViewMode}
        onSelectWeek={selectWeek}
        onPreviousWeek={goToPreviousWeek}
        onNextWeek={goToNextWeek}
        onDeleteActiveWeek={handleDeleteActiveWeek}
        onOpenNewWeekModal={() => setTemplateModalMode('create-week')}
        onOpenSaveTemplateModal={() => setTemplateModalMode('save-template')}
        isExportingPdf={isExportingPdf}
        onExportPdf={handleExportPdf}
        onExportBackup={handleExportBackup}
        onImportBackupFile={handleImportBackupFile}
        onUpdateMainFocus={updateMainFocus}
        onUpdateDateRangeLabel={updateDateRangeLabel}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-5 pb-14 sm:px-6 lg:px-8">
        {/* Günlük dikey zaman akışı (mobil, tablet ve masaüstü günlük kart modu) */}
        <div
          className={
            desktopViewMode === 'table'
              ? 'mx-auto max-w-3xl space-y-4 lg:hidden'
              : 'mx-auto max-w-3xl space-y-4'
          }
        >
          <DayTabs
            days={activeWeek.days}
            selectedDay={selectedDay}
            todayKey={todayKey}
            statsByDay={stats.byDay}
            onSelectDay={setSelectedDay}
            onUpdateDaySubtitle={updateDaySubtitle}
          />

          <SolarTimeline
            dayPlan={activeDayPlan}
            isToday={selectedDay === todayKey}
            onToggleBlockCompleted={(slotId) =>
              toggleBlockCompleted(selectedDay, slotId)
            }
            onEditBlock={(slotId) =>
              setEditingTarget({
                dayKey: selectedDay,
                slotId,
                initialTab: 'edit',
              })
            }
            onSwapBlock={(slotId) =>
              setEditingTarget({
                dayKey: selectedDay,
                slotId,
                initialTab: 'swap',
              })
            }
          />
        </div>

        {/* Masaüstü haftalık tablo görünümü (yalnızca lg: ve üzeri) */}
        {desktopViewMode === 'table' && (
          <WeeklyTableView
            days={activeWeek.days}
            todayKey={todayKey}
            statsByDay={stats.byDay}
            onToggleBlockCompleted={toggleBlockCompleted}
            onEditBlock={(dayKey, slotId) =>
              setEditingTarget({ dayKey, slotId, initialTab: 'edit' })
            }
            onSwapBlock={(dayKey, slotId) =>
              setEditingTarget({ dayKey, slotId, initialTab: 'swap' })
            }
          />
        )}

        {/* Kategori renk açıklaması */}
        <section
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"
          aria-label="Kategori renk kodları"
        >
          <span className="mr-1 text-xs font-bold text-slate-600 dark:text-slate-400">
            Kategoriler:
          </span>
          {CATEGORY_ORDER.map((cat) => {
            const meta = CATEGORY_META[cat]
            return (
              <span
                key={cat}
                title={meta.description}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${meta.badgeClass}`}
              >
                <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                {meta.label}
              </span>
            )
          })}
        </section>

        {/* Alt 3 takip kutusu */}
        <WeeklyGoals
          goalGroups={activeWeek.goalGroups}
          onAddGoalItem={addGoalItem}
          onToggleGoalItem={toggleGoalItem}
          onRemoveGoalItem={removeGoalItem}
        />
      </main>

      {editingTarget && editingBlock && (
        <BlockEditModal
          key={`${editingTarget.dayKey}-${editingTarget.slotId}-${editingTarget.initialTab}`}
          dayKey={editingTarget.dayKey}
          slotId={editingTarget.slotId}
          block={editingBlock}
          allDays={activeWeek.days}
          initialTab={editingTarget.initialTab}
          onSave={(updates) =>
            updateBlock(editingTarget.dayKey, editingTarget.slotId, updates)
          }
          onSwap={(targetDay, targetSlot) => {
            swapBlocks(
              editingTarget.dayKey,
              editingTarget.slotId,
              targetDay,
              targetSlot,
            )
            showToast(
              `Bloklar ${DAY_META[targetDay].shortLabel} ${TIME_SLOT_META[targetSlot].label} ile yer değiştirildi.`,
            )
          }}
          onClose={() => setEditingTarget(null)}
        />
      )}

      {templateModalMode && (
        <TemplateModal
          key={templateModalMode}
          initialMode={templateModalMode}
          activeWeek={activeWeek}
          templates={templates}
          onCreateFromTemplate={(templateId, weekStartIso) => {
            const created = createNewWeekFromTemplate(templateId, weekStartIso)
            if (created) {
              showToast(`“${created.dateRangeLabel}” haftası oluşturuldu.`)
            }
          }}
          onCreateFromClone={(weekStartIso, options) => {
            const created = createNewWeekFromClone(weekStartIso, options)
            showToast(`“${created.dateRangeLabel}” haftası klonlandı.`)
          }}
          onSaveAsTemplate={(name, description) => {
            const saved = saveActiveWeekAsTemplate(name, description)
            if (saved) {
              showToast(`“${saved.name}” özel şablonu kaydedildi.`)
            }
          }}
          onDeleteCustomTemplate={(templateId) => {
            const deleted = deleteCustomTemplate(templateId)
            if (deleted) {
              showToast('Özel şablon silindi.')
            }
          }}
          onClose={() => setTemplateModalMode(null)}
        />
      )}

      {/* Bildirim Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-xl sm:text-sm ${
            toast.variant === 'error'
              ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-500/50 dark:bg-rose-950 dark:text-rose-200'
              : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/50 dark:bg-emerald-950 dark:text-emerald-200'
          }`}
        >
          {toast.variant === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          )}
          <span className="flex-1">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Bildirimi kapat"
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg opacity-70 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}

export default App
