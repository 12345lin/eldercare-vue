<script setup>
import { ref, onMounted, computed } from 'vue'
import { showToast, showConfirmDialog, showLoadingToast, closeToast } from 'vant'
import { getProfileApi, updateProfileApi, changePasswordApi, getProfileStatsApi, uploadFileApi, sendCodeApi, resetPasswordApi } from '@/api/member.js'
import { useUserStore } from '@/stores/user.js'
import { useRouter } from 'vue-router'
import { VueCropper } from 'vue-cropper'

const userStore = useUserStore()
const router = useRouter()
const activeTab = ref('info') // info / stats / settings

const profile = ref({})
const stats = ref({})
const saving = ref(false)

// 改密码
const showPwd = ref(false)
const pwdMode = ref('old') // old=原密码 / forgot=手机验证码
const pwdForm = ref({ oldPassword: '', phone: '', code: '', newPassword: '', confirmPassword: '' })
const pwdSaving = ref(false)
const countdown = ref(0)

onMounted(() => {
  loadProfile()
  loadStats()
})

async function loadProfile() {
  try {
    const res = await getProfileApi()
    profile.value = res || {}
    userStore.userInfo = { ...(userStore.userInfo || {}), realName: res?.realName, avatar: res?.avatar }
  } catch (e) {
    console.error(e)
  }
}

async function loadStats() {
  try {
    const res = await getProfileStatsApi()
    stats.value = res || {}
  } catch (e) {
    console.error(e)
  }
}

// 手机号脱敏
function maskPhone(p) {
  if (!p) return ''
  return p.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

// 会员等级展示
const levelText = computed(() => {
  const lv = profile.value.memberLevel
  const map = { NORMAL: '普通会员', VIP: 'VIP会员', GOLD: '黄金会员', DIAMOND: '钻石会员' }
  return map[lv] || lv || '普通会员'
})

// 注册时间
const regDate = computed(() => {
  const t = profile.value.createTime
  return t ? t.slice(0, 10) : ''
})

// ---- 头像上传 ----
const avatarInput = ref(null)
const uploading = ref(false)
const showCropper = ref(false)
const cropperImg = ref('')
const cropperRef = ref(null)

function pickAvatar() {
  avatarInput.value?.click()
}

function onAvatarChange(e) {
  const file = e.target.files?.[0]
  e.target.value = '' // 允许重复选同一张
  if (!file) return
  if (!file.type.startsWith('image/')) {
    showToast('请选择图片文件')
    return
  }
  // 生成预览 URL
  const reader = new FileReader()
  reader.onload = (ev) => {
    cropperImg.value = ev.target.result
    showCropper.value = true
  }
  reader.readAsDataURL(file)
}

async function cropAvatar() {
  if (!cropperRef.value) return
  // 获取裁剪后的 canvas
  const canvas = cropperRef.value.getCropCanvas()
  // 转成 blob
  canvas.toBlob(async (blob) => {
    if (!blob) {
      showToast('裁剪失败')
      return
    }
    uploading.value = true
    showLoadingToast({ forbidClick: true, duration: 0 })
    try {
      // 转成 file 对象上传
      const file = new File([blob], 'avatar.jpg', { type: 'image/jpeg' })
      const fd = new FormData()
      fd.append('file', file)
      const url = await uploadFileApi(fd)
      profile.value.avatar = url
      showCropper.value = false
      showToast('头像已上传')
    } catch (err) {
      console.error(err)
      showToast('上传失败，请重试')
    } finally {
      uploading.value = false
      closeToast()
    }
  }, 'image/jpeg', 0.9)
}

function cancelCrop() {
  showCropper.value = false
  cropperImg.value = ''
}

// ---- 保存资料 ----
async function handleSave() {
  saving.value = true
  try {
    await updateProfileApi({
      realName: profile.value.realName,
      gender: profile.value.gender,
      birthDate: profile.value.birthDate,
      height: profile.value.height,
      avatar: profile.value.avatar,
      emergencyContact: profile.value.emergencyContact
    })
    // 本地已是最新值，无需重载；避免后续请求的遮罩把 success toast 关掉
    userStore.userInfo = { ...(userStore.userInfo || {}), realName: profile.value.realName, avatar: profile.value.avatar }
    showToast('保存成功')
  } catch (e) {
    console.error(e)
    showToast('保存失败')
  } finally {
    saving.value = false
  }
}

// ---- 改密码 ----
function openPwdDialog(mode) {
  pwdMode.value = mode || 'old'
  pwdForm.value = { oldPassword: profile.value.phone ? '' : '', phone: profile.value.phone || '', code: '', newPassword: '', confirmPassword: '' }
  showPwd.value = true
}

// 发送验证码
async function handleSendCode() {
  if (!/^1\d{10}$/.test(pwdForm.value.phone)) {
    showToast('请输入正确的手机号')
    return
  }
  showLoadingToast({ forbidClick: true, duration: 0 })
  try {
    await sendCodeApi({ phone: pwdForm.value.phone })
    closeToast()
    showToast('验证码已发送')
    countdown.value = 60
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) clearInterval(timer)
    }, 1000)
  } catch (e) {
    closeToast()
    console.error(e)
  }
}

