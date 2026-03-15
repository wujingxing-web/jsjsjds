<template>
  <div class="admin-student-manage">
    <div class="page-header">
      <h2>学生信息管理</h2>
      <el-input 
        v-model="searchKey" 
        placeholder="按姓名/账号/宿舍号搜索" 
        style="width: 300px;"
        clearable
      />
    </div>

    <div class="batch-op" style="margin-top: 10px;">
      <el-button 
        type="danger" 
        @click="batchDelete"
        :disabled="selectedStudents.length === 0"
      >
        批量删除
      </el-button>
      <el-button 
        type="primary" 
        @click="refreshList"
      >
        刷新列表
      </el-button>
    </div>

    <el-table 
      :data="filterStudentList" 
      border 
      stripe 
      style="width: 100%; margin-top: 20px;"
      @selection-change="handleSelectionChange"
      v-loading="loading"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column prop="username" label="学生账号" min-width="120" />
      <el-table-column prop="name" label="真实姓名" min-width="100" />
      <el-table-column prop="phone" label="手机号" min-width="130" />
      <el-table-column prop="dormId" label="绑定宿舍" min-width="120" />
      <el-table-column prop="bedNumber" label="床位号" min-width="100" />
      <el-table-column prop="createTime" label="注册时间" min-width="180" />
      <el-table-column prop="status" label="账号状态" min-width="100">
        <template #default="scope">
          <el-tag :type="scope.row.status === '正常' ? 'success' : 'danger'">
            {{ scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" min-width="150">
        <template #default="scope">
          <el-button 
            type="primary" 
            size="small" 
            @click="openEditDialog(scope.row)"
          >
            编辑
          </el-button>
          <el-button 
            type="danger" 
            size="small" 
            @click="deleteStudent(scope.row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog 
      v-model="editDialogVisible" 
      title="编辑学生信息" 
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form 
        :model="editForm" 
        label-width="80px" 
        :rules="editRules"
        ref="editFormRef"
      >
        <el-form-item label="真实姓名" prop="name">
          <el-input v-model="editForm.name" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="editForm.phone" />
        </el-form-item>
        <el-form-item label="绑定宿舍" prop="dormId">
          <el-input v-model="editForm.dormId" />
        </el-form-item>
        <el-form-item label="床位号" prop="bedNumber">
          <el-select v-model="editForm.bedNumber">
            <el-option label="1号床" value="1" />
            <el-option label="2号床" value="2" />
            <el-option label="3号床" value="3" />
            <el-option label="4号床" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="账号状态" prop="status">
          <el-select v-model="editForm.status">
            <el-option label="正常" value="正常" />
            <el-option label="禁用" value="禁用" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEdit" :loading="saving">保存修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getStudents, updateStudent, deleteStudent as apiDeleteStudent, batchDeleteStudents } from '@/api'

// 原始学生列表
const studentList = ref([])
const loading = ref(false)
const saving = ref(false)
// 搜索关键词
const searchKey = ref('')
// 选中的学生
const selectedStudents = ref([])
// 编辑弹窗
const editDialogVisible = ref(false)
const editFormRef = ref(null)
const editForm = reactive({
  username: '',
  name: '',
  phone: '',
  dormId: '',
  bedNumber: '',
  status: '正常'
})

// 编辑校验规则
const editRules = reactive({
  name: [{ required: true, message: '姓名不能为空', trigger: 'blur' }],
  phone: [
    { required: true, message: '手机号不能为空', trigger: 'blur' },
    { pattern: /^1\d{10}$/, message: '手机号格式错误', trigger: 'blur' }
  ],
  dormId: [{ required: true, message: '宿舍号不能为空', trigger: 'blur' }],
  bedNumber: [{ required: true, message: '床位号不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'blur' }]
})

// 过滤后的列表
const filterStudentList = computed(() => {
  if (!Array.isArray(studentList.value)) return []
  if (!searchKey.value) return studentList.value
  const key = searchKey.value.toLowerCase()
  return studentList.value.filter(item => 
    item.name.toLowerCase().includes(key) || 
    item.username.toLowerCase().includes(key) || 
    item.dormId.toLowerCase().includes(key)
  )
})

// 加载学生列表
const loadStudentList = async () => {
  loading.value = true
  try {
    const result = await getStudents()
    if (result.success) {
      studentList.value = result.data
    } else {
      ElMessage.error(result.message || '加载失败')
    }
  } catch (error) {
    ElMessage.error('加载学生列表失败')
    console.error(error)
  } finally {
    loading.value = false
  }
}

// 初始化加载
onMounted(() => {
  loadStudentList()
})

// 表格选择事件
const handleSelectionChange = (val) => {
  selectedStudents.value = val
}

// 打开编辑弹窗
const openEditDialog = (row) => {
  editForm.username = row.username
  editForm.name = row.name
  editForm.phone = row.phone
  editForm.dormId = row.dormId
  editForm.bedNumber = row.bedNumber
  editForm.status = row.status
  editDialogVisible.value = true
}

// 保存编辑
const saveEdit = async () => {
  if (!editFormRef.value) {
    ElMessage.error('表单引用错误')
    return
  }
  
  const valid = await editFormRef.value.validate().catch(() => false)
  if (!valid) return
  
  saving.value = true
  try {
    const result = await updateStudent(editForm.username, {
      name: editForm.name,
      phone: editForm.phone,
      dormId: editForm.dormId,
      bedNumber: editForm.bedNumber,
      status: editForm.status
    })
    
    if (result.success) {
      ElMessage.success('编辑成功！')
      editDialogVisible.value = false
      loadStudentList()
    } else {
      ElMessage.warning(result.message)
    }
  } catch (error) {
    ElMessage.error('保存失败')
    console.error(error)
  } finally {
    saving.value = false
  }
}

// 删除单个学生
const deleteStudent = (row) => {
  ElMessageBox.confirm(
    '确定删除该学生信息？删除后不可恢复！',
    '删除确认',
    { type: 'warning' }
  ).then(async () => {
    try {
      const result = await apiDeleteStudent(row.username)
      if (result.success) {
        ElMessage.success('删除成功！')
        loadStudentList()
      } else {
        ElMessage.error(result.message)
      }
    } catch (error) {
      ElMessage.error('删除失败')
      console.error(error)
    }
  }).catch(() => {
    ElMessage.info('已取消删除')
  })
}

// 批量删除
const batchDelete = () => {
  ElMessageBox.confirm(
    `确定删除选中的 ${selectedStudents.value.length} 条学生信息？`,
    '批量删除',
    { type: 'danger' }
  ).then(async () => {
    try {
      const usernames = selectedStudents.value.map(item => item.username)
      const result = await batchDeleteStudents(usernames)
      
      if (result.success) {
        ElMessage.success(`成功删除 ${selectedStudents.value.length} 条信息！`)
        selectedStudents.value = []
        loadStudentList()
      } else {
        ElMessage.error(result.message)
      }
    } catch (error) {
      ElMessage.error('批量删除失败')
      console.error(error)
    }
  }).catch(() => {
    ElMessage.info('已取消批量删除')
  })
}

// 刷新列表
const refreshList = () => {
  loadStudentList()
  ElMessage.success('列表已刷新')
}
</script>

<style scoped>
.admin-student-manage {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.page-header h2 {
  margin: 0;
  color: #303133;
}

.batch-op {
  display: flex;
  gap: 10px;
}

:deep(.el-table) {
  --el-table-header-text-color: #303133;
  --el-table-row-hover-bg-color: #e8f4ff;
}
</style>
