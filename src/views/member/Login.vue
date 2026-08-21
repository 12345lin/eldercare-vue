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

<template>
  <div class="user-login">
    <!-- 背景图 + 暖色遮罩 -->
    <div class="bg" :style="{ backgroundImage: 'url(/images/community_3.jpg)' }"></div>
    <div class="bg-mask"></div>

    <div class="layout">
      <!-- 左侧：品牌区（会员视角） -->
      <div class="brand">
        <p class="brand-kicker">颐锦康养 · 会员中心</p>
        <h1 class="brand-title">欢迎回家</h1>
        <p class="brand-sub">您的健康，我们放在心上</p>
        <p class="brand-quote">“在这里，每一份健康都被温柔守护，
          <br/>每一次陪伴都不缺席。”</p>
        <div class="brand-cards">
          <div class="card-item ci-a"><span class="ci-num">01</span><p class="ci-title">AI 健康对话</p><p class="ci-desc">随时聊，全天候陪伴</p></div>
          <div class="card-item ci-b"><span class="ci-num">02</span><p class="ci-title">健康评测</p><p class="ci-desc">一份问卷，读懂身体状况</p></div>
          <div class="card-item ci-c"><span class="ci-num">03</span><p class="ci-title">体检预约</p><p class="ci-desc">动动手指，服务一键直达</p></div>
        </div>
      </div>

      <!-- 右侧：登录卡 -->
      <div class="login-card">
        <div class="login-head">
          <h1 class="title">会员登录</h1>
          <p class="sub">欢迎回来，老朋友</p>
        </div>
        <div class="form">
          <div class="field">
            <span class="label">账号：</span>
            <input v-model="phone" type="tel" maxlength="11" autocomplete="off" placeholder="请输入手机号" />
          </div>
          <div class="field">
            <span class="label">密码：</span>
            <input v-model="password" type="password" @keyup.enter="handleLogin" autocomplete="new-password" placeholder="请输入密码" />
          </div>
          <button class="btn-main" @click="handleLogin">登 录</button>
          <button class="btn-foot" @click="router.push('/admin/login')">管理员入口</button>
        </div>
        <div class="links">
          <span @click="router.push('/register')">注册新账号</span>
          <span @click="router.push('/reset')">忘记密码？</span>
        </div>
        <div class="back" @click="router.push('/')">← 返回首页</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.user-login {
  min-height: 100vh;
  position: relative;
  display: flex;
  align-items: center;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  overflow: hidden;
}

.bg {
  position: fixed; inset: 0; z-index: 0;
  background-size: cover;
  background-position: center;
}
.bg-mask {
  position: fixed; inset: 0; z-index: 1;
  background: linear-gradient(115deg, rgba(84,56,34,.82) 0%, rgba(84,56,34,.55) 45%, rgba(110,72,40,.35) 100%);
}

.layout {
  position: relative; z-index: 2;
  width: 100%; max-width: 1100px;
  margin: 0 auto; padding: 40px 48px;
  display: flex; align-items: center; gap: 72px;
}

