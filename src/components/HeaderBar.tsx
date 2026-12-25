import { useEffect, useRef, useState } from 'react'
import {
  BookmarkPlus,
  Calendar,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  LayoutGrid,
  LoaderCircle,
  Moon,
  Pencil,
  Rows3,
  Settings,
  Sun,
  Target,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import type { PlannerStats } from '../hooks/usePlannerStore'
import type { Theme } from '../hooks/useTheme'
import type { WeekPlan } from '../types/planner'

export type DesktopViewMode = 'daily' | 'table'

interface HeaderBarProps {
  activeWeek: WeekPlan
  weeks: WeekPlan[]
  stats: PlannerStats
  hasPreviousWeek: boolean
  hasNextWeek: boolean
  canDeleteActiveWeek: boolean
  desktopViewMode: DesktopViewMode
  theme: Theme
  onToggleTheme: () => void
  onChangeDesktopViewMode: (mode: DesktopViewMode) => void
  onSelectWeek: (weekId: string) => void
  onPreviousWeek: () => void
  onNextWeek: () => void
  onDeleteActiveWeek: () => void
  onOpenNewWeekModal: () => void
  onOpenSaveTemplateModal: () => void
  isExportingPdf: boolean
  onExportPdf: () => void
  onExportBackup: () => void
  onImportBackupFile: (file: File) => void
  onUpdateMainFocus: (focus: string) => void
  onUpdateDateRangeLabel: (label: string) => void
}

export function HeaderBar({
  activeWeek,
  weeks,
  stats,
  hasPreviousWeek,
  hasNextWeek,
  canDeleteActiveWeek,
  desktopViewMode,
  theme,
  onToggleTheme,
  onChangeDesktopViewMode,
  onSelectWeek,
  onPreviousWeek,
  onNextWeek,
  onDeleteActiveWeek,
  onOpenNewWeekModal,
  onOpenSaveTemplateModal,
  isExportingPdf,
  onExportPdf,
  onExportBackup,
  onImportBackupFile,
  onUpdateMainFocus,
  onUpdateDateRangeLabel,
}: HeaderBarProps) {
  const [editingDate, setEditingDate] = useState(false)
  const [dateDraft, setDateDraft] = useState(activeWeek.dateRangeLabel)
  const [editingFocus, setEditingFocus] = useState(false)
  const [confirmDeleteWeek, setConfirmDeleteWeek] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const menuRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const handleOutsideClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    window.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      window.removeEventListener('keydown', handleEsc)
    }
  }, [menuOpen])

  const startEditingDate = () => {
    setDateDraft(activeWeek.dateRangeLabel)
    setEditingDate(true)
  }

  const commitDate = () => {
    const trimmed = dateDraft.trim()
    if (trimmed) {
      onUpdateDateRangeLabel(trimmed)
    } else {
      setDateDraft(activeWeek.dateRangeLabel)
    }
    setEditingDate(false)
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      onImportBackupFile(file)
    }
    event.target.value = ''
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Sol: Başlık ve Hafta Seçici */}
          <div className="min-w-0 space-y-2 lg:space-y-1.5">
            <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-slate-100">
              Haftalık Akademi & Kariyer Planlayıcı
            </h1>

            {editingDate ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  type="text"
                  value={dateDraft}
                  onChange={(e) => setDateDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitDate()
                    if (e.key === 'Escape') {
                      setDateDraft(activeWeek.dateRangeLabel)
                      setEditingDate(false)
                    }
                  }}
                  autoFocus
                  aria-label="Hafta tarih aralığı"
                  className="w-52 rounded-lg border border-indigo-400 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 outline-none focus:ring-2 focus:ring-indigo-200 dark:border-indigo-500 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-500/30"
                />
                <button
                  type="button"
                  onClick={commitDate}
                  aria-label="Tarihi kaydet"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDateDraft(activeWeek.dateRangeLabel)
                    setEditingDate(false)
                  }}
                  aria-label="Tarih düzenlemeyi iptal et"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="flex max-w-full items-center rounded-xl border border-slate-200 bg-slate-50/90 p-0.5 dark:border-slate-700 dark:bg-slate-800/90">
                  <button
                    type="button"
                    disabled={!hasPreviousWeek}
                    onClick={onPreviousWeek}
                    aria-label="Önceki hafta"
                    title="Önceki hafta"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-indigo-300"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <div className="flex min-w-0 items-center gap-1 px-1">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                    <label htmlFor="week-select" className="sr-only">
                      Kayıtlı hafta seç
                    </label>
                    <select
                      id="week-select"
                      value={activeWeek.id}
                      onChange={(e) => {
                        setConfirmDeleteWeek(false)
                        onSelectWeek(e.target.value)
                      }}
                      className="max-w-[168px] truncate bg-transparent py-1 text-xs font-semibold text-slate-800 outline-none sm:max-w-[230px] sm:text-sm dark:text-slate-100"
                    >
                      {weeks.map((week) => (
                        <option
                          key={week.id}
                          value={week.id}
                          className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                        >
                          {week.dateRangeLabel}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    disabled={!hasNextWeek}
                    onClick={onNextWeek}
                    aria-label="Sonraki hafta"
                    title="Sonraki hafta"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-indigo-300"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={startEditingDate}
                  title="Tarih etiketini düzenle"
                  aria-label="Tarih etiketini düzenle"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-indigo-500/50 dark:hover:text-indigo-300"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  disabled={!canDeleteActiveWeek}
                  onClick={() => setConfirmDeleteWeek((prev) => !prev)}
                  title={
                    canDeleteActiveWeek
                      ? 'Aktif haftayı sil'
                      : 'Son kalan hafta silinemez'
                  }
                  aria-label="Aktif haftayı sil"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:border-rose-500/50 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Sağ: Yeni Hafta + PDF İndir + Masaüstü Görünüm Geçişi + Ayarlar Menüsü + Tema */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenNewWeekModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 sm:text-sm dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              <CalendarPlus className="h-4 w-4 shrink-0" />
              <span>Yeni Hafta</span>
            </button>

            <button
              type="button"
              disabled={isExportingPdf}
              onClick={onExportPdf}
              title="Tek sayfa yatay A4 PDF indir"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600/25 bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-75 sm:text-sm dark:border-emerald-400/30 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              {isExportingPdf ? (
                <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" />
              ) : (
                <FileDown className="h-4 w-4 shrink-0" />
              )}
              <span>{isExportingPdf ? 'Hazırlanıyor...' : 'PDF İndir'}</span>
            </button>

            <div
              className="hidden items-center rounded-xl border border-slate-200 bg-slate-100 p-0.5 lg:flex dark:border-slate-700 dark:bg-slate-800"
              role="group"
              aria-label="Görünüm modu"
            >
              <button
                type="button"
                onClick={() => onChangeDesktopViewMode('daily')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  desktopViewMode === 'daily'
                    ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-950 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <Rows3 className="h-3.5 w-3.5" />
                Günlük Kartlar
              </button>
              <button
                type="button"
                onClick={() => onChangeDesktopViewMode('table')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  desktopViewMode === 'table'
                    ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-950 dark:text-indigo-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Haftalık Tablo
              </button>
            </div>

            {/* Ayarlar, Şablon Kaydet & JSON Yedekleme Menüsü */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Şablon ve yedekleme menüsü"
                title="Şablon ve yedekleme"
                className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border transition focus:outline-none focus:ring-2 focus:ring-indigo-300 ${
                  menuOpen
                    ? 'border-indigo-400 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:bg-slate-700'
                }`}
              >
                <Settings className="h-4 w-4" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 z-40 mt-2 w-64 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      onOpenSaveTemplateModal()
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-slate-800 transition hover:bg-slate-100 sm:text-sm dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    <BookmarkPlus className="h-4 w-4 shrink-0 text-purple-600 dark:text-purple-400" />
                    <span>Bu Haftayı Şablon Olarak Kaydet</span>
                  </button>

                  <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      onExportBackup()
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-slate-800 transition hover:bg-slate-100 sm:text-sm dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    <Download className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>Yedeği İndir (JSON)</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      fileInputRef.current?.click()
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-slate-800 transition hover:bg-slate-100 sm:text-sm dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    <Upload className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                    <span>Yedekten Yükle</span>
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Tema değiştir"
              title={
                theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:border-amber-400/50 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Alt şerit: Haftanın Ana Odağı + İlerleme Çubuğu */}
        <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_260px] lg:items-center">
          <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100 dark:border-slate-800 dark:bg-slate-950/70 dark:focus-within:border-indigo-500 dark:focus-within:bg-slate-950 dark:focus-within:ring-indigo-500/20">
            <Target className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-1.5">
                <label
                  htmlFor={editingFocus ? 'main-focus-input' : undefined}
                  className="shrink-0 text-xs font-semibold text-slate-600 dark:text-slate-400"
                >
                  Haftanın Ana Odağı:
                </label>

                {editingFocus ? (
                  <textarea
                    id="main-focus-input"
                    rows={2}
                    value={activeWeek.mainFocus}
                    onChange={(e) => onUpdateMainFocus(e.target.value)}
                    onBlur={() => setEditingFocus(false)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setEditingFocus(false)
                      }
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        setEditingFocus(false)
                      }
                    }}
                    autoFocus
                    placeholder="Bu hafta en önemli hedefiniz nedir?"
                    className="w-full min-w-0 resize-none whitespace-normal break-words bg-transparent text-xs font-medium leading-relaxed text-slate-900 placeholder:text-slate-400 outline-none sm:text-sm dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditingFocus(true)}
                    title="Haftanın ana odağını düzenlemek için tıklayın"
                    className="group flex w-full min-w-0 items-start justify-between gap-2 text-left focus:outline-none"
                  >
                    <span
                      className={`min-w-0 flex-1 whitespace-normal break-words text-xs font-medium leading-relaxed sm:text-sm ${
                        activeWeek.mainFocus.trim()
                          ? 'text-slate-900 dark:text-slate-100'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {activeWeek.mainFocus.trim() ||
                        'Bu hafta en önemli hedefiniz nedir?'}
                    </span>
                    <Pencil className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 opacity-70 transition group-hover:text-indigo-600 group-hover:opacity-100 dark:text-slate-500 dark:group-hover:text-indigo-300" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/70">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Haftalık İlerleme
              </span>
              <span className="font-bold text-indigo-700 dark:text-indigo-300">
                %{stats.completionPercent}{' '}
                <span className="font-medium text-slate-500 dark:text-slate-400">
                  ({stats.completedBlocks}/{stats.totalBlocks})
                </span>
              </span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
              role="progressbar"
              aria-valuenow={stats.completionPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Haftalık tamamlanma oranı"
            >
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-500"
                style={{ width: `${stats.completionPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Aktif hafta silme onay şeridi */}
        {confirmDeleteWeek && canDeleteActiveWeek && (
          <div className="mt-3 flex flex-col gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-950 sm:flex-row sm:items-center sm:justify-between sm:text-sm dark:border-rose-500/40 dark:bg-rose-950/50 dark:text-rose-200">
            <p>
              <strong>“{activeWeek.dateRangeLabel}”</strong> haftasını kalıcı
              olarak silmek istediğinize emin misiniz?
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onDeleteActiveWeek()
                  setConfirmDeleteWeek(false)
                }}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
              >
                Haftayı Sil
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteWeek(false)}
                className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-900 transition hover:bg-rose-100 dark:border-rose-500/40 dark:bg-slate-900 dark:text-rose-200 dark:hover:bg-slate-800"
              >
                Vazgeç
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
