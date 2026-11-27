<template>
  <PageHeader :title="t('myTasks.title')" :subtitle="t('myTasks.subtitle')">
    <template #action>
      <div class="inline-flex rounded-lg border border-themed p-0.5">
        <button
          v-for="g in (['status', 'due'] as const)"
          :key="g"
          type="button"
          class="rounded-md px-3 py-1.5 text-sm font-medium transition"
          :class="groupBy === g ? 'bg-brand-500 text-white' : 'text-muted hover:text-body'"
          @click="groupBy = g"
        >
          {{ t(`myTasks.groupBy.${g}`) }}
        </button>
      </div>
    </template>
  </PageHeader>

  <EmptyState v-if="mine.length === 0" icon="check-circle" :title="t('myTasks.empty')" :description="t('myTasks.emptyDesc')" />

  <div v-else class="space-y-5">
    <template v-if="groupBy === 'status'">
      <Section v-for="l in LISTS" :key="l.id" :title="t(`lists.${l.nameKey}`)" :color="l.color" :items="byStatus[l.id] ?? []" />
    </template>
    <template v-else>
      <Section :title="t('myTasks.due.overdue')" color="#f04438" :items="byDue.overdue" />
      <Section :title="t('myTasks.due.soon')" color="#f79009" :items="byDue.soon" />
      <Section :title="t('myTasks.due.later')" color="#465fff" :items="byDue.later" />
      <Section :title="t('myTasks.due.done')" color="#12b76a" :items="byDue.done" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, h, type FunctionalComponent } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePmStore } from '@/stores/pm'
import { LISTS, getList } from '@/data/board'
import { isOverdue, checklistPercent } from '@/data/query'
import { formatDate } from '@/lib/format'
import type { Card, ListId } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import LabelPill from '@/components/pm/LabelPill.vue'
import PriorityPill from '@/components/pm/PriorityPill.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('myTasks.title')))
const pm = usePmStore()
const groupBy = ref<'status' | 'due'>('status')

const mine = computed(() => pm.cards.filter((c) => c.assigneeIds.includes(pm.currentMemberId)))

const byStatus = computed(() => {
  const map = {} as Record<ListId, Card[]>
  for (const l of LISTS) map[l.id] = []
  for (const c of mine.value) (map[c.list] ??= []).push(c)
  return map
})

const byDue = computed(() => {
  const overdue = mine.value.filter((c) => c.list !== 'done' && isOverdue(c.dueDate))
  const today = new Date()
  const soon = mine.value.filter((c) => {
    if (c.list === 'done' || !c.dueDate || isOverdue(c.dueDate)) return false
    const d = (new Date(c.dueDate).getTime() - today.getTime()) / 86400000
    return d <= 7
  })
  const later = mine.value.filter((c) => c.list !== 'done' && !overdue.includes(c) && !soon.includes(c))
  const done = mine.value.filter((c) => c.list === 'done')
  return { overdue, soon, later, done }
})

function projectFor(boardId: number) {
  return pm.projects.find((p) => p.boardId === boardId)
}

// Row + Section as functional render components (mirrors the React inline components).
const Row: FunctionalComponent<{ card: Card }> = ({ card }) => {
  const pct = checklistPercent(card)
  const proj = projectFor(card.boardId)
  return h(
    RouterLink,
    {
      to: `/app/tarefa/${card.id}`,
      class:
        'flex items-center gap-3 border-b border-themed px-4 py-3 transition last:border-0 hover:bg-gray-50 dark:hover:bg-white/5',
    },
    () => [
      h('span', { class: 'h-2.5 w-2.5 shrink-0 rounded-full', style: { backgroundColor: getList(card.list).color } }),
      h('div', { class: 'min-w-0 flex-1' }, [
        h('p', { class: 'truncate text-sm font-medium text-heading' }, card.title),
        h('div', { class: 'mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted' }, [
          proj
            ? h('span', { class: 'inline-flex items-center gap-1' }, [
                h('span', { class: 'h-2 w-2 rounded-full', style: { backgroundColor: proj.color } }),
                ' ' + proj.name,
              ])
            : null,
          ...card.labelIds.slice(0, 2).map((l) => h(LabelPill, { id: l, size: 'sm', key: l })),
          card.checklist.length > 0
            ? h('span', { class: 'inline-flex items-center gap-1' }, [h(IconBase, { name: 'list-checks', size: 12 }), ` ${pct}%`])
            : null,
        ]),
      ]),
      h(PriorityPill, { priority: card.priority, size: 'sm' }),
      card.dueDate
        ? h(
            'span',
            {
              class: `hidden shrink-0 text-xs sm:block ${
                isOverdue(card.dueDate) && card.list !== 'done' ? 'text-error-500' : 'text-muted'
              }`,
            },
            formatDate(card.dueDate, locale.value)
          )
        : null,
    ]
  )
}

const Section: FunctionalComponent<{ title: string; color: string; items: Card[] }> = ({ title, color, items }) => {
  if (items.length === 0) return null
  return h('div', { class: 'surface-card overflow-hidden rounded-2xl border' }, [
    h('div', { class: 'flex items-center gap-2 border-b border-themed px-4 py-3' }, [
      h('span', { class: 'h-2.5 w-2.5 rounded-full', style: { backgroundColor: color } }),
      h('h3', { class: 'text-sm font-semibold text-heading' }, title),
      h('span', { class: 'rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800' }, String(items.length)),
    ]),
    h(
      'div',
      {},
      items.map((c) => h(Row, { card: c, key: c.id }))
    ),
  ])
}
</script>
