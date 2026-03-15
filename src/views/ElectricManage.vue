<template>
  <div class="electric-container">
    <h2>用电管理系统</h2>
    
    <!-- 学生显示绑定的宿舍号 -->
    <div v-if="userRole === 'student'" style="margin-bottom: 10px; color: #666;">
      当前查看：{{ bindDormId }} 宿舍用电数据
    </div>

    <!-- 功能标签切换 -->
    <el-tabs v-model="activeTab" type="card" style="margin-bottom: 20px;">
      <el-tab-pane label="电表数据" name="meter"></el-tab-pane>
      <el-tab-pane label="违规行为记录" name="violation"></el-tab-pane>
      <el-tab-pane label="功率限制设置" name="power-limit" v-if="userRole === 'admin'"></el-tab-pane>
    </el-tabs>

    <!-- 1. 电表数据模块 -->
    <div v-if="activeTab === 'meter'">
      <!-- 管理员专属操作区 -->
      <div v-if="userRole === 'admin'" class="admin-ops">
        <el-button type="primary" @click="openAddElectricDialog">新增电表数据</el-button>
        <el-button type="warning" @click="editElectricData">编辑电表数据</el-button>
        <el-button type="danger" @click="deleteElectricData">删除电表数据</el-button>
      </div>

      <!-- 所有角色可见：导出电表 -->
      <div class="common-ops">
        <el-button type="success" @click="exportElectricData">导出电表数据</el-button>
      </div>

      <!-- 用电情况图表 -->
      <div class="chart-container" style="margin: 20px 0;">
        <h3 style="margin-bottom: 15px;">用电情况统计</h3>
        <div ref="chartRef" style="width: 100%; height: 400px;"></div>
      </div>

      <!-- 电表数据表格（学生仅看绑定宿舍） -->
      <el-table :data="filterElectricList" border style="margin-top: 20px;">
        <el-table-column prop="dormId" label="宿舍号" width="120"></el-table-column>
        <el-table-column prop="electricNum" label="用电量(度)" width="120"></el-table-column>
        <el-table-column prop="createTime" label="记录时间" width="180"></el-table-column>
        <!-- 管理员可见：操作列 -->
        <el-table-column label="操作" v-if="userRole === 'admin'" width="120">
          <template #default="{ row }">
            <el-button type="text" @click="editElectricData(row)">编辑</el-button>
            <el-button type="text" style="color: red;" @click="deleteElectricData(row.dormId)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 新增/编辑电表数据弹窗 -->
      <el-dialog v-model="electricDialogVisible" title="电表数据管理" width="400px">
        <el-form :model="electricForm" label-width="100px">
          <el-form-item label="宿舍号" required>
            <el-input v-model="electricForm.dormId" placeholder="请输入宿舍号"></el-input>
          </el-form-item>
          <el-form-item label="用电量(度)" required>
            <el-input v-model.number="electricForm.electricNum" type="number" placeholder="请输入用电量"></el-input>
          </el-form-item>
          <el-form-item label="记录时间" required>
            <el-date-picker
              v-model="electricForm.createTime"
              type="datetime"
              placeholder="选择日期时间"
              style="width: 100%"
            />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="electricDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveElectricData">保存</el-button>
        </template>
      </el-dialog>
    </div>

    <!-- 2. 违规行为记录模块 -->
    <div v-if="activeTab === 'violation'">
      <!-- 管理员专属筛选栏 -->
      <div v-if="userRole === 'admin'" class="violation-filter" style="margin-bottom: 20px; display: flex; gap: 10px; align-items: center;">
        <el-input v-model="filterDorm" placeholder="输入宿舍号筛选" style="width: 200px;" clearable></el-input>
        <el-select v-model="filterType" placeholder="选择违规类型" clearable style="width: 150px;">
          <el-option label="使用大功率电器" value="power"></el-option>
          <el-option label="私拉电线" value="wire"></el-option>
          <el-option label="超时用电" value="timeout"></el-option>
        </el-select>
        <el-button type="primary" @click="filterViolation">查询</el-button>
        <el-button @click="resetFilter">重置</el-button>
        <el-button type="success" @click="openAddDialog">新增违规记录</el-button>
      </div>

      <!-- 违规记录表格（学生仅看绑定宿舍） -->
      <el-table :data="filterViolationList" border style="width: 100%;">
        <el-table-column prop="id" label="序号" width="80"></el-table-column>
        <el-table-column prop="dormId" label="宿舍号" width="120"></el-table-column>
        <el-table-column prop="violationType" label="违规类型" width="150">
          <template #default="{ row }">
            <el-tag 
              :type="row.violationType === 'power' ? 'danger' : (row.violationType === 'wire' ? 'warning' : 'info')"
            >
              {{ row.violationType === 'power' ? '使用大功率电器' : (row.violationType === 'wire' ? '私拉电线' : '超时用电') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="violationDesc" label="违规描述" min-width="200"></el-table-column>
        <el-table-column prop="createTime" label="记录时间" width="180"></el-table-column>
        <el-table-column prop="handler" label="处理人" width="120" v-if="userRole === 'admin'"></el-table-column>
        <!-- 管理员专属：操作列 -->
        <el-table-column label="操作" width="180" v-if="userRole === 'admin'">
          <template #default="{ row }">
            <el-button type="text" @click="editViolation(row)">编辑</el-button>
            <el-button type="text" style="color: red;" @click="deleteViolation(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 新增/编辑违规记录弹窗 -->
      <el-dialog v-model="dialogVisible" title="违规记录管理" width="500px">
        <el-form :model="violationForm" label-width="100px">
          <el-form-item label="宿舍号" required>
            <el-input v-model="violationForm.dormId" placeholder="请输入宿舍号"></el-input>
          </el-form-item>
          <el-form-item label="违规类型" required>
            <el-select v-model="violationForm.violationType" placeholder="请选择违规类型">
              <el-option label="使用大功率电器" value="power"></el-option>
              <el-option label="私拉电线" value="wire"></el-option>
              <el-option label="超时用电" value="timeout"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="违规描述" required>
            <el-input v-model="violationForm.violationDesc" type="textarea" rows="3" placeholder="请输入违规详情"></el-input>
          </el-form-item>
          <el-form-item label="处理人">
            <el-input v-model="violationForm.handler" placeholder="请输入处理人姓名"></el-input>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveViolation">保存</el-button>
        </template>
      </el-dialog>
    </div>
    
    <!-- 3. 功率限制设置模块（仅管理员） -->
    <div v-if="activeTab === 'power-limit' && userRole === 'admin'">
      <div class="power-limit-container" style="background: #f8f9fa; padding: 20px; border-radius: 4px;">
        <h3 style="margin-bottom: 20px;">宿舍功率限制设置</h3>
        
        <el-form :model="powerLimitForm" label-width="120px" style="max-width: 500px;">
          <el-form-item label="宿舍功率上限" required>
            <el-input-number 
              v-model="powerLimitForm.maxPower" 
              :min="0" 
              :max="5000" 
              :step="100" 
              style="width: 200px;"
              placeholder="请输入功率上限（W）"
            ></el-input-number>
            <span style="margin-left: 10px;">瓦特 (W)</span>
          </el-form-item>
          
          <el-form-item label="违规处理方式" required>
            <el-select v-model="powerLimitForm.punishment" style="width: 200px;">
              <el-option label="自动断电" value="power-off"></el-option>
              <el-option label="警告提醒" value="warning"></el-option>
              <el-option label="记录违规" value="record"></el-option>
            </el-select>
          </el-form-item>
          
          <el-form-item label="恢复供电时间">
            <el-select v-model="powerLimitForm.recoveryTime" style="width: 200px;">
              <el-option label="立即恢复" value="immediate"></el-option>
              <el-option label="10分钟后" value="10min"></el-option>
              <el-option label="30分钟后" value="30min"></el-option>
              <el-option label="1小时后" value="1h"></el-option>
            </el-select>
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" @click="savePowerLimit">保存设置</el-button>
            <el-button @click="resetPowerLimit">重置</el-button>
          </el-form-item>
        </el-form>
        
        <!-- 当前设置显示 -->
        <div class="current-setting" style="margin-top: 30px; padding: 15px; background: #fff; border-radius: 4px;">
          <h4 style="margin-bottom: 10px;">当前设置</h4>
          <p>功率上限：{{ currentPowerLimit.maxPower }} W</p>
          <p>违规处理：{{ getPunishmentText(currentPowerLimit.punishment) }}</p>
          <p>恢复供电：{{ getRecoveryTimeText(currentPowerLimit.recoveryTime) }}</p>
          <p>设置时间：{{ currentPowerLimit.setTime }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

// 核心变量
const userRole = ref('')
const bindDormId = ref('') // 学生绑定的宿舍号
const activeTab = ref('meter')
const chartRef = ref(null)
let chart = null

// 模拟电表数据
const electricList = ref([
  { dormId: '101', electricNum: '120', createTime: '2026-03-11 08:00:00' },
  { dormId: '102', electricNum: '85', createTime: '2026-03-11 08:00:00' },
  { dormId: '103', electricNum: '200', createTime: '2026-03-11 08:00:00' },
  { dormId: '104', electricNum: '150', createTime: '2026-03-11 08:00:00' },
  { dormId: '105', electricNum: '90', createTime: '2026-03-11 08:00:00' }
])

// 模拟违规数据
const violationList = ref([
  { id: 1, dormId: '101', violationType: 'power', violationDesc: '使用电煮锅，功率1500W', createTime: '2026-03-10 10:20:00', handler: '张管理员' },
  { id: 2, dormId: '102', violationType: 'wire', violationDesc: '私拉电线给电动车充电', createTime: '2026-03-09 18:30:00', handler: '李管理员' },
  { id: 3, dormId: '103', violationType: 'timeout', violationDesc: '凌晨2点仍未断电，违规用电', createTime: '2026-03-08 02:10:00', handler: '王管理员' }
])

// 管理员筛选条件
const filterDorm = ref('')
const filterType = ref('')

// 弹窗相关
const dialogVisible = ref(false)
const violationForm = ref({
  id: '',
  dormId: '',
  violationType: '',
  violationDesc: '',
  createTime: '',
  handler: ''
})

// 电表数据弹窗
const electricDialogVisible = ref(false)
const electricForm = ref({
  dormId: '',
  electricNum: '',
  createTime: ''
})

// 功率限制设置
const powerLimitForm = ref({
  maxPower: 1000, // 默认1000W
  punishment: 'power-off', // 默认自动断电
  recoveryTime: '10min' // 默认10分钟后
})

const currentPowerLimit = ref({
  maxPower: 1000,
  punishment: 'power-off',
  recoveryTime: '10min',
  setTime: new Date().toLocaleString()
})

// 筛选电表数据
const filterElectricList = computed(() => {
  // 对于学生，只显示绑定宿舍的最新记录
  if (userRole.value === 'student' && bindDormId.value) {
    const dormRecords = electricList.value
      .filter(item => item.dormId === bindDormId.value)
      .sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
    return dormRecords.length > 0 ? [dormRecords[0]] : []
  }
  
  // 对于管理员，显示每个宿舍的最新记录
  const latestRecords = {}
  electricList.value.forEach(item => {
    if (!latestRecords[item.dormId] || 
        new Date(item.createTime) > new Date(latestRecords[item.dormId].createTime)) {
      latestRecords[item.dormId] = item
    }
  })
  
  return Object.values(latestRecords)
})

// 计算属性：违规数据过滤
const filterViolationList = computed(() => {
  let list = violationList.value
  // 学生：仅看绑定宿舍
  if (userRole.value === 'student' && bindDormId.value) {
    list = list.filter(item => item.dormId === bindDormId.value)
  }
  // 管理员：支持筛选
  else if (userRole.value === 'admin') {
    list = list.filter(item => {
      const dormMatch = filterDorm.value ? item.dormId.includes(filterDorm.value) : true
      const typeMatch = filterType.value ? item.violationType === filterType.value : true
      return dormMatch && typeMatch
    })
  }
  return list
})

// 导出电表数据
const exportElectricData = () => {
  ElMessage.success('电表数据导出成功！')
}

// 打开新增电表数据弹窗
const openAddElectricDialog = () => {
  electricForm.value = {
    dormId: '',
    electricNum: '',
    createTime: new Date()
  }
  electricDialogVisible.value = true
}

// 编辑电表数据
const editElectricData = (row) => {
  electricForm.value = {
    ...row,
    createTime: row.createTime ? new Date(row.createTime) : new Date()
  }
  electricDialogVisible.value = true
}

// 删除电表数据
const deleteElectricData = (dormId) => {
  electricList.value = electricList.value.filter(item => item.dormId !== dormId)
  localStorage.setItem('electricList', JSON.stringify(electricList.value))
  ElMessage.success('电表数据删除成功！')
  
  // 更新图表
  if (activeTab.value === 'meter') {
    setTimeout(() => {
      initChart()
    }, 100)
  }
}

// 保存电表数据
const saveElectricData = () => {
  if (!electricForm.value.dormId || !electricForm.value.electricNum) {
    ElMessage.warning('请填写必填项！')
    return
  }
  
  const existingIndex = electricList.value.findIndex(item => item.dormId === electricForm.value.dormId)
  const formData = {
    ...electricForm.value,
    createTime: electricForm.value.createTime instanceof Date 
      ? electricForm.value.createTime.toLocaleString() 
      : electricForm.value.createTime || new Date().toLocaleString()
  }
  
  if (existingIndex > -1) {
    // 编辑
    electricList.value[existingIndex] = formData
    ElMessage.success('电表数据编辑成功！')
  } else {
    // 新增
    electricList.value.push(formData)
    ElMessage.success('电表数据新增成功！')
  }
  
  localStorage.setItem('electricList', JSON.stringify(electricList.value))
  electricDialogVisible.value = false
  
  // 更新图表
  if (activeTab.value === 'meter') {
    setTimeout(() => {
      initChart()
    }, 100)
  }
}

// 筛选违规记录
const filterViolation = () => {
  ElMessage.info(`筛选条件：宿舍号=${filterDorm.value}，违规类型=${filterType.value}`)
}

// 重置筛选
const resetFilter = () => {
  filterDorm.value = ''
  filterType.value = ''
}

// 打开新增违规弹窗
const openAddDialog = () => {
  violationForm.value = {
    id: '',
    dormId: '',
    violationType: '',
    violationDesc: '',
    createTime: new Date().toLocaleString(),
    handler: ''
  }
  dialogVisible.value = true
}

// 编辑违规记录
const editViolation = (row) => {
  violationForm.value = { ...row }
  dialogVisible.value = true
}

// 删除违规记录
const deleteViolation = (id) => {
  violationList.value = violationList.value.filter(item => item.id !== id)
  localStorage.setItem('violationList', JSON.stringify(violationList.value))
  ElMessage.success('违规记录删除成功！')
}

// 保存违规记录
const saveViolation = () => {
  if (!violationForm.value.dormId || !violationForm.value.violationType || !violationForm.value.violationDesc) {
    ElMessage.warning('请填写必填项！')
    return
  }

  if (violationForm.value.id) {
    // 编辑
    const index = violationList.value.findIndex(item => item.id === violationForm.value.id)
    violationList.value[index] = violationForm.value
    ElMessage.success('违规记录编辑成功！')
  } else {
    // 新增
    violationForm.value.id = violationList.value.length + 1
    violationList.value.unshift(violationForm.value)
    ElMessage.success('违规记录新增成功！')
  }
  localStorage.setItem('violationList', JSON.stringify(violationList.value))
  dialogVisible.value = false
}

// 保存功率限制设置
const savePowerLimit = () => {
  if (!powerLimitForm.value.maxPower) {
    ElMessage.warning('请设置功率上限！')
    return
  }
  
  currentPowerLimit.value = {
    ...powerLimitForm.value,
    setTime: new Date().toLocaleString()
  }
  
  // 保存到本地存储
  localStorage.setItem('powerLimit', JSON.stringify(currentPowerLimit.value))
  
  ElMessage.success('功率限制设置保存成功！')
}

// 重置功率限制表单
const resetPowerLimit = () => {
  powerLimitForm.value = {
    maxPower: 1000,
    punishment: 'power-off',
    recoveryTime: '10min'
  }
}

// 获取违规处理方式文本
const getPunishmentText = (punishment) => {
  const map = {
    'power-off': '自动断电',
    'warning': '警告提醒',
    'record': '记录违规'
  }
  return map[punishment] || punishment
}

// 获取恢复供电时间文本
const getRecoveryTimeText = (recoveryTime) => {
  const map = {
    'immediate': '立即恢复',
    '10min': '10分钟后',
    '30min': '30分钟后',
    '1h': '1小时后'
  }
  return map[recoveryTime] || recoveryTime
}

// 加载功率限制设置
const loadPowerLimit = () => {
  const stored = localStorage.getItem('powerLimit')
  if (stored) {
    currentPowerLimit.value = JSON.parse(stored)
    powerLimitForm.value = {
      maxPower: currentPowerLimit.value.maxPower,
      punishment: currentPowerLimit.value.punishment,
      recoveryTime: currentPowerLimit.value.recoveryTime
    }
  }
}

// 加载违规记录
const loadViolationList = () => {
  const stored = localStorage.getItem('violationList')
  if (stored) {
    violationList.value = JSON.parse(stored)
  } else {
    // 初始化默认数据
    violationList.value = [
      { id: 1, dormId: '101', violationType: 'power', violationDesc: '使用电煮锅，功率1500W', createTime: '2026-03-10 10:20:00', handler: '张管理员' },
      { id: 2, dormId: '102', violationType: 'wire', violationDesc: '私拉电线给电动车充电', createTime: '2026-03-09 18:30:00', handler: '李管理员' },
      { id: 3, dormId: '103', violationType: 'timeout', violationDesc: '凌晨2点仍未断电，违规用电', createTime: '2026-03-08 02:10:00', handler: '王管理员' }
    ]
    localStorage.setItem('violationList', JSON.stringify(violationList.value))
  }
}

// 加载电表数据
const loadElectricList = () => {
  const stored = localStorage.getItem('electricList')
  if (stored) {
    electricList.value = JSON.parse(stored)
  } else {
    // 初始化默认数据（包含历史记录）
    electricList.value = [
      // 101宿舍历史记录
      { dormId: '101', electricNum: '120', createTime: '2026-03-11 08:00:00' },
      { dormId: '101', electricNum: '110', createTime: '2026-03-10 08:00:00' },
      { dormId: '101', electricNum: '105', createTime: '2026-03-09 08:00:00' },
      { dormId: '101', electricNum: '98', createTime: '2026-03-08 08:00:00' },
      { dormId: '101', electricNum: '90', createTime: '2026-03-07 08:00:00' },
      // 102宿舍历史记录
      { dormId: '102', electricNum: '85', createTime: '2026-03-11 08:00:00' },
      { dormId: '102', electricNum: '80', createTime: '2026-03-10 08:00:00' },
      { dormId: '102', electricNum: '75', createTime: '2026-03-09 08:00:00' },
      { dormId: '102', electricNum: '70', createTime: '2026-03-08 08:00:00' },
      { dormId: '102', electricNum: '65', createTime: '2026-03-07 08:00:00' },
      // 103宿舍历史记录
      { dormId: '103', electricNum: '200', createTime: '2026-03-11 08:00:00' },
      { dormId: '103', electricNum: '190', createTime: '2026-03-10 08:00:00' },
      { dormId: '103', electricNum: '180', createTime: '2026-03-09 08:00:00' },
      { dormId: '103', electricNum: '170', createTime: '2026-03-08 08:00:00' },
      { dormId: '103', electricNum: '160', createTime: '2026-03-07 08:00:00' },
      // 104宿舍历史记录
      { dormId: '104', electricNum: '150', createTime: '2026-03-11 08:00:00' },
      { dormId: '104', electricNum: '145', createTime: '2026-03-10 08:00:00' },
      { dormId: '104', electricNum: '140', createTime: '2026-03-09 08:00:00' },
      { dormId: '104', electricNum: '135', createTime: '2026-03-08 08:00:00' },
      { dormId: '104', electricNum: '130', createTime: '2026-03-07 08:00:00' },
      // 105宿舍历史记录
      { dormId: '105', electricNum: '90', createTime: '2026-03-11 08:00:00' },
      { dormId: '105', electricNum: '85', createTime: '2026-03-10 08:00:00' },
      { dormId: '105', electricNum: '80', createTime: '2026-03-09 08:00:00' },
      { dormId: '105', electricNum: '75', createTime: '2026-03-08 08:00:00' },
      { dormId: '105', electricNum: '70', createTime: '2026-03-07 08:00:00' }
    ]
    localStorage.setItem('electricList', JSON.stringify(electricList.value))
  }
}

// 初始化
onMounted(() => {
  userRole.value = localStorage.getItem('userRole') || ''
  bindDormId.value = localStorage.getItem('bindDormId') || ''
  loadPowerLimit()
  loadViolationList()
  loadElectricList()
  
  // 监听标签切换，当切换到电表数据标签时初始化图表
  watch(activeTab, (newTab) => {
    if (newTab === 'meter' && chartRef.value) {
      setTimeout(() => {
        initChart()
      }, 100)
    }
  })
  
  // 初始加载时如果是电表数据标签，初始化图表
  if (activeTab.value === 'meter') {
    setTimeout(() => {
      initChart()
    }, 100)
  }
})

// 初始化图表
const initChart = () => {
  if (chartRef.value) {
    // 销毁旧图表
    if (chart) {
      chart.dispose()
    }
    
    // 创建新图表
    chart = echarts.init(chartRef.value)
    
    // 准备图表数据
    if (userRole.value === 'admin') {
      // 管理员视角：显示各宿舍用电量随时间的变化
      const dormIds = [...new Set(electricList.value.map(item => item.dormId))]
      const timePoints = [...new Set(electricList.value.map(item => item.createTime))].sort()
      
      const series = dormIds.map(dormId => {
        const data = timePoints.map(time => {
          const record = electricList.value.find(item => item.dormId === dormId && item.createTime === time)
          return record ? parseFloat(record.electricNum) : 0
        })
        
        return {
          name: dormId,
          type: 'line',
          data: data,
          smooth: true,
          itemStyle: {
            color: getRandomColor()
          }
        }
      })
      
      const option = {
        title: {
          text: '各宿舍用电趋势',
          left: 'center'
        },
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: dormIds,
          bottom: 0
        },
        xAxis: {
          type: 'category',
          data: timePoints,
          axisLabel: {
            rotate: 45
          }
        },
        yAxis: {
          type: 'value',
          name: '用电量(度)'
        },
        series: series
      }
      
      chart.setOption(option)
    } else {
      // 学生视角：显示当前宿舍用电量随时间的变化
      const dormRecords = electricList.value
        .filter(item => item.dormId === bindDormId.value)
        .sort((a, b) => new Date(a.createTime) - new Date(b.createTime))
      
      const timePoints = dormRecords.map(item => item.createTime)
      const data = dormRecords.map(item => parseFloat(item.electricNum))
      
      const option = {
        title: {
          text: `${bindDormId.value} 宿舍用电趋势`,
          left: 'center'
        },
        tooltip: {
          trigger: 'axis'
        },
        xAxis: {
          type: 'category',
          data: timePoints,
          axisLabel: {
            rotate: 45
          }
        },
        yAxis: {
          type: 'value',
          name: '用电量(度)'
        },
        series: [
          {
            name: bindDormId.value,
            type: 'line',
            data: data,
            smooth: true,
            lineStyle: {
              color: '#409eff'
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(64, 158, 255, 0.5)' },
                { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
              ])
            }
          }
        ]
      }
      
      chart.setOption(option)
    }
    
    // 响应式调整
    window.addEventListener('resize', () => {
      chart.resize()
    })
  }
}

// 生成随机颜色
const getRandomColor = () => {
  const colors = ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#722ed1', '#13c2c2', '#faad14']
  return colors[Math.floor(Math.random() * colors.length)]
}
</script>

<style scoped>
.electric-container {
  padding: 20px;
}

.admin-ops {
  margin-bottom: 10px;
}

.common-ops {
  margin-bottom: 10px;
}

.violation-filter {
  padding: 10px;
  background: #f8f9fa;
  border-radius: 4px;
}

:deep(.el-tag) {
  font-size: 12px;
}
</style>