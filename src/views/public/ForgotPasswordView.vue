<template>
  <AuthShell :title="t('auth.forgotTitle')" :subtitle="t('auth.forgotSubtitle')">
    <div v-if="sent" class="flex flex-col items-center text-center">
      <span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-success-50 text-success-600 dark:bg-success-500/15">
        <IconBase name="check-circle" :size="28" />
      </span>
      <p class="mt-4 text-sm text-body">{{ t('auth.forgotSuccess') }}</p>
    </div>
    <form v-else class="space-y-5" @submit.prevent="handleSubmit">
      <div>
        <label class="mb-2 block text-sm font-medium text-heading" for="email">{{ t('auth.email') }}</label>
        <div class="relative">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><IconBase name="mail" :size="18" /></span>
          <input
            id="email"
            v-model="email"
            type="email"
            required
            placeholder="seu@email.com"
            class="h-11 w-full rounded-lg border border-themed bg-gray-50 pl-10 pr-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
          />
        </div>
      </div>
      <button
        type="submit"
        :disabled="loading"
        class="flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600 focus-ring disabled:cursor-not-allowed disabled:opacity-60"
      >
        {{ loading ? t('auth.sending') : t('auth.forgotCta') }}
      </button>
    </form>

    <template #footer>
      <RouterLink to="/login" class="font-medium text-brand-500 hover:text-brand-600">← {{ t('auth.backToLogin') }}</RouterLink>
    </template>
  </AuthShell>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase.vue'
import AuthShell from './AuthShell.vue'

const { t } = useI18n()
usePageTitle(computed(() => t('auth.forgotTitle')))

const email = ref('')
const loading = ref(false)
const sent = ref(false)
const ui = useUiStore()

async function handleSubmit() {
  loading.value = true
  await new Promise((r) => setTimeout(r, 600))
  loading.value = false
  sent.value = true
  ui.notifySuccess(t('auth.forgotSuccess'))
}
</script>
