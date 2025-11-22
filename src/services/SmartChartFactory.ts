/**
 * 一键配置系统核心功能
 * 提供场景化图表配置和智能优化
 */

import * as echarts from 'echarts';
import { ChartRecommendationEngine, type ChartRecommendation } from './ChartRecommendationEngine';

export interface SmartChartConfig {
  scene?: string;                    // 业务场景
  data: any[];                       // 原始数据
  dimension?: 'monthly' | 'quarterly' | 'yearly'; // 时间维度
  options?: Record<string, any>;   // 自定义配置
  responsive?: boolean;              // 是否响应式
  theme?: string;                    // 主题
}

export interface SceneTemplate {
  name: string;
  charts: ChartRecommendation[];
  layout: 'single' | 'grid' | 'tabs';
  dataTransform?: (data: any[]) => any[];
}

export class SmartChartFactory {
  private static readonly SCENE_TEMPLATES: Record<string, SceneTemplate> = {
    land_investment: {
      name: '土地项目投资分析',
      layout: 'tabs',
      charts: [
        {
          type: 'area',
          score: 95,
          reason: '时间趋势分析，展示各成本项的变化',
          config: {
            title: { text: '土地项目投资趋势', left: 'center', textStyle: { fontSize: 16 } },
            tooltip: { 
              trigger: 'axis', 
              axisPointer: { type: 'cross' },
              formatter: function(params: any) {
                let result = params[0].axisValue + '<br/>';
                params.forEach((param: any) => {
                  result += `${param.seriesName}: ${param.value}万元<br/>`;
                });
                return result;
              }
            },
            legend: { type: 'scroll', bottom: 10 },
            grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
            xAxis: { 
              type: 'category', 
              boundaryGap: false,
              axisLabel: { rotate: 45 }
            },
            yAxis: { 
              type: 'value', 
              name: '投资金额(万元)',
              nameTextStyle: { fontSize: 12 }
            },
            series: [{
              type: 'line',
              smooth: true,
              areaStyle: { opacity: 0.8 },
              emphasis: { focus: 'series' },
              animationDuration: 1000
            }]
          },
          performance: 'A'
        },
        {
          type: 'bar',
          score: 85,
          reason: '分类对比，展示各成本项的占比',
          config: {
            title: { text: '成本结构分析', left: 'center', textStyle: { fontSize: 16 } },
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { bottom: 10 },
            grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
            xAxis: { type: 'category' },
            yAxis: { type: 'value', name: '金额(万元)' },
            series: [{ type: 'bar', barWidth: '60%' }]
          },
          performance: 'S'
        }
      ],
      dataTransform: (data: any[]) => {
        // 数据转换：支持多种输入格式
        if (data.length === 0) return [];
        
        // 如果是数组格式，转换为ECharts格式
        if (Array.isArray(data) && typeof data[0] === 'object' && !data[0].dimensions) {
          const keys = Object.keys(data[0]);
          const timeKey = keys.find(k => ['时间', '月份', 'date', 'time', 'month'].some(t => k.toLowerCase().includes(t)));
          const valueKeys = keys.filter(k => k !== timeKey);
          
          return [{
            dimensions: [timeKey, ...valueKeys],
            source: data.map(item => [item[timeKey], ...valueKeys.map(k => item[k])])
          }];
        }
        
        return data;
      }
    },
    
    contract_expense: {
      name: '合同收支分析',
      layout: 'tabs',
      charts: [
        {
          type: 'bar',
          score: 90,
          reason: '双向对比，展示合同与实际的差异',
          config: {
            title: { text: '合同支出对比', left: 'center', textStyle: { fontSize: 16 } },
            tooltip: { 
              trigger: 'axis',
              axisPointer: { type: 'shadow' },
              formatter: function(params: any) {
                const plan = params.find((p: any) => p.seriesName.includes('合同'));
                const actual = params.find((p: any) => p.seriesName.includes('实际'));
                const diff = actual.value - plan.value;
                const percent = ((diff / plan.value) * 100).toFixed(1);
                
                return `${params[0].axisValue}<br/>
                        ${plan.seriesName}: ${plan.value}万元<br/>
                        ${actual.seriesName}: ${actual.value}万元<br/>
                        差额: ${diff}万元 (${percent}%)`;
              }
            },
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
      ]
    },
    
    lease_analysis: {
      name: '租赁项目分析',
      layout: 'grid',
      charts: [
        {
          type: 'gauge',
          score: 100,
          reason: '关键指标监控，实时展示出租率',
          config: {
            title: { text: '出租率监控', left: 'center', textStyle: { fontSize: 14 } },
            series: [{
              type: 'gauge',
              startAngle: 180,
              endAngle: 0,
              min: 0,
              max: 100,
              radius: '90%',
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
              data: [{ value: 85.6, name: '出租率' }]
            }]
          },
          performance: 'S'
        },
        {
          type: 'pie',
          score: 85,
          reason: '占比分析，展示租赁类型分布',
          config: {
            title: { text: '租赁类型分布', left: 'center', textStyle: { fontSize: 14 } },
            tooltip: { trigger: 'item', formatter: '{a} <br/>{b}: {c} ({d}%)' },
            legend: { orient: 'vertical', left: 'left' },
            series: [{
              type: 'pie',
              radius: ['40%', '70%'],
              avoidLabelOverlap: false,
              label: { show: false, position: 'center' },
              emphasis: { 
                label: { show: true, fontSize: '16', fontWeight: 'bold' },
                itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' }
              },
              labelLine: { show: false },
              data: [
                { value: 1048, name: '分租' },
                { value: 735, name: '整租' }
              ]
            }]
          },
          performance: 'S'
        }
      ]
    }
  };

  /**
   * 创建智能图表
   */
  static createSmartChart(config: SmartChartConfig): echarts.ECharts {
    const { scene, data, dimension, options = {}, responsive = true, theme = 'default' } = config;
    
    // 数据预处理
    const processedData = this.preprocessData(data, dimension);
    
    // 获取场景模板
    const sceneTemplate = scene ? this.SCENE_TEMPLATES[scene] : null;
    
    if (sceneTemplate) {
      return this.createSceneChart(sceneTemplate, processedData, options, theme);
    }
    
    // 通用智能推荐
    return this.createRecommendedChart(processedData, options, theme);
  }

  /**
   * 创建场景化图表
   */
  private static createSceneChart(
    template: SceneTemplate, 
    data: any[], 
    options: Record<string, any>, 
    theme: string
  ): echarts.ECharts {
    // 数据转换
    const transformedData = template.dataTransform ? template.dataTransform(data) : data;
    
    // 选择最佳图表配置
    const bestChart = template.charts[0]; // 选择评分最高的图表
    
    // 合并配置
    const finalConfig = this.mergeConfig(bestChart.config, options);
    
    // 创建图表实例
    const chart = echarts.init(document.createElement('div'), theme);
    
    // 设置数据
    if (transformedData.length > 0) {
      finalConfig.dataset = transformedData[0];
    }
    
    chart.setOption(finalConfig);
    
    return chart;
  }

  /**
   * 创建推荐图表
   */
  private static createRecommendedChart(
    data: any[], 
    options: Record<string, any>, 
    theme: string
  ): echarts.ECharts {
    const recommendations = ChartRecommendationEngine.recommend(data);
    const bestRecommendation = recommendations[0];
    
    if (!bestRecommendation) {
      throw new Error('无法为给定数据推荐合适的图表类型');
    }
    
    const finalConfig = this.mergeConfig(bestRecommendation.config, options);
    
    const chart = echarts.init(document.createElement('div'), theme);
    chart.setOption(finalConfig);
    
    return chart;
  }

  /**
   * 数据预处理
   */
  private static preprocessData(data: any[], dimension?: string): any[] {
    if (!data || data.length === 0) return [];
    
    // 时间维度处理
    if (dimension) {
      return this.processTimeDimension(data, dimension);
    }
    
    return data;
  }

  /**
   * 处理时间维度
   */
  private static processTimeDimension(data: any[], dimension: string): any[] {
    // 根据维度聚合数据
    const aggregatedData = this.aggregateByDimension(data, dimension);
    return aggregatedData;
  }

  /**
   * 按维度聚合数据
   */
  private static aggregateByDimension(data: any[], dimension: string): any[] {
    // 简化实现：按月、季度、年度聚合
    const grouped = new Map<string, any[]>();
    
    data.forEach(item => {
      const timeKey = this.getTimeKey(item, dimension);
      if (!grouped.has(timeKey)) {
        grouped.set(timeKey, []);
      }
      grouped.get(timeKey)!.push(item);
    });
    
    // 计算聚合值
    const result = Array.from(grouped.entries()).map(([key, items]) => {
      const aggregated = this.aggregateItems(items);
      aggregated.timeKey = key;
      return aggregated;
    });
    
    return result.sort((a, b) => a.timeKey.localeCompare(b.timeKey));
  }

  /**
   * 获取时间键
   */
  private static getTimeKey(item: any, dimension: string): string {
    const dateFields = ['时间', '日期', 'date', 'time', 'month', '年份', 'year'];
    const dateField = Object.keys(item).find(key => 
      dateFields.some(field => key.toLowerCase().includes(field.toLowerCase()))
    );
    
    if (!dateField) return 'unknown';
    
    const date = new Date(item[dateField]);
    
    switch (dimension) {
      case 'monthly':
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      case 'quarterly':
        const quarter = Math.ceil((date.getMonth() + 1) / 3);
        return `${date.getFullYear()}-Q${quarter}`;
      case 'yearly':
        return `${date.getFullYear()}`;
      default:
        return item[dateField];
    }
  }

  /**
   * 聚合数据项
   */
  private static aggregateItems(items: any[]): any {
    if (items.length === 0) return {};
    
    const result = { ...items[0] };
    const keys = Object.keys(items[0]);
    
    keys.forEach(key => {
      const values = items.map(item => Number(item[key])).filter(val => !isNaN(val));
      if (values.length > 0) {
        result[key] = values.reduce((sum, val) => sum + val, 0);
      }
    });
    
    return result;
  }

  /**
   * 合并配置
   */
  private static mergeConfig(defaultConfig: Record<string, any>, customConfig: Record<string, any>): Record<string, any> {
    return this.deepMerge(defaultConfig, customConfig);
  }

  /**
   * 深度合并对象
   */
  private static deepMerge(target: any, source: any): any {
    const result = { ...target };
    
    Object.keys(source).forEach(key => {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = this.deepMerge(result[key] || {}, source[key]);
      } else {
        result[key] = source[key];
      }
    });
    
    return result;
  }

  /**
   * 创建土地投资分析图表
   */
  static createLandInvestmentChart(data: any[], options: Record<string, any> = {}): echarts.ECharts {
    return this.createSmartChart({
      scene: 'land_investment',
      data,
      options,
      responsive: true
    });
  }

  /**
   * 创建合同分析图表
   */
  static createContractChart(data: any[], options: Record<string, any> = {}): echarts.ECharts {
    return this.createSmartChart({
      scene: 'contract_expense',
      data,
      options,
      responsive: true
    });
  }

  /**
   * 创建租赁分析图表
   */
  static createLeaseChart(data: any[], options: Record<string, any> = {}): echarts.ECharts {
    return this.createSmartChart({
      scene: 'lease_analysis',
      data,
      options,
      responsive: true
    });
  }
}