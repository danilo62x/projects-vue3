<template>
  <PageHeader :title="t('settings.title')" :subtitle="t('settings.subtitle')" />
  <div class="surface-card rounded-2xl border p-6">
    <Tabs v-model="tab" :tabs="tabItems">
      <!-- Profile -->
      <template #tab-0>
        <Form :initial-values="profileValues" class="max-w-xl space-y-4" @submit="onProfileSubmit">
          <div class="flex items-center gap-4">
            <Avatar :name="user?.name" size="lg" />
            <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
              {{ t('settings.profile.changePhoto') }}
            </button>
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField name="name" :label="t('settings.profile.name')" />
            <FormField name="email" :label="t('settings.profile.email')" type="email" />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField name="role" :label="t('settings.profile.role')" />
            <FormField name="company" :label="t('settings.profile.company')" />
          </div>
          <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
            {{ t('settings.profile.save') }}
          </button>
        </Form>
      </template>

      <!-- Account -->
      <template #tab-1>
        <Form :initial-values="{ current: '', next: '', confirm: '' }" class="max-w-xl space-y-4" @submit="onAccountSubmit">
          <FormField name="current" :label="t('settings.account.current')" type="password" />
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField name="next" :label="t('settings.account.new')" type="password" />
            <FormField name="confirm" :label="t('settings.account.confirm')" type="password" />
          </div>
          <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
            {{ t('settings.account.update') }}
          </button>
          <div class="mt-6 rounded-xl border border-error-200 p-5 dark:border-error-500/30">
            <h4 class="text-sm font-semibold text-error-600">{{ t('settings.account.dangerTitle') }}</h4>
            <p class="mt-1 text-sm text-muted">{{ t('settings.account.dangerDesc') }}</p>
            <button type="button" class="mt-3 rounded-lg border border-error-300 px-4 py-2 text-sm font-medium text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10">
              {{ t('settings.account.deleteAccount') }}
            </button>
          </div>
        </Form>
      </template>

      <!-- Notifications -->
      <template #tab-2>
        <div class="max-w-xl">
          <div
            v-for="k in (['email', 'push', 'mentions', 'dueSoon'] as const)"
            :key="k"
            class="flex items-center justify-between border-b border-themed py-4 last:border-0"
          >
            <div>
              <p class="text-sm font-medium text-heading">{{ t(`settings.notifications.${k}`) }}</p>
              <p class="text-xs text-muted">{{ t(`settings.notifications.${k}Desc`) }}</p>
            </div>
            <SwitchToggle v-model="notif[k]" />
          </div>
          <button
            type="button"
            class="mt-5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
            @click="ui.notifySuccess(t('settings.notifications.saved'))"
          >
            {{ t('common.save') }}
          </button>
        </div>
      </template>

      <!-- Labels -->
      <template #tab-3>
        <div class="max-w-xl">
          <p class="mb-4 text-sm text-muted">{{ t('settings.labels.desc') }}</p>
          <ul class="space-y-2">
            <li v-for="l in LABELS" :key="l.id" class="flex items-center gap-3 rounded-xl border border-themed p-3">
              <span class="h-4 w-4 rounded" :style="{ backgroundColor: l.color }" />
              <span class="flex-1 text-sm font-medium text-heading">{{ t(`labels.${l.nameKey}`) }}</span>
              <button type="button" class="text-gray-400 hover:text-brand-500"><IconBase name="edit" :size="15" /></button>
            </li>
          </ul>
          <button
            type="button"
            class="mt-4 flex items-center gap-2 rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="plus" :size="15" /> {{ t('settings.labels.add') }}
          </button>
        </div>
      </template>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, reactive } from 'vue'
import { Form } from 'vee-validate'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { LABELS } from '@/data/board'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs, { type TabItem } from '@/components/ui/Tabs.vue'
import Avatar from '@/components/ui/Avatar.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import IconBase from '@/components/ui/IconBase.vue'
import FormField from '@/components/ui/FormField.vue'

const { t } = useI18n()
usePageTitle(computed(() => t('settings.title')))
const auth = useAuthStore()
const ui = useUiStore()

const tab = ref(0)
const notif = reactive({ email: true, push: false, mentions: true, dueSoon: true })

const user = computed(() => auth.user)

const profileValues = computed(() => ({
  name: user.value?.name ?? '',
  email: user.value?.email ?? '',
  role: user.value?.role ?? '',
  company: user.value?.company ?? '',
}))

const tabItems = computed<TabItem[]>(() => [
  { label: t('settings.tabs.profile'), icon: 'user' },
  { label: t('settings.tabs.account'), icon: 'lock' },
  { label: t('settings.tabs.notifications'), icon: 'bell' },
  { label: t('settings.tabs.labels'), icon: 'tag' },
])

function onProfileSubmit(values: Record<string, any>) {
  auth.updateProfile(values)
  ui.notifySuccess(t('settings.profile.saved'))
}

function onAccountSubmit(_values: Record<string, any>, { resetForm }: { resetForm: () => void }) {
  ui.notifySuccess(t('settings.account.updated'))
  resetForm()
}
</script>
