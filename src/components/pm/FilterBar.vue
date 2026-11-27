<template>
  <div class="flex flex-wrap items-center gap-2">
    <span class="flex items-center gap-1.5 text-sm text-muted">
      <IconBase name="filter" :size="15" /> {{ t('board.filter') }}
    </span>
    <select
      :value="assigneeId ?? ''"
      class="focus-ring h-9 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
      @change="emit('update:assigneeId', ($event.target as HTMLSelectElement).value ? Number(($event.target as HTMLSelectElement).value) : null)"
    >
      <option value="">{{ t('board.allAssignees') }}</option>
      <option v-for="m in members" :key="m.id" :value="m.id">{{ m.name }}</option>
    </select>
    <select
      :value="labelId ?? ''"
      class="focus-ring h-9 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
      @change="emit('update:labelId', ($event.target as HTMLSelectElement).value || null)"
    >
      <option value="">{{ t('board.allLabels') }}</option>
      <option v-for="l in LABELS" :key="l.id" :value="l.id">{{ t(`labels.${l.nameKey}`) }}</option>
    </select>
    <button
      v-if="assigneeId != null || labelId != null"
      type="button"
      class="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-sm font-medium text-muted hover:text-error-500"
      @click="clear"
    >
      <IconBase name="x" :size="14" /> {{ t('board.clearFilters') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { LABELS } from '@/data/board'
import type { Member } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'

defineProps<{
  members: Member[]
  assigneeId: number | null
  labelId: string | null
}>()

const emit = defineEmits<{
  (e: 'update:assigneeId', id: number | null): void
  (e: 'update:labelId', id: string | null): void
}>()

const { t } = useI18n()

function clear() {
  emit('update:assigneeId', null)
  emit('update:labelId', null)
}
</script>
