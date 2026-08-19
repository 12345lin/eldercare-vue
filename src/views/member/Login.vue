<template>
  <div class="login-page">
    <!-- 背景装饰 -->
    <div class="bg">
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>
    </div>

    <div class="card">
      <!-- 品牌区 -->
      <div class="head">
        <div class="logo">
          <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 12l4-4 3 3 4-5 5 5v7H3z" fill="#c8a86b"/>
            <path d="M3 12h18M3 12v7h18v-7"/>
          </svg>
        </div>
        <h1 class="title">颐锦康养</h1>
        <p class="sub">欢迎回来，老朋友</p>
      </div>

      <!-- 表单 -->
      <div class="form">
        <div class="field">
          <span class="field-icon">📱</span>
          <input v-model="phone" type="tel" placeholder="请输入手机号" maxlength="11" />
        </div>
        <div class="field">
          <span class="field-icon">🔒</span>
          <input v-model="password" type="password" placeholder="请输入密码" @keyup.enter="handleLogin" />
        </div>
        <button class="btn-main" @click="handleLogin">登 录</button>
        <button class="btn-admin" @click="router.push('/admin/login')">管理员入口</button>
      </div>

      <div class="links">
        <span @click="router.push('/register')">注册新账号</span>
        <span @click="router.push('/reset')">忘记密码？</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { showToast, showLoadingToast, closeToast } from 'vant'
import { loginApi } from '@/api/member.js'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user.js'

const router = useRouter()
const userStore = useUserStore()
const phone = ref('')
const password = ref('')

async function handleLogin() {
  if (!phone.value || !password.value) {
    showToast('请输入手机号和密码')
    return
  }
  showLoadingToast({ forbidClick: true, duration: 0 })
  try {
    const data = await loginApi({ phone: phone.value, password: password.value })
    closeToast()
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
    closeToast()
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: linear-gradient(160deg, #f7f2e9 0%, #efe4d2 100%);
  overflow: hidden;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}
.bg { position: absolute; inset: 0; }
.orb { position: absolute; border-radius: 50%; filter: blur(20px); }
.orb-1 { width: 320px; height: 320px; background: rgba(200,168,107,.25); top: -80px; right: -40px; }
.orb-2 { width: 260px; height: 260px; background: rgba(200,168,107,.18); bottom: -60px; left: -40px; }

.card {
  position: relative;
  width: 100%;
  max-width: 400px;
  background: rgba(255,255,255,.96);
  border-radius: 24px;
  padding: 42px 36px 30px;
  box-shadow: 0 30px 70px rgba(160,130,80,.18);
  backdrop-filter: blur(10px);
}
.head { text-align: center; margin-bottom: 30px; }
.logo {
  width: 64px; height: 64px; margin: 0 auto 14px; border-radius: 18px;
  background: linear-gradient(135deg,#2d2a26,#4a443c);
  display: flex; align-items: center; justify-content: center; color: #c8a86b;
  box-shadow: 0 8px 24px rgba(0,0,0,.15);
}
.title { font-size: 24px; font-weight: 700; color: #2d2a26; letter-spacing: 2px; }
.sub { color: #a99f8e; font-size: 14px; margin-top: 6px; }

.field {
  display: flex; align-items: center; gap: 10px;
  background: #f7f4ee; border-radius: 12px; padding: 14px 16px; margin-bottom: 16px;
  border: 1.5px solid transparent; transition: all .2s;
}
.field:focus-within { border-color: #c8a86b; background: #fff; }
.field-icon { font-size: 18px; }
.field input { flex: 1; border: none; outline: none; background: transparent; font-size: 15px; color: #2d2a26; }

.btn-main {
  width: 100%; padding: 15px; margin-top: 6px; border-radius: 40px;
  background: linear-gradient(135deg,#c8a86b,#a98645); border: none;
  color: #fff; font-size: 16px; font-weight: 600; letter-spacing: 4px; cursor: pointer;
  box-shadow: 0 8px 24px rgba(200,168,107,.4); transition: all .25s;
}
.btn-main:hover { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(200,168,107,.5); }
.btn-admin {
  width: 100%; padding: 12px; margin-top: 12px; border-radius: 40px;
  background: transparent; border: 1.5px solid #e0d6c2; color: #8a8170; font-size: 14px; cursor: pointer; transition: all .2s;
}
.btn-admin:hover { border-color: #c8a86b; color: #b08d4f; }

.links { display: flex; justify-content: space-between; margin-top: 22px; font-size: 13px; color: #8a8170; }
.links span { cursor: pointer; }
.links span:hover { color: #b08d4f; }
</style>