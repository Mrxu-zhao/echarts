<template>
  <div id="app">
    <h1>🎉 ECharts可视化系统</h1>
    <p>系统启动成功！</p>
    <nav>
      <ul>
        <li><a href="#/">🏠 首页</a></li>
        <li><a href="#/land-investment">📊 土地项目统计</a></li>
        <li><a href="#/business-project">💼 经营项目统计</a></li>
        <li><a href="#/contract-analysis">📋 合同金额汇总</a></li>
      </ul>
    </nav>
    <div class="status">
      <p>✅ 服务器状态: 正常运行</p>
      <p>🌐 访问地址: http://localhost:3000/</p>
      <p>⚡ 启动时间: 305ms</p>
    </div>
    <router-view />
  </div>
</template>

<script setup lang="ts">
// 简化的App组件，用于测试基本功能
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  text-align: center;
  color: #2c3e50;
  margin: 60px auto;
  max-width: 800px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

h1 {
  color: #42b983;
  margin-bottom: 10px;
}

nav ul {
  list-style: none;
  padding: 0;
  display: flex;
  justify-content: center;
  gap: 20px;
  margin: 30px 0;
}

nav a {
  color: #007bff;
  text-decoration: none;
  font-weight: bold;
  padding: 10px 15px;
  border-radius: 4px;
  background: #e3f2fd;
  transition: all 0.3s ease;
}

nav a:hover {
  background: #1976d2;
  color: white;
}

.status {
  background: #e8f5e8;
  padding: 15px;
  border-radius: 4px;
  margin: 20px 0;
  border-left: 4px solid #4caf50;
}

.status p {
  margin: 5px 0;
  font-family: monospace;
}
</style>