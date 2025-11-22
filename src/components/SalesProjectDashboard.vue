<template>
  <div class="sales-project-dashboard">
    <!-- 关键指标卡片 -->
    <el-row :gutter="16" class="metrics-row">
      <el-col :xs="24" :sm="12" :md="6" v-for="metric in keyMetrics" :key="metric.key">
        <div class="metric-card">
          <div class="metric-header">
            <span class="metric-title">{{ metric.title }}</span>
            <el-tag :type="metric.changeType" size="small">
              {{ metric.change >= 0 ? '+' : '' }}{{ metric.change }}%
            </el-tag>
          </div>
          <div class="metric-value">{{ formatNumber(metric.value) }}</div>
          <div class="metric-subtitle">{{ metric.subtitle }}</div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="16" class="chart-row">
      <!-- 销售完成率仪表盘 -->
      <el-col :xs="24" :lg="8">
        <div class="chart-container">
          <div class="chart-header">
            <h3>销售完成率</h3>
            <el-button-group size="small">
              <el-button
                v-for="period in periods"
                :key="period.value"
                :type="currentPeriod === period.value ? 'primary' : ''"
                @click="currentPeriod = period.value"
              >
                {{ period.label }}
              </el-button>
            </el-button-group>
          </div>
          <div ref="salesGaugeChart" class="chart-content gauge-chart"></div>
        </div>
      </el-col>

      <!-- 项目类型分布 -->
      <el-col :xs="24" :lg="8">
        <div class="chart-container">
          <div class="chart-header">
            <h3>项目类型分布</h3>
            <el-select v-model="selectedProjectType" size="small" style="width: 120px">
              <el-option label="全部项目" value="all" />
              <el-option label="住宅项目" value="residential" />
              <el-option label="商业项目" value="commercial" />
              <el-option label="工业项目" value="industrial" />
            </el-select>
          </div>
          <div ref="projectTypeChart" class="chart-content"></div>
        </div>
      </el-col>

      <!-- 销售金额趋势 -->
      <el-col :xs="24" :lg="8">
        <div class="chart-container">
          <div class="chart-header">
            <h3>销售金额趋势</h3>
            <el-radio-group v-model="trendType" size="small">
              <el-radio-button label="amount">金额</el-radio-button>
              <el-radio-button label="area">面积</el-radio-button>
              <el-radio-button label="unit">套数</el-radio-button>
            </el-radio-group>
          </div>
          <div ref="salesTrendChart" class="chart-content"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 项目对比分析 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :xs="24" :lg="12">
        <div class="chart-container">
          <div class="chart-header">
            <h3>项目销售对比</h3>
            <el-date-picker
              v-model="compareDateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              size="small"
              style="width: 240px"
            />
          </div>
          <div ref="projectCompareChart" class="chart-content"></div>
        </div>
      </el-col>

      <!-- 销售面积分析 -->
      <el-col :xs="24" :lg="12">
        <div class="chart-container">
          <div class="chart-header">
            <h3>销售面积分析</h3>
            <el-cascader
              v-model="selectedRegion"
              :options="regionOptions"
              placeholder="选择区域"
              size="small"
              style="width: 180px"
            />
          </div>
          <div ref="areaAnalysisChart" class="chart-content"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 数据表格 -->
    <div class="table-container">
      <div class="table-header">
        <h3>项目销售明细</h3>
        <div class="table-actions">
          <el-input
            v-model="searchText"
            placeholder="搜索项目名称"
            prefix-icon="Search"
            size="small"
            style="width: 200px; margin-right: 12px"
          />
          <el-button type="primary" size="small" @click="exportData">
            <el-icon><Download /></el-icon>导出
          </el-button>
        </div>
      </div>
      <el-table
        :data="filteredTableData"
        style="width: 100%"
        :default-sort="{ prop: 'salesAmount', order: 'descending' }"
      >
        <el-table-column prop="projectName" label="项目名称" min-width="180" />
        <el-table-column prop="projectType" label="项目类型" width="100">
          <template #default="scope">
            <el-tag :type="getProjectTypeTag(scope.row.projectType)">
              {{ scope.row.projectType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="salesAmount" label="销售金额(万元)" width="140" sortable>
          <template #default="scope">
            {{ formatCurrency(scope.row.salesAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="salesArea" label="销售面积(㎡)" width="130" sortable />
        <el-table-column prop="salesUnits" label="销售套数" width="100" sortable />
        <el-table-column prop="completionRate" label="完成率" width="100" sortable>
          <template #default="scope">
            <el-progress
              :percentage="scope.row.completionRate"
              :color="getCompletionRateColor(scope.row.completionRate)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="salesDate" label="销售日期" width="120" sortable />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="scope">
            <el-button type="text" size="small" @click="viewProjectDetail(scope.row)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="tableData.length"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { SmartChartFactory } from '@/services/SmartChartFactory'
import { ElMessage } from 'element-plus'
import { Download, Search } from '@element-plus/icons-vue'

// 响应式数据
const salesGaugeChart = ref<HTMLElement>()
const projectTypeChart = ref<HTMLElement>()
const salesTrendChart = ref<HTMLElement>()
const projectCompareChart = ref<HTMLElement>()
const areaAnalysisChart = ref<HTMLElement>()

const currentPeriod = ref('month')
const selectedProjectType = ref('all')
const trendType = ref('amount')
const compareDateRange = ref<Date[]>([])
const selectedRegion = ref('')
const searchText = ref('')
const currentPage = ref(1)
const pageSize = ref(20)

// 时间周期选项
const periods = [
  { label: '月', value: 'month' },
  { label: '季', value: 'quarter' },
  { label: '年', value: 'year' },
]

// 区域选项
const regionOptions = [
  {
    value: 'north',
    label: '华北区域',
    children: [
      { value: 'beijing', label: '北京' },
      { value: 'tianjin', label: '天津' },
      { value: 'hebei', label: '河北' },
    ],
  },
  {
    value: 'east',
    label: '华东区域',
    children: [
      { value: 'shanghai', label: '上海' },
      { value: 'jiangsu', label: '江苏' },
      { value: 'zhejiang', label: '浙江' },
    ],
  },
]

// 关键指标数据
const keyMetrics = ref([
  {
    key: 'totalSales',
    title: '总销售额',
    value: 125000,
    change: 15.2,
    changeType: 'success',
    subtitle: '较上期',
  },
  {
    key: 'totalArea',
    title: '总销售面积',
    value: 85000,
    change: 8.7,
    changeType: 'success',
    subtitle: '较上期',
  },
  {
    key: 'totalUnits',
    title: '总销售套数',
    value: 680,
    change: -2.1,
    changeType: 'danger',
    subtitle: '较上期',
  },
  {
    key: 'avgPrice',
    title: '平均单价',
    value: 14700,
    change: 6.8,
    changeType: 'success',
    subtitle: '元/㎡',
  },
])

// 表格数据
const tableData = ref([
  {
    projectName: '阳光花园一期',
    projectType: '住宅',
    salesAmount: 28500,
    salesArea: 21000,
    salesUnits: 180,
    completionRate: 85,
    salesDate: '2024-01-15',
  },
  {
    projectName: '商务中心大厦',
    projectType: '商业',
    salesAmount: 15600,
    salesArea: 8900,
    salesUnits: 45,
    completionRate: 92,
    salesDate: '2024-02-20',
  },
  {
    projectName: '工业园区厂房',
    projectType: '工业',
    salesAmount: 8900,
    salesArea: 15600,
    salesUnits: 12,
    completionRate: 78,
    salesDate: '2024-03-10',
  },
])

// 计算属性
const filteredTableData = computed(() => {
  let filtered = tableData.value

  if (searchText.value) {
    filtered = filtered.filter((item) =>
      item.projectName.toLowerCase().includes(searchText.value.toLowerCase()),
    )
  }

  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value

  return filtered.slice(start, end)
})

// 工具函数
const formatNumber = (num: number): string => {
  return num.toLocaleString('zh-CN')
}

const formatCurrency = (amount: number): string => {
  return `¥${amount.toLocaleString('zh-CN')}`
}

const getProjectTypeTag = (type: string): string => {
  const typeMap: Record<string, string> = {
    住宅: 'primary',
    商业: 'success',
    工业: 'warning',
    综合: 'info',
  }
  return typeMap[type] || 'info'
}

const getCompletionRateColor = (rate: number): string => {
  if (rate >= 90) return '#67C23A'
  if (rate >= 70) return '#E6A23C'
  return '#F56C6C'
}

// 图表初始化函数
const initSalesGaugeChart = () => {
  if (!salesGaugeChart.value) return

  const chart = echarts.init(salesGaugeChart.value)
  const factory = new SmartChartFactory()

  const option = factory.createSmartChart({
    scene: 'sales_completion',
    data: {
      completionRate: 78.5,
      targetAmount: 150000,
      actualAmount: 117750,
      remainingAmount: 32250,
    },
    config: {
      title: '销售目标完成率',
      responsive: true,
    },
  })

  chart.setOption(option)

  // 响应式处理
  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(salesGaugeChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initProjectTypeChart = () => {
  if (!projectTypeChart.value) return

  const chart = echarts.init(projectTypeChart.value)
  const factory = new SmartChartFactory()

  const projectTypeData = [
    { name: '住宅项目', value: 45, amount: 85000 },
    { name: '商业项目', value: 30, amount: 56000 },
    { name: '工业项目', value: 15, amount: 28000 },
    { name: '综合项目', value: 10, amount: 18000 },
  ]

  const option = factory.createSmartChart({
    scene: 'project_type_distribution',
    data: projectTypeData,
    config: {
      title: '项目类型销售占比',
      chartType: 'pie',
      showLegend: true,
      responsive: true,
    },
  })

  chart.setOption(option)

  // 添加点击事件
  chart.on('click', (params: any) => {
    ElMessage.success(`点击了 ${params.name}，销售额: ${params.data.amount}万元`)
  })

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(projectTypeChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initSalesTrendChart = () => {
  if (!salesTrendChart.value) return

  const chart = echarts.init(salesTrendChart.value)
  const factory = new SmartChartFactory()

  const trendData = {
    months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    amount: [12000, 15000, 18500, 22000, 19500, 25000, 28000, 26000, 24000, 22000, 19000, 16000],
    area: [8500, 10200, 12500, 14800, 13200, 17000, 19000, 17500, 16200, 14800, 12900, 10800],
    units: [65, 78, 95, 112, 98, 125, 140, 130, 120, 110, 95, 82],
  }

  const option = factory.createSmartChart({
    scene: 'sales_trend_analysis',
    data: trendData,
    config: {
      title: '月度销售趋势',
      chartType: 'line',
      showDataLabels: false,
      responsive: true,
    },
  })

  chart.setOption(option)

  // 监听趋势类型变化
  watch(trendType, (newType) => {
    const dataMap = {
      amount: trendData.amount,
      area: trendData.area,
      units: trendData.units,
    }

    const unitMap = {
      amount: '万元',
      area: '㎡',
      units: '套',
    }

    const newOption = {
      series: [
        {
          data: dataMap[newType],
          name: `销售${unitMap[newType]}`,
        },
      ],
      yAxis: {
        name: unitMap[newType],
      },
    }

    chart.setOption(newOption)
  })

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(salesTrendChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initProjectCompareChart = () => {
  if (!projectCompareChart.value) return

  const chart = echarts.init(projectCompareChart.value)
  const factory = new SmartChartFactory()

  const compareData = {
    projects: ['阳光花园', '商务中心', '工业园区', '科技园区', '文化广场'],
    salesAmount: [28500, 15600, 8900, 12300, 9800],
    completionRate: [85, 92, 78, 68, 73],
  }

  const option = factory.createSmartChart({
    scene: 'project_comparison',
    data: compareData,
    config: {
      title: '项目销售对比分析',
      chartType: 'bar',
      dualAxis: true,
      responsive: true,
    },
  })

  chart.setOption(option)

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(projectCompareChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initAreaAnalysisChart = () => {
  if (!areaAnalysisChart.value) return

  const chart = echarts.init(areaAnalysisChart.value)
  const factory = new SmartChartFactory()

  const areaData = {
    ranges: ['50-80㎡', '80-120㎡', '120-150㎡', '150-200㎡', '200㎡以上'],
    salesCount: [45, 78, 92, 35, 18],
    avgPrice: [15000, 14500, 13800, 14200, 15500],
  }

  const option = factory.createSmartChart({
    scene: 'area_analysis',
    data: areaData,
    config: {
      title: '销售面积段分析',
      chartType: 'scatter',
      showTrendLine: true,
      responsive: true,
    },
  })

  chart.setOption(option)

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(areaAnalysisChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

// 事件处理函数
const exportData = () => {
  const exportData = filteredTableData.value.map((item) => ({
    项目名称: item.projectName,
    项目类型: item.projectType,
    '销售金额(万元)': item.salesAmount,
    '销售面积(㎡)': item.salesArea,
    销售套数: item.salesUnits,
    '完成率(%)': item.completionRate,
    销售日期: item.salesDate,
  }))

  // 模拟导出功能
  const csvContent =
    'data:text/csv;charset=utf-8,' +
    Object.keys(exportData[0]).join(',') +
    '\n' +
    exportData.map((row) => Object.values(row).join(',')).join('\n')

  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', '销售项目数据.csv')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  ElMessage.success('数据导出成功')
}

const viewProjectDetail = (row: any) => {
  ElMessage.info(`查看 ${row.projectName} 详情功能开发中...`)
}

// 生命周期
onMounted(async () => {
  await nextTick()

  const cleanupFunctions = [
    initSalesGaugeChart(),
    initProjectTypeChart(),
    initSalesTrendChart(),
    initProjectCompareChart(),
    initAreaAnalysisChart(),
  ].filter(Boolean)

  // 清理函数
  return () => {
    cleanupFunctions.forEach((cleanup) => cleanup && cleanup())
  }
})
</script>

<style scoped lang="scss">
.sales-project-dashboard {
  padding: 16px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.metrics-row {
  margin-bottom: 16px;
}

.metric-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;

  &:hover {
    transform: translateY(-2px);
  }

  .metric-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;

    .metric-title {
      font-size: 14px;
      color: #606266;
    }
  }

  .metric-value {
    font-size: 28px;
    font-weight: bold;
    color: #303133;
    margin-bottom: 8px;
  }

  .metric-subtitle {
    font-size: 12px;
    color: #909399;
  }
}

.chart-row {
  margin-bottom: 16px;
}

.chart-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);

  .chart-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;

    h3 {
      margin: 0;
      font-size: 16px;
      color: #303133;
    }
  }

  .chart-content {
    height: 300px;

    &.gauge-chart {
      height: 250px;
    }
  }
}

.table-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);

  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;

    h3 {
      margin: 0;
      font-size: 16px;
      color: #303133;
    }

    .table-actions {
      display: flex;
      align-items: center;
    }
  }
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

// 响应式设计
@media (max-width: 768px) {
  .sales-project-dashboard {
    padding: 12px;
  }

  .chart-content {
    height: 250px;

    &.gauge-chart {
      height: 200px;
    }
  }

  .table-actions {
    flex-direction: column;
    gap: 8px;

    .el-input {
      width: 100% !important;
      margin-right: 0 !important;
    }
  }
}
</style>
