import { defineStore } from 'pinia'
import { ref } from 'vue'
import { ACTIVITY, CARDS, CURRENT_MEMBER_ID, MEMBERS, PROJECTS } from '@/data/mock'
import type { ActivityEntry, Card, ChecklistItem, Comment, ListId, Member, Project } from '@/data/types'

const PEOPLE = ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2']
function imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function unsplash(id: string, w: number, h: number): string { return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`; }
const av = (seed: number) => unsplash(PEOPLE[imgHash('person-' + seed) % PEOPLE.length], 96, 96)

let seq = 5000
const nextId = () => ++seq

/** Cards of a board+list sorted by current order. */
function listCards(cards: Card[], boardId: number, list: ListId): Card[] {
  return cards
    .filter((c) => c.boardId === boardId && c.list === list)
    .sort((a, b) => a.order - b.order)
}

export const usePmStore = defineStore(
  'pm-data',
  () => {
    const members = ref<Member[]>([...MEMBERS])
    const projects = ref<Project[]>([...PROJECTS])
    const cards = ref<Card[]>([...CARDS])
    const activity = ref<ActivityEntry[]>([...ACTIVITY])
    /** id of the member treated as "me" in My Tasks / new comments. */
    const currentMemberId = ref<number>(CURRENT_MEMBER_ID)

    // ---- Projects ----
    function addProject(p: Omit<Project, 'id' | 'boardId' | 'createdAt'>): Project {
      const id = nextId()
      const project: Project = { ...p, id, boardId: id, createdAt: new Date().toISOString().slice(0, 10) }
      projects.value = [project, ...projects.value]
      return project
    }
    function updateProject(id: number, patch: Partial<Project>) {
      projects.value = projects.value.map((p) => (p.id === id ? { ...p, ...patch } : p))
    }
    function removeProject(id: number) {
      const project = projects.value.find((p) => p.id === id)
      projects.value = projects.value.filter((p) => p.id !== id)
      if (project) cards.value = cards.value.filter((c) => c.boardId !== project.boardId)
    }

    // ---- Cards ----
    function addCard(boardId: number, list: ListId, data: Partial<Card> & { title: string }): Card {
      const id = nextId()
      const order = listCards(cards.value, boardId, list).length
      const card: Card = {
        id,
        boardId,
        list,
        order,
        title: data.title,
        description: data.description ?? '',
        labelIds: data.labelIds ?? [],
        assigneeIds: data.assigneeIds ?? [],
        priority: data.priority ?? 'medium',
        dueDate: data.dueDate ?? null,
        checklist: data.checklist ?? [],
        comments: data.comments ?? [],
        attachments: data.attachments ?? [],
        createdAt: new Date().toISOString(),
      }
      const project = projects.value.find((p) => p.boardId === boardId)
      cards.value = [...cards.value, card]
      activity.value = [
        { id: nextId(), kind: 'created', memberId: currentMemberId.value, cardTitle: card.title, projectId: project?.id ?? 0, createdAt: new Date().toISOString() },
        ...activity.value,
      ]
      return card
    }
    function updateCard(id: number, patch: Partial<Card>) {
      cards.value = cards.value.map((c) => (c.id === id ? { ...c, ...patch } : c))
    }
    function removeCard(id: number) {
      cards.value = cards.value.filter((c) => c.id !== id)
    }

    /**
     * Kanban move: relocate a card to `toList` at index `toIndex` (append when
     * undefined), re-sequencing `order` on both the source and target lists so
     * reordering within a column AND moving across columns both work.
     */
    function moveCard(cardId: number, toList: ListId, toIndex?: number) {
      const all = cards.value
      const card = all.find((c) => c.id === cardId)
      if (!card) return
      const { boardId } = card
      const fromList = card.list

      // Cards currently in the target list (excluding the moving card),
      // ordered, so we can splice the moving card into `toIndex`.
      const target = listCards(all, boardId, toList).filter((c) => c.id !== cardId)
      const index = toIndex == null || toIndex > target.length ? target.length : Math.max(0, toIndex)
      const newTarget = [...target.slice(0, index), card, ...target.slice(index)]

      // Recompute orders: target list always; source list only if different.
      const orderMap = new Map<number, { list: ListId; order: number }>()
      newTarget.forEach((c, i) => orderMap.set(c.id, { list: toList, order: i }))
      if (fromList !== toList) {
        listCards(all, boardId, fromList)
          .filter((c) => c.id !== cardId)
          .forEach((c, i) => orderMap.set(c.id, { list: fromList, order: i }))
      }

      const moved = fromList !== toList
      const project = projects.value.find((p) => p.boardId === boardId)
      cards.value = all.map((c) => {
        const o = orderMap.get(c.id)
        return o ? { ...c, list: o.list, order: o.order } : c
      })
      if (moved) {
        activity.value = [
          {
            id: nextId(),
            kind: toList === 'done' ? 'completed' : 'moved',
            memberId: currentMemberId.value,
            cardTitle: card.title,
            projectId: project?.id ?? 0,
            createdAt: new Date().toISOString(),
            meta: toList,
          },
          ...activity.value,
        ]
      }
    }

    // ---- Checklist ----
    function toggleChecklistItem(cardId: number, itemId: number) {
      cards.value = cards.value.map((c) =>
        c.id === cardId
          ? { ...c, checklist: c.checklist.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)) }
          : c
      )
    }
    function addChecklistItem(cardId: number, text: string) {
      const item: ChecklistItem = { id: nextId(), text, done: false }
      cards.value = cards.value.map((c) => (c.id === cardId ? { ...c, checklist: [...c.checklist, item] } : c))
    }
    function removeChecklistItem(cardId: number, itemId: number) {
      cards.value = cards.value.map((c) =>
        c.id === cardId ? { ...c, checklist: c.checklist.filter((i) => i.id !== itemId) } : c
      )
    }

    // ---- Comments ----
    function addComment(cardId: number, body: string) {
      const comment: Comment = {
        id: nextId(),
        authorId: currentMemberId.value,
        body,
        createdAt: new Date().toISOString(),
      }
      cards.value = cards.value.map((c) => (c.id === cardId ? { ...c, comments: [...c.comments, comment] } : c))
    }

    // ---- Members ----
    function addMember(m: Omit<Member, 'id' | 'avatar'>): Member {
      const id = nextId()
      const member: Member = { ...m, id, avatar: av(id) }
      members.value = [...members.value, member]
      return member
    }

    function reset() {
      members.value = [...MEMBERS]
      projects.value = [...PROJECTS]
      cards.value = [...CARDS]
      activity.value = [...ACTIVITY]
      currentMemberId.value = CURRENT_MEMBER_ID
    }

    return {
      members,
      projects,
      cards,
      activity,
      currentMemberId,
      addProject,
      updateProject,
      removeProject,
      addCard,
      updateCard,
      removeCard,
      moveCard,
      toggleChecklistItem,
      addChecklistItem,
      removeChecklistItem,
      addComment,
      addMember,
      reset,
    }
  },
  {
    persist: { key: 'pm-data' },
  }
)
