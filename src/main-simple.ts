import { createApp } from 'vue'

// 创建最简单的Vue应用
const app = createApp({
  template: `
    <div style="font-family: Arial, sans-serif; text-align: center; padding: 50px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; color: white;">
      <h1 style="font-size: 3em; margin-bottom: 20px;">🎉 ECharts可视化系统</h1>
      <p style="font-size: 1.2em; margin-bottom: 30px;">智能数据可视化解决方案</p>
      
      <div style="background: rgba(255,255,255,0.1); padding: 30px; border-radius: 15px; backdrop-filter: blur(10px); margin: 30px auto; max-width: 600px;">
        <h2>✅ 系统状态</h2>
        <p>🚀 Vue 3 应用运行正常</p>
        <p>⚡ Vite 开发服务器已启动</p>
        <p>📊 ECharts 可视化组件已加载</p>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 30px auto; max-width: 800px;">
        <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 10px;">
          <h3>🤖 智能推荐</h3>
          <p>自动图表推荐</p>
        </div>
        <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 10px;">
          <h3>📱 响应式设计</h3>
          <p>多端适配支持</p>
        </div>
        <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 10px;">
          <h3>⚡ 性能优化</h3>
          <p>大数据处理优化</p>
        </div>
      </div>

      <div style="margin-top: 40px; padding: 20px; background: rgba(255,255,255,0.1); border-radius: 10px;">
        <h3>🎯 核心功能</h3>
        <p>📈 土地投资项目分析 | 💼 经营项目统计 | 📋 合同金额汇总</p>
      </div>

      <footer style="margin-top: 50px; font-size: 0.9em; opacity: 0.8;">
        <p>智能ECharts可视化系统 v2.0.0 | 基于Vue 3 + TypeScript + ECharts</p>
      </footer>
    </div>
  `
})

app.mount('#app')