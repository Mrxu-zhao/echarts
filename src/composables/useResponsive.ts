import { ref, onMounted, onUnmounted } from 'vue'

export interface Breakpoint {
  xs: boolean
  sm: boolean
  md: boolean
  lg: boolean
  xl: boolean
  xxl: boolean
}

export interface ResponsiveConfig {
  chartHeight: number
  gridLayout: {
    left: string | number
    right: string | number
    top: string | number
    bottom: string | number
  }
  legend: {
    orient: 'horizontal' | 'vertical'
    left: string | number
    top: string | number
    right: string | number
    bottom: string | number
  }
  fontSize: number
}

const breakpoints = {
  xs: 480,
  sm: 768,
  md: 992,
  lg: 1200,
  xl: 1600,
  xxl: 1920
}

const responsiveConfigs: Record<keyof Breakpoint, ResponsiveConfig> = {
  xs: {
    chartHeight: 250,
    gridLayout: { left: 10, right: 10, top: 40, bottom: 30 },
    legend: { orient: 'horizontal', left: 'center', top: 10, right: 'auto', bottom: 'auto' },
    fontSize: 10
  },
  sm: {
    chartHeight: 300,
    gridLayout: { left: 20, right: 20, top: 50, bottom: 40 },
    legend: { orient: 'horizontal', left: 'center', top: 15, right: 'auto', bottom: 'auto' },
    fontSize: 11
  },
  md: {
    chartHeight: 350,
    gridLayout: { left: 30, right: 30, top: 60, bottom: 50 },
    legend: { orient: 'horizontal', left: 'center', top: 20, right: 'auto', bottom: 'auto' },
    fontSize: 12
  },
  lg: {
    chartHeight: 400,
    gridLayout: { left: 40, right: 40, top: 70, bottom: 60 },
    legend: { orient: 'vertical', left: 'left', top: 'middle', right: 'auto', bottom: 'auto' },
    fontSize: 13
  },
  xl: {
    chartHeight: 450,
    gridLayout: { left: 50, right: 50, top: 80, bottom: 70 },
    legend: { orient: 'vertical', left: 'left', top: 'middle', right: 'auto', bottom: 'auto' },
    fontSize: 14
  },
  xxl: {
    chartHeight: 500,
    gridLayout: { left: 60, right: 60, top: 90, bottom: 80 },
    legend: { orient: 'vertical', left: 'left', top: 'middle', right: 'auto', bottom: 'auto' },
    fontSize: 15
  }
}

export function useResponsive() {
  const width = ref(window.innerWidth)
  const breakpoint = ref<keyof Breakpoint>('lg')

  const updateBreakpoint = () => {
    width.value = window.innerWidth
    if (width.value < breakpoints.xs) breakpoint.value = 'xs'
    else if (width.value < breakpoints.sm) breakpoint.value = 'sm'
    else if (width.value < breakpoints.md) breakpoint.value = 'md'
    else if (width.value < breakpoints.lg) breakpoint.value = 'lg'
    else if (width.value < breakpoints.xl) breakpoint.value = 'xl'
    else breakpoint.value = 'xxl'
  }

  const getResponsiveConfig = (): ResponsiveConfig => {
    return responsiveConfigs[breakpoint.value]
  }

  const adaptChartOptions = (options: any): any => {
    const config = getResponsiveConfig()
    
    return {
      ...options,
      grid: {
        ...options.grid,
        ...config.gridLayout
      },
      legend: {
        ...options.legend,
        ...config.legend,
        textStyle: {
          ...options.legend?.textStyle,
          fontSize: config.fontSize
        }
      },
      xAxis: options.xAxis ? {
        ...options.xAxis,
        axisLabel: {
          ...options.xAxis?.axisLabel,
          fontSize: config.fontSize
        }
      } : undefined,
      yAxis: options.yAxis ? {
        ...options.yAxis,
        axisLabel: {
          ...options.yAxis?.axisLabel,
          fontSize: config.fontSize
        }
      } : undefined
    }
  }

  onMounted(() => {
    updateBreakpoint()
    window.addEventListener('resize', updateBreakpoint)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', updateBreakpoint)
  })

  return {
    width,
    breakpoint,
    getResponsiveConfig,
    adaptChartOptions
  }
}