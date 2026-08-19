<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { showToast } from 'vant'
import { listChatSessionsApi, createChatSessionApi, getChatMessagesApi, sendChatMessageApi, deleteChatSessionApi } from '@/api/member.js'

const sessions = ref([])
const currentSession = ref(null)
const messages = ref([])
const inputMsg = ref('')
const chatLoading = ref(false)
const showSessionList = ref(true)

onMounted(() => {
  loadSessions()
})

async function loadSessions() {
  try {
    const res = await listChatSessionsApi()
    sessions.value = res || []
  } catch (e) {
    console.error(e)
  }
}

async function selectSession(session) {
  currentSession.value = session
  showSessionList.value = false
  chatLoading.value = true
  try {
    const res = await getChatMessagesApi(session.id)
    messages.value = res || []
    nextTick(() => scrollBottom())
  } catch (e) {
    console.error(e)
  } finally {
    chatLoading.value = false
  }
}

async function createNewSession() {
  try {
    const id = await createChatSessionApi({ sessionName: '新对话' })
    await loadSessions()
    const newSession = sessions.value.find(s => s.id === id)
    if (newSession) selectSession(newSession)
  } catch (e) {
    console.error(e)
  }
}

async function sendMessage() {
  if (!inputMsg.value.trim() || !currentSession.value) return
  const msg = inputMsg.value.trim()
  inputMsg.value = ''
  messages.value.push({ role: 'user', content: msg, createTime: new Date().toISOString() })
  chatLoading.value = true
  try {
    const aiReply = await sendChatMessageApi(currentSession.value.id, { message: msg })
    messages.value.push({ role: 'assistant', content: aiReply, createTime: new Date().toISOString() })
  } catch (e) {
    console.error(e)
    showToast('AI回复失败')
  } finally {
    chatLoading.value = false
    nextTick(() => scrollBottom())
  }
}

function scrollBottom() {
  const el = document.getElementById('chatMessages')
  if (el) el.scrollTop = el.scrollHeight
}

async function handleDelete(id) {
  try {
    await deleteChatSessionApi(id)
    showToast('已删除')
    loadSessions()
  } catch (e) {
    console.error(e)
  }
}
</script>

<template>
  <div class="chat-page">
    <van-nav-bar title="AI健康助手" left-arrow @click-left="showSessionList ? $router.back() : (showSessionList = true)" />

    <!-- 会话列表 -->
    <div v-if="showSessionList" class="session-list">
      <van-button type="primary" block @click="createNewSession" style="margin:12px">+ 新建对话</van-button>
      <van-empty v-if="sessions.length === 0" description="暂无对话" />
      <van-cell v-for="s in sessions" :key="s.id" :title="s.sessionName" is-link @click="selectSession(s)">
        <template #right-icon>
          <van-icon name="delete-o" color="#ee0a24" @click.stop="handleDelete(s.id)" />
        </template>
      </van-cell>
    </div>

    <!-- 聊天界面 -->
    <div v-else class="chat">
      <div id="chatMessages" class="messages">
        <van-loading v-if="chatLoading" size="20px" style="text-align:center;padding:20px">AI思考中...</van-loading>
        <div v-for="(m, i) in messages" :key="i" :class="['msg', m.role === 'user' ? 'msg-user' : 'msg-ai']">
          <div class="msg-content">{{ m.content }}</div>
        </div>
      </div>
      <div class="input-box">
        <van-field v-model="inputMsg" type="textarea" placeholder="输入健康问题..." rows="2" autosize>
          <template #button>
            <van-button type="primary" size="small" @click="sendMessage">发送</van-button>
          </template>
        </van-field>
      </div>
    </div>
  </div>
</template>

<style scoped>
.chat-page { min-height: 100vh; background: #f7f8fa; }
.session-list { padding: 12px; }
.chat { display: flex; flex-direction: column; height: calc(100vh - 50px); }
.messages { flex: 1; overflow-y: auto; padding: 12px; }
.msg { margin-bottom: 12px; max-width: 80%; }
.msg-user { margin-left: auto; text-align: right; }
.msg-ai { margin-right: auto; }
.msg-content { display: inline-block; padding: 10px 14px; border-radius: 12px; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,0.1); }
.msg-user .msg-content { background: linear-gradient(135deg, #667eea, #764ba2); color: #fff; }
.input-box { padding: 12px; background: #fff; border-top: 1px solid #eee; }
</style>