<template>
  <div class="home-container">
    <!-- 顶部导航栏 -->
    <div class="header">
      <div class="header-left">
        <el-icon size="24" color="#409eff"><House /></el-icon>
        <h1 class="title">宿舍管理系统</h1>
      </div>
      <div class="header-right">
        <el-badge :value="userRole === 'admin' ? '管理员' : '学生'" :type="userRole === 'admin' ? 'warning' : 'primary'">
          <span class="user-info">当前登录：{{ username }}</span>
        </el-badge>
        <!-- 修复：使用组件形式的 CircleClose 图标 -->
        <el-link 
          @click="logout" 
          style="margin-left: 15px; color: #409eff;"
        >
          <el-icon><CircleClose /></el-icon>
          退出登录
        </el-link>
      </div>
    </div>

    <!-- 欢迎语区域 -->
    <div class="welcome-section">
      <el-card shadow="none" class="welcome-card">
        <div class="welcome-text">
          <h2>欢迎回来，{{ username }}！</h2>
          <p>{{ userRole === 'admin' ? '您可以管理所有宿舍相关数据' : `您当前绑定的宿舍是：${bindDormId || '未绑定'}` }}</p>
        </div>
      </el-card>
    </div>

    <!-- 功能菜单区域 -->
    <div class="menu-container">
      <h3 class="menu-title">功能菜单</h3>
      <div class="menu-grid">
        <!-- 所有人可见 -->
        <el-card 
          shadow="hover" 
          @click="toPage('/electric')" 
          class="menu-card"
          hoverable
        >
          <div class="menu-card-content">
            <el-icon size="28" color="#409eff"><DataAnalysis /></el-icon>
            <p class="menu-card-text">用电管理</p>
          </div>
        </el-card>

        <el-card 
          shadow="hover" 
          @click="toPage('/recharge')" 
          class="menu-card"
          hoverable
        >
          <div class="menu-card-content">
            <el-icon size="28" color="#67c23a"><Document /></el-icon>
            <p class="menu-card-text">电费充值</p>
          </div>
        </el-card>

        <el-card 
          shadow="hover" 
          @click="toPage('/repair')" 
          class="menu-card"
          hoverable
        >
          <div class="menu-card-content">
            <el-icon size="28" color="#e6a23c"><Setting /></el-icon>
            <p class="menu-card-text">维修管理</p>
          </div>
        </el-card>

        <!-- 仅管理员可见 -->
        <el-card 
          shadow="hover" 
          @click="toPage('/student')" 
          class="menu-card"
          hoverable
          v-if="userRole === 'admin'"
        >
          <div class="menu-card-content">
            <el-icon size="28" color="#909399"><User /></el-icon>
            <p class="menu-card-text">学生管理</p>
          </div>
        </el-card>

        <el-card 
          shadow="hover" 
          @click="toPage('/dorm')" 
          class="menu-card"
          hoverable
          v-if="userRole === 'admin'"
        >
          <div class="menu-card-content">
            <el-icon size="28" color="#f56c6c"><HomeFilled /></el-icon>
            <p class="menu-card-text">宿舍管理</p>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
// 仅保留必要的导入，删除 Vuex 相关
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
// 保留所有使用的图标
import { 
  DataAnalysis, Document, Setting, User, HomeFilled, 
  House, CircleClose 
} from '@element-plus/icons-vue'

const router = useRouter()

// 用 ref 管理状态（替代 Vuex）
const username = ref('')
const userRole = ref('')
const bindDormId = ref('')

// 页面跳转
const toPage = (path) => {
  ElMessage.info(`正在进入${getPathName(path)}页面...`)
  router.push(path)
}

// 辅助函数：根据路径获取页面名称
const getPathName = (path) => {
  const nameMap = {
    '/electric': '用电管理',
    '/recharge': '电费充值',
    '/repair': '维修管理',
    '/student': '学生管理',
    '/dorm': '宿舍管理'
  }
  return nameMap[path] || '功能'
}

// 退出登录（仅用 localStorage）
const logout = () => {
  ElMessageBox.confirm(
    '确定要退出登录吗？',
    '退出确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    // 清空本地存储
    localStorage.removeItem('isLogin')
    localStorage.removeItem('userRole')
    localStorage.removeItem('username')
    localStorage.removeItem('bindDormId')
    
    ElMessage.success('退出登录成功！')
    router.push('/login')
  }).catch(() => {
    ElMessage.info('已取消退出')
  })
}

// 初始化：读取本地存储 + 未登录拦截
onMounted(() => {
  // 读取用户信息
  username.value = localStorage.getItem('username') || ''
  userRole.value = localStorage.getItem('userRole') || ''
  bindDormId.value = localStorage.getItem('bindDormId') || ''

  // 调试信息
  console.log('LocalStorage 内容:', {
    isLogin: localStorage.getItem('isLogin'),
    userRole: localStorage.getItem('userRole'),
    username: localStorage.getItem('username'),
    bindDormId: localStorage.getItem('bindDormId')
  })

  // 未登录拦截
  if (!localStorage.getItem('isLogin')) {
    ElMessage.warning('请先登录！')
    router.push('/login')
  }
})
</script>

<style scoped>
.home-container {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.header {
  padding: 0 24px;
  height: 64px;
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.04);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  font-size: 14px;
  color: #606266;
}

.welcome-section {
  padding: 24px;
}

.welcome-card {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
}

.welcome-text h2 {
  font-size: 18px;
  color: #303133;
  margin: 0 0 8px 0;
}

.welcome-text p {
  font-size: 14px;
  color: #606266;
  margin: 0;
}

.menu-container {
  padding: 0 24px 24px;
}

.menu-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 16px 0;
}

.menu-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
}

.menu-card {
  height: 120px;
  cursor: pointer;
  border-radius: 6px;
  border: 1px solid #e6e6e6;
  transition: all 0.3s ease;
}

.menu-card:hover {
  transform: translateY(-5px);
  border-color: #409eff;
  box-shadow: 0 8px 16px rgba(64, 158, 255, 0.1);
}

.menu-card-content {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 12px;
}

.menu-card-text {
  font-size: 14px;
  color: #303133;
  margin: 0;
  font-weight: 500;
}

/* 优化 el-link 样式 */
:deep(.el-link) {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  text-decoration: none;
}
:deep(.el-link:hover) {
  color: #66b1ff;
  text-decoration: underline;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .header {
    height: 56px;
    padding: 0 16px;
  }
  
  .title {
    font-size: 18px;
  }
  
  .menu-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .menu-grid {
    grid-template-columns: 1fr;
  }
  
  .header-right {
    flex-direction: column;
    gap: 8px;
    align-items: flex-end;
  }
}
</style>