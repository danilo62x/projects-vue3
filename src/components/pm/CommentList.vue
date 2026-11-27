<template>
  <div>
    <ul class="space-y-4">
      <li v-if="comments.length === 0" class="text-sm text-muted">{{ t('task.noComments') }}</li>
      <li v-for="cm in comments" :key="cm.id" class="flex gap-3">
        <Avatar :src="author(cm.authorId)?.avatar" :name="author(cm.authorId)?.name" size="sm" />
        <div class="flex-1">
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium text-heading">{{ author(cm.authorId)?.name ?? '—' }}</span>
            <span class="text-xs text-muted">{{ fromNow(cm.createdAt, locale) }}</span>
          </div>
          <p class="mt-0.5 text-sm text-body">{{ cm.body }}</p>
        </div>
      </li>
    </ul>

    <form class="mt-4 flex gap-3" @submit.prevent="submit">
      <Avatar :src="me?.avatar" :name="me?.name" size="sm" />
      <div class="relative flex-1">
        <input
          v-model="body"
          :placeholder="t('task.commentPlaceholder')"
          class="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent pl-3 pr-10 text-sm text-body placeholder:text-muted"
        />
        <button
          type="submit"
          class="absolute right-2 top-1/2 -translate-y-1/2 text-brand-500 hover:text-brand-600"
          :aria-label="t('task.send')"
        >
          <IconBase name="send" :size="18" />
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Comment } from '@/data/types'
import { usePmStore } from '@/stores/pm'
import { membersByIds } from '@/data/query'
import { fromNow } from '@/lib/format'
import Avatar from '@/components/ui/Avatar.vue'
import IconBase from '@/components/ui/IconBase.vue'

const props = defineProps<{
  cardId: number
  comments: Comment[]
}>()

const { t, locale } = useI18n()
const pm = usePmStore()
const body = ref('')

const me = computed(() => membersByIds(pm.members, [pm.currentMemberId])[0])

function author(id: number) {
  return pm.members.find((m) => m.id === id)
}

function submit() {
  if (!body.value.trim()) return
  pm.addComment(props.cardId, body.value.trim())
  body.value = ''
}
</script>
