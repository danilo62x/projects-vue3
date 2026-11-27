<template>
  <PageHeader :title="t('timeline.title')" :subtitle="t('timeline.subtitle')" />

  <div class="surface-card overflow-x-auto rounded-2xl border p-5">
    <div class="min-w-[760px]">
      <!-- Month header -->
      <div class="flex border-b border-themed pb-2 pl-48">
        <div v-for="(m, i) in axis.months" :key="i" class="flex-1 text-center text-xs font-medium capitalize text-muted">
          {{ monthFmt.format(m) }}
        </div>
      </div>

      <!-- Project rows -->
      <div class="mt-3 space-y-3">
        <div v-for="p in pm.projects" :key="p.id" class="flex items-center">
          <div class="w-48 shrink-0 pr-3">
            <RouterLink :to="`/app/quadro/${p.id}`" class="flex items-center gap-2">
              <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white" :style="{ backgroundColor: p.color }">{{ p.key }}</span>
              <span class="truncate text-sm font-medium text-heading">{{ p.name }}</span>
            </RouterLink>
          </div>
          <div class="relative h-9 flex-1">
            <!-- grid lines -->
            <div class="absolute inset-0 flex">
              <div v-for="(_, i) in axis.months" :key="i" class="flex-1 border-l border-themed/60 first:border-l-0" />
            </div>
            <!-- bar -->
            <div
              class="absolute top-1.5 flex h-6 items-center overflow-hidden rounded-md"
              :style="{
                left: `${pct(new Date(p.createdAt).getTime())}%`,
                width: `${Math.max(2, pct(new Date(p.dueDate).getTime()) - pct(new Date(p.createdAt).getTime()))}%`,
                backgroundColor: `${p.color}33`,
              }"
              :title="`${formatDate(p.createdAt, locale)} → ${formatDate(p.dueDate, locale)}`"
            >
              <div class="h-full rounded-md" :style="{ width: `${projectProgress(pm.cards, p)}%`, backgroundColor: p.color }" />
              <span class="absolute left-2 text-[11px] font-medium text-heading">{{ projectProgress(pm.cards, p) }}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePmStore } from '@/stores/pm'
import { projectProgress } from '@/data/query'
import { formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'

const { t, locale } = useI18n()
usePageTitle(computed(() => t('timeline.title')))
const pm = usePmStore()

const lang = computed(() => (locale.value === 'pt-BR' ? 'pt-BR' : locale.value === 'es' ? 'es-ES' : 'en-US'))
const monthFmt = computed(() => new Intl.DateTimeFormat(lang.value, { month: 'short' }))

// Build a month axis spanning all project start→due ranges.
const axis = computed(() => {
  const starts = pm.projects.map((p) => new Date(p.createdAt).getTime())
  const ends = pm.projects.map((p) => new Date(p.dueDate).getTime())
  const minT = Math.min(...starts)
  const maxT = Math.max(...ends)
  const minD = new Date(minT)
  const start = new Date(minD.getFullYear(), minD.getMonth(), 1)
  const maxD = new Date(maxT)
  const end = new Date(maxD.getFullYear(), maxD.getMonth() + 1, 1)
  const months: Date[] = []
  const cur = new Date(start)
  while (cur < end) {
    months.push(new Date(cur))
    cur.setMonth(cur.getMonth() + 1)
  }
  return { months, min: start.getTime(), span: end.getTime() - start.getTime() }
})

function pct(t0: number) {
  return ((t0 - axis.value.min) / axis.value.span) * 100
}
</script>
