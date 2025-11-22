import { createRouter, createWebHistory } from 'vue-router'
import ContractSummary from '@/pages/ContractSummary.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'contract-summary', component: ContractSummary }
  ],
})

export default router
