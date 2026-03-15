// API 服务层 - 封装所有后端接口调用
// 使用模拟数据，后期可以无缝切换到真实后端

import {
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
} from './mockData'

// 登录相关
export const login = (username, password, role) => mockLogin(username, password, role)

// 学生管理
export const registerStudent = (studentData) => mockRegisterStudent(studentData)
export const getStudents = () => mockGetStudents()
export const updateStudent = (username, updateData) => mockUpdateStudent(username, updateData)
export const deleteStudent = (username) => mockDeleteStudent(username)
export const batchDeleteStudents = (usernames) => mockBatchDeleteStudents(usernames)

// 宿舍管理
export const getDorms = () => mockGetDorms()

// 用电管理
export const getElectricRecords = (dormId) => mockGetElectricRecords(dormId)
export const addElectricRecord = (record) => mockAddElectricRecord(record)

// 充值管理
export const getRechargeRecords = (dormId) => mockGetRechargeRecords(dormId)
export const addRechargeRecord = (record) => mockAddRechargeRecord(record)

// 维修管理
export const getRepairRecords = (dormId) => mockGetRepairRecords(dormId)
export const submitRepair = (repairData) => mockSubmitRepair(repairData)
export const updateRepairStatus = (id, status) => mockUpdateRepairStatus(id, status)

// 违规记录管理
export const getViolationRecords = (dormId) => mockGetViolationRecords(dormId)
export const addViolationRecord = (record) => mockAddViolationRecord(record)
export const deleteViolationRecord = (id) => mockDeleteViolationRecord(id)

// 功率限制设置
export const getPowerLimits = () => mockGetPowerLimits()
export const updatePowerLimits = (limits) => mockUpdatePowerLimits(limits)

// 默认导出
export default {
  login,
  registerStudent,
  getStudents,
  updateStudent,
  deleteStudent,
  batchDeleteStudents,
  getDorms,
  getElectricRecords,
  addElectricRecord,
  getRechargeRecords,
  addRechargeRecord,
  getRepairRecords,
  submitRepair,
  updateRepairStatus,
  getViolationRecords,
  addViolationRecord,
  deleteViolationRecord,
  getPowerLimits,
  updatePowerLimits
}
