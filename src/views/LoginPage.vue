<template>
  <div class="login-container">
    <el-card shadow="hover" style="width: 400px;">
      <div class="login-title" style="text-align: center; margin-bottom: 20px; font-size: 18px; font-weight: bold;">
        宿舍管理系统登录
      </div>
      <el-form
        :model="loginForm"
        :rules="loginRules"
        ref="loginFormRef"
        label-width="80px"
      >
        <el-form-item label="账号" prop="username">
          <el-input v-model="loginForm.username" placeholder="请输入账号"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="loginForm.password" type="password" placeholder="请输入密码"></el-input>
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="loginForm.role" placeholder="请选择角色">
            <el-option label="管理员" value="admin"></el-option>
            <el-option label="学生" value="student"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleLogin" style="width: 100%;" :loading="isLoading">登录</el-button>
        </el-form-item>
        <el-form-item style="text-align: center;">
          <el-button type="text" @click="$router.push('/register')">没有账号？去注册</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { login } from '@/api'

const router = useRouter()
const loginFormRef = ref(null)
const isLoading = ref(false)

const loginForm = ref({
  username: '',
  password: '',
  role: ''
})

const loginRules = ref({
  username: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { min: 2, max: 20, message: '账号长度 2-20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 个字符', trigger: 'blur' }
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' }
  ]
})

const handleLogin = async () => {
  try {
    // 表单校验
    await loginFormRef.value.validate()
    isLoading.value = true

    // 调用模拟API登录
    const result = await login(loginForm.value.username, loginForm.value.password, loginForm.value.role)

    if (result.success) {
      // 清空旧的登录状态
      localStorage.removeItem('isLogin')
      localStorage.removeItem('userRole')
      localStorage.removeItem('username')
      localStorage.removeItem('bindDormId')
      
      // 设置登录状态
      localStorage.setItem('isLogin', 'true')
      localStorage.setItem('userRole', loginForm.value.role)
      localStorage.setItem('username', result.data.username)
      
      if (loginForm.value.role === 'student') {
        localStorage.setItem('bindDormId', result.data.dormId)
      }
      
      ElMessage.success('登录成功！')
      router.push('/home')
    } else {
      ElMessage.error(result.message || '登录失败！')
    }
  } catch (err) {
    ElMessage.warning('请完善表单信息')
    console.error('登录错误:', err)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.login-container {
  background-color: #f5f5f5;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.el-card) {
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}
</style>
