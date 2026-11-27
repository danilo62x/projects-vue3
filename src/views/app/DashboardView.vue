<template>
  <PageHeader :title="t('dashboard.title')" :subtitle="t('dashboard.welcome', { name: user?.name ?? '' })" />

  <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
    <StatsCard :title="t('dashboard.kpis.openTasks')" :value="m.openTasks" icon="check-circle" accent="brand" trend="up" trend-value="8%" />
    <StatsCard :title="t('dashboard.kpis.completed')" :value="m.completedThisWeek" icon="check" accent="success" trend="up" trend-value="14%" />
    <StatsCard :title="t('dashboard.kpis.overdue')" :value="m.overdue" icon="clock" accent="error" />
    <StatsCard :title="t('dashboard.kpis.projects')" :value="m.activeProjects" icon="folder" accent="info" />
  </div>

  <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
    <div class="surface-card rounded-2xl border p-5">
      <h3 class="text-base font-semibold text-heading">{{ t('dashboard.statusTitle') }}</h3>
      <div class="mt-4">
        <ApexChart type="donut" :height="300" :series="byList.map((b) => b.count)" :options="statusOptions" />
      </div>
    </div>

    <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
      <h3 class="text-base font-semibold text-heading">{{ t('dashboard.weekTitle') }}</h3>
      <div class="mt-4">
        <ApexChart
          type="bar"
          :height="300"
          :series="[
            { name: t('dashboard.weekLegend.created'), data: WEEK_ACTIVITY.created },
            { name: t('dashboard.weekLegend.completed'), data: WEEK_ACTIVITY.completed },
          ]"
          :options="weekOptions"
        />
      </div>
    </div>
  </div>

  <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
    <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
      <h3 class="text-base font-semibold text-heading">{{ t('dashboard.burndownTitle') }}</h3>
      <div class="mt-4">
        <ApexChart
          type="line"
          :height="280"
          :series="[
            { name: t('dashboard.burndownLegend.ideal'), data: BURNDOWN.ideal },
            { name: t('dashboard.burndownLegend.actual'), data: BURNDOWN.actual },
          ]"
          :options="burndownOptions"
        />
      </div>
    </div>

    <div class="surface-card rounded-2xl border p-5">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.myToday') }}</h3>
        <RouterLink to="/app/minhas-tarefas" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</RouterLink>
      </div>
      <p v-if="myToday.length === 0" class="mt-6 text-center text-sm text-muted">{{ t('dashboard.noTasks') }}</p>
      <ul v-else class="mt-4 divide-y divide-themed">
        <li v-for="c in myToday" :key="c.id">
          <RouterLink :to="`/app/tarefa/${c.id}`" class="flex items-center gap-3 py-3">
            <span
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
              :style="{ backgroundColor: `${getList(c.list).color}1f`, color: getList(c.list).color }"
            >
              <IconBase name="check-circle" :size="15" />
            </span>
            <p class="flex-1 truncate text-sm text-body">{{ c.title }}</p>
            <PriorityPill :priority="c.priority" size="sm" icon-only />
            <span v-if="c.dueDate" class="text-xs" :class="isOverdue(c.dueDate) ? 'text-error-500' : 'text-muted'">
              {{ formatDate(c.dueDate, locale) }}
            </span>
          </RouterLink>
        </li>
      </ul>
    </div>
  </div>

  <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
    <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-heading">{{ t('dashboard.featuredProjects') }}</h3>
        <RouterLink to="/app/projetos" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</RouterLink>
      </div>
      <div class="mt-4 space-y-4">
        <RouterLink
          v-for="p in featured"
          :key="p.id"
          :to="`/app/quadro/${p.id}`"
          class="block rounded-xl border border-themed p-4 transition hover:shadow-theme-md"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <span class="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-white" :style="{ backgroundColor: p.color }">{{ p.key }}</span>
              <span class="text-sm font-semibold text-heading">{{ p.name }}</span>
            </div>
            <span class="text-xs font-medium text-muted">{{ projectProgress(pm.cards, p) }}%</span>
          </div>
          <div class="mt-3"><ProgressBar :value="projectProgress(pm.cards, p)" size="sm" :color="p.color" /></div>
        </RouterLink>
      </div>
    </div>

    <div class="surface-card rounded-2xl border p-5">
      <h3 class="text-base font-semibold text-heading">{{ t('dashboard.recentActivity') }}</h3>
      <ul class="mt-4 space-y-4">
        <li v-for="a in recentActivity" :key="a.id" class="flex gap-3">
          <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase :name="ACTIVITY_ICON[a.kind] ?? 'activity'" :size="13" />
          </span>
          <div class="flex-1">
            <p class="text-sm text-body">{{ activityText(a) }}</p>
            <p class="text-xs text-muted">{{ fromNow(a.createdAt, locale) }}</p>
          </div>
          <Avatar :src="member(a.memberId)?.avatar" :name="member(a.memberId)?.name" size="xs" />
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { usePmStore } from '@/stores/pm'
import { WEEK_ACTIVITY, BURNDOWN } from '@/data/mock'
import { computeMetrics, tasksByList, isToday, isOverdue, projectProgress } from '@/data/query'
import { fromNow, formatDate } from '@/lib/format'
import { getList } from '@/data/board'
import type { ActivityEntry, ListId } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import StatsCard from '@/components/ui/StatsCard.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import Avatar from '@/components/ui/Avatar.vue'
import IconBase from '@/components/ui/IconBase.vue'
import ProgressBar from '@/components/pm/ProgressBar.vue'
import PriorityPill from '@/components/pm/PriorityPill.vue'