async function handleChangePwd() {
  if (pwdForm.value.newPassword !== pwdForm.value.confirmPassword) {
    showToast('两次新密码不一致')
    return
  }
  if (pwdForm.value.newPassword.length < 6) {
    showToast('新密码至少 6 位')
    return
  }
  pwdSaving.value = true
  try {
    if (pwdMode.value === 'old') {
      // 方式A：原密码
      await changePasswordApi({ oldPassword: pwdForm.value.oldPassword, newPassword: pwdForm.value.newPassword })
    } else {
      // 方式B：手机验证码重置（忘记密码）
      if (!pwdForm.value.phone || !pwdForm.value.code) {
        showToast('请填写手机号和验证码')
        return
      }
      await resetPasswordApi({
        phone: pwdForm.value.phone,
        code: pwdForm.value.code,
        password: pwdForm.value.newPassword,
        confirmPassword: pwdForm.value.confirmPassword
      })
    }
    showToast('密码修改成功，请重新登录')
    showPwd.value = false
    setTimeout(() => handleLogout(), 1200)
  } catch (e) {
    console.error(e)
    showToast(e?.message || '修改失败')
  } finally {
    pwdSaving.value = false
  }
}

// ---- 退出登录 ----
async function handleLogout() {
  try {
    await showConfirmDialog({ title: '退出登录', message: '确定要退出当前账号吗？' })
  } catch (e) {
    return
  }
  userStore.clearToken()
  router.push('/login')
}

function go(path) {
  router.push(path)
}
</script>

