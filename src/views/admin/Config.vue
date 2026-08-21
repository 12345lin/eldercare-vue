<script setup>
import { ref, onMounted, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listAdminConfigsApi, addAdminConfigApi, updateAdminConfigApi, deleteAdminConfigApi } from '@/api/admin.js'

const list = ref([])
const total = ref(0)
const loading = ref(false)
const query = reactive({ keyword: '', pageNum: 1, pageSize: 10 })

const dialogVisible = ref(false)
const dialogMode = ref('add')
const saving = ref(false)
const emptyForm = { id: null, configKey: '', configValue: '', description: '' }
const form = reactive({ ...emptyForm })

// 统计卡片数据（传给 AdminPageHeader）
const statCards = computed(() => [
  { label: '配置总数', value: total.value },
  { label: '本页配置', value: list.value.length },
  { label: '带描述', value: list.value.filter(r => r.description).length, tone: 'good' },
  { label: '正在搜索', value: query.keyword ? 1 : 0, tone: 'warn' }
])

async function load() {
  loading.value = true
  try {
    const res = await listAdminConfigsApi(query)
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
  Object.assign(form, { id: row.id, configKey: row.configKey, configValue: row.configValue, description: row.description })
  dialogVisible.value = true
}

async function handleSave() {
  if (!form.configKey || !form.configValue) {
    ElMessage.warning('请填写配置键和配置值')
    return
  }
  saving.value = true
  try {
    if (dialogMode.value === 'add') {
      await addAdminConfigApi(form)
      ElMessage.success('新增成功')
    } else {
      await updateAdminConfigApi(form.id, form)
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

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定要删除配置「${row.configKey}」吗？`, '删除确认', {
      type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消'
    })
  } catch (e) { return }
  try {
    await deleteAdminConfigApi(row.id)
    ElMessage.success('已删除')
    load()
  } catch (e) {
    ElMessage.error(e?.message || '删除失败')
  }
}
</script>

<template>
  <div class="page-wrap">
    <div class="toolbar">
      <el-input v-model="query.keyword" placeholder="搜索配置键" clearable style="width:240px" @keyup.enter="search" @clear="search" />
      <el-button type="primary" @click="search">搜索</el-button>
      <div class="spacer"></div>
      <el-button type="primary" @click="openAdd">+ 新增配置</el-button>
    </div>

    <el-card shadow="never" class="table-card">
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="85" align="center" />
        <el-table-column prop="configKey" label="配置键" width="270" align="center">
          <template #default="{ row }"><code>{{ row.configKey }}</code></template>
        </el-table-column>
        <el-table-column prop="configValue" label="配置值" min-width="215" show-overflow-tooltip align="center" />
        <el-table-column prop="description" label="描述" min-width="175" show-overflow-tooltip align="center" />
        <el-table-column label="操作" width="170" fixed="right" align="center">
          <template #default="{ row }">
            <el-button size="small" text type="primary" @click="openEdit(row)">编辑</el-button>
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
    <el-dialog v-model="dialogVisible" :title="dialogMode === 'add' ? '新增配置' : '编辑配置'" width="520px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="配置键" required>
          <el-input v-model="form.configKey" placeholder="如 ai_chat_system_prompt" />
        </el-form-item>
        <el-form-item label="配置值" required>
          <el-input v-model="form.configValue" type="textarea" :rows="5" placeholder="配置值" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" placeholder="配置作用说明" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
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
