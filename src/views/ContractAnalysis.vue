<template>
  <div class="contract-analysis-page">
    <div class="page-header">
      <h1 class="page-title">合同金额汇总</h1>
      <div class="page-description">
        合同收支统计分析与对比
      </div>
    </div>
    
    <div class="contract-tabs">
      <el-tabs v-model="activeTab" type="card">
        <el-tab-pane label="支出类合同" name="expense">
          <ContractExpenseDashboard />
        </el-tab-pane>
        <el-tab-pane label="收入类合同" name="income">
          <ContractIncomeDashboard />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import ContractExpenseDashboard from '@/components/ContractExpenseDashboard.vue'
import ContractIncomeDashboard from '@/components/ContractIncomeDashboard.vue'

const activeTab = ref('expense')
</script>

<style scoped lang="scss">
.contract-analysis-page {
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

.contract-tabs {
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