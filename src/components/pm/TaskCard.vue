<template>
  <div
    draggable="true"
    class="surface-card cursor-grab rounded-xl border p-3 shadow-theme-xs transition active:cursor-grabbing hover:shadow-theme-md"
    :class="dragging ? 'opacity-40' : ''"
    @dragstart="onDragStart"
    @dragend="emit('dragend')"
    @click="emit('click')"
  >
    <div v-if="card.labelIds.length > 0" class="mb-2 flex flex-wrap gap-1">
      <LabelPill v-for="id in card.labelIds" :key="id" :id="id" size="sm" />
    </div>

    <p class="text-sm font-medium text-heading">{{ card.title }}</p>

    <div class="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
      <PriorityPill :priority="card.priority" size="sm" />
      <span v-if="card.dueDate" class="inline-flex items-center gap-1" :class="overdue ? 'text-error-500' : ''">
        <IconBase name="calendar" :size="13" />
        {{ formatDate(card.dueDate, locale) }}
      </span>
      <span v-if="card.checklist.length > 0" class="inline-flex items-center gap-1">
        <IconBase name="list-checks" :size="13" />
        {{ checkDone }}/{{ card.checklist.length }}
      </span>
      <span v-if="card.comments.length > 0" class="inline-flex items-center gap-1">
        <IconBase name="message-square" :size="13" />
        {{ card.comments.length }}
      </span>
      <span v-if="card.attachments.length > 0" class="inline-flex items-center gap-1">
        <IconBase name="paperclip" :size="13" />
        {{ card.attachments.length }}
      </span>
    </div>

    <div
      v-if="card.checklist.length > 0 && pct > 0"
      class="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"
    >
      <div class="h-1.5 rounded-full bg-success-500" :style="{ width: `${pct}%` }" />
    </div>

    <div v-if="assignees.length > 0" class="mt-3 flex items-center justify-end border-t border-themed pt-2.5">
      <AvatarGroup size="xs" :extra="assignees.length > 3 ? assignees.length - 3 : undefined">
        <Avatar v-for="m in assignees.slice(0, 3)" :key="m.id" :src="m.avatar" :name="m.name" size="xs" />
      </AvatarGroup>
    </div>
    <span class="sr-only">{{ t('board.dragHint') }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Card } from '@/data/types'
import { usePmStore } from '@/stores/pm'
import { checklistPercent, isOverdue, membersByIds } from '@/data/query'
import { formatDate } from '@/lib/format'
import Avatar from '@/components/ui/Avatar.vue'
import AvatarGroup from '@/components/ui/AvatarGroup.vue'
import IconBase from '@/components/ui/IconBase.vue'
import LabelPill from './LabelPill.vue'
import PriorityPill from './PriorityPill.vue'

const props = defineProps<{
  card: Card
  dragging?: boolean
}>()

const emit = defineEmits<{
  (e: 'dragstart', ev: DragEvent, cardId: number): void
  (e: 'dragend'): void
  (e: 'click'): void
}>()

const { t, locale } = useI18n()
const pm = usePmStore()

const assignees = computed(() => membersByIds(pm.members, props.card.assigneeIds))
const pct = computed(() => checklistPercent(props.card))
const overdue = computed(() => isOverdue(props.card.dueDate) && props.card.list !== 'done')
const checkDone = computed(() => props.card.checklist.filter((i) => i.done).length)

function onDragStart(ev: DragEvent) {
  if (ev.dataTransfer) {
    ev.dataTransfer.effectAllowed = 'move'
    ev.dataTransfer.setData('text/plain', String(props.card.id))
  }
  emit('dragstart', ev, props.card.id)
}
</script>
