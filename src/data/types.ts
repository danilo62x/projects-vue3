// Domain model for the project-management / Kanban template. Human-readable
// labels render via i18n keys (list names, priorities, statuses); raw values
// (titles, names, dates, numbers) live in the mock data and stores directly.

/** Kanban list / column ids — also used as the canonical task status. */
export type ListId = 'backlog' | 'todo' | 'doing' | 'review' | 'done'

export interface ListDef {
  id: ListId
  /** i18n key suffix under `lists.<id>` */
  nameKey: string
  /** hex accent used for the column header dot / progress */
  color: string
}

export type Priority = 'low' | 'medium' | 'high' | 'urgent'

export interface PriorityDef {
  id: Priority
  /** i18n key suffix under `priorities.<id>` */
  nameKey: string
  color: string
}

/** A colored label/tag applied to cards. id is stable; name renders via i18n. */
export interface Label {
  id: string
  /** i18n key suffix under `labels.<id>` */
  nameKey: string
  color: string
}

export interface Member {
  id: number
  name: string
  email: string
  /** i18n key suffix under `roles.<role>` */
  role: 'admin' | 'manager' | 'member' | 'viewer'
  avatar: string
  /** projects the member belongs to (project ids) */
  projects: number[]
}

export interface Project {
  id: number
  name: string
  /** short key/code shown as a badge, e.g. WEB, MKT */
  key: string
  description: string
  color: string
  /** member ids assigned to the project */
  memberIds: number[]
  /** board id that holds this project's Kanban lists */
  boardId: number
  createdAt: string
  /** ISO due/target date */
  dueDate: string
  status: 'active' | 'planning' | 'paused' | 'completed'
}

export interface ChecklistItem {
  id: number
  text: string
  done: boolean
}

export interface Comment {
  id: number
  authorId: number
  body: string
  createdAt: string
}

export interface Attachment {
  id: number
  name: string
  /** human-friendly size, e.g. "240 KB" */
  size: string
  /** file kind used to pick an icon */
  kind: 'image' | 'pdf' | 'doc' | 'sheet' | 'link'
}

export interface Card {
  id: number
  boardId: number
  list: ListId
  /** ordering within its list (ascending) */
  order: number
  title: string
  description: string
  labelIds: string[]
  assigneeIds: number[]
  priority: Priority
  /** ISO due date, or null */
  dueDate: string | null
  checklist: ChecklistItem[]
  comments: Comment[]
  attachments: Attachment[]
  createdAt: string
}

export type ActivityKind = 'created' | 'moved' | 'commented' | 'completed' | 'assigned' | 'due'

export interface ActivityEntry {
  id: number
  kind: ActivityKind
  /** actor member id */
  memberId: number
  /** related card title (free text snapshot) */
  cardTitle: string
  projectId: number
  /** ISO timestamp */
  createdAt: string
  /** optional i18n interpolation value (e.g. target list name key) */
  meta?: string
}
