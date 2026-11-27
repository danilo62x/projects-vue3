<template>
  <div class="flex flex-1 gap-4 overflow-x-auto overflow-y-hidden pb-4">
    <KanbanColumn
      v-for="list in LISTS"
      :key="list.id"
      :list="list"
      :cards="grouped[list.id] ?? []"
      :drag-id="dragId"
      :is-column-over="overList === list.id"
      @drag-start-card="handleDragStart"
      @drag-end-card="handleDragEnd"
      @column-drag-over="overList = list.id"
      @column-drag-leave="onColumnDragLeave(list.id, $event)"
      @drop-at="(index) => handleDrop(list.id, index)"
      @card-click="(cardId) => emit('cardClick', cardId)"
      @add-card="(title) => onAddCard(list.id, title)"
    />

    <!-- Add column placeholder (lists are fixed in this template) -->
    <div class="flex w-72 shrink-0 items-start">
      <button
        type="button"
        disabled
        :title="t('board.fixedListsHint')"
        class="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-themed py-3 text-sm font-medium text-muted opacity-60"
      >
        <IconBase name="plus" :size="16" /> {{ t('board.addColumn') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePmStore } from '@/stores/pm'
import { useUiStore } from '@/stores/ui'
import { LISTS } from '@/data/board'
import { cardsByList, filterCards } from '@/data/query'
import type { ListId } from '@/data/types'
import KanbanColumn from './KanbanColumn.vue'
import IconBase from '@/components/ui/IconBase.vue'

const props = defineProps<{
  boardId: number
  assigneeId: number | null
  labelId: string | null
}>()

const emit = defineEmits<{ (e: 'cardClick', cardId: number): void }>()

const { t } = useI18n()
const pm = usePmStore()
const ui = useUiStore()

const dragId = ref<number | null>(null)
const overList = ref<ListId | null>(null)

const grouped = computed(() => {
  const filtered = filterCards(pm.cards, { assigneeId: props.assigneeId, labelId: props.labelId })
  return cardsByList(filtered, props.boardId)
})

function handleDragStart(_ev: DragEvent, cardId: number) {
  dragId.value = cardId
}

function handleDragEnd() {
  dragId.value = null
  overList.value = null
}

function onColumnDragLeave(listId: ListId, ev: DragEvent) {
  const current = ev.currentTarget as HTMLElement
  if (!current.contains(ev.relatedTarget as Node)) {
    if (overList.value === listId) overList.value = null
  }
}

function handleDrop(list: ListId, index?: number) {
  if (dragId.value != null) {
    const card = pm.cards.find((c) => c.id === dragId.value)
    const changedList = card && card.list !== list
    pm.moveCard(dragId.value, list, index)
    if (changedList) ui.notifySuccess(t('board.moved', { list: t(`lists.${LISTS.find((l) => l.id === list)!.nameKey}`) }))
  }
  dragId.value = null
  overList.value = null
}

function onAddCard(list: ListId, title: string) {
  pm.addCard(props.boardId, list, { title })
  ui.notifySuccess(t('board.cardAdded'))
}
</script>
