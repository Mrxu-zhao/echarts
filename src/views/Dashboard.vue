<template>
  <div class="dashboard-layout">
    <!-- 侧边栏导航 -->
    <el-aside width="240px" class="sidebar">
      <div class="sidebar-header">
        <h2 class="sidebar-title">智能数据可视化</h2>
        <p class="sidebar-subtitle">土地与经营项目统计</p>
      </div>
      
      <el-menu
        :default-active="$route.path"
        router
        class="sidebar-menu"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
      >
        <el-menu-item index="/">
          <el-icon><DataAnalysis /></el-icon>
          <span>数据概览</span>
        </el-menu-item>
        
        <el-sub-menu index="land">
          <template #title>
            <el-icon><OfficeBuilding /></el-icon>
            <span>土地项目统计</span>
          </template>
          <el-menu-item index="/land-investment">
            <el-icon><TrendCharts /></el-icon>
            <span>投资汇总</span>
          </el-menu-item>
        </el-sub-menu>
        
        <el-sub-menu index="business">
          <template #title>
            <el-icon><Shop /></el-icon>
            <span>经营项目统计</span>
          </template>
          <el-menu-item index="/business-project">
            <el-icon><PieChart /></el-icon>
            <span>租赁与销售</span>
          </el-menu-item>
        </el-sub-menu>
        
        <el-sub-menu index="contract">
          <template #title>
            <el-icon><Document /></el-icon>
            <span>合同金额汇总</span>
          </template>
          <el-menu-item index="/contract-analysis">
            <el-icon><Money /></el-icon>
            <span>收支分析</span>
          </el-menu-item>
          <el-menu-item index="/contract-expense">
            <el-icon><TrendCharts /></el-icon>
            <span>支出合同分析</span>
          </el-menu-item>
          <el-menu-item index="/contract-income">
            <el-icon><TrendCharts /></el-icon>
            <span>收入合同分析</span>
          </el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

    <!-- 主内容区域 -->
    <el-container>
      <!-- 顶部导航栏 -->
      <el-header class="header">
        <div class="header-content">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ $route.meta.title }}</el-breadcrumb-item>
          </el-breadcrumb>
          
          <div class="header-actions">
            <el-button :icon="Refresh" circle @click="refreshData" />
            <el-button :icon="Setting" circle @click="showSettings" />
            <el-dropdown>
              <el-button :icon="User" circle />
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>个人中心</el-dropdown-item>
                  <el-dropdown-item>系统设置</el-dropdown-item>
                  <el-dropdown-item divided>退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </el-header>

      <!-- 主内容 -->
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { 
  DataAnalysis, 
  OfficeBuilding, 
  Shop, 
  Document, 
  TrendCharts, 
  PieChart, 
  Money,
  Refresh,
  Setting,
  User
} from '@element-plus/icons-vue'

const refreshData = () => {
  // 刷新数据逻辑
  window.location.reload()
}

const showSettings = () => {
  // 显示设置弹窗
  console.log('显示设置')
}
</script>

<style scoped lang="scss">
.dashboard-layout {
  display: flex;
  height: 100vh;
  background-color: #f5f7fa;
}

.sidebar {
  background-color: #304156;
  box-shadow: 2px 0 6px rgba(0, 21, 41, 0.35);
  
  .sidebar-header {
    padding: 20px;
    text-align: center;
    border-bottom: 1px solid #434a50;
    
    .sidebar-title {
      color: #ffffff;
      font-size: 18px;
      font-weight: 600;
      margin: 0 0 8px 0;
    }
    
    .sidebar-subtitle {
      color: #bfcbd9;
      font-size: 12px;
      margin: 0;
    }
  }
  
  .sidebar-menu {
    border-right: none;
    background-color: #304156;
    
    .el-menu-item {
      height: 48px;
      line-height: 48px;
      
      &:hover {
        background-color: #263445 !important;
      }
      
      &.is-active {
        background-color: #1890ff !important;
      }
    }
    
    .el-sub-menu__title {
      height: 48px;
      line-height: 48px;
      
      &:hover {
        background-color: #263445 !important;
      }
    }
  }
}

.header {
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  padding: 0;
  
  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 100%;
    padding: 0 24px;
  }
  
  .header-actions {
    display: flex;
    align-items: center;
    gap: 12px;
  }
}

.main-content {
  padding: 20px;
  overflow-y: auto;
  background-color: #f5f7fa;
}

// 响应式处理
@media (max-width: 768px) {
  .dashboard-layout {
    flex-direction: column;
  }
  
  .sidebar {
    width: 100% !important;
    height: auto;
    max-height: 200px;
    overflow-y: auto;
  }
  
  .main-content {
    padding: 12px;
  }
}
</style>