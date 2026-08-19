<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user.js'
import { ref } from 'vue'
import { showToast } from 'vant'
import { loginApi } from '@/api/member.js'

const router = useRouter()
const userStore = useUserStore()
const phone = ref('')
const password = ref('')

async function handleLogin() {
  if (!phone.value || !password.value) {
    showToast('请输入手机号和密码')
    return
  }
  try {
    const data = await loginApi({ phone: phone.value, password: password.value })
    userStore.setToken(data.accessToken, data.refreshToken, {
      userId: data.userId,
      phone: phone.value,
      role: data.role || 'MEMBER'
    })
    if (data.role === 'ADMIN') {
      showToast('管理员登录成功')
      router.push('/admin')
    } else {
      showToast('登录成功')
      router.push('/home')
    }
  } catch (e) {
    console.error(e)
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-header">
      <div class="logo">🏠 智慧养老</div>
      <p class="subtitle">守护每一位老人的健康</p>
    </div>
    <div class="login-form">
      <van-field v-model="phone" placeholder="请输入手机号" prefix-icon="contact" />
      <van-field v-model="password" type="password" placeholder="请输入密码" prefix-icon="lock" />
      <van-button type="primary" block @click="handleLogin" style="margin-top:20px">登录</van-button>
      <div class="links">
        <span @click="router.push('/register')">注册账号</span>
        <span @click="router.push('/reset')">忘记密码？</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40px 20px;
}
.login-header { text-align: center; margin-bottom: 40px; }
.logo { font-size: 48px; color: #fff; }
.subtitle { color: rgba(255,255,255,0.8); margin-top: 8px; }
.login-form {
  background: #fff;
  border-radius: 16px;
  padding: 30px 24px;
  width: 100%;
  max-width: 340px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.12);
}
.links {
  display: flex;
  justify-content: space-between;
  margin-top: 16px;
  font-size: 13px;
  color: #666;
}
</style>