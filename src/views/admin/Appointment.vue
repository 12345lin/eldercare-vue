<script setup>
import { ref, onMounted, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  listAdminAppointmentsApi, updateAppointmentStatusApi,
  listAdminPackagesApi, addAdminPackageApi, updateAdminPackageApi, deleteAdminPackageApi,
  listPackageSlotsApi, addAdminSlotApi, deleteAdminSlotApi,
  getDashboardApi, uploadReportApi
} from '@/api/admin.js'

const activeTab = ref('appointments')
const STATUS_MAP = {
  PENDING: { text: '待确认', type: 'warning' },
  CONFIRMED: { text: '已确认', type: 'success' },
  CANCELED: { text: '已取消', type: 'info' },
  COMPLETED: { text: '已完成', type: 'primary' }
}

// 统计卡片数据（传给 AdminPageHeader）
const stats = ref({ totalAppointments: 0, todayAppointments: 0, pendingAppointments: 0 })
const statCards = computed(() => {
  const total = appointTotal.value || stats.value.totalAppointments || 0
  const pending = appointList.value.filter(r => r.status === 'PENDING').length || stats.value.pendingAppointments || 0
  return [
    { label: '总预约数', value: total },
    { label: '今日预约', value: stats.value.todayAppointments ?? 0, tone: 'good' },
    { label: '待确认', value: pending, tone: 'warn' },
    { label: '套餐数', value: pkgTotal.value }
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

/* ========= 预约列表 ========= */
const appointList = ref([])
const appointTotal = ref(0)
const appointLoading = ref(false)
const aQuery = reactive({ status: '', pageNum: 1, pageSize: 10 })

async function loadAppointments() {
  appointLoading.value = true
  try {
    const res = await listAdminAppointmentsApi(aQuery)
    appointList.value = res.list || []
    appointTotal.value = res.total || 0
  } catch (e) { console.error(e) } finally { appointLoading.value = false }
}

const APPT_ACTIONS = {
  PENDING: [
    { to: 'CONFIRMED', label: '确认', type: 'success' },
    { to: 'CANCELED', label: '取消', type: 'danger' }
  ],
  CONFIRMED: [
    { to: 'COMPLETED', label: '完成', type: 'primary' },
    { to: 'CANCELED', label: '取消', type: 'danger' }
  ]
}

async function handleApptStatus(row, to) {
  try {
    await ElMessageBox.confirm(`确定要将该预约改为「${STATUS_MAP[to].text}」吗？`, '状态更新', {
      type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消'
    })
  } catch (e) { return }
  try {
    await updateAppointmentStatusApi(row.id, to)
    ElMessage.success('操作成功')
    loadAppointments()
  } catch (e) {
    ElMessage.error(e?.message || '操作失败')
  }
}

/* ========= 套餐管理 ========= */
const pkgList = ref([])
const pkgTotal = ref(0)
const pkgLoading = ref(false)
const pkgQuery = reactive({ pageNum: 1, pageSize: 10 })
const pkgDialog = ref(false)
const pkgMode = ref('add')
const pkgSaving = ref(false)
const pkgForm = reactive({ id: null, name: '', description: '', price: 0, suitablePeople: '', items: '' })

async function loadPackages() {
  pkgLoading.value = true
  try {
    const res = await listAdminPackagesApi(pkgQuery)
    pkgList.value = res.list || []
    pkgTotal.value = res.total || 0
  } catch (e) { console.error(e) } finally { pkgLoading.value = false }
}

function openPkgAdd() {
  pkgMode.value = 'add'
  Object.assign(pkgForm, { id: null, name: '', description: '', price: 0, suitablePeople: '', items: '' })
  pkgDialog.value = true
}
function openPkgEdit(row) {
  pkgMode.value = 'edit'
  Object.assign(pkgForm, {
    id: row.id, name: row.name, description: row.description, price: row.price,
    suitablePeople: row.suitablePeople, items: Array.isArray(row.items) ? row.items.join(',') : row.items || ''
  })
  pkgDialog.value = true
}
async function handlePkgSave() {
  if (!pkgForm.name) { ElMessage.warning('请填写套餐名称'); return }
  pkgSaving.value = true
  const payload = {
    name: pkgForm.name, description: pkgForm.description, price: pkgForm.price,
    suitablePeople: pkgForm.suitablePeople,
    items: pkgForm.items ? pkgForm.items.split(/[,，]/).map(s => s.trim()).filter(Boolean) : []
  }
  try {
    if (pkgMode.value === 'add') { await addAdminPackageApi(payload); ElMessage.success('新增成功') }
    else { await updateAdminPackageApi(pkgForm.id, payload); ElMessage.success('保存成功') }
    pkgDialog.value = false
    loadPackages()
  } catch (e) { console.error(e); ElMessage.error(e?.message || '操作失败') } finally { pkgSaving.value = false }
}
async function handlePkgDelete(row) {
  try {
    await ElMessageBox.confirm(`确定要删除套餐「${row.name}」吗？`, '删除确认', { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' })
  } catch (e) { return }
  try { await deleteAdminPackageApi(row.id); ElMessage.success('已删除'); loadPackages() }
  catch (e) { ElMessage.error(e?.message || '删除失败') }
}

/* ========= 时段管理 ========= */
const slotDialog = ref(false)
const slotList = ref([])
const slotLoading = ref(false)
const slotPkgName = ref('')
const slotForm = reactive({ packageId: null, appointDate: '', timeRange: '', maxCount: 30 })
const slotSaving = ref(false)

async function openSlots(row) {
  slotDialog.value = true
  slotList.value = []
  slotLoading.value = true
  slotPkgName.value = row.name
  slotForm.packageId = row.id
  try {
    const res = await listPackageSlotsApi(row.id)
    slotList.value = res || []
  } catch (e) { console.error(e) } finally { slotLoading.value = false }
}
async function handleSlotAdd() {
  if (!slotForm.appointDate || !slotForm.timeRange) { ElMessage.warning('请填写日期和时段'); return }
  slotSaving.value = true
  try {
    await addAdminSlotApi(slotForm)
    ElMessage.success('时段已添加')
    slotForm.appointDate = ''; slotForm.timeRange = ''; slotForm.maxCount = 30
    openSlots({ id: slotForm.packageId, name: slotPkgName.value })
  } catch (e) { console.error(e); ElMessage.error(e?.message || '添加失败') } finally { slotSaving.value = false }
}
async function handleSlotDelete(slot) {
  try {
    await ElMessageBox.confirm(`确定要删除时段「${slot.timeRange}」吗？`, '删除确认', { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' })
  } catch (e) { return }
  try { await deleteAdminSlotApi(slot.id); ElMessage.success('已删除'); openSlots({ id: slotForm.packageId, name: slotPkgName.value }) }
  catch (e) { ElMessage.error(e?.message || '删除失败') }
}

function fmtTime(t) { return t ? t.slice(0, 16).replace('T', ' ') : '' }
function fmtDate(t) { return t ? String(t).slice(0, 10) : '' }

// ---- 体检报告上传 ----
const reportInput = ref(null)
const reportTarget = ref(null)
const reportUploading = ref(false)

function uploadReport(row) {
  reportTarget.value = row
  reportInput.value?.click()
}

async function onReportChange(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    ElMessage.warning('仅支持 PDF 格式的报告')
    return
  }
  if (!reportTarget.value) return
  reportUploading.value = true
  try {
    await uploadReportApi(reportTarget.value.id, file)
    ElMessage.success('体检报告上传成功')
    loadAppointments()
  } catch (err) {
    console.error(err)
    ElMessage.error(err?.message || '上传失败，请重试')
  } finally {
    reportUploading.value = false
  }
}

onMounted(() => { loadAppointments(); loadPackages(); loadDashboard() })
</script>

<template>
  <div class="page-wrap">
    <el-tabs v-model="activeTab">
      <!-- 预约列表 -->
      <el-tab-pane label="预约管理" name="appointments">
        <div class="toolbar">
          <el-select v-model="aQuery.status" placeholder="状态筛选" clearable style="width:140px" @change="aQuery.pageNum = 1; loadAppointments()">
            <el-option v-for="(v, k) in STATUS_MAP" :key="k" :label="v.text" :value="k" />
          </el-select>
          <el-button type="primary" @click="aQuery.pageNum = 1; loadAppointments()">查询</el-button>
        </div>
        <el-card shadow="never" class="table-card">
          <el-table :data="appointList" v-loading="appointLoading" stripe>
            <el-table-column prop="realName" label="用户" width="115" align="center">
              <template #default="{ row }">{{ row.realName || '-' }}</template>
            </el-table-column>
            <el-table-column prop="phone" label="手机号" width="170" align="center" />
            <el-table-column prop="packageName" label="套餐" min-width="140" show-overflow-tooltip align="center" />
            <el-table-column label="预约时间" width="190" align="center">
              <template #default="{ row }">{{ fmtDate(row.appointDate) }} {{ row.timeRange }}</template>
            </el-table-column>
            <el-table-column label="状态" width="130" align="center">
              <template #default="{ row }">
                <el-tag size="small" :type="(STATUS_MAP[row.status] || {}).type">{{ (STATUS_MAP[row.status] || {}).text || row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="下单时间" width="180" align="center">
              <template #default="{ row }">{{ fmtTime(row.createTime) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="260" fixed="right" align="center">
              <template #default="{ row }">
                <template v-if="APPT_ACTIONS[row.status]">
                  <el-button v-for="a in APPT_ACTIONS[row.status]" :key="a.to" size="small" text :type="a.type" @click="handleApptStatus(row, a.to)">
                    {{ a.label }}
                  </el-button>
                </template>
                <span v-else>-</span>
                <el-button size="small" text type="warning" @click="uploadReport(row)">{{ row.reportUrl ? '重传报告' : '上传报告' }}</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination class="pager" background layout="total, prev, pager, next" :total="appointTotal"
            v-model:current-page="aQuery.pageNum" v-model:page-size="aQuery.pageSize"
            @current-change="loadAppointments" />
        </el-card>
      </el-tab-pane>

      <!-- 套餐管理 -->
      <el-tab-pane label="套餐管理" name="packages">
        <div class="toolbar">
          <div class="spacer"></div>
          <el-button type="primary" @click="openPkgAdd">+ 新增套餐</el-button>
        </div>
        <el-card shadow="never" class="table-card">
          <el-table :data="pkgList" v-loading="pkgLoading" stripe>
            <el-table-column prop="id" label="ID" width="60" align="center" />
            <el-table-column prop="name" label="套餐名" min-width="140" align="center" />
            <el-table-column prop="price" label="价格(积分)" width="110" align="center" />
            <el-table-column prop="suitablePeople" label="适合人群" width="130" align="center">
              <template #default="{ row }">{{ row.suitablePeople || '-' }}</template>
            </el-table-column>
            <el-table-column prop="description" label="描述" min-width="180" show-overflow-tooltip align="center" />
            <el-table-column label="操作" width="210" fixed="right" align="center">
              <template #default="{ row }">
                <el-button size="small" text type="primary" @click="openSlots(row)">时段</el-button>
                <el-button size="small" text type="primary" @click="openPkgEdit(row)">编辑</el-button>
                <el-button size="small" text type="danger" @click="handlePkgDelete(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination class="pager" background layout="total, prev, pager, next" :total="pkgTotal"
            v-model:current-page="pkgQuery.pageNum" v-model:page-size="pkgQuery.pageSize"
            @current-change="loadPackages" />
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 套餐新增/编辑弹窗 -->
    <el-dialog v-model="pkgDialog" :title="pkgMode === 'add' ? '新增套餐' : '编辑套餐'" width="560px">
      <el-form :model="pkgForm" label-width="80px">
        <el-form-item label="套餐名" required><el-input v-model="pkgForm.name" placeholder="套餐名" /></el-form-item>
        <el-form-item label="价格(积分)"><el-input-number v-model="pkgForm.price" :min="0" style="width:100%" /></el-form-item>
        <el-form-item label="适合人群"><el-input v-model="pkgForm.suitablePeople" placeholder="如：中老年" /></el-form-item>
        <el-form-item label="包含项目"><el-input v-model="pkgForm.items" placeholder="如：血常规,肝功能,心电图（逗号分隔）" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="pkgForm.description" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="pkgDialog = false">取消</el-button>
        <el-button type="primary" :loading="pkgSaving" @click="handlePkgSave">保存</el-button>
      </template>
    </el-dialog>

    <!-- 时段管理弹窗 -->
    <el-dialog v-model="slotDialog" :title="`时段管理 - ${slotPkgName}`" width="600px">
      <div class="slot-add">
        <el-date-picker v-model="slotForm.appointDate" type="date" placeholder="日期" value-format="YYYY-MM-DD" style="width:150px" />
        <el-input v-model="slotForm.timeRange" placeholder="如 09:00-10:00" style="width:150px" />
        <el-input-number v-model="slotForm.maxCount" :min="1" :max="200" placeholder="上限" />
        <el-button type="primary" :loading="slotSaving" @click="handleSlotAdd">添加时段</el-button>
      </div>
      <el-table :data="slotList" v-loading="slotLoading" stripe max-height="380">
        <el-table-column prop="appointDate" label="日期" width="140" align="center">
          <template #default="{ row }">{{ fmtDate(row.appointDate) }}</template>
        </el-table-column>
        <el-table-column prop="timeRange" label="时段" width="140" align="center" />
        <el-table-column label="已约/上限" width="110" align="center">
          <template #default="{ row }">{{ row.currentCount || 0 }}/{{ row.maxCount }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="90" align="center">
          <template #default="{ row }">
            <el-button size="small" text type="danger" @click="handleSlotDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="slotDialog = false">关闭</el-button>
      </template>
    </el-dialog>

    <input ref="reportInput" type="file" accept=".pdf,application/pdf" hidden @change="onReportChange" />
  </div>
</template>

<style scoped>
.page-wrap { padding: 32px; background: #faf8f5; min-height: 100vh; }
.toolbar { display: flex; gap: 12px; align-items: center; margin-bottom: 24px; }
.spacer { flex: 1; }
.table-card { border-radius: 2px; box-shadow: none; border: 1px solid #f0ebe0; }
.pager { margin-top: 24px; justify-content: flex-start; }
.slot-add { display: flex; gap: 10px; align-items: center; margin-bottom: 14px; }
</style>
