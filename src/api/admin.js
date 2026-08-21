import request from '../utils/request.js'

/** ==================== 仪表盘 ==================== */
// 统计面板
export function getDashboardApi() {
  return request.get('/admin/dashboard')
}

/** ==================== 用户管理 ==================== */
// 查询会员详情（用户 + 健康记录 + 预约 + 积分流水）
export function getAdminMemberDetailApi(id) {
  return request.get(`/admin/users/${id}/detail`)
}
export function listAdminUsersApi(params) {
  return request.get('/admin/users', { params })
}
export function getAdminUserApi(id) {
  return request.get(`/admin/users/${id}`)
}
export function addAdminUserApi(data) {
  return request.post('/admin/users', data)
}
export function updateAdminUserApi(id, data) {
  return request.put(`/admin/users/${id}`, data)
}
export function updateUserStatusApi(id, status) {
  return request.put(`/admin/users/${id}/status`, null, { params: { status } })
}
export function deleteAdminUserApi(id) {
  return request.delete(`/admin/users/${id}`)
}
// 重置会员密码
export function resetAdminPasswordApi(id, newPassword) {
  return request.put(`/admin/users/${id}/reset-password`, { newPassword })
}
export function batchDeleteAdminUsersApi(ids) {
  return request.delete('/admin/users/batch', { data: ids })
}
// 上传文件到阿里云 OSS（返回 URL）—— silent：不弹全局遮罩
export function uploadAdminFileApi(formData) {
  return request.post('/admin/upload', formData, { silent: true, headers: { 'Content-Type': 'multipart/form-data' } })
}

/** ==================== 健康档案（管理端） ==================== */
// 查看某会员的健康记录列表
export function listAdminHealthRecordsApi(userId, params) {
  return request.get('/admin/health-record', { params: { userId, ...params } })
}
// 查看某会员的健康趋势
export function getAdminHealthTrendApi(userId) {
  return request.get('/admin/health-record/trend', { params: { userId } })
}

/** ==================== 系统配置 ==================== */
export function listAdminConfigsApi(params) {
  return request.get('/admin/configs', { params })
}
export function addAdminConfigApi(data) {
  return request.post('/admin/configs', data)
}
export function updateAdminConfigApi(id, data) {
  return request.put(`/admin/configs/${id}`, data)
}
export function deleteAdminConfigApi(id) {
  return request.delete(`/admin/configs/${id}`)
}

/** ==================== 消息管理 ==================== */
export function listAdminMessagesApi(params) {
  return request.get('/admin/messages', { params })
}
export function sendAdminMessageApi(data) {
  return request.post('/admin/messages', data)
}
export function deleteAdminMessageApi(id) {
  return request.delete(`/admin/messages/${id}`)
}

/** ==================== 活动管理 ==================== */
export function listAdminActivitiesApi(params) {
  return request.get('/admin/activities', { params })
}
export function getAdminActivityApi(id) {
  return request.get(`/admin/activities/${id}`)
}
export function addAdminActivityApi(data) {
  return request.post('/admin/activities', data)
}
export function updateAdminActivityApi(id, data) {
  return request.put(`/admin/activities/${id}`, data)
}
export function updateActivityStatusApi(id, status) {
  return request.put(`/admin/activities/${id}/status`, null, { params: { status } })
}
export function deleteAdminActivityApi(id) {
  return request.delete(`/admin/activities/${id}`)
}
export function listActivityRegistrationsApi(id) {
  return request.get(`/admin/activities/${id}/registrations`)
}

/** ==================== 评测管理 ==================== */
export function listAdminAssessmentsApi(params) {
  return request.get('/admin/assessments', { params })
}
export function getAdminAssessmentApi(id) {
  return request.get(`/admin/assessments/${id}`)
}
export function addAdminAssessmentApi(data) {
  return request.post('/admin/assessments', data)
}
export function updateAdminAssessmentApi(id, data) {
  return request.put(`/admin/assessments/${id}`, data)
}
export function publishAssessmentApi(id) {
  return request.put(`/admin/assessments/${id}/publish`)
}
export function deleteAdminAssessmentApi(id) {
  return request.delete(`/admin/assessments/${id}`)
}
export function listAssessmentResultsAdminApi(params) {
  return request.get('/admin/assessments/results', { params })
}

/** ==================== 评测题目管理（管理端） ==================== */
// 查询某问卷下的所有题目
export function listAdminQuestionsApi(questionnaireId) {
  return request.get(`/admin/assessments/${questionnaireId}/questions`)
}
// 新增题目
export function addAdminQuestionApi(questionnaireId, data) {
  return request.post(`/admin/assessments/${questionnaireId}/questions`, data)
}
// 修改题目
export function updateAdminQuestionApi(questionId, data) {
  return request.put(`/admin/assessments/questions/${questionId}`, data)
}
// 删除题目
export function deleteAdminQuestionApi(questionId) {
  return request.delete(`/admin/assessments/questions/${questionId}`)
}

/** ==================== 体检报告 ==================== */
// 管理端上传体检报告（PDF）
export function uploadReportApi(appointmentId, file) {
  const fd = new FormData()
  fd.append('appointmentId', appointmentId)
  fd.append('file', file)
  return request.post('/report/upload', fd, { silent: true, headers: { 'Content-Type': 'multipart/form-data' } })
}

/** ==================== 预约管理 ==================== */
export function listAdminAppointmentsApi(params) {
  return request.get('/admin/appointments', { params })
}
export function updateAppointmentStatusApi(id, status) {
  return request.put(`/admin/appointments/${id}/status`, null, { params: { status } })
}
export function listAdminPackagesApi() {
  return request.get('/admin/appointments/packages')
}
export function addAdminPackageApi(data) {
  return request.post('/admin/appointments/packages', data)
}
export function updateAdminPackageApi(id, data) {
  return request.put(`/admin/appointments/packages/${id}`, data)
}
export function deleteAdminPackageApi(id) {
  return request.delete(`/admin/appointments/packages/${id}`)
}
export function listPackageSlotsApi(packageId) {
  return request.get(`/admin/appointments/packages/${packageId}/slots`)
}
export function addAdminSlotApi(data) {
  return request.post('/admin/appointments/slots', data)
}
export function deleteAdminSlotApi(id) {
  return request.delete(`/admin/appointments/slots/${id}`)
}
