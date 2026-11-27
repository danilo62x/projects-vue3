<template>
  <span
    v-if="label"
    class="inline-flex items-center gap-1.5 rounded-full font-medium"
    :class="size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'"
    :style="{ backgroundColor: `${label.color}1f`, color: label.color }"
  >
    <span class="h-1.5 w-1.5 rounded-full" :style="{ backgroundColor: label.color }" />
    {{ t(`labels.${label.nameKey}`) }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { getLabel } from '@/data/board'

const props = withDefaults(
  defineProps<{
    id: string
    size?: 'sm' | 'md'
  }>(),
  { size: 'md' }
)

const { t } = useI18n()
const label = computed(() => getLabel(props.id))
</script>
