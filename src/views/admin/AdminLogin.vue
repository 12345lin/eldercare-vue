<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user.js'
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { loginApi } from '@/api/member.js'

const router = useRouter()
const userStore = useUserStore()
const phone = ref('')
const password = ref('')
const loading = ref(false)

async function handleLogin() {
  if (!phone.value || !password.value) {
    ElMessage.warning('请输入手机号和密码')
    return
  }
  loading.value = true
  try {
    const data = await loginApi({ phone: phone.value, password: password.value })
    userStore.setToken(data.accessToken, data.refreshToken, {
      userId: data.userId,
      phone: phone.value,
      role: data.role || 'MEMBER'
    })
    if (data.role === 'ADMIN') {
      ElMessage.success('管理员登录成功')
      router.push('/admin')
    } else {
      ElMessage.warning('该账号不是管理员')
      userStore.clearToken()
      router.push('/login')
    }
  } catch (e) {
    console.error(e)
    ElMessage.error(e?.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="admin-login">
    <!-- 背景图 + 暖色遮罩 -->
    <div class="bg" :style="{ backgroundImage: 'url(/images/community_3.jpg)' }"></div>
    <div class="bg-mask"></div>

    <div class="layout">
      <!-- 左侧：品牌区（错落有致的排版） -->
      <div class="brand">
        <p class="brand-kicker">AI · 智慧养老</p>
        <h1 class="brand-title">颐锦康养</h1>
        <p class="brand-sub">让科技成为长者生活中的一束暖光</p>
        <p class="brand-quote">“在这里，每一份健康都被温柔守护，
          <br/>每一次陪伴都不缺席。”</p>
        <div class="brand-cards">
          <div class="card-item ci-a"><span class="ci-num">01</span><p class="ci-title">AI 健康对话</p><p class="ci-desc">随时聊，智能陪伴在身边</p></div>
          <div class="card-item ci-b"><span class="ci-num">02</span><p class="ci-title">健康评测</p><p class="ci-desc">一份问卷，读懂身体状况</p></div>
          <div class="card-item ci-c"><span class="ci-num">03</span><p class="ci-title">体检预约</p><p class="ci-desc">动动手指，服务一键直达</p></div>
        </div>
      </div>

      <!-- 右侧：登录卡 -->
      <div class="login-card">
        <div class="login-head">
          <h1 class="title">管理端登录</h1>
          <p class="sub">欢迎回来，管理员</p>
        </div>
        <el-form @submit.prevent="handleLogin">
          <input type="text" autocomplete="new-password" style="display:none" />
          <div class="input-group">
            <span class="label">账号：</span>
            <el-input v-model="phone" size="large" maxlength="11" class="input" autocomplete="off" placeholder="请输入手机号" />
          </div>
          <div class="input-group">
            <span class="label">密码：</span>
            <el-input v-model="password" type="password" size="large" show-password class="input" autocomplete="new-password" placeholder="请输入密码" />
          </div>
          <el-button type="primary" size="large" round class="btn" :loading="loading" @click="handleLogin">
            登 录
          </el-button>
          <button class="btn-user" @click="router.push('/login')">用户入口</button>
        </el-form>
        <div class="back" @click="router.push('/')">← 返回前台首页</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-login {
  min-height: 100vh;
  position: relative;
  display: flex;
  align-items: center;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  overflow: hidden;
}

/* 背景图（固定铺满） */
.bg {
  position: fixed; inset: 0; z-index: 0;
  background-size: cover;
  background-position: center;
}
/* 半透明暖色遮罩，压暗背景、衬托前景 */
.bg-mask {
  position: fixed; inset: 0; z-index: 1;
  background: linear-gradient(115deg, rgba(58,44,31,.82) 0%, rgba(58,44,31,.55) 45%, rgba(58,44,31,.35) 100%);
}

/* 左右分栏布局：用 margin 整体向左上偏移（transform 百分比相对自身，不够直观） */
.layout {
  position: relative; z-index: 2;
  width: 100%; max-width: 1100px;
  margin: 4vh auto 0 calc((100vw - 1100px) / 2 - 40px);
  padding: 40px 48px;
  display: flex; align-items: center; gap: 72px;
}

/* ===== 左侧品牌区 ===== */
.brand {
  flex: 1; color: #f2ead9; padding-right: 30px;
  animation: brandIn .8s ease;
  /* 让文字区整体向左上偏移（relative 定位不影响右侧卡片布局） */
  position: relative;
  top: -90px;
  left: -100px;
}
@keyframes brandIn {
  from { opacity: 0; transform: translateX(-30px); }
  to   { opacity: 1; transform: translateX(0); }
}
.brand-kicker {
  font-size: 16px; letter-spacing: 4px; color: #c8a86b; margin-bottom: 16px;
}
.brand-title {
  font-size: 58px; font-weight: 800; letter-spacing: 4px; color: #f5ecd8;
  margin-bottom: 8px; text-shadow: 0 4px 24px rgba(0,0,0,.45);
}
.brand-sub {
  font-size: 20px; color: #d9cdb4; letter-spacing: 1px; margin-bottom: 34px;
}
.brand-quote {
  font-size: 19px; line-height: 2; color: #e3d8c2; margin-bottom: 40px;
  padding-left: 14px; border-left: 2px solid rgba(200,168,107,.5);
}
.brand-cards {
  position: relative;
  display: flex; gap: 12px;
}
.card-item {
  flex: 1;
  background: rgba(255,255,255,.05);
  border: 1px solid rgba(200,168,107,.18);
  border-radius: 14px; padding: 16px 18px;
  transition: all .25s; backdrop-filter: blur(6px);
  min-height: 110px;
}
/* 三张卡片上下错落 */
.ci-a { transform: translateY(0); }
.ci-b { transform: translateY(22px); }
.ci-c { transform: translateY(0); }
.card-item:hover {
  background: rgba(200,168,107,.1); border-color: rgba(200,168,107,.4);
}
.ci-a:hover { transform: translateY(-4px); }
.ci-b:hover { transform: translateY(18px); }
.ci-c:hover { transform: translateY(-4px); }
.ci-num {
  font-family: Georgia, serif; font-size: 30px; font-weight: 700;
  color: #c8a86b; opacity: .9;
}
.ci-title { font-size: 18px; color: #f5ecd8; font-weight: 600; margin-top: 10px; }
.ci-desc { font-size: 14px; color: #b3a68b; margin-top: 6px; line-height: 1.5; }

/* ===== 右侧登录卡（半透明毛玻璃，与背景区分） ===== */
.login-card {
  width: 420px; flex-shrink: 0;
  background: rgba(42,32,27,.68);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-radius: 26px;
  padding: 44px 40px 32px;
  border: 1px solid rgba(200,168,107,.35);
  box-shadow:
    0 0 0 1px rgba(200,168,107,.1),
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
  background: linear-gradient(90deg, transparent, #c8a86b, transparent);
}

.login-head { text-align: center; margin-bottom: 30px; }
.title { font-size: 24px; font-weight: 700; color: #f5ecd8; letter-spacing: 3px; }
.sub { color: #b3a68b; font-size: 14px; margin-top: 8px; }

.input-group {
  display: flex; align-items: center;
  background: rgba(255,255,255,.07);
  border: 1px solid rgba(200,168,107,.22);
  border-radius: 12px;
  padding: 12px 16px; margin-bottom: 16px;
  transition: all .25s;
}
.input-group:focus-within {
  border-color: #c8a86b;
  background: rgba(200,168,107,.1);
  box-shadow: 0 0 0 3px rgba(200,168,107,.14);
}
.input-group .label { font-size: 15px; color: #f5ecd8; font-weight: 500; white-space: nowrap; margin-right: 8px; }
.input-group :deep(.el-input__wrapper) { box-shadow: none !important; background: transparent !important; padding: 0 !important; }
.input-group :deep(.el-input__inner) { color: #f2ead9; font-size: 15px; }
.input-group :deep(.el-input__inner::placeholder) { color: #8f8471; }
.input-group :deep(.el-input__suffix) { color: #b3a68b; }

.btn {
  width: 100%; padding: 15px; margin-top: 6px; border-radius: 40px;
  background: linear-gradient(135deg,#c8a86b,#a98645); border: none;
  color: #fff; font-size: 16px; font-weight: 700; letter-spacing: 4px; cursor: pointer;
  box-shadow: 0 8px 24px rgba(200,168,107,.35); transition: all .25s;
}
.btn:hover { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(200,168,107,.5); }

.btn-user {
  width: 100%; padding: 12px; margin-top: 12px; border-radius: 40px;
  background: transparent; border: 1px solid rgba(200,168,107,.3); color: #b3a68b;
  font-size: 14px; cursor: pointer; transition: all .2s;
}
.btn-user:hover { border-color: #c8a86b; color: #f5ecd8; }

.back { text-align: center; margin-top: 20px; font-size: 13px; color: #8f8471; cursor: pointer; }
.back:hover { color: #c8a86b; }

/* 响应式：窄屏时品牌区收起，登录卡全宽贴近屏幕、垂直居中 */
@media (max-width: 900px) {
  .layout { flex-direction: column; justify-content: center; gap: 24px; padding: 20px; min-height: 100vh; }
  .brand { display: none; }
  .login-card { width: 100%; max-width: 100%; border-radius: 18px; padding: 34px 24px 26px; }
}
</style>
