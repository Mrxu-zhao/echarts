<template>
  <div class="contract-income-dashboard">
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
          <div class="metric-value">{{ formatCurrency(metric.value) }}</div>
          <div class="metric-subtitle">{{ metric.subtitle }}</div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="16" class="chart-row">
      <!-- 收入合同金额趋势 -->
      <el-col :xs="24" :lg="12">
        <div class="chart-container">
          <div class="chart-header">
            <h3>收入合同金额趋势</h3>
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              size="small"
              style="width: 240px"
            />
          </div>
          <div ref="incomeTrendChart" class="chart-content"></div>
        </div>
      </el-col>

      <!-- 收入合同类型分布 -->
      <el-col :xs="24" :lg="12">
        <div class="chart-container">
          <div class="chart-header">
            <h3>收入合同类型分布</h3>
            <el-select v-model="selectedContractType" size="small" style="width: 120px">
              <el-option label="全部类型" value="all" />
              <el-option label="销售合同" value="sales" />
              <el-option label="租赁合同" value="lease" />
              <el-option label="服务合同" value="service" />
            </el-select>
          </div>
          <div ref="incomeTypeChart" class="chart-content"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 收入执行分析 -->
    <el-row :gutter="16" class="chart-row">
      <!-- 收入完成率仪表盘 -->
      <el-col :xs="24" :lg="8">
        <div class="chart-container">
          <div class="chart-header">
            <h3>收入完成率</h3>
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
          <div ref="completionRateChart" class="chart-content gauge-chart"></div>
        </div>
      </el-col>

      <!-- 客户收入排名 -->
      <el-col :xs="24" :lg="8">
        <div class="chart-container">
          <div class="chart-header">
            <h3>客户收入排名</h3>
            <el-select v-model="rankingType" size="small" style="width: 120px">
              <el-option label="按金额" value="amount" />
              <el-option label="按数量" value="count" />
            </el-select>
          </div>
          <div ref="customerRankingChart" class="chart-content"></div>
        </div>
      </el-col>

      <!-- 收入同期对比 -->
      <el-col :xs="24" :lg="8">
        <div class="chart-container">
          <div class="chart-header">
            <h3>收入同期对比</h3>
            <el-radio-group v-model="comparisonType" size="small">
              <el-radio-button label="month">月度</el-radio-button>
              <el-radio-button label="quarter">季度</el-radio-button>
              <el-radio-button label="year">年度</el-radio-button>
            </el-radio-group>
          </div>
          <div ref="comparisonChart" class="chart-content"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 收入分析 -->
    <el-row :gutter="16" class="chart-row">
      <!-- 收入结构分析 -->
      <el-col :xs="24" :lg="12">
        <div class="chart-container">
          <div class="chart-header">
            <h3>收入结构分析</h3>
            <el-cascader
              v-model="selectedStructure"
              :options="structureOptions"
              placeholder="选择结构"
              size="small"
              style="width: 180px"
            />
          </div>
          <div ref="structureChart" class="chart-content"></div>
        </div>
      </el-col>

      <!-- 收入预测分析 -->
      <el-col :xs="24" :lg="12">
        <div class="chart-container">
          <div class="chart-header">
            <h3>收入预测分析</h3>
            <el-select v-model="forecastPeriod" size="small" style="width: 120px">
              <el-option label="未来3个月" value="3m" />
              <el-option label="未来6个月" value="6m" />
              <el-option label="未来12个月" value="12m" />
            </el-select>
          </div>
          <div ref="forecastChart" class="chart-content"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 数据表格 -->
    <div class="table-container">
      <div class="table-header">
        <h3>收入合同明细</h3>
        <div class="table-actions">
          <el-input
            v-model="searchText"
            placeholder="搜索合同名称或客户"
            prefix-icon="Search"
            size="small"
            style="width: 200px; margin-right: 12px"
          />
          <el-button type="primary" size="small" @click="exportData">
            <el-icon><Download /></el-icon>导出
          </el-button>
          <el-button type="success" size="small" @click="batchConfirm">
            <el-icon><Check /></el-icon>批量确认
          </el-button>
          <el-button type="warning" size="small" @click="generateInvoice">
            <el-icon><Document /></el-icon>生成发票
          </el-button>
        </div>
      </div>
      <el-table
        :data="filteredTableData"
        style="width: 100%"
        :default-sort="{ prop: 'contractAmount', order: 'descending' }"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="contractCode" label="合同编号" width="120" />
        <el-table-column prop="contractName" label="合同名称" min-width="180" />
        <el-table-column prop="contractType" label="合同类型" width="100">
          <template #default="scope">
            <el-tag :type="getContractTypeTag(scope.row.contractType)">
              {{ scope.row.contractType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="customerName" label="客户名称" width="150" />
        <el-table-column prop="contractAmount" label="合同金额(万元)" width="130" sortable>
          <template #default="scope">
            {{ formatCurrency(scope.row.contractAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="receivedAmount" label="已收金额(万元)" width="130" sortable>
          <template #default="scope">
            {{ formatCurrency(scope.row.receivedAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="completionRate" label="完成率" width="100" sortable>
          <template #default="scope">
            <el-progress
              :percentage="scope.row.completionRate"
              :color="getCompletionRateColor(scope.row.completionRate)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="contractStatus" label="合同状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.contractStatus)">
              {{ scope.row.contractStatus }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="nextPaymentDate" label="下次收款日" width="120" sortable />
        <el-table-column prop="signDate" label="签订日期" width="120" sortable />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button type="text" size="small" @click="viewContractDetail(scope.row)">
              详情
            </el-button>
            <el-button
              type="text"
              size="small"
              @click="confirmIncome(scope.row)"
              :disabled="scope.row.contractStatus !== '执行中'"
            >
              确认
            </el-button>
            <el-button
              type="text"
              size="small"
              @click="remindPayment(scope.row)"
              :disabled="scope.row.contractStatus === '已完成'"
            >
              催款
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, Search, Check, Document } from '@element-plus/icons-vue'

// 响应式数据
const incomeTrendChart = ref<HTMLElement>()
const incomeTypeChart = ref<HTMLElement>()
const completionRateChart = ref<HTMLElement>()
const customerRankingChart = ref<HTMLElement>()
const comparisonChart = ref<HTMLElement>()
const structureChart = ref<HTMLElement>()
const forecastChart = ref<HTMLElement>()

const dateRange = ref<Date[]>([])
const selectedContractType = ref('all')
const currentPeriod = ref('month')
const rankingType = ref('amount')
const comparisonType = ref('month')
const selectedStructure = ref('')
const forecastPeriod = ref('6m')
const searchText = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const selectedContracts = ref<any[]>([])

// 时间周期选项
const periods = [
  { label: '月', value: 'month' },
  { label: '季', value: 'quarter' },
  { label: '年', value: 'year' }
]

// 收入结构选项
const structureOptions = [
  {
    value: 'byType',
    label: '按类型',
    children: [
      { value: 'sales', label: '销售收入' },
      { value: 'lease', label: '租赁收入' },
      { value: 'service', label: '服务收入' }
    ]
  },
  {
    value: 'byRegion',
    label: '按区域',
    children: [
      { value: 'north', label: '华北区域' },
      { value: 'east', label: '华东区域' },
      { value: 'south', label: '华南区域' }
    ]
  }
]

// 关键指标数据
const keyMetrics = ref([
  { key: 'totalIncome', title: '总收入金额', value: 3850000, change: 18.7, changeType: 'success', subtitle: '较上期' },
  { key: 'totalContracts', title: '合同总数', value: 234, change: 12.4, changeType: 'success', subtitle: '较上期' },
  { key: 'avgContractAmount', title: '平均合同金额', value: 16452, change: 5.8, changeType: 'success', subtitle: '较上期' },
  { key: 'completionRate', title: '平均完成率', value: 85.2, change: 3.2, changeType: 'success', subtitle: '%' }
])

// 表格数据
const tableData = ref([
  {
    contractCode: 'HT202401001',
    contractName: '商品房买卖合同-阳光花园一期',
    contractType: '销售合同',
    customerName: '张三',
    contractAmount: 28500,
    receivedAmount: 25650,
    completionRate: 90,
    contractStatus: '执行中',
    nextPaymentDate: '2024-04-15',
    signDate: '2024-01-15'
  },
  {
    contractCode: 'HT202401002',
    contractName: '写字楼租赁合同-商务中心',
    contractType: '租赁合同',
    customerName: '李四',
    contractAmount: 15600,
    receivedAmount: 15600,
    completionRate: 100,
    contractStatus: '已完成',
    nextPaymentDate: '-',
    signDate: '2024-02-20'
  },
  {
    contractCode: 'HT202401003',
    contractName: '物业管理服务合同-科技园区',
    contractType: '服务合同',
    customerName: '王五',
    contractAmount: 6800,
    receivedAmount: 3400,
    completionRate: 50,
    contractStatus: '执行中',
    nextPaymentDate: '2024-06-30',
    signDate: '2024-03-10'
  }
])

// 计算属性
const filteredTableData = computed(() => {
  let filtered = tableData.value

  if (searchText.value) {
    filtered = filtered.filter(item =>
      item.contractName.toLowerCase().includes(searchText.value.toLowerCase()) ||
      item.customerName.toLowerCase().includes(searchText.value.toLowerCase())
    )
  }

  if (selectedContractType.value !== 'all') {
    const typeMap: Record<string, string> = {
      'sales': '销售合同',
      'lease': '租赁合同',
      'service': '服务合同'
    }
    filtered = filtered.filter(item => item.contractType === typeMap[selectedContractType.value])
  }

  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value

  return filtered.slice(start, end)
})

// 工具函数
const formatCurrency = (amount: number): string => {
  return `¥${amount.toLocaleString('zh-CN')}`
}

const getContractTypeTag = (type: string): string => {
  const typeMap: Record<string, string> = {
    '销售合同': 'primary',
    '租赁合同': 'success',
    '服务合同': 'warning'
  }
  return typeMap[type] || 'info'
}

const getStatusTagType = (status: string): string => {
  const statusMap: Record<string, string> = {
    '执行中': 'primary',
    '已完成': 'success',
    '已终止': 'danger',
    '待确认': 'warning'
  }
  return statusMap[status] || 'info'
}

const getCompletionRateColor = (rate: number): string => {
  if (rate >= 90) return '#67C23A'
  if (rate >= 70) return '#E6A23C'
  return '#F56C6C'
}

// 图表初始化函数
const initIncomeTrendChart = () => {
  if (!incomeTrendChart.value) return

  const chart = echarts.init(incomeTrendChart.value)
  const factory = new SmartChartFactory()

  const trendData = {
    months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    plannedAmount: [3200, 3600, 4200, 4800, 5200, 5500, 5800, 5400, 5100, 4800, 4500, 4200],
    actualAmount: [3100, 3450, 4050, 4650, 4950, 5250, 5550, 5200, 4850, 4600, 4300, 4000],
    receivedAmount: [2900, 3250, 3850, 4400, 4700, 5000, 5300, 4950, 4600, 4350, 4050, 3750]
  }

  const option = factory.createSmartChart({
    scene: 'contract_income_trend',
    data: trendData,
    config: {
      title: '合同收入趋势分析',
      chartType: 'line',
      showDataLabels: false,
      responsive: true
    }
  })

  chart.setOption(option)

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(incomeTrendChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initIncomeTypeChart = () => {
  if (!incomeTypeChart.value) return

  const chart = echarts.init(incomeTypeChart.value)
  const factory = new SmartChartFactory()

  const incomeTypeData = [
    { name: '销售收入', value: 55, amount: 2117500 },
    { name: '租赁收入', value: 30, amount: 1155000 },
    { name: '服务收入', value: 12, amount: 462000 },
    { name: '其他收入', value: 3, amount: 115500 }
  ]

  const option = factory.createSmartChart({
    scene: 'contract_income_distribution',
    data: incomeTypeData,
    config: {
      title: '收入合同类型分布',
      chartType: 'pie',
      showLegend: true,
      responsive: true
    }
  })

  chart.setOption(option)

  // 添加点击事件
  chart.on('click', (params: any) => {
    ElMessage.success(`点击了 ${params.name}，收入金额: ${formatCurrency(params.data.amount)}`)
  })

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(incomeTypeChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initCompletionRateChart = () => {
  if (!completionRateChart.value) return

  const chart = echarts.init(completionRateChart.value)
  const factory = new SmartChartFactory()

  const completionData = {
    completionRate: 85.2,
    targetAmount: 4500000,
    actualAmount: 3850000,
    remainingAmount: 650000
  }

  const option = factory.createSmartChart({
    scene: 'income_completion_rate',
    data: completionData,
    config: {
      title: '收入目标完成率',
      responsive: true
    }
  })

  chart.setOption(option)

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(completionRateChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initCustomerRankingChart = () => {
  if (!customerRankingChart.value) return

  const chart = echarts.init(customerRankingChart.value)
  const factory = new SmartChartFactory()

  const customerData = {
    customers: ['张三', '李四', '王五', '赵六', '孙七'],
    amounts: [28500, 15600, 6800, 5200, 4800],
    counts: [3, 2, 1, 1, 1]
  }

  const option = factory.createSmartChart({
    scene: 'customer_income_ranking',
    data: customerData,
    config: {
      title: '客户收入排名',
      chartType: 'horizontalBar',
      responsive: true
    }
  })

  chart.setOption(option)

  // 监听排名类型变化
  watch(rankingType, (newType) => {
    const data = newType === 'amount' ? customerData.amounts : customerData.counts
    const unit = newType === 'amount' ? '万元' : '个'

    const newOption = {
      series: [{
        data: data,
        name: `收入${unit}`
      }],
      xAxis: {
        name: unit
      }
    }

    chart.setOption(newOption)
  })

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(customerRankingChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initComparisonChart = () => {
  if (!comparisonChart.value) return

  const chart = echarts.init(comparisonChart.value)
  const factory = new SmartChartFactory()

  const comparisonData = {
    periods: ['1月', '2月', '3月', '4月', '5月', '6月'],
    currentYear: [3100, 3450, 4050, 4650, 4950, 5250],
    lastYear: [2900, 3250, 3850, 4400, 4700, 5000],
    growth: [6.9, 6.2, 5.2, 5.7, 5.3, 5.0]
  }

  const option = factory.createSmartChart({
    scene: 'income_period_comparison',
    data: comparisonData,
    config: {
      title: '收入同期对比分析',
      chartType: 'line',
      dualAxis: true,
      responsive: true
    }
  })

  chart.setOption(option)

  // 监听对比类型变化
  watch(comparisonType, (newType) => {
    const periodMap = {
      month: ['1月', '2月', '3月', '4月', '5月', '6月'],
      quarter: ['Q1', 'Q2', 'Q3', 'Q4'],
      year: ['2021', '2022', '2023', '2024']
    }

    const newOption = {
      xAxis: {
        data: periodMap[newType]
      }
    }

    chart.setOption(newOption)
  })

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(comparisonChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initStructureChart = () => {
  if (!structureChart.value) return

  const chart = echarts.init(structureChart.value)
  const factory = new SmartChartFactory()

  const structureData = {
    categories: ['住宅销售', '商业销售', '写字楼租赁', '物业服务', '其他收入'],
    amounts: [1580000, 537500, 693000, 462000, 577500],
    proportions: [41.0, 14.0, 18.0, 12.0, 15.0]
  }

  const option = factory.createSmartChart({
    scene: 'income_structure_analysis',
    data: structureData,
    config: {
      title: '收入结构分析',
      chartType: 'pie',
      showLegend: true,
      responsive: true
    }
  })

  chart.setOption(option)

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(structureChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initForecastChart = () => {
  if (!forecastChart.value) return

  const chart = echarts.init(forecastChart.value)
  const factory = new SmartChartFactory()

  const forecastData = {
    months: ['7月', '8月', '9月', '10月', '11月', '12月'],
    historical: [4850, 4600, 4350, 4100, 3850, 3600],
    forecast: [5550, 5800, 6050, 6300, 6550, 6800],
    confidence: [300, 350, 400, 450, 500, 550]
  }

  const option = factory.createSmartChart({
    scene: 'income_forecast_analysis',
    data: forecastData,
    config: {
      title: '收入预测分析',
      chartType: 'line',
      showConfidence: true,
      responsive: true
    }
  })

  chart.setOption(option)

  // 监听预测周期变化
  watch(forecastPeriod, (newPeriod) => {
    const periodMap = {
      '3m': ['7月', '8月', '9月'],
      '6m': ['7月', '8月', '9月', '10月', '11月', '12月'],
      '12m': ['7月', '8月', '9月', '10月', '11月', '12月', '1月', '2月', '3月', '4月', '5月', '6月']
    }

    const newOption = {
      xAxis: {
        data: periodMap[newPeriod]
      }
    }

    chart.setOption(newOption)
  })

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(forecastChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

// 事件处理函数
const handleSelectionChange = (selection: any[]) => {
  selectedContracts.value = selection
}

const exportData = () => {
  const exportData = filteredTableData.value.map(item => ({
    '合同编号': item.contractCode,
    '合同名称': item.contractName,
    '合同类型': item.contractType,
    '客户名称': item.customerName,
    '合同金额': item.contractAmount,
    '已收金额': item.receivedAmount,
    '完成率': item.completionRate,
    '合同状态': item.contractStatus,
    '下次收款日': item.nextPaymentDate,
    '签订日期': item.signDate
  }))

  // 模拟导出功能
  const csvContent = "data:text/csv;charset=utf-8,"
    + Object.keys(exportData[0]).join(",") + "\n"
    + exportData.map(row => Object.values(row).join(",")).join("\n")

  const encodedUri = encodeURI(csvContent)
  const link = document.createElement("a")
  link.setAttribute("href", encodedUri)
  link.setAttribute("download", "收入合同数据.csv")
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  ElMessage.success('数据导出成功')
}

const batchConfirm = () => {
  if (selectedContracts.value.length === 0) {
    ElMessage.warning('请先选择要确认的合同')
    return
  }

  ElMessageBox.confirm(
    `确定要批量确认选中的 ${selectedContracts.value.length} 个合同吗？`,
    '批量确认确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('批量确认成功')
    // 模拟确认操作
    selectedContracts.value.forEach(contract => {
      const index = tableData.value.findIndex(item => item.contractCode === contract.contractCode)
      if (index !== -1) {
        tableData.value[index].contractStatus = '已完成'
        tableData.value[index].completionRate = 100
      }
    })
  }).catch(() => {
    ElMessage.info('已取消批量确认')
  })
}

const generateInvoice = () => {
  if (selectedContracts.value.length === 0) {
    ElMessage.warning('请先选择要生成发票的合同')
    return
  }

  ElMessageBox.confirm(
    `确定要为选中的 ${selectedContracts.value.length} 个合同生成发票吗？`,
    '生成发票确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    ElMessage.success('发票生成成功')
  }).catch(() => {
    ElMessage.info('已取消发票生成')
  })
}

const viewContractDetail = (row: any) => {
  ElMessage.info(`查看 ${row.contractName} 详情功能开发中...`)
}

const confirmIncome = (row: any) => {
  ElMessageBox.prompt('请输入确认收入金额', '收入确认', {
    confirmButtonText: '提交',
    cancelButtonText: '取消',
    inputPattern: /^[0-9]+$/,
    inputErrorMessage: '请输入有效的金额'
  }).then(({ value }) => {
    ElMessage.success(`收入确认成功，金额：${formatCurrency(Number(value))}`)
    // 更新完成率
    const index = tableData.value.findIndex(item => item.contractCode === row.contractCode)
    if (index !== -1) {
      const newReceivedAmount = tableData.value[index].receivedAmount + Number(value)
      const completionRate = Math.round((newReceivedAmount / tableData.value[index].contractAmount) * 100)
      tableData.value[index].receivedAmount = newReceivedAmount
      tableData.value[index].completionRate = Math.min(completionRate, 100)
      if (completionRate >= 100) {
        tableData.value[index].contractStatus = '已完成'
      }
    }
  }).catch(() => {
    ElMessage.info('已取消收入确认')
  })
}

const remindPayment = (row: any) => {
  ElMessageBox.confirm(
    `确定要向客户 ${row.customerName} 发送催款通知吗？`,
    '催款确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('催款通知已发送')
  }).catch(() => {
    ElMessage.info('已取消催款')
  })
}

// 生命周期
onMounted(async () => {
  await nextTick()

  const cleanupFunctions = [
    initIncomeTrendChart(),
    initIncomeTypeChart(),
    initCompletionRateChart(),
    initCustomerRankingChart(),
    initComparisonChart(),
    initStructureChart(),
    initForecastChart()
  ].filter(Boolean)

  // 清理函数
  return () => {
    cleanupFunctions.forEach(cleanup => cleanup && cleanup())
  }
})
</script>

<style scoped lang="scss">
.contract-income-dashboard {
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
      gap: 12px;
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
  .contract-income-dashboard {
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
    align-items: stretch;

    .el-input {
      width: 100% !important;
      margin-right: 0 !important;
    }
  }
}
</style>
