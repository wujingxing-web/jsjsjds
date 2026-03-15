<template>
  <div class="register-container">
    <el-card class="register-card" shadow="hover">
      <div class="register-title">学生账号注册</div>
      <el-form :model="registerForm" :rules="registerRules" ref="registerFormRef" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="registerForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="registerForm.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPwd">
          <el-input v-model="registerForm.confirmPwd" type="password" placeholder="请再次输入密码" />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="registerForm.name" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="registerForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="宿舍号" prop="dormId">
          <el-input v-model="registerForm.dormId" placeholder="请输入宿舍号" />
        </el-form-item>
        <el-form-item label="床位号" prop="bedNumber">
          <el-select v-model="registerForm.bedNumber" placeholder="请选择床位号">
            <el-option label="1号床" value="1" />
            <el-option label="2号床" value="2" />
            <el-option label="3号床" value="3" />
            <el-option label="4号床" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleRegister" class="register-btn" :loading="isLoading">注册</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { registerStudent } from '@/api'

const router = useRouter()
const registerFormRef = ref(null)
const isLoading = ref(false)

// 注册表单数据
const registerForm = reactive({
  username: '',
  password: '',
  confirmPwd: '',
  name: '',
  phone: '',
  dormId: '',
  bedNumber: ''
})

// 表单校验规则
const registerRules = reactive({
  username: [{ required: true, message: '用户名不能为空', trigger: 'blur' }],
  password: [{ required: true, message: '密码不能为空', trigger: 'blur' }],
  confirmPwd: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  name: [{ required: true, message: '姓名不能为空', trigger: 'blur' }],
  phone: [
    { required: true, message: '手机号不能为空', trigger: 'blur' },
    { pattern: /^1\d{10}$/, message: '手机号格式错误', trigger: 'blur' }
  ],
  dormId: [{ required: true, message: '宿舍号不能为空', trigger: 'blur' }],
  bedNumber: [{ required: true, message: '床位号不能为空', trigger: 'blur' }]
})

// 注册提交逻辑
const handleRegister = async () => {
  if (!registerFormRef.value) {
    ElMessage.error('表单引用错误')
    return
  }
  
  const valid = await registerFormRef.value.validate().catch(() => false)
  if (!valid) return
  
  isLoading.value = true
  
  try {
    const result = await registerStudent({
      username: registerForm.username,
      password: registerForm.password,
      name: registerForm.name,
      phone: registerForm.phone,
      dormId: registerForm.dormId,
      bedNumber: registerForm.bedNumber
    })
    
    if (result.success) {
      ElMessage.success('注册成功')
      router.push('/login')
    } else {
      ElMessage.warning(result.message)
    }
  } catch (error) {
    ElMessage.error('注册失败，请重试')
    console.error('注册错误:', error)
  } finally {
    isLoading.value = false
  }
}

// 重置表单
const resetForm = () => {
  registerFormRef.value?.resetFields()
}
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f5f5;
}

.register-card {
  width: 450px;
  padding: 20px;
}

.register-title {
  text-align: center;
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 20px;
  color: #303133;
}

.register-btn {
  width: 100px;
}
</style>
