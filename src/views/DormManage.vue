<template>
  <div class="dorm-manage-container">
    <div class="page-header" style="padding: 20px 0; border-bottom: 1px solid #e6e6e6; margin-bottom: 20px;">
      <h2 style="margin: 0; color: #303133;">宿舍管理</h2>
      <p style="color: #606266; margin: 8px 0 0 0;">管理员查看所有宿舍及对应学生信息</p>
    </div>

    <div class="search-ops" style="margin-bottom: 20px; display: flex; justify-content: space-between;">
      <el-input v-model="searchKey" placeholder="搜索宿舍号/学生姓名/学号" style="width: 300px;" clearable></el-input>
      <el-button type="primary" @click="refreshData" :loading="loading">
        <el-icon><Refresh /></el-icon>
        刷新数据
      </el-button>
    </div>

    <el-table :data="showList" border style="width: 100%;" v-loading="loading">
      <el-table-column prop="dormId" label="宿舍号" width="120"></el-table-column>
      <el-table-column label="床位1" width="180">
        <template #default="{ row }">
          {{ row.beds['1'] ? `${row.beds['1'].name} (${row.beds['1'].studentId})` : '空' }}
        </template>
      </el-table-column>
      <el-table-column label="床位2" width="180">
        <template #default="{ row }">
          {{ row.beds['2'] ? `${row.beds['2'].name} (${row.beds['2'].studentId})` : '空' }}
        </template>
      </el-table-column>
      <el-table-column label="床位3" width="180">
        <template #default="{ row }">
          {{ row.beds['3'] ? `${row.beds['3'].name} (${row.beds['3'].studentId})` : '空' }}
        </template>
      </el-table-column>
      <el-table-column label="床位4" width="180">
        <template #default="{ row }">
          {{ row.beds['4'] ? `${row.beds['4'].name} (${row.beds['4'].studentId})` : '空' }}
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag type="success" v-if="hasStudent(row.beds)">已入住</el-tag>
          <el-tag type="info" v-else>空宿舍</el-tag>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onActivated } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { getStudents, getDorms } from '@/api'

const loading = ref(false)
const searchKey = ref('')
const studentList = ref([])
const dormListData = ref([])

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    // 并行获取学生和宿舍数据
    const [studentsResult, dormsResult] = await Promise.all([
      getStudents(),
      getDorms()
    ])
    
    if (studentsResult.success) {
      studentList.value = studentsResult.data
    }
    
    if (dormsResult.success) {
      dormListData.value = dormsResult.data
    }
  } catch (error) {
    ElMessage.error('加载数据失败')
    console.error(error)
  } finally {
    loading.value = false
  }
}

// 所有宿舍列表
const dormList = computed(() => {
  const dormMap = {};
  const allDormIds = new Set();
  
  // 从宿舍数据中获取所有宿舍
  if (Array.isArray(dormListData.value)) {
    dormListData.value.forEach(dorm => {
      dormMap[dorm.dormId] = {
        dormId: dorm.dormId,
        beds: { ...dorm.beds } || {}
      };
      allDormIds.add(dorm.dormId);
    });
  }
  
  // 收集所有学生注册的宿舍号和床位
  if (Array.isArray(studentList.value)) {
    studentList.value.forEach(s => {
      if (s.dormId && s.bedNumber) {
        if (!dormMap[s.dormId]) {
          dormMap[s.dormId] = {
            dormId: s.dormId,
            beds: {}
          };
        }
        dormMap[s.dormId].beds[s.bedNumber] = {
          name: s.name,
          studentId: s.username // 使用 username 作为学生学号
        };
        allDormIds.add(s.dormId);
      }
    });
  }
  
  // 添加基础宿舍101-110
  for (let i = 101; i <= 110; i++) {
    const id = i.toString();
    if (!dormMap[id]) {
      dormMap[id] = {
        dormId: id,
        beds: {}
      };
    }
    allDormIds.add(id);
  }
  
  // 生成宿舍列表，按宿舍号排序
  const dorms = Array.from(allDormIds)
    .sort((a, b) => a.localeCompare(b))
    .map(id => dormMap[id] || { dormId: id, beds: {} });
  
  return dorms;
})

// 搜索过滤
const showList = computed(() => {
  const key = searchKey.value.toLowerCase()
  if (!key) return dormList.value
  
  return dormList.value.filter(item => {
    // 搜索宿舍号
    if (item.dormId.includes(key)) {
      return true
    }
    
    // 搜索床位上的学生信息
    for (const bedNumber in item.beds) {
      const bed = item.beds[bedNumber]
      if (bed) {
        if (bed.name.toLowerCase().includes(key) || bed.studentId.includes(key)) {
          return true
        }
      }
    }
    
    return false
  })
})

// 刷新数据
const refreshData = async () => {
  await loadData()
  ElMessage.success('数据已刷新')
}

// 检查宿舍是否有学生入住
const hasStudent = (beds) => {
  if (!beds) return false
  for (const bedNumber in beds) {
    if (beds[bedNumber] && beds[bedNumber].studentId) {
      return true
    }
  }
  return false
}

onMounted(() => {
  loadData()
})

// 页面激活时刷新数据（与学生管理页面保持一致）
onActivated(() => {
  loadData()
})
</script>

<style scoped>
.dorm-manage-container {
  padding: 20px;
  background: #f5f7fa;
  min-height: calc(100vh - 64px);
}
</style>
