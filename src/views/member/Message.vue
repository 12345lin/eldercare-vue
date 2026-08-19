<script setup>
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { listMessagesApi, markReadApi, markAllReadApi, getUnreadCountApi } from '@/api/member.js'

const messages = ref([])
const unreadCount = ref(0)
const loading = ref(false)

onMounted(() => {
  loadData()
})

async function loadData() {
  loading.value = true
  try {
    const res = await listMessagesApi({ pageNum: 1, pageSize: 20 })
    messages.value = res.list || []
    const count = await getUnreadCountApi()
    unreadCount.value = count
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

async function handleRead(id) {
  try {
    await markReadApi(id)
    loadData()
  } catch (e) {
    console.error(e)
  }
}

async function handleReadAll() {
  try {
    await markAllReadApi()
    showToast('已全部标为已读')
    loadData()
  } catch (e) {
    console.error(e)
  }
}
</script>

<template>
  <div class="message-page">
    <van-nav-bar title="站内消息">
      <template #right>
        <van-button size="small" type="primary" @click="handleReadAll">全部已读</van-button>
      </template>
    </van-nav-bar>

    <van-badge :count="unreadCount" :offset="[-10, 0]" style="position:absolute;top:12px;right:12px">
      <van-icon name="bell" size="24" color="#667eea" />
    </van-badge>

    <van-list v-model:loading="loading" :finished="messages.length === 0" loading-text="加载中..." finished-text="没有更多了">
      <van-cell v-for="m in messages" :key="m.id" :title="m.title" :label="m.content" :class="{ 'unread': !m.isRead }" is-link @click="handleRead(m.id)">
        <template #icon>
          <van-tag :type="m.isRead ? 'default' : 'primary'">{{ m.isRead ? '已读' : '未读' }}</van-tag>
        </template>
        <template #right-icon>
          <span class="time">{{ m.createTime?.slice(0, 16) }}</span>
        </template>
      </van-cell>
    </van-list>
  </div>
</template>

<style scoped>
.message-page { min-height: 100vh; background: #f7f8fa; position: relative; }
.unread { background: #f0f4ff; }
.time { font-size: 12px; color: #999; }
</style>