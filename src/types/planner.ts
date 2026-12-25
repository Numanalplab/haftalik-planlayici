export type Category =
  | 'akademi'
  | 'tez'
  | 'kariyer'
  | 'sahne'
  | 'proje'
  | 'dil'
  | 'mola'

export type TimeSlotId =
  | 'morning'
  | 'earlyAfternoon'
  | 'lateAfternoon'
  | 'evening'

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export type GoalGroupId = 'career' | 'academic' | 'projects'

export interface TimeBlock {
  id: string
  slotId: TimeSlotId
  timeRange: string
  title: string
  description: string
  category: Category
  completed: boolean
}

export interface DayPlan {
  key: DayKey
  shortLabel: string
  fullLabel: string
  subtitle: string
  blocks: Record<TimeSlotId, TimeBlock>
}

export interface GoalItem {
  id: string
  text: string
  completed: boolean
}

export interface GoalGroup {
  id: GoalGroupId
  title: string
  items: GoalItem[]
}

export interface WeekPlan {
  id: string
  weekStart: string
  dateRangeLabel: string
  mainFocus: string
  templateId: string
  days: Record<DayKey, DayPlan>
  goalGroups: GoalGroup[]
  updatedAt: string
}

export interface PlanTemplate {
  id: string
  name: string
  description: string
  defaultFocus: string
  days: Record<DayKey, DayPlan>
  goalGroups: GoalGroup[]
  isCustom?: boolean
}

export const BUILTIN_TEMPLATE_IDS: readonly string[] = [
  'normal-donem',
  'sinav-haftasi',
  'yogun-sahne-haftasi',
]

export const DAY_ORDER: readonly DayKey[] = [
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
  'sun',
]

export const DAY_META: Record<DayKey, { shortLabel: string; fullLabel: string }> = {
  mon: { shortLabel: 'Pzt', fullLabel: 'Pazartesi' },
  tue: { shortLabel: 'Sal', fullLabel: 'Salı' },
  wed: { shortLabel: 'Çar', fullLabel: 'Çarşamba' },
  thu: { shortLabel: 'Per', fullLabel: 'Perşembe' },
  fri: { shortLabel: 'Cum', fullLabel: 'Cuma' },
  sat: { shortLabel: 'Cmt', fullLabel: 'Cumartesi' },
  sun: { shortLabel: 'Paz', fullLabel: 'Pazar' },
}

export const TIME_SLOT_ORDER: readonly TimeSlotId[] = [
  'morning',
  'earlyAfternoon',
  'lateAfternoon',
  'evening',
]

export const TIME_SLOT_META: Record<
  TimeSlotId,
  { label: string; defaultTime: string; fullTitle: string }
> = {
  morning: {
    label: 'Sabah',
    defaultTime: '09:00–12:00',
    fullTitle: 'Sabah 09:00–12:00',
  },
  earlyAfternoon: {
    label: 'Erken Öğleden Sonra',
    defaultTime: '13:00–16:00',
    fullTitle: 'Erken Öğleden Sonra 13:00–16:00',
  },
  lateAfternoon: {
    label: 'Geç Öğleden Sonra',
    defaultTime: '16:00–18:00',
    fullTitle: 'Geç Öğleden Sonra 16:00–18:00',
  },
  evening: {
    label: 'Akşam',
    defaultTime: '18:30+',
    fullTitle: 'Akşam 18:30+',
  },
}

export const CATEGORY_ORDER: readonly Category[] = [
  'akademi',
  'tez',
  'kariyer',
  'sahne',
  'proje',
  'dil',
  'mola',
]

