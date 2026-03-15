<template>
  <div class="recharge-container">
    <h2>电费充值管理</h2>
    
    <!-- 学生显示绑定宿舍号 -->
    <div v-if="userRole === 'student'" style="margin-bottom: 10px; color: #666;">
      当前操作：{{ bindDormId }} 宿舍电费充值
    </div>

    <!-- 管理员专属：新增充值记录 -->
    <div v-if="userRole === 'admin'" class="admin-ops" style="margin-bottom: 20px;">
      <el-button type="primary" @click="openAddDialog">新增充值记录</el-button>
    </div>

    <!-- 充值记录表格（数据隔离） -->
    <el-table :data="filterRechargeList" border style="width: 100%;">
      <el-table-column prop="id" label="序号" width="80"></el-table-column>
      <el-table-column prop="dormId" label="宿舍号" width="120"></el-table-column>
      <el-table-column prop="rechargeAmount" label="充值金额(元)" width="120"></el-table-column>
      <el-table-column prop="balance" label="剩余余额(元)" width="120"></el-table-column>
      <el-table-column prop="rechargeTime" label="充值时间" width="180"></el-table-column>
      <el-table-column prop="operator" label="操作员" width="120" v-if="userRole === 'admin'"></el-table-column>
      <!-- 管理员专属操作列 -->
      <el-table-column label="操作" width="120" v-if="userRole === 'admin'">
        <template #default="{ row }">
          <el-button type="text" style="color: red;" @click="deleteRecharge(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增充值记录弹窗（管理员）/ 学生充值弹窗 -->
    <el-dialog v-model="dialogVisible" :title="userRole === 'admin' ? '新增充值记录' : `${bindDormId} 宿舍电费充值`" width="400px">
      <el-form :model="rechargeForm" label-width="100px">
        <el-form-item label="宿舍号" required v-if="userRole === 'admin'">
          <el-input v-model="rechargeForm.dormId" placeholder="请输入宿舍号"></el-input>
        </el-form-item>
        <!-- 学生自动填充绑定宿舍号 -->
        <el-form-item label="宿舍号" v-if="userRole === 'student'">
          <el-input v-model="rechargeForm.dormId" disabled></el-input>
        </el-form-item>
        <el-form-item label="充值金额" required>
          <el-input v-model="rechargeForm.rechargeAmount" type="number" placeholder="请输入充值金额"></el-input>
        </el-form-item>
        <el-form-item label="操作员" v-if="userRole === 'admin'">
          <el-input v-model="rechargeForm.operator" placeholder="请输入操作员姓名"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRecharge">确认充值</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

// 核心变量
const userRole = ref('')
const bindDormId = ref('')
const dialogVisible = ref(false)

// 充值记录数据
const rechargeList = ref([
  { id: 1, dormId: '101', rechargeAmount: 100, balance: 150, rechargeTime: '2026-03-10 09:00:00', operator: '张管理员' },
  { id: 2, dormId: '102', rechargeAmount: 200, balance: 220, rechargeTime: '2026-03-09 14:30:00', operator: '李管理员' },
  { id: 3, dormId: '103', rechargeAmount: 150, balance: 180, rechargeTime: '2026-03-08 11:20:00', operator: '王管理员' }
])

// 充值表单
const rechargeForm = ref({
  id: '',
  dormId: '',
  rechargeAmount: '',
  balance: '',
  rechargeTime: '',
  operator: ''
})

// 计算属性：过滤充值记录（核心隔离）
const filterRechargeList = computed(() => {
  if (userRole.value === 'student' && bindDormId.value) {
    return rechargeList.value.filter(item => item.dormId === bindDormId.value)
  }
  return rechargeList.value
})

// 打开充值弹窗
const openAddDialog = () => {
  rechargeForm.value = {
    id: '',
    dormId: userRole.value === 'student' ? bindDormId.value : '', // 学生自动填充
    rechargeAmount: '',
    balance: '',
    rechargeTime: new Date().toLocaleString(),
    operator: userRole.value === 'admin' ? '' : ''
  }
  dialogVisible.value = true
}

// 保存充值记录
const saveRecharge = () => {
  if (!rechargeForm.value.rechargeAmount || rechargeForm.value.rechargeAmount <= 0) {
    ElMessage.warning('请输入有效的充值金额！')
    return
  }

  // 计算剩余余额
  const currentRecord = rechargeList.value.find(item => item.dormId === rechargeForm.value.dormId)
  const newBalance = currentRecord ? currentRecord.balance + Number(rechargeForm.value.rechargeAmount) : Number(rechargeForm.value.rechargeAmount)

  if (userRole.value === 'admin') {
    // 管理员新增
    rechargeForm.value.id = rechargeList.value.length + 1
    rechargeForm.value.balance = newBalance
    rechargeList.value.unshift(rechargeForm.value)
    saveRechargeList()
    ElMessage.success('充值记录新增成功！')
  } else {
    // 学生充值（更新已有记录）
    if (currentRecord) {
      currentRecord.balance = newBalance
      currentRecord.rechargeTime = new Date().toLocaleString()
      currentRecord.rechargeAmount = Number(rechargeForm.value.rechargeAmount)
    } else {
      // 学生首次充值
      rechargeForm.value.id = rechargeList.value.length + 1
      rechargeForm.value.balance = newBalance
      rechargeForm.value.rechargeTime = new Date().toLocaleString()
      rechargeForm.value.operator = '学生自助'
      rechargeList.value.push(rechargeForm.value)
    }
    saveRechargeList()
    ElMessage.success(`${bindDormId.value} 宿舍充值 ${rechargeForm.value.rechargeAmount} 元成功！剩余余额：${newBalance} 元`)
  }

  dialogVisible.value = false
}

// 删除充值记录（仅管理员）
const deleteRecharge = (id) => {
  rechargeList.value = rechargeList.value.filter(item => item.id !== id)
  saveRechargeList()
  ElMessage.success('充值记录删除成功！')
}

// 初始化
onMounted(() => {
  userRole.value = localStorage.getItem('userRole') || ''
  bindDormId.value = localStorage.getItem('bindDormId') || ''
  loadRechargeList()
  // 学生默认打开充值弹窗（可选）
  if (userRole.value === 'student' && filterRechargeList.value.length === 0) {
    setTimeout(() => openAddDialog(), 500)
  }
})

// 加载充值记录
const loadRechargeList = () => {
  const storedData = localStorage.getItem('rechargeList')
  if (storedData) {
    rechargeList.value = JSON.parse(storedData)
  } else {
    // 初始化默认数据
    rechargeList.value = [
      { id: 1, dormId: '101', rechargeAmount: 100, balance: 150, rechargeTime: '2026-03-10 09:00:00', operator: '张管理员' },
      { id: 2, dormId: '102', rechargeAmount: 200, balance: 220, rechargeTime: '2026-03-09 14:30:00', operator: '李管理员' },
      { id: 3, dormId: '103', rechargeAmount: 150, balance: 180, rechargeTime: '2026-03-08 11:20:00', operator: '王管理员' }
    ]
    saveRechargeList()
  }
}

// 保存充值记录到本地存储
const saveRechargeList = () => {
  localStorage.setItem('rechargeList', JSON.stringify(rechargeList.value))
}
</script>

<style scoped>
.recharge-container {
  padding: 20px;
}

.admin-ops {
  margin-bottom: 10px;
}
</style>