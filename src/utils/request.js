import axios from 'axios'
import { useUserStore } from '../stores/user.js'
import { showLoadingToast, closeToast, showToast } from 'vant'

// 创建 axios 实例
const request = axios.create({
  baseURL: '/api',      // vite proxy 代理到后端 8080
  timeout: 15000
})

// 请求拦截器：自动带 token
request.interceptors.request.use(config => {
  const userStore = useUserStore()
  if (userStore.accessToken) {
    config.headers.Authorization = `Bearer ${userStore.accessToken}`
  }
  // 管理端接口自动加 admin 前缀提示
  // silent: true 的请求（如 AI 对话）不弹全局加载遮罩，避免挡界面
  if (!config.silent) {
    showLoadingToast({ forbidClick: true, duration: 0 })
  }
  return config
})

// 响应拦截器：统一处理错误
request.interceptors.response.use(
  res => {
    closeToast()
    // blob 响应（如文件下载）直接返回，不做解包
    if (res.config?.responseType === 'blob') {
      return res.data
    }
    const { code, message, data } = res.data
    if (code === 200) return data          // 成功：直接返回 data
    if (code === 401) {                   // 未登录 / token 过期
      userStore.clearToken()
      showToast('登录已过期，请重新登录')
      setTimeout(() => location.href = '/login', 1000)
    } else if (code === 403) {
      showToast('无权访问')
    } else {
      showToast(message || '请求失败')
    }
    return Promise.reject(new Error(message))
  },
  err => {
    closeToast()
    showToast('网络错误，请检查连接')
    return Promise.reject(err)
  }
)

export default request