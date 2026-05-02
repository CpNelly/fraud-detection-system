import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import axios from 'axios'
import './styles/main.css'

axios.defaults.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const token = localStorage.getItem('adminToken')
if (token) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
}

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
