<template>
  <ModalBase
    v-if="card"
    :model-value="true"
    size="xl"
    :title="card.title"
    :subtitle="t(`lists.${getList(card.list).nameKey}`)"
    @update:model-value="emit('close')"
  >
    <div class="grid gap-6 md:grid-cols-[1.6fr_1fr]">
      <!-- Main column -->
      <div class="space-y-6">
        <div v-if="card.labelIds.length > 0" class="flex flex-wrap gap-1.5">
          <LabelPill v-for="id in card.labelIds" :key="id" :id="id" />
        </div>

        <div>
          <h4 class="mb-2 flex items-center gap-2 text-sm font-semibold text-heading">
            <IconBase name="file-text" :size="16" /> {{ t('task.description') }}
          </h4>
          <textarea
            :value="card.description"
            :rows="3"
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

      <!-- Sidebar -->
      <div class="space-y-5">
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

        <button
          type="button"
          class="flex w-full items-center justify-center gap-2 rounded-lg border border-error-200 py-2 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:border-error-500/30 dark:hover:bg-error-500/10"
          @click="onDelete"
        >
          <IconBase name="trash" :size="15" /> {{ t('task.delete') }}
        </button>
      </div>
    </div>
  </ModalBase>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Card } from '@/data/types'
import { usePmStore } from '@/stores/pm'
import { LABELS, LISTS, PRIORITIES, getList } from '@/data/board'
import { membersByIds } from '@/data/query'
import { formatDate } from '@/lib/format'
import ModalBase from '@/components/ui/ModalBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import IconBase from '@/components/ui/IconBase.vue'
import LabelPill from './LabelPill.vue'
import Checklist from './Checklist.vue'
import CommentList from './CommentList.vue'

const props = defineProps<{
  cardId: number | null
}>()

const emit = defineEmits<{ (e: 'close'): void }>()

const { t, locale } = useI18n()
const pm = usePmStore()

const ATTACH_ICON: Record<string, string> = {
  image: 'image',
  pdf: 'file-text',
  doc: 'file-text',
  sheet: 'file-text',
  link: 'link',
}

const card = computed(() => pm.cards.find((c) => c.id === props.cardId) ?? null)
const assignees = computed(() => (card.value ? membersByIds(pm.members, card.value.assigneeIds) : []))

function toggleLabel(id: string) {
  if (!card.value) return
  const has = card.value.labelIds.includes(id)
  pm.updateCard(card.value.id, {
    labelIds: has ? card.value.labelIds.filter((l) => l !== id) : [...card.value.labelIds, id],
  })
}

function toggleAssignee(id: number) {
  if (!card.value) return
  const has = card.value.assigneeIds.includes(id)
  pm.updateCard(card.value.id, {
    assigneeIds: has ? card.value.assigneeIds.filter((a) => a !== id) : [...card.value.assigneeIds, id],
  })
}

function onToggleAssignee(ev: Event) {
  const val = (ev.target as HTMLSelectElement).value
  if (val) toggleAssignee(Number(val))
  ;(ev.target as HTMLSelectElement).value = ''
}

function onDelete() {
  if (!card.value) return
  pm.removeCard(card.value.id)
  emit('close')
}
</script>
