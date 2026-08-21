<script setup>
import { ref, onMounted, computed } from 'vue'
import { showToast, showConfirmDialog } from 'vant'
import { listMessagesApi, getMessageApi, markAllReadApi, getUnreadCountApi, deleteMessageApi } from '@/api/member.js'

const activeTab = ref('all') // all / unread
const messages = ref([])
const unreadCount = ref(0)
const loading = ref(false)
const finished = ref(false)
const pageNum = ref(1)
const pageSize = 10
const totalCount = ref(0)
// 详情
const showDetail = ref(false)
const detailLoading = ref(false)
const currentMsg = ref(null)

const TYPE_META = {
  APPOINTMENT: { icon: '🏥', label: '预约提醒' },
  ACTIVITY: { icon: '🎉', label: '活动通知' },
  SYSTEM: { icon: '📢', label: '系统消息' }
}
function typeMeta(t) {
  return TYPE_META[t] || { icon: '📩', label: '系统消息' }
}

onMounted(() => {
  loadFirstPage()
  loadUnread()
})

async function loadUnread() {
  try {
    const count = await getUnreadCountApi()
    unreadCount.value = count
  } catch (e) {
    console.error(e)
  }
}

// 按钮式分页
async function loadFirstPage() {
  pageNum.value = 1
  messages.value = []
  loading.value = true
  try {
    const res = await listMessagesApi({ pageNum: 1, pageSize })
    messages.value = res.list || []
    totalCount.value = res.total ?? messages.value.length
    finished.value = (res.list || []).length < pageSize
  } catch (e) {
    console.error(e)
    finished.value = true
  } finally {
    loading.value = false
  }
}

async function loadMore() {
  if (loading.value || finished.value) return
  loading.value = true
  const next = pageNum.value + 1
  try {
    const res = await listMessagesApi({ pageNum: next, pageSize })
    const list = res.list || []
    messages.value = messages.value.concat(list)
    totalCount.value = res.total ?? totalCount.value
    finished.value = list.length < pageSize
    pageNum.value = next
  } catch (e) {
    console.error(e)
    finished.value = true
  } finally {
    loading.value = false
  }
}

// 展示列表（全部 or 未读过滤）
const shown = computed(() => {
  if (activeTab.value === 'all') return messages.value
  return messages.value.filter(m => !m.isRead)
})

// 详情
async function openDetail(m) {
  showDetail.value = true
  detailLoading.value = true
  currentMsg.value = null
  try {
    const res = await getMessageApi(m.id)
    currentMsg.value = res
    // 后端 getDetail 已自动标记已读，这里同步本地状态（红点消失）
    if (m.isRead === 0) {
      m.isRead = 1
      loadUnread()
    }
  } catch (e) {
    console.error(e)
    showToast('消息加载失败')
  } finally {
    detailLoading.value = false
  }
}

async function handleReadAll() {
  try {
    await markAllReadApi()
    showToast('已全部标为已读')
    messages.value.forEach(m => m.isRead = 1)
    unreadCount.value = 0
  } catch (e) {
    console.error(e)
  }
}

async function handleDelete(id) {
  try {
    await showConfirmDialog({ title: '删除消息', message: '确定要删除这条消息吗？' })
  } catch (e) {
    return
  }
  try {
    await deleteMessageApi(id)
    showToast('已删除')
    messages.value = messages.value.filter(m => m.id !== id)
    if (currentMsg.value?.id === id) showDetail.value = false
    loadUnread()
  } catch (e) {
    console.error(e)
  }
}

function fmtTime(t) {
  if (!t) return ''
  return t.slice(0, 16).replace('T', ' ')
}
</script>

