import request from '../utils/request.js'

/** ==================== 认证模块 ==================== */
// 登录
export function loginApi(data) {
  return request.post('/auth/login', data)
}
// 注册
export function registerApi(data) {
  return request.post('/auth/register', data)
}
// 发送验证码
export function sendCodeApi(data) {
  return request.post('/auth/send-code', data)
}
// 刷新 token
export function refreshApi(data) {
  return request.post('/auth/refresh', data)
}
// 登出
export function logoutApi() {
  return request.post('/auth/logout')
}
// 重置密码
export function resetPasswordApi(data) {
  return request.post('/auth/reset-password', data)
}

/** ==================== 健康记录 ==================== */
// 添加健康记录
export function addHealthRecordApi(data) {
  return request.post('/health-records', data)
}
// 查询我的健康记录（分页）
export function listHealthRecordsApi(params) {
  return request.get('/health-records', { params })
}
// 健康记录详情
export function getHealthRecordApi(id) {
  return request.get(`/health-records/${id}`)
}
// 删除健康记录
export function deleteHealthRecordApi(id) {
  return request.delete(`/health-records/${id}`)
}
// 健康趋势（最近6个月）
export function getHealthTrendApi() {
  return request.get('/health-records/trend')
}

/** ==================== 积分 ==================== */
// 查询当前积分
export function getPointsApi() {
  return request.get('/member/points')
}
// 积分流水（分页）
export function listPointRecordsApi(params) {
  return request.get('/member/points/records', { params })
}

/** ==================== 健康评测 ==================== */
// 获取已发布问卷列表
export function listAssessmentsApi() {
  return request.get('/assessments')
}
// 获取问卷详情（含题目）
export function getAssessmentApi(id) {
  return request.get(`/assessments/${id}`)
}
// 提交答卷
export function submitAssessmentApi(data) {
  return request.post('/assessments/submit', data)
}
// 我的评测历史
export function listAssessmentResultsApi(params) {
  return request.get('/assessments/my', { params })
}

/** ==================== AI 对话 ==================== */
// 创建对话会话
export function createChatSessionApi(params) {
  return request.post('/chats', null, { params })
}
// 获取会话列表
export function listChatSessionsApi() {
  return request.get('/chats')
}
// 删除会话
export function deleteChatSessionApi(id) {
  return request.delete(`/chats/${id}`)
}
// 获取会话消息历史
export function getChatMessagesApi(sessionId) {
  return request.get(`/chats/${sessionId}/messages`)
}
// 发送消息（AI回复）—— silent：不弹全局加载遮罩，用聊天界面的打字动效代替
export function sendChatMessageApi(sessionId, data) {
  return request.post(`/chats/${sessionId}/send`, data, { silent: true })
}

// 流式发送消息（SSE，打字机效果）—— 用原生 fetch 消费 text/event-stream
export function sendChatMessageStreamApi(sessionId, message, { onChunk, onDone, onError }) {
  const token = localStorage.getItem('accessToken') || ''
  fetch(`/api/chats/${sessionId}/stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    },
    body: JSON.stringify({ message })
  })
    .then(resp => resp.body.getReader())
    .then(reader => {
      const decoder = new TextDecoder()
      let buffer = ''
      function pump() {
        return reader.read().then(({ done, value }) => {
          if (done) return
          buffer += decoder.decode(value, { stream: true })
          // 解析 SSE 事件（data: 行，以 \n\n 分隔）
          let idx
          while ((idx = buffer.indexOf('\n\n')) >= 0) {
            const chunk = buffer.slice(0, idx)
            buffer = buffer.slice(idx + 2)
            const lines = chunk.split('\n')
            for (const line of lines) {
              if (line.startsWith('data:')) {
                const data = line.slice(5).trim()
                if (data && typeof onChunk === 'function') onChunk(data)
              }
            }
          }
          return pump()
        })
      }
      return pump().then(() => {
        if (typeof onDone === 'function') onDone()
      })
    })
    .catch(err => {
      console.error('SSE请求失败', err)
      if (typeof onError === 'function') onError(err)
    })
}

/** ==================== 体检预约 ==================== */
// 套餐列表
export function listPackagesApi() {
  return request.get('/appointments/packages')
}
// 套餐详情
export function getPackageApi(id) {
  return request.get(`/appointments/packages/${id}`)
}
// 查询某套餐某日时段
export function listSlotsApi(params) {
  return request.get('/appointments/slots', { params })
}
// 预约体检
export function bookAppointmentApi(data) {
  return request.post('/appointments/book', data)
}
// 我的预约列表
export function listMyAppointmentsApi(params) {
  return request.get('/appointments/my', { params })
}
// 取消预约
export function cancelAppointmentApi(id) {
  return request.post(`/appointments/${id}/cancel`)
}
// 下载体检报告（axios 原生，返回 blob）
export function downloadReportApi(appointmentId) {
  return request.get(`/report/download`, { params: { appointmentId }, responseType: 'blob', silent: true })
}

/** ==================== 社区活动 ==================== */
// 活动列表
export function listActivitiesApi(params) {
  return request.get('/activities', { params })
}
// 活动详情
export function getActivityApi(id) {
  return request.get(`/activities/${id}`)
}
// 报名活动
export function registerActivityApi(id) {
  return request.post(`/activities/${id}/register`)
}
// 取消报名
export function cancelRegisterActivityApi(id) {
  return request.delete(`/activities/${id}/register`)
}
// 我的活动列表
export function listMyActivitiesApi(params) {
  return request.get('/activities/my', { params })
}
// 签到
export function checkInActivityApi(id) {
  return request.post(`/activities/${id}/check-in`)
}

/** ==================== 站内消息 ==================== */
// 消息列表（分页）
export function listMessagesApi(params) {
  return request.get('/messages', { params })
}
// 未读消息数
export function getUnreadCountApi() {
  return request.get('/messages/unread-count')
}
// 消息详情
export function getMessageApi(id) {
  return request.get(`/messages/${id}`)
}
// 标记已读
export function markReadApi(id) {
  return request.put(`/messages/${id}/read`)
}
// 全部已读
export function markAllReadApi() {
  return request.put('/messages/read-all')
}
// 删除消息
export function deleteMessageApi(id) {
  return request.delete(`/messages/${id}`)
}

/** ==================== 个人中心 ==================== */
// 获取个人信息
export function getProfileApi() {
  return request.get('/profile')
}
// 修改个人信息
export function updateProfileApi(data) {
  return request.put('/profile', data)
}
// 上传文件到阿里云 OSS（返回 URL）—— silent：不弹全局遮罩
export function uploadFileApi(formData) {
  return request.post('/admin/upload', formData, { silent: true, headers: { 'Content-Type': 'multipart/form-data' } })
}
// 修改密码
export function changePasswordApi(data) {
  return request.put('/profile/password', data)
}
// 个人中心统计面板
export function getProfileStatsApi() {
  return request.get('/profile/stats')
}