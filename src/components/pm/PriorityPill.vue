<template>
  <span
    v-if="iconOnly"
    :title="t(`priorities.${p.nameKey}`)"
    class="inline-flex"
    :style="{ color: p.color }"
  >
    <IconBase :name="ICON[priority]" :size="size === 'sm' ? 14 : 16" :stroke-width="2.4" />
  </span>
  <span
    v-else
    class="inline-flex items-center gap-1 rounded-full font-medium"
    :class="size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'"
    :style="{ backgroundColor: `${p.color}1f`, color: p.color }"
  >
    <IconBase :name="ICON[priority]" :size="size === 'sm' ? 11 : 13" :stroke-width="2.4" />
    {{ t(`priorities.${p.nameKey}`) }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { getPriority } from '@/data/board'
import type { Priority } from '@/data/types'
import IconBase from '@/components/ui/IconBase.vue'

const props = withDefaults(
  defineProps<{
    priority: Priority
    size?: 'sm' | 'md'
    iconOnly?: boolean
  }>(),
  { size: 'md', iconOnly: false }
)

const ICON: Record<Priority, string> = {
  low: 'arrow-down',
  medium: 'minus',
  high: 'arrow-up',
  urgent: 'flag',
}

const { t } = useI18n()
const p = computed(() => getPriority(props.priority))
</script>
