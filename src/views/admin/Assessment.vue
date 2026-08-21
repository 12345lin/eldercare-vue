<script setup>
import { ref, onMounted, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  listAdminAssessmentsApi, addAdminAssessmentApi, updateAdminAssessmentApi,
  publishAssessmentApi, deleteAdminAssessmentApi, listAssessmentResultsAdminApi
} from '@/api/admin.js'

const router = useRouter()

const list = ref([])
const total = ref(0)
const loading = ref(false)
const query = reactive({ keyword: '', status: '', pageNum: 1, pageSize: 10 })

const dialogVisible = ref(false)
const dialogMode = ref('add')
const saving = ref(false)
const emptyForm = { id: null, title: '', description: '' }
const form = reactive({ ...emptyForm })

const resultDialogVisible = ref(false)
const resultList = ref([])
const resultLoading = ref(false)

const STATUS_MAP = { DRAFT: { text: '草稿', type: 'info' }, PUBLISHED: { text: '已发布', type: 'success' } }

// 跳转到独立题目管理子页面（按问卷 id）
function goQuestions(row) {
  router.push(`/admin/assessments/questions/${row.id}`)
}

// 统计卡片数据（传给 AdminPageHeader）
const statCards = computed(() => {
  const published = list.value.filter(r => r.status === 'PUBLISHED').length
  const drafts = list.value.filter(r => r.status === 'DRAFT').length
  return [
    { label: '问卷总数', value: total.value },
    { label: '已发布', value: published, tone: 'good' },
    { label: '草稿', value: drafts, tone: 'warn' },
    { label: '本页问卷', value: list.value.length }
  ]
})

async function load() {
  loading.value = true
  try {
    const res = await listAdminAssessmentsApi(query)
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

onMounted(() => { load() })

function openAdd() {
  dialogMode.value = 'add'
  Object.assign(form, emptyForm)
  dialogVisible.value = true
}

function openEdit(row) {
  dialogMode.value = 'edit'
  Object.assign(form, { id: row.id, title: row.title, description: row.description })
  dialogVisible.value = true
}

async function handleSave() {
  if (!form.title) { ElMessage.warning('请填写问卷标题'); return }
  saving.value = true
  try {
    if (dialogMode.value === 'add') {
      await addAdminAssessmentApi(form)
      ElMessage.success('新增成功，默认草稿状态')
    } else {
      await updateAdminAssessmentApi(form.id, form)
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

async function handlePublish(row) {
  if (row.status === 'PUBLISHED') { ElMessage.info('该问卷已发布'); return }
  try {
    await ElMessageBox.confirm(`确定要发布「${row.title}」吗？`, '发布确认', {
      type: 'warning', confirmButtonText: '发布', cancelButtonText: '取消'
    })
  } catch (e) { return }
  try {
    await publishAssessmentApi(row.id)
    ElMessage.success('已发布')
    load()
  } catch (e) {
    ElMessage.error(e?.message || '发布失败')
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定要删除问卷「${row.title}」吗？`, '删除确认', {
      type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消'
    })
  } catch (e) { return }
  try {
    await deleteAdminAssessmentApi(row.id)
    ElMessage.success('已删除')
    load()
  } catch (e) {
    ElMessage.error(e?.message || '删除失败')
  }
}

async function openResults() {
  resultDialogVisible.value = true
  resultLoading.value = true
  resultList.value = []
  try {
    const res = await listAssessmentResultsAdminApi({ pageNum: 1, pageSize: 50 })
    resultList.value = res.list || []
  } catch (e) {
    console.error(e)
  } finally {
    resultLoading.value = false
  }
}

function fmtTime(t) {
  return t ? t.slice(0, 16).replace('T', ' ') : ''
}
</script>

<template>
  <div class="page-wrap">
    <div class="toolbar">
      <el-input v-model="query.keyword" placeholder="搜索问卷标题" clearable style="width:220px" @keyup.enter="search" @clear="search" />
      <el-select v-model="query.status" placeholder="状态筛选" clearable style="width:140px" @change="search">
        <el-option v-for="(v, k) in STATUS_MAP" :key="k" :label="v.text" :value="k" />
      </el-select>
      <el-button type="primary" @click="search">查询</el-button>
      <el-button plain @click="openResults">评测结果</el-button>
      <div class="spacer"></div>
      <el-button type="primary" @click="openAdd">+ 新增问卷</el-button>
    </div>

    <el-card shadow="never" class="table-card">
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="70" align="center" />
        <el-table-column prop="title" label="问卷标题" min-width="210" show-overflow-tooltip align="center" />
        <el-table-column prop="description" label="描述" min-width="230" show-overflow-tooltip align="center">
          <template #default="{ row }">{{ row.description || '-' }}</template>
        </el-table-column>
        <el-table-column label="状态" width="120" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="(STATUS_MAP[row.status] || {}).type">{{ (STATUS_MAP[row.status] || {}).text || row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" align="center">
          <template #default="{ row }">{{ fmtTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right" align="center">
          <template #default="{ row }">
            <el-button size="small" text type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button size="small" text type="warning" @click="goQuestions(row)">题目</el-button>
            <el-button size="small" text type="success" :disabled="row.status === 'PUBLISHED'" @click="handlePublish(row)">
              发布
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
    <el-dialog v-model="dialogVisible" :title="dialogMode === 'add' ? '新增问卷' : '编辑问卷'" width="520px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="问卷标题" required>
          <el-input v-model="form.title" placeholder="问卷标题" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="问卷描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <!-- 评测结果 -->
    <el-dialog v-model="resultDialogVisible" title="评测结果" width="620px">
      <el-table :data="resultList" v-loading="resultLoading" stripe max-height="420">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="realName" label="用户" width="120">
          <template #default="{ row }">{{ row.realName || '-' }}</template>
        </el-table-column>
        <el-table-column prop="questionnaireTitle" label="问卷" min-width="160" show-overflow-tooltip />
        <el-table-column prop="aiScore" label="AI评分" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="row.aiScore >= 60 ? 'success' : 'danger'">{{ row.aiScore ?? '-' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="评测时间" width="160">
          <template #default="{ row }">{{ fmtTime(row.createTime) }}</template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="resultDialogVisible = false">关闭</el-button>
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
