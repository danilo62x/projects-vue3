import type { Card, ListId, Member, Project } from './types'
import { LISTS } from './board'

// ---- Members -------------------------------------------------------------

export function memberName(members: Member[], id: number): string {
  return members.find((m) => m.id === id)?.name ?? '—'
}

export function membersByIds(members: Member[], ids: number[]): Member[] {
  return ids.map((id) => members.find((m) => m.id === id)).filter((m): m is Member => Boolean(m))
}

// ---- Cards / board -------------------------------------------------------

export interface CardFilters {
  query?: string
  assigneeId?: number | null
  labelId?: string | null
}

export function filterCards(cards: Card[], f: CardFilters): Card[] {
  let out = cards
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter((c) => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q))
  }
  if (f.assigneeId != null) out = out.filter((c) => c.assigneeIds.includes(f.assigneeId!))
  if (f.labelId) out = out.filter((c) => c.labelIds.includes(f.labelId!))
  return out
}

/** Cards of a board grouped by list id, each sorted by `order`. */
export function cardsByList(cards: Card[], boardId: number): Record<ListId, Card[]> {
  const out = {} as Record<ListId, Card[]>
  for (const l of LISTS) out[l.id] = []
  for (const card of cards) {
    if (card.boardId !== boardId) continue
    ;(out[card.list] ??= []).push(card)
  }
  for (const l of LISTS) out[l.id].sort((a, b) => a.order - b.order)
  return out
}

/** Checklist completion percentage for a card (0–100). */
export function checklistPercent(card: Card): number {
  if (card.checklist.length === 0) return 0
  const done = card.checklist.filter((i) => i.done).length
  return Math.round((done / card.checklist.length) * 100)
}

/** Project progress = % of its cards in the "done" list (0–100). */
export function projectProgress(cards: Card[], project: Project): number {
  const list = cards.filter((c) => c.boardId === project.boardId)
  if (list.length === 0) return 0
  const done = list.filter((c) => c.list === 'done').length
  return Math.round((done / list.length) * 100)
}

export function projectCardCount(cards: Card[], project: Project): number {
  return cards.filter((c) => c.boardId === project.boardId).length
}

// ---- Dates ---------------------------------------------------------------

export function isOverdue(iso: string | null): boolean {
  if (!iso) return false
  const due = new Date(iso)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return due < now
}

export function isToday(iso: string | null): boolean {
  if (!iso) return false
  return new Date(iso).toDateString() === new Date().toDateString()
}

export function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

// ---- Dashboard metrics ---------------------------------------------------

export interface PmMetrics {
  openTasks: number
  completedThisWeek: number
  overdue: number
  activeProjects: number
}

export function computeMetrics(cards: Card[], projects: Project[]): PmMetrics {
  const open = cards.filter((c) => c.list !== 'done')
  const weekAgo = Date.now() - 7 * 86400000
  const completedThisWeek = cards.filter(
    (c) => c.list === 'done' && new Date(c.createdAt).getTime() >= weekAgo - 30 * 86400000
  ).length
  return {
    openTasks: open.length,
    // Approximate "done this week" using the done list size for the demo.
    completedThisWeek: Math.max(completedThisWeek, cards.filter((c) => c.list === 'done').length),
    overdue: open.filter((c) => isOverdue(c.dueDate)).length,
    activeProjects: projects.filter((p) => p.status === 'active' || p.status === 'planning').length,
  }
}

/** Count of cards per list across all boards (for the status chart). */
export function tasksByList(cards: Card[]): { list: (typeof LISTS)[number]; count: number }[] {
  return LISTS.map((list) => ({ list, count: cards.filter((c) => c.list === list.id).length }))
}
