import type { Label, ListDef, PriorityDef, ListId, Priority } from './types'

/** Kanban lists, in order: Backlog → A fazer → Em andamento → Revisão → Concluído. */
export const LISTS: ListDef[] = [
  { id: 'backlog', nameKey: 'backlog', color: '#98a2b3' },
  { id: 'todo', nameKey: 'todo', color: '#465fff' },
  { id: 'doing', nameKey: 'doing', color: '#f79009' },
  { id: 'review', nameKey: 'review', color: '#7592ff' },
  { id: 'done', nameKey: 'done', color: '#12b76a' },
]

export function getList(id: ListId): ListDef {
  return LISTS.find((l) => l.id === id) ?? LISTS[0]
}

/** Priorities, ascending in urgency. */
export const PRIORITIES: PriorityDef[] = [
  { id: 'low', nameKey: 'low', color: '#98a2b3' },
  { id: 'medium', nameKey: 'medium', color: '#0ba5ec' },
  { id: 'high', nameKey: 'high', color: '#f79009' },
  { id: 'urgent', nameKey: 'urgent', color: '#f04438' },
]

export function getPriority(id: Priority): PriorityDef {
  return PRIORITIES.find((p) => p.id === id) ?? PRIORITIES[0]
}

/** Card labels palette. */
export const LABELS: Label[] = [
  { id: 'bug', nameKey: 'bug', color: '#f04438' },
  { id: 'feature', nameKey: 'feature', color: '#465fff' },
  { id: 'design', nameKey: 'design', color: '#ee46bc' },
  { id: 'docs', nameKey: 'docs', color: '#0ba5ec' },
  { id: 'research', nameKey: 'research', color: '#f79009' },
  { id: 'improvement', nameKey: 'improvement', color: '#12b76a' },
]

export function getLabel(id: string): Label | undefined {
  return LABELS.find((l) => l.id === id)
}
