<script setup>
import { ref, onMounted, computed } from 'vue'
import { showToast } from 'vant'
import { listAssessmentsApi, getAssessmentApi, submitAssessmentApi, listAssessmentResultsApi } from '@/api/member.js'

const currentView = ref('list') // list / detail / result / history
const questionnaires = ref([])
const currentQ = ref(null)
const answers = ref({})
const results = ref([])
const totalResults = ref(0)
const submitting = ref(false)
// 已做过的问卷 ID 集合（用于标记"已完成"）
const doneQIds = ref(new Set())
// 只看某份问卷的结果（null=全部）
const resultFilterQId = ref(null)

// 问卷列表分页
const qLoading = ref(false)
const qFinished = ref(false)
const qPageNum = ref(1)
const pageSize = 10

// 历史分页
const hLoading = ref(false)
const hFinished = ref(false)
const hPageNum = ref(1)

onMounted(() => {
  loadQuestionnaires()
  loadDoneIds()
})

// 智能返回：答题页/历史页 → 回问卷列表；问卷列表 → 浏览器后退
function goBack() {
  if (currentView.value === 'list') {
    history.back()
  } else {
    currentView.value = 'list'
  }
}

// 加载已完成的问卷 ID（用于列表标记"已完成"）
async function loadDoneIds() {
  try {
    const res = await listAssessmentResultsApi({ pageNum: 1, pageSize: 100 })
    const set = new Set()
    ;(res.list || []).forEach(r => r.questionnaireId && set.add(r.questionnaireId))
    doneQIds.value = set
  } catch (e) {
    console.error(e)
  }
}

async function loadQuestionnaires() {
  try {
    const res = await listAssessmentsApi({ pageNum: qPageNum.value, pageSize })
    questionnaires.value = res.list || []
    qFinished.value = (res.list || []).length < pageSize
  } catch (e) {
    console.error(e)
  }
}

async function loadMoreQ() {
  if (qLoading.value || qFinished.value) return
  qLoading.value = true
  const next = qPageNum.value + 1
  try {
    const res = await listAssessmentsApi({ pageNum: next, pageSize })
    const list = res.list || []
    questionnaires.value = questionnaires.value.concat(list)
    qFinished.value = list.length < pageSize
    qPageNum.value = next
  } catch (e) {
    console.error(e)
    qFinished.value = true
  } finally {
    qLoading.value = false
  }
}

async function loadDetail(id) {
  try {
    const res = await getAssessmentApi(id)
    currentQ.value = res
    answers.value = {}   // 先清空
    // options 是 JSON 字符串，解析成数组
    if (res.questions) {
      res.questions.forEach(q => {
        if (typeof q.options === 'string' && q.options) {
          try { q.options = JSON.parse(q.options) } catch (e) { q.options = [] }
        }
        if (!Array.isArray(q.options)) q.options = []
        // 多选题答案用数组存
        if (q.type === 'MULTIPLE') {
          answers.value[q.id] = []
        }
      })
    }
    currentView.value = 'detail'
  } catch (e) {
    console.error(e)
    showToast('问卷加载失败')
  }
}

// 答案是否完整（单选/文本必答，多选至少1个）
const answerComplete = computed(() => {
  if (!currentQ.value?.questions?.length) return false
  return currentQ.value.questions.every(q => {
    const a = answers.value[q.id]
    if (q.type === 'MULTIPLE') return Array.isArray(a) && a.length > 0
    return a !== undefined && a !== null && String(a).trim() !== ''
  })
})

async function handleSubmit() {
  if (!currentQ.value) return
  if (!answerComplete.value) {
    showToast('请完成所有题目再提交')
    return
  }
  submitting.value = true
  const answerList = currentQ.value.questions.map(q => ({
    questionId: q.id,
    answer: Array.isArray(answers.value[q.id])
      ? answers.value[q.id].join(',')
      : String(answers.value[q.id] ?? '')
  }))
  try {
    await submitAssessmentApi({ questionnaireId: currentQ.value.id, answers: answerList })
    showToast('提交成功，+积分 🎉')
    if (currentQ.value?.id) doneQIds.value.add(currentQ.value.id)
    loadHistory()
  } catch (e) {
    console.error(e)
    showToast('提交失败，请重试')
  } finally {
    submitting.value = false
  }
}

async function loadHistory() {
  resultFilterQId.value = null   // 查看全部
  hPageNum.value = 1
  results.value = []
  hFinished.value = false
  await loadMoreH(true)
  currentView.value = 'result'
}

// 只看某份问卷的结果
async function viewOneResult(qid) {
  resultFilterQId.value = qid
  hPageNum.value = 1
  results.value = []
  hFinished.value = false
  await loadMoreH(true)
  currentView.value = 'result'
}

async function loadMoreH(reset) {
  if (hLoading.value || (hFinished.value && !reset)) return
  hLoading.value = true
  const next = reset ? 1 : hPageNum.value + 1
  try {
    const res = await listAssessmentResultsApi({ pageNum: next, pageSize })
    const list = res.list || []
    results.value = reset ? list : results.value.concat(list)
    totalResults.value = res.total ?? results.value.length
    hFinished.value = list.length < pageSize
    hPageNum.value = next
  } catch (e) {
    console.error(e)
    hFinished.value = true
  } finally {
    hLoading.value = false
  }
}

