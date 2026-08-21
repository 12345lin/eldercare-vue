<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

// 主题色:给粒子/光晕上色,会员端暖金、管理端科技蓝
const props = defineProps({
  accent: { type: String, default: '#c8a86b' },
  accent2: { type: String, default: '#2d2a26' }
})

const canvasRef = ref(null)
let ctx = null
let raf = 0
let w = 0
let h = 0
let particles = []
const DPR = Math.min(window.devicePixelRatio || 1, 2)

function hexToRgba(hex, a) {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `rgba(${r},${g},${b},${a})`
}

function resize() {
  const c = canvasRef.value
  w = c.clientWidth; h = c.clientHeight
  c.width = w * DPR; c.height = h * DPR
  ctx = c.getContext('2d')
  ctx.scale(DPR, DPR)
  initParticles()
}

function initParticles() {
  const count = Math.min(90, Math.floor((w * h) / 16000))
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.6,
    vy: (Math.random() - 0.5) * 0.6,
    r: Math.random() * 2 + 1
  }))
}

function draw() {
  ctx.clearRect(0, 0, w, h)
  const linkDist = 130

  // 画点
  particles.forEach(p => {
    p.x += p.vx; p.y += p.vy
    if (p.x < 0 || p.x > w) p.vx *= -1
    if (p.y < 0 || p.y > h) p.vy *= -1
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
    ctx.fillStyle = hexToRgba(props.accent, 0.55)
    ctx.fill()
  })

  // 画连线
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i], b = particles[j]
      const dx = a.x - b.x, dy = a.y - b.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < linkDist) {
        const alpha = (1 - dist / linkDist) * 0.35
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.strokeStyle = hexToRgba(props.accent, alpha)
        ctx.lineWidth = 1
        ctx.stroke()
      }
    }
  }

  raf = requestAnimationFrame(draw)
}

function onResize() { resize() }
function onVisibility() {
  if (document.hidden) cancelAnimationFrame(raf)
  else draw()
}

onMounted(() => {
  resize()
  draw()
  window.addEventListener('resize', onResize)
  document.addEventListener('visibilitychange', onVisibility)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', onResize)
  document.removeEventListener('visibilitychange', onVisibility)
})
</script>

<template>
  <div class="particle-bg">
    <canvas ref="canvasRef" class="particle-canvas"></canvas>
    <div class="glow glow-1" :style="{ background: `radial-gradient(circle, ${accent}33, transparent 65%)` }"></div>
    <div class="glow glow-2" :style="{ background: `radial-gradient(circle, ${accent2}55, transparent 60%)` }"></div>
    <div class="vignette"></div>
  </div>
</template>

<style scoped>
.particle-bg {
  position: fixed; inset: 0; z-index: 0; overflow: hidden;
  background: linear-gradient(160deg, #2a201b 0%, #33261c 45%, #3a2c1f 100%);
}
.particle-canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.glow { position: absolute; border-radius: 50%; filter: blur(40px); }
.glow-1 { width: 420px; height: 420px; top: -120px; right: -80px; }
.glow-2 { width: 360px; height: 360px; bottom: -100px; left: -60px; }
.vignette {
  position: absolute; inset: 0;
  background: radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.35) 100%);
}
</style>
