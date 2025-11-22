/**
 * 智能图表推荐系统
 * 基于数据特征和业务场景自动推荐最优图表类型
 */

export interface DataFeature {
  dimensions: number;
  records: number;
  dataType: 'time' | 'category' | 'value' | 'mixed';
  hasTrend: boolean;
  hasComparison: boolean;
  hasProportion: boolean;
}

export interface ChartRecommendation {
  type: string;
  score: number;
  reason: string;
  config: Record<string, any>;
  performance: 'S' | 'A' | 'B' | 'C';
}

export class ChartRecommendationEngine {
  private static readonly CHART_SCORES = {
    line: { time: 100, trend: 95, comparison: 80, proportion: 20 },
    area: { time: 95, trend: 90, stack: 85, proportion: 30 },
    bar: { comparison: 95, category: 90, time: 70, proportion: 40 },
    pie: { proportion: 100, category: 80, comparison: 60, time: 10 },
    donut: { proportion: 95, category: 75, comparison: 55, time: 10 },
    radar: { multiDimension: 90, comparison: 85, category: 70 },
    scatter: { correlation: 95, distribution: 90, value: 80 },
    gauge: { singleMetric: 100, target: 90, realtime: 85 }
  };

  private static readonly PERFORMANCE_LEVELS = {
    S: { maxRecords: 100, renderTime: 100 },
    A: { maxRecords: 500, renderTime: 300 },
    B: { maxRecords: 2000, renderTime: 500 },
    C: { maxRecords: 5000, renderTime: 1000 }
  };

  /**
   * 分析数据特征并推荐最优图表类型
   */
  static analyzeData(data: any[]): DataFeature {
    if (!data || data.length === 0) {
      throw new Error('数据不能为空');
    }

    const sample = data[0];
    const keys = Object.keys(sample);
    
    // 分析维度数量
    const dimensions = keys.length;
    
    // 分析数据量级
    const records = data.length;
    
    // 分析数据类型
    const dataType = this.analyzeDataType(data, keys);
    
    // 分析业务特征
    const hasTrend = this.hasTrend(data, keys);
    const hasComparison = this.hasComparison(keys);
    const hasProportion = this.hasProportion(keys);

    return {
      dimensions,
      records,
      dataType,
      hasTrend,
      hasComparison,
      hasProportion
    };
  }

  /**
   * 推荐最优图表类型
   */
  static recommend(data: any[], businessScene?: string): ChartRecommendation[] {
    const features = this.analyzeData(data);
    const recommendations: ChartRecommendation[] = [];

    // 根据业务场景优先推荐
    if (businessScene) {
      const sceneRecommendations = this.getSceneRecommendations(businessScene, features);
      recommendations.push(...sceneRecommendations);
    }

    // 通用推荐算法
    const generalRecommendations = this.getGeneralRecommendations(features);
    recommendations.push(...generalRecommendations);

    // 去重并按分数排序
    const uniqueRecommendations = this.deduplicateRecommendations(recommendations);
    return uniqueRecommendations.sort((a, b) => b.score - a.score);
  }

