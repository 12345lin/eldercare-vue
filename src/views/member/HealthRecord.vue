<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { showToast, showLoadingToast, closeToast, showConfirmDialog } from 'vant'
import { listHealthRecordsApi, addHealthRecordApi, getHealthRecordApi, deleteHealthRecordApi, getHealthTrendApi } from '@/api/member.js'
import { useUserStore } from '@/stores/user.js'
import * as echarts from 'echarts'

const userStore = useUserStore()
const records = ref([])
const trendData = ref(null)
const showForm = ref(false)
const form = ref({ systolic: '', diastolic: '', bloodSugar: '', heartRate: '', weight: '', memo: '' })
const listLoading = ref(false)
const listFinished = ref(false)
const pageNum = ref(1)
const pageSize = 10
const totalCount = ref(0)   // 总条数（后端返回）
const showDetail = ref(false)
const detailLoading = ref(false)
const currentRecord = ref(null)
// 趋势图指标切换：bp(血压) / sugar(血糖) / hr(心率) / bmi
const activeIndicator = ref('bp')
let chart = null

onMounted(() => {
  loadFirstPage()   // 进入只加载最新第一页（10条），剩余靠下滑触发
  loadTrend()
  window.addEventListener('resize', resizeChart)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeChart)
  if (chart) { chart.dispose(); chart = null }
})

function resizeChart() {
  if (chart) chart.resize()
}

// ===== 列表分页加载（按钮式：点"展示更多"才加载下一页）=====
// 进入页面：只加载第一页（最新10条）
async function loadFirstPage() {
  records.value = []
  pageNum.value = 1
  listLoading.value = true
  try {
    const res = await listHealthRecordsApi({ pageNum: 1, pageSize })
    records.value = res.list || []
    totalCount.value = res.total ?? records.value.length   // 总条数
    listFinished.value = (res.list || []).length < pageSize
  } catch (e) {
    console.error(e)
    listFinished.value = true
  } finally {
    listLoading.value = false
  }
}

// 点击"展示更多"：加载下一页并追加
async function loadMore() {
  if (listLoading.value || listFinished.value) return
  listLoading.value = true
  const nextPage = pageNum.value + 1   // 下一页
  try {
    const res = await listHealthRecordsApi({ pageNum: nextPage, pageSize })
    const list = res.list || []
    records.value = records.value.concat(list)
    totalCount.value = res.total ?? totalCount.value
    listFinished.value = list.length < pageSize
    pageNum.value = nextPage
  } catch (e) {
    console.error(e)
    listFinished.value = true
  } finally {
    listLoading.value = false
  }
}

// 重载第一页（删除/添加后）
async function reload() {
  await loadFirstPage()
  loadTrend()
}

// ===== 趋势图 =====
async function loadTrend() {
  try {
    const res = await getHealthTrendApi()
    trendData.value = res
    await nextTick()
    renderChart()
  } catch (e) {
    console.error(e)
  }
}

// 根据当前指标返回图表配置用的数据数组（正确从 IndicatorTrend.avg 取）
function indicatorSeries() {
  const t = trendData.value || {}
  const d = {
    bp: [
      { name: '收缩压', data: t.systolic?.avg || [], color: '#b08d4f' },
      { name: '舒张压', data: t.diastolic?.avg || [], color: '#8a9bb5' }
    ],
    sugar: [
      { name: '血糖', data: t.bloodSugar?.avg || [], color: '#b08d4f' }
    ],
    hr: [
      { name: '心率', data: t.heartRate?.avg || [], color: '#b08d4f' }
    ],
    bmi: [
      { name: 'BMI', data: t.bmi?.avg || [], color: '#b08d4f' }
    ]
  }
  return d[activeIndicator.value] || d.bp
}

function switchIndicator(v) {
  activeIndicator.value = v
  renderChart()
}

