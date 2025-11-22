# ECharts可视化实现方案

版本：v1.0  
最后更新：2025-11-22

## 项目背景
- 目标：构建基于 Vue3 + ECharts 的数据统计分析平台，覆盖土地项目投资汇总、合同金额汇总，以及经营项目（租赁、销售）统计，满足多项目、多时间维度的汇总分析与可视化展示。
- 业务需求：
  - 一级菜单：数据统计
  - 二级菜单：土地项目统计、经营项目统计
  - 三级/四级：
    - 土地项目统计：土地项目投资汇总、合同金额汇总（支出类/收入类 Tab）
    - 经营项目统计：租赁项目统计、销售统计（按租/售类别，按月/季度/年维度）

## 技术实现

### 技术架构
- 框架：Vue 3 + TypeScript + Vite
- UI组件：Element Plus
- 路由：Vue Router（推荐 `createWebHashHistory`，保证直链与静态部署兼容）
- 可视化：ECharts 5.x
- 状态管理：Pinia
- 目录约定：
  - `src/views` 页面视图
  - `src/components` 图表与仪表盘组件
  - `src/services` 数据处理与图表工厂
  - `src/utils` 格式化与通用函数
  - `src/composables` 响应式逻辑

### 页面规划与图表设计
- 导航结构：
  - `/#/` 欢迎页与模块入口
  - `/#/land-investment` 土地项目投资汇总
  - `/#/contract-analysis` 合同金额汇总（Tab：支出类/收入类）
  - `/#/business-project` 经营项目统计（租赁/销售维度切换或子路由）

- 土地项目统计：
  - 投资汇总（费用类型：拿地成本测算、目标成本测算、项目预算、过程计量支付、项目结算、其他）
    - 图表：堆叠柱状图（各费用类型占比）+ 趋势折线图（总投资额）
    - 维度切换：月/季/年
    - 项目选择：单项目/多项目
    - 交互：多选项目、维度单选、图例切换、提示框显示分类值
  - 合同分摊汇总
    - 合同总额按项目分摊（支出/收入），支持月/季/年
    - 图表：双轴图（柱：合同总额分摊；线：累计执行额或完成进度），或堆叠柱展示各项目分摊

- 合同金额汇总：
  - Tab：支出类
    - 图表：并列柱状图（合同支出金额 vs 实际支出金额）
    - 维度：月/季/年；项目多选
    - 交互：筛选合同类型（工程/采购/服务）、日期范围、导出
  - Tab：收入类
    - 图表：并列柱状图（应收金额 vs 实收金额）
    - 维度：月/季/年；项目多选
    - 交互：日期范围、合同类型筛选、导出

- 经营项目统计：
  - 租赁项目按分租与整租进行统计
    - 指标卡：总面积、已租面积、总资源数量、已租资源数量、出租率、空置率
    - 出租率定义：
      - 断面出租率：当天汇总已租总面积 / 项目总租赁面积（支持单/多项目）
      - 平均出租率：已租总面积 / 项目总租赁面积（年为统计口径，细化到月）
    - 图表：
      - 趋势图（月/季/年）：已租面积、租金总额、已收租金、资金回笼率
      - 分布图：分租/整租的面积与租金分布（堆叠柱）
    - 交互：项目多选、租/售类别切换、维度切换
  - 销售项目：
    - 指标卡：总资源数、总面积、已销售资源数、已售资源总面积、已售总金额
    - 图表：
      - 趋势柱状图或面积图：已售面积与金额月度趋势
      - 饼图：资源类型分布
    - 交互：项目多选、维度切换（月/季/年）

### 数据格式与处理
- 通用时间维度
  - `timeGranularity`: `month | quarter | year`
  - `timeKey`: `YYYY-MM` / `YYYY-Qx` / `YYYY`
- 通用项目维度
  - `projects`: 字符串数组，项目标识

- 土地投资汇总数据格式
```json
{
  "timeGranularity": "month",
  "items": [
    {
      "time": "2025-01",
      "totalInvestment": 25000,
      "categories": [
        { "name": "拿地成本测算", "value": 8000 },
        { "name": "目标成本测算", "value": 4000 },
        { "name": "项目预算", "value": 6000 },
        { "name": "过程计量支付", "value": 4000 },
        { "name": "项目结算", "value": 2000 },
        { "name": "其他", "value": 1000 }
      ]
    }
  ],
  "projects": ["A项目", "B项目"]
}
```

