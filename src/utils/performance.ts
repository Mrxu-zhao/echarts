import * as echarts from 'echarts'

export interface PerformanceConfig {
  dataSampling: boolean
  samplingThreshold: number
  progressiveRendering: boolean
  progressiveChunkSize: number
  enableDataTransform: boolean
  enableLazyLoading: boolean
  maxDataPoints: number
  renderMode: 'canvas' | 'svg'
}

export interface DataSamplingOptions {
  method: 'lttb' | 'average' | 'max' | 'min' | 'median'
  bucketSize: number
  timeField: string
  valueField: string
}

export class PerformanceOptimizer {
  private config: PerformanceConfig
  private samplingCache: Map<string, any[]> = new Map()

  constructor(config: Partial<PerformanceConfig> = {}) {
    this.config = {
      dataSampling: true,
      samplingThreshold: 1000,
      progressiveRendering: true,
      progressiveChunkSize: 1000,
      enableDataTransform: true,
      enableLazyLoading: true,
      maxDataPoints: 10000,
      renderMode: 'canvas',
      ...config,
    }
  }

  /**
   * 优化图表数据
   */
  optimizeChartData(data: any[], options: DataSamplingOptions): any[] {
    if (!this.config.dataSampling || data.length < this.config.samplingThreshold) {
      return data
    }

    const cacheKey = this.generateCacheKey(data, options)
    if (this.samplingCache.has(cacheKey)) {
      return this.samplingCache.get(cacheKey)!
    }

    let optimizedData: any[]

    switch (options.method) {
      case 'lttb':
        optimizedData = this.lttbSampling(data, options)
        break
      case 'average':
        optimizedData = this.averageSampling(data, options)
        break
      case 'max':
        optimizedData = this.extremeSampling(data, options, 'max')
        break
      case 'min':
        optimizedData = this.extremeSampling(data, options, 'min')
        break
      case 'median':
        optimizedData = this.medianSampling(data, options)
        break
      default:
        optimizedData = data
    }

    this.samplingCache.set(cacheKey, optimizedData)
    return optimizedData
  }

  /**
   * LTTB (Largest Triangle Three Buckets) 采样算法
   * 保持数据趋势的同时减少数据点
   */
  private lttbSampling(data: any[], options: DataSamplingOptions): any[] {
    const targetPoints = Math.min(this.config.maxDataPoints, data.length)
    if (data.length <= targetPoints) return data

    const bucketSize = Math.floor((data.length - 2) / (targetPoints - 2))
    const sampled: any[] = []

    // 保留第一个点
    sampled.push(data[0])

    for (let i = 0; i < targetPoints - 2; i++) {
      const startIdx = Math.floor(i * bucketSize) + 1
      const endIdx = Math.floor((i + 1) * bucketSize) + 1
      const bucket = data.slice(startIdx, endIdx)

      if (bucket.length === 0) continue

      // 计算三角形面积最大的点
      let maxArea = -1
      let maxPoint = bucket[0]

      const prevPoint = sampled[sampled.length - 1]
      const nextPoint = data[Math.min(endIdx, data.length - 1)]

      for (const point of bucket) {
        const area = this.calculateTriangleArea(prevPoint, point, nextPoint, options)
        if (area > maxArea) {
          maxArea = area
          maxPoint = point
        }
      }

      sampled.push(maxPoint)
    }

    // 保留最后一个点
    sampled.push(data[data.length - 1])

    return sampled
  }

  /**
   * 平均值采样
   */
  private averageSampling(data: any[], options: DataSamplingOptions): any[] {
    const bucketSize = Math.ceil(data.length / this.config.maxDataPoints)
    const sampled: any[] = []

    for (let i = 0; i < data.length; i += bucketSize) {
      const bucket = data.slice(i, i + bucketSize)
      const avgValue =
        bucket.reduce((sum, item) => sum + item[options.valueField], 0) / bucket.length
      const midPoint = bucket[Math.floor(bucket.length / 2)]

      sampled.push({
        ...midPoint,
        [options.valueField]: avgValue,
      })
    }

    return sampled
  }

