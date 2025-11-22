import { createRouter, createWebHistory } from 'vue-router'
import WelcomePage from '@/components/WelcomePage.vue'
import Dashboard from '@/views/Dashboard.vue'
import LandInvestment from '@/views/LandInvestment.vue'
import BusinessProject from '@/views/BusinessProject.vue'
import ContractAnalysis from '@/views/ContractAnalysis.vue'
import ContractExpense from '@/views/ContractExpense.vue'
import ContractIncome from '@/views/ContractIncome.vue'

const routes = [
  {
    path: '/',
    name: 'Welcome',
    component: WelcomePage,
    meta: { title: '欢迎使用' }
  },
  {
    path: '/land-investment',
    name: 'LandInvestment',
    component: LandInvestment,
    meta: { title: '土地项目统计' }
  },
  {
    path: '/business-project',
    name: 'BusinessProject',
    component: BusinessProject,
    meta: { title: '经营项目统计' }
  },
  {
    path: '/contract-analysis',
    name: 'ContractAnalysis',
    component: ContractAnalysis,
    meta: { title: '合同金额汇总' }
  },
  {
    path: '/contract-expense',
    name: 'ContractExpense',
    component: ContractExpense,
    meta: { title: '支出合同分析' }
  },
  {
    path: '/contract-income',
    name: 'ContractIncome',
    component: ContractIncome,
    meta: { title: '收入合同分析' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = `${to.meta.title || '数据可视化'} - 智能ECharts系统`
  next()
})

export default router