<template>
  <div class="profile-page">
    <van-nav-bar title="个人中心" left-arrow @click-left="$router.back()" />

    <!-- 顶部用户卡 -->
    <div class="user-card">
      <div class="uc-avatar" @click="pickAvatar">
        <img v-if="profile.avatar" :src="profile.avatar" alt="头像" />
        <span v-else class="uc-avatar-default">👤</span>
      </div>
      <div class="uc-info">
        <div class="uc-name">{{ profile.realName || '长辈' }} <span class="uc-level">{{ levelText }}</span></div>
        <div class="uc-phone">{{ maskPhone(profile.phone) }}</div>
        <div class="uc-reg">注册于 {{ regDate }} · 积分 {{ profile.points ?? stats.points ?? 0 }}</div>
      </div>
      <input ref="avatarInput" type="file" accept="image/*" hidden @change="onAvatarChange" />
    </div>

    <!-- Tab 导航 -->
    <van-tabs v-model:active="activeTab" color="#b08d4f" title-active-color="#b08d4f" class="tabs">
      <van-tab title="个人信息" name="info"></van-tab>
      <van-tab title="我的统计" name="stats"></van-tab>
      <van-tab title="设置" name="settings"></van-tab>
    </van-tabs>

    <!-- 个人信息 -->
    <div v-show="activeTab === 'info'" class="col">
      <div class="card">
        <div class="card-title">基础资料</div>
        <van-cell-group inset>
          <van-field v-model="profile.realName" label="姓名" placeholder="请输入姓名" />
          <van-field :model-value="maskPhone(profile.phone)" label="手机号" disabled placeholder="登录账号" />
          <van-field v-model="profile.gender" label="性别" placeholder="男 / 女" />
          <van-field v-model="profile.birthDate" label="出生日期" type="date" placeholder="请选择" />
          <van-field v-model="profile.height" label="身高(cm)" type="number" placeholder="请输入身高" />
          <van-field v-model="profile.emergencyContact" label="紧急联系人" type="tel" placeholder="家人电话" />
        </van-cell-group>
        <div class="save-btn">
          <van-button type="primary" block round :loading="saving" loading-text="保存中..." @click="handleSave">
            保存修改
          </van-button>
        </div>
      </div>
    </div>

    <!-- 我的统计 -->
    <div v-show="activeTab === 'stats'" class="col">
      <div class="stats-hero">
        <div class="sh-num">{{ stats.points ?? '--' }}</div>
        <div class="sh-label">我的积分</div>
      </div>
      <div class="stats-grid">
        <div class="sg-item" @click="go('/home/health')">
          <div class="sg-num">{{ stats.healthRecordCount ?? 0 }}</div>
          <div class="sg-label">健康记录</div>
        </div>
        <div class="sg-item" @click="go('/home/assess')">
          <div class="sg-num">{{ stats.assessmentCount ?? 0 }}</div>
          <div class="sg-label">健康评测</div>
        </div>
        <div class="sg-item" @click="go('/home/appoint')">
          <div class="sg-num">{{ stats.appointmentCount ?? 0 }}</div>
          <div class="sg-label">体检预约</div>
        </div>
        <div class="sg-item" @click="go('/home/activities')">
          <div class="sg-num">{{ stats.activityCount ?? 0 }}</div>
          <div class="sg-label">活动报名</div>
        </div>
        <div class="sg-item" @click="go('/home/messages')">
          <div class="sg-num">{{ stats.unreadMessageCount ?? 0 }}</div>
          <div class="sg-label">未读消息</div>
        </div>
        <div class="sg-item" @click="go('/home/points')">
          <div class="sg-num">{{ stats.points ?? 0 }}</div>
          <div class="sg-label">积分余额</div>
        </div>
      </div>
    </div>

    <!-- 设置 -->
    <div v-show="activeTab === 'settings'" class="col">
      <div class="card">
        <van-cell-group inset>
          <van-cell title="修改密码" is-link @click="openPwdDialog('old')" />
          <van-cell title="忘记密码" value="手机验证码重置" is-link @click="openPwdDialog('forgot')" />
          <van-cell title="关于我们" value="颐锦康养 v1.0" />
          <van-cell title="退出登录" class="logout" @click="handleLogout" />
        </van-cell-group>
      </div>
    </div>

    <!-- 修改密码弹窗 -->
    <van-popup v-model:show="showPwd" position="bottom" round>
      <div class="pwd-panel">
        <div class="pwd-title">{{ pwdMode === 'old' ? '修改密码' : '重置密码' }}</div>

        <!-- 方式切换 -->
        <div class="pwd-switch">
          <span :class="['pwd-sw-item', { on: pwdMode === 'old' }]" @click="pwdMode = 'old'">记得原密码</span>
          <span :class="['pwd-sw-item', { on: pwdMode === 'forgot' }]" @click="pwdMode = 'forgot'">忘记密码</span>
        </div>

        <!-- 方式A：原密码 -->
        <template v-if="pwdMode === 'old'">
          <van-field v-model="pwdForm.oldPassword" label="原密码" type="password" placeholder="请输入原密码"
            autocomplete="new-password" />
        </template>

        <!-- 方式B：手机验证码 -->
        <template v-else>
          <van-field v-model="pwdForm.phone" label="手机号" type="tel" placeholder="请输入注册手机号" maxlength="11" />
          <van-field v-model="pwdForm.code" label="验证码" type="text" placeholder="6位验证码" maxlength="6">
            <template #button>
              <span class="code-btn" :class="{ disabled: countdown > 0 }" @click="handleSendCode">
                {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
              </span>
            </template>
          </van-field>
        </template>

        <van-field v-model="pwdForm.newPassword" label="新密码" type="password" placeholder="至少 6 位" autocomplete="new-password" />
        <van-field v-model="pwdForm.confirmPassword" label="确认新密码" type="password" placeholder="再输一次" autocomplete="new-password" />

        <van-button type="primary" block round :loading="pwdSaving" loading-text="提交中..." style="margin-top:16px" @click="handleChangePwd">
          {{ pwdMode === 'old' ? '确认修改' : '重置密码' }}
        </van-button>
        <van-button plain block round style="margin-top:10px" @click="showPwd = false">取消</van-button>
      </div>
    </van-popup>

    <!-- 头像裁剪弹窗 -->
    <van-popup v-model:show="showCropper" position="bottom" round :style="{ paddingBottom: '20px' }">
      <div class="cropper-panel">
        <div class="cropper-title">裁剪头像</div>
        <div class="cropper-wrapper">
          <vue-cropper
            ref="cropperRef"
            :img="cropperImg"
            :output-size="1"
            :output-type="'jpeg'"
            :info="true"
            :can-scale="true"
            :auto-crop="true"
            :fixed="true"
            :fixed-number="[1, 1]"
            center-box
            full
          />
        </div>
        <div class="cropper-actions">
          <van-button plain type="default" size="small" @click="cancelCrop">取消</van-button>
          <van-button type="primary" size="small" @click="cropAvatar">确认裁剪</van-button>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<style scoped>
.profile-page { background: #f7f4ee; min-height: 100vh; padding-bottom: 30px; }

/* 顶部用户卡 */
.user-card {
  margin: 12px; border-radius: 20px; padding: 22px 18px; display: flex; gap: 14px; align-items: center;
  background: linear-gradient(135deg, #2d2a26, #4a443c); color: #fff; position: relative; overflow: hidden;
}
.user-card::after {
  content: ''; position: absolute; right: -40px; top: -50px; width: 180px; height: 180px;
  background: radial-gradient(circle, rgba(200,168,107,.3), transparent 60%); border-radius: 50%;
}
.uc-avatar {
  width: 64px; height: 64px; border-radius: 50%; background: rgba(255,255,255,.12); flex-shrink: 0;
  display: flex; align-items: center; justify-content: center; font-size: 34px; overflow: hidden;
  position: relative; cursor: pointer; border: 2px solid rgba(255,255,255,.25);
}
.uc-avatar img { width: 100%; height: 100%; object-fit: cover; }
.uc-avatar-default { font-size: 34px; }
.uc-info { position: relative; z-index: 2; min-width: 0; }
.uc-name { font-size: 17px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
.uc-level { font-size: 11px; background: rgba(200,168,107,.25); color: #e8d9b5; padding: 2px 10px; border-radius: 20px; font-weight: 400; }
.uc-phone { font-size: 14px; color: rgba(255,255,255,.85); margin-top: 6px; }
.uc-reg { font-size: 11px; color: rgba(255,255,255,.5); margin-top: 4px; }

.tabs { background: #fff; }
.col { padding: 12px; }
.card { background: #fff; border-radius: 16px; padding: 14px; box-shadow: 0 6px 20px rgba(160,130,80,.08); }
.card-title { font-size: 15px; font-weight: 700; color: #2d2a26; margin-bottom: 10px; }
.save-btn { padding: 10px 8px 4px; }

/* 统计 */
.stats-hero {
  border-radius: 18px; padding: 22px; text-align: center;
  background: linear-gradient(135deg, #c8a86b, #b08d4f); color: #fff; margin-bottom: 12px;
}
.sh-num { font-size: 40px; font-weight: 700; }
.sh-label { font-size: 13px; opacity: .9; margin-top: 4px; }
.stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.sg-item {
  background: #fff; border-radius: 14px; padding: 18px 8px; text-align: center; cursor: pointer;
  box-shadow: 0 4px 14px rgba(160,130,80,.07);
}
.sg-num { font-size: 24px; font-weight: 700; color: #4a443c; }
.sg-label { font-size: 12px; color: #8a8170; margin-top: 4px; }

/* 设置 */
.logout { color: #e07a5f; }

/* 改密码 */
.pwd-panel { padding: 20px 16px 24px; }
.pwd-title { font-size: 16px; font-weight: 700; color: #2d2a26; text-align: center; margin-bottom: 12px; }
.pwd-switch { display: flex; gap: 8px; margin-bottom: 12px; }
.pwd-sw-item {
  flex: 1; text-align: center; padding: 8px 0; border-radius: 10px; font-size: 13px; cursor: pointer;
  color: #8a8170; background: #f5f1e8;
}
.pwd-sw-item.on { background: linear-gradient(135deg, #c8a86b, #b08d4f); color: #fff; font-weight: 600; }
.code-btn {
  flex-shrink: 0; color: #b08d4f; font-size: 13px; font-weight: 600; padding: 4px 8px; cursor: pointer;
}

/* 头像裁剪 */
.cropper-panel { padding: 16px; }
.cropper-title { font-size: 16px; font-weight: 700; color: #2d2a26; text-align: center; margin-bottom: 12px; }
.cropper-wrapper { height: 300px; overflow: hidden; border-radius: 12px; background: #f5f1e8; }
.cropper-wrapper :deep(.vue-cropper) { width: 100%; height: 100%; }
.cropper-actions { display: flex; gap: 12px; margin-top: 16px; }
.cropper-actions .van-button { flex: 1; }
.code-btn.disabled { color: #c9c0ae; cursor: not-allowed; }
</style>
