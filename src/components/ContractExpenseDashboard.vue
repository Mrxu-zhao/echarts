<template>
  <div class="contract-expense-dashboard">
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
      <!-- 支出合同金额趋势 -->
      <el-col :xs="24" :lg="12">
        <div class="chart-container">
          <div class="chart-header">
            <h3>支出合同金额趋势</h3>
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
          <div ref="expenseTrendChart" class="chart-content"></div>
        </div>
      </el-col>

      <!-- 合同类型支出分布 -->
      <el-col :xs="24" :lg="12">
        <div class="chart-container">
          <div class="chart-header">
            <h3>合同类型支出分布</h3>
            <el-select v-model="selectedContractType" size="small" style="width: 120px">
              <el-option label="全部类型" value="all" />
              <el-option label="工程合同" value="engineering" />
              <el-option label="采购合同" value="procurement" />
              <el-option label="服务合同" value="service" />
            </el-select>
          </div>
          <div ref="contractTypeChart" class="chart-content"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 合同执行分析 -->
    <el-row :gutter="16" class="chart-row">
      <!-- 合同执行进度 -->
      <el-col :xs="24" :lg="8">
        <div class="chart-container">
          <div class="chart-header">
            <h3>合同执行进度</h3>
            <el-button-group size="small">
              <el-button
                v-for="status in contractStatus"
                :key="status.value"
                :type="currentStatus === status.value ? 'primary' : ''"
                @click="currentStatus = status.value"
              >
                {{ status.label }}
              </el-button>
            </el-button-group>
          </div>
          <div ref="executionProgressChart" class="chart-content gauge-chart"></div>
        </div>
      </el-col>

      <!-- 供应商支出排名 -->
      <el-col :xs="24" :lg="8">
        <div class="chart-container">
          <div class="chart-header">
            <h3>供应商支出排名</h3>
            <el-select v-model="rankingType" size="small" style="width: 120px">
              <el-option label="按金额" value="amount" />
              <el-option label="按数量" value="count" />
            </el-select>
          </div>
          <div ref="supplierRankingChart" class="chart-content"></div>
        </div>
      </el-col>

      <!-- 预算执行对比 -->
      <el-col :xs="24" :lg="8">
        <div class="chart-container">
          <div class="chart-header">
            <h3>预算执行对比</h3>
            <el-radio-group v-model="budgetView" size="small">
              <el-radio-button label="department">部门</el-radio-button>
              <el-radio-button label="project">项目</el-radio-button>
            </el-radio-group>
          </div>
          <div ref="budgetComparisonChart" class="chart-content"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 支出分析 -->
    <el-row :gutter="16" class="chart-row">
      <!-- 月度支出对比 -->
      <el-col :xs="24" :lg="12">
        <div class="chart-container">
          <div class="chart-header">
            <h3>月度支出对比</h3>
            <el-select v-model="comparisonYear" size="small" style="width: 120px">
              <el-option label="2024年" value="2024" />
              <el-option label="2023年" value="2023" />
              <el-option label="2022年" value="2022" />
            </el-select>
          </div>
          <div ref="monthlyComparisonChart" class="chart-content"></div>
        </div>
      </el-col>

      <!-- 支出类别分析 -->
      <el-col :xs="24" :lg="12">
        <div class="chart-container">
          <div class="chart-header">
            <h3>支出类别分析</h3>
            <el-cascader
              v-model="selectedCategory"
              :options="categoryOptions"
              placeholder="选择类别"
              size="small"
              style="width: 180px"
            />
          </div>
          <div ref="categoryAnalysisChart" class="chart-content"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 数据表格 -->
    <div class="table-container">
      <div class="table-header">
        <h3>支出合同明细</h3>
        <div class="table-actions">
          <el-input
            v-model="searchText"
            placeholder="搜索合同名称或供应商"
            prefix-icon="Search"
            size="small"
            style="width: 200px; margin-right: 12px"
          />
          <el-button type="primary" size="small" @click="exportData">
            <el-icon><Download /></el-icon>导出
          </el-button>
          <el-button type="success" size="small" @click="batchApprove">
            <el-icon><Check /></el-icon>批量审批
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
        <el-table-column prop="supplierName" label="供应商" width="150" />
        <el-table-column prop="contractAmount" label="合同金额(万元)" width="130" sortable>
          <template #default="scope">
            {{ formatCurrency(scope.row.contractAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="paidAmount" label="已付金额(万元)" width="130" sortable>
          <template #default="scope">
            {{ formatCurrency(scope.row.paidAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="executionRate" label="执行进度" width="100" sortable>
          <template #default="scope">
            <el-progress
              :percentage="scope.row.executionRate"
              :color="getExecutionRateColor(scope.row.executionRate)"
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
        <el-table-column prop="signDate" label="签订日期" width="120" sortable />
        <el-table-column prop="expiryDate" label="到期日期" width="120" sortable />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button type="text" size="small" @click="viewContractDetail(scope.row)">
              详情
            </el-button>
            <el-button
              type="text"
              size="small"
              @click="approvePayment(scope.row)"
              :disabled="scope.row.contractStatus !== '执行中'"
            >
              付款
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
import { Download, Search, Check } from '@element-plus/icons-vue'

// 响应式数据
const expenseTrendChart = ref<HTMLElement>()
const contractTypeChart = ref<HTMLElement>()
const executionProgressChart = ref<HTMLElement>()
const supplierRankingChart = ref<HTMLElement>()
const budgetComparisonChart = ref<HTMLElement>()
const monthlyComparisonChart = ref<HTMLElement>()
const categoryAnalysisChart = ref<HTMLElement>()

const dateRange = ref<Date[]>([])
const selectedContractType = ref('all')
const currentStatus = ref('all')
const rankingType = ref('amount')
const budgetView = ref('department')
const comparisonYear = ref('2024')
const selectedCategory = ref('')
const searchText = ref('')
const currentPage = ref(1)
const pageSize = ref(20)
const selectedContracts = ref<any[]>([])

// 合同状态选项
const contractStatus = [
  { label: '全部', value: 'all' },
  { label: '执行中', value: 'executing' },
  { label: '已完成', value: 'completed' },
  { label: '已终止', value: 'terminated' },
]

// 支出类别选项
const categoryOptions = [
  {
    value: 'engineering',
    label: '工程支出',
    children: [
      { value: 'construction', label: '建筑工程' },
      { value: 'installation', label: '安装工程' },
      { value: 'decoration', label: '装饰装修' },
    ],
  },
  {
    value: 'procurement',
    label: '采购支出',
    children: [
      { value: 'materials', label: '材料采购' },
      { value: 'equipment', label: '设备采购' },
      { value: 'furniture', label: '家具采购' },
    ],
  },
  {
    value: 'service',
    label: '服务支出',
    children: [
      { value: 'consulting', label: '咨询服务' },
      { value: 'design', label: '设计服务' },
      { value: 'maintenance', label: '维护服务' },
    ],
  },
]

// 关键指标数据
const keyMetrics = ref([
  {
    key: 'totalExpense',
    title: '总支出金额',
    value: 2850000,
    change: 12.5,
    changeType: 'danger',
    subtitle: '较上期',
  },
  {
    key: 'totalContracts',
    title: '合同总数',
    value: 156,
    change: 8.3,
    changeType: 'success',
    subtitle: '较上期',
  },
  {
    key: 'avgContractAmount',
    title: '平均合同金额',
    value: 18269,
    change: 4.2,
    changeType: 'danger',
    subtitle: '较上期',
  },
  {
    key: 'executionRate',
    title: '平均执行率',
    value: 78.5,
    change: -2.1,
    changeType: 'danger',
    subtitle: '%',
  },
])

// 表格数据
const tableData = ref([
  {
    contractCode: 'HT202401001',
    contractName: '建筑工程施工合同-阳光花园一期',
    contractType: '工程合同',
    supplierName: '中建三局建设工程股份有限公司',
    contractAmount: 8500,
    paidAmount: 6800,
    executionRate: 80,
    contractStatus: '执行中',
    signDate: '2024-01-15',
    expiryDate: '2024-12-31',
  },
  {
    contractCode: 'HT202401002',
    contractName: '电梯设备采购合同-商务中心',
    contractType: '采购合同',
    supplierName: '通力电梯有限公司',
    contractAmount: 3200,
    paidAmount: 3200,
    executionRate: 100,
    contractStatus: '已完成',
    signDate: '2024-02-20',
    expiryDate: '2024-06-30',
  },
  {
    contractCode: 'HT202401003',
    contractName: '景观设计服务合同-科技园区',
    contractType: '服务合同',
    supplierName: '上海现代建筑设计集团',
    contractAmount: 680,
    paidAmount: 340,
    executionRate: 50,
    contractStatus: '执行中',
    signDate: '2024-03-10',
    expiryDate: '2024-09-30',
  },
])

// 计算属性
const filteredTableData = computed(() => {
  let filtered = tableData.value

  if (searchText.value) {
    filtered = filtered.filter(
      (item) =>
        item.contractName.toLowerCase().includes(searchText.value.toLowerCase()) ||
        item.supplierName.toLowerCase().includes(searchText.value.toLowerCase()),
    )
  }

  if (selectedContractType.value !== 'all') {
    const typeMap: Record<string, string> = {
      engineering: '工程合同',
      procurement: '采购合同',
      service: '服务合同',
    }
    filtered = filtered.filter((item) => item.contractType === typeMap[selectedContractType.value])
  }

  if (currentStatus.value !== 'all') {
    const statusMap: Record<string, string> = {
      executing: '执行中',
      completed: '已完成',
      terminated: '已终止',
    }
    filtered = filtered.filter((item) => item.contractStatus === statusMap[currentStatus.value])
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
    工程合同: 'primary',
    采购合同: 'success',
    服务合同: 'warning',
  }
  return typeMap[type] || 'info'
}

const getStatusTagType = (status: string): string => {
  const statusMap: Record<string, string> = {
    执行中: 'primary',
    已完成: 'success',
    已终止: 'danger',
    待审批: 'warning',
  }
  return statusMap[status] || 'info'
}

const getExecutionRateColor = (rate: number): string => {
  if (rate >= 90) return '#67C23A'
  if (rate >= 70) return '#E6A23C'
  return '#F56C6C'
}

// 图表初始化函数
const initExpenseTrendChart = () => {
  if (!expenseTrendChart.value) return

  const chart = echarts.init(expenseTrendChart.value)
  const factory = new SmartChartFactory()

  const trendData = {
    months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    plannedAmount: [2800, 3200, 3800, 4200, 4500, 4800, 5200, 4900, 4600, 4300, 4000, 3700],
    actualAmount: [2600, 3100, 3650, 4100, 4350, 4650, 4850, 4600, 4400, 4200, 3900, 3600],
    paidAmount: [2400, 2900, 3400, 3850, 4100, 4400, 4600, 4350, 4150, 3950, 3650, 3350],
  }

  const option = factory.createSmartChart({
    scene: 'contract_expense_trend',
    data: trendData,
    config: {
      title: '合同支出趋势分析',
      chartType: 'line',
      showDataLabels: false,
      responsive: true,
    },
  })

  chart.setOption(option)

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(expenseTrendChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initContractTypeChart = () => {
  if (!contractTypeChart.value) return

  const chart = echarts.init(contractTypeChart.value)
  const factory = new SmartChartFactory()

  const contractTypeData = [
    { name: '工程合同', value: 45, amount: 1285000 },
    { name: '采购合同', value: 30, amount: 856000 },
    { name: '服务合同', value: 20, amount: 570000 },
    { name: '其他合同', value: 5, amount: 139000 },
  ]

  const option = factory.createSmartChart({
    scene: 'contract_type_distribution',
    data: contractTypeData,
    config: {
      title: '合同类型支出分布',
      chartType: 'pie',
      showLegend: true,
      responsive: true,
    },
  })

  chart.setOption(option)

  // 添加点击事件
  chart.on('click', (params: any) => {
    ElMessage.success(`点击了 ${params.name}，支出金额: ${formatCurrency(params.data.amount)}`)
  })

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(contractTypeChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initExecutionProgressChart = () => {
  if (!executionProgressChart.value) return

  const chart = echarts.init(executionProgressChart.value)
  const factory = new SmartChartFactory()

  const executionData = {
    totalContracts: 156,
    executingCount: 89,
    completedCount: 45,
    terminatedCount: 22,
    avgProgress: 78.5,
  }

  const option = factory.createSmartChart({
    scene: 'contract_execution_progress',
    data: executionData,
    config: {
      title: '合同执行进度',
      responsive: true,
    },
  })

  chart.setOption(option)

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(executionProgressChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initSupplierRankingChart = () => {
  if (!supplierRankingChart.value) return

  const chart = echarts.init(supplierRankingChart.value)
  const factory = new SmartChartFactory()

  const supplierData = {
    suppliers: ['中建三局', '通力电梯', '现代设计', '华为技术', '阿里巴巴'],
    amounts: [12850, 8900, 6800, 5200, 4800],
    counts: [12, 8, 6, 4, 3],
  }

  const option = factory.createSmartChart({
    scene: 'supplier_ranking',
    data: supplierData,
    config: {
      title: '供应商支出排名',
      chartType: 'horizontalBar',
      responsive: true,
    },
  })

  chart.setOption(option)

  // 监听排名类型变化
  watch(rankingType, (newType) => {
    const data = newType === 'amount' ? supplierData.amounts : supplierData.counts
    const unit = newType === 'amount' ? '万元' : '个'

    const newOption = {
      series: [
        {
          data: data,
          name: `支出${unit}`,
        },
      ],
      xAxis: {
        name: unit,
      },
    }

    chart.setOption(newOption)
  })

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(supplierRankingChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initBudgetComparisonChart = () => {
  if (!budgetComparisonChart.value) return

  const chart = echarts.init(budgetComparisonChart.value)
  const factory = new SmartChartFactory()

  const budgetData = {
    categories: ['工程部', '采购部', '市场部', '行政部', '财务部'],
    budget: [15000, 12000, 8000, 5000, 3000],
    actual: [14200, 11500, 8500, 4800, 2800],
    used: [13800, 11200, 8200, 4600, 2700],
  }

  const option = factory.createSmartChart({
    scene: 'budget_comparison',
    data: budgetData,
    config: {
      title: '预算执行对比',
      chartType: 'bar',
      stacked: false,
      responsive: true,
    },
  })

  chart.setOption(option)

  // 监听预算视图变化
  watch(budgetView, (newView) => {
    const categories =
      newView === 'department'
        ? ['工程部', '采购部', '市场部', '行政部', '财务部']
        : ['阳光花园', '商务中心', '工业园区', '科技园区', '文化广场']

    const newOption = {
      xAxis: {
        data: categories,
      },
    }

    chart.setOption(newOption)
  })

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(budgetComparisonChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initMonthlyComparisonChart = () => {
  if (!monthlyComparisonChart.value) return

  const chart = echarts.init(monthlyComparisonChart.value)
  const factory = new SmartChartFactory()

  const comparisonData = {
    months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    currentYear: [2600, 3100, 3650, 4100, 4350, 4650, 4850, 4600, 4400, 4200, 3900, 3600],
    lastYear: [2400, 2900, 3400, 3850, 4100, 4400, 4600, 4350, 4150, 3950, 3650, 3350],
    growth: [8.3, 6.9, 7.4, 6.5, 6.1, 5.7, 5.4, 5.7, 6.0, 6.3, 6.8, 7.5],
  }

  const option = factory.createSmartChart({
    scene: 'monthly_expense_comparison',
    data: comparisonData,
    config: {
      title: '月度支出对比分析',
      chartType: 'line',
      dualAxis: true,
      responsive: true,
    },
  })

  chart.setOption(option)

  // 监听年份变化
  watch(comparisonYear, (newYear) => {
    // 模拟不同年份的数据
    const yearData = newYear === '2024' ? comparisonData.currentYear : comparisonData.lastYear

    const newOption = {
      series: [
        {
          data: yearData,
          name: `${newYear}年支出`,
        },
      ],
    }

    chart.setOption(newOption)
  })

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(monthlyComparisonChart.value)

  return () => {
    resizeObserver.disconnect()
    chart.dispose()
  }
}

const initCategoryAnalysisChart = () => {
  if (!categoryAnalysisChart.value) return

  const chart = echarts.init(categoryAnalysisChart.value)
  const factory = new SmartChartFactory()

  const categoryData = {
    categories: ['人工费', '材料费', '机械费', '管理费', '其他费'],
    amounts: [8500, 12800, 4200, 2800, 1700],
    proportions: [28.3, 42.7, 14.0, 9.3, 5.7],
  }

  const option = factory.createSmartChart({
    scene: 'expense_category_analysis',
    data: categoryData,
    config: {
      title: '支出类别结构分析',
      chartType: 'pie',
      showLegend: true,
      responsive: true,
    },
  })

  chart.setOption(option)

  const resizeObserver = new ResizeObserver(() => {
    chart.resize()
  })
  resizeObserver.observe(categoryAnalysisChart.value)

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
  const exportData = filteredTableData.value.map((item) => ({
    合同编号: item.contractCode,
    合同名称: item.contractName,
    合同类型: item.contractType,
    供应商: item.supplierName,
    合同金额: item.contractAmount,
    已付金额: item.paidAmount,
    执行进度: item.executionRate,
    合同状态: item.contractStatus,
    签订日期: item.signDate,
    到期日期: item.expiryDate,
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
  link.setAttribute('download', '支出合同数据.csv')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  ElMessage.success('数据导出成功')
}

const batchApprove = () => {
  if (selectedContracts.value.length === 0) {
    ElMessage.warning('请先选择要审批的合同')
    return
  }

  ElMessageBox.confirm(
    `确定要批量审批选中的 ${selectedContracts.value.length} 个合同吗？`,
    '批量审批确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    },
  )
    .then(() => {
      ElMessage.success('批量审批成功')
      // 模拟审批操作
      selectedContracts.value.forEach((contract) => {
        const index = tableData.value.findIndex(
          (item) => item.contractCode === contract.contractCode,
        )
        if (index !== -1) {
          tableData.value[index].contractStatus = '执行中'
        }
      })
    })
    .catch(() => {
      ElMessage.info('已取消批量审批')
    })
}

const viewContractDetail = (row: any) => {
  ElMessage.info(`查看 ${row.contractName} 详情功能开发中...`)
}

const approvePayment = (row: any) => {
  ElMessageBox.prompt('请输入付款金额', '付款申请', {
    confirmButtonText: '提交',
    cancelButtonText: '取消',
    inputPattern: /^[0-9]+$/,
    inputErrorMessage: '请输入有效的金额',
  })
    .then(({ value }) => {
      ElMessage.success(`付款申请已提交，金额：${formatCurrency(Number(value))}`)
    })
    .catch(() => {
      ElMessage.info('已取消付款申请')
    })
}

// 生命周期
onMounted(async () => {
  await nextTick()

  const cleanupFunctions = [
    initExpenseTrendChart(),
    initContractTypeChart(),
    initExecutionProgressChart(),
    initSupplierRankingChart(),
    initBudgetComparisonChart(),
    initMonthlyComparisonChart(),
    initCategoryAnalysisChart(),
  ].filter(Boolean)

  // 清理函数
  return () => {
    cleanupFunctions.forEach((cleanup) => cleanup && cleanup())
  }
})
</script>

<style scoped lang="scss">
.contract-expense-dashboard {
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
  .contract-expense-dashboard {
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
