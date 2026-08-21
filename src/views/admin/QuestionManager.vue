<script setup>
import { ref, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listAdminQuestionsApi, addAdminQuestionApi, updateAdminQuestionApi, deleteAdminQuestionApi } from '@/api/admin.js'

const route = useRoute()
const router = useRouter()
const questionnaireId = route.params.id

const qList = ref([])
const qLoading = ref(false)
const qDialog2 = ref(false)
const qMode = ref('add')
const qSaving = ref(false)
const qEmpty = { id: null, content: '', type: 'SINGLE', scoreMode: 'SCORED', maxScore: 0, options: '', sortOrder: 0 }
const qForm = reactive({ ...qEmpty })

async function loadQuestions() {
  if (!questionnaireId) return
  qLoading.value = true
  try {
    const res = await listAdminQuestionsApi(questionnaireId)
    qList.value = res || []
  } catch (e) {
    console.error(e)
    ElMessage.error(e?.message || '加载题目失败')
  } finally {
    qLoading.value = false
  }
}

function openQAdd() {
  qMode.value = 'add'
  Object.assign(qForm, qEmpty)
  qDialog2.value = true
}

function openQEdit(qrow) {
  qMode.value = 'edit'
  Object.assign(qForm, {
    id: qrow.id, content: qrow.content || '', type: qrow.type || 'SINGLE',
    scoreMode: qrow.scoreMode || 'SCORED', maxScore: qrow.maxScore || 0,
    options: Array.isArray(qrow.options) ? JSON.stringify(qrow.options) : (qrow.options || ''),
    sortOrder: qrow.sortOrder || 0
  })
  qDialog2.value = true
}

async function handleQSave() {
  if (!qForm.content) { ElMessage.warning('请填写题目内容'); return }
  qSaving.value = true
  try {
    let optionsJson = null
    if (qForm.type !== 'TEXT' && qForm.options && qForm.options.trim()) {
      try { optionsJson = JSON.parse(`[${qForm.options.trim()}]`) }
      catch {
        try { optionsJson = JSON.parse(qForm.options.trim()) }
        catch (e) { ElMessage.error('选项格式不正确，需为JSON数组'); qSaving.value = false; return }
      }
    }
    const payload = {
      content: qForm.content, type: qForm.type,
      scoreMode: qForm.scoreMode,
      maxScore: qForm.type === 'TEXT' ? (qForm.maxScore || 0) : (qForm.scoreMode === 'SCORED' ? qForm.maxScore || 0 : 0),
      options: optionsJson ? JSON.stringify(optionsJson) : null,
      sortOrder: qForm.sortOrder
    }
    if (qMode.value === 'add') {
      await addAdminQuestionApi(questionnaireId, payload)
      ElMessage.success('题目已添加')
    } else {
      await updateAdminQuestionApi(qForm.id, payload)
      ElMessage.success('已保存')
    }
    qDialog2.value = false
    loadQuestions()
  } catch (e) {
    console.error(e)
    ElMessage.error(e?.message || '保存失败')
  } finally {
    qSaving.value = false
  }
}

async function handleQDelete(qrow) {
  try {
    await ElMessageBox.confirm('确定要删除这道题吗？', '删除确认', { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' })
  } catch (e) { return }
  try {
    await deleteAdminQuestionApi(qrow.id)
    ElMessage.success('已删除')
    loadQuestions()
  } catch (e) {
    ElMessage.error(e?.message || '删除失败')
  }
}

function fmtOptions(opts) {
  if (!opts) return '-'
  try {
    const arr = typeof opts === 'string' ? JSON.parse(opts) : opts
    return arr.map(o => `${o.text || ''}${o.score != null ? '('+o.score+'分)' : ''}`).join('；')
  } catch { return String(opts) }
}

const statCards = [
  { label: '问卷ID', value: questionnaireId || '-' },
  { label: '题目总数', value: qList.length }
]

onMounted(loadQuestions)
</script>

<template>
  <div class="page-wrap">
    <el-card shadow="never" class="table-card">
      <div class="toolbar">
        <el-button text @click="router.push('/admin/assessments')">← 返回评测管理</el-button>
        <div class="spacer"></div>
        <el-button type="primary" @click="openQAdd">+ 新增题目</el-button>
      </div>
      <el-table :data="qList" v-loading="qLoading" stripe>
        <el-table-column prop="sortOrder" label="排序" width="60" align="center" />
        <el-table-column prop="content" label="题目" min-width="220" show-overflow-tooltip align="center">
          <template #default="{ row }">{{ row.content }}</template>
        </el-table-column>
        <el-table-column label="类型" width="90" align="center">
          <template #default="{ row }">
            <el-tag size="small">{{ { SINGLE: '单选', MULTIPLE: '多选', TEXT: '文本' }[row.type] || row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="计分" width="90" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="row.scoreMode === 'SCORED' ? 'warning' : 'info'">
              {{ row.scoreMode === 'SCORED' ? '计分' : '非计分' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="maxScore" label="满分" width="80" align="center">
          <template #default="{ row }">{{ row.maxScore || '-' }}</template>
        </el-table-column>
        <el-table-column label="选项" min-width="200" show-overflow-tooltip align="center">
          <template #default="{ row }">{{ fmtOptions(row.options) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="140" align="center">
          <template #default="{ row }">
            <el-button size="small" text type="primary" @click="openQEdit(row)">编辑</el-button>
            <el-button size="small" text type="danger" @click="handleQDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 题目编辑弹窗 -->
    <el-dialog v-model="qDialog2" :title="qMode === 'add' ? '新增题目' : '编辑题目'" width="560px">
      <el-form :model="qForm" label-width="90px">
        <el-form-item label="题目内容" required>
          <el-input v-model="qForm.content" placeholder="如：您的睡眠质量如何？" />
        </el-form-item>
        <el-form-item label="题目类型">
          <el-radio-group v-model="qForm.type">
            <el-radio value="SINGLE">单选</el-radio>
            <el-radio value="MULTIPLE">多选</el-radio>
            <el-radio value="TEXT">文本</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="计分模式" v-if="qForm.type !== 'TEXT'">
          <el-radio-group v-model="qForm.scoreMode">
            <el-radio value="SCORED">计分题（选项含分值）</el-radio>
            <el-radio value="NON_SCORED">非计分题（选项仅文案）</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="题目满分" v-if="qForm.type === 'TEXT' || qForm.scoreMode === 'SCORED'">
          <el-input-number v-model="qForm.maxScore" :min="0" :max="100" />
        </el-form-item>
        <el-form-item v-if="qForm.type !== 'TEXT'" label="选项">
          <el-input v-model="qForm.options" type="textarea" :rows="4"
            :placeholder="qForm.scoreMode === 'SCORED' ? 'JSON数组，每项含text和score，如：[{&quot;text&quot;:&quot;很好&quot;,&quot;score&quot;:10}]' : 'JSON数组，每项含text和meaning，如：[{&quot;text&quot;:&quot;是&quot;,&quot;meaning&quot;:&quot;有吸烟习惯&quot;}]'" />
        </el-form-item>
        <el-form-item label="排序号">
          <el-input-number v-model="qForm.sortOrder" :min="0" :max="100" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="qDialog2 = false">取消</el-button>
        <el-button type="primary" :loading="qSaving" @click="handleQSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.page-wrap { padding: 20px; }
.toolbar { display: flex; gap: 10px; align-items: center; margin-bottom: 14px; }
.spacer { flex: 1; }
.table-card { border-radius: 12px; box-shadow: none; }
</style>