function renderChart() {
  const el = document.getElementById('trendChart')
  if (!el) return
  if (chart) chart.dispose()
  chart = echarts.init(el)
  const months = trendData.value?.months || []
  const series = indicatorSeries()
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: series.map(s => s.name), top: 0, textStyle: { color: '#8a8170' } },
    grid: { left: 40, right: 16, top: 40, bottom: 28, containLabel: false },
    xAxis: { type: 'category', data: months, axisLine: { lineStyle: { color: '#ddd' } }, axisLabel: { color: '#8a8170' } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#f0ebe0' } }, axisLabel: { color: '#8a8170' } },
    series: series.map(s => ({
      name: s.name, type: 'line', data: s.data, smooth: true,
      symbolSize: 6,
      lineStyle: { width: 3, color: s.color },
      itemStyle: { color: s.color },
      areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(176,141,79,.18)' }, { offset: 1, color: 'rgba(176,141,79,0)' }] } }
    }))
  })
}

// 最近一条记录直接取 records[0]，见模板 overview（有 v-if 保护）

// ===== 添加 =====
async function handleAdd() {
  if (!form.value.systolic || !form.value.heartRate) {
    showToast('请填写必要信息（血压、心率必填）')
    return
  }
  showLoadingToast({ forbidClick: true, duration: 0 })
  try {
    await addHealthRecordApi(form.value)
    closeToast()
    showToast('添加成功')
    showForm.value = false
    form.value = { systolic: '', diastolic: '', bloodSugar: '', heartRate: '', weight: '', memo: '' }
    reload()
  } catch (e) {
    closeToast()
    console.error(e)
  }
}

// ===== 详情查看 =====
async function viewDetail(id) {
  showDetail.value = true
  detailLoading.value = true
  currentRecord.value = null
  try {
    const res = await getHealthRecordApi(id)
    currentRecord.value = res
  } catch (e) {
    console.error(e)
    showToast('详情查询失败')
  } finally {
    detailLoading.value = false
  }
}

// ===== 删除 =====
async function handleDelete(id) {
  try {
    await showConfirmDialog({ title: '确认删除', message: '确定要删除这条健康记录吗？删除后不可恢复。' })
  } catch (e) {
    return
  }
  try {
    await deleteHealthRecordApi(id)
    showToast('已删除')
    reload()
  } catch (e) {
    console.error(e)
  }
}
</script>

