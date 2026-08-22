<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { showToast, showConfirmDialog } from 'vant'
import { listChatSessionsApi, createChatSessionApi, getChatMessagesApi, deleteChatSessionApi, sendChatMessageStreamApi } from '@/api/member.js'

const sessions = ref([])
const currentSession = ref(null)
const messages = ref([])
const inputMsg = ref('')
const chatLoading = ref(false)
const showHistory = ref(false) // 历史抽屉

// 快捷提问
const QUICK_QUESTIONS = [
  { icon: '🩸', text: '血压多少算正常？' },
  { icon: '😴', text: '最近睡不好怎么改善？' },
  { icon: '🥗', text: '老年人饮食要注意什么？' },
  { icon: '🤸', text: '适合老人的运动有哪些？' },
  { icon: '💊', text: '降压药什么时候吃最好？' },
  { icon: '🫀', text: '心跳快是怎么回事？' }
]

onMounted(() => {
  loadSessions()
})

async function loadSessions() {
  try {
    const res = await listChatSessionsApi()
    sessions.value = res || []
    // 默认打开最近一个对话
    if (sessions.value.length > 0) {
      selectSession(sessions.value[0])
    }
  } catch (e) {
    console.error(e)
  }
}

async function selectSession(session) {
  currentSession.value = session
  messages.value = []
  showHistory.value = false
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

async function sendMessage(text) {
  const msg = (text ?? inputMsg.value).trim()
  if (!msg || !currentSession.value || chatLoading.value) return
  inputMsg.value = ''
  messages.value.push({ role: 'user', message: msg, createTime: new Date().toISOString() })
  chatLoading.value = true
  const idx = messages.value.length
  messages.value.push({ role: 'assistant', message: '', createTime: new Date().toISOString() })
  nextTick(() => scrollBottom())
  try {
    let full = ''
    let receivedAny = false
    const streamApi = sendChatMessageStreamApi(currentSession.value.id, msg, {
      onChunk: (chunk) => {
        receivedAny = true
        full += chunk
        messages.value[idx].message = full
        nextTick(() => scrollBottom())
      },
      onDone: () => {
        const finalMsg = messages.value[idx]
        if (!finalMsg.message || finalMsg.message.length === 0) {
          finalMsg.message = full
        }
      }
    })
    const timer = setTimeout(() => {
      if (!receivedAny && chatLoading.value) {
        messages.value[idx].message = 'AI 正在思考中，请稍候…'
      }
    }, 100000)
    await streamApi
    clearTimeout(timer)
    // 等 10 秒确认真的没有回复再显示失败
    if (!full) {
      await new Promise(r => setTimeout(r, 10000))
      if (!messages.value[idx]?.message?.length) {
        messages.value.splice(idx, 1)
        showToast('AI 暂时无法回复，请换个问题试试')
      }
    }
  } catch (e) {
    console.error(e)
    messages.value.pop()
    showToast('AI回复失败，请重试')
  } finally {
    chatLoading.value = false
    nextTick(() => scrollBottom())
  }
}

function scrollBottom() {
  const el = document.getElementById('chatMessages')
  if (el) el.scrollTop = el.scrollHeight
}

function fmtTime(t) {
  if (!t) return ''
  return t.slice(11, 16)
}

function fmtDate(t) {
  if (!t) return ''
  return t.slice(0, 10)
}

function renderAI(text) {
  if (!text) return ''
  let s = String(text)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  s = s.replace(/^###\s+(.+)$/gm, '<div style="font-size:15px;font-weight:700;color:#2d2a26;margin:6px 0 2px;">$1</div>')
  s = s.replace(/^##\s+(.+)$/gm, '<div style="font-size:15px;font-weight:700;color:#2d2a26;margin:8px 0 2px;">$1</div>')
  s = s.replace(/^#\s+(.+)$/gm, '<div style="font-size:16px;font-weight:700;color:#2d2a26;margin:10px 0 2px;">$1</div>')
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  s = s.replace(/^\s*[-*]\s+/gm, '<br/>&nbsp;&nbsp;•&nbsp;')
  s = s.replace(/^\s*(\d+)\.\s+/gm, '<br/>\n$1.&nbsp;')
  s = s.replace(/\n\s*\n/g, '<br/>')
  s = s.replace(/\n/g, '<br/>')
  return s
}

function firstMessage(session) {
  if (!session?.firstMessage) return session?.sessionName || '新对话'
  const text = session.firstMessage
  return text.length > 28 ? text.slice(0, 28) + '...' : text
}

async function handleDelete(id) {
  try {
    await showConfirmDialog({ title: '删除对话', message: '确定要删除这段对话吗？删除后无法恢复。' })
  } catch (e) { return }
  try {
    await deleteChatSessionApi(id)
    showToast('已删除')
    if (currentSession.value?.id === id) {
      currentSession.value = null
      messages.value = []
    }
    loadSessions()
  } catch (e) {
    console.error(e)
  }
}

function closeHistory() {
  showHistory.value = false
}
</script>

<template>
  <div class="chat-page">
    <!-- 顶部导航 -->
    <van-nav-bar title="AI健康助手" left-arrow @click-left="$router.back()">
      <template #right>
        <van-icon name="orders-o" size="22" color="#e8d9b5" @click="showHistory = true" />
      </template>
    </van-nav-bar>

    <!-- 聊天内容 -->
    <div id="chatMessages" class="messages">
      <!-- 欢迎界面（无消息时） -->
      <div v-if="messages.length === 0 && !chatLoading" class="welcome">
        <div class="wel-title">有什么想知道的？</div>
        <div class="wel-sub">问我关于血压、睡眠、饮食、运动等健康问题</div>
        <div class="wel-questions">
          <div v-for="q in QUICK_QUESTIONS" :key="q.text" class="wel-q" @click="sendMessage(q.text)">
            <span>{{ q.icon }}</span> {{ q.text }}
          </div>
        </div>
      </div>

      <!-- 消息列表 -->
      <div v-for="(m, i) in messages" :key="i" :class="['msg', m.role === 'user' ? 'msg-user' : 'msg-ai']">
        <template v-if="m.role === 'user'">
          <div class="msg-col">
            <div class="msg-content user-bubble">{{ m.message }}</div>
            <div class="msg-time">{{ fmtTime(m.createTime) }}</div>
          </div>
        </template>
        <template v-else>
          <div class="msg-col">
            <div class="msg-content ai-bubble" v-html="renderAI(m.message)"></div>
            <div class="msg-time">{{ fmtTime(m.createTime) }}</div>
          </div>
        </template>
      </div>

      <!-- 加载中 -->
      <div v-if="chatLoading" class="msg msg-ai">
        <div class="msg-col">
          <div class="msg-content ai-bubble typing">
            <span class="dot"></span><span class="dot"></span><span class="dot"></span>
          </div>
        </div>
      </div>
    </div>

    <!-- 输入框 -->
    <div class="input-box">
      <van-field v-model="inputMsg" type="textarea" placeholder="输入健康问题..." rows="2" autosize
        @keyup.enter="sendMessage()">
        <template #button>
          <van-button type="primary" size="small" :disabled="chatLoading" @click="sendMessage()">
            {{ chatLoading ? '…' : '发送' }}
          </van-button>
        </template>
      </van-field>
    </div>

    <!-- ====== 历史抽屉 ====== -->
    <van-popup v-model:show="showHistory" position="right" :style="{ width: '85%', maxWidth: '360px' }" class="history-drawer">
      <div class="drawer-header">
        <span class="drawer-title">对话历史</span>
        <van-icon name="cross" size="20" color="#8a8170" @click="closeHistory" />
      </div>
      
      <!-- 新建按钮 -->
      <van-button type="primary" block round class="new-btn" @click="createNewSession">
        + 新对话
      </van-button>

      <div class="drawer-list">
        <van-empty v-if="sessions.length === 0" description="还没有对话" />
        
        <div 
          v-for="s in sessions" 
          :key="s.id" 
          class="sess-item"
          :class="{ active: currentSession?.id === s.id }"
          @click="selectSession(s)"
        >
          <div class="sess-main">
            <div class="sess-title">{{ s.sessionName || '新对话' }}</div>
            <div class="sess-preview">{{ firstMessage(s) }}</div>
          </div>
          <div class="sess-right">
            <div class="sess-time">{{ fmtDate(s.updateTime || s.createTime) }}</div>
            <van-icon name="delete-o" color="#c8a86b" @click.stop="handleDelete(s.id)" />
          </div>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<style scoped>
.chat-page { 
  background: #f7f4ee; 
  height: calc(100vh - 50px); 
  display: flex; 
  flex-direction: column; 
}

.messages { 
  flex: 1; 
  overflow-y: auto; 
  padding: 14px 12px; 
}

.welcome { text-align: center; padding: 40px 16px; }
.wel-title { font-size: 17px; font-weight: 600; color: #2d2a26; }
.wel-sub { font-size: 13px; color: #8a8170; margin-top: 8px; }
.wel-questions { margin-top: 24px; display: flex; flex-direction: column; gap: 10px; }
.wel-q {
  background: #fff;
  border-radius: 12px;
  padding: 12px 16px;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #4a443c;
  box-shadow: 0 2px 8px rgba(160,130,80,.06);
}
.wel-q:active { background: #f3e6cf; }

.msg { margin-bottom: 12px; display: flex; gap: 8px; }
.msg-user { justify-content: flex-end; }
.msg-col { max-width: 80%; display: flex; flex-direction: column; }
.msg-user .msg-col { align-items: flex-end; }
.msg-content { padding: 12px 16px; border-radius: 16px; line-height: 1.6; font-size: 15px; word-break: break-word; }
.user-bubble { background: linear-gradient(135deg, #c8a86b, #b08d4f); color: #fff; border-top-right-radius: 4px; }
.ai-bubble { background: #fff; color: #333; box-shadow: 0 2px 8px rgba(160,130,80,.08); border-top-left-radius: 4px; white-space: pre-wrap; }
.ai-bubble :deep(strong) { font-weight: 700; }
.msg-time { font-size: 10px; color: #b8ae9c; margin-top: 4px; }

.typing { display: flex; gap: 5px; padding: 14px 16px; }
.typing .dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: #c8a86b; display: inline-block;
  animation: blink 1.2s infinite ease-in-out;
}
.typing .dot:nth-child(2) { animation-delay: .2s; }
.typing .dot:nth-child(3) { animation-delay: .4s; }
@keyframes blink {
  0%, 80%, 100% { opacity: .25; transform: translateY(0); }
  40% { opacity: 1; transform: translateY(-3px); }
}

.input-box { padding: 10px 12px; background: #fff; border-top: 1px solid #f0ebe0; }

/* ====== 历史抽屉 ====== */
.history-drawer {
  display: flex;
  flex-direction: column;
  border-radius: 16px 0 0 16px;
  overflow: hidden;
}
.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0ebe0;
  flex-shrink: 0;
}
.drawer-title { font-size: 16px; font-weight: 600; color: #2d2a26; }
.new-btn {
  margin: 12px 16px 0;
  flex-shrink: 0;
}
.drawer-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px 16px 16px;
}
.sess-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 8px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(160,130,80,.06);
  cursor: pointer;
}
.sess-item.active {
  background: linear-gradient(135deg, #c8a86b, #b08d4f);
  color: #fff;
}
.sess-main { flex: 1; min-width: 0; }
.sess-title { font-size: 14px; font-weight: 600; }
.sess-preview {
  font-size: 12px;
  color: #8a8170;
  margin-top: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sess-item.active .sess-preview { color: rgba(255,255,255,.8); }
.sess-right { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
.sess-time { font-size: 11px; color: #a89e8c; }
.sess-item.active .sess-time { color: rgba(255,255,255,.7); }
</style>