- 合同分摊汇总数据格式
```json
{
  "timeGranularity": "quarter",
  "items": [
    {
      "time": "2025-Q1",
      "expense": { "contractTotal": 12000, "actualPaid": 9500 },
      "income":  { "receivable": 15000, "received": 12000 },
      "byProject": [
        { "projectId": "A", "expense": 6000, "income": 8000 },
        { "projectId": "B", "expense": 6000, "income": 7000 }
      ]
    }
  ]
}
```

- 租赁统计数据格式
```json
{
  "timeGranularity": "month",
  "projects": ["P1", "P2"],
  "summary": {
    "totalArea": 100000,
    "leasedArea": 75000,
    "totalResources": 500,
    "leasedResources": 380,
    "sectionalOccupancy": 0.75,
    "averageOccupancy": 0.72
  },
  "leasing": {
    "mode": "sublease",
    "items": [
      { "time": "2025-01", "leasedArea": 6200, "rentTotal": 300, "rentReceived": 250, "recoveryRate": 0.83 }
    ]
  }
}
```

- 销售统计数据格式
```json
{
  "timeGranularity": "month",
  "projects": ["S1", "S2"],
  "summary": {
    "totalResources": 800,
    "totalArea": 120000,
    "soldResources": 420,
    "soldArea": 68000,
    "soldAmount": 38000
  },
  "items": [
    { "time": "2025-01", "soldArea": 5800, "soldAmount": 3200 }
  ],
  "typeDistribution": [
    { "type": "住宅", "count": 300, "area": 42000, "amount": 22000 },
    { "type": "商业", "count": 120, "area": 18000, "amount": 12000 }
  ]
}
```

- 数据处理逻辑
  - 时间聚合：原始交易明细按月份聚合，再按季度/年度汇总
  - 合同分摊：从合同系统同步合同总额（支出/收入），按分摊比例映射到项目维度；支持累计与区间统计
  - 出租率计算：
    - 断面出租率：某日已租总面积 / 项目总租赁面积
    - 平均出租率：年度累计已租面积 / 年度总租赁面积（细化到月）
  - 多项目合并：多项目汇总采用加总合并，不做项目对比

### 图表交互与响应式方案
- 交互设计：
  - 时间维度切换：单选（月/季/年）
  - 项目选择：多选
  - Tab 切换：支出类/收入类
  - 合同类型筛选：工程/采购/服务
  - 日期范围：起止选择
  - 数据导出：CSV
  - Tooltip：显示分项与总额；Legend：开关系列
- 响应式布局：
  - 使用 CSS Grid/Flex 组合，断点在 `768px`、`1024px`，移动端单列，桌面端多列
  - 图表自适应：监听容器尺寸变化调用 `chart.resize()`

### Vue3 页面与图表组件骨架
- 页面示例：合同金额汇总（支出/收入 Tab）
```vue
<template>
  <el-tabs v-model="activeTab" type="card">
    <el-tab-pane label="支出类合同" name="expense">
      <ExpenseChart :data="expenseData" :granularity="granularity" :projects="projects" />
    </el-tab-pane>
    <el-tab-pane label="收入类合同" name="income">
      <IncomeChart :data="incomeData" :granularity="granularity" :projects="projects" />
    </el-tab-pane>
  </el-tabs>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import ExpenseChart from '@/components/charts/ExpenseChart.vue'
import IncomeChart from '@/components/charts/IncomeChart.vue'
const activeTab = ref('expense')
const granularity = ref<'month'|'quarter'|'year'>('month')
const projects = ref<string[]>([])
const expenseData = ref<any>([])
const incomeData = ref<any>([])
</script>
```

- ECharts 封装组件示例
```vue
<template>
  <div ref="el" style="width:100%;height:360px;"></div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import * as echarts from 'echarts'
const props = defineProps<{ data: any; config?: any }>()
const el = ref<HTMLElement>()
let chart: echarts.ECharts | null = null

function render() {
  if (!chart || !props.data) return
  const option = { /* 根据 props.data 组装 */ }
  chart.setOption(option, { notMerge: true, lazyUpdate: true })
}

onMounted(() => {
  chart = echarts.init(el.value!)
  render()
})

watch(() => props.data, render, { deep: true })
onUnmounted(() => { chart?.dispose() })
</script>
```

## 开发规范

### 组件封装标准
- 统一基础图表组件 `BaseChart.vue`
  - Props：`data`, `config`, `theme`, `loading`
  - 事件：`onReady(chart)`, `onClick(params)`
  - 生命周期：`init` → `setOption` → `resize` → `dispose`