<template>
  <div class="health-page">
    <van-nav-bar title="健康记录" left-arrow @click-left="$router.back()">
      <template #right>
        <van-button size="small" type="primary" round @click="showForm = true">+ 添加</van-button>
      </template>
    </van-nav-bar>

    <!-- 顶部健康概览卡 -->
    <div class="overview" v-if="records.length">
      <div class="ov-head">
        <span class="ov-tag">最近记录</span>
        <span class="ov-date">{{ records[0].recordedAt?.slice(0, 10) }}</span>
      </div>
      <div class="ov-grid">
        <div class="ov-item">
          <div class="ov-num">{{ records[0].systolic ?? '-' }}/<small>{{ records[0].diastolic ?? '-' }}</small></div>
          <div class="ov-label">血压 mmHg</div>
        </div>
        <div class="ov-item">
          <div class="ov-num">{{ records[0].heartRate ?? '-' }}</div>
          <div class="ov-label">心率 次/分</div>
        </div>
        <div class="ov-item">
          <div class="ov-num">{{ records[0].bloodSugar ?? '-' }}</div>
          <div class="ov-label">血糖 mmol/L</div>
        </div>
      </div>
    </div>

    <!-- 趋势图表卡片 -->
    <div class="trend-card" v-if="trendData?.months?.length">
      <div class="trend-head">
        <span class="trend-title">健康趋势</span>
        <span class="trend-sub">近 {{ trendData.months.length }} 个月平均</span>
      </div>
      <div class="switch">
        <span v-for="s in [{k:'bp',t:'血压'},{k:'sugar',t:'血糖'},{k:'hr',t:'心率'},{k:'bmi',t:'BMI'}]"
              :key="s.k" :class="['sw-item', { on: activeIndicator === s.k }]"
              @click="switchIndicator(s.k)">{{ s.t }}</span>
      </div>
      <div class="chart-wrap"><div id="trendChart" style="height:220px"></div></div>
    </div>

    <!-- 记录列表 -->
    <div class="rec-head" v-if="records.length">
      <span>全部记录</span>
      <span class="rec-count">共 {{ totalCount }} 条</span>
    </div>
    <van-empty v-if="listFinished && records.length === 0"
      description="还没有健康记录，点击右上角「+ 添加」记录第一条吧" />
    <div class="rec-card" v-for="r in records" :key="r.id" @click="viewDetail(r.id)">
      <div class="rec-top">
        <span class="rec-date">{{ r.recordedAt?.slice(0, 10) }} <em>{{ r.recordedAt?.slice(11, 16) }}</em></span>
        <span class="rec-ops">
          <span class="rec-arrow">详情 ›</span>
          <van-icon name="delete-o" color="#c8a86b" @click.stop="handleDelete(r.id)" />
        </span>
      </div>
      <div class="rec-metrics">
        <div class="m"><b>{{ r.systolic ?? '-' }}/{{ r.diastolic ?? '-' }}</b><span>血压</span></div>
        <div class="m"><b>{{ r.heartRate ?? '-' }}</b><span>心率</span></div>
        <div class="m"><b>{{ r.bloodSugar ?? '-' }}</b><span>血糖</span></div>
        <div class="m"><b>{{ r.weight ?? '-' }}</b><span>体重kg</span></div>
      </div>
    </div>

    <!-- 底部：展示更多 / 没有更多了 -->
    <div class="list-footer" v-if="records.length">
      <van-button v-if="!listFinished" plain type="primary" round block
        :loading="listLoading" loading-text="加载中..." @click="loadMore">
        展示更多
      </van-button>
      <div v-else class="no-more">— 没有更多了 —</div>
    </div>

    <!-- 详情弹窗：纯只读信息列表 -->
    <van-popup v-model:show="showDetail" position="bottom" round :style="{ maxHeight: '80%' }">
      <div class="detail-panel">
        <div class="detail-header">
          <h3>健康记录详情</h3>
          <p class="detail-date">{{ currentRecord?.recordedAt?.slice(0, 16) }}</p>
        </div>
        <van-loading v-if="detailLoading" style="text-align:center;padding:30px">加载中...</van-loading>
        <van-cell-group v-else inset>
          <van-cell title="收缩压" :value="`${currentRecord?.systolic ?? '-'} mmHg`" />
          <van-cell title="舒张压" :value="`${currentRecord?.diastolic ?? '-'} mmHg`" />
          <van-cell title="血糖" :value="`${currentRecord?.bloodSugar ?? '-'} mmol/L`" />
          <van-cell title="心率" :value="`${currentRecord?.heartRate ?? '-'} 次/分`" />
          <van-cell title="体重" :value="`${currentRecord?.weight ?? '-'} kg`" />
          <van-cell title="BMI指数" :value="`${currentRecord?.bmi ?? '-'}`" />
          <van-cell title="备注" :value="currentRecord?.memo || '无'" />
        </van-cell-group>
        <van-button block style="margin:16px" @click="showDetail = false">关闭</van-button>
      </div>
    </van-popup>

    <!-- 添加弹窗 -->
    <van-popup v-model:show="showForm" position="bottom" round>
      <div class="form">
        <div class="form-title">记录健康数据</div>
        <van-field v-model="form.systolic" label="收缩压" placeholder="mmHg" type="number" />
        <van-field v-model="form.diastolic" label="舒张压" placeholder="mmHg" type="number" />
        <van-field v-model="form.bloodSugar" label="血糖" placeholder="mmol/L" type="number" />
        <van-field v-model="form.heartRate" label="心率" placeholder="次/分" type="number" />
        <van-field v-model="form.weight" label="体重" placeholder="kg" type="number" />
        <van-field v-model="form.memo" label="备注" placeholder="选填（身体感受等）" type="textarea" rows="2" autosize />
        <van-button type="primary" block round @click="handleAdd" style="margin-top:16px">保存</van-button>
        <van-button plain block round @click="showForm = false" style="margin-top:12px">取消</van-button>
      </div>
    </van-popup>
  </div>
</template>

