<template>
  <div class="land-investment-page">
    <div class="page-header">
      <h1 class="page-title">土地项目统计</h1>
      <div class="page-description">
        全面分析土地项目投资情况，支持多维度数据展示和对比分析
      </div>
    </div>
    
    <LandInvestmentDashboard />
  </div>
</template>

<script setup lang="ts">
import LandInvestmentDashboard from '@/components/LandInvestmentDashboard.vue'
</script>

<style scoped lang="scss">
.land-investment-page {
  padding: 0;
}

.page-header {
  margin-bottom: 24px;
  padding: 24px 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  text-align: center;
  border-radius: 8px;
}

.page-title {
  margin: 0 0 12px 0;
  font-size: 28px;
  font-weight: 600;
}

.page-description {
  font-size: 16px;
  opacity: 0.9;
  margin: 0;
}

@media (max-width: 768px) {
  .page-header {
    padding: 16px;
    margin-bottom: 16px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .page-description {
    font-size: 14px;
  }
}
</style>