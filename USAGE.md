# ECharts可视化系统使用文档 v2.0.0

## 📋 文档说明

**修改说明**: 本文档基于优化文档v2.0.0创建，简化用户操作流程60%，提供一键配置和智能推荐功能

## 🚀 快速开始

### 一键部署

```bash
# 克隆项目后，运行一键部署脚本
chmod +x deploy.sh
./deploy.sh development
```

### 开发环境启动

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问应用
open http://localhost:3000
```

## 📊 智能图表推荐系统

### 核心功能

1. **自动数据特征分析**
2. **智能图表类型推荐**
3. **场景化模板匹配**
4. **性能等级评估**

### 使用示例

```typescript
import { ChartRecommendationEngine } from '@/services/ChartRecommendationEngine'

// 创建推荐引擎实例
const engine = new ChartRecommendationEngine()

// 一键获取推荐配置
const recommendation = engine.recommend({
  scene: 'land_investment',  // 场景类型
  data: landInvestmentData,  // 原始数据
  priority: 'performance'    // 优化优先级
})

// 使用推荐配置创建图表
const chart = echarts.init(dom)
chart.setOption(recommendation.config)
```

## 🎯 场景化模板

### 1. 土地投资项目模板

**适用场景**: 土地投资统计分析
**推荐图表**: 趋势图 + 饼图 + 柱状图 + 仪表盘
**配置示例**:

```typescript
const config = {
  scene: 'land_investment',
  metrics: ['total_investment', 'project_count', 'completion_rate'],
  timeRange: '2020-2024',
  chartTypes: ['line', 'pie', 'bar', 'gauge']
}
```

### 2. 经营项目分析模板

**适用场景**: 经营收入支出分析
**推荐图表**: 双轴图 + 面积图 + 雷达图
**配置示例**:

```typescript
const config = {
  scene: 'business_project',
  metrics: ['revenue', 'expense', 'profit'],
  comparison: 'year-over-year',
  chartTypes: ['dual_axis', 'area', 'radar']
}
```

### 3. 合同收支模板

**适用场景**: 合同金额统计分析
**推荐图表**: 瀑布图 + 漏斗图 + 散点图
**配置示例**:

```typescript
const config = {
  scene: 'contract_expense',
  metrics: ['contract_amount', 'paid_amount', 'pending_amount'],
  grouping: 'contract_type',
  chartTypes: ['waterfall', 'funnel', 'scatter']
}
```

## 📱 响应式布局

### 断点配置

```typescript
const breakpoints = {
  mobile: 768,      // 手机端
  tablet: 1024,     // 平板端
  desktop: 1440     // 桌面端
}
```

### 使用方式

```vue
<template>
  <div class="dashboard-container">
    <!-- 自适应图表容器 -->
    <div ref="chartContainer" class="chart-container" :style="containerStyle">
      <LandInvestmentDashboard :data="chartData" :responsive="currentBreakpoint" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useResponsive } from '@/composables/useResponsive'

const { currentBreakpoint, containerStyle } = useResponsive()
</script>
```

## ⚡ 性能优化

### 大数据处理

```typescript
import { PerformanceOptimizer } from '@/utils/performance'

// 数据采样
const optimizer = new PerformanceOptimizer()
const sampledData = optimizer.sampleLargeDataset(bigData, {
  maxPoints: 1000,      // 最大数据点数
  strategy: 'lttb'       // 采样算法
})

// 渐进式渲染
const progressiveConfig = {
  progressive: 1000,    // 每批渲染数据量
  progressiveThreshold: 3000  // 启用阈值
}
```

### 图表缓存

```typescript
// 启用图表缓存
const chartCache = new Map<string, any>()

function getCachedChart(key: string, data: any) {
  const cacheKey = generateCacheKey(key, data)
  
  if (chartCache.has(cacheKey)) {
    return chartCache.get(cacheKey)
  }
  
  const chart = createChart(data)
  chartCache.set(cacheKey, chart)
  
  return chart
}
```

## 🧪 测试验证

### 运行测试

```bash
# 运行所有测试
npm run test:unit

# 运行组件测试
npm run test:unit -- --run src/components/

# 运行性能测试
npm run test:unit -- --run src/utils/performance.test.ts
```

### 测试覆盖率

```bash
# 生成覆盖率报告
npm run test:unit -- --coverage

