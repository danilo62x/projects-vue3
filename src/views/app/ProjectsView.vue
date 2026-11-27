<template>
  <PageHeader :title="t('projects.title')" :subtitle="t('projects.subtitle')">
    <template #action>
      <button
        type="button"
        class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="modalOpen = true"
      >
        <IconBase name="plus" :size="16" /> {{ t('projects.new') }}
      </button>
    </template>
  </PageHeader>

  <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
    <RouterLink
      v-for="p in pm.projects"
      :key="p.id"
      :to="`/app/quadro/${p.id}`"
      class="surface-card group flex flex-col rounded-2xl border p-5 transition hover:shadow-theme-md"
    >
      <div class="flex items-start justify-between">
        <div class="flex items-center gap-3">
          <span class="flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold text-white" :style="{ backgroundColor: p.color }">
            {{ p.key }}
          </span>
          <div>
            <h3 class="text-base font-semibold text-heading group-hover:text-brand-600">{{ p.name }}</h3>
            <p class="text-xs text-muted">{{ t('projects.tasksCount', { count: projectCardCount(pm.cards, p) }) }}</p>
          </div>
        </div>
        <Badge :color="STATUS_COLOR[p.status]">{{ t(`projects.statuses.${p.status}`) }}</Badge>
      </div>

      <p class="mt-4 line-clamp-2 flex-1 text-sm text-muted">{{ p.description }}</p>

      <div class="mt-4">
        <div class="mb-1.5 flex items-center justify-between text-xs">
          <span class="font-medium text-muted">{{ t('projects.progress') }}</span>
          <span class="font-semibold text-heading">{{ projectProgress(pm.cards, p) }}%</span>
        </div>
        <ProgressBar :value="projectProgress(pm.cards, p)" size="sm" :color="p.color" />
      </div>

      <div class="mt-4 flex items-center justify-between border-t border-themed pt-4">
        <AvatarGroup size="xs" :extra="membersByIds(pm.members, p.memberIds).length > 4 ? membersByIds(pm.members, p.memberIds).length - 4 : undefined">
          <Avatar v-for="mm in membersByIds(pm.members, p.memberIds).slice(0, 4)" :key="mm.id" :src="mm.avatar" :name="mm.name" size="xs" />
        </AvatarGroup>
        <span class="flex items-center gap-1 text-xs text-muted">
          <IconBase name="calendar" :size="13" />
          {{ formatDate(p.dueDate, locale) }}
        </span>
      </div>
    </RouterLink>
  </div>

  <ModalBase :model-value="modalOpen" :title="t('projects.newTitle')" size="md" @update:model-value="(v) => !v && (modalOpen = false)">
    <Form :validation-schema="schema" :initial-values="{ name: '', key: '', description: '' }" class="space-y-4" @submit="onSubmit">
      <div class="grid grid-cols-[1fr_120px] gap-4">
        <FormField name="name" :label="t('projects.fields.name')" :placeholder="t('projects.namePlaceholder')" />
        <FormField name="key" :label="t('projects.fields.key')" placeholder="WEB" />
      </div>
      <FormField name="description" as="textarea" :rows="3" :label="t('projects.fields.description')" :placeholder="t('projects.descPlaceholder')" />
      <div class="flex justify-end gap-2 pt-2">
        <button
          type="button"
          class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="modalOpen = false"
        >
          {{ t('common.cancel') }}
        </button>
        <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
          {{ t('projects.create') }}
        </button>
      </div>
    </Form>
  </ModalBase>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePmStore } from '@/stores/pm'
import { useUiStore } from '@/stores/ui'
import { projectProgress, projectCardCount, membersByIds } from '@/data/query'
import { formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import AvatarGroup from '@/components/ui/AvatarGroup.vue'
import Badge from '@/components/ui/Badge.vue'
import ProgressBar from '@/components/pm/ProgressBar.vue'
import FormField from '@/components/ui/FormField.vue'

const STATUS_COLOR = { active: 'success', planning: 'brand', paused: 'warning', completed: 'gray' } as const
const PROJECT_COLORS = ['#465fff', '#12b76a', '#f79009', '#7592ff', '#ee46bc', '#0ba5ec', '#f04438']

const { t, locale } = useI18n()
usePageTitle(computed(() => t('projects.title')))
const router = useRouter()
const pm = usePmStore()
const ui = useUiStore()
const modalOpen = ref(false)

const schema = computed(() =>
  toTypedSchema(
    yup.object({
      name: yup.string().required(t('projects.errors.name')),
      key: yup.string().max(5, t('projects.errors.key')).required(t('projects.errors.key')),
    })
  )
)

function onSubmit(values: Record<string, any>) {
  const color = PROJECT_COLORS[Math.floor(Math.random() * PROJECT_COLORS.length)]
  const project = pm.addProject({
    name: values.name,
    key: String(values.key).toUpperCase(),
    description: values.description ?? '',
    color,
    memberIds: [1],
    dueDate: new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10),
    status: 'planning',
  })
  ui.notifySuccess(t('projects.created'))
  modalOpen.value = false
  router.push(`/app/quadro/${project.id}`)
}
</script>