<style scoped>
.health-page { background: #f7f4ee; min-height: 100vh; padding-bottom: 30px; }

/* 顶部概览卡 */
.overview {
  margin: 12px; border-radius: 18px; overflow: hidden; color: #fff;
  background: linear-gradient(135deg, #2d2a26, #4a443c); position: relative;
}
.overview::after {
  content: ''; position: absolute; right: -30px; top: -40px; width: 160px; height: 160px;
  background: radial-gradient(circle, rgba(200,168,107,.25), transparent 60%); border-radius: 50%;
}
.ov-head { padding: 16px 18px 4px; display: flex; justify-content: space-between; align-items: center; position: relative; z-index: 2; }
.ov-tag { font-size: 12px; background: rgba(200,168,107,.25); color: #e8d9b5; padding: 3px 12px; border-radius: 20px; }
.ov-date { font-size: 12px; color: rgba(255,255,255,.6); }
.ov-grid { display: flex; padding: 14px 18px 18px; position: relative; z-index: 2; }
.ov-item { flex: 1; text-align: center; }
.ov-item + .ov-item { border-left: 1px solid rgba(255,255,255,.12); }
.ov-num { font-size: 26px; font-weight: 700; }
.ov-num small { font-size: 16px; opacity: .85; }
.ov-label { font-size: 11px; color: rgba(255,255,255,.6); margin-top: 4px; }

/* 趋势卡片 */
.trend-card { margin: 12px; background: #fff; border-radius: 18px; padding: 14px; box-shadow: 0 6px 20px rgba(160,130,80,.08); }
.trend-head { display: flex; justify-content: space-between; align-items: baseline; padding: 0 2px; }
.trend-title { font-size: 16px; font-weight: 600; color: #2d2a26; }
.trend-sub { font-size: 12px; color: #a89e8c; }
.switch { display: flex; gap: 8px; margin: 12px 0 4px; }
.sw-item {
  flex: 1; text-align: center; padding: 7px 0; border-radius: 10px;
  font-size: 13px; color: #8a8170; background: #f5f1e8; transition: all .2s; cursor: pointer;
}
.sw-item.on { background: linear-gradient(135deg, #c8a86b, #b08d4f); color: #fff; font-weight: 600; box-shadow: 0 6px 14px rgba(176,141,79,.3); }
.chart-wrap { margin-top: 6px; }

/* 记录列表 */
.rec-head { display: flex; justify-content: space-between; padding: 6px 16px 8px; }
.rec-head span { font-size: 15px; font-weight: 600; color: #2d2a26; }
.rec-count { font-size: 12px; color: #a89e8c; font-weight: 400; }
.rec-card {
  background: #fff; margin: 0 12px 10px; border-radius: 14px; padding: 12px 14px;
  box-shadow: 0 4px 14px rgba(160,130,80,.07); cursor: pointer;
}
.rec-top { display: flex; justify-content: space-between; align-items: center; }
.rec-date { font-size: 15px; font-weight: 600; color: #2d2a26; }
.rec-date em { font-style: normal; font-size: 12px; color: #a89e8c; margin-left: 6px; font-weight: 400; }
.rec-ops { display: flex; align-items: center; gap: 12px; }
.rec-arrow { color: #b08d4f; font-size: 12px; }
.list-footer { padding: 4px 24px 20px; }
.no-more { text-align: center; color: #a89e8c; font-size: 12px; padding: 8px 0; }
.rec-metrics { display: flex; margin-top: 12px; }
.rec-metrics .m { flex: 1; text-align: center; position: relative; }
.rec-metrics .m + .m::before { content: ''; position: absolute; left: 0; top: 20%; height: 60%; width: 1px; background: #f0ebe0; }
.rec-metrics .m b { display: block; font-size: 18px; color: #4a443c; }
.rec-metrics .m span { font-size: 11px; color: #a89e8c; }

/* 详情弹窗 */
.detail-panel { padding: 16px 0 8px; }
.detail-header { text-align: center; padding: 0 16px 12px; }
.detail-header h3 { font-size: 17px; color: #2d2a26; margin: 0 0 4px; }
.detail-date { color: #999; font-size: 12px; margin: 0; }

/* 添加表单 */
.form { padding: 16px; }
.form-title { font-size: 16px; font-weight: 600; color: #2d2a26; text-align: center; margin-bottom: 8px; }
</style>
