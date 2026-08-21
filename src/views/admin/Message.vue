<script setup>
import { ref, onMounted, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listAdminMessagesApi, sendAdminMessageApi, deleteAdminMessageApi, getDashboardApi } from '@/api/admin.js'

const list = ref([])
const total = ref(0)
const loading = ref(false)
const query = reactive({ userId: '', pageNum: 1, pageSize: 10 })

const dialogVisible = ref(false)
const saving = ref(false)
const form = reactive({ userId: '', title: '', content: '', type: 'SYSTEM' })
const TYPE_MAP = { SYSTEM: '系统', ACTIVITY: '活动', APPOINTMENT: '预约' }

// 统计卡片数据（传给 AdminPageHeader）
const stats = ref({ unreadMessages: 0 })
const statCards = computed(() => {
  const sys = list.value.filter(r => r.type === 'SYSTEM').length
  return [
    { label: '消息总数', value: total.value },
    { label: '未读消息', value: stats.value.unreadMessages ?? 0, tone: 'warn' },
    { label: '系统消息', value: sys },
    { label: '已发送', value: list.value.length, tone: 'good' }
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
    const res = await listAdminMessagesApi(query)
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

function openSend() {
  form.userId = ''; form.title = ''; form.content = ''; form.type = 'SYSTEM'
  dialogVisible.value = true
}

async function handleSend() {
  if (!form.userId || !form.title || !form.content) {
    ElMessage.warning('请填写接收用户、标题和内容')
    return
  }
  saving.value = true
  try {
    await sendAdminMessageApi(form)
    ElMessage.success('发送成功')
    dialogVisible.value = false
    load()
  } catch (e) {
    console.error(e)
    ElMessage.error(e?.message || '发送失败')
  } finally {
    saving.value = false
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm('确定要删除这条消息吗？', '删除确认', {
      type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消'
    })
  } catch (e) { return }
  try {
    await deleteAdminMessageApi(row.id)
    ElMessage.success('已删除')
    load()
  } catch (e) {
    ElMessage.error(e?.message || '删除失败')
  }
}

function fmtTime(t) {
  return t ? t.slice(0, 16).replace('T', ' ') : ''
}
</script>

<template>
  <div class="page-wrap">
    <div class="toolbar">
      <el-input v-model="query.userId" placeholder="按用户ID筛选" clearable style="width:200px" @keyup.enter="search" @clear="search" />
      <el-button type="primary" @click="search">筛选</el-button>
      <div class="spacer"></div>
      <el-button type="primary" @click="openSend">+ 发送消息</el-button>
    </div>

    <el-card shadow="never" class="table-card">
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" align="center" />
        <el-table-column prop="phone" label="接收用户" width="165" align="center" />
        <el-table-column prop="title" label="标题" min-width="160" align="center" />
        <el-table-column label="类型" width="125" align="center">
          <template #default="{ row }">
            <el-tag size="small">{{ TYPE_MAP[row.type] || row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="115" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="row.isRead ? 'info' : 'danger'">{{ row.isRead ? '已读' : '未读' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="发送时间" width="185" align="center">
          <template #default="{ row }">{{ fmtTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="125" fixed="right" align="center">
          <template #default="{ row }">
            <el-button size="small" text type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
        :total="total" :page-sizes="[10, 20, 50]"
        v-model:current-page="query.pageNum" v-model:page-size="query.pageSize"
        @size-change="load" @current-change="load" />
    </el-card>

    <!-- 发送消息弹窗 -->
    <el-dialog v-model="dialogVisible" title="发送消息" width="500px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="接收用户ID" required>
          <el-input v-model="form.userId" placeholder="用户ID（数字）" type="number" />
        </el-form-item>
        <el-form-item label="标题" required>
          <el-input v-model="form.title" placeholder="消息标题" />
        </el-form-item>
        <el-form-item label="类型">
          <el-radio-group v-model="form.type">
            <el-radio value="SYSTEM">系统</el-radio>
            <el-radio value="ACTIVITY">活动</el-radio>
            <el-radio value="APPOINTMENT">预约</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="内容" required>
          <el-input v-model="form.content" type="textarea" :rows="4" placeholder="消息内容" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSend">发送</el-button>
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
