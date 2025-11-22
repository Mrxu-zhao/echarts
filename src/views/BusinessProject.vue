<template>
  <div class="business-project-page">
    <div class="page-header">
      <h1 class="page-title">经营项目统计</h1>
      <div class="page-description">
        租赁项目与销售项目的综合统计分析
      </div>
    </div>
    
    <div class="business-tabs">
      <el-tabs v-model="activeTab" type="card">
        <el-tab-pane label="租赁项目统计" name="lease">
          <LeaseProjectDashboard />
        </el-tab-pane>
        <el-tab-pane label="销售项目统计" name="sales">
          <SalesProjectDashboard />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import LeaseProjectDashboard from '@/components/LeaseProjectDashboard.vue'
import SalesProjectDashboard from '@/components/SalesProjectDashboard.vue'

const activeTab = ref('lease')
</script>

<style scoped lang="scss">
.business-project-page {
  padding: 0;
}

.page-header {
  margin-bottom: 24px;
  padding: 24px 0;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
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

.business-tabs {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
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