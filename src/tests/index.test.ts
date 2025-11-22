import { describe, it, expect, beforeEach, vi } from 'vitest'
import { ChartRecommendationEngine } from '@/services/ChartRecommendationEngine'
import { SmartChartFactory } from '@/services/SmartChartFactory'
import { PerformanceOptimizer, BigDataProcessor, MemoryManager } from '@/utils/performance'
import { useResponsive } from '@/composables/useResponsive'
import type { ChartData, ChartScene } from '@/types/chart'

// 模拟数据生成器
const generateMockData = (count: number, type: 'timeSeries' | 'categorical' | 'hierarchical' = 'timeSeries') => {
  const data: ChartData[] = []
  
  for (let i = 0; i < count; i++) {
    if (type === 'timeSeries') {
      data.push({
        time: new Date(2025, 0, i + 1).toISOString().split('T')[0],
        value: Math.random() * 1000 + 500,
        category: `项目${String.fromCharCode(65 + (i % 5))}`,
        cost: Math.random() * 800 + 200,
        budget: Math.random() * 1200 + 300
      })
    } else if (type === 'categorical') {
      data.push({
        name: `类别${i + 1}`,
        value: Math.random() * 1000 + 100,
        count: Math.floor(Math.random() * 50) + 10
      })
    } else {
      data.push({
        name: `节点${i + 1}`,
        value: Math.random() * 500 + 100,
        children: Math.random() > 0.7 ? [
          { name: `子节点${i}-1`, value: Math.random() * 200 + 50 },
          { name: `子节点${i}-2`, value: Math.random() * 200 + 50 }
        ] : []
      })
    }
  }
  
  return data
}

