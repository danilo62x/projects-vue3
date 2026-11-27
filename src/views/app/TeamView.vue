<template>
  <PageHeader :title="t('team.title')" :subtitle="t('team.subtitle')">
    <template #action>
      <button
        type="button"
        class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        @click="modalOpen = true"
      >
        <IconBase name="plus" :size="16" /> {{ t('team.invite') }}
      </button>
    </template>
  </PageHeader>

  <DataTable :columns="columns" :data="pm.members" :page-size="8" />

  <ModalBase :model-value="modalOpen" :title="t('team.inviteTitle')" size="md" @update:model-value="(v) => !v && (modalOpen = false)">
    <Form :validation-schema="schema" :initial-values="initialValues" class="space-y-4" @submit="onSubmit">
      <FormField name="name" :label="t('team.fields.name')" placeholder="Maria Silva" />
      <FormField name="email" :label="t('team.fields.email')" type="email" placeholder="maria@empresa.com" />
      <div class="grid grid-cols-2 gap-4">
        <FormField name="role" as="select" :label="t('team.fields.role')">
          <option v-for="r in (['admin', 'manager', 'member', 'viewer'] as const)" :key="r" :value="r">{{ t(`roles.${r}`) }}</option>
        </FormField>
        <FormField name="project" as="select" :label="t('team.fields.project')">
          <option v-for="p in pm.projects" :key="p.id" :value="String(p.id)">{{ p.name }}</option>
        </FormField>
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button
          type="button"
          class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="modalOpen = false"
        >
          {{ t('common.cancel') }}
        </button>
        <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
          {{ t('team.sendInvite') }}
        </button>
      </div>
    </Form>
  </ModalBase>
</template>

<script setup lang="ts">
import { computed, ref, h } from 'vue'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useI18n } from 'vue-i18n'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePmStore } from '@/stores/pm'
import { useUiStore } from '@/stores/ui'
import type { Member } from '@/data/types'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import Avatar from '@/components/ui/Avatar.vue'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import FormField from '@/components/ui/FormField.vue'

const ROLE_COLOR = { admin: 'brand', manager: 'success', member: 'gray', viewer: 'warning' } as const

const { t } = useI18n()
usePageTitle(computed(() => t('team.title')))
const pm = usePmStore()
const ui = useUiStore()
const modalOpen = ref(false)

const initialValues = computed(() => ({
  name: '',
  email: '',
  role: 'member' as Member['role'],
  project: String(pm.projects[0]?.id ?? ''),
}))

const schema = computed(() =>
  toTypedSchema(
    yup.object({
      name: yup.string().required(t('team.errors.name')),
      email: yup.string().email(t('team.errors.email')).required(t('team.errors.email')),
    })
  )
)

const columns = computed<ColumnDef<Member, any>[]>(() => [
  {
    accessorKey: 'name',
    header: t('team.columns.name'),
    cell: ({ row }) =>
      h('div', { class: 'flex items-center gap-3' }, [
        h(Avatar, { src: row.original.avatar, name: row.original.name, size: 'sm' }),
        h('div', {}, [
          h('p', { class: 'font-medium text-heading' }, row.original.name),
          h('p', { class: 'text-xs text-muted' }, row.original.email),
        ]),
      ]),
  },
  {
    accessorKey: 'role',
    header: t('team.columns.role'),
    cell: ({ getValue }) =>
      h(Badge, { color: ROLE_COLOR[getValue() as Member['role']] }, () => t(`roles.${getValue()}`)),
  },
  {
    id: 'projects',
    header: t('team.columns.projects'),
    accessorFn: (m: Member) => m.projects.length,
    cell: ({ row }) =>
      h('span', { class: 'text-muted' }, t('team.projectsCount', { count: row.original.projects.length })),
  },
  {
    id: 'actions',
    header: '',
    enableSorting: false,
    cell: () =>
      h('button', { type: 'button', class: 'text-gray-400 hover:text-brand-500' }, [h(IconBase, { name: 'dots-vertical', size: 18 })]),
  },
])

function onSubmit(values: Record<string, any>) {
  pm.addMember({
    name: values.name,
    email: values.email,
    role: values.role,
    projects: values.project ? [Number(values.project)] : [],
  })
  ui.notifySuccess(t('team.invited'))
  modalOpen.value = false
}
</script>
