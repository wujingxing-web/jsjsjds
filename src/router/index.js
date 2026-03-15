// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import Login from '@/views/LoginPage.vue'
import Register from '@/views/StudentRegister.vue'
import Home from '@/views/HomePage.vue'
import StudentManage from '@/views/StudentManage.vue'
import DormManage from '@/views/DormManage.vue'
import ElectricManage from '@/views/ElectricManage.vue'
import RechargeManage from '@/views/RechargeManage.vue'
import RepairManage from '@/views/RepairManage.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/register',
    name: 'Register',
    component: Register
  },
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/home',
    name: 'Home',
    component: Home
  },
  {
    path: '/student',
    name: 'StudentManage',
    component: StudentManage
  },
  {
    path: '/dorm',
    name: 'DormManage',
    component: DormManage
  },
  {
    path: '/electric',
    name: 'ElectricManage',
    component: ElectricManage
  },
  {
    path: '/recharge',
    name: 'RechargeManage',
    component: RechargeManage
  },
  {
    path: '/repair',
    name: 'RepairManage',
    component: RepairManage
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router