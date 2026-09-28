import { createRouter, createWebHistory } from 'vue-router'

import { TOOL_REGISTRY } from '@/registry/tools'
import HomeView from '@/views/HomeView.vue'

/** 路由由 registry 派生（P-T2：禁止第二份清单） */
const toolRoutes = TOOL_REGISTRY.map((tool) => ({
  path: `/tools/${tool.slug}`,
  name: `tool-${tool.id}`,
  component: () => import(`@/views/tools/${tool.id}/ToolView.vue`),
  meta: { toolId: tool.id },
}))

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    ...toolRoutes,
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],
})

export default router
