import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    // Public site (navbar + footer)
    {
      path: '/',
      name: 'landing',
      component: () => import('@/views/public/LandingView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/contato',
      name: 'contact',
      component: () => import('@/views/public/ContactView.vue'),
      meta: { layout: 'public' },
    },

    // Auth (blank layout)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/public/LoginView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/public/RegisterView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/esqueci-senha',
      name: 'forgot-password',
      component: () => import('@/views/public/ForgotPasswordView.vue'),
      meta: { layout: 'blank' },
    },

    // App (guarded, sidebar layout)
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/projetos',
      name: 'projects',
      component: () => import('@/views/app/ProjectsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/quadro/:id',
      name: 'board',
      component: () => import('@/views/app/BoardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/tarefa/:id',
      name: 'task-detail',
      component: () => import('@/views/app/TaskDetailView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/minhas-tarefas',
      name: 'my-tasks',
      component: () => import('@/views/app/MyTasksView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/calendario',
      name: 'calendar',
      component: () => import('@/views/app/CalendarView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/timeline',
      name: 'timeline',
      component: () => import('@/views/app/TimelineView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/equipe',
      name: 'team',
      component: () => import('@/views/app/TeamView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'settings',
      component: () => import('@/views/app/SettingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundView.vue'),
      meta: { layout: 'blank' },
    },
  ],
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
