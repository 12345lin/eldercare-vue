import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const accessToken = ref(localStorage.getItem('accessToken') || '')
  const refreshToken = ref(localStorage.getItem('refreshToken') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || 'null'))

  // 登录成功后保存
  function setToken(token, refreshTokenVal, info) {
    accessToken.value = token
    refreshToken.value = refreshTokenVal
    userInfo.value = info
    localStorage.setItem('accessToken', token)
    localStorage.setItem('refreshToken', refreshTokenVal)
    localStorage.setItem('userInfo', JSON.stringify(info))
  }

  // 清除登录状态
  function clearToken() {
    accessToken.value = ''
    refreshToken.value = ''
    userInfo.value = null
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('userInfo')
  }

  return { accessToken, refreshToken, userInfo, setToken, clearToken }
})