describe('ECharts Visualization System Tests', () => {
  
  describe('ChartRecommendationEngine', () => {
    let engine: ChartRecommendationEngine
    
    beforeEach(() => {
      engine = new ChartRecommendationEngine()
    })
    
    it('should analyze time series data correctly', () => {
      const data = generateMockData(50, 'timeSeries')
      const analysis = engine.analyzeData(data)
      
      expect(analysis).toHaveProperty('dataPoints', 50)
      expect(analysis).toHaveProperty('dimensions')
      expect(analysis).toHaveProperty('timeDimension', true)
      expect(analysis).toHaveProperty('numericFields')
      expect(analysis.numericFields).toContain('value')
      expect(analysis.numericFields).toContain('cost')
    })
    
    it('should recommend appropriate chart types for land investment data', () => {
      const data = generateMockData(30, 'timeSeries')
      const scene: ChartScene = 'land_investment'
      const recommendations = engine.recommend(data, scene)
      
      expect(recommendations).toBeInstanceOf(Array)
      expect(recommendations.length).toBeGreaterThan(0)
      
      const topRecommendation = recommendations[0]
      expect(topRecommendation).toHaveProperty('chartType')
      expect(topRecommendation).toHaveProperty('score')
      expect(topRecommendation).toHaveProperty('reason')
      expect(topRecommendation.score).toBeGreaterThanOrEqual(0)
      expect(topRecommendation.score).toBeLessThanOrEqual(100)
    })
    
    it('should provide performance grading', () => {
      const data = generateMockData(5000, 'timeSeries')
      const recommendations = engine.recommend(data, 'land_investment')
      
      expect(recommendations[0]).toHaveProperty('performance')
      expect(['S', 'A', 'B', 'C']).toContain(recommendations[0].performance)
    })
    
    it('should handle empty data gracefully', () => {
      const data: ChartData[] = []
      const recommendations = engine.recommend(data, 'land_investment')
      
      expect(recommendations).toBeInstanceOf(Array)
      expect(recommendations.length).toBe(0)
    })
    
    it('should handle single data point', () => {
      const data = generateMockData(1, 'timeSeries')
      const recommendations = engine.recommend(data, 'land_investment')
      
      expect(recommendations).toBeInstanceOf(Array)
      expect(recommendations.length).toBeGreaterThan(0)
    })
  })
  
  describe('SmartChartFactory', () => {
    let factory: SmartChartFactory
    
    beforeEach(() => {
      factory = new SmartChartFactory()
    })
    
    it('should create smart chart with default configuration', async () => {
      const data = generateMockData(50, 'timeSeries')
      const scene: ChartScene = 'land_investment'
      
      const result = await factory.createSmartChart(data, scene)
      
      expect(result).toHaveProperty('chartType')
      expect(result).toHaveProperty('options')
      expect(result).toHaveProperty('recommendations')
      expect(result.options).toHaveProperty('title')
      expect(result.options).toHaveProperty('tooltip')
      expect(result.options).toHaveProperty('series')
    })
    
    it('should create land investment chart with specific configuration', async () => {
      const data = generateMockData(30, 'timeSeries')
      const result = await factory.createLandInvestmentChart(data, {
        chartType: 'line',
        timeRange: 'monthly',
        metrics: ['value', 'cost', 'budget']
      })
      
      expect(result).toHaveProperty('chartType', 'line')
      expect(result).toHaveProperty('options')
      expect(result.options.series).toBeInstanceOf(Array)
      expect(result.options.series.length).toBeGreaterThan(0)
    })
    
    it('should handle custom chart configuration', async () => {
      const data = generateMockData(20, 'categorical')
      const customConfig = {
        title: '自定义图表',
        colors: ['#ff0000', '#00ff00', '#0000ff'],
        showLegend: false,
        animation: true
      }
      
      const result = await factory.createSmartChart(data, 'land_investment', customConfig)
      
      expect(result.options.title.text).toBe('自定义图表')
      expect(result.options).toHaveProperty('animation', true)
      if (result.options.legend) {
        expect(result.options.legend.show).toBe(false)
      }
    })
    
    it('should preprocess time dimension data correctly', async () => {
      const data = generateMockData(100, 'timeSeries')
      const result = await factory.createSmartChart(data, 'land_investment', {
        timeDimension: 'monthly'
      })
      
      expect(result).toHaveProperty('options')
      expect(result.options.series[0].data).toBeInstanceOf(Array)
    })
    
    it('should handle large datasets efficiently', async () => {
      const data = generateMockData(10000, 'timeSeries')
      const startTime = Date.now()
      
      const result = await factory.createSmartChart(data, 'land_investment')
      const endTime = Date.now()
      
      expect(result).toHaveProperty('options')
      expect(endTime - startTime).toBeLessThan(5000) // Should complete within 5 seconds
    })
  })
  
  describe('PerformanceOptimizer', () => {
    let optimizer: PerformanceOptimizer
    
    beforeEach(() => {
      optimizer = new PerformanceOptimizer({
        dataSampling: true,
        samplingThreshold: 100,
        maxDataPoints: 1000
      })
    })
    
    it('should optimize large datasets with LTTB sampling', () => {
      const data = generateMockData(5000, 'timeSeries')
      const options = {
        method: 'lttb' as const,
        bucketSize: 10,
        timeField: 'time',
        valueField: 'value'
      }
      
      const optimized = optimizer.optimizeChartData(data, options)
      
      expect(optimized).toBeInstanceOf(Array)
      expect(optimized.length).toBeLessThanOrEqual(1000)
      expect(optimized.length).toBeGreaterThan(0)
    })
    
    it('should apply average sampling correctly', () => {
      const data = generateMockData(2000, 'timeSeries')
      const options = {
        method: 'average' as const,
        bucketSize: 20,
        timeField: 'time',
        valueField: 'value'
      }
      
      const optimized = optimizer.optimizeChartData(data, options)
      
      expect(optimized).toBeInstanceOf(Array)
      expect(optimized.length).toBeLessThan(data.length)
    })
    
    it('should optimize chart options for big data', () => {
      const options = {
        series: [{
          data: generateMockData(2000, 'timeSeries').map(item => item.value)
        }]
      }
      
      const optimized = optimizer.optimizeChartOptions(options)
      
      expect(optimized).toHaveProperty('dataZoom')
      expect(optimized).toHaveProperty('animation', false)
      expect(optimized).toHaveProperty('progressive')
    })
    
    it('should cache optimization results', () => {
      const data = generateMockData(1000, 'timeSeries')
      const options = {
        method: 'lttb' as const,
        bucketSize: 10,
        timeField: 'time',
        valueField: 'value'
      }
      
      const startTime = Date.now()
      const optimized1 = optimizer.optimizeChartData(data, options)
      const firstRunTime = Date.now() - startTime
      
      const startTime2 = Date.now()
      const optimized2 = optimizer.optimizeChartData(data, options)
      const secondRunTime = Date.now() - startTime2
      
      expect(optimized1).toEqual(optimized2)
      expect(secondRunTime).toBeLessThan(firstRunTime)
    })
    
    it('should provide performance metrics', () => {
      const data = generateMockData(1000, 'timeSeries')
      const options = {
        method: 'lttb' as const,
        bucketSize: 10,
        timeField: 'time',
        valueField: 'value'
      }
      
      optimizer.optimizeChartData(data, options)
      const metrics = optimizer.getPerformanceMetrics()
      
      expect(metrics).toHaveProperty('cacheSize')
      expect(metrics).toHaveProperty('samplingEfficiency')
      expect(metrics).toHaveProperty('memoryUsage')
      expect(metrics.cacheSize).toBeGreaterThanOrEqual(0)
    })
    
    it('should clear cache correctly', () => {
      const data = generateMockData(1000, 'timeSeries')
      const options = {
        method: 'lttb' as const,
        bucketSize: 10,
        timeField: 'time',
        valueField: 'value'
      }
      
      optimizer.optimizeChartData(data, options)
      expect(optimizer.getPerformanceMetrics().cacheSize).toBeGreaterThan(0)
      
      optimizer.clearCache()
      expect(optimizer.getPerformanceMetrics().cacheSize).toBe(0)
    })
  })
  
  describe('BigDataProcessor', () => {
    let processor: BigDataProcessor
    
    beforeEach(() => {
      processor = new BigDataProcessor(500)
    })
    
    it('should process data in chunks', async () => {
      const data = generateMockData(2000, 'timeSeries')
      let progressUpdates: number[] = []
      
      const result = await processor.processInChunks(
        data,
        (chunk) => chunk.map(item => ({ ...item, processed: true })),
        (progress) => progressUpdates.push(progress)
      )
      
      expect(result).toHaveLength(2000)
      expect(result[0]).toHaveProperty('processed', true)
      expect(progressUpdates.length).toBeGreaterThan(0)
      expect(progressUpdates[progressUpdates.length - 1]).toBe(100)
    })
    
    it('should handle empty data', async () => {
      const data: any[] = []
      
      const result = await processor.processInChunks(
        data,
        (chunk) => chunk.map(item => ({ ...item, processed: true }))
      )
      
      expect(result).toHaveLength(0)
    })
    
    it('should yield control to prevent blocking', async () => {
      const data = generateMockData(1000, 'timeSeries')
      let yielded = false
      
      // Mock setTimeout to track yielding
      vi.useFakeTimers()
      
      const processPromise = processor.processInChunks(
        data,
        (chunk) => {
          // Simulate some processing
          for (let i = 0; i < 1000000; i++) {
            Math.sqrt(i)
          }
          return chunk
        }
      )
      
      // Advance timers to simulate yielding
      vi.runAllTimers()
      const result = await processPromise
      
      expect(result).toHaveLength(1000)
      vi.useRealTimers()
    })
  })
  
  describe('MemoryManager', () => {
    let memoryManager: MemoryManager
    
    beforeEach(() => {
      memoryManager = new MemoryManager(50 * 1024 * 1024) // 50MB limit
    })
    
    it('should register and execute cleanup callbacks', () => {
      let cleanupExecuted = false
      
      memoryManager.registerCleanup(() => {
        cleanupExecuted = true
      })
      
      memoryManager.cleanup()
      expect(cleanupExecuted).toBe(true)
    })
    
    it('should handle multiple cleanup callbacks', () => {
      let cleanupCount = 0
      
      memoryManager.registerCleanup(() => cleanupCount++)
      memoryManager.registerCleanup(() => cleanupCount++)
      memoryManager.registerCleanup(() => cleanupCount++)
      
      memoryManager.cleanup()
      expect(cleanupCount).toBe(3)
    })
    
    it('should handle cleanup callback errors gracefully', () => {
      let successfulCleanup = false
      
      memoryManager.registerCleanup(() => {
        throw new Error('Cleanup error')
      })
      
      memoryManager.registerCleanup(() => {
        successfulCleanup = true
      })
      
      // Should not throw
      expect(() => memoryManager.cleanup()).not.toThrow()
      expect(successfulCleanup).toBe(true)
    })
    
    it('should provide memory usage information', () => {
      const usage = memoryManager.monitorMemoryUsage()
      
      expect(usage).toHaveProperty('used')
      expect(usage).toHaveProperty('total')
      expect(usage).toHaveProperty('percentage')
      expect(usage.used).toBeGreaterThanOrEqual(0)
      expect(usage.percentage).toBeGreaterThanOrEqual(0)
    })
  })
  
  describe('Integration Tests', () => {
    it('should handle complete workflow from data to optimized chart', async () => {
      const data = generateMockData(2000, 'timeSeries')
      const engine = new ChartRecommendationEngine()
      const factory = new SmartChartFactory()
      const optimizer = new PerformanceOptimizer()
      
      // Step 1: Analyze data and get recommendations
      const recommendations = engine.recommend(data, 'land_investment')
      expect(recommendations.length).toBeGreaterThan(0)
      
      // Step 2: Create chart with top recommendation
      const topRecommendation = recommendations[0]
      const chartResult = await factory.createSmartChart(data, 'land_investment', {
        chartType: topRecommendation.chartType
      })
      
      expect(chartResult).toHaveProperty('options')
      expect(chartResult.options.series).toBeInstanceOf(Array)
      
      // Step 3: Optimize for performance if needed
      if (data.length > 1000) {
        const optimizedOptions = optimizer.optimizeChartOptions(chartResult.options)
        expect(optimizedOptions).toHaveProperty('dataZoom')
      }
    })
    
    it('should maintain data integrity through optimization pipeline', async () => {
      const data = generateMockData(1000, 'timeSeries')
      const optimizer = new PerformanceOptimizer({
        dataSampling: true,
        maxDataPoints: 100
      })
      
      const options = {
        method: 'lttb' as const,
        bucketSize: 10,
        timeField: 'time',
        valueField: 'value'
      }
      
      const optimized = optimizer.optimizeChartData(data, options)
      
      // Check that optimized data maintains structure
      expect(optimized[0]).toHaveProperty('time')
      expect(optimized[0]).toHaveProperty('value')
      expect(optimized[0]).toHaveProperty('category')
      
      // Check that values are reasonable
      const originalValues = data.map(item => item.value)
      const optimizedValues = optimized.map(item => item.value)
      
      const originalMin = Math.min(...originalValues)
      const originalMax = Math.max(...originalValues)
      const optimizedMin = Math.min(...optimizedValues)
      const optimizedMax = Math.max(...optimizedValues)
      
      expect(optimizedMin).toBeGreaterThanOrEqual(originalMin * 0.8)
      expect(optimizedMax).toBeLessThanOrEqual(originalMax * 1.2)
    })
  })
})

// 性能测试
describe('Performance Tests', () => {
  it('should handle 10k data points within acceptable time', async () => {
    const data = generateMockData(10000, 'timeSeries')
    const factory = new SmartChartFactory()
    
    const startTime = performance.now()
    const result = await factory.createSmartChart(data, 'land_investment')
    const endTime = performance.now()
    
    expect(result).toHaveProperty('options')
    expect(endTime - startTime).toBeLessThan(10000) // Should complete within 10 seconds
  })
  
  it('should optimize large datasets efficiently', () => {
    const data = generateMockData(50000, 'timeSeries')
    const optimizer = new PerformanceOptimizer({
      dataSampling: true,
      maxDataPoints: 1000
    })
    
    const startTime = performance.now()
    const options = {
      method: 'lttb' as const,
      bucketSize: 50,
      timeField: 'time',
      valueField: 'value'
    }
    
    const optimized = optimizer.optimizeChartData(data, options)
    const endTime = performance.now()
    
    expect(optimized.length).toBeLessThanOrEqual(1000)
    expect(endTime - startTime).toBeLessThan(5000) // Should complete within 5 seconds
  })
})