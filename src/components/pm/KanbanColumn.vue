<template>
  <div
    class="flex max-h-full w-72 shrink-0 flex-col rounded-2xl border p-3 transition"
    :class="isColumnOver ? 'border-brand-400 bg-brand-50/60 dark:bg-brand-500/10' : 'border-themed bg-card-bg surface-card'"
    @dragover="onColumnDragOver"
    @dragleave="onColumnDragLeave"
    @drop.prevent="onDrop"
  >
    <div class="mb-3 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <span class="h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: list.color }" />
        <span class="text-sm font-semibold text-heading">{{ t(`lists.${list.nameKey}`) }}</span>
        <span class="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">
          {{ cards.length }}
        </span>
      </div>
      <button
        type="button"
        class="text-muted transition hover:text-brand-500"
        :aria-label="t('board.addCard')"
        @click="adding = true"
      >
        <IconBase name="plus" :size="16" />
      </button>
    </div>

    <div class="flex flex-1 flex-col gap-2.5 overflow-y-auto no-scrollbar" style="min-height: 60px">
      <div v-for="(card, i) in cards" :key="card.id" @dragover="onCardDragOver($event, i)">
        <div v-if="overIndex === i && dragId != null" class="my-1 h-0.5 rounded-full bg-brand-500" />
        <TaskCard
          :card="card"
          :dragging="dragId === card.id"
          @dragstart="(ev, id) => emit('dragStartCard', ev, id)"
          @dragend="emit('dragEndCard')"
          @click="emit('cardClick', card.id)"
        />
        <div
          v-if="overIndex === i + 1 && i === cards.length - 1 && dragId != null"
          class="my-1 h-0.5 rounded-full bg-brand-500"
        />
      </div>

      <div
        v-if="cards.length === 0"
        class="flex flex-1 items-center justify-center rounded-xl border border-dashed border-themed py-6 text-xs text-muted"
      >
        {{ t('board.dropHere') }}
      </div>

      <div v-if="adding" class="surface-card rounded-xl border p-2">
        <textarea
          ref="addInput"
          v-model="title"
          :rows="2"
          :placeholder="t('board.cardTitlePlaceholder')"
          class="focus-ring w-full resize-none rounded-lg border border-themed bg-transparent p-2 text-sm text-body placeholder:text-muted"
          @keydown.enter.exact.prevent="submitAdd"
          @keydown.esc="adding = false"
        />
        <div class="mt-2 flex gap-2">
          <button
            type="button"
            class="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-600"
            @click="submitAdd"
          >
            {{ t('board.addCard') }}
          </button>
          <button
            type="button"
            class="rounded-lg px-3 py-1.5 text-xs font-medium text-muted hover:text-body"
            @click="adding = false"
          >
            {{ t('common.cancel') }}
          </button>
        </div>
      </div>
    </div>

    <button
      v-if="!adding"
      type="button"
      class="mt-2.5 flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-muted transition hover:bg-gray-50 hover:text-brand-500 dark:hover:bg-white/5"
      @click="adding = true"
    >
      <IconBase name="plus" :size="15" /> {{ t('board.addCard') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Card, ListDef } from '@/data/types'
import TaskCard from './TaskCard.vue'
import IconBase from '@/components/ui/IconBase.vue'

const props = defineProps<{
  list: ListDef
  cards: Card[]
  dragId: number | null
  isColumnOver: boolean
}>()

const emit = defineEmits<{
  (e: 'dragStartCard', ev: DragEvent, cardId: number): void
  (e: 'dragEndCard'): void
  /** Drop the dragged card into this list at `index` (append when undefined). */
  (e: 'dropAt', index?: number): void
  (e: 'columnDragOver'): void
  (e: 'columnDragLeave', ev: DragEvent): void
  (e: 'cardClick', cardId: number): void
  (e: 'addCard', title: string): void
}>()

const { t } = useI18n()
const adding = ref(false)
const title = ref('')
const overIndex = ref<number | null>(null)
const addInput = ref<HTMLTextAreaElement | null>(null)

watch(adding, async (val) => {
  if (val) {
    await nextTick()
    addInput.value?.focus()
  }
})

function onColumnDragOver(ev: DragEvent) {
  ev.preventDefault()
  if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'move'
  emit('columnDragOver')
}

function onColumnDragLeave(ev: DragEvent) {
  emit('columnDragLeave', ev)
}

function onCardDragOver(ev: DragEvent, i: number) {
  ev.preventDefault()
  ev.stopPropagation()
  emit('columnDragOver')
  // Drop above or below this card depending on cursor position.
  const rect = (ev.currentTarget as HTMLElement).getBoundingClientRect()
  const after = ev.clientY - rect.top > rect.height / 2
  overIndex.value = after ? i + 1 : i
}

function onDrop() {
  emit('dropAt', overIndex.value ?? undefined)
  overIndex.value = null
}

function submitAdd() {
  if (title.value.trim()) {
    emit('addCard', title.value.trim())
    title.value = ''
  }
  adding.value = false
}
</script>
