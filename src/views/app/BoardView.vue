<template>
  <EmptyState
    v-if="!project"
    icon="folder"
    :title="t('board.notFound')"
  >
    <template #action>
      <RouterLink to="/app/projetos" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
        {{ t('board.backToProjects') }}
      </RouterLink>
    </template>
  </EmptyState>

  <div v-else class="flex h-[calc(100vh-9rem)] flex-col">
    <PageHeader
      :title="project.name"
      :crumbs="[
        { label: t('appNav.projects'), href: '/app/projetos', icon: 'folder' },
        { label: project.name },
      ]"
    >
      <template #action>
        <div class="flex items-center gap-4">
          <div class="hidden items-center gap-3 sm:flex">
            <div class="w-32"><ProgressBar :value="progress" size="sm" :color="project.color" show-label /></div>
            <AvatarGroup size="sm" :extra="projMembers.length > 4 ? projMembers.length - 4 : undefined">
              <Avatar v-for="mm in projMembers.slice(0, 4)" :key="mm.id" :src="mm.avatar" :name="mm.name" size="sm" />
            </AvatarGroup>
          </div>
        </div>
      </template>
    </PageHeader>

    <div class="mb-4">
      <FilterBar
        :members="projMembers"
        :assignee-id="assigneeId"
        :label-id="labelId"
        @update:assignee-id="assigneeId = $event"
        @update:label-id="labelId = $event"
      />
    </div>

    <KanbanBoard
      :board-id="project.boardId"
      :assignee-id="assigneeId"
      :label-id="labelId"
      @card-click="openCardId = $event"
    />

    <TaskModal :card-id="openCardId" @close="openCardId = null" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { usePmStore } from '@/stores/pm'
import { membersByIds, projectProgress } from '@/data/query'
import PageHeader from '@/components/app/PageHeader.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Avatar from '@/components/ui/Avatar.vue'
import AvatarGroup from '@/components/ui/AvatarGroup.vue'
import ProgressBar from '@/components/pm/ProgressBar.vue'
import FilterBar from '@/components/pm/FilterBar.vue'
import KanbanBoard from '@/components/pm/KanbanBoard.vue'
import TaskModal from '@/components/pm/TaskModal.vue'

const { t } = useI18n()
const route = useRoute()
const pm = usePmStore()

const projectId = computed(() => Number(route.params.id))
const project = computed(() => pm.projects.find((p) => p.id === projectId.value))

usePageTitle(computed(() => (project.value ? project.value.name : t('board.title'))))

const assigneeId = ref<number | null>(null)
const labelId = ref<string | null>(null)
const openCardId = ref<number | null>(null)

const projMembers = computed(() => (project.value ? membersByIds(pm.members, project.value.memberIds) : []))
const progress = computed(() => (project.value ? projectProgress(pm.cards, project.value) : 0))

// Reset filters when navigating between boards.
watch(projectId, () => {
  assigneeId.value = null
  labelId.value = null
  openCardId.value = null
})
</script>