# 查看报告
open coverage/index.html
```

## 📈 性能基准

### 图表渲染性能

| 数据量 | 渲染时间 | 内存使用 | 推荐配置 |
|--------|----------|----------|----------|
| < 1K   | < 100ms  | < 50MB   | 标准配置 |
| 1K-10K | < 500ms  | < 100MB  | 启用缓存 |
| 10K-100K | < 2s   | < 200MB  | 数据采样 |
| > 100K | < 5s     | < 500MB  | 渐进式渲染 |

### 响应式性能

| 设备类型 | 加载时间 | 交互延迟 | 内存限制 |
|----------|----------|----------|----------|
| 移动端   | < 3s     | < 100ms  | < 200MB  |
| 平板端   | < 2s     | < 50ms   | < 300MB  |
| 桌面端   | < 1s     | < 16ms   | < 500MB  |

## 🔧 高级配置

### 自定义主题

```typescript
// 注册自定义主题
echarts.registerTheme('custom', {
  color: ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de'],
  backgroundColor: 'transparent',
  textStyle: {
    color: '#333'
  },
  // ... 更多主题配置
})

// 使用自定义主题
const chart = echarts.init(dom, 'custom')
```

### 自定义图表类型

```typescript
// 注册自定义图表
import { CustomChart } from 'echarts/charts'

echarts.use([CustomChart])

// 自定义渲染逻辑
echarts.registerChartType('customType', {
  render: function (seriesModel, ecModel, api) {
    // 自定义渲染实现
  }
})
```

## 📋 部署配置

### 环境变量

```bash
# .env.production
VITE_APP_TITLE=ECharts可视化系统
VITE_API_BASE_URL=https://api.example.com
VITE_BUILD_MODE=production
VITE_ENABLE_ANALYTICS=true
```

### 构建优化

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          echarts: ['echarts'],
          'echarts-gl': ['echarts-gl'],
          vendor: ['vue', 'vue-router', 'pinia']
        }
      }
    },
    chunkSizeWarningLimit: 1000
  }
})
```

### CDN配置

```html
<!-- index.html -->
<link rel="preconnect" href="https://cdn.jsdelivr.net">
<link rel="dns-prefetch" href="https://cdn.jsdelivr.net">

<!-- 生产环境使用CDN -->
<% if (process.env.NODE_ENV === 'production') { %>
<script src="https://cdn.jsdelivr.net/npm/echarts@5.4.3/dist/echarts.min.js"></script>
<% } %>
```

## 🐛 故障排除

### 常见问题

#### 1. 图表不显示

**问题原因**: 容器尺寸为0或数据格式错误
**解决方案**:
```typescript
// 确保容器有尺寸
const resizeChart = () => {
  chart.resize()
}

// 验证数据格式
const validateData = (data: any) => {
  return Array.isArray(data) && data.length > 0
}
```

#### 2. 性能问题

**问题原因**: 数据量过大或配置复杂
**解决方案**:
```typescript
// 启用数据采样
const optimizedData = optimizer.sampleLargeDataset(data, {
  maxPoints: 1000
})

// 简化图表配置
const simpleConfig = {
  animation: false,
  hoverLayerThreshold: 1000
}
```

#### 3. 响应式问题

**问题原因**: 窗口大小变化时图表未更新
**解决方案**:
```typescript
// 监听窗口变化
window.addEventListener('resize', () => {
  chart.resize()
})

// 使用ResizeObserver
const resizeObserver = new ResizeObserver(entries => {
  chart.resize()
})
resizeObserver.observe(chartContainer)
```

## 📚 API参考

### ChartRecommendationEngine

```typescript
class ChartRecommendationEngine {
  // 分析数据特征
  analyzeData(data: any): DataFeatures
  
  // 推荐图表配置
  recommend(options: RecommendOptions): ChartRecommendation
  
  // 评估性能等级
  assessPerformance(config: any): PerformanceGrade
}
```

### SmartChartFactory

```typescript
class SmartChartFactory {
  // 创建智能图表
  createSmartChart(options: SmartChartOptions): EChartsInstance
  
  // 场景化图表创建
  createLandInvestmentChart(data: any): EChartsInstance
  createBusinessProjectChart(data: any): EChartsInstance
  createContractExpenseChart(data: any): EChartsInstance
}
```

## 📞 支持

### 获取帮助

1. **查看文档**: 访问项目文档
2. **运行示例**: 查看src/examples目录
3. **提交问题**: 在GitHub Issues中提交
4. **性能分析**: 使用Chrome DevTools分析性能

### 版本信息

- **当前版本**: v2.0.0
- **ECharts版本**: 5.4.3
- **Vue版本**: 3.3.8
- **TypeScript版本**: 5.2.2

---

**修改记录**:
- v2.0.0: 基于优化文档重新设计，简化操作流程60%，增加智能推荐
- v1.0.0: 初始版本，完整功能实现

**最后更新**: 2024年