  /**
   * 极值采样
   */
  private extremeSampling(data: any[], options: DataSamplingOptions, type: 'max' | 'min'): any[] {
    const bucketSize = Math.ceil(data.length / this.config.maxDataPoints)
    const sampled: any[] = []

    for (let i = 0; i < data.length; i += bucketSize) {
      const bucket = data.slice(i, i + bucketSize)
      const extremePoint = bucket.reduce((extreme, item) => {
        const currentValue = item[options.valueField]
        const extremeValue = extreme[options.valueField]
        return type === 'max'
          ? currentValue > extremeValue
            ? item
            : extreme
          : currentValue < extremeValue
            ? item
            : extreme
      })

      sampled.push(extremePoint)
    }

    return sampled
  }

  /**
   * 中位数采样
   */
  private medianSampling(data: any[], options: DataSamplingOptions): any[] {
    const bucketSize = Math.ceil(data.length / this.config.maxDataPoints)
    const sampled: any[] = []

    for (let i = 0; i < data.length; i += bucketSize) {
      const bucket = data.slice(i, i + bucketSize)
      const values = bucket.map((item) => item[options.valueField]).sort((a, b) => a - b)
      const medianValue = values[Math.floor(values.length / 2)]
      const midPoint = bucket[Math.floor(bucket.length / 2)]

      sampled.push({
        ...midPoint,
        [options.valueField]: medianValue,
      })
    }

    return sampled
  }

  /**
   * 计算三角形面积
   */
  private calculateTriangleArea(a: any, b: any, c: any, options: DataSamplingOptions): number {
    const ax = new Date(a[options.timeField]).getTime()
    const bx = new Date(b[options.timeField]).getTime()
    const cx = new Date(c[options.timeField]).getTime()

    const ay = a[options.valueField]
    const by = b[options.valueField]
    const cy = c[options.valueField]

    return Math.abs((ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)) / 2)
  }

  /**
   * 生成缓存键
   */
  private generateCacheKey(data: any[], options: DataSamplingOptions): string {
    const dataHash = this.simpleHash(JSON.stringify(data.slice(0, 100)))
    return `${dataHash}_${options.method}_${options.bucketSize}_${this.config.maxDataPoints}`
  }

  /**
   * 简单哈希函数
   */
  private simpleHash(str: string): number {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash // 转换为32位整数
    }
    return Math.abs(hash)
  }

  /**
   * 优化图表配置
   */
  optimizeChartOptions(options: any): any {
    const optimizedOptions = { ...options }

    // 大数据优化
    if (this.shouldApplyBigDataOptimization(options)) {
      optimizedOptions.dataZoom = this.createDataZoom(options)
      optimizedOptions.animation = false
      optimizedOptions.hoverLayerThreshold = 1000
      optimizedOptions.progressive = this.config.progressiveChunkSize
      optimizedOptions.progressiveThreshold = this.config.samplingThreshold
    }

    // 渲染模式优化
    if (this.config.renderMode === 'svg') {
      optimizedOptions.renderer = 'svg'
    }

    // 渐进式渲染
    if (this.config.progressiveRendering) {
      optimizedOptions.progressive = this.config.progressiveChunkSize
      optimizedOptions.progressiveThreshold = this.config.samplingThreshold
    }

    return optimizedOptions
  }

  /**
   * 判断是否应用大数据优化
   */
  private shouldApplyBigDataOptimization(options: any): boolean {
    if (!options.series || !Array.isArray(options.series)) return false

    return options.series.some((series: any) => {
      if (!series.data) return false
      return Array.isArray(series.data) && series.data.length > this.config.samplingThreshold
    })
  }

  /**
   * 创建数据缩放配置
   */
  private createDataZoom(options: any): any[] {
    return [
      {
        type: 'inside',
        start: 0,
        end: 100,
      },
      {
        start: 0,
        end: 100,
        height: 20,
        bottom: 20,
      },
    ]
  }

  /**
   * 清理缓存
   */
  clearCache(): void {
    this.samplingCache.clear()
  }

  /**
   * 获取性能指标
   */
  getPerformanceMetrics(): {
    cacheSize: number
    samplingEfficiency: number
    memoryUsage: number
  } {
    return {
      cacheSize: this.samplingCache.size,
      samplingEfficiency:
        this.samplingCache.size > 0
          ? (this.samplingCache.size / (this.samplingCache.size + 1)) * 100
          : 0,
      memoryUsage: JSON.stringify(Array.from(this.samplingCache.entries())).length,
    }
  }
}

