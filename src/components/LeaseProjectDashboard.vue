<template>
  <div class="lease-project-dashboard">
    <!-- 核心指标 -->
    <div class="metrics-row">
      <div class="metric-card">
        <div class="metric-header">
          <span class="metric-title">总出租率</span>
          <el-tooltip content="当前所有项目的平均出租率" placement="top">
            <el-icon class="metric-tooltip"><InfoFilled /></el-icon>
          </el-tooltip>
        </div>
        <div class="metric-value">{{ overallOccupancyRate }}%</div>
        <div class="metric-change positive">
          <el-icon><Top /></el-icon>
          +2.3%
        </div>
      </div>
      
      <div class="metric-card">
        <div class="metric-header">
          <span class="metric-title">总租赁面积</span>
          <el-tooltip content="所有项目的可租赁总面积" placement="top">
            <el-icon class="metric-tooltip"><InfoFilled /></el-icon>
          </el-tooltip>
        </div>
        <div class="metric-value">{{ formatArea(totalLeaseArea) }}</div>
        <div class="metric-change positive">
          <el-icon><Top /></el-icon>
          +5.8%
        </div>
      </div>
      
      <div class="metric-card">
        <div class="metric-header">
          <span class="metric-title">已租面积</span>
          <el-tooltip content="已出租的总面积" placement="top">
            <el-icon class="metric-tooltip"><InfoFilled /></el-icon>
          </el-tooltip>
        </div>
        <div class="metric-value">{{ formatArea(leasedArea) }}</div>
        <div class="metric-change positive">
          <el-icon><Top /></el-icon>
          +8.2%
        </div>
      </div>
      
      <div class="metric-card">
        <div class="metric-header">
          <span class="metric-title">月租金收入</span>
          <el-tooltip content="本月租金总收入" placement="top">
            <el-icon class="metric-tooltip"><InfoFilled /></el-icon>
          </el-tooltip>
        </div>
        <div class="metric-value">{{ formatCurrency(monthlyRent) }}</div>
        <div class="metric-change negative">
          <el-icon><Bottom /></el-icon>
          -1.5%
        </div>
      </div>
    </div>

    <!-- 图表区域 -->
    <el-row :gutter="16">
      <!-- 出租率监控 -->
      <el-col :xs="24" :sm="24" :md="8" :lg="8" :xl="8">
        <div class="chart-card">
          <div class="chart-header">
            <h3 class="chart-title">实时出租率监控</h3>
            <el-tag :type="overallOccupancyRate >= 85 ? 'success' : overallOccupancyRate >= 70 ? 'warning' : 'danger'">
              {{ overallOccupancyRate >= 85 ? '优秀' : overallOccupancyRate >= 70 ? '良好' : '需关注' }}
            </el-tag>
          </div>
          <div ref="gaugeChartRef" class="chart-content" style="height: 300px"></div>
        </div>
      </el-col>

      <!-- 租赁类型分布 -->
      <el-col :xs="24" :sm="24" :md="8" :lg="8" :xl="8">
        <div class="chart-card">
          <div class="chart-header">
            <h3 class="chart-title">租赁类型分布</h3>
            <el-select v-model="selectedProject" size="small" style="width: 120px">
              <el-option label="全部项目" value="all" />
              <el-option v-for="project in projects" :key="project" :label="project" :value="project" />
            </el-select>
          </div>
          <div ref="pieChartRef" class="chart-content" style="height: 300px"></div>
        </div>
      </el-col>

      <!-- 租金趋势 -->
      <el-col :xs="24" :sm="24" :md="8" :lg="8" :xl="8">
        <div class="chart-card">
          <div class="chart-header">
            <h3 class="chart-title">租金收入趋势</h3>
            <el-radio-group v-model="rentTrendType" size="small">
              <el-radio-button label="monthly">按月</el-radio-button>
              <el-radio-button label="quarterly">按季</el-radio-button>
            </el-radio-group>
          </div>
          <div ref="rentTrendChartRef" class="chart-content" style="height: 300px"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 详细分析 -->
    <el-row :gutter="16" style="margin-top: 16px">
      <!-- 项目出租率对比 -->
      <el-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12">
        <div class="chart-card">
          <div class="chart-header">
            <h3 class="chart-title">项目出租率对比</h3>
            <el-button-group size="small">
              <el-button :type="chartType === 'bar' ? 'primary' : ''" @click="chartType = 'bar'">柱状图</el-button>
              <el-button :type="chartType === 'line' ? 'primary' : ''" @click="chartType = 'line'">折线图</el-button>
            </el-button-group>
          </div>
          <div ref="projectCompareChartRef" class="chart-content" style="height: 350px"></div>
        </div>
      </el-col>

      <!-- 资源利用率分析 -->
      <el-col :xs="24" :sm="24" :md="12" :lg="12" :xl="12">
        <div class="chart-card">
          <div class="chart-header">
            <h3 class="chart-title">资源利用率分析</h3>
            <el-tag type="info">{{ currentDate }}</el-tag>
          </div>
          <div ref="utilizationChartRef" class="chart-content" style="height: 350px"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 详细数据表格 -->
    <div class="table-container">
      <div class="table-header">
        <h3 class="table-title">租赁项目详细数据</h3>
        <div class="table-controls">
          <el-input v-model="searchText" placeholder="搜索项目名称" size="small" style="width: 200px" />
          <el-button :icon="Search" size="small" @click="searchTable">搜索</el-button>
          <el-button :icon="Download" size="small" @click="exportData">导出</el-button>
        </div>
      </div>
      
      <el-table :data="tableData" border stripe style="width: 100%">
        <el-table-column prop="projectName" label="项目名称" min-width="120" />
        <el-table-column prop="resourceType" label="资源类型" width="100" />
        <el-table-column prop="leaseType" label="租赁类型" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.leaseType === '整租' ? 'primary' : 'success'" size="small">
              {{ scope.row.leaseType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalArea" label="总面积(㎡)" width="100" align="right">
          <template #default="scope">
            {{ scope.row.totalArea.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="leasedArea" label="已租面积(㎡)" width="120" align="right">
          <template #default="scope">
            {{ scope.row.leasedArea.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="occupancyRate" label="出租率(%)" width="90" align="right">
          <template #default="scope">
            <span :class="getOccupancyRateColor(scope.row.occupancyRate)">
              {{ scope.row.occupancyRate.toFixed(1) }}%
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="monthlyRent" label="月租金(元/㎡)" width="110" align="right">
          <template #default="scope">
            {{ scope.row.monthlyRent.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="totalRent" label="月租金收入(万元)" width="130" align="right">
          <template #default="scope">
            {{ (scope.row.totalRent / 10000).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="vacancyRate" label="空置率(%)" width="85" align="right">
          <template #default="scope">
            <span :class="getVacancyRateColor(scope.row.vacancyRate)">
              {{ scope.row.vacancyRate.toFixed(1) }}%
            </span>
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
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch, computed, nextTick } from 'vue'
import * as echarts from 'echarts'
import { Search, Download, InfoFilled, Top, Bottom } from '@element-plus/icons-vue'

// 响应式数据
const selectedProject = ref('all')
const rentTrendType = ref('monthly')
const chartType = ref('bar')
const searchText = ref('')
const currentPage = ref(1)
const pageSize = ref(20)

// 图表实例
const gaugeChartRef = ref<HTMLElement>()
const pieChartRef = ref<HTMLElement>()
const rentTrendChartRef = ref<HTMLElement>()
const projectCompareChartRef = ref<HTMLElement>()
const utilizationChartRef = ref<HTMLElement>()

let gaugeChart: echarts.ECharts | null = null
let pieChart: echarts.ECharts | null = null
let rentTrendChart: echarts.ECharts | null = null
let projectCompareChart: echarts.ECharts | null = null
let utilizationChart: echarts.ECharts | null = null

// 模拟数据
const projects = ['地铁沿线物业A', '车站商业B', '商业接口通道C', '零星土地D']
const currentDate = new Date().toLocaleDateString('zh-CN')

const mockData = ref([
  { projectName: '地铁沿线物业A', resourceType: '地铁沿线物业', leaseType: '整租', totalArea: 5000, leasedArea: 4250, occupancyRate: 85.0, monthlyRent: 120, totalRent: 510000, vacancyRate: 15.0 },
  { projectName: '地铁沿线物业A', resourceType: '地铁沿线物业', leaseType: '分租', totalArea: 2000, leasedArea: 1800, occupancyRate: 90.0, monthlyRent: 150, totalRent: 270000, vacancyRate: 10.0 },
  { projectName: '车站商业B', resourceType: '车站商业', leaseType: '整租', totalArea: 8000, leasedArea: 6800, occupancyRate: 85.0, monthlyRent: 100, totalRent: 680000, vacancyRate: 15.0 },
  { projectName: '车站商业B', resourceType: '车站商业', leaseType: '分租', totalArea: 3000, leasedArea: 2700, occupancyRate: 90.0, monthlyRent: 130, totalRent: 351000, vacancyRate: 10.0 },
  { projectName: '商业接口通道C', resourceType: '商业接口通道', leaseType: '整租', totalArea: 1500, leasedArea: 1350, occupancyRate: 90.0, monthlyRent: 200, totalRent: 270000, vacancyRate: 10.0 },
  { projectName: '商业接口通道C', resourceType: '商业接口通道', leaseType: '分租', totalArea: 800, leasedArea: 720, occupancyRate: 90.0, monthlyRent: 180, totalRent: 129600, vacancyRate: 10.0 },
  { projectName: '零星土地D', resourceType: '零星土地', leaseType: '整租', totalArea: 3000, leasedArea: 2400, occupancyRate: 80.0, monthlyRent: 80, totalRent: 192000, vacancyRate: 20.0 },
  { projectName: '零星土地D', resourceType: '零星土地', leaseType: '分租', totalArea: 1200, leasedArea: 1080, occupancyRate: 90.0, monthlyRent: 90, totalRent: 97200, vacancyRate: 10.0 }
])

// 计算属性
const overallOccupancyRate = computed(() => {
  const filteredData = getFilteredData()
  const totalArea = filteredData.reduce((sum, item) => sum + item.totalArea, 0)
  const leasedArea = filteredData.reduce((sum, item) => sum + item.leasedArea, 0)
  return totalArea > 0 ? (leasedArea / totalArea * 100) : 0
})

const totalLeaseArea = computed(() => {
  return getFilteredData().reduce((sum, item) => sum + item.totalArea, 0)
})

const leasedArea = computed(() => {
  return getFilteredData().reduce((sum, item) => sum + item.leasedArea, 0)
})

const monthlyRent = computed(() => {
  return getFilteredData().reduce((sum, item) => sum + item.totalRent, 0)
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
  if (selectedProject.value !== 'all') {
    filtered = filtered.filter(item => item.projectName === selectedProject.value)
  }
  
  // 搜索筛选
  if (searchText.value) {
    filtered = filtered.filter(item => 
      item.projectName.toLowerCase().includes(searchText.value.toLowerCase())
    )
  }
  
  return filtered
}

const formatArea = (area: number) => {
  return area.toLocaleString() + '㎡'
}

const formatCurrency = (amount: number) => {
  return (amount / 10000).toFixed(2) + '万元'
}

const getOccupancyRateColor = (rate: number) => {
  if (rate >= 90) return 'color-success'
  if (rate >= 80) return 'color-warning'
  return 'color-danger'
}

const getVacancyRateColor = (rate: number) => {
  if (rate <= 10) return 'color-success'
  if (rate <= 20) return 'color-warning'
  return 'color-danger'
}

const initCharts = async () => {
  await nextTick()
  
  // 仪表盘图
  if (gaugeChartRef.value) {
    gaugeChart = echarts.init(gaugeChartRef.value)
    updateGaugeChart()
  }
  
  // 饼图
  if (pieChartRef.value) {
    pieChart = echarts.init(pieChartRef.value)
    updatePieChart()
  }
  
  // 租金趋势图
  if (rentTrendChartRef.value) {
    rentTrendChart = echarts.init(rentTrendChartRef.value)
    updateRentTrendChart()
  }
  
  // 项目对比图
  if (projectCompareChartRef.value) {
    projectCompareChart = echarts.init(projectCompareChartRef.value)
    updateProjectCompareChart()
  }
  
  // 利用率分析图
  if (utilizationChartRef.value) {
    utilizationChart = echarts.init(utilizationChartRef.value)
    updateUtilizationChart()
  }
}

const updateGaugeChart = () => {
  if (!gaugeChart) return
  
  const option = {
    title: { text: '整体出租率', left: 'center', textStyle: { fontSize: 14 } },
    series: [{
      type: 'gauge',
      startAngle: 180,
      endAngle: 0,
      min: 0,
      max: 100,
      radius: '90%',
      center: ['50%', '70%'],
      axisLine: {
        lineStyle: {
          width: 6,
          color: [
            [0.6, '#ff4d4f'],
            [0.8, '#faad14'],
            [1, '#52c41a']
          ]
        }
      },
      pointer: { 
        icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z', 
        length: '60%', 
        width: 16, 
        offsetCenter: [0, '-40%'], 
        itemStyle: { color: 'auto' } 
      },
      axisTick: { length: 8, lineStyle: { color: 'auto', width: 2 } },
      splitLine: { length: 15, lineStyle: { color: 'auto', width: 3 } },
      axisLabel: { color: '#464646', fontSize: 12, distance: -50 },
      detail: { 
        fontSize: 24, 
        offsetCenter: [0, '20%'], 
        valueAnimation: true, 
        formatter: '{value}%', 
        color: 'auto' 
      },
      data: [{ value: overallOccupancyRate.value.toFixed(1), name: '出租率' }]
    }]
  }
  
  gaugeChart.setOption(option)
}

const updatePieChart = () => {
  if (!pieChart) return
  
  const filteredData = getFilteredData()
  const leaseTypeData = {}
  
  filteredData.forEach(item => {
    if (!leaseTypeData[item.leaseType]) {
      leaseTypeData[item.leaseType] = 0
    }
    leaseTypeData[item.leaseType] += item.leasedArea
  })
  
  const data = Object.entries(leaseTypeData).map(([name, value]) => ({ name, value }))
  
  const option = {
    title: { text: '租赁面积分布', left: 'center', textStyle: { fontSize: 14 } },
    tooltip: { trigger: 'item', formatter: '{a} <br/>{b}: {c}㎡ ({d}%)' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      name: '租赁面积',
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      label: {
        show: true,
        formatter: function(params: any) {
          return `${params.name}\n${(params.value).toLocaleString()}㎡\n${params.percent}%`
        }
      },
      emphasis: { 
        label: { show: true, fontSize: '16', fontWeight: 'bold' },
        itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' }
      },
      data
    }]
  }
  
  pieChart.setOption(option)
}

const updateRentTrendChart = () => {
  if (!rentTrendChart) return
  
  // 模拟月度租金数据
  const monthlyData = [
    { month: '1月', rent: 1800000 },
    { month: '2月', rent: 1850000 },
    { month: '3月', rent: 1920000 },
    { month: '4月', rent: 1880000 },
    { month: '5月', rent: 1950000 },
    { month: '6月', rent: 2100000 }
  ]
  
  const quarterlyData = [
    { quarter: 'Q1', rent: 5570000 },
    { quarter: 'Q2', rent: 5930000 }
  ]
  
  const data = rentTrendType.value === 'monthly' ? monthlyData : quarterlyData
  const xKey = rentTrendType.value === 'monthly' ? 'month' : 'quarter'
  
  const option = {
    title: { text: '租金收入趋势', left: 'center', textStyle: { fontSize: 14 } },
    tooltip: { 
      trigger: 'axis',
      formatter: function(params: any) {
        const param = params[0]
        return `${param.axisValue}<br/>租金收入: ${(param.value / 10000).toFixed(2)}万元`
      }
    },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: data.map(item => item[xKey]) },
    yAxis: { 
      type: 'value', 
      name: '租金收入(万元)',
      axisLabel: {
        formatter: function(value: number) {
          return (value / 10000).toFixed(0) + '万'
        }
      }
    },
    series: [{
      name: '租金收入',
      type: 'line',
      smooth: true,
      areaStyle: { opacity: 0.3 },
      data: data.map(item => item.rent),
      itemStyle: { color: '#1890ff' }
    }]
  }
  
  rentTrendChart.setOption(option)
}

const updateProjectCompareChart = () => {
  if (!projectCompareChart) return
  
  const filteredData = getFilteredData()
  const projectData = {}
  
  filteredData.forEach(item => {
    if (!projectData[item.projectName]) {
      projectData[item.projectName] = {
        totalArea: 0,
        leasedArea: 0,
        occupancyRate: 0
      }
    }
    projectData[item.projectName].totalArea += item.totalArea
    projectData[item.projectName].leasedArea += item.leasedArea
  })
  
  // 计算每个项目的平均出租率
  Object.keys(projectData).forEach(project => {
    const data = projectData[project]
    data.occupancyRate = data.totalArea > 0 ? (data.leasedArea / data.totalArea * 100) : 0
  })
  
  const projects = Object.keys(projectData)
  const occupancyRates = projects.map(project => projectData[project].occupancyRate)
  
  const option = {
    title: { text: '项目出租率对比', left: 'center', textStyle: { fontSize: 14 } },
    tooltip: { 
      trigger: 'axis',
      formatter: function(params: any) {
        const param = params[0]
        return `${param.axisValue}<br/>出租率: ${param.value.toFixed(1)}%`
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
      name: '出租率(%)',
      max: 100
    },
    series: [{
      name: '出租率',
      type: chartType.value,
      data: occupancyRates,
      itemStyle: {
        color: function(params: any) {
          const rate = params.value
          if (rate >= 90) return '#52c41a'
          if (rate >= 80) return '#faad14'
          return '#ff4d4f'
        }
      },
      markLine: {
        data: [
          { type: 'average', name: '平均值' }
        ]
      }
    }]
  }
  
  projectCompareChart.setOption(option)
}

const updateUtilizationChart = () => {
  if (!utilizationChart) return
  
  const filteredData = getFilteredData()
  const resourceTypeData = {}
  
  filteredData.forEach(item => {
    if (!resourceTypeData[item.resourceType]) {
      resourceTypeData[item.resourceType] = {
        totalArea: 0,
        leasedArea: 0
      }
    }
    resourceTypeData[item.resourceType].totalArea += item.totalArea
    resourceTypeData[item.resourceType].leasedArea += item.leasedArea
  })
  
  const resourceTypes = Object.keys(resourceTypeData)
  const totalAreas = resourceTypes.map(type => resourceTypeData[type].totalArea)
  const leasedAreas = resourceTypes.map(type => resourceTypeData[type].leasedArea)
  
  const option = {
    title: { text: '资源类型利用率', left: 'center', textStyle: { fontSize: 14 } },
    tooltip: { 
      trigger: 'axis',
      formatter: function(params: any) {
        const totalParam = params.find((p: any) => p.seriesName === '总面积')
        const leasedParam = params.find((p: any) => p.seriesName === '已租面积')
        const utilizationRate = totalParam.value > 0 ? (leasedParam.value / totalParam.value * 100).toFixed(1) : '0.0'
        return `${totalParam.axisValue}<br/>
                总面积: ${totalParam.value.toLocaleString()}㎡<br/>
                已租面积: ${leasedParam.value.toLocaleString()}㎡<br/>
                利用率: ${utilizationRate}%`
      }
    },
    legend: { bottom: 10 },
    grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
    xAxis: { type: 'category', data: resourceTypes, axisLabel: { rotate: 45 } },
    yAxis: { 
      type: 'value', 
      name: '面积(㎡)',
      axisLabel: {
        formatter: function(value: number) {
          return (value / 1000).toFixed(0) + 'k'
        }
      }
    },
    series: [
      {
        name: '总面积',
        type: 'bar',
        data: totalAreas,
        itemStyle: { color: '#e0e0e0' }
      },
      {
        name: '已租面积',
        type: 'bar',
        data: leasedAreas,
        itemStyle: { color: '#1890ff' }
      }
    ]
  }
  
  utilizationChart.setOption(option)
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
}

const searchTable = () => {
  currentPage.value = 1
}

const exportData = () => {
  const filteredData = getFilteredData()
  const csvContent = convertToCSV(filteredData)
  downloadCSV(csvContent, '租赁项目数据.csv')
}

const convertToCSV = (data: any[]) => {
  const headers = ['项目名称', '资源类型', '租赁类型', '总面积(㎡)', '已租面积(㎡)', '出租率(%)', '月租金(元/㎡)', '月租金收入(万元)', '空置率(%)']
  const csvContent = [
    headers.join(','),
    ...data.map(row => [
      row.projectName,
      row.resourceType,
      row.leaseType,
      row.totalArea,
      row.leasedArea,
      row.occupancyRate.toFixed(1),
      row.monthlyRent,
      (row.totalRent / 10000).toFixed(2),
      row.vacancyRate.toFixed(1)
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
    gaugeChart?.resize()
    pieChart?.resize()
    rentTrendChart?.resize()
    projectCompareChart?.resize()
    utilizationChart?.resize()
  })
})

// 监听数据变化
watch([selectedProject, rentTrendType, chartType], () => {
  updatePieChart()
  updateRentTrendChart()
  updateProjectCompareChart()
  updateUtilizationChart()
})

// 清理
onUnmounted(() => {
  gaugeChart?.dispose()
  pieChart?.dispose()
  rentTrendChart?.dispose()
  projectCompareChart?.dispose()
  utilizationChart?.dispose()
})
</script>

<style scoped lang="scss">
.lease-project-dashboard {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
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

.chart-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  margin-bottom: 16px;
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

// 颜色样式
.color-success {
  color: #67c23a;
  font-weight: 600;
}

.color-warning {
  color: #e6a23c;
  font-weight: 600;
}

.color-danger {
  color: #f56c6c;
  font-weight: 600;
}

// 响应式处理
@media (max-width: 768px) {
  .lease-project-dashboard {
    padding: 12px;
  }
  
  .metrics-row {
    grid-template-columns: 1fr;
  }
  
  .chart-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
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
  .chart-content {
    height: 250px !important;
  }
}
</style>