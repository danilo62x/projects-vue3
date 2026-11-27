<template>
  <PageHeader :title="t('calendar.title')" :subtitle="t('calendar.subtitle')">
    <template #action>
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="cursor = new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1)"
        >
          <IconBase name="chevron-right" :size="16" class="rotate-180" />
        </button>
        <span class="min-w-[150px] text-center text-sm font-semibold capitalize text-heading">{{ monthLabel }}</span>
        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1)"
        >
          <IconBase name="chevron-right" :size="16" />
        </button>
        <button
          type="button"
          class="ml-1 rounded-lg border border-themed px-3 py-1.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="cursor = new Date(today.getFullYear(), today.getMonth(), 1)"
        >
          {{ t('calendar.today') }}
        </button>
      </div>
    </template>
  </PageHeader>

  <div class="surface-card overflow-hidden rounded-2xl border">
    <div class="grid grid-cols-7 border-b border-themed">
      <div v-for="d in weekdays" :key="d" class="px-2 py-2.5 text-center text-xs font-semibold uppercase text-muted">{{ d }}</div>
    </div>
    <div class="grid grid-cols-7">
      <div
        v-for="(date, i) in grid"
        :key="i"
        class="min-h-[104px] border-b border-r border-themed p-1.5 last:border-r-0 [&:nth-child(7n)]:border-r-0"
        :class="date.getMonth() === cursor.getMonth() ? '' : 'bg-gray-50/50 dark:bg-white/[0.02]'"
      >
        <div class="mb-1 flex justify-end">
          <span
            class="flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium"
            :class="sameDay(date, today) ? 'bg-brand-500 text-white' : date.getMonth() === cursor.getMonth() ? 'text-heading' : 'text-gray-400'"
          >
            {{ date.getDate() }}
          </span>
        </div>
        <div class="space-y-1">
          <RouterLink
            v-for="c in cardsOn(date).slice(0, 3)"
            :key="c.id"
            :to="`/app/tarefa/${c.id}`"
            class="block truncate rounded px-1.5 py-0.5 text-[11px] font-medium text-white"
            :style="{ backgroundColor: getList(c.list).color }"
            :title="c.title"
          >
            {{ c.title }}
          </RouterLink>
          <p v-if="cardsOn(date).length > 3" class="px-1 text-[11px] text-muted">+{{ cardsOn(date).length - 3 }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePmStore } from '@/stores/pm'
import { getList } from '@/data/board'
import { sameDay } from '@/data/query'
import type { Card } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('calendar.title')))
const pm = usePmStore()

const cursor = ref(((): Date => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), 1)
})())

const today = new Date()

const lang = computed(() => (locale.value === 'pt-BR' ? 'pt-BR' : locale.value === 'es' ? 'es-ES' : 'en-US'))

const weekdays = computed(() => {
  const fmt = new Intl.DateTimeFormat(lang.value, { weekday: 'short' })
  // Week starts on Sunday for a simple grid.
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2023, 0, 1 + i)))
})

const dated = computed(() => pm.cards.filter((c) => c.dueDate))

const grid = computed(() => {
  const year = cursor.value.getFullYear()
  const month = cursor.value.getMonth()
  const first = new Date(year, month, 1)
  const startOffset = first.getDay()
  const start = new Date(year, month, 1 - startOffset)
  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(start)
    date.setDate(start.getDate() + i)
    return date
  })
})

const monthLabel = computed(() => new Intl.DateTimeFormat(lang.value, { month: 'long', year: 'numeric' }).format(cursor.value))

function cardsOn(date: Date): Card[] {
  return dated.value.filter((c) => sameDay(new Date(c.dueDate as string), date))
}
</script>
