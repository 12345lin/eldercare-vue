<script setup>
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { listAssessmentsApi, getAssessmentApi, submitAssessmentApi, listAssessmentResultsApi } from '@/api/member.js'

const currentView = ref('list') // list / detail / submit / result
const questionnaires = ref([])
const currentQ = ref(null)
const answers = ref({})
const results = ref([])

onMounted(() => {
  loadQuestionnaires()
})

async function loadQuestionnaires() {
  try {
    const res = await listAssessmentsApi()
    questionnaires.value = res || []
  } catch (e) {
    console.error(e)
  }
}

async function loadDetail(id) {
  try {
    const res = await getAssessmentApi(id)
    currentQ.value = res
    answers.value = {}
    currentView.value = 'detail'
  } catch (e) {
    console.error(e)
  }
}

async function handleSubmit() {
  if (!currentQ.value) return
  const answerList = currentQ.value.questions.map(q => ({
    questionId: q.id,
    answer: answers.value[q.id] || ''
  })).filter(a => a.answer)
  if (answerList.length === 0) {
    showToast('请回答至少一道题')
    return
  }
  try {
    const res = await submitAssessmentApi({ questionnaireId: currentQ.value.id, answers: answerList })
    showToast('提交成功')
    currentView.value = 'result'
  } catch (e) {
    console.error(e)
  }
}

async function loadResults() {
  try {
    const res = await listAssessmentResultsApi({ pageNum: 1, pageSize: 20 })
    results.value = res.list || []
    currentView.value = 'result'
  } catch (e) {
    console.error(e)
  }
}
</script>

<template>
  <div class="assess-page">
    <van-nav-bar :title="currentView === 'list' ? '健康评测' : currentView === 'detail' ? '评测问卷' : currentView === 'submit' ? '提交答卷' : '我的评测'" left-arrow @click-left="$router.back()" />

    <!-- 问卷列表 -->
    <div v-if="currentView === 'list'" class="list">
      <van-empty v-if="questionnaires.length === 0" description="暂无可用问卷" />
      <van-card v-for="q in questionnaires" :key="q.id" :title="q.title" :desc="q.description" @click="loadDetail(q.id)">
        <template #footer>
          <van-button size="small" type="primary">开始评测</van-button>
        </template>
      </van-card>
      <van-button block @click="loadResults" style="margin:12px">查看我的评测历史</van-button>
    </div>

    <!-- 问卷详情 -->
    <div v-if="currentView === 'detail'" class="detail">
      <van-divider content-position="left">{{ currentQ?.title }}</van-divider>
      <van-cell-group v-for="q in currentQ?.questions" :key="q.id" title="">
        <div class="q-title">{{ q.content }}</div>
        <van-radio-group v-if="q.type === 'SINGLE'" v-model="answers[q.id]" direction="horizontal">
          <van-radio v-for="opt in q.options" :key="opt" :name="opt">{{ opt }}</van-radio>
        </van-radio-group>
        <van-checkbox-group v-else-if="q.type === 'MULTIPLE'" v-model="answers[q.id]" direction="horizontal">
          <van-checkbox v-for="opt in q.options" :key="opt" :name="opt">{{ opt }}</van-checkbox>
        </van-checkbox-group>
        <van-field v-else v-model="answers[q.id]" type="textarea" placeholder="请输入您的答案" />
      </van-cell-group>
      <van-button type="primary" block @click="handleSubmit" style="margin:16px">提交答卷</van-button>
    </div>

    <!-- 评测历史 -->
    <div v-if="currentView === 'result'" class="result">
      <van-empty v-if="results.length === 0" description="暂无评测记录" />
      <van-cell v-for="r in results" :key="r.id" :title="r.questionnaireTitle" :label="`AI评分: ${r.aiScore}分`">
        <template #right-icon>
          <van-tag type="primary">{{ r.createTime?.slice(0, 10) }}</van-tag>
        </template>
      </van-cell>
      <van-button block @click="currentView = 'list'" style="margin:12px">返回问卷列表</van-button>
    </div>
  </div>
</template>

<style scoped>
.assess-page { min-height: 100vh; background: #f7f8fa; }
.list { padding: 12px; }
.detail { padding: 12px; }
.q-title { padding: 12px 0; font-weight: bold; }
.result { padding: 12px; }
</style>