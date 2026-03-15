// 后端数据模拟服务
// 模拟数据库和API接口

// 数据存储
const mockDB = {
  students: [],
  dorms: [],
  electricRecords: [],
  rechargeRecords: [],
  repairRecords: [],
  violationRecords: [],
  powerLimits: {},
  admins: [
    { username: 'admin', password: 'admin123', name: '管理员', role: 'admin' }
  ]
}

// 初始化数据
export const initMockData = () => {
  // 从localStorage加载数据
  const loadData = (key, defaultValue = []) => {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : defaultValue
  }

  mockDB.students = loadData('mock_students', [])
  mockDB.dorms = loadData('mock_dorms', generateDefaultDorms())
  mockDB.electricRecords = loadData('mock_electric', [])
  mockDB.rechargeRecords = loadData('mock_recharge', [])
  mockDB.repairRecords = loadData('mock_repair', [])
  mockDB.violationRecords = loadData('mock_violations', [])
  mockDB.powerLimits = loadData('mock_power_limits', {
    maxPower: 2000,
    violationAction: '断电',
    recoveryTime: 30
  })

  // 如果没有学生数据，创建一些示例数据
  if (mockDB.students.length === 0) {
    createSampleData()
  }

  saveAllData()
}

// 生成默认宿舍
const generateDefaultDorms = () => {
  const dorms = []
  for (let floor = 1; floor <= 5; floor++) {
    for (let room = 1; room <= 10; room++) {
      const dormId = `${floor}${room.toString().padStart(2, '0')}`
      dorms.push({
        dormId,
        floor,
        room,
        capacity: 4,
        beds: { '1': null, '2': null, '3': null, '4': null },
        status: 'available',
        createTime: new Date().toISOString()
      })
    }
  }
  return dorms
}

// 创建示例数据
const createSampleData = () => {
  // 创建示例学生
  const sampleStudents = [
    {
      username: '2021001',
      password: '123456',
      name: '张三',
      phone: '13800138001',
      dormId: '101',
      bedNumber: '1',
      status: '正常',
      createTime: new Date().toISOString()
    },
    {
      username: '2021002',
      password: '123456',
      name: '李四',
      phone: '13800138002',
      dormId: '101',
      bedNumber: '2',
      status: '正常',
      createTime: new Date().toISOString()
    },
    {
      username: '2021003',
      password: '123456',
      name: '王五',
      phone: '13800138003',
      dormId: '102',
      bedNumber: '1',
      status: '正常',
      createTime: new Date().toISOString()
    },
    {
      username: '2021004',
      password: '123456',
      name: '赵六',
      phone: '13800138004',
      dormId: '102',
      bedNumber: '2',
      status: '正常',
      createTime: new Date().toISOString()
    }
  ]

  mockDB.students = sampleStudents

  // 更新宿舍床位信息
  sampleStudents.forEach(student => {
    const dorm = mockDB.dorms.find(d => d.dormId === student.dormId)
    if (dorm && student.bedNumber) {
      dorm.beds[student.bedNumber] = {
        studentId: student.username,
        name: student.name,
        phone: student.phone
      }
    }
  })

  // 创建示例电费记录
  mockDB.electricRecords = [
    { id: 1, dormId: '101', electricNum: 150.5, amount: 90.3, createTime: '2026-03-01 10:00:00' },
    { id: 2, dormId: '101', electricNum: 165.2, amount: 99.12, createTime: '2026-03-05 10:00:00' },
    { id: 3, dormId: '102', electricNum: 120.0, amount: 72.0, createTime: '2026-03-01 10:00:00' },
    { id: 4, dormId: '102', electricNum: 135.8, amount: 81.48, createTime: '2026-03-05 10:00:00' }
  ]

  // 创建示例充值记录
  mockDB.rechargeRecords = [
    { id: 1, dormId: '101', amount: 100, operator: '张三', createTime: '2026-03-01 14:30:00' },
    { id: 2, dormId: '101', amount: 50, operator: '李四', createTime: '2026-03-03 09:15:00' },
    { id: 3, dormId: '102', amount: 200, operator: '王五', createTime: '2026-03-02 16:45:00' }
  ]

  // 创建示例维修记录
  mockDB.repairRecords = [
    { id: 1, dormId: '101', type: '水电', content: '水龙头漏水', status: '已完成', submitter: '张三', createTime: '2026-03-01 10:00:00', completeTime: '2026-03-01 16:00:00' },
    { id: 2, dormId: '102', type: '家具', content: '椅子损坏', status: '处理中', submitter: '王五', createTime: '2026-03-05 09:00:00', completeTime: null },
    { id: 3, dormId: '101', type: '电器', content: '灯管不亮', status: '待处理', submitter: '李四', createTime: '2026-03-10 14:00:00', completeTime: null }
  ]

  // 创建示例违规记录
  mockDB.violationRecords = [
    { id: 1, dormId: '101', type: '大功率电器', description: '使用电热水壶', power: 1800, createTime: '2026-03-05 20:30:00' },
    { id: 2, dormId: '102', type: '私拉电线', description: '从阳台拉线到室外', power: null, createTime: '2026-03-08 15:20:00' }
  ]
}

