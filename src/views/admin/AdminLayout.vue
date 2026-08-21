<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user.js'
import { ElMessageBox, ElMessage } from 'element-plus'
import { getProfileApi } from '@/api/member.js'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const collapsed = ref(false)

// 挂载时拉取管理员头像/资料
onMounted(async () => {
  try {
    const p = await getProfileApi()
    if (p) {
      userStore.userInfo = { ...(userStore.userInfo || {}), avatar: p.avatar, realName: p.realName }
    }
  } catch (e) {
    console.error('获取管理员资料失败', e)
  }
})

const menus = [
  { path: '/admin/dashboard', title: '数据看板', icon: 'DataBoard' },
  { path: '/admin/users', title: '用户管理', icon: 'User' },
  { path: '/admin/health-records', title: '健康档案', icon: 'DataAnalysis' },
  { path: '/admin/messages', title: '消息管理', icon: 'ChatDotSquare' },
  { path: '/admin/activities', title: '活动管理', icon: 'Trophy' },
  { path: '/admin/assessments', title: '评测管理', icon: 'Document' },
  { path: '/admin/appointments', title: '预约管理', icon: 'Calendar' },
  { path: '/admin/configs', title: '系统配置', icon: 'Setting' },
]

const activeMenu = computed(() => route.path)

function go(path) {
  router.push(path)
}

async function handleLogout() {
  try {
    await ElMessageBox.confirm('确定要退出管理端吗？', '退出登录', {
      confirmButtonText: '退出',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch (e) {
    return
  }
  userStore.clearToken()
  ElMessage.success('已退出')
  router.push('/admin/login')
}

async function backToHome() {
  try {
    await ElMessageBox.confirm('确定要返回前台首页吗？', '返回前台', {
      confirmButtonText: '返回',
      cancelButtonText: '再等等',
      type: 'warning'
    })
  } catch (e) {
    return // 用户取消，留在管理端
  }
  router.push('/')
}
</script>

<template>
  <el-container class="admin-layout">
    <!-- 侧边栏 -->
    <el-aside :width="collapsed ? '64px' : '220px'" class="sidebar">
      <div class="logo" @click="go('/admin/dashboard')">
        <span v-if="!collapsed" class="logo-text">颐锦康养 <em>· 管理端</em></span>
        <span v-else class="logo-mini">颐</span>
      </div>
      <el-menu :default-active="activeMenu" :collapse="collapsed" class="menu" :collapse-transition="false"
        background-color="#2d2a26" text-color="#c9bfa9" active-text-color="#2d2a26">
        <el-menu-item v-for="m in menus" :key="m.path" :index="m.path" class="menu-item" @click="go(m.path)">
          <el-icon class="menu-ico"><component :is="m.icon" /></el-icon>
          <template #title>{{ m.title }}</template>
        </el-menu-item>
      </el-menu>
      <div v-if="!collapsed" class="sidebar-foot">v1.0 · 颐锦康养</div>
    </el-aside>

    <el-container>
      <!-- 顶栏 -->
      <el-header class="header">
        <div class="header-left">
          <el-icon class="collapse-btn" @click="collapsed = !collapsed">
            <Expand v-if="collapsed" /><Fold v-else />
          </el-icon>
          <span class="page-title">{{ route.meta.title || '管理端' }}</span>
        </div>
        <div class="header-right">
          <el-button text @click="backToHome">
            <el-icon><HomeFilled /></el-icon>&nbsp;返回前台
          </el-button>
          <el-dropdown @command="handleLogout">
            <span class="admin-user">
              <el-avatar :size="28" :src="userStore.userInfo?.avatar || ''" style="background:#c8a86b">👤</el-avatar>
              <span class="admin-name">{{ userStore.userInfo?.realName || userStore.userInfo?.phone || '管理员' }}</span>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 内容区 -->
      <el-main class="content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.admin-layout { height: 100vh; background: #f7f4ee; }

.sidebar { background: #2d2a26; transition: width .2s; display: flex; flex-direction: column; box-shadow: 2px 0 12px rgba(0,0,0,.08); }

/* logo — 暗金卡片 */
.logo {
  margin: 14px; height: 50px; border-radius: 10px; display: flex; align-items: center; justify-content: center;
  padding: 0 14px; cursor: pointer; color: #f0e6cf; font-weight: 700;
  background: linear-gradient(135deg, #3a372f, #4a4438); border: 1px solid rgba(200,168,107,.25);
  box-shadow: 0 4px 12px rgba(0,0,0,.2);
}
.logo-text { font-size: 15px; white-space: nowrap; letter-spacing: .5px; color: #e8d9b5; }
.logo-text em { font-style: normal; font-weight: 400; font-size: 12px; opacity: .8; }
.logo-mini { font-size: 20px; color: #e8d9b5; }

/* 菜单 */
.menu { border-right: none; flex: 1; margin: 0 8px; }
.menu .menu-item { height: 46px; margin: 4px 0; border-radius: 10px; position: relative; }
.menu-ico { font-size: 18px; }
.menu :deep(.el-menu-item) { color: #c9bfa9; }
.menu :deep(.el-menu-item:hover) { background: rgba(255,255,255,.05) !important; color: #e8d9b5; }
.menu :deep(.el-menu-item.is-active) {
  background: rgba(200,168,107,.16) !important; color: #e8d9b5 !important; font-weight: 600;
}
.menu :deep(.el-menu-item.is-active) .menu-ico { color: #c8a86b; }
.menu :deep(.el-menu-item.is-active)::before {
  content: ''; position: absolute; left: 0; top: 50%; transform: translateY(-50%);
  width: 3px; height: 20px; border-radius: 3px; background: #c8a86b;
}

/* 折叠时图标间距调整 */
.sidebar .el-menu--collapse { margin: 0 8px; }
.sidebar .el-menu--collapse .menu-item { width: 46px; margin: 4px auto; }

/* 底部版本号 */
.sidebar-foot { padding: 14px; text-align: center; font-size: 12px; color: #6f6a5c; border-top: 1px solid rgba(255,255,255,.06); }

.header {
  background: #fff; display: flex; align-items: center; justify-content: space-between;
  border-bottom: 1px solid #f0ebe0; height: 60px; padding: 0 20px;
}
.header-left { display: flex; align-items: center; gap: 12px; }
.collapse-btn { font-size: 20px; cursor: pointer; color: #4a443c; }
.page-title { font-size: 16px; font-weight: 600; color: #2d2a26; }
.header-right { display: flex; align-items: center; gap: 8px; }
.admin-user { display: flex; align-items: center; gap: 8px; cursor: pointer; }
.admin-name { color: #4a443c; font-size: 14px; }

.content { padding: 0; overflow-y: auto; }
</style>
