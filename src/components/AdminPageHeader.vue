<script setup>
defineProps({
  title: { type: String, default: '' },
  desc: { type: String, default: '' },
  stats: { type: Array, default: () => [] }
})

const todayStr = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })
</script>

<template>
  <!-- 日期栏 -->
  <div class="page-header">
    <div></div>
    <div class="page-date">{{ todayStr }}</div>
  </div>
</template>

<style scoped>
.page-header {
  display: flex;
  justify-content: flex-end;
  padding: 16px 20px;
  background: #fff;
  border-bottom: 1px solid #f0ebe0;
}
.page-date {
  font-size: 12px;
  color: #c9c0ae;
  letter-spacing: 1px;
}
</style>
