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
        { path: 'dashboard', component: () => import('../views/admin/Dashboard.vue'), meta: { title: '数据看板' } },
        { path: 'users', component: () => import('../views/admin/Users.vue'), meta: { title: '用户管理' } },
        { path: 'health-records', component: () => import('../views/admin/HealthRecord.vue'), meta: { title: '健康档案' } },
        { path: 'messages', component: () => import('../views/admin/Message.vue'), meta: { title: '消息管理' } },
        { path: 'configs', component: () => import('../views/admin/Config.vue'), meta: { title: '系统配置' } },
        { path: 'activities', component: () => import('../views/admin/Activity.vue'), meta: { title: '活动管理' } },
        { path: 'assessments', component: () => import('../views/admin/Assessment.vue'), meta: { title: '评测管理' } },
        { path: 'assessments/questions/:id', component: () => import('../views/admin/QuestionManager.vue'), meta: { title: '题目管理' } },
        { path: 'appointments', component: () => import('../views/admin/Appointment.vue'), meta: { title: '预约管理' } },
      ]
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  if (to.meta.requiresAuth && !userStore.accessToken) {
    next('/login')
  } else if (to.meta.requiresAdmin) {
    if (!userStore.accessToken) {
      next('/admin/login')
    } else if (userStore.userInfo?.role !== 'ADMIN') {
      next('/login')
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router