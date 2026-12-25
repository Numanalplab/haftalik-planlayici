import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  DEFAULT_TEMPLATES,
  cloneWeekPlan,
  createCustomTemplateFromWeek,
  createWeekFromTemplate,
  parseIsoDate,
} from '../data/defaultTemplates'
import type { CloneWeekOptions } from '../data/defaultTemplates'
import {
  BUILTIN_TEMPLATE_IDS,
  DAY_ORDER,
  TIME_SLOT_META,
  TIME_SLOT_ORDER,
} from '../types/planner'
import type {
  DayKey,
  GoalGroupId,
  PlanTemplate,
  TimeBlock,
  TimeSlotId,
  WeekPlan,
} from '../types/planner'

const STORAGE_KEY = 'haftalik_planlayici_store_v1'

interface PlannerStoreState {
  activeWeekId: string
  weeks: WeekPlan[]
  customTemplates: PlanTemplate[]
}

interface LegacyPlannerStoreState {
  activeWeek?: unknown
  archivedWeeks?: unknown
}

interface BackupPayloadV2 {
  version: 2
  exportedAt: string
  activeWeekId: string
  weeks: WeekPlan[]
  customTemplates: PlanTemplate[]
}

function sortWeeks(weeks: WeekPlan[]): WeekPlan[] {
  return [...weeks].sort((a, b) => {
    const byDate = a.weekStart.localeCompare(b.weekStart)
    if (byDate !== 0) return byDate
    return a.updatedAt.localeCompare(b.updatedAt)
  })
}

function dedupeWeeks(weeks: WeekPlan[]): WeekPlan[] {
  const seen = new Set<string>()
  const unique: WeekPlan[] = []
  for (const week of weeks) {
    if (!seen.has(week.id)) {
      seen.add(week.id)
      unique.push(week)
    }
  }
  return sortWeeks(unique)
}

function createInitialState(): PlannerStoreState {
  const defaultTemplate = DEFAULT_TEMPLATES[0]
  const initialWeek = createWeekFromTemplate(defaultTemplate)
  return {
    activeWeekId: initialWeek.id,
    weeks: [initialWeek],
    customTemplates: [],
  }
}

function isValidDaysRecord(days: unknown): boolean {
  if (!days || typeof days !== 'object') return false
  const candidate = days as Record<string, { blocks?: Record<string, unknown> }>
  return DAY_ORDER.every((dayKey) => {
    const day = candidate[dayKey]
    if (!day || !day.blocks) return false
    return TIME_SLOT_ORDER.every((slotId) => Boolean(day.blocks?.[slotId]))
  })
}

function isValidWeekPlan(value: unknown): value is WeekPlan {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<WeekPlan>
  if (typeof candidate.id !== 'string' || !candidate.id) return false
  if (typeof candidate.weekStart !== 'string' || !candidate.weekStart)
    return false
  if (!isValidDaysRecord(candidate.days)) return false
  if (!Array.isArray(candidate.goalGroups)) return false
  return true
}

function isValidCustomTemplate(value: unknown): value is PlanTemplate {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<PlanTemplate>
  if (typeof candidate.id !== 'string' || !candidate.id) return false
  if (BUILTIN_TEMPLATE_IDS.includes(candidate.id)) return false
  if (typeof candidate.name !== 'string' || !candidate.name.trim()) return false
  if (!isValidDaysRecord(candidate.days)) return false
  if (!Array.isArray(candidate.goalGroups)) return false
  return true
}

function normalizeParsedState(parsed: unknown): PlannerStoreState | null {
  if (!parsed || typeof parsed !== 'object') return null

  const v2 = parsed as Partial<PlannerStoreState>
  if (Array.isArray(v2.weeks)) {
    const validWeeks = dedupeWeeks(v2.weeks.filter(isValidWeekPlan))
    if (validWeeks.length === 0) return null
    const activeWeekId =
      typeof v2.activeWeekId === 'string' &&
      validWeeks.some((w) => w.id === v2.activeWeekId)
        ? v2.activeWeekId
        : validWeeks[validWeeks.length - 1].id
    const customTemplates = Array.isArray(v2.customTemplates)
      ? v2.customTemplates
          .filter(isValidCustomTemplate)
          .map((tpl) => ({ ...tpl, isCustom: true }))
      : []
    return {
      activeWeekId,
      weeks: validWeeks,
      customTemplates,
    }
  }

  // Faz 1 eski localStorage şeması migration desteği
  const legacy = parsed as LegacyPlannerStoreState
  if (isValidWeekPlan(legacy.activeWeek)) {
    const archived = Array.isArray(legacy.archivedWeeks)
      ? legacy.archivedWeeks.filter(isValidWeekPlan)
      : []
    const validWeeks = dedupeWeeks([legacy.activeWeek, ...archived])
    return {
      activeWeekId: legacy.activeWeek.id,
      weeks: validWeeks,
      customTemplates: [],
    }
  }

  return null
}

function loadStateFromStorage(): PlannerStoreState {
  if (typeof window === 'undefined') {
    return createInitialState()
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw) as unknown
    return normalizeParsedState(parsed) ?? createInitialState()
  } catch {
    return createInitialState()
  }
}

function saveStateToStorage(state: PlannerStoreState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // localStorage dolu veya erişilemez olabilir; arayüzün çalışmasını engelleme
  }
}

export interface BlockUpdates {
  title?: string
  description?: string
  timeRange?: string
  category?: TimeBlock['category']
  completed?: boolean
}

export interface DayCompletionStat {
  completed: number
  total: number
}

export interface PlannerStats {
  totalBlocks: number
  completedBlocks: number
  completionPercent: number
  byDay: Record<DayKey, DayCompletionStat>
}

export function usePlannerStore() {
  const [state, setState] = useState<PlannerStoreState>(loadStateFromStorage)

  useEffect(() => {
    saveStateToStorage(state)
  }, [state])

  const activeWeekIndex = useMemo(() => {
    const idx = state.weeks.findIndex((w) => w.id === state.activeWeekId)
    return idx >= 0 ? idx : Math.max(0, state.weeks.length - 1)
  }, [state.weeks, state.activeWeekId])

  const activeWeek = state.weeks[activeWeekIndex]
  const hasPreviousWeek = activeWeekIndex > 0
  const hasNextWeek = activeWeekIndex < state.weeks.length - 1
  const canDeleteActiveWeek = state.weeks.length > 1

  const templates = useMemo<PlanTemplate[]>(
    () => [
      ...DEFAULT_TEMPLATES,
      ...state.customTemplates.map((tpl) => ({ ...tpl, isCustom: true })),
    ],
    [state.customTemplates],
  )

  const mutateActiveWeek = useCallback(
    (updater: (week: WeekPlan) => WeekPlan) => {
      setState((prev) => ({
        ...prev,
        weeks: sortWeeks(
          prev.weeks.map((week) =>
            week.id === prev.activeWeekId
              ? { ...updater(week), updatedAt: new Date().toISOString() }
              : week,
          ),
        ),
      }))
    },
    [],
  )

  const selectWeek = useCallback((weekId: string) => {
    setState((prev) => {
      if (!prev.weeks.some((w) => w.id === weekId)) return prev
      return { ...prev, activeWeekId: weekId }
    })
  }, [])

  const goToPreviousWeek = useCallback(() => {
    setState((prev) => {
      const idx = prev.weeks.findIndex((w) => w.id === prev.activeWeekId)
      if (idx <= 0) return prev
      return { ...prev, activeWeekId: prev.weeks[idx - 1].id }
    })
  }, [])

  const goToNextWeek = useCallback(() => {
    setState((prev) => {
      const idx = prev.weeks.findIndex((w) => w.id === prev.activeWeekId)
      if (idx < 0 || idx >= prev.weeks.length - 1) return prev
      return { ...prev, activeWeekId: prev.weeks[idx + 1].id }
    })
  }, [])

  const deleteActiveWeek = useCallback((): boolean => {
    if (state.weeks.length <= 1) return false
    setState((prev) => {
      if (prev.weeks.length <= 1) return prev
      const idx = prev.weeks.findIndex((w) => w.id === prev.activeWeekId)
      const remaining = prev.weeks.filter((w) => w.id !== prev.activeWeekId)
      const nextIdx = Math.min(Math.max(0, idx), remaining.length - 1)
      return {
        ...prev,
        weeks: remaining,
        activeWeekId: remaining[nextIdx].id,
      }
    })
    return true
  }, [state.weeks.length])

  const updateBlock = useCallback(
    (dayKey: DayKey, slotId: TimeSlotId, updates: BlockUpdates) => {
      mutateActiveWeek((week) => {
        const day = week.days[dayKey]
        const block = day.blocks[slotId]
        return {
          ...week,
          days: {
            ...week.days,
            [dayKey]: {
              ...day,
              blocks: {
                ...day.blocks,
                [slotId]: {
                  ...block,
                  ...updates,
                },
              },
            },
          },
        }
      })
    },
    [mutateActiveWeek],
  )

  const toggleBlockCompleted = useCallback(
    (dayKey: DayKey, slotId: TimeSlotId) => {
      mutateActiveWeek((week) => {
        const day = week.days[dayKey]
        const block = day.blocks[slotId]
        return {
          ...week,
          days: {
            ...week.days,
            [dayKey]: {
              ...day,
              blocks: {
                ...day.blocks,
                [slotId]: {
                  ...block,
                  completed: !block.completed,
                },
              },
            },
          },
        }
      })
    },
    [mutateActiveWeek],
  )

  const swapBlocks = useCallback(
    (
      sourceDay: DayKey,
      sourceSlot: TimeSlotId,
      targetDay: DayKey,
      targetSlot: TimeSlotId,
    ) => {
      if (sourceDay === targetDay && sourceSlot === targetSlot) return
      mutateActiveWeek((week) => {
        const srcBlock = week.days[sourceDay].blocks[sourceSlot]
        const tgtBlock = week.days[targetDay].blocks[targetSlot]
        const sameSlotType = sourceSlot === targetSlot

        const nextSrcBlock: TimeBlock = {
          ...srcBlock,
          title: tgtBlock.title,
          description: tgtBlock.description,
          category: tgtBlock.category,
          completed: tgtBlock.completed,
          timeRange: sameSlotType
            ? tgtBlock.timeRange
            : TIME_SLOT_META[sourceSlot].defaultTime,
        }

        const nextTgtBlock: TimeBlock = {
          ...tgtBlock,
          title: srcBlock.title,
          description: srcBlock.description,
          category: srcBlock.category,
          completed: srcBlock.completed,
          timeRange: sameSlotType
            ? srcBlock.timeRange
            : TIME_SLOT_META[targetSlot].defaultTime,
        }

        if (sourceDay === targetDay) {
          const day = week.days[sourceDay]
          return {
            ...week,
            days: {
              ...week.days,
              [sourceDay]: {
                ...day,
                blocks: {
                  ...day.blocks,
                  [sourceSlot]: nextSrcBlock,
                  [targetSlot]: nextTgtBlock,
                },
              },
            },
          }
        }

        return {
          ...week,
          days: {
            ...week.days,
            [sourceDay]: {
              ...week.days[sourceDay],
              blocks: {
                ...week.days[sourceDay].blocks,
                [sourceSlot]: nextSrcBlock,
              },
            },
            [targetDay]: {
              ...week.days[targetDay],
              blocks: {
                ...week.days[targetDay].blocks,
                [targetSlot]: nextTgtBlock,
              },
            },
          },
        }
      })
    },
    [mutateActiveWeek],
  )

  const updateDaySubtitle = useCallback(
    (dayKey: DayKey, subtitle: string) => {
      mutateActiveWeek((week) => ({
        ...week,
        days: {
          ...week.days,
          [dayKey]: {
            ...week.days[dayKey],
            subtitle,
          },
        },
      }))
    },
    [mutateActiveWeek],
  )

  const updateMainFocus = useCallback(
    (mainFocus: string) => {
      mutateActiveWeek((week) => ({
        ...week,
        mainFocus,
      }))
    },
    [mutateActiveWeek],
  )

  const updateDateRangeLabel = useCallback(
    (dateRangeLabel: string) => {
      mutateActiveWeek((week) => ({
        ...week,
        dateRangeLabel,
      }))
    },
    [mutateActiveWeek],
  )

  const createNewWeekFromTemplate = useCallback(
    (templateId: string, weekStartIso: string): WeekPlan | null => {
      const target = templates.find((t) => t.id === templateId)
      if (!target) return null
      const newWeek = createWeekFromTemplate(target, parseIsoDate(weekStartIso))
      setState((prev) => ({
        ...prev,
        weeks: sortWeeks([...prev.weeks, newWeek]),
        activeWeekId: newWeek.id,
      }))
      return newWeek
    },
    [templates],
  )

  const createNewWeekFromClone = useCallback(
    (weekStartIso: string, options: CloneWeekOptions): WeekPlan => {
      const newWeek = cloneWeekPlan(
        activeWeek,
        parseIsoDate(weekStartIso),
        options,
      )
      setState((prev) => ({
        ...prev,
        weeks: sortWeeks([...prev.weeks, newWeek]),
        activeWeekId: newWeek.id,
      }))
      return newWeek
    },
    [activeWeek],
  )

  const saveActiveWeekAsTemplate = useCallback(
    (name: string, description?: string): PlanTemplate | null => {
      const trimmed = name.trim()
      if (!trimmed) return null
      const customTemplate = createCustomTemplateFromWeek(
        activeWeek,
        trimmed,
        description,
      )
      setState((prev) => ({
        ...prev,
        customTemplates: [...prev.customTemplates, customTemplate],
      }))
      return customTemplate
    },
    [activeWeek],
  )

  const deleteCustomTemplate = useCallback((templateId: string): boolean => {
    if (BUILTIN_TEMPLATE_IDS.includes(templateId)) return false
    setState((prev) => ({
      ...prev,
      customTemplates: prev.customTemplates.filter((t) => t.id !== templateId),
    }))
    return true
  }, [])

  const applyTemplateToActiveWeek = useCallback(
    (templateId: string) => {
      const target = templates.find((t) => t.id === templateId)
      if (!target) return
      const replacement = createWeekFromTemplate(
        target,
        parseIsoDate(activeWeek.weekStart),
      )
      setState((prev) => ({
        ...prev,
        weeks: sortWeeks(
          prev.weeks.map((week) =>
            week.id === prev.activeWeekId
              ? {
                  ...replacement,
                  id: week.id,
                  dateRangeLabel: week.dateRangeLabel,
                }
              : week,
          ),
        ),
      }))
    },
    [templates, activeWeek.weekStart],
  )

  const addGoalItem = useCallback(
    (groupId: GoalGroupId, text: string) => {
      const trimmed = text.trim()
      if (!trimmed) return
      const newId = `goal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      mutateActiveWeek((week) => ({
        ...week,
        goalGroups: week.goalGroups.map((group) =>
          group.id === groupId
            ? {
                ...group,
                items: [
                  ...group.items,
                  { id: newId, text: trimmed, completed: false },
                ],
              }
            : group,
        ),
      }))
    },
    [mutateActiveWeek],
  )

  const toggleGoalItem = useCallback(
    (groupId: GoalGroupId, itemId: string) => {
      mutateActiveWeek((week) => ({
        ...week,
        goalGroups: week.goalGroups.map((group) =>
          group.id === groupId
            ? {
                ...group,
                items: group.items.map((item) =>
                  item.id === itemId
                    ? { ...item, completed: !item.completed }
                    : item,
                ),
              }
            : group,
        ),
      }))
    },
    [mutateActiveWeek],
  )

  const removeGoalItem = useCallback(
    (groupId: GoalGroupId, itemId: string) => {
      mutateActiveWeek((week) => ({
        ...week,
        goalGroups: week.goalGroups.map((group) =>
          group.id === groupId
            ? {
                ...group,
                items: group.items.filter((item) => item.id !== itemId),
              }
            : group,
        ),
      }))
    },
    [mutateActiveWeek],
  )

  const exportBackupJson = useCallback((): string => {
    const payload: BackupPayloadV2 = {
      version: 2,
      exportedAt: new Date().toISOString(),
      activeWeekId: state.activeWeekId,
      weeks: state.weeks,
      customTemplates: state.customTemplates,
    }
    return JSON.stringify(payload, null, 2)
  }, [state])

  const importBackupJson = useCallback(
    (rawJson: string): { ok: boolean; message: string } => {
      try {
        const parsed = JSON.parse(rawJson) as unknown
        const normalized = normalizeParsedState(parsed)
        if (!normalized) {
          return {
            ok: false,
            message:
              'Geçersiz yedek dosyası. Lütfen bu uygulamadan indirilen bir JSON dosyası seçin.',
          }
        }
        setState(normalized)
        return {
          ok: true,
          message: `${normalized.weeks.length} hafta ve ${normalized.customTemplates.length} özel şablon başarıyla yüklendi.`,
        }
      } catch {
        return {
          ok: false,
          message: 'JSON dosyası okunamadı. Dosya bozuk olabilir.',
        }
      }
    },
    [],
  )

  const stats = useMemo<PlannerStats>(() => {
    const byDay = {} as Record<DayKey, DayCompletionStat>
    let totalBlocks = 0
    let completedBlocks = 0

    for (const dayKey of DAY_ORDER) {
      const day = activeWeek.days[dayKey]
      let dayCompleted = 0
      const dayTotal = TIME_SLOT_ORDER.length
      for (const slotId of TIME_SLOT_ORDER) {
        totalBlocks += 1
        if (day.blocks[slotId].completed) {
          dayCompleted += 1
          completedBlocks += 1
        }
      }
      byDay[dayKey] = { completed: dayCompleted, total: dayTotal }
    }

    const completionPercent =
      totalBlocks > 0 ? Math.round((completedBlocks / totalBlocks) * 100) : 0

    return {
      totalBlocks,
      completedBlocks,
      completionPercent,
      byDay,
    }
  }, [activeWeek.days])

  return {
    activeWeek,
    weeks: state.weeks,
    customTemplates: state.customTemplates,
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
    applyTemplateToActiveWeek,
    addGoalItem,
    toggleGoalItem,
    removeGoalItem,
    exportBackupJson,
    importBackupJson,
  }
}