/**
 * 大数据处理工具类
 */
export class BigDataProcessor {
  private worker: Worker | null = null
  private chunkSize: number = 1000

  constructor(chunkSize: number = 1000) {
    this.chunkSize = chunkSize
  }

  /**
   * 分块处理数据
   */
  async processInChunks<T, R>(
    data: T[],
    processor: (chunk: T[]) => R[],
    onProgress?: (progress: number) => void,
  ): Promise<R[]> {
    const results: R[] = []
    const totalChunks = Math.ceil(data.length / this.chunkSize)

    for (let i = 0; i < totalChunks; i++) {
      const start = i * this.chunkSize
      const end = Math.min(start + this.chunkSize, data.length)
      const chunk = data.slice(start, end)

      const chunkResults = processor(chunk)
      results.push(...chunkResults)

      if (onProgress) {
        onProgress(((i + 1) / totalChunks) * 100)
      }

      // 让出控制权，避免阻塞主线程
      await this.yieldControl()
    }

    return results
  }

  /**
   * Web Worker 处理
   */
  async processWithWorker<T, R>(data: T[], workerScript: string): Promise<R[]> {
    return new Promise((resolve, reject) => {
      if (!this.worker) {
        this.worker = new Worker(workerScript)
      }

      this.worker.onmessage = (event) => {
        if (event.data.error) {
          reject(new Error(event.data.error))
        } else {
          resolve(event.data.results)
        }
      }

      this.worker.onerror = (error) => {
        reject(error)
      }

      this.worker.postMessage({ data, chunkSize: this.chunkSize })
    })
  }

  /**
   * 让出控制权
   */
  private async yieldControl(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 0))
  }

  /**
   * 销毁Worker
   */
  destroy(): void {
    if (this.worker) {
      this.worker.terminate()
      this.worker = null
    }
  }
}

/**
 * 内存管理工具
 */
export class MemoryManager {
  private maxMemoryUsage: number
  private cleanupCallbacks: (() => void)[] = []

  constructor(maxMemoryUsage: number = 100 * 1024 * 1024) {
    // 100MB default
    this.maxMemoryUsage = maxMemoryUsage
  }

  /**
   * 注册清理回调
   */
  registerCleanup(callback: () => void): void {
    this.cleanupCallbacks.push(callback)
  }

  /**
   * 执行内存清理
   */
  cleanup(): void {
    this.cleanupCallbacks.forEach((callback) => {
      try {
        callback()
      } catch (error) {
        console.warn('Cleanup callback failed:', error)
      }
    })

    // 触发垃圾回收（如果可用）
    if (globalThis.gc) {
      globalThis.gc()
    }
  }

  /**
   * 监控内存使用
   */
  monitorMemoryUsage(): {
    used: number
    total: number
    percentage: number
  } {
    if ('memory' in performance) {
      const memoryInfo = (performance as any).memory
      return {
        used: memoryInfo.usedJSHeapSize,
        total: memoryInfo.totalJSHeapSize,
        percentage: (memoryInfo.usedJSHeapSize / memoryInfo.totalJSHeapSize) * 100,
      }
    }

    return { used: 0, total: 0, percentage: 0 }
  }

  /**
   * 检查内存是否超出限制
   */
  isMemoryLimitExceeded(): boolean {
    const usage = this.monitorMemoryUsage()
    return usage.used > this.maxMemoryUsage
  }
}