/* ===== 左侧品牌区 ===== */
.brand {
  flex: 1; color: #f6edda; padding-right: 30px;
  animation: brandIn .8s ease;
  position: relative;
  top: -90px;
  left: -100px;
}
@keyframes brandIn {
  from { opacity: 0; transform: translateX(-30px); }
  to   { opacity: 1; transform: translateX(0); }
}
.brand-kicker {
  font-size: 16px; letter-spacing: 4px; color: #d9b064; margin-bottom: 16px;
}
.brand-title {
  font-size: 58px; font-weight: 800; letter-spacing: 4px; color: #f6edda;
  margin-bottom: 8px; text-shadow: 0 4px 24px rgba(0,0,0,.45);
}
.brand-sub {
  font-size: 20px; color: #e0d3b6; letter-spacing: 1px; margin-bottom: 34px;
}
.brand-quote {
  font-size: 19px; line-height: 2; color: #eee2c8; margin-bottom: 40px;
  padding-left: 14px; border-left: 2px solid rgba(217,176,100,.5);
}
.brand-cards {
  position: relative;
  display: flex; gap: 12px;
}
.card-item {
  flex: 1;
  background: rgba(255,255,255,.05);
  border: 1px solid rgba(217,176,100,.18);
  border-radius: 14px; padding: 16px 18px;
  transition: all .25s; backdrop-filter: blur(6px);
  min-height: 110px;
}
.ci-a { transform: translateY(0); }
.ci-b { transform: translateY(22px); }
.ci-c { transform: translateY(0); }
.card-item:hover { background: rgba(217,176,100,.1); border-color: rgba(217,176,100,.4); }
.ci-a:hover { transform: translateY(-4px); }
.ci-b:hover { transform: translateY(18px); }
.ci-c:hover { transform: translateY(-4px); }
.ci-num {
  font-family: Georgia, serif; font-size: 30px; font-weight: 700;
  color: #d9b064; opacity: .9;
}
.ci-title { font-size: 18px; color: #f6edda; font-weight: 600; margin-top: 10px; }
.ci-desc { font-size: 14px; color: #cbbd9f; margin-top: 6px; line-height: 1.5; }

/* ===== 右侧登录卡 ===== */
.login-card {
  width: 420px; flex-shrink: 0;
  background: rgba(70,46,26,.72);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-radius: 26px;
  padding: 44px 40px 32px;
  border: 1px solid rgba(217,176,100,.38);
  box-shadow:
    0 0 0 1px rgba(217,176,100,.1),
    0 30px 70px rgba(0,0,0,.55),
    inset 0 1px 0 rgba(255,255,255,.08);
  animation: cardIn .7s ease;
  position: relative;
}
@keyframes cardIn {
  from { opacity: 0; transform: translateY(28px) scale(.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
.login-card::before {
  content: ''; position: absolute; top: 0; left: 50%; transform: translateX(-50%);
  width: 120px; height: 3px; border-radius: 3px;
  background: linear-gradient(90deg, transparent, #d9b064, transparent);
}

.login-head { text-align: center; margin-bottom: 30px; }
.title { font-size: 24px; font-weight: 700; color: #f6edda; letter-spacing: 3px; }
.sub { color: #cbbd9f; font-size: 14px; margin-top: 8px; }

.field {
  display: flex; align-items: center;
  background: rgba(255,255,255,.07);
  border: 1px solid rgba(217,176,100,.22);
  border-radius: 12px;
  padding: 14px 16px; margin-bottom: 16px;
  transition: all .25s;
}
.field:focus-within {
  border-color: #d9b064;
  background: rgba(217,176,100,.1);
  box-shadow: 0 0 0 3px rgba(217,176,100,.14);
}
.field .label { font-size: 15px; color: #f6edda; font-weight: 500; white-space: nowrap; margin-right: 8px; }
.field input {
  flex: 1; border: none; outline: none; background: transparent; font-size: 15px; color: #f6edda;
}
.field input::placeholder { color: #9d8f74; }

.btn-main {
  width: 100%; padding: 15px; margin-top: 6px; border-radius: 40px;
  background: linear-gradient(135deg,#d9b064,#c08d3f); border: none;
  color: #fff; font-size: 16px; font-weight: 700; letter-spacing: 4px; cursor: pointer;
  box-shadow: 0 8px 24px rgba(217,176,100,.35); transition: all .25s;
}
.btn-main:hover { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(217,176,100,.5); }
.btn-foot {
  width: 100%; padding: 12px; margin-top: 12px; border-radius: 40px;
  background: transparent; border: 1px solid rgba(217,176,100,.3); color: #cbbd9f;
  font-size: 14px; cursor: pointer; transition: all .2s;
}
.btn-foot:hover { border-color: #d9b064; color: #f6edda; }

.links { display: flex; justify-content: space-between; margin-top: 22px; font-size: 13px; color: #b0a184; }
.links span { cursor: pointer; }
.links span:hover { color: #d9b064; }
.back { text-align: center; margin-top: 18px; font-size: 13px; color: #b0a184; cursor: pointer; }
.back:hover { color: #d9b064; }

/* 移动端：品牌区收起，登录卡全宽贴近屏幕 */
@media (max-width: 900px) {
  .layout { flex-direction: column; justify-content: center; gap: 24px; padding: 20px; min-height: 100vh; }
  .brand { display: none; }
  .login-card {
    width: 100%; max-width: 100%; border-radius: 18px; padding: 34px 24px 26px;
  }
}
</style>