<template>
  <div class="msg-page">
    <van-nav-bar title="消息中心" left-arrow @click-left="$router.back()">
      <template #right>
        <span class="nav-readall" @click="handleReadAll">全部已读</span>
      </template>
    </van-nav-bar>

    <!-- 顶部介绍卡 -->
    <div class="intro-card">
      <div class="intro-icon">🔔</div>
      <div class="intro-text">
        <div class="intro-title">消息中心</div>
        <div class="intro-desc">
          预约通知、活动提醒、系统消息都在这里
        </div>
      </div>
      <div class="unread-badge" v-if="unreadCount > 0">{{ unreadCount }} 条未读</div>
    </div>

    <!-- Tab -->
    <van-tabs v-model:active="activeTab" color="#b08d4f" title-active-color="#b08d4f" class="tabs">
      <van-tab title="全部" name="all" @click="shown"></van-tab>
      <van-tab :title="`未读${unreadCount ? `(${unreadCount})` : ''}`" name="unread"></van-tab>
    </van-tabs>

    <div class="col">
      <van-empty v-if="finished && messages.length === 0" description="暂无消息" />
      <van-empty v-else-if="activeTab === 'unread' && shown.length === 0" description="没有未读消息 🎉" />

      <div class="msg-card" v-for="m in shown" :key="m.id" @click="openDetail(m)">
        <div class="msg-left" :class="['msg-icon', typeMeta(m.type).cls]">
          {{ typeMeta(m.type).icon }}
        </div>
        <div class="msg-main">
          <div class="msg-title-line">
            <span class="msg-title">{{ m.title }}</span>
            <span class="msg-dot" v-if="!m.isRead"></span>
          </div>
          <div class="msg-meta">
            <span class="msg-type">{{ typeMeta(m.type).label }}</span>
            <span class="msg-time">{{ fmtTime(m.createTime) }}</span>
          </div>
        </div>
        <van-icon name="delete-o" color="#c8a86b" class="msg-del" @click.stop="handleDelete(m.id)" />
      </div>

      <!-- 底部：展示更多 -->
      <div class="list-footer" v-if="messages.length && activeTab === 'all'">
        <van-button v-if="!finished" plain type="primary" round block
          :loading="loading" loading-text="加载中..." @click="loadMore">
          展示更多
        </van-button>
        <div v-else class="no-more">— 没有更多了 —</div>
      </div>
    </div>

    <!-- 消息详情弹窗 -->
    <van-popup v-model:show="showDetail" position="bottom" round :style="{ maxHeight: '80%' }">
      <div class="detail-panel" v-if="currentMsg">
        <div class="detail-head">
          <span class="detail-icon">{{ typeMeta(currentMsg.type).icon }}</span>
          <div class="detail-title-wrap">
            <div class="detail-title">{{ currentMsg.title }}</div>
            <div class="detail-time">{{ fmtTime(currentMsg.createTime) }}</div>
          </div>
        </div>
        <van-loading v-if="detailLoading" style="text-align:center;padding:30px">加载中...</van-loading>
        <div v-else>
          <div class="detail-content">{{ currentMsg.content }}</div>
          <div class="detail-actions">
            <van-button plain type="danger" round block @click="handleDelete(currentMsg.id)">
              删除消息
            </van-button>
          </div>
        </div>
        <van-button plain block round style="margin:8px 16px 16px" @click="showDetail = false">关闭</van-button>
      </div>
    </van-popup>
  </div>
</template>

<style scoped>
.msg-page { background: #f7f4ee; min-height: 100vh; padding-bottom: 30px; }
.nav-readall { color: #b08d4f; font-size: 13px; }

/* 介绍卡 */
.intro-card {
  margin: 12px; border-radius: 16px; padding: 16px; display: flex; gap: 12px; align-items: center;
  background: linear-gradient(135deg, #2d2a26, #4a443c); color: #fff; position: relative;
}
.intro-icon { font-size: 30px; }
.intro-text { flex: 1; }
.intro-title { font-size: 16px; font-weight: 700; }
.intro-desc { font-size: 12px; color: rgba(255,255,255,.65); margin-top: 4px; }
.unread-badge {
  font-size: 11px; background: rgba(200,168,107,.25); color: #e8d9b5;
  padding: 4px 12px; border-radius: 20px; flex-shrink: 0;
}

.tabs { background: #fff; }
.col { padding: 12px; }

/* 消息卡片 */
.msg-card {
  background: #fff; border-radius: 14px; padding: 13px 14px; margin-bottom: 10px; cursor: pointer;
  display: flex; align-items: center; gap: 12px; box-shadow: 0 4px 14px rgba(160,130,80,.07);
}
.msg-icon {
  width: 42px; height: 42px; border-radius: 12px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center; font-size: 20px;
}
.msg-icon.appointment { background: #f3e6cf; }
.msg-icon.activity { background: #eae0ca; }
.msg-icon.system { background: #ece6dc; }
.msg-main { flex: 1; min-width: 0; }
.msg-title-line { display: flex; align-items: center; gap: 6px; }
.msg-title { font-size: 14px; font-weight: 600; color: #2d2a26; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.msg-dot { width: 8px; height: 8px; border-radius: 50%; background: #e07a5f; flex-shrink: 0; }
.msg-meta { display: flex; gap: 8px; align-items: center; margin-top: 5px; }
.msg-type { font-size: 11px; color: #b08d4f; background: #faf6ee; padding: 2px 8px; border-radius: 20px; }
.msg-time { font-size: 11px; color: #a89e8c; }
.msg-del { font-size: 17px; }

.list-footer { padding: 4px 12px 20px; }
.no-more { text-align: center; color: #a89e8c; font-size: 12px; padding: 8px 0; }

/* 详情 */
.detail-panel { padding: 16px 0 8px; }
.detail-head { display: flex; gap: 12px; align-items: center; padding: 0 16px 12px; }
.detail-icon { font-size: 30px; }
.detail-title-wrap { flex: 1; }
.detail-title { font-size: 17px; font-weight: 700; color: #2d2a26; }
.detail-time { font-size: 11px; color: #a89e8c; margin-top: 4px; }
.detail-content {
  margin: 0 16px; background: #faf6ee; border-radius: 12px; padding: 14px;
  font-size: 14px; color: #4a443c; line-height: 1.8; white-space: pre-wrap;
}
.detail-actions { padding: 16px 16px 4px; }
</style>
