<template>
  <div class="repair-container">
    <h2>维修管理系统</h2>
    
    <!-- 学生显示绑定宿舍号 -->
    <div v-if="userRole === 'student'" style="margin-bottom: 10px; color: #666;">
      当前操作：{{ bindDormId }} 宿舍维修申请
    </div>

    <!-- 申请/新增按钮（区分权限） -->
    <div class="ops-bar" style="margin-bottom: 20px;">
      <el-button type="primary" @click="openAddDialog">
        {{ userRole === 'admin' ? '新增维修记录' : '提交维修申请' }}
      </el-button>
      
      <!-- 管理员专属筛选 -->
      <el-select v-model="filterStatus" placeholder="筛选维修状态" style="margin-left: 10px;" v-if="userRole === 'admin'">
        <el-option label="待处理" value="pending"></el-option>
        <el-option label="处理中" value="processing"></el-option>
        <el-option label="已完成" value="completed"></el-option>
      </el-select>
    </div>

    <!-- 维修记录表格（数据隔离） -->
    <el-table :data="filterRepairList" border style="width: 100%;">
      <el-table-column prop="id" label="序号" width="80"></el-table-column>
      <el-table-column prop="dormId" label="宿舍号" width="120"></el-table-column>
      <el-table-column prop="repairType" label="维修类型" width="120">
        <template #default="{ row }">
          <el-tag>{{ row.repairType === 'electric' ? '电路故障' : (row.repairType === 'water' ? '水管故障' : '其他故障') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="repairDesc" label="故障描述" min-width="200"></el-table-column>
      <el-table-column prop="repairStatus" label="维修状态" width="120">
        <template #default="{ row }">
          <el-tag :type="row.repairStatus === 'pending' ? 'warning' : (row.repairStatus === 'processing' ? 'info' : 'success')">
            {{ row.repairStatus === 'pending' ? '待处理' : (row.repairStatus === 'processing' ? '处理中' : '已完成') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="applyTime" label="申请时间" width="180"></el-table-column>
      <el-table-column prop="repairer" label="维修人员" width="120" v-if="userRole === 'admin'"></el-table-column>
      
      <!-- 操作列（区分权限） -->
      <el-table-column label="操作" width="150">
        <template #default="{ row }">
          <!-- 管理员：修改状态/删除 -->
          <template v-if="userRole === 'admin'">
            <el-button type="text" @click="updateStatus(row)">修改状态</el-button>
            <el-button type="text" style="color: red;" @click="deleteRepair(row.id)">删除</el-button>
          </template>
          <!-- 学生：仅可查看，或取消申请（待处理状态） -->
          <template v-else>
            <el-button type="text" @click="cancelApply(row.id)" v-if="row.repairStatus === 'pending'">取消申请</el-button>
            <span v-else style="color: #999;">不可操作</span>
          </template>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增/编辑维修申请弹窗 -->
    <el-dialog v-model="dialogVisible" :title="userRole === 'admin' ? '新增维修记录' : `${bindDormId} 宿舍维修申请`" width="450px">
      <el-form :model="repairForm" label-width="100px">
        <el-form-item label="宿舍号" required v-if="userRole === 'admin'">
          <el-input v-model="repairForm.dormId" placeholder="请输入宿舍号"></el-input>
        </el-form-item>
        <!-- 学生自动填充宿舍号 -->
        <el-form-item label="宿舍号" v-if="userRole === 'student'">
          <el-input v-model="repairForm.dormId" disabled></el-input>
        </el-form-item>
        <el-form-item label="维修类型" required>
          <el-select v-model="repairForm.repairType" placeholder="请选择维修类型">
            <el-option label="电路故障" value="electric"></el-option>
            <el-option label="水管故障" value="water"></el-option>
            <el-option label="其他故障" value="other"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="故障描述" required>
          <el-input v-model="repairForm.repairDesc" type="textarea" rows="3" placeholder="请详细描述故障情况"></el-input>
        </el-form-item>
        <!-- 管理员专属字段 -->
        <el-form-item label="维修状态" v-if="userRole === 'admin'">
          <el-select v-model="repairForm.repairStatus">
            <el-option label="待处理" value="pending"></el-option>
            <el-option label="处理中" value="processing"></el-option>
            <el-option label="已完成" value="completed"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="维修人员" v-if="userRole === 'admin'">
          <el-input v-model="repairForm.repairer" placeholder="请输入维修人员姓名"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRepair">提交</el-button>
      </template>
    </el-dialog>

    <!-- 修改状态弹窗（仅管理员） -->
    <el-dialog v-model="statusDialogVisible" title="修改维修状态" width="300px">
      <el-form :model="statusForm" label-width="80px">
        <el-form-item label="维修状态" required>
          <el-select v-model="statusForm.repairStatus">
            <el-option label="待处理" value="pending"></el-option>
            <el-option label="处理中" value="processing"></el-option>
            <el-option label="已完成" value="completed"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="statusDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmStatus">确认修改</el-button>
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
const statusDialogVisible = ref(false)
const filterStatus = ref('')

// 维修记录数据
const repairList = ref([
  { id: 1, dormId: '101', repairType: 'electric', repairDesc: '插座接触不良，无法通电', repairStatus: 'pending', applyTime: '2026-03-10 10:00:00', repairer: '' },
  { id: 2, dormId: '102', repairType: 'water', repairDesc: '水龙头漏水，水管老化', repairStatus: 'processing', applyTime: '2026-03-09 15:00:00', repairer: '王师傅' },
  { id: 3, dormId: '103', repairType: 'other', repairDesc: '门锁损坏，无法正常关闭', repairStatus: 'completed', applyTime: '2026-03-08 09:30:00', repairer: '李师傅' }
])

// 表单数据
const repairForm = ref({
  id: '',
  dormId: '',
  repairType: '',
  repairDesc: '',
  repairStatus: 'pending', // 默认待处理
  applyTime: '',
  repairer: ''
})

const statusForm = ref({
  repairStatus: '',
  currentId: ''
})

// 计算属性：过滤维修记录（核心隔离）
const filterRepairList = computed(() => {
  let list = repairList.value
  // 1. 学生仅看绑定宿舍
  if (userRole.value === 'student' && bindDormId.value) {
    list = list.filter(item => item.dormId === bindDormId.value)
  }
  // 2. 管理员筛选状态
  if (userRole.value === 'admin' && filterStatus.value) {
    list = list.filter(item => item.repairStatus === filterStatus.value)
  }
  return list
})

// 打开弹窗
const openAddDialog = () => {
  repairForm.value = {
    id: '',
    dormId: userRole.value === 'student' ? bindDormId.value : '',
    repairType: '',
    repairDesc: '',
    repairStatus: 'pending',
    applyTime: new Date().toLocaleString(),
    repairer: ''
  }
  dialogVisible.value = true
}

// 保存维修记录/申请
const saveRepair = () => {
  if (!repairForm.value.repairType || !repairForm.value.repairDesc) {
    ElMessage.warning('请填写维修类型和故障描述！')
    return
  }

  if (userRole.value === 'admin') {
    // 管理员新增
    repairForm.value.id = repairList.value.length + 1
    repairList.value.unshift(repairForm.value)
    saveRepairList()
    ElMessage.success('维修记录新增成功！')
  } else {
    // 学生提交申请
    repairForm.value.id = repairList.value.length + 1
    repairList.value.push(repairForm.value)
    saveRepairList()
    ElMessage.success(`${bindDormId.value} 宿舍维修申请提交成功！等待处理`)
  }

  dialogVisible.value = false
}

// 修改维修状态（仅管理员）
const updateStatus = (row) => {
  statusForm.value = {
    repairStatus: row.repairStatus,
    currentId: row.id
  }
  statusDialogVisible.value = true
}

// 确认修改状态
const confirmStatus = () => {
  const index = repairList.value.findIndex(item => item.id === statusForm.value.currentId)
  if (index > -1) {
    repairList.value[index].repairStatus = statusForm.value.repairStatus
    saveRepairList()
    ElMessage.success('维修状态修改成功！')
  }
  statusDialogVisible.value = false
}

// 删除维修记录（仅管理员）
const deleteRepair = (id) => {
  repairList.value = repairList.value.filter(item => item.id !== id)
  saveRepairList()
  ElMessage.success('维修记录删除成功！')
}

// 取消维修申请（仅学生，待处理状态）
const cancelApply = (id) => {
  repairList.value = repairList.value.filter(item => item.id !== id)
  saveRepairList()
  ElMessage.success('维修申请已取消！')
}

// 初始化
onMounted(() => {
  userRole.value = localStorage.getItem('userRole') || ''
  bindDormId.value = localStorage.getItem('bindDormId') || ''
  loadRepairList()
})

// 加载维修记录
const loadRepairList = () => {
  const storedData = localStorage.getItem('repairList')
  if (storedData) {
    repairList.value = JSON.parse(storedData)
  } else {
    // 初始化默认数据
    repairList.value = [
      { id: 1, dormId: '101', repairType: 'electric', repairDesc: '插座接触不良，无法通电', repairStatus: 'pending', applyTime: '2026-03-10 10:00:00', repairer: '' },
      { id: 2, dormId: '102', repairType: 'water', repairDesc: '水龙头漏水，水管老化', repairStatus: 'processing', applyTime: '2026-03-09 15:00:00', repairer: '王师傅' },
      { id: 3, dormId: '103', repairType: 'other', repairDesc: '门锁损坏，无法正常关闭', repairStatus: 'completed', applyTime: '2026-03-08 09:30:00', repairer: '李师傅' }
    ]
    saveRepairList()
  }
}

// 保存维修记录到本地存储
const saveRepairList = () => {
  localStorage.setItem('repairList', JSON.stringify(repairList.value))
}
</script>

<style scoped>
.repair-container {
  padding: 20px;
}

.ops-bar {
  display: flex;
  align-items: center;
}

:deep(.el-tag) {
  font-size: 12px;
}
</style>