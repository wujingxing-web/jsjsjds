<template>
  <div id="app">
    <!-- 页面加载状态 -->
    <div v-if="isLoading" class="loading-mask">
      <el-card style="width: 300px; text-align: center; padding: 30px 0;">
        <el-icon size="40" color="#409eff"><Loading /></el-icon>
        <p style="margin-top: 15px; font-size: 16px;">系统加载中...</p>
      </el-card>
    </div>

    <!-- 路由出口（核心功能保留） -->
    <router-view v-if="!isLoading" />

    <!-- 全局错误兜底 -->
    <div v-if="hasError" class="error-mask">
      <el-card style="width: 400px; text-align: center;">
        <el-icon size="50" color="#f56c6c"><Warning /></el-icon>
        <h3 style="margin: 20px 0;">页面加载出错</h3>
        <p style="color: #666; margin-bottom: 20px;">{{ errorMsg }}</p>
        <el-button type="primary" @click="refreshPage">刷新页面</el-button>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onErrorCaptured } from 'vue'
import { ElMessage } from 'element-plus'
import { Loading, Warning } from '@element-plus/icons-vue'

// 加载状态
const isLoading = ref(true)
// 错误状态
const hasError = ref(false)
const errorMsg = ref('')

// 页面加载完成后关闭loading
onMounted(() => {
  // 模拟加载（实际项目可替换为接口请求完成后的逻辑）
  setTimeout(() => {
    isLoading.value = false
  }, 500)
})

// 捕获全局错误
onErrorCaptured((err) => {
  hasError.value = true
  errorMsg.value = err.message || '未知错误'
  isLoading.value = false
  ElMessage.error(`页面出错：${errorMsg.value}`)
  // 返回true阻止错误继续传播
  return true
})

// 刷新页面
const refreshPage = () => {
  window.location.reload()
}
</script>

<style>
/* 全局样式重置（更完善） */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  min-height: 100vh;
}

body {
  font-family: "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "微软雅黑", Arial, sans-serif;
  background-color: #f5f7fa; /* 全局背景色，避免白屏突兀 */
  color: #303133; /* 全局文字色，提升可读性 */
}

/* 加载遮罩样式 */
.loading-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

/* 错误页面样式 */
.error-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

/* 全局滚动条优化（可选） */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 全局链接样式 */
a {
  text-decoration: none;
  color: #409eff;
}

a:hover {
  color: #66b1ff;
}

/* 适配Element Plus组件的全局样式 */
:root {
  --el-color-primary: #409eff;
  --el-color-success: #67c23a;
  --el-color-warning: #e6a23c;
  --el-color-danger: #f56c6c;
  --el-color-info: #909399;
}
</style>