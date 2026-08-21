<script setup>
import { ref, onMounted, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import {
  listAdminUsersApi, addAdminUserApi, updateAdminUserApi, updateUserStatusApi, deleteAdminUserApi, batchDeleteAdminUsersApi,
  uploadAdminFileApi, getDashboardApi, resetAdminPasswordApi
} from '@/api/admin.js'

const router = useRouter()

const list = ref([])
const total = ref(0)
const loading = ref(false)
const query = reactive({ keyword: '', pageNum: 1, pageSize: 10 })

const dialogVisible = ref(false)
const dialogMode = ref('add') // add / edit
const saving = ref(false)
const emptyForm = { id: null, phone: '', realName: '', gender: '', role: 'MEMBER', status: 'ENABLED', memberLevel: 'NORMAL', points: 0, avatar: '' }
const form = reactive({ ...emptyForm })
const rules = {
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }]
}
const formRef = ref(null)

const selectedRows = ref([])
const tableRef = ref(null)

// 统计卡片数据（传给 AdminPageHeader）
const stats = ref({ totalUsers: 0, todayNewUsers: 0, enabledUsers: 0, disabledUsers: 0 })
const statCards = computed(() => [
  { label: '总用户数', value: stats.value.totalUsers ?? 0 },
  { label: '今日新增', value: stats.value.todayNewUsers ?? 0, tone: 'good' },
  { label: '启用中', value: stats.value.enabledUsers ?? 0, tone: 'good' },
  { label: '已禁用', value: stats.value.disabledUsers ?? 0, tone: 'warn' }
])

async function loadDashboard() {
  try {
    const d = await getDashboardApi()
    if (d) stats.value = d
  } catch (e) {
    console.error(e)
  }
}

async function load() {
  loading.value = true
  try {
    const res = await listAdminUsersApi(query)
    list.value = res.list || []
    total.value = res.total || 0
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

function search() {
  query.pageNum = 1
  load()
}

onMounted(() => { load(); loadDashboard() })

function openAdd() {
  dialogMode.value = 'add'
  Object.assign(form, emptyForm)
  resetAvatarState()
  dialogVisible.value = true
}

function openEdit(row) {
  dialogMode.value = 'edit'
  Object.assign(form, {
    id: row.id, phone: row.phone, realName: row.realName,
    gender: row.gender, role: row.role, status: row.status,
    memberLevel: row.memberLevel || 'NORMAL', points: row.points || 0, avatar: row.avatar || ''
  })
  resetAvatarState()
  dialogVisible.value = true
}

async function handleSave() {
  await formRef.value.validate()
  saving.value = true
  try {
    if (dialogMode.value === 'add') {
      await addAdminUserApi(form)
      ElMessage.success('新增成功')
    } else {
      await updateAdminUserApi(form.id, form)
      ElMessage.success('保存成功')
    }
    dialogVisible.value = false
    load()
  } catch (e) {
    console.error(e)
    ElMessage.error(e?.message || '操作失败')
  } finally {
    saving.value = false
  }
}

async function toggleStatus(row) {
  const next = row.status === 'ENABLED' ? 'DISABLED' : 'ENABLED'
  try {
    await ElMessageBox.confirm(`确定要${next === 'ENABLED' ? '启用' : '禁用'}用户「${row.realName || row.phone}」吗？`, '提示', {
      type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消'
    })
  } catch (e) { return }
  try {
    await updateUserStatusApi(row.id, next)
    ElMessage.success('操作成功')
    load()
  } catch (e) {
    ElMessage.error(e?.message || '操作失败')
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定要删除用户「${row.realName || row.phone}」吗？`, '删除确认', {
      type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消'
    })
  } catch (e) { return }
  try {
    await deleteAdminUserApi(row.id)
    ElMessage.success('已删除')
    load()
  } catch (e) {
    ElMessage.error(e?.message || '删除失败')
  }
}

async function handleBatchDelete() {
  if (!selectedRows.value.length) { ElMessage.warning('请先选择用户'); return }
  try {
    await ElMessageBox.confirm(`确定要批量删除选中的 ${selectedRows.value.length} 个用户吗？`, '批量删除', {
      type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消'
    })
  } catch (e) { return }
  try {
    await batchDeleteAdminUsersApi(selectedRows.value.map(r => r.id))
    ElMessage.success('批量删除成功')
    load()
  } catch (e) {
    ElMessage.error(e?.message || '删除失败')
  }
}

function handleSelectionChange(rows) {
  selectedRows.value = rows
}

function handleRowClick(row, column, event) {
  // 点击操作列（编辑/删除/启禁用等按钮）、勾选框本身、头像时，不触发整行勾选
  if (event?.target?.closest('.el-button, .el-checkbox, .el-avatar')) return
  tableRef.value?.toggleRowSelection(row)
}

function fmtTime(t) {
  return t ? t.slice(0, 16).replace('T', ' ') : ''
}

// 跳转到独立健康档案页面，自动选中该会员
function goHealth(row) {
  router.push({ path: '/admin/health-records', query: { userId: row.id } })
}

// ---- 重置密码 ----
const resetDialog = ref(false)
const resetTarget = ref(null)
const resetForm = reactive({ newPassword: '', confirmPassword: '' })
const resetSaving = ref(false)

function openReset(row) {
  resetTarget.value = row
  resetForm.newPassword = ''
  resetForm.confirmPassword = ''
  resetDialog.value = true
}

async function handleReset() {
  if (!resetForm.newPassword || resetForm.newPassword.length < 6) {
    ElMessage.warning('请输入至少 6 位的新密码')
    return
  }
  if (resetForm.newPassword !== resetForm.confirmPassword) {
    ElMessage.warning('两次输入的密码不一致')
    return
  }
  resetSaving.value = true
  try {
    await resetAdminPasswordApi(resetTarget.value.id, resetForm.newPassword)
    ElMessage.success('密码已重置')
    resetDialog.value = false
  } catch (e) {
    console.error(e)
    ElMessage.error(e?.message || '重置失败')
  } finally {
    resetSaving.value = false
  }
}

// ---- 头像上传（选图 → 直接上传） ----
const avatarInput = ref(null)
const uploading = ref(false)

// 打开新增/编辑弹窗时重置上传状态
function resetAvatarState() {
  uploading.value = false
}

function pickAvatar() {
  avatarInput.value?.click()
}

async function onAvatarChange(e) {
  const file = e.target.files?.[0]
  e.target.value = '' // 允许重复选同一张
  if (!file) return
  if (!file.type.startsWith('image/')) {
    ElMessage.warning('请选择图片文件')
    return
  }
  uploading.value = true
  try {
    const fd = new FormData()
    fd.append('file', file)
    const url = await uploadAdminFileApi(fd)
    form.avatar = url
    ElMessage.success('头像已上传')
  } catch (err) {
    console.error(err)
    ElMessage.error('上传失败，请重试')
  } finally {
    uploading.value = false
  }
}
</script>

<template>
  <div class="page-wrap">

    <!-- 顶部工具条 -->
    <div class="toolbar">
      <el-input v-model="query.keyword" placeholder="搜索手机号 / 姓名" clearable style="width:260px"
        @keyup.enter="search" @clear="search" />
      <el-button type="primary" @click="search">搜索</el-button>
      <div class="spacer"></div>
      <el-button plain type="danger" :disabled="!selectedRows.length" @click="handleBatchDelete">批量删除</el-button>
      <el-button type="primary" @click="openAdd">+ 新增用户</el-button>
    </div>

    <!-- 表格 -->
    <el-card shadow="never" class="table-card">
      <el-table ref="tableRef" :data="list" v-loading="loading" stripe @selection-change="handleSelectionChange" @row-click="handleRowClick" row-key="id">
        <el-table-column type="selection" width="60" :selectable="(row) => true" align="center" />
        <el-table-column prop="id" label="ID" width="60" align="center" />
        <el-table-column label="头像" width="70" align="center">
          <template #default="{ row }">
            <el-avatar :size="36" :src="row.avatar || ''">
              <span style="font-size:16px">👤</span>
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column label="手机号" width="175" align="center">
          <template #default="{ row }">{{ row.phone }}</template>
        </el-table-column>
        <el-table-column prop="realName" label="姓名" width="135" align="center">
          <template #default="{ row }">{{ row.realName || '-' }}</template>
        </el-table-column>
        <el-table-column prop="gender" label="性别" width="95" align="center">
          <template #default="{ row }">{{ row.gender || '-' }}</template>
        </el-table-column>
        <el-table-column prop="memberLevel" label="会员等级" width="135" align="center">
          <template #default="{ row }">
            <el-tag size="small" effect="light">{{ row.memberLevel || 'NORMAL' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="points" label="积分" width="125" align="center" />
        <el-table-column prop="role" label="角色" width="135" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="row.role === 'ADMIN' ? 'warning' : 'info'">{{ row.role }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="115" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === 'ENABLED' ? 'success' : 'danger'">
              {{ row.status === 'ENABLED' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="注册时间" width="205" align="center">
          <template #default="{ row }">{{ fmtTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" min-width="360" align="center">
          <template #default="{ row }">
            <el-button size="small" text type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button size="small" text type="info" @click="goHealth(row)">健康档案</el-button>
            <el-button size="small" text type="warning" @click="openReset(row)">重置密码</el-button>
            <el-button size="small" text :type="row.status === 'ENABLED' ? 'warning' : 'success'" @click="toggleStatus(row)">
              {{ row.status === 'ENABLED' ? '禁用' : '启用' }}
            </el-button>
            <el-button size="small" text type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        class="pager"
        background
        layout="total, sizes, prev, pager, next"
        :total="total"
        :page-sizes="[10, 20, 50]"
        v-model:current-page="query.pageNum"
        v-model:page-size="query.pageSize"
        @size-change="load"
        @current-change="load" />
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogMode === 'add' ? '新增用户' : '编辑用户'" width="460px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" maxlength="11" placeholder="11位手机号" :disabled="dialogMode === 'edit'" />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="form.realName" placeholder="真实姓名" />
        </el-form-item>
        <el-form-item label="性别">
          <el-radio-group v-model="form.gender">
            <el-radio value="男">男</el-radio>
            <el-radio value="女">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="会员等级">
          <el-select v-model="form.memberLevel" placeholder="请选择" style="width: 100%">
            <el-option label="普通" value="NORMAL" />
            <el-option label="白银" value="SILVER" />
            <el-option label="黄金" value="GOLD" />
            <el-option label="铂金" value="PLATINUM" />
            <el-option label="钻石" value="DIAMOND" />
          </el-select>
        </el-form-item>
        <el-form-item label="积分">
          <el-input-number v-model="form.points" :min="0" :max="999999" style="width: 100%" />
        </el-form-item>
        <el-form-item label="头像">
          <div class="avatar-upload" @click="pickAvatar">
            <el-avatar :size="64" :src="form.avatar">
              <span style="font-size: 26px">👤</span>
            </el-avatar>
            <div class="avatar-upload-tip">{{ form.avatar ? '点击更换' : '点击上传头像' }}</div>
            <div v-if="uploading" class="avatar-uploading">上传中...</div>
          </div>
          <input ref="avatarInput" type="file" accept="image/*" hidden @change="onAvatarChange" />
        </el-form-item>
        <el-form-item label="角色">
          <el-radio-group v-model="form.role">
            <el-radio value="MEMBER">会员</el-radio>
            <el-radio value="ADMIN">管理员</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio value="ENABLED">启用</el-radio>
            <el-radio value="DISABLED">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <!-- 重置密码弹窗 -->
    <el-dialog v-model="resetDialog" :title="`重置密码 - ${resetTarget?.realName || resetTarget?.phone || ''}`" width="420px">
      <el-form :model="resetForm" label-width="80px">
        <el-form-item label="新密码">
          <el-input v-model="resetForm.newPassword" type="password" show-password placeholder="至少 6 位" />
        </el-form-item>
        <el-form-item label="确认密码">
          <el-input v-model="resetForm.confirmPassword" type="password" show-password placeholder="再输入一次" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="resetDialog = false">取消</el-button>
        <el-button type="primary" :loading="resetSaving" @click="handleReset">重置</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.page-wrap { padding: 32px; background: #faf8f5; min-height: 100vh; }
.toolbar { display: flex; gap: 12px; align-items: center; margin-bottom: 24px; }
.spacer { flex: 1; }
.table-card { border-radius: 2px; box-shadow: none; border: 1px solid #f0ebe0; }
.pager { margin-top: 24px; justify-content: flex-start; }
.avatar-upload { display: flex; align-items: center; gap: 12px; cursor: pointer; }
.avatar-upload-tip { font-size: 13px; color: #7a7466; }
.avatar-uploading { font-size: 13px; color: #b08d4f; }
.dt-title { margin: 16px 0 8px; font-weight: 600; color: #5a5245; }

/* 健康档案 */
.health-trend { background: #f9f6ef; border-radius: 10px; padding: 12px 16px; margin-bottom: 14px; }
.ht-title { font-size: 13px; font-weight: 600; color: #4a443c; margin-bottom: 10px; }
.ht-row { display: flex; align-items: center; margin-bottom: 6px; font-size: 13px; }
.ht-label { color: #8a8170; width: 44px; flex-shrink: 0; }
.ht-values { color: #2d2a26; }
.ht-val { display: inline-block; min-width: 26px; }
.ht-sep { color: #c9c0ae; margin-right: 2px; }
.ht-avg { margin-left: auto; color: #b08d4f; font-weight: 500; }

</style>