export interface CategoryMeta {
  label: string
  description: string
  borderClass: string
  cardBorderClass: string
  bgClass: string
  badgeClass: string
  dotClass: string
  activeRingClass: string
  checkboxActiveClass: string
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  akademi: {
    label: 'Akademi',
    description: 'Ders, sınav, sunum',
    borderClass: 'border-l-indigo-600 dark:border-l-indigo-400',
    cardBorderClass: 'border-slate-200 dark:border-indigo-500/40',
    bgClass: 'bg-indigo-50/60 dark:bg-indigo-950/40',
    badgeClass:
      'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300 dark:ring-1 dark:ring-indigo-500/40',
    dotClass: 'bg-indigo-600 dark:bg-indigo-400',
    activeRingClass:
      'ring-2 ring-indigo-600 bg-indigo-50 text-indigo-900 dark:ring-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-200',
    checkboxActiveClass:
      'bg-indigo-600 border-indigo-600 text-white dark:bg-indigo-500 dark:border-indigo-500',
  },
  tez: {
    label: 'Tez & Lab',
    description: 'Yüksek lisans tezi, lab, makale',
    borderClass: 'border-l-purple-600 dark:border-l-purple-400',
    cardBorderClass: 'border-slate-200 dark:border-purple-500/40',
    bgClass: 'bg-purple-50/60 dark:bg-purple-950/40',
    badgeClass:
      'bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 dark:ring-1 dark:ring-purple-500/40',
    dotClass: 'bg-purple-600 dark:bg-purple-400',
    activeRingClass:
      'ring-2 ring-purple-600 bg-purple-50 text-purple-900 dark:ring-purple-400 dark:bg-purple-950/60 dark:text-purple-200',
    checkboxActiveClass:
      'bg-purple-600 border-purple-600 text-white dark:bg-purple-500 dark:border-purple-500',
  },
  kariyer: {
    label: 'Kariyer',
    description: 'İş arama, otomasyon, remote, Erasmus',
    borderClass: 'border-l-emerald-600 dark:border-l-emerald-400',
    cardBorderClass: 'border-slate-200 dark:border-emerald-500/40',
    bgClass: 'bg-emerald-50/60 dark:bg-emerald-950/40',
    badgeClass:
      'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 dark:ring-1 dark:ring-emerald-500/40',
    dotClass: 'bg-emerald-600 dark:bg-emerald-400',
    activeRingClass:
      'ring-2 ring-emerald-600 bg-emerald-50 text-emerald-900 dark:ring-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-200',
    checkboxActiveClass:
      'bg-emerald-600 border-emerald-600 text-white dark:bg-emerald-500 dark:border-emerald-500',
  },
  sahne: {
    label: 'Sahne & Müzik',
    description: 'Orkestra sahnesi, bas gitar portföyü',
    borderClass: 'border-l-amber-500 dark:border-l-amber-400',
    cardBorderClass: 'border-slate-200 dark:border-amber-500/40',
    bgClass: 'bg-amber-50/60 dark:bg-amber-950/40',
    badgeClass:
      'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 dark:ring-1 dark:ring-amber-500/40',
    dotClass: 'bg-amber-500 dark:bg-amber-400',
    activeRingClass:
      'ring-2 ring-amber-500 bg-amber-50 text-amber-900 dark:ring-amber-400 dark:bg-amber-950/60 dark:text-amber-200',
    checkboxActiveClass:
      'bg-amber-500 border-amber-500 text-white dark:bg-amber-500 dark:border-amber-500',
  },
  proje: {
    label: 'Ar-Ge & Proje',
    description: 'Ozon, kuantum makalesi, iklim/Medium',
    borderClass: 'border-l-cyan-600 dark:border-l-cyan-400',
    cardBorderClass: 'border-slate-200 dark:border-cyan-500/40',
    bgClass: 'bg-cyan-50/60 dark:bg-cyan-950/40',
    badgeClass:
      'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/80 dark:text-cyan-300 dark:ring-1 dark:ring-cyan-500/40',
    dotClass: 'bg-cyan-600 dark:bg-cyan-400',
    activeRingClass:
      'ring-2 ring-cyan-600 bg-cyan-50 text-cyan-900 dark:ring-cyan-400 dark:bg-cyan-950/60 dark:text-cyan-200',
    checkboxActiveClass:
      'bg-cyan-600 border-cyan-600 text-white dark:bg-cyan-500 dark:border-cyan-500',
  },
  dil: {
    label: 'Dil Pratiği',
    description: 'İngilizce konuşma pratiği',
    borderClass: 'border-l-blue-600 dark:border-l-blue-400',
    cardBorderClass: 'border-slate-200 dark:border-blue-500/40',
    bgClass: 'bg-blue-50/60 dark:bg-blue-950/40',
    badgeClass:
      'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 dark:ring-1 dark:ring-blue-500/40',
    dotClass: 'bg-blue-600 dark:bg-blue-400',
    activeRingClass:
      'ring-2 ring-blue-600 bg-blue-50 text-blue-900 dark:ring-blue-400 dark:bg-blue-950/60 dark:text-blue-200',
    checkboxActiveClass:
      'bg-blue-600 border-blue-600 text-white dark:bg-blue-500 dark:border-blue-500',
  },
  mola: {
    label: 'Mola & Yaşam',
    description: 'Dinlenme, spor, sosyal',
    borderClass: 'border-l-slate-400 dark:border-l-slate-400',
    cardBorderClass: 'border-slate-200 dark:border-slate-700/80',
    bgClass: 'bg-slate-50/80 dark:bg-slate-900/80',
    badgeClass:
      'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:ring-1 dark:ring-slate-600/50',
    dotClass: 'bg-slate-500 dark:bg-slate-400',
    activeRingClass:
      'ring-2 ring-slate-500 bg-slate-100 text-slate-900 dark:ring-slate-400 dark:bg-slate-800 dark:text-slate-100',
    checkboxActiveClass:
      'bg-slate-600 border-slate-600 text-white dark:bg-slate-500 dark:border-slate-500',
  },
}