// 保存所有数据到localStorage
const saveAllData = () => {
  localStorage.setItem('mock_students', JSON.stringify(mockDB.students))
  localStorage.setItem('mock_dorms', JSON.stringify(mockDB.dorms))
  localStorage.setItem('mock_electric', JSON.stringify(mockDB.electricRecords))
  localStorage.setItem('mock_recharge', JSON.stringify(mockDB.rechargeRecords))
  localStorage.setItem('mock_repair', JSON.stringify(mockDB.repairRecords))
  localStorage.setItem('mock_violations', JSON.stringify(mockDB.violationRecords))
  localStorage.setItem('mock_power_limits', JSON.stringify(mockDB.powerLimits))
}

// ==================== API 接口 ====================

// 延迟模拟
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms))

// 登录接口
export const mockLogin = async (username, password, role) => {
  await delay()
  
  if (role === 'admin') {
    const admin = mockDB.admins.find(a => a.username === username && a.password === password)
    if (admin) {
      return { success: true, data: { ...admin, password: undefined } }
    }
  } else {
    const student = mockDB.students.find(s => s.username === username && s.password === password)
    if (student) {
      return { success: true, data: { ...student, password: undefined } }
    }
  }
  
  return { success: false, message: '用户名或密码错误' }
}

// 学生注册
export const mockRegisterStudent = async (studentData) => {
  await delay()
  
  // 检查用户名是否已存在
  if (mockDB.students.some(s => s.username === studentData.username)) {
    return { success: false, message: '用户名已存在' }
  }
  
  // 检查床位是否被占用
  const existingStudent = mockDB.students.find(s => 
    s.dormId === studentData.dormId && s.bedNumber === studentData.bedNumber
  )
  if (existingStudent) {
    return { success: false, message: '该床位已被占用' }
  }
  
  const newStudent = {
    ...studentData,
    status: '正常',
    createTime: new Date().toISOString()
  }
  
  mockDB.students.push(newStudent)
  
  // 更新宿舍床位信息
  const dorm = mockDB.dorms.find(d => d.dormId === studentData.dormId)
  if (dorm && studentData.bedNumber) {
    dorm.beds[studentData.bedNumber] = {
      studentId: studentData.username,
      name: studentData.name,
      phone: studentData.phone
    }
  }
  
  saveAllData()
  return { success: true, data: newStudent }
}

// 获取学生列表
export const mockGetStudents = async () => {
  await delay()
  return { success: true, data: mockDB.students.map(s => ({ ...s, password: undefined })) }
}

// 更新学生信息
export const mockUpdateStudent = async (username, updateData) => {
  await delay()
  
  const index = mockDB.students.findIndex(s => s.username === username)
  if (index === -1) {
    return { success: false, message: '学生不存在' }
  }
  
  // 检查床位冲突
  if (updateData.dormId && updateData.bedNumber) {
    const conflict = mockDB.students.some(s => 
      s.username !== username &&
      s.dormId === updateData.dormId && 
      s.bedNumber === updateData.bedNumber
    )
    if (conflict) {
      return { success: false, message: '该床位已被占用' }
    }
  }
  
  const oldStudent = mockDB.students[index]
  mockDB.students[index] = { ...oldStudent, ...updateData }
  
  // 更新宿舍床位信息
  if (updateData.dormId || updateData.bedNumber) {
    // 清除旧床位
    const oldDorm = mockDB.dorms.find(d => d.dormId === oldStudent.dormId)
    if (oldDorm && oldStudent.bedNumber) {
      oldDorm.beds[oldStudent.bedNumber] = null
    }
    
    // 设置新床位
    const newDorm = mockDB.dorms.find(d => d.dormId === (updateData.dormId || oldStudent.dormId))
    const newBedNumber = updateData.bedNumber || oldStudent.bedNumber
    if (newDorm && newBedNumber) {
      newDorm.beds[newBedNumber] = {
        studentId: username,
        name: updateData.name || oldStudent.name,
        phone: updateData.phone || oldStudent.phone
      }
    }
  }
  
  saveAllData()
  return { success: true, data: mockDB.students[index] }
}

// 删除学生
export const mockDeleteStudent = async (username) => {
  await delay()
  
  const student = mockDB.students.find(s => s.username === username)
  if (!student) {
    return { success: false, message: '学生不存在' }
  }
  
  // 清除宿舍床位
  const dorm = mockDB.dorms.find(d => d.dormId === student.dormId)
  if (dorm && student.bedNumber) {
    dorm.beds[student.bedNumber] = null
  }
  
  mockDB.students = mockDB.students.filter(s => s.username !== username)
  saveAllData()
  
  return { success: true }
}

// 获取宿舍列表
export const mockGetDorms = async () => {
  await delay()
  return { success: true, data: mockDB.dorms }
}