const ACTIVITY_ICON: Record<string, string> = {
  created: 'plus',
  moved: 'arrow-right',
  commented: 'message-square',
  completed: 'check-circle',
  assigned: 'user',
  due: 'clock',
}

const { t, locale } = useI18n()
usePageTitle(computed(() => t('dashboard.title')))
const auth = useAuthStore()
const pm = usePmStore()

const user = computed(() => auth.user)

const m = computed(() => computeMetrics(pm.cards, pm.projects))
const byList = computed(() => tasksByList(pm.cards))
const myToday = computed(() =>
  pm.cards
    .filter((c) => c.assigneeIds.includes(pm.currentMemberId) && c.list !== 'done' && (isToday(c.dueDate) || isOverdue(c.dueDate)))
    .slice(0, 5)
)
const recentActivity = computed(() => pm.activity.slice(0, 6))
const featured = computed(() => pm.projects.filter((p) => p.status === 'active' || p.status === 'planning').slice(0, 3))

const statusOptions = computed<ApexOptions>(() => ({
  labels: byList.value.map((b) => t(`lists.${b.list.nameKey}`)),
  colors: byList.value.map((b) => b.list.color),
  legend: { position: 'bottom' },
  plotOptions: { pie: { donut: { size: '68%' } } },
  dataLabels: { enabled: false },
  stroke: { width: 0 },
}))

const weekOptions: ApexOptions = {
  chart: { type: 'bar', stacked: false },
  plotOptions: { bar: { columnWidth: '45%', borderRadius: 3 } },
  xaxis: { categories: WEEK_ACTIVITY.categories },
  legend: { show: true, position: 'top' },
  colors: ['#465fff', '#12b76a'],
}

const burndownOptions: ApexOptions = {
  chart: { type: 'line' },
  xaxis: { categories: BURNDOWN.categories },
  stroke: { curve: 'smooth', width: [2, 3], dashArray: [5, 0] },
  legend: { show: true, position: 'top' },
  colors: ['#98a2b3', '#465fff'],
}

function member(id: number) {
  return pm.members.find((mm) => mm.id === id)
}

function activityText(a: ActivityEntry) {
  const name = member(a.memberId)?.name
  if (a.kind === 'moved' || a.kind === 'completed') {
    return t(`activity.${a.kind}`, {
      name,
      card: a.cardTitle,
      list: a.meta ? t(`lists.${getList(a.meta as ListId).nameKey}`) : '',
    })
  }
  return t(`activity.${a.kind}`, { name, card: a.cardTitle })
}
</script>