- 场景工厂：`SmartChartFactory`
  - 输入：`scene`, `data`, `config`
  - 输出：`option`
  - 场景枚举：`land_investment`, `contract_expense`, `contract_income`, `leasing_stats`, `sales_stats`

### 样式统一规范
- 色板：`#5470c6`, `#91cc75`, `#fac858`, `#ee6666`, `#73c0de`, `#3ba272`
- 字体与字号：系统字体族，标题 16–20，图例/轴标签 12–14
- 轴与网格：最少化网格线，轴标签格式化（千分位、货币单位）
- Tooltip：统一数值格式与单位显示

### 性能优化
- 路由级代码分割与按需加载
- 数据懒加载与分页（表格）
- ECharts：
  - 大数据采样（`sampling`）
  - 渐进式渲染（`progressive`）
  - `setOption` 使用 `notMerge` 与 `lazyUpdate`
- 事件节流与 `ResizeObserver` 监听
- 计算结果缓存与最小化深度 watch
- 仅在容器可见时初始化图表

## 测试验证

### 功能点验证
- 土地投资汇总：
  - 费用类型堆叠与合计一致
  - 时间维度切换正确
  - 多项目合并正确
- 合同金额汇总：
  - 支出类：合同支出 vs 实际支出一致性
  - 收入类：应收 vs 实收一致性
  - 合同类型筛选与日期范围生效
- 经营项目：
  - 租赁：断面/平均出租率计算正确
  - 销售：总资源、已售面积、已售金额统计正确
- 交互：
  - Tooltip、Legend、Tab、导出
  - 响应式布局与图表自适应

### 测试数据样例
```js
const sampleLandInvestment = {
  timeGranularity: 'month',
  items: [
    { time: '2025-01', totalInvestment: 25000, categories: [
      { name: '拿地成本测算', value: 8000 },
      { name: '目标成本测算', value: 4000 },
      { name: '项目预算', value: 6000 },
      { name: '过程计量支付', value: 4000 },
      { name: '项目结算', value: 2000 },
      { name: '其他', value: 1000 }
    ] }
  ],
  projects: ['A项目','B项目']
}

const sampleContractExpense = {
  timeGranularity: 'quarter',
  items: [
    { time: '2025-Q1', expense: { contractTotal: 12000, actualPaid: 9500 } }
  ]
}

const sampleLeasing = {
  timeGranularity: 'month',
  projects: ['P1','P2'],
  summary: { totalArea: 100000, leasedArea: 75000, totalResources: 500, leasedResources: 380, sectionalOccupancy: 0.75, averageOccupancy: 0.72 },
  leasing: { mode: 'sublease', items: [{ time: '2025-01', leasedArea: 6200, rentTotal: 300, rentReceived: 250, recoveryRate: 0.83 }] }
}

const sampleSales = {
  timeGranularity: 'month',
  projects: ['S1','S2'],
  summary: { totalResources: 800, totalArea: 120000, soldResources: 420, soldArea: 68000, soldAmount: 38000 },
  items: [{ time: '2025-01', soldArea: 5800, soldAmount: 3200 }]
}
```

### 验收标准
- 指标计算与图表展示一致且无逻辑偏差（抽样检查 5 个时间点）
- 交互操作在 200ms 内响应
- 大数据场景下图表渲染在 1.5s 内完成（1e5 数据采样）
- 页面在移动端与桌面端均布局合理，无断裂

## 部署说明

### 资源加载方案
- Vite 构建产出按路由与场景拆分，图表组件独立 chunk
- ECharts 按需引入系列与组件，减少包体积
- 可选 CDN 回退（网络环境复杂时）

### 兼容性处理
- 路由使用 `hash` 模式，保证静态服务器直链兼容
- 针对浏览器扩展导致的 `runtime.lastError`：
  - 在应用层忽略扩展类错误，不影响页面渲染
  - 建议使用隐身模式或禁用扩展进行验收

### 异常处理机制
- 全局错误处理（`app.config.errorHandler`）记录错误并展示占位提示
- `Suspense` Fallback 提供加载占位，避免组件加载阶段黑屏
- 路由兜底重定向，防止未匹配路径导致空白
- 图表容器可见性检测与防御初始化

---

本方案覆盖从页面结构、图表类型选型、数据格式与处理、交互与响应式、组件封装与性能优化，到测试与部署的完整链路，开发可按上述结构直接落地实现并迭代。