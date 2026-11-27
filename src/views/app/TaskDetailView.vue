<template>
  <EmptyState v-if="!card" icon="file-text" :title="t('task.notFound')">
    <template #action>
      <RouterLink to="/app/projetos" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
        {{ t('board.backToProjects') }}
      </RouterLink>
    </template>
  </EmptyState>

  <template v-else>
    <PageHeader :title="card.title" :crumbs="crumbs">
      <template v-if="project" #action>
        <RouterLink
          :to="`/app/quadro/${project.id}`"
          class="flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="columns" :size="16" /> {{ t('task.openBoard') }}
        </RouterLink>
      </template>
    </PageHeader>

    <div class="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
      <div class="surface-card space-y-6 rounded-2xl border p-6">
        <div v-if="card.labelIds.length > 0" class="flex flex-wrap gap-1.5">
          <LabelPill v-for="lid in card.labelIds" :key="lid" :id="lid" />
        </div>

        <div>
          <h4 class="mb-2 flex items-center gap-2 text-sm font-semibold text-heading">
            <IconBase name="file-text" :size="16" /> {{ t('task.description') }}
          </h4>
          <textarea
            :value="card.description"
            :rows="4"
            :placeholder="t('task.descriptionPlaceholder')"
            class="focus-ring w-full resize-none rounded-lg border border-themed bg-transparent p-3 text-sm text-body placeholder:text-muted"
            @blur="pm.updateCard(card.id, { description: ($event.target as HTMLTextAreaElement).value })"
          />
        </div>

        <div>
          <h4 class="mb-2 flex items-center gap-2 text-sm font-semibold text-heading">
            <IconBase name="list-checks" :size="16" /> {{ t('task.checklist') }}
          </h4>
          <Checklist :card-id="card.id" :items="card.checklist" />
        </div>

        <div v-if="card.attachments.length > 0">
          <h4 class="mb-2 flex items-center gap-2 text-sm font-semibold text-heading">
            <IconBase name="paperclip" :size="16" /> {{ t('task.attachments') }}
          </h4>
          <ul class="space-y-2">
            <li v-for="a in card.attachments" :key="a.id" class="flex items-center gap-3 rounded-lg border border-themed p-2.5">
              <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase :name="ATTACH_ICON[a.kind] ?? 'file-text'" :size="16" />
              </span>
              <div class="flex-1">
                <p class="text-sm font-medium text-heading">{{ a.name }}</p>
                <p class="text-xs text-muted">{{ a.size }}</p>
              </div>
              <IconBase name="download" :size="16" class="text-muted" />
            </li>
          </ul>
        </div>

        <div>
          <h4 class="mb-3 flex items-center gap-2 text-sm font-semibold text-heading">
            <IconBase name="message-square" :size="16" /> {{ t('task.comments') }}
          </h4>
          <CommentList :card-id="card.id" :comments="card.comments" />
        </div>
      </div>

      <div class="surface-card h-fit space-y-5 rounded-2xl border p-6">
        <div>
          <p class="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted">{{ t('task.status') }}</p>
          <select
            :value="card.list"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            @change="pm.moveCard(card.id, ($event.target as HTMLSelectElement).value as Card['list'])"
          >
            <option v-for="l in LISTS" :key="l.id" :value="l.id">{{ t(`lists.${l.nameKey}`) }}</option>
          </select>
        </div>
        <div>
          <p class="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted">{{ t('task.priority') }}</p>
          <select
            :value="card.priority"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            @change="pm.updateCard(card.id, { priority: ($event.target as HTMLSelectElement).value as Card['priority'] })"
          >
            <option v-for="p in PRIORITIES" :key="p.id" :value="p.id">{{ t(`priorities.${p.nameKey}`) }}</option>
          </select>
        </div>
        <div>
          <p class="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted">{{ t('task.dueDate') }}</p>
          <input
            type="date"
            :value="card.dueDate ?? ''"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            @change="pm.updateCard(card.id, { dueDate: ($event.target as HTMLInputElement).value || null })"
          />
          <p v-if="card.dueDate" class="mt-1 text-xs text-muted">{{ formatDate(card.dueDate, locale) }}</p>
        </div>
        <div>
          <p class="mb-2 text-xs font-medium uppercase tracking-wide text-muted">{{ t('task.assignees') }}</p>
          <div class="mb-2 flex flex-wrap gap-1.5">
            <span
              v-for="m in assignees"
              :key="m.id"
              class="inline-flex items-center gap-1.5 rounded-full bg-gray-100 py-0.5 pl-0.5 pr-2 dark:bg-gray-800"
            >
              <Avatar :src="m.avatar" :name="m.name" size="xs" />
              <span class="text-xs text-body">{{ m.name.split(' ')[0] }}</span>
            </span>
          </div>
          <select
            value=""
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            @change="onToggleAssignee($event)"
          >
            <option value="">{{ t('task.toggleAssignee') }}</option>
            <option v-for="m in pm.members" :key="m.id" :value="m.id">
              {{ card.assigneeIds.includes(m.id) ? '✓ ' : '' }}{{ m.name }}
            </option>
          </select>
        </div>
        <div>
          <p class="mb-2 text-xs font-medium uppercase tracking-wide text-muted">{{ t('task.labels') }}</p>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="l in LABELS"
              :key="l.id"
              type="button"
              class="rounded-full px-2.5 py-1 text-xs font-medium transition"
              :class="card.labelIds.includes(l.id) ? '' : 'opacity-50 hover:opacity-100'"
              :style="{ backgroundColor: `${l.color}1f`, color: l.color }"
              @click="toggleLabel(l.id)"
            >
              {{ t(`labels.${l.nameKey}`) }}
            </button>
          </div>
        </div>
        <div class="border-t border-themed pt-4 text-xs text-muted">
          {{ t('task.inList', { list: t(`lists.${getList(card.list).nameKey}`) }) }}
        </div>
        <button
          type="button"
          class="flex w-full items-center justify-center gap-2 rounded-lg border border-error-200 py-2 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:border-error-500/30 dark:hover:bg-error-500/10"
          @click="onDelete"
        >
          <IconBase name="trash" :size="15" /> {{ t('task.delete') }}
        </button>
      </div>
    </div>
  </template>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePmStore } from '@/stores/pm'
import { LABELS, LISTS, PRIORITIES, getList } from '@/data/board'
import { membersByIds } from '@/data/query'
import { formatDate } from '@/lib/format'
import type { Card } from '@/data/types'
import type { Crumb } from '@/components/ui/Breadcrumb.vue'
import PageHeader from '@/components/app/PageHeader.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Avatar from '@/components/ui/Avatar.vue'
import IconBase from '@/components/ui/IconBase.vue'
import LabelPill from '@/components/pm/LabelPill.vue'
import Checklist from '@/components/pm/Checklist.vue'
import CommentList from '@/components/pm/CommentList.vue'

const ATTACH_ICON: Record<string, string> = { image: 'image', pdf: 'file-text', doc: 'file-text', sheet: 'file-text', link: 'link' }

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const pm = usePmStore()

const card = computed(() => pm.cards.find((c) => c.id === Number(route.params.id)) ?? null)
usePageTitle(computed(() => (card.value ? card.value.title : t('task.title'))))

const project = computed(() => (card.value ? pm.projects.find((p) => p.boardId === card.value!.boardId) : undefined))
const assignees = computed(() => (card.value ? membersByIds(pm.members, card.value.assigneeIds) : []))

const crumbs = computed<Crumb[]>(() => [
  { label: t('appNav.projects'), href: '/app/projetos', icon: 'folder' },
  ...(project.value ? [{ label: project.value.name, href: `/app/quadro/${project.value.id}` }] : []),
  { label: card.value?.title ?? '' },
])

function toggleLabel(labelId: string) {
  if (!card.value) return
  const has = card.value.labelIds.includes(labelId)
  pm.updateCard(card.value.id, {
    labelIds: has ? card.value.labelIds.filter((l) => l !== labelId) : [...card.value.labelIds, labelId],
  })
}

function toggleAssignee(memberId: number) {
  if (!card.value) return
  const has = card.value.assigneeIds.includes(memberId)
  pm.updateCard(card.value.id, {
    assigneeIds: has ? card.value.assigneeIds.filter((a) => a !== memberId) : [...card.value.assigneeIds, memberId],
  })
}

function onToggleAssignee(ev: Event) {
  const val = (ev.target as HTMLSelectElement).value
  if (val) toggleAssignee(Number(val))
  ;(ev.target as HTMLSelectElement).value = ''
}

function onDelete() {
  if (!card.value) return
  const projId = project.value?.id
  pm.removeCard(card.value.id)
  router.push(projId ? `/app/quadro/${projId}` : '/app/projetos')
}
</script>
