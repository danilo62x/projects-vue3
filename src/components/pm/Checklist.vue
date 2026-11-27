<template>
  <div>
    <div class="mb-2 flex items-center justify-between">
      <span class="text-xs font-medium text-muted">
        {{ done }}/{{ items.length }} {{ t('task.checklistDone') }}
      </span>
      <span class="text-xs font-semibold text-heading">{{ pct }}%</span>
    </div>
    <ProgressBar :value="pct" size="sm" color="#12b76a" />

    <ul class="mt-3 space-y-1.5">
      <li
        v-for="item in items"
        :key="item.id"
        class="group flex items-center gap-2.5 rounded-lg px-1 py-1 hover:bg-gray-50 dark:hover:bg-white/5"
      >
        <button
          type="button"
          class="flex h-4 w-4 shrink-0 items-center justify-center rounded border transition"
          :class="item.done ? 'border-success-500 bg-success-500 text-white' : 'border-themed'"
          :aria-pressed="item.done"
          @click="pm.toggleChecklistItem(cardId, item.id)"
        >
          <IconBase v-if="item.done" name="check" :size="11" :stroke-width="3" />
        </button>
        <span class="flex-1 text-sm" :class="item.done ? 'text-muted line-through' : 'text-body'">{{ item.text }}</span>
        <button
          type="button"
          class="text-gray-400 opacity-0 transition hover:text-error-500 group-hover:opacity-100"
          :aria-label="t('common.delete')"
          @click="pm.removeChecklistItem(cardId, item.id)"
        >
          <IconBase name="x" :size="14" />
        </button>
      </li>
    </ul>

    <form class="mt-3 flex gap-2" @submit.prevent="submit">
      <input
        v-model="text"
        :placeholder="t('task.checklistPlaceholder')"
        class="focus-ring h-9 flex-1 rounded-lg border border-themed bg-transparent px-3 text-sm text-body placeholder:text-muted"
      />
      <button
        type="submit"
        class="rounded-lg border border-themed px-3 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
      >
        {{ t('common.add') }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ChecklistItem } from '@/data/types'
import { usePmStore } from '@/stores/pm'
import ProgressBar from './ProgressBar.vue'
import IconBase from '@/components/ui/IconBase.vue'

const props = defineProps<{
  cardId: number
  items: ChecklistItem[]
}>()

const { t } = useI18n()
const pm = usePmStore()
const text = ref('')

const done = computed(() => props.items.filter((i) => i.done).length)
const pct = computed(() => (props.items.length === 0 ? 0 : Math.round((done.value / props.items.length) * 100)))

function submit() {
  if (!text.value.trim()) return
  pm.addChecklistItem(props.cardId, text.value.trim())
  text.value = ''
}
</script>
