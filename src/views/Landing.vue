<template>
  <div class="landing">
    <!-- ========== 顶部导航 ========== -->
    <header class="nav" :class="{ 'scrolled': scrolled }">
      <div class="nav-inner">
        <div class="brand" @click="scrollTop">
          <div class="brand-logo">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 12l4-4 3 3 4-5 5 5v7H3z" fill="#c8a86b"/>
              <path d="M3 12h18M3 12v7h18v-7"/>
            </svg>
          </div>
          <div class="brand-text">
            <span class="brand-name">颐锦康养·养老院</span>
            <span class="brand-sub">YIJIN ELDERCARE</span>
          </div>
        </div>
        <nav class="menu">
          <a href="#home" class="menu-item">首页</a>
          <a href="#about" class="menu-item">关于我们</a>
          <a href="#services" class="menu-item">服务体系</a>
          <a href="#gallery" class="menu-item">园区环境</a>
          <a href="#contact" class="menu-item">联系我们</a>
        </nav>
        <div class="nav-actions">
          <button class="btn-login" @click="$router.push('/login')">登录</button>
          <button class="btn-register" @click="$router.push('/register')">注册体验</button>
        </div>
      </div>
    </header>

    <!-- ========== Hero 主视觉 ========== -->
    <section id="home" class="hero">
      <div class="hero-bg">
        <div class="hero-orbs"></div>
      </div>
      <div class="hero-inner">
        <div class="hero-text">
          <div class="hero-eyebrow">AI · 智慧养老社区</div>
          <h1 class="hero-title">用科技守护<br/>每一位长辈的<span class="gold">健康与尊严</span></h1>
          <p class="hero-sub">颐锦康养·养老院，依托 AI 健康管理、智能照护与温暖人文关怀，
            为长者打造安全、舒适、有尊严的晚年生活。</p>
          <div class="hero-cta">
            <button class="btn-primary" @click="$router.push('/register')">立即注册体验</button>
            <a href="#about" class="btn-outline">了解更多</a>
          </div>
          <div class="hero-stats">
            <div class="stat"><b>1200+</b><span>已服务长者</span></div>
            <div class="stat"><b>98.6%</b><span>家属满意度</span></div>
            <div class="stat"><b>30+</b><span>健康服务项目</span></div>
          </div>
        </div>
        <!-- 粒子文字 -->
        <div class="hero-particles">
          <ParticleText text="木木" :fontSize="240" color="#d9ca98" :gap="8" />
        </div>
      </div>
    </section>

    <!-- ========== 关于我们 ========== -->
    <section id="about" class="section about">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">ABOUT US</span>
          <h2>我们的智能养老院</h2>
          <p>一家融合 AI 科技与人文关怀的智慧养老社区</p>
        </div>
        <div class="about-grid">
          <div class="about-visual">
            <div class="visual-main">
              <div class="img-placeholder" style="background-image:url('/images/community_4.jpg');background-size:cover;background-position:center">
              </div>
            </div>
            <div class="visual-card">智慧养老 · 安稳贴心</div>
          </div>
          <div class="about-content">
            <h3>颐锦康养·养老院</h3>
            <p>坐落于城市之畔、绿意环绕之中，颐锦康养·养老院是一所集「健康管理、智能照护、文化娱乐、生活照料」于一体的智慧养老社区。我们坚信，科技的温度在于"以人为本"。</p>
            <ul class="feature-list">
              <li><i class="dot"></i><b>AI 健康助手</b> — 7×24 小时智能健康咨询与评测</li>
              <li><i class="dot"></i><b>全周期健康档案</b> — 血压、血糖、心率等数据持续追踪</li>
              <li><i class="dot"></i><b>智慧安防与照护</b> — 异常预警、一键呼叫、亲情互联</li>
              <li><i class="dot"></i><b>温馨生活社区</b> — 丰富活动、志趣相投的邻里时光</li>
            </ul>
            <button class="btn-primary" @click="$router.push('/register')">加入我们</button>
          </div>
        </div>
      </div>
    </section>

    <!-- ========== 服务体系 ========== -->
    <section id="services" class="section services">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">OUR SERVICES</span>
          <h2>全方位服务体系</h2>
          <p>从健康到生活，涵盖长者的每一个需求</p>
        </div>
        <div class="services-grid">
          <div class="service-card" v-for="s in services" :key="s.title">
            <div class="s-icon">{{ s.icon }}</div>
            <h3>{{ s.title }}</h3>
            <p>{{ s.desc }}</p>
            <span class="s-more">了解更多 →</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ========== 园区环境 ========== -->
    <section id="gallery" class="section gallery">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">OUR CAMPUS</span>
          <h2>园区环境</h2>
          <p>四季如画，安全适老</p>
        </div>
        <div class="gallery-grid">
          <div class="g-item g-item-lg" v-for="(g, i) in gallery" :key="i" :class="{ 'g-item-lg': i === 0 }">
            <div class="img-placeholder dark" :style="{ backgroundImage: `url('${g.img}')`, backgroundSize: 'cover', backgroundPosition: 'center' }">
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ========== 联系我们 / 页脚 ========== -->
    <footer id="contact" class="footer">
      <div class="container">
        <div class="footer-grid">
          <div class="f-about">
            <div class="brand">
              <div class="brand-logo">🏠</div>
              <div class="brand-text">
                <span class="brand-name">颐锦康养·养老院</span>
                <span class="brand-sub">YIJIN ELDERCARE</span>
              </div>
            </div>
            <p>让每一位长者拥有健康、安心、有尊严的晚年。</p>
          </div>
          <div class="f-col">
            <h4>快速入口</h4>
            <a href="#home">首页</a>
            <a href="#about">关于我们</a>
            <a href="#services">服务体系</a>
          </div>
          <div class="f-col">
            <h4>平台服务</h4>
            <a @click="$router.push('/login')">会员登录</a>
            <a @click="$router.push('/register')">注册成为会员</a>
          </div>
          <div class="f-col">
            <h4>联系我们</h4>
            <p>地址：××市××区颐养路1号</p>
            <p>电话：400-888-8888</p>
          </div>
        </div>
        <div class="footer-bottom">© 2026 颐锦康养·养老院 · 蜀ICP备00000000号</div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import ParticleText from '@/components/ParticleText.vue'

const scrolled = ref(false)
let timer = null

const services = [
  { icon: '❤️', title: 'AI 健康管理', desc: '血压、血糖、心率等健康数据智能记录与趋势分析，异常及时预警。' },
  { icon: '🩺', title: '健康评测', desc: 'AI 智能健康评测，为长者生成个性化健康建议与干预方案。' },
  { icon: '💬', title: 'AI 健康咨询', desc: '随时随地向 AI 健康助手咨询健康问题，7×24 小时在线陪伴。' },
  { icon: '🏥', title: '体检预约', desc: '自主体检套餐与时段预约，体检报告在线查阅，省心便捷。' },
  { icon: '🎉', title: '社区活动', desc: '丰富的文体活动与节日庆典，让晚年生活充满活力与欢乐。' },
  { icon: '📞', title: '亲情互联', desc: '家人可随时关注长者健康动态，远程关怀零距离。' },
]

const gallery = [
  { label: '园区全景', img: '/images/community_1.jpg' },
  { label: '居室环境', img: '/images/community_4.jpg' },
  { label: '花园庭院', img: '/images/community_3.jpg' },
  { label: '活动中心', img: '/images/community_2.jpg' },
]

function onScroll() {
  scrolled.value = window.scrollY > 40
}
function scrollTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
onMounted(() => {
  window.addEventListener('scroll', onScroll)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<style scoped>
/* ===== 全局 ===== */
.landing { font-family: 'PingFang SC', 'Microsoft YaHei', -apple-system, sans-serif; color: #2d2a26; overflow-x: hidden; }
.container { max-width: 1200px; margin: 0 auto; padding: 0 24px; }
.gold { color: #c8a86b; }

/* ===== 导航 ===== */
.nav { position: fixed; top: 0; left: 0; right: 0; z-index: 100; transition: all .3s; background: transparent; }
.nav.scrolled { background: rgba(255,255,255,.96); box-shadow: 0 2px 20px rgba(0,0,0,.06); }
.nav-inner { max-width: 1200px; margin: 0 auto; padding: 16px 24px; display: flex; align-items: center; justify-content: space-between; }
.brand { display: flex; align-items: center; gap: 10px; cursor: pointer; }
.brand-logo { width: 42px; height: 42px; border-radius: 12px; background: #2d2a26; color: #c8a86b; display: flex; align-items: center; justify-content: center; }
.brand-text { display: flex; flex-direction: column; line-height: 1.2; }
.brand-name { font-size: 18px; font-weight: 700; color: #2d2a26; }
.brand-sub { font-size: 11px; letter-spacing: 2px; color: #a99f8e; }
.menu { display: flex; gap: 34px; }
.menu-item { color: #4a443c; font-size: 15px; text-decoration: none; transition: color .2s; position: relative; }
.menu-item:hover { color: #c8a86b; }
.nav-actions { display: flex; gap: 12px; }
.btn-login { padding: 9px 22px; border-radius: 30px; background: transparent; border: 1.5px solid #c8a86b; color: #c8a86b; font-size: 14px; cursor: pointer; transition: all .2s; }
.btn-login:hover { background: #c8a86b; color: #fff; }
.btn-register { padding: 9px 22px; border-radius: 30px; background: linear-gradient(135deg,#c8a86b,#b08d4f); border: none; color: #fff; font-size: 14px; cursor: pointer; box-shadow: 0 6px 20px rgba(200,168,107,.35); transition: all .2s; }
.btn-register:hover { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(200,168,107,.45); }

/* ===== Hero ===== */
.hero { position: relative; min-height: 100vh; display: flex; align-items: center; background: linear-gradient(160deg,#f7f2e9 0%,#efe6d6 100%); overflow: hidden; }
.hero-bg { position: absolute; inset: 0; }
.hero-orbs { position: absolute; inset: 0;
  background:
    radial-gradient(circle at 78% 30%, rgba(200,168,107,.28), transparent 42%),
    radial-gradient(circle at 20% 75%, rgba(200,168,107,.16), transparent 40%); }
.hero-inner { width: 100%; max-width: 1200px; margin: 0 auto; padding: 140px 24px 80px; z-index: 2; display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center; }
.hero-text { max-width: 640px; }
.hero-particles { position: relative; height: 420px; border-radius: 24px; overflow: hidden; }
.hero-eyebrow { display: inline-flex; align-items: center; gap: 8px; color: #b08d4f; font-weight: 600; letter-spacing: 3px; font-size: 13px; padding: 8px 18px; border: 1px solid rgba(200,168,107,.5); border-radius: 30px; background: rgba(255,255,255,.5); }
.hero-title { font-size: 54px; font-weight: 800; line-height: 1.2; margin: 24px 0; color: #2d2a26; }
.hero-sub { font-size: 18px; line-height: 1.8; color: #6b6458; max-width: 520px; }
.hero-cta { display: flex; gap: 16px; margin-top: 36px; }
.btn-primary { padding: 14px 34px; border-radius: 40px; background: linear-gradient(135deg,#c8a86b,#a98645); border: none; color: #fff; font-size: 16px; cursor: pointer; box-shadow: 0 8px 26px rgba(200,168,107,.4); transition: all .25s; }
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(200,168,107,.5); }
.btn-outline { padding: 13px 34px; border-radius: 40px; background: transparent; border: 1.5px solid #c8a86b; color: #b08d4f; font-size: 16px; cursor: pointer; text-decoration: none; text-align: center; transition: all .25s; }
.btn-outline:hover { background: #c8a86b; color: #fff; }
.hero-stats { display: flex; gap: 48px; margin-top: 56px; }
.stat b { display: block; font-size: 34px; color: #b08d4f; font-weight: 800; }
.stat span { font-size: 14px; color: #8a8170; }

/* ===== 通用 section ===== */
.section { padding: 100px 0; }
.section-head { text-align: center; max-width: 640px; margin: 0 auto 56px; }
.eyebrow { color: #b08d4f; font-weight: 600; letter-spacing: 3px; font-size: 13px; }
.section-head h2 { font-size: 36px; font-weight: 800; color: #2d2a26; margin: 14px 0 10px; }
.section-head p { color: #8a8170; font-size: 16px; }

/* ===== 关于我们 ===== */
.about { background: #fff; }
.about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center; }
.about-visual { position: relative; }
.visual-main { border-radius: 20px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,.12); }
.img-placeholder { height: 400px; background-size: cover; background-position: center; }
.img-placeholder.dark { background-image: url('/images/community_1.jpg'); }
.visual-card { position: absolute; bottom: -24px; left: 24px; background: #fff; padding: 16px 22px; border-radius: 14px; box-shadow: 0 12px 30px rgba(0,0,0,.12); font-size: 15px; font-weight: 600; color: #2d2a26; }
.about-content h3 { font-size: 26px; font-weight: 700; margin-bottom: 16px; }
.about-content p { color: #6b6458; line-height: 1.9; margin-bottom: 24px; }
.feature-list { list-style: none; padding: 0; margin-bottom: 36px; }
.feature-list li { display: flex; align-items: center; gap: 12px; padding: 10px 0; color: #4a443c; font-size: 15px; }
.feature-list b { color: #2d2a26; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: #c8a86b; flex-shrink: 0; }

/* ===== 服务体系 ===== */
.services { background: linear-gradient(180deg,#f7f2e9,#fff); }
.services-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; }
.service-card { background: #fff; border-radius: 18px; padding: 36px 30px; box-shadow: 0 8px 30px rgba(0,0,0,.05); transition: all .3s; border: 1px solid rgba(200,168,107,.15); }
.service-card:hover { transform: translateY(-6px); box-shadow: 0 18px 40px rgba(200,168,107,.2); }
.s-icon { font-size: 40px; margin-bottom: 16px; }
.service-card h3 { font-size: 19px; font-weight: 700; margin-bottom: 10px; }
.service-card p { color: #6b6458; font-size: 14px; line-height: 1.8; }
.s-more { display: inline-block; margin-top: 16px; color: #b08d4f; font-size: 14px; cursor: pointer; }

/* ===== 园区环境 ===== */
.gallery { background: #fff; }
.gallery-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.g-item { border-radius: 16px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,.08); }
.g-item .img-placeholder { height: 240px; font-size: 15px; }
.g-item-lg .img-placeholder { height: 300px; }

/* ===== 页脚 ===== */
.footer { background: #26221d; color: #b8b0a0; padding: 70px 0 30px; }
.footer-grid { display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr; gap: 40px; margin-bottom: 40px; }
.f-about .brand-name { color: #fff; }
.f-about .brand-sub { color: #8a7f6a; }
.f-about p { color: #9b927f; line-height: 1.8; margin-top: 16px; }
.f-col h4 { color: #e8e0d0; font-size: 16px; margin-bottom: 18px; }
.f-col a, .f-col p { display: block; color: #9b927f; font-size: 14px; line-height: 2.2; text-decoration: none; cursor: pointer; }
.f-col a:hover { color: #c8a86b; }
.footer-bottom { border-top: 1px solid rgba(255,255,255,.1); padding-top: 24px; text-align: center; color: #7a7160; font-size: 13px; }

/* ===== 响应式 ===== */
@media (max-width: 900px) {
  .menu { display: none; }
  .about-grid, .services-grid, .gallery-grid { grid-template-columns: 1fr; }
  .hero-title { font-size: 40px; }
  .footer-grid { grid-template-columns: 1fr 1fr; }
  .hero-stats { gap: 28px; }
}
</style>