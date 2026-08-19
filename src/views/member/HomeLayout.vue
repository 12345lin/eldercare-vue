<template>
  <!-- 会员端响应式布局：
       手机(<768px): 内容全屏
       PC(>=768px): 内容居中成卡片(带背景+阴影)，像平板视口 -->
  <div class="frame">
    <div class="screen">
      <router-view />
    </div>
  </div>
</template>

<script setup>
// 会员端统一布局容器（实现网页+PC响应式）
</script>

<style scoped>
/* 手机：全屏 */
.frame { min-height: 100vh; background: #f7f4ee; }
.screen { min-height: 100vh; background: #f7f4ee; }

/* PC：居中成卡片 */
@media (min-width: 768px) {
  .frame {
    background:
      radial-gradient(circle at 20% 20%, rgba(200,168,107,.15), transparent 45%),
      radial-gradient(circle at 80% 80%, rgba(200,168,107,.12), transparent 45%),
      linear-gradient(160deg,#f7f2e9,#efe4d2);
    padding: 40px 24px;
    display: flex; align-items: flex-start; justify-content: center;
  }
  .screen {
    width: 100%;
    max-width: 780px;   /* 居中卡片宽度 */
    min-height: calc(100vh - 80px);
    background: #fff;
    border-radius: 24px;
    box-shadow: 0 30px 80px rgba(120,90,40,.18);
    overflow: hidden;
  }
}
</style>