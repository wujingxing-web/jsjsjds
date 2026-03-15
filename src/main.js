import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'
import { initMockData } from './api/mockData'

// 初始化模拟数据
initMockData()

const app = createApp(App)
app.use(ElementPlus)
app.use(router)
app.mount('#app')
