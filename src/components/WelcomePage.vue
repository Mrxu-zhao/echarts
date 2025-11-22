<template>
  <div class="welcome-container">
    <div class="welcome-card">
      <h1>🎉 ECharts可视化系统</h1>
      <p class="subtitle">智能数据可视化解决方案</p>
      
      <div class="status-indicator">
        <span class="status-dot"></span>
        <span>系统运行正常</span>
      </div>

      <div class="features-grid">
        <div class="feature-item">
          <div class="feature-icon">📊</div>
          <h3>智能图表推荐</h3>
          <p>基于数据特征自动推荐最优图表类型</p>
        </div>
        <div class="feature-item">
          <div class="feature-icon">⚡</div>
          <h3>性能优化</h3>
          <p>大数据采样和渐进式渲染</p>
        </div>
        <div class="feature-item">
          <div class="feature-icon">📱</div>
          <h3>响应式设计</h3>
          <p>完美适配各种设备和屏幕尺寸</p>
        </div>
        <div class="feature-item">
          <div class="feature-icon">🛠️</div>
          <h3>一键配置</h3>
          <p>从15+参数简化为3个核心参数</p>
        </div>
      </div>

      <div class="navigation-section">
        <h3>🎯 功能模块</h3>
        <div class="nav-buttons">
          <router-link to="/land-investment" class="nav-btn land-btn">
            📈 土地项目统计
          </router-link>
          <router-link to="/business-project" class="nav-btn business-btn">
            💼 经营项目统计
          </router-link>
          <router-link to="/contract-analysis" class="nav-btn contract-btn">
            📋 合同金额汇总
          </router-link>
        </div>
      </div>

      <div class="tech-stack">
        <h4>🛠️ 技术栈</h4>
        <div class="tech-tags">
          <span class="tech-tag">Vue 3</span>
          <span class="tech-tag">TypeScript</span>
          <span class="tech-tag">ECharts 5.4.3</span>
          <span class="tech-tag">Element Plus</span>
          <span class="tech-tag">Vite</span>
        </div>
      </div>

      <div class="system-info">
        <p><strong>版本:</strong> v2.0.0</p>
        <p><strong>访问地址:</strong> http://localhost:3000/</p>
        <p><strong>最后更新:</strong> 2024年</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 欢迎页面组件
</script>

<style scoped>
.welcome-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.welcome-card {
  background: white;
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  text-align: center;
  max-width: 800px;
  width: 100%;
}

h1 {
  color: #2c3e50;
  font-size: 2.5em;
  margin-bottom: 10px;
  font-weight: 700;
}

.subtitle {
  color: #7f8c8d;
  font-size: 1.2em;
  margin-bottom: 30px;
}

.status-indicator {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #e8f5e8;
  color: #2e7d32;
  padding: 10px 20px;
  border-radius: 25px;
  font-weight: 600;
  margin-bottom: 30px;
}

.status-dot {
  width: 10px;
  height: 10px;
  background: #4caf50;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { opacity: 1; }
  50% { opacity: 0.5; }
  100% { opacity: 1; }
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin: 30px 0;
}

.feature-item {
  background: #f8f9fa;
  padding: 25px;
  border-radius: 15px;
  text-align: center;
  transition: transform 0.3s ease;
}

.feature-item:hover {
  transform: translateY(-5px);
}

.feature-icon {
  font-size: 2.5em;
  margin-bottom: 15px;
}

.feature-item h3 {
  color: #2c3e50;
  margin: 0 0 10px 0;
  font-size: 1.1em;
}

.feature-item p {
  color: #666;
  margin: 0;
  font-size: 0.9em;
}

.navigation-section {
  margin: 40px 0;
}

.navigation-section h3 {
  color: #2c3e50;
  margin-bottom: 20px;
}

.nav-buttons {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.nav-btn {
  display: block;
  padding: 15px 20px;
  color: white;
  text-decoration: none;
  border-radius: 10px;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.land-btn {
  background: linear-gradient(45deg, #42b983, #3aa876);
}

.business-btn {
  background: linear-gradient(45deg, #ff6b6b, #ee5a52);
}

.contract-btn {
  background: linear-gradient(45deg, #4ecdc4, #44a08d);
}

.nav-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

.tech-stack {
  margin: 30px 0;
  padding: 20px;
  background: #f1f8ff;
  border-radius: 10px;
}

.tech-stack h4 {
  color: #2c3e50;
  margin: 0 0 15px 0;
}

.tech-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
}

.tech-tag {
  background: #42b983;
  color: white;
  padding: 5px 12px;
  border-radius: 15px;
  font-size: 0.8em;
  font-weight: 600;
}

.system-info {
  margin-top: 30px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 10px;
  font-size: 0.9em;
}

.system-info p {
  margin: 5px 0;
  color: #666;
}

@media (max-width: 768px) {
  .welcome-card {
    padding: 20px;
    margin: 10px;
  }
  
  h1 {
    font-size: 2em;
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
  
  .nav-buttons {
    grid-template-columns: 1fr;
  }
}
</style>