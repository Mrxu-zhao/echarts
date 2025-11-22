<template>
  <div class="land-investment-dashboard">
    <div class="dashboard-header">
      <h2 class="dashboard-title">土地项目投资统计分析</h2>
      <div class="dashboard-controls">
        <el-radio-group v-model="selectedDimension" size="small" @change="handleDimensionChange">
          <el-radio-button label="monthly">按月</el-radio-button>
          <el-radio-button label="quarterly">按季度</el-radio-button>
          <el-radio-button label="yearly">按年</el-radio-button>
        </el-radio-group>
        
        <el-select v-model="selectedProjects" multiple placeholder="选择项目" size="small" style="margin-left: 16px">
          <el-option label="全部项目" value="all" />
          <el-option v-for="project in projects" :key="project" :label="project" :value="project" />
        </el-select>
        
        <el-button-group size="small" style="margin-left: 16px">
          <el-button :icon="Refresh" @click="refreshData">刷新</el-button>
          <el-button :icon="Download" @click="exportData">导出</el-button>
        </el-button-group>
      </div>
    </div>

    <div class="dashboard-content">
      <!-- 核心指标卡片 -->
      <div class="metrics-row">
        <div class="metric-card" v-for="metric in keyMetrics" :key="metric.key">
          <div class="metric-header">
            <span class="metric-title">{{ metric.title }}</span>
            <el-tooltip :content="metric.description" placement="top">
              <el-icon class="metric-tooltip"><InfoFilled /></el-icon>
            </el-tooltip>
          </div>
          <div class="metric-value">{{ formatValue(metric.value, metric.unit) }}</div>
          <div class="metric-change" :class="{ positive: metric.change > 0, negative: metric.change < 0 }">
            <el-icon><Top v-if="metric.change > 0" /><Bottom v-else /></el-icon>
            {{ Math.abs(metric.change).toFixed(1) }}%
          </div>
        </div>
      </div>

      <!-- 图表区域 -->
      <div class="charts-container">
        <el-row :gutter="16">
          <!-- 投资趋势图 -->
          <el-col :xs="24" :sm="24" :md="16" :lg="16" :xl="16">
            <div class="chart-card">
              <div class="chart-header">
                <h3 class="chart-title">投资趋势分析</h3>
                <div class="chart-controls">
                  <el-button-group size="small">
                    <el-button :type="trendChartType === 'area' ? 'primary' : ''" @click="trendChartType = 'area'">面积图</el-button>
                    <el-button :type="trendChartType === 'line' ? 'primary' : ''" @click="trendChartType = 'line'">折线图</el-button>
                    <el-button :type="trendChartType === 'bar' ? 'primary' : ''" @click="trendChartType = 'bar'">柱状图</el-button>
                  </el-button-group>
                </div>
              </div>
              <div ref="trendChartRef" class="chart-content" style="height: 400px"></div>
            </div>
          </el-col>

          <!-- 成本结构图 -->
          <el-col :xs="24" :sm="24" :md="8" :lg="8" :xl="8">
            <div class="chart-card">
              <div class="chart-header">
                <h3 class="chart-title">成本结构分析</h3>
                <el-select v-model="selectedTimeRange" size="small" style="width: 120px">
                  <el-option label="本月" value="current" />
                  <el-option label="本季度" value="quarter" />
                  <el-option label="本年度" value="year" />
                </el-select>
              </div>
              <div ref="structureChartRef" class="chart-content" style="height: 400px"></div>
            </div>
          </el-col>
        </el-row>

        <el-row :gutter="16" style="margin-top: 16px">
          <!-- 项目对比图 -->
          <el-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12">
            <div class="chart-card">
              <div class="chart-header">
                <h3 class="chart-title">项目对比分析</h3>
                <el-radio-group v-model="comparisonType" size="small">
                  <el-radio-button label="total">总投资</el-radio-button>
                  <el-radio-button label="average">平均投资</el-radio-button>
                </el-radio-group>
              </div>
              <div ref="comparisonChartRef" class="chart-content" style="height: 350px"></div>
            </div>
          </el-col>

          <!-- 预算执行图 -->
          <el-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12">
            <div class="chart-card">
              <div class="chart-header">
                <h3 class="chart-title">预算执行分析</h3>
                <el-tag :type="budgetExecutionRate > 90 ? 'success' : budgetExecutionRate > 70 ? 'warning' : 'danger'">
                  执行率: {{ budgetExecutionRate.toFixed(1) }}%
                </el-tag>
              </div>
              <div ref="budgetChartRef" class="chart-content" style="height: 350px"></div>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 详细数据表格 -->
      <div class="table-container">
        <div class="table-header">
          <h3 class="table-title">详细数据</h3>
          <div class="table-controls">
            <el-input v-model="searchText" placeholder="搜索项目名称" size="small" style="width: 200px" />
            <el-button :icon="Search" size="small" @click="searchTable">搜索</el-button>
          </div>
        </div>
        <el-table :data="tableData" border stripe style="width: 100%">
          <el-table-column prop="projectName" label="项目名称" min-width="120" />
          <el-table-column prop="month" label="月份" width="100" />
          <el-table-column prop="landCost" label="拿地成本(万元)" width="130" align="right">
            <template #default="scope">
              {{ scope.row.landCost.toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column prop="targetCost" label="目标成本(万元)" width="130" align="right">
            <template #default="scope">
              {{ scope.row.targetCost.toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column prop="budget" label="项目预算(万元)" width="130" align="right">
            <template #default="scope">
              {{ scope.row.budget.toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column prop="payment" label="过程支付(万元)" width="130" align="right">
            <template #default="scope">
              {{ scope.row.payment.toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column prop="settlement" label="项目结算(万元)" width="130" align="right">
            <template #default="scope">
              {{ scope.row.settlement.toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column prop="other" label="其他(万元)" width="110" align="right">
            <template #default="scope">
              {{ scope.row.other.toLocaleString() }}
            </template>
          </el-table-column>
          <el-table-column prop="total" label="总计(万元)" width="120" align="right">
            <template #default="scope">
              <strong>{{ scope.row.total.toLocaleString() }}</strong>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="totalRecords"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch, computed, nextTick } from 'vue'
import * as echarts from 'echarts'
import { SmartChartFactory } from '@/services/SmartChartFactory'
import { useResponsive } from '@/composables/useResponsive'
import { 
  Refresh, 
  Download, 
  Search, 
  InfoFilled, 
  Top, 
  Bottom 
} from '@element-plus/icons-vue'

// 组件props
interface Props {
  data?: any[]
  projects?: string[]
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  projects: () => ['项目A', '项目B', '项目C', '项目D', '项目E']
})

// 响应式系统
const { adaptChartOptions } = useResponsive()

// 响应式数据
const selectedDimension = ref<'monthly' | 'quarterly' | 'yearly'>('monthly')
const selectedProjects = ref<string[]>(['all'])
const selectedTimeRange = ref('current')
const trendChartType = ref<'area' | 'line' | 'bar'>('area')
const comparisonType = ref<'total' | 'average'>('total')
const searchText = ref('')
const currentPage = ref(1)
const pageSize = ref(20)

// 图表实例
const trendChartRef = ref<HTMLElement>()
const structureChartRef = ref<HTMLElement>()
const comparisonChartRef = ref<HTMLElement>()
const budgetChartRef = ref<HTMLElement>()

let trendChart: echarts.ECharts | null = null
let structureChart: echarts.ECharts | null = null
let comparisonChart: echarts.ECharts | null = null
let budgetChart: echarts.ECharts | null = null

// 模拟数据
const mockData = ref([
  { projectName: '项目A', month: '2025-01', landCost: 1200, targetCost: 800, budget: 600, payment: 400, settlement: 300, other: 200, total: 3500 },
  { projectName: '项目A', month: '2025-02', landCost: 1400, targetCost: 900, budget: 700, payment: 450, settlement: 350, other: 250, total: 4050 },
  { projectName: '项目A', month: '2025-03', landCost: 1600, targetCost: 1000, budget: 800, payment: 500, settlement: 400, other: 300, total: 4600 },
  { projectName: '项目B', month: '2025-01', landCost: 1000, targetCost: 700, budget: 500, payment: 350, settlement: 280, other: 180, total: 3010 },
  { projectName: '项目B', month: '2025-02', landCost: 1200, targetCost: 800, budget: 600, payment: 400, settlement: 320, other: 220, total: 3540 },
  { projectName: '项目B', month: '2025-03', landCost: 1350, targetCost: 900, budget: 650, payment: 450, settlement: 360, other: 250, total: 3960 },
  { projectName: '项目C', month: '2025-01', landCost: 1500, targetCost: 1100, budget: 800, payment: 550, settlement: 420, other: 280, total: 4650 },
  { projectName: '项目C', month: '2025-02', landCost: 1700, targetCost: 1200, budget: 900, payment: 600, settlement: 480, other: 320, total: 5200 },
  { projectName: '项目C', month: '2025-03', landCost: 1900, targetCost: 1300, budget: 1000, payment: 650, settlement: 520, other: 360, total: 5730 },
  { projectName: '项目D', month: '2025-01', landCost: 800, targetCost: 600, budget: 450, payment: 300, settlement: 240, other: 160, total: 2550 },
  { projectName: '项目D', month: '2025-02', landCost: 950, targetCost: 700, budget: 520, payment: 350, settlement: 280, other: 190, total: 2990 },
  { projectName: '项目D', month: '2025-03', landCost: 1100, targetCost: 800, budget: 600, payment: 400, settlement: 320, other: 220, total: 3440 },
  { projectName: '项目E', month: '2025-01', landCost: 1300, targetCost: 950, budget: 700, payment: 480, settlement: 380, other: 250, total: 4060 },
  { projectName: '项目E', month: '2025-02', landCost: 1500, targetCost: 1100, budget: 820, payment: 550, settlement: 440, other: 290, total: 4700 },
  { projectName: '项目E', month: '2025-03', landCost: 1700, targetCost: 1250, budget: 920, payment: 620, settlement: 500, other: 330, total: 5320 }
])

// 计算属性
const keyMetrics = computed(() => {
  const filteredData = getFilteredData()
  const totalInvestment = filteredData.reduce((sum, item) => sum + item.total, 0)
  const avgInvestment = totalInvestment / filteredData.length
  const landCostRatio = filteredData.reduce((sum, item) => sum + item.landCost, 0) / totalInvestment * 100
  const budgetExecutionRate = filteredData.reduce((sum, item) => sum + (item.payment / item.budget), 0) / filteredData.length * 100

  return [
    {
      key: 'total',
      title: '总投资额',
      value: totalInvestment,
      unit: '万元',
      change: 12.5,
      description: '选定条件下的总投资金额'
    },
    {
      key: 'avg',
      title: '平均投资',
      value: avgInvestment,
      unit: '万元',
      change: 8.3,
      description: '平均每个项目的投资金额'
    },
    {
      key: 'ratio',
      title: '拿地成本占比',
      value: landCostRatio,
      unit: '%',
      change: -2.1,
      description: '拿地成本占总投资的比重'
    },
    {
      key: 'execution',
      title: '预算执行率',
      value: budgetExecutionRate,
      unit: '%',
      change: 5.2,
      description: '实际支付占预算的比例'
    }
  ]
})

const budgetExecutionRate = computed(() => {
  const filteredData = getFilteredData()
  return filteredData.reduce((sum, item) => sum + (item.payment / item.budget), 0) / filteredData.length * 100
})

const tableData = computed(() => {
  const filtered = getFilteredData()
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filtered.slice(start, end)
})

const totalRecords = computed(() => getFilteredData().length)

// 方法
const getFilteredData = () => {
  let filtered = mockData.value
  
  // 项目筛选
  if (!selectedProjects.value.includes('all')) {
    filtered = filtered.filter(item => selectedProjects.value.includes(item.projectName))
  }
  
  // 搜索筛选
  if (searchText.value) {
    filtered = filtered.filter(item => 
      item.projectName.toLowerCase().includes(searchText.value.toLowerCase())
    )
  }
  
  return filtered
}

const formatValue = (value: number, unit: string) => {
  if (unit === '万元') {
    return (value / 10000).toFixed(1) + '万'
  } else if (unit === '%') {
    return value.toFixed(1) + '%'
  }
  return value.toLocaleString()
}

const initCharts = async () => {
  await nextTick()
  
  // 投资趋势图
  if (trendChartRef.value) {
    trendChart = echarts.init(trendChartRef.value)
    updateTrendChart()
  }
  
  // 成本结构图
  if (structureChartRef.value) {
    structureChart = echarts.init(structureChartRef.value)
    updateStructureChart()
  }
  
  // 项目对比图
  if (comparisonChartRef.value) {
    comparisonChart = echarts.init(comparisonChartRef.value)
    updateComparisonChart()
  }
  
  // 预算执行图
  if (budgetChartRef.value) {
    budgetChart = echarts.init(budgetChartRef.value)
    updateBudgetChart()
  }
}

const updateTrendChart = () => {
  if (!trendChart) return
  
  const filteredData = getFilteredData()
  const aggregatedData = aggregateDataByTime(filteredData)
  
  const baseOption = {
    title: { text: '投资趋势分析', left: 'center' },
    tooltip: { 
      trigger: 'axis',
      axisPointer: { type: 'cross' },
      formatter: function(params: any) {
        let result = params[0].axisValue + '<br/>'
        params.forEach((param: any) => {
          result += `${param.seriesName}: ${param.value.toLocaleString()}万元<br/>`
        })
        return result
      }
    },
    legend: { type: 'scroll', bottom: 10 },
    grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
    xAxis: { 
      type: 'category', 
      boundaryGap: false,
      data: aggregatedData.map(item => item.timeKey)
    },
    yAxis: { 
      type: 'value', 
      name: '投资金额(万元)',
      axisLabel: {
        formatter: function(value: number) {
          return (value / 10000).toFixed(0) + '万'
        }
      }
    },
    series: [
      {
        name: '拿地成本',
        type: trendChartType.value,
        smooth: true,
        areaStyle: trendChartType.value === 'area' ? { opacity: 0.8 } : undefined,
        data: aggregatedData.map(item => item.landCost)
      },
      {
        name: '目标成本',
        type: trendChartType.value,
        smooth: true,
        areaStyle: trendChartType.value === 'area' ? { opacity: 0.8 } : undefined,
        data: aggregatedData.map(item => item.targetCost)
      },
      {
        name: '项目预算',
        type: trendChartType.value,
        smooth: true,
        areaStyle: trendChartType.value === 'area' ? { opacity: 0.8 } : undefined,
        data: aggregatedData.map(item => item.budget)
      }
    ]
  }
  
  const responsiveOption = adaptChartOptions(baseOption)
  trendChart.setOption(responsiveOption)
}

const updateStructureChart = () => {
  if (!structureChart) return
  
  const filteredData = getFilteredData()
  const totalCosts = {
    landCost: filteredData.reduce((sum, item) => sum + item.landCost, 0),
    targetCost: filteredData.reduce((sum, item) => sum + item.targetCost, 0),
    budget: filteredData.reduce((sum, item) => sum + item.budget, 0),
    payment: filteredData.reduce((sum, item) => sum + item.payment, 0),
    settlement: filteredData.reduce((sum, item) => sum + item.settlement, 0),
    other: filteredData.reduce((sum, item) => sum + item.other, 0)
  }
  
  const total = Object.values(totalCosts).reduce((sum, val) => sum + val, 0)
  
  const baseOption = {
    title: { text: '成本结构分析', left: 'center' },
    tooltip: { 
      trigger: 'item',
      formatter: function(params: any) {
        const percent = ((params.value / total) * 100).toFixed(1)
        return `${params.name}<br/>${params.value.toLocaleString()}万元 (${percent}%)`
      }
    },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      label: {
        show: true,
        formatter: function(params: any) {
          const percent = ((params.value / total) * 100).toFixed(1)
          return `${params.name}\n${percent}%`
        }
      },
      emphasis: { 
        label: { show: true, fontSize: '16', fontWeight: 'bold' },
        itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' }
      },
      data: [
        { value: totalCosts.landCost, name: '拿地成本' },
        { value: totalCosts.targetCost, name: '目标成本' },
        { value: totalCosts.budget, name: '项目预算' },
        { value: totalCosts.payment, name: '过程支付' },
        { value: totalCosts.settlement, name: '项目结算' },
        { value: totalCosts.other, name: '其他' }
      ]
    }]
  }
  
  const responsiveOption = adaptChartOptions(baseOption)
  structureChart.setOption(responsiveOption)
}

const updateComparisonChart = () => {
  if (!comparisonChart) return
  
  const filteredData = getFilteredData()
  const projectData = {}
  
  filteredData.forEach(item => {
    if (!projectData[item.projectName]) {
      projectData[item.projectName] = {
        total: 0,
        count: 0
      }
    }
    projectData[item.projectName].total += item.total
    projectData[item.projectName].count++
  })
  
  const projects = Object.keys(projectData)
  const values = projects.map(project => {
    return comparisonType.value === 'total' 
      ? projectData[project].total 
      : projectData[project].total / projectData[project].count
  })
  
  const option = {
    title: { text: '项目对比分析', left: 'center' },
    tooltip: { 
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: function(params: any) {
        const param = params[0]
        const unit = comparisonType.value === 'total' ? '万元' : '万元/月'
        return `${param.axisValue}<br/>${param.seriesName}: ${param.value.toLocaleString()}${unit}`
      }
    },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { 
      type: 'category', 
      data: projects,
      axisLabel: { rotate: 45 }
    },
    yAxis: { 
      type: 'value', 
      name: comparisonType.value === 'total' ? '总投资(万元)' : '平均投资(万元)',
      axisLabel: {
        formatter: function(value: number) {
          return (value / 10000).toFixed(0) + '万'
        }
      }
    },
    series: [{
      name: comparisonType.value === 'total' ? '总投资' : '平均投资',
      type: 'bar',
      data: values,
      itemStyle: {
        color: function(params: any) {
          const colors = ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1']
          return colors[params.dataIndex % colors.length]
        }
      }
    }]
  }
  
  comparisonChart.setOption(option)
}

const updateBudgetChart = () => {
  if (!budgetChart) return
  
  const filteredData = getFilteredData()
  const budgetData = {
    budget: filteredData.reduce((sum, item) => sum + item.budget, 0),
    payment: filteredData.reduce((sum, item) => sum + item.payment, 0),
    executionRate: budgetExecutionRate.value
  }
  
  const option = {
    title: { text: '预算执行分析', left: 'center' },
    tooltip: { 
      trigger: 'axis',
      formatter: function(params: any) {
        const budget = params.find((p: any) => p.seriesName === '预算')
        const payment = params.find((p: any) => p.seriesName === '实际支付')
        const executionRate = ((payment.value / budget.value) * 100).toFixed(1)
        return `预算: ${budget.value.toLocaleString()}万元<br/>
                实际支付: ${payment.value.toLocaleString()}万元<br/>
                执行率: ${executionRate}%`
      }
    },
    legend: { bottom: 10 },
    grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
    xAxis: { type: 'category', data: ['预算执行'] },
    yAxis: { 
      type: 'value', 
      name: '金额(万元)',
      axisLabel: {
        formatter: function(value: number) {
          return (value / 10000).toFixed(0) + '万'
        }
      }
    },
    series: [
      {
        name: '预算',
        type: 'bar',
        barWidth: '40%',
        itemStyle: { color: '#1890ff' },
        data: [budgetData.budget]
      },
      {
        name: '实际支付',
        type: 'bar',
        barWidth: '40%',
        itemStyle: { color: '#52c41a' },
        data: [budgetData.payment]
      }
    ]
  }
  
  budgetChart.setOption(option)
}

const aggregateDataByTime = (data: any[]) => {
  const aggregated = new Map()
  
  data.forEach(item => {
    const timeKey = item.month
    if (!aggregated.has(timeKey)) {
      aggregated.set(timeKey, {
        timeKey,
        landCost: 0,
        targetCost: 0,
        budget: 0,
        payment: 0,
        settlement: 0,
        other: 0,
        total: 0,
        count: 0
      })
    }
    
    const agg = aggregated.get(timeKey)
    agg.landCost += item.landCost
    agg.targetCost += item.targetCost
    agg.budget += item.budget
    agg.payment += item.payment
    agg.settlement += item.settlement
    agg.other += item.other
    agg.total += item.total
    agg.count++
  })
  
  return Array.from(aggregated.values())
}

// 事件处理
const handleDimensionChange = () => {
  updateTrendChart()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
}

const refreshData = () => {
  updateTrendChart()
  updateStructureChart()
  updateComparisonChart()
  updateBudgetChart()
}

const exportData = () => {
  const filteredData = getFilteredData()
  const csvContent = convertToCSV(filteredData)
  downloadCSV(csvContent, '土地项目投资数据.csv')
}

const searchTable = () => {
  currentPage.value = 1
}

const convertToCSV = (data: any[]) => {
  const headers = ['项目名称', '月份', '拿地成本(万元)', '目标成本(万元)', '项目预算(万元)', '过程支付(万元)', '项目结算(万元)', '其他(万元)', '总计(万元)']
  const csvContent = [
    headers.join(','),
    ...data.map(row => [
      row.projectName,
      row.month,
      row.landCost,
      row.targetCost,
      row.budget,
      row.payment,
      row.settlement,
      row.other,
      row.total
    ].join(','))
  ].join('\n')
  
  return csvContent
}

const downloadCSV = (content: string, filename: string) => {
  const blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}

// 生命周期
onMounted(() => {
  initCharts()
  
  // 响应式处理
  window.addEventListener('resize', () => {
    trendChart?.resize()
    structureChart?.resize()
    comparisonChart?.resize()
    budgetChart?.resize()
  })
})

// 监听数据变化
watch([selectedProjects, selectedTimeRange, trendChartType, comparisonType], () => {
  refreshData()
})

// 清理
onUnmounted(() => {
  trendChart?.dispose()
  structureChart?.dispose()
  comparisonChart?.dispose()
  budgetChart?.dispose()
})
</script>

<style scoped lang="scss">
.land-investment-dashboard {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.dashboard-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.dashboard-controls {
  display: flex;
  align-items: center;
  gap: 16px;
}

.metrics-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.metric-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  }
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.metric-title {
  font-size: 14px;
  color: #909399;
  font-weight: 500;
}

.metric-tooltip {
  color: #c0c4cc;
  cursor: help;
}

.metric-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
}

.metric-change {
  display: flex;
  align-items: center;
  font-size: 12px;
  
  &.positive {
    color: #67c23a;
  }
  
  &.negative {
    color: #f56c6c;
  }
}

.charts-container {
  margin-bottom: 24px;
}

.chart-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #ebeef5;
}

.chart-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.chart-controls {
  display: flex;
  align-items: center;
}

.chart-content {
  padding: 16px;
}

.table-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #ebeef5;
}

.table-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.table-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  padding: 16px 20px;
  border-top: 1px solid #ebeef5;
}

// 响应式处理
@media (max-width: 768px) {
  .land-investment-dashboard {
    padding: 12px;
  }
  
  .dashboard-header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .dashboard-controls {
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .metrics-row {
    grid-template-columns: 1fr;
  }
  
  .chart-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .chart-controls {
    width: 100%;
    justify-content: flex-end;
  }
  
  .table-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .table-controls {
    width: 100%;
    justify-content: flex-end;
  }
}

@media (max-width: 480px) {
  .dashboard-controls {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .chart-content {
    height: 300px !important;
  }
}
</style>