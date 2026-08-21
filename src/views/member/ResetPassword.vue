<template>
  <div class="auth-page">
    <div class="bg"><div class="orb orb-1"></div><div class="orb orb-2"></div></div>

    <div class="card">
      <div class="head">
        <div class="logo">
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 12l4-4 3 3 4-5 5 5v7H3z" fill="#c8a86b"/>
            <path d="M3 12h18M3 12v7h18v-7"/>
          </svg>
        </div>
        <h1 class="title">找回密码</h1>
        <p class="sub">验证身份后即可重置</p>
      </div>

      <div class="form">
        <div class="field">
          <span class="field-label">账号：</span>
          <input v-model="phone" type="tel" maxlength="11" autocomplete="off" />
        </div>
        <div class="field code-field">
          <span class="field-label">验证码：</span>
          <input v-model="code" type="text" maxlength="6" autocomplete="off" />
          <button class="code-btn" :disabled="countdown > 0" @click="handleSendCode">{{ countdown > 0 ? `${countdown}s` : '获取验证码' }}</button>
        </div>
        <div class="field">
          <span class="field-label">密码：</span>
          <input v-model="password" type="password" autocomplete="new-password" />
        </div>
        <div class="field">
          <span class="field-label">确认：</span>
          <input v-model="confirmPassword" type="password" autocomplete="new-password" />
        </div>
        <button class="btn-main" @click="handleSubmit">重置密码</button>
      </div>

      <div class="back" @click="router.push('/login')">← 返回登录</div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { showToast, showLoadingToast, closeToast } from 'vant'
import { resetPasswordApi, sendCodeApi } from '@/api/member.js'
import { useRouter } from 'vue-router'

const router = useRouter()
const phone = ref(''), code = ref(''), password = ref(''), confirmPassword = ref('')
const countdown = ref(0)

async function handleSendCode() {
  if (!phone.value || phone.value.length !== 11) { showToast('请输入正确的手机号'); return }
  showLoadingToast({ forbidClick: true, duration: 0 })
  try {
    await sendCodeApi({ phone: phone.value })
    closeToast(); showToast('验证码已发送')
    countdown.value = 60
    const timer = setInterval(() => { countdown.value--; if (countdown.value <= 0) clearInterval(timer) }, 1000)
  } catch (e) { closeToast() }
}

async function handleSubmit() {
  if (!phone.value || !code.value || !password.value || !confirmPassword.value) { showToast('请填写完整信息'); return }
  if (password.value !== confirmPassword.value) { showToast('两次密码不一致'); return }
  showLoadingToast({ forbidClick: true, duration: 0 })
  try {
    await resetPasswordApi({ phone: phone.value, code: code.value, password: password.value, confirmPassword: confirmPassword.value })
    closeToast(); showToast('密码重置成功，请重新登录'); router.push('/login')
  } catch (e) { closeToast() }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh; position: relative; display: flex; align-items: center; justify-content: center;
  padding: 24px; background: linear-gradient(160deg,#f7f2e9,#efe4d2); overflow: hidden;
  font-family: 'PingFang SC','Microsoft YaHei',sans-serif;
}
.bg { position: absolute; inset: 0; }
.orb { position: absolute; border-radius: 50%; filter: blur(20px); }
.orb-1 { width: 320px; height: 320px; background: rgba(200,168,107,.25); top: -80px; right: -40px; }
.orb-2 { width: 260px; height: 260px; background: rgba(200,168,107,.18); bottom: -60px; left: -40px; }
.card {
  position: relative; width: 100%; max-width: 400px; background: rgba(255,255,255,.96);
  border-radius: 24px; padding: 40px 36px 26px; box-shadow: 0 30px 70px rgba(160,130,80,.18);
}
.head { text-align: center; margin-bottom: 28px; }
.logo {
  width: 60px; height: 60px; margin: 0 auto 14px; border-radius: 18px;
  background: linear-gradient(135deg,#2d2a26,#4a443c); display: flex; align-items: center; justify-content: center; color: #c8a86b;
  box-shadow: 0 8px 24px rgba(0,0,0,.15);
}
.title { font-size: 23px; font-weight: 700; color: #2d2a26; letter-spacing: 1px; }
.sub { color: #a99f8e; font-size: 14px; margin-top: 6px; }
.field {
  display: flex; align-items: center; gap: 10px; background: #f7f4ee; border-radius: 12px;
  padding: 13px 16px; margin-bottom: 14px; border: 1.5px solid transparent; transition: all .2s;
}
.field:focus-within { border-color: #c8a86b; background: #fff; }
.field-label { font-size: 15px; color: #2d2a26; font-weight: 500; white-space: nowrap; margin-right: 8px; }
.field input { flex: 1; border: none; outline: none; background: transparent; font-size: 15px; color: #2d2a26; }
.code-field { position: relative; }
.code-btn { flex-shrink: 0; border: none; background: #efe6d4; color: #b08d4f; padding: 8px 14px; border-radius: 8px; font-size: 13px; cursor: pointer; }
.code-btn:disabled { color: #c9c0ae; }
.btn-main {
  width: 100%; padding: 15px; margin-top: 6px; border-radius: 40px;
  background: linear-gradient(135deg,#c8a86b,#a98645); border: none; color: #fff;
  font-size: 16px; font-weight: 600; letter-spacing: 2px; cursor: pointer; box-shadow: 0 8px 24px rgba(200,168,107,.4); transition: all .25s;
}
.btn-main:hover { transform: translateY(-2px); }
.back { text-align: center; margin-top: 22px; font-size: 13px; color: #8a8170; cursor: pointer; }
.back:hover { color: #b08d4f; }
</style>