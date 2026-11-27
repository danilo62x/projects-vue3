<template>
  <div class="flex items-center gap-2">
    <div class="w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800" :class="h">
      <div class="rounded-full transition-all" :class="h" :style="{ width: `${pct}%`, backgroundColor: color }" />
    </div>
    <span v-if="showLabel" class="shrink-0 text-xs font-medium text-muted">{{ pct }}%</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    value: number
    color?: string
    showLabel?: boolean
    size?: 'sm' | 'md'
  }>(),
  { color: '#465fff', showLabel: false, size: 'md' }
)

const pct = computed(() => Math.max(0, Math.min(100, props.value)))
const h = computed(() => (props.size === 'sm' ? 'h-1.5' : 'h-2'))
</script>