function fmtTime(t) {
  if (!t) return ''
  return t.slice(0, 16).replace('T', ' ')
}

// 评分颜色
function scoreColor(s) {
  if (s == null) return '#a89e8c'
  if (s >= 80) return '#4a8f5a'
  if (s >= 60) return '#b08d4f'
  return '#b07a5a'
}

// 结果列表（单份过滤 or 全部）
const shownResults = computed(() => {
  if (resultFilterQId.value == null) return results.value
  return results.value.filter(r => r.questionnaireId === resultFilterQId.value)
})
</script>

<template>
  <div class="assess-page">
    <van-nav-bar :title="currentView === 'list' ? '健康评测' : currentView === 'detail' ? '评测问卷' : '我的评测'"
      left-arrow @click-left="goBack">
      <template #right>
        <span class="nav-link" @click="currentView === 'list' ? loadHistory() : (currentView = 'list')">
          {{ currentView === 'list' ? '我的评测' : '返回' }}
        </span>
      </template>
    </van-nav-bar>

    <!-- 问卷列表 -->
    <div v-if="currentView === 'list'">
      <!-- 顶部介绍卡 -->
      <div class="intro-card">
        <div class="intro-icon">📋</div>
        <div class="intro-text">
          <div class="intro-title">健康评测</div>
          <div class="intro-desc">花 3 分钟回答几个问题，AI 帮你评估健康状况，还能赚积分</div>
        </div>
      </div>

      <div class="q-card" v-for="q in questionnaires" :key="q.id" @click="loadDetail(q.id)">
        <div class="q-top">
          <span class="q-title">{{ q.title }}</span>
          <van-tag v-if="doneQIds.has(q.id)" round color="#e3ecd9" text-color="#4a8f5a">✅ 已完成</van-tag>
          <van-tag v-else round color="#f3e6cf" text-color="#8a6d3b">可评测</van-tag>
        </div>
        <div class="q-desc">{{ q.description || '了解你的健康状况' }}</div>
        <div class="q-bottom">
          <span class="q-time">{{ fmtTime(q.createTime) }}</span>
          <span class="q-go" v-if="doneQIds.has(q.id)" @click.stop="viewOneResult(q.id)">查看结果 ›</span>
          <span class="q-go" v-else>开始评测 ›</span>
        </div>
      </div>

      <van-empty v-if="qFinished && questionnaires.length === 0"
        description="暂无评测问卷，敬请期待" />

      <div class="list-footer" v-if="questionnaires.length">
        <van-button v-if="!qFinished" plain type="primary" round block
          :loading="qLoading" loading-text="加载中..." @click="loadMoreQ">
          展示更多
        </van-button>
        <div v-else class="no-more">— 没有更多了 —</div>
      </div>
    </div>

    <!-- 答题页 -->
    <div v-if="currentView === 'detail'" class="detail-wrap">
      <div class="detail-head">
        <div class="detail-title">{{ currentQ?.title }}</div>
        <div class="detail-sub">{{ currentQ?.questions?.length }} 道题</div>
      </div>

      <div class="q-item" v-for="(q, qi) in currentQ?.questions" :key="q.id">
        <div class="q-content">
          <span class="q-num">{{ qi + 1 }}.</span> {{ q.content }}
          <span class="q-flag" v-if="q.type === 'MULTIPLE'">（多选）</span>
          <span class="q-flag" v-else-if="q.type === 'TEXT'">（填写）</span>
        </div>

        <!-- 单选 -->
        <van-radio-group v-if="q.type === 'SINGLE'" v-model="answers[q.id]" direction="vertical">
          <van-radio v-for="opt in q.options" :key="opt" :name="opt" checked-color="#b08d4f" class="opt">
            {{ opt }}
          </van-radio>
        </van-radio-group>

        <!-- 多选 -->
        <van-checkbox-group v-else-if="q.type === 'MULTIPLE'" v-model="answers[q.id]">
          <van-checkbox v-for="opt in q.options" :key="opt" :name="opt" checked-color="#b08d4f" class="opt">
            {{ opt }}
          </van-checkbox>
        </van-checkbox-group>

        <!-- 文本 -->
        <van-field v-else v-model="answers[q.id]" type="textarea" rows="2" autosize
          placeholder="请输入您的答案" class="opt-text" />
      </div>

      <van-button type="primary" block round :loading="submitting" loading-text="AI 正在分析您的健康状态..."
        style="margin:16px" @click="handleSubmit">
        提交答卷
      </van-button>
      <van-button plain block round :disabled="submitting" style="margin:0 16px 24px" @click="currentView = 'list'">
        暂不评测
      </van-button>
    </div>

    <!-- 评测结果 -->
    <div v-if="currentView === 'result'">
      <div class="rec-head" v-if="shownResults.length">
        <span>{{ resultFilterQId == null ? '我的评测' : '本次评测结果' }}</span>
        <span class="rec-count">{{ resultFilterQId == null ? `共 ${totalResults} 次` : `本次共 ${shownResults.length} 次` }}</span>
      </div>
      <van-empty v-if="hFinished && shownResults.length === 0"
        description="暂无评测记录" />

      <div class="h-card" v-for="r in shownResults" :key="r.id">
        <div class="h-left">
          <div class="h-icon" :style="{ background: scoreColor(r.aiScore) + '22' }">📊</div>
        </div>
        <div class="h-main">
          <div class="h-title">{{ r.questionnaireTitle }}</div>
          <div class="h-time">{{ fmtTime(r.createTime) }}</div>
          <div class="h-suggestion" v-if="r.aiSuggestion">💡 {{ r.aiSuggestion }}</div>
        </div>
        <div class="h-score" v-if="r.aiScore != null" :style="{ color: scoreColor(r.aiScore) }">
          {{ r.aiScore }}<small>分</small>
        </div>
      </div>

      <!-- 单份结果时：回到列表 -->
      <van-button v-if="resultFilterQId != null" block round plain style="margin:0 16px 12px" @click="currentView = 'list'">
        返回评测列表
      </van-button>

      <div class="list-footer" v-if="results.length && resultFilterQId == null">
        <van-button v-if="!hFinished" plain type="primary" round block
          :loading="hLoading" loading-text="加载中..." @click="loadMoreH(false)">
          展示更多
        </van-button>
        <div v-else class="no-more">— 没有更多了 —</div>
      </div>

      <van-button v-if="resultFilterQId == null" block round style="margin:0 16px 24px" @click="currentView = 'list'">
        返回评测列表
      </van-button>
    </div>
  </div>