  /**
   * 获取业务场景推荐
   */
  private static getSceneRecommendations(scene: string, features: DataFeature): ChartRecommendation[] {
    const sceneConfigs = {
      'land_investment': [
        {
          type: 'area',
          score: 95,
          reason: '土地投资数据具有明显的时间趋势和多维度特征，堆叠面积图能清晰展示各项成本的变化趋势和占比关系',
          config: {
            title: { text: '土地项目投资趋势分析', left: 'center' },
            tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
            legend: { type: 'scroll', bottom: 10 },
            grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
            xAxis: { type: 'category', boundaryGap: false },
            yAxis: { type: 'value', name: '投资金额(万元)' },
            series: [{ type: 'line', smooth: true, areaStyle: { opacity: 0.8 }, stack: 'total' }]
          },
          performance: 'A'
        }
      ],
      'contract_expense': [
        {
          type: 'bar',
          score: 90,
          reason: '合同支出对比需要清晰展示计划与实际支出的差异，双向柱状图最适合对比分析',
          config: {
            title: { text: '合同支出对比分析', left: 'center' },
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { bottom: 10 },
            grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
            xAxis: { type: 'category' },
            yAxis: { type: 'value', name: '金额(万元)' },
            series: [
              { type: 'bar', name: '合同支出', itemStyle: { color: '#1890ff' } },
              { type: 'bar', name: '实际支出', itemStyle: { color: '#52c41a' } }
            ]
          },
          performance: 'S'
        }
      ],
      'lease_occupancy': [
        {
          type: 'gauge',
          score: 100,
          reason: '出租率是单一关键指标，仪表盘能直观展示当前达成情况',
          config: {
            title: { text: '出租率监控', left: 'center' },
            series: [{
              type: 'gauge',
              startAngle: 180,
              endAngle: 0,
              min: 0,
              max: 100,
              splitNumber: 10,
              axisLine: {
                lineStyle: {
                  width: 6,
                  color: [
                    [0.3, '#ff4d4f'],
                    [0.7, '#faad14'],
                    [1, '#52c41a']
                  ]
                }
              },
              pointer: { icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z', length: '12%', width: 20, offsetCenter: [0, '-60%'], itemStyle: { color: 'auto' } },
              axisTick: { length: 12, lineStyle: { color: 'auto', width: 2 } },
              splitLine: { length: 20, lineStyle: { color: 'auto', width: 5 } },
              axisLabel: { color: '#464646', fontSize: 16, distance: -60 },
              detail: { fontSize: 30, offsetCenter: [0, '20%'], valueAnimation: true, formatter: '{value}%', color: 'auto' },
              data: [{ value: 85.6, name: '出租率' }]
            }]
          },
          performance: 'S'
        }
      ]
    };

    return sceneConfigs[scene] || [];
  }

  /**
   * 获取通用推荐
   */
  private static getGeneralRecommendations(features: DataFeature): ChartRecommendation[] {
    const recommendations: ChartRecommendation[] = [];
    const chartTypes = ['line', 'area', 'bar', 'pie', 'donut', 'radar', 'scatter', 'gauge'];

    chartTypes.forEach(chartType => {
      const score = this.calculateChartScore(chartType, features);
      if (score > 60) {
        recommendations.push({
          type: chartType,
          score,
          reason: this.generateReason(chartType, features),
          config: this.generateDefaultConfig(chartType, features),
          performance: this.assessPerformance(features)
        });
      }
    });

    return recommendations;
  }

  /**
   * 计算图表类型得分
   */
  private static calculateChartScore(chartType: string, features: DataFeature): number {
    const scores = this.CHART_SCORES[chartType] || {};
    let totalScore = 0;
    let factorCount = 0;

    // 时间维度得分
    if (features.dataType === 'time' && scores.time) {
      totalScore += scores.time;
      factorCount++;
    }

    // 趋势得分
    if (features.hasTrend && scores.trend) {
      totalScore += scores.trend;
      factorCount++;
    }

    // 对比得分
    if (features.hasComparison && scores.comparison) {
      totalScore += scores.comparison;
      factorCount++;
    }

    // 占比得分
    if (features.hasProportion && scores.proportion) {
      totalScore += scores.proportion;
      factorCount++;
    }

    // 多维度得分
    if (features.dimensions >= 5 && scores.multiDimension) {
      totalScore += scores.multiDimension;
      factorCount++;
    }

    // 相关性得分
    if (features.dataType === 'value' && scores.correlation) {
      totalScore += scores.correlation;
      factorCount++;
    }

    // 单一指标得分
    if (features.dimensions === 2 && scores.singleMetric) {
      totalScore += scores.singleMetric;
      factorCount++;
    }

    return factorCount > 0 ? Math.round(totalScore / factorCount) : 50;
  }

  /**
   * 分析数据类型
   */
  private static analyzeDataType(data: any[], keys: string[]): 'time' | 'category' | 'value' | 'mixed' {
    const timeKeywords = ['时间', '日期', 'time', 'date', 'month', 'year'];
    const valueKeywords = ['金额', '成本', 'value', 'cost', 'price', 'amount'];

    let timeCount = 0;
    let categoryCount = 0;
    let valueCount = 0;

    keys.forEach(key => {
      const lowerKey = key.toLowerCase();
      if (timeKeywords.some(k => lowerKey.includes(k))) {
        timeCount++;
      } else if (valueKeywords.some(k => lowerKey.includes(k))) {
        valueCount++;
      } else {
        categoryCount++;
      }
    });

    const maxCount = Math.max(timeCount, categoryCount, valueCount);
    if (maxCount === timeCount) return 'time';
    if (maxCount === valueCount) return 'value';
    return 'category';
  }

  /**
   * 检查是否有趋势
   */
  private static hasTrend(data: any[], keys: string[]): boolean {
    const timeKey = keys.find(key => 
      ['时间', '日期', 'time', 'date', 'month'].some(k => key.toLowerCase().includes(k))
    );
    
    if (!timeKey) return false;

    // 简单检查数值是否有明显趋势
    const values = data.map(item => {
      const valueKey = keys.find(k => ['金额', '成本', 'value', 'cost'].some(v => k.toLowerCase().includes(v)));
      return valueKey ? Number(item[valueKey]) : 0;
    });

    if (values.length < 3) return false;

    // 检查是否有连续增长或下降趋势
    let increasing = 0;
    let decreasing = 0;
    
    for (let i = 1; i < values.length; i++) {
      if (values[i] > values[i-1]) increasing++;
      if (values[i] < values[i-1]) decreasing++;
    }

    return (increasing >= values.length * 0.6) || (decreasing >= values.length * 0.6);
  }

  /**
   * 检查是否有对比需求
   */
  private static hasComparison(keys: string[]): boolean {
    const comparisonKeywords = ['计划', '实际', '目标', '预算', '合同', '支出', '收入'];
    return keys.some(key => 
      comparisonKeywords.some(k => key.toLowerCase().includes(k.toLowerCase()))
    );
  }

  /**
   * 检查是否有占比关系
   */
  private static hasProportion(keys: string[]): boolean {
    const proportionKeywords = ['占比', '比例', '率', 'percent', 'rate', 'ratio'];
    return keys.some(key => 
      proportionKeywords.some(k => key.toLowerCase().includes(k.toLowerCase()))
    );
  }

  /**
   * 生成推荐理由
   */
  private static generateReason(chartType: string, features: DataFeature): string {
    const reasons = {
      line: '数据具有时间序列特征，折线图能清晰展示趋势变化',
      area: '需要展示数据的累积效果和趋势，面积图更加直观',
      bar: '适合分类数据对比，柱状图能清晰比较各项差异',
      pie: '需要展示各部分占整体的比例关系，饼图最为合适',
      donut: '与饼图类似但更加美观，适合展示占比关系',
      radar: '多维度数据对比分析，雷达图能全面展示各项指标',
      scatter: '需要分析数据间的相关性，散点图能发现分布规律',
      gauge: '单一关键指标展示，仪表盘能直观显示当前状态'
    };

    return reasons[chartType] || '基于数据特征推荐的图表类型';
  }

  /**
   * 生成默认配置
   */
  private static generateDefaultConfig(chartType: string, features: DataFeature): Record<string, any> {
    const baseConfigs = {
      line: {
        title: { text: '趋势分析图', left: 'center' },
        tooltip: { trigger: 'axis' },
        legend: { bottom: 10 },
        grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
        xAxis: { type: 'category' },
        yAxis: { type: 'value' },
        series: [{ type: 'line', smooth: true }]
      },
      bar: {
        title: { text: '对比分析图', left: 'center' },
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        legend: { bottom: 10 },
        grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
        xAxis: { type: 'category' },
        yAxis: { type: 'value' },
        series: [{ type: 'bar' }]
      },
      pie: {
        title: { text: '占比分析图', left: 'center' },
        tooltip: { trigger: 'item', formatter: '{a} <br/>{b}: {c} ({d}%)' },
        legend: { orient: 'vertical', left: 'left' },
        series: [{
          type: 'pie',
          radius: '50%',
          emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
        }]
      }
    };

    return baseConfigs[chartType] || baseConfigs.line;
  }

  /**
   * 性能评估
   */
  private static assessPerformance(features: DataFeature): 'S' | 'A' | 'B' | 'C' {
    const { records } = features;
    
    if (records <= 100) return 'S';
    if (records <= 500) return 'A';
    if (records <= 2000) return 'B';
    return 'C';
  }

  /**
   * 去重推荐结果
   */
  private static deduplicateRecommendations(recommendations: ChartRecommendation[]): ChartRecommendation[] {
    const seen = new Set<string>();
    return recommendations.filter(rec => {
      if (seen.has(rec.type)) {
        return false;
      }
      seen.add(rec.type);
      return true;
    });
  }
}