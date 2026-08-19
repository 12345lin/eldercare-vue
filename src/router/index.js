import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user.js'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // ========== 落地页（智能养老院官网首页）==========
    { path: '/', name: 'landing', component: () => import('../views/Landing.vue') },
    // ========== 会员端 ==========
    { path: '/login', component: () => import('../views/member/Login.vue') },
    { path: '/register', component: () => import('../views/member/Register.vue') },
    { path: '/reset', component: () => import('../views/member/ResetPassword.vue') },
    {
      path: '/home',
      component: () => import('../views/member/HomeLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: '', redirect: '/home/index' },
        { path: 'index', component: () => import('../views/member/Index.vue') },
        { path: 'health', component: () => import('../views/member/HealthRecord.vue') },
        { path: 'points', component: () => import('../views/member/Points.vue') },
        { path: 'assess', component: () => import('../views/member/Assessment.vue') },
        { path: 'chat', component: () => import('../views/member/Chat.vue') },
        { path: 'appoint', component: () => import('../views/member/Appointment.vue') },
        { path: 'activities', component: () => import('../views/member/Activities.vue') },
        { path: 'messages', component: () => import('../views/member/Message.vue') },
        { path: 'profile', component: () => import('../views/member/Profile.vue') },
      ]
    },
    // ========== 管理端（待开发）==========
    { path: '/admin/login', component: () => import('../views/admin/AdminLogin.vue') },
    {
      path: '/admin',
      component: () => import('../views/admin/AdminLayout.vue'),
      meta: { requiresAdmin: true },
      children: [
        { path: '', redirect: '/admin/dashboard' },
        { path: 'dashboard', component: () => import('../views/admin/Dashboard.vue') },
        { path: 'users', component: () => import('../views/admin/Users.vue') },
        { path: 'messages', component: () => import('../views/admin/Message.vue') },
        { path: 'configs', component: () => import('../views/admin/Config.vue') },
        { path: 'activities', component: () => import('../views/admin/Activity.vue') },
        { path: 'assessments', component: () => import('../views/admin/Assessment.vue') },
        { path: 'appointments', component: () => import('../views/admin/Appointment.vue') },
      ]
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  if (to.meta.requiresAuth && !userStore.accessToken) {
    next('/login')
  } else if (to.meta.requiresAdmin && userStore.userInfo?.role !== 'ADMIN') {
    next('/login')
  } else {
    next()
  }
})

export default router