<template>
  <!-- 会员端响应式布局：
       手机(<768px): 内容全屏
       PC(>=768px): 内容居中成卡片(带背景+阴影)，像平板视口 -->
  <div class="frame">
    <div class="screen">
      <div class="page">
        <router-view />
      </div>
      <!-- 底部导航：所有会员端子页面共享，吸底不消失（:fixed=false 在 PC 卡片内吸底） -->
      <van-tabbar :fixed="false" route active-color="#b08d4f" inactive-color="#8a8170" class="bottom-nav">
        <van-tabbar-item icon="wap-home-o" to="/home/index">首页</van-tabbar-item>
        <van-tabbar-item icon="shield-o" to="/home/health">健康</van-tabbar-item>
        <van-tabbar-item icon="chat-o" to="/home/chat">AI助手</van-tabbar-item>
        <van-tabbar-item icon="user-o" to="/home/profile">我的</van-tabbar-item>
      </van-tabbar>
    </div>
  </div>
</template>

<script setup>
// 会员端统一布局容器（网页+PC响应式 + 共享底部导航）
</script>

<style scoped>
/* 手机：全屏 */
.frame { min-height: 100vh; background: #f7f4ee; }
.screen { min-height: 100vh; background: #f7f4ee; display: flex; flex-direction: column; }
.page { flex: 1; width: 100%; display: flex; flex-direction: column; }

/* 底部导航吸底（在 screen 弹性列底部） */
.bottom-nav { flex-shrink: 0; }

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
