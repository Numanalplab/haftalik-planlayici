import { useState } from 'react'
import {
  Briefcase,
  Check,
  FolderKanban,
  GraduationCap,
  Plus,
  Trash2,
} from 'lucide-react'
import type { GoalGroup, GoalGroupId } from '../types/planner'

interface WeeklyGoalsProps {
  goalGroups: GoalGroup[]
  onAddGoalItem: (groupId: GoalGroupId, text: string) => void
  onToggleGoalItem: (groupId: GoalGroupId, itemId: string) => void
  onRemoveGoalItem: (groupId: GoalGroupId, itemId: string) => void
}

const GROUP_STYLE: Record<
  GoalGroupId,
  {
    headerBg: string
    iconColor: string
    accentBtn: string
    checkColor: string
    icon: typeof Briefcase
  }
> = {
  career: {
    headerBg:
      'bg-emerald-50 border-emerald-200/80 dark:bg-emerald-950/40 dark:border-emerald-500/30',
    iconColor: 'text-emerald-700 dark:text-emerald-300',
    accentBtn:
      'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950',
    checkColor:
      'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500',
    icon: Briefcase,
  },
  academic: {
    headerBg:
      'bg-indigo-50 border-indigo-200/80 dark:bg-indigo-950/40 dark:border-indigo-500/30',
    iconColor: 'text-indigo-700 dark:text-indigo-300',
    accentBtn:
      'bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400',
    checkColor:
      'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500',
    icon: GraduationCap,
  },
  projects: {
    headerBg:
      'bg-cyan-50 border-cyan-200/80 dark:bg-cyan-950/40 dark:border-cyan-500/30',
    iconColor: 'text-cyan-700 dark:text-cyan-300',
    accentBtn:
      'bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 dark:text-slate-950',
    checkColor:
      'border-cyan-600 bg-cyan-600 text-white dark:border-cyan-500 dark:bg-cyan-500',
    icon: FolderKanban,
  },
}

export function WeeklyGoals({
  goalGroups,
  onAddGoalItem,
  onToggleGoalItem,
  onRemoveGoalItem,
}: WeeklyGoalsProps) {
  const [drafts, setDrafts] = useState<Record<GoalGroupId, string>>({
    career: '',
    academic: '',
    projects: '',
  })

  const handleSubmit = (event: React.FormEvent, groupId: GoalGroupId) => {
    event.preventDefault()
    const value = drafts[groupId].trim()
    if (!value) return
    onAddGoalItem(groupId, value)
    setDrafts((prev) => ({ ...prev, [groupId]: '' }))
  }

  return (
    <section
      className="grid gap-4 md:grid-cols-3"
      aria-label="Haftalık hedef kutuları"
    >
      {goalGroups.map((group) => {
        const style = GROUP_STYLE[group.id]
        const Icon = style.icon
        const doneCount = group.items.filter((i) => i.completed).length

        return (
          <div
            key={group.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div
              className={`flex items-center justify-between gap-2 border-b px-4 py-3 ${style.headerBg}`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <Icon className={`h-4 w-4 shrink-0 ${style.iconColor}`} />
                <h3 className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                  {group.title}
                </h3>
              </div>
              <span className="shrink-0 rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-900/80 dark:text-slate-300">
                {doneCount}/{group.items.length}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-3.5">
              {group.items.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400 dark:text-slate-500">
                  Henüz madde eklenmedi.
                </p>
              ) : (
                <ul className="space-y-2">
                  {group.items.map((item) => (
                    <li
                      key={item.id}
                      className="group flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-2.5 py-2 transition hover:border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-slate-700 dark:hover:bg-slate-800/50"
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={item.completed}
                        aria-label={`${item.text} tamamlandı`}
                        onClick={() => onToggleGoalItem(group.id, item.id)}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${
                          item.completed
                            ? style.checkColor
                            : 'border-slate-300 bg-white text-transparent hover:border-slate-500 dark:border-slate-600 dark:bg-slate-900 dark:hover:border-slate-400'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </button>

                      <span
                        className={`flex-1 text-xs leading-relaxed sm:text-sm ${
                          item.completed
                            ? 'text-slate-400 line-through decoration-slate-300 dark:text-slate-500 dark:decoration-slate-600'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {item.text}
                      </span>

                      <button
                        type="button"
                        onClick={() => onRemoveGoalItem(group.id, item.id)}
                        aria-label={`${item.text} maddesini sil`}
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <form
                onSubmit={(e) => handleSubmit(e, group.id)}
                className="mt-auto flex items-center gap-1.5 pt-3"
              >
                <input
                  type="text"
                  value={drafts[group.id]}
                  onChange={(e) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [group.id]: e.target.value,
                    }))
                  }
                  placeholder="Yeni madde ekle..."
                  aria-label={`${group.title} için yeni madde`}
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-500/20"
                />
                <button
                  type="submit"
                  aria-label="Madde ekle"
                  className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-white transition ${style.accentBtn}`}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Ekle</span>
                </button>
              </form>
            </div>
          </div>
        )
      })}
    </section>
  )
}
