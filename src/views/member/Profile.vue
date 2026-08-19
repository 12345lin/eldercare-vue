<script setup>
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { getProfileApi, updateProfileApi, changePasswordApi, getProfileStatsApi } from '@/api/member.js'
import { useUserStore } from '@/stores/user.js'
import { useRouter } from 'vue-router'

const userStore = useUserStore()
const router = useRouter()
const activeTab = ref('info')
const profile = ref({})
const stats = ref({})
const showPwdForm = ref(false)
const pwdForm = ref({ oldPassword: '', newPassword: '', confirmPassword: '' })

onMounted(() => {
  loadProfile()
  loadStats()
})

async function loadProfile() {
  try {
    const res = await getProfileApi()
    profile.value = res || {}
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

async function handleSave() {
  try {
    await updateProfileApi(profile.value)
    showToast('保存成功')
  } catch (e) {
    console.error(e)
  }
}

async function handleChangePwd() {
  if (pwdForm.value.newPassword !== pwdForm.value.confirmPassword) {
    showToast('两次密码不一致')
    return
  }
  try {
    await changePasswordApi(pwdForm.value)
    showToast('密码修改成功，请重新登录')
    userStore.clearToken()
    router.push('/login')
  } catch (e) {
    console.error(e)
  }
}

function handleLogout() {
  userStore.clearToken()
  router.push('/login')
}
</script>

<template>
  <div class="profile-page">
    <van-nav-bar title="个人中心" left-arrow @click-left="$router.back()" />

    <van-tabbar v-model="activeTab">
      <van-tabbar-item icon="user-o">个人信息</van-tabbar-item>
      <van-tabbar-item icon="orders-o">我的统计</van-tabbar-item>
      <van-tabbar-item icon="setting-o">设置</van-tabbar-item>
    </van-tabbar>

    <!-- 个人信息 -->
    <div v-if="activeTab === 0" class="section">
      <van-cell-group inset>
        <van-field v-model="profile.realName" label="姓名" />
        <van-field v-model="profile.phone" label="手机号" disabled />
        <van-field v-model="profile.gender" label="性别" placeholder="请输入性别" />
        <van-field v-model="profile.birthDate" label="出生日期" type="date" />
        <van-field v-model="profile.height" label="身高(cm)" type="number" />
        <van-field v-model="profile.emergencyContact" label="紧急联系人" />
      </van-cell-group>
      <van-button type="primary" block @click="handleSave" style="margin:16px">保存修改</van-button>
    </div>

    <!-- 统计面板 -->
    <div v-if="activeTab === 1" class="section">
      <van-grid :column-num="2" inset>
        <van-grid-item icon="health-record-o" :text="`健康记录 ${stats.totalHealthRecords || 0}`" />
        <van-grid-item icon="contact-o" :text="`健康评测 ${stats.totalAssessments || 0}`" />
        <van-grid-item icon="orders-o" :text="`体检预约 ${stats.totalAppointments || 0}`" />
        <van-grid-item icon="records-top" :text="`参与活动 ${stats.totalActivities || 0}`" />
      </van-grid>
    </div>

    <!-- 设置 -->
    <div v-if="activeTab === 2" class="section">
      <van-cell-group inset>
        <van-cell title="修改密码" is-link @click="showPwdForm = !showPwdForm" />
        <van-field v-if="showPwdForm" v-model="pwdForm.oldPassword" label="原密码" type="password" />
        <van-field v-if="showPwdForm" v-model="pwdForm.newPassword" label="新密码" type="password" />
        <van-field v-if="showPwdForm" v-model="pwdForm.confirmPassword" label="确认密码" type="password" />
        <van-button v-if="showPwdForm" type="primary" block @click="handleChangePwd" style="margin-top:12px">确认修改</van-button>
        <van-cell title="退出登录" @click="handleLogout" />
      </van-cell-group>
    </div>
  </div>
</template>

<style scoped>
.profile-page { min-height: 100vh; background: #f7f8fa; }
.section { padding: 12px; }
</style>