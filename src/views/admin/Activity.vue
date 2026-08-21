<script setup>
import { ref, onMounted, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  listAdminActivitiesApi, addAdminActivityApi, updateAdminActivityApi,
  updateActivityStatusApi, deleteAdminActivityApi, listActivityRegistrationsApi,
  getDashboardApi
} from '@/api/admin.js'

const list = ref([])
const total = ref(0)
const loading = ref(false)
const query = reactive({ keyword: '', status: '', pageNum: 1, pageSize: 10 })

const dialogVisible = ref(false)
const dialogMode = ref('add')
const saving = ref(false)
const emptyForm = { id: null, title: '', content: '', registrationStart: '', registrationEnd: '', activityStart: '', activityEnd: '', maxParticipants: 30 }
const form = reactive({ ...emptyForm })

const regDialogVisible = ref(false)
const regLoading = ref(false)
const regList = ref([])
const regActivityTitle = ref('')

const STATUS_MAP = {
  DRAFT: { text: '草稿', type: 'info' },
  REGISTRATING: { text: '报名中', type: 'success' },
  IN_PROGRESS: { text: '进行中', type: 'warning' },
  ENDED: { text: '已结束', type: 'danger' }
}

// 统计卡片数据（传给 AdminPageHeader）
const stats = ref({ totalActivities: 0, activeActivities: 0 })
const statCards = computed(() => {
  const counts = { DRAFT: 0, REGISTRATING: 0, IN_PROGRESS: 0, ENDED: 0 }
  list.value.forEach(r => { if (counts[r.status] != null) counts[r.status]++ })
  return [
    { label: '总活动数', value: stats.value.totalActivities ?? 0 },
    { label: '进行中', value: stats.value.activeActivities ?? 0, tone: 'good' },
    { label: '报名中', value: counts.REGISTRATING },
    { label: '已结束', value: counts.ENDED, tone: 'warn' }
  ]
})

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
    const res = await listAdminActivitiesApi(query)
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
  dialogVisible.value = true
}

function openEdit(row) {
  dialogMode.value = 'edit'
  Object.assign(form, {
    id: row.id, title: row.title, content: row.content,
    registrationStart: row.registrationStart, registrationEnd: row.registrationEnd,
    activityStart: row.activityStart, activityEnd: row.activityEnd,
    maxParticipants: row.maxParticipants
  })
  dialogVisible.value = true
}

async function handleSave() {
  if (!form.title) { ElMessage.warning('请填写活动标题'); return }
  saving.value = true
  try {
    if (dialogMode.value === 'add') {
      await addAdminActivityApi(form)
      ElMessage.success('新增成功')
    } else {
      await updateAdminActivityApi(form.id, form)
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

const STATUS_ACTIONS = [
  { from: 'DRAFT', to: 'REGISTRATING', label: '开始报名', type: 'success' },
  { from: 'REGISTRATING', to: 'IN_PROGRESS', label: '开始活动', type: 'warning' },
  { from: 'IN_PROGRESS', to: 'ENDED', label: '结束活动', type: 'danger' }
]

async function handleStatus(row) {
  const action = STATUS_ACTIONS.find(a => a.from === row.status)
  if (!action) return
  try {
    await ElMessageBox.confirm(`确定要「${action.label}」吗？`, '状态流转', {
      type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消'
    })
  } catch (e) { return }
  try {
    await updateActivityStatusApi(row.id, action.to)
    ElMessage.success('操作成功')
    load()
  } catch (e) {
    ElMessage.error(e?.message || '操作失败')
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定要删除活动「${row.title}」吗？`, '删除确认', {
      type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消'
    })
  } catch (e) { return }
  try {
    await deleteAdminActivityApi(row.id)
    ElMessage.success('已删除')
    load()
  } catch (e) {
    ElMessage.error(e?.message || '删除失败')
  }
}

async function openRegistrations(row) {
  regDialogVisible.value = true
  regLoading.value = true
  regActivityTitle.value = row.title
  regList.value = []
  try {
    const res = await listActivityRegistrationsApi(row.id)
    regList.value = res || []
  } catch (e) {
    console.error(e)
    ElMessage.error('名单加载失败')
  } finally {
    regLoading.value = false
  }
}

function fmtTime(t) {
  return t ? t.slice(0, 16).replace('T', ' ') : ''
}
</script>

<template>
  <div class="page-wrap">
    <div class="toolbar">
      <el-input v-model="query.keyword" placeholder="搜索活动标题" clearable style="width:220px" @keyup.enter="search" @clear="search" />
      <el-select v-model="query.status" placeholder="状态筛选" clearable style="width:140px" @change="search">
        <el-option v-for="(v, k) in STATUS_MAP" :key="k" :label="v.text" :value="k" />
      </el-select>
      <el-button type="primary" @click="search">查询</el-button>
      <div class="spacer"></div>
      <el-button type="primary" @click="openAdd">+ 新增活动</el-button>
    </div>

    <el-card shadow="never" class="table-card">
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="标题" min-width="120" show-overflow-tooltip />
        <el-table-column label="报名人数" width="80">
          <template #default="{ row }">{{ row.currentParticipants || 0 }}/{{ row.maxParticipants }}</template>
        </el-table-column>
        <el-table-column prop="activityStart" label="活动开始" width="160">
          <template #default="{ row }">{{ fmtTime(row.activityStart) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="(STATUS_MAP[row.status] || {}).type">{{ (STATUS_MAP[row.status] || {}).text || row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <el-button size="small" text type="primary" @click="openRegistrations(row)">报名名单</el-button>
            <el-button size="small" text type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button size="small" text :type="(STATUS_ACTIONS.find(a => a.from === row.status) || {}).type || 'info'"
              :disabled="!STATUS_ACTIONS.find(a => a.from === row.status)" @click="handleStatus(row)">
              {{ (STATUS_ACTIONS.find(a => a.from === row.status) || {}).label || '—' }}
            </el-button>
            <el-button size="small" text type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
        :total="total" :page-sizes="[10, 20, 50]"
        v-model:current-page="query.pageNum" v-model:page-size="query.pageSize"
        @size-change="load" @current-change="load" />
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogMode === 'add' ? '新增活动' : '编辑活动'" width="560px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="活动标题" required>
          <el-input v-model="form.title" placeholder="活动标题" />
        </el-form-item>
        <el-form-item label="报名开始">
          <el-date-picker v-model="form.registrationStart" type="datetime" placeholder="报名开始" style="width:100%" />
        </el-form-item>
        <el-form-item label="报名截止">
          <el-date-picker v-model="form.registrationEnd" type="datetime" placeholder="报名截止" style="width:100%" />
        </el-form-item>
        <el-form-item label="活动开始">
          <el-date-picker v-model="form.activityStart" type="datetime" placeholder="活动开始" style="width:100%" />
        </el-form-item>
        <el-form-item label="活动结束">
          <el-date-picker v-model="form.activityEnd" type="datetime" placeholder="活动结束" style="width:100%" />
        </el-form-item>
        <el-form-item label="人数上限">
          <el-input-number v-model="form.maxParticipants" :min="1" :max="1000" />
        </el-form-item>
        <el-form-item label="活动内容">
          <el-input v-model="form.content" type="textarea" :rows="4" placeholder="活动详情" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <!-- 报名名单 -->
    <el-dialog v-model="regDialogVisible" :title="`报名名单 - ${regActivityTitle}`" width="560px">
      <el-table :data="regList" v-loading="regLoading" stripe>
        <el-table-column prop="realName" label="姓名" width="120">
          <template #default="{ row }">{{ row.realName || '-' }}</template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" width="140" />
        <el-table-column label="签到状态">
          <template #default="{ row }">
            <el-tag size="small" :type="row.checkInStatus === 'CHECKED_IN' ? 'success' : 'info'">
              {{ row.checkInStatus === 'CHECKED_IN' ? '已签到' : '未签到' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="报名时间" width="160">
          <template #default="{ row }">{{ fmtTime(row.createTime) }}</template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="regDialogVisible = false">关闭</el-button>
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
</style>