</template>

<style scoped>
.assess-page { background: #f7f4ee; min-height: 100vh; padding-bottom: 30px; }
.nav-link { color: #b08d4f; font-size: 13px; }

/* 顶部介绍卡 */
.intro-card {
  margin: 12px; border-radius: 16px; padding: 16px; display: flex; gap: 12px; align-items: center;
  background: linear-gradient(135deg, #2d2a26, #4a443c); color: #fff;
}
.intro-icon { font-size: 30px; }
.intro-title { font-size: 16px; font-weight: 700; }
.intro-desc { font-size: 12px; color: rgba(255,255,255,.65); margin-top: 4px; line-height: 1.5; }

/* 问卷卡片 */
.q-card {
  background: #fff; margin: 0 12px 10px; border-radius: 14px; padding: 14px;
  box-shadow: 0 4px 14px rgba(160,130,80,.07); cursor: pointer;
}
.q-top { display: flex; justify-content: space-between; align-items: center; }
.q-title { font-size: 15px; font-weight: 600; color: #2d2a26; }
.q-desc { font-size: 12px; color: #8a8170; margin-top: 6px; line-height: 1.5; }
.q-bottom { display: flex; justify-content: space-between; margin-top: 10px; }
.q-time { font-size: 11px; color: #a89e8c; }
.q-go { font-size: 13px; color: #b08d4f; font-weight: 600; }

/* 答题页 */
.detail-wrap { padding: 12px; }
.detail-head { background: #fff; border-radius: 14px; padding: 14px; margin-bottom: 10px; }
.detail-title { font-size: 16px; font-weight: 700; color: #2d2a26; }
.detail-sub { font-size: 12px; color: #a89e8c; margin-top: 4px; }
.q-item { background: #fff; border-radius: 14px; padding: 14px; margin-bottom: 10px; }
.q-content { font-size: 14px; color: #2d2a26; line-height: 1.6; margin-bottom: 10px; }
.q-num { color: #b08d4f; font-weight: 700; }
.q-flag { font-size: 11px; color: #b08d4f; margin-left: 4px; }
.opt { margin: 6px 0; --van-radio-size: 16px; }
.opt-text { background: #faf6ee; border-radius: 10px; padding: 8px; }

/* 历史卡片 */
.rec-head { display: flex; justify-content: space-between; padding: 6px 16px 8px; }
.rec-head span { font-size: 15px; font-weight: 600; color: #2d2a26; }
.rec-count { font-size: 12px; color: #a89e8c; font-weight: 400; }
.h-card {
  background: #fff; margin: 0 12px 10px; border-radius: 14px; padding: 12px 14px;
  display: flex; align-items: center; gap: 12px; box-shadow: 0 4px 14px rgba(160,130,80,.07);
}
.h-icon { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
.h-main { flex: 1; min-width: 0; }
.h-title { font-size: 14px; color: #2d2a26; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.h-time { font-size: 11px; color: #a89e8c; margin-top: 3px; }
.h-suggestion { font-size: 11px; color: #8a8170; margin-top: 5px; line-height: 1.4; }
.h-score { font-size: 24px; font-weight: 700; }
.h-score small { font-size: 11px; font-weight: 400; margin-left: 2px; }

.list-footer { padding: 4px 24px 20px; }
.no-more { text-align: center; color: #a89e8c; font-size: 12px; padding: 8px 0; }
</style>