// 获取电费记录
export const mockGetElectricRecords = async (dormId = null) => {
  await delay()
  
  let records = mockDB.electricRecords
  if (dormId) {
    records = records.filter(r => r.dormId === dormId)
  }
  
  return { success: true, data: records }
}

// 添加电费记录
export const mockAddElectricRecord = async (record) => {
  await delay()
  
  const newRecord = {
    ...record,
    id: Date.now(),
    createTime: new Date().toLocaleString()
  }
  
  mockDB.electricRecords.push(newRecord)
  saveAllData()
  
  return { success: true, data: newRecord }
}

// 获取充值记录
export const mockGetRechargeRecords = async (dormId = null) => {
  await delay()
  
  let records = mockDB.rechargeRecords
  if (dormId) {
    records = records.filter(r => r.dormId === dormId)
  }
  
  return { success: true, data: records }
}

// 添加充值记录
export const mockAddRechargeRecord = async (record) => {
  await delay()
  
  const newRecord = {
    ...record,
    id: Date.now(),
    createTime: new Date().toLocaleString()
  }
  
  mockDB.rechargeRecords.push(newRecord)
  saveAllData()
  
  return { success: true, data: newRecord }
}

// 获取维修记录
export const mockGetRepairRecords = async (dormId = null) => {
  await delay()
  
  let records = mockDB.repairRecords
  if (dormId) {
    records = records.filter(r => r.dormId === dormId)
  }
  
  return { success: true, data: records }
}

// 提交维修申请
export const mockSubmitRepair = async (repairData) => {
  await delay()
  
  const newRepair = {
    ...repairData,
    id: Date.now(),
    status: '待处理',
    createTime: new Date().toLocaleString(),
    completeTime: null
  }
  
  mockDB.repairRecords.push(newRepair)
  saveAllData()
  
  return { success: true, data: newRepair }
}

// 更新维修状态
export const mockUpdateRepairStatus = async (id, status) => {
  await delay()
  
  const index = mockDB.repairRecords.findIndex(r => r.id === id)
  if (index === -1) {
    return { success: false, message: '维修记录不存在' }
  }
  
  mockDB.repairRecords[index].status = status
  if (status === '已完成') {
    mockDB.repairRecords[index].completeTime = new Date().toLocaleString()
  }
  
  saveAllData()
  return { success: true, data: mockDB.repairRecords[index] }
}

// 获取违规记录
export const mockGetViolationRecords = async (dormId = null) => {
  await delay()
  
  let records = mockDB.violationRecords
  if (dormId) {
    records = records.filter(r => r.dormId === dormId)
  }
  
  return { success: true, data: records }
}

// 添加违规记录
export const mockAddViolationRecord = async (record) => {
  await delay()
  
  const newRecord = {
    ...record,
    id: Date.now(),
    createTime: new Date().toLocaleString()
  }
  
  mockDB.violationRecords.push(newRecord)
  saveAllData()
  
  return { success: true, data: newRecord }
}

// 删除违规记录
export const mockDeleteViolationRecord = async (id) => {
  await delay()
  
  mockDB.violationRecords = mockDB.violationRecords.filter(r => r.id !== id)
  saveAllData()
  
  return { success: true }
}

// 获取功率限制设置
export const mockGetPowerLimits = async () => {
  await delay()
  return { success: true, data: mockDB.powerLimits }
}

// 更新功率限制设置
export const mockUpdatePowerLimits = async (limits) => {
  await delay()
  
  mockDB.powerLimits = { ...mockDB.powerLimits, ...limits }
  saveAllData()
  
  return { success: true, data: mockDB.powerLimits }
}

// 批量删除学生
export const mockBatchDeleteStudents = async (usernames) => {
  await delay()
  
  usernames.forEach(username => {
    const student = mockDB.students.find(s => s.username === username)
    if (student) {
      // 清除宿舍床位
      const dorm = mockDB.dorms.find(d => d.dormId === student.dormId)
      if (dorm && student.bedNumber) {
        dorm.beds[student.bedNumber] = null
      }
    }
  })
  
  mockDB.students = mockDB.students.filter(s => !usernames.includes(s.username))
  saveAllData()
  
  return { success: true }
}

// 导出mockDB供调试使用
export { mockDB }

// 默认导出
export default {
  initMockData,
  mockLogin,
  mockRegisterStudent,
  mockGetStudents,
  mockUpdateStudent,
  mockDeleteStudent,
  mockBatchDeleteStudents,
  mockGetDorms,
  mockGetElectricRecords,
  mockAddElectricRecord,
  mockGetRechargeRecords,
  mockAddRechargeRecord,
  mockGetRepairRecords,
  mockSubmitRepair,
  mockUpdateRepairStatus,
  mockGetViolationRecords,
  mockAddViolationRecord,
  mockDeleteViolationRecord,
  mockGetPowerLimits,
  mockUpdatePowerLimits
}
