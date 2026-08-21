<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  text: { type: String, default: '木木' },
  fontSize: { type: Number, default: 240 },
  particleSize: { type: Number, default: 2 },
  gap: { type: Number, default: 6 },
  color: { type: String, default: '#d9ca98' },
  offsetRatio: { type: Number, default: 2/3 }, // 第二个字符向下偏移比例
  mouseRadius: { type: Number, default: 80 },
  rotationSpeed: { type: Number, default: 0.3 }
})

const canvasRef = ref(null)
let ctx = null
let particles = []
let animationId = null
let mouseX = -1000
let mouseY = -1000
let time = 0

class Particle {
  constructor(x, y, targetX, targetY, color) {
    this.x = x
    this.y = y
    this.targetX = targetX
    this.targetY = targetY
    this.color = color
    this.size = props.particleSize
    this.phase = Math.random() * Math.PI * 2
    this.vx = 0
    this.vy = 0
  }

  update() {
    const dx = mouseX - this.x
    const dy = mouseY - this.y
    const dist = Math.sqrt(dx * dx + dy * dy)
    
    if (dist < props.mouseRadius && dist > 0) {
      const force = (1 - dist / props.mouseRadius) * 2
      
      const tangentX = -dy / dist
      const tangentY = dx / dist
      
      this.vx += tangentX * force * props.rotationSpeed
      this.vy += tangentY * force * props.rotationSpeed
      
      this.vx -= (dx / dist) * force * 0.05
      this.vy -= (dy / dist) * force * 0.05
    }

    this.vx += (this.targetX - this.x) * 0.015
    this.vy += (this.targetY - this.y) * 0.015

    this.vy += Math.sin(time * 0.0003 + this.phase) * 0.01
    this.vx += Math.cos(time * 0.0002 + this.phase) * 0.005

    this.vx *= 0.88
    this.vy *= 0.88

    this.x += this.vx
    this.y += this.vy
  }

  draw(ctx) {
    ctx.fillStyle = this.color
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
    ctx.fill()
  }
}

function initParticles() {
  const canvas = canvasRef.value
  if (!canvas) return
  
  ctx = canvas.getContext('2d')
  
  const container = canvas.parentElement
  const rect = container.getBoundingClientRect()
  
  canvas.width = rect.width
  canvas.height = rect.height
  
  const w = canvas.width
  const h = canvas.height
  
  // 离屏 canvas 采样文字
  const offscreen = document.createElement('canvas')
  offscreen.width = w
  offscreen.height = h
  const offCtx = offscreen.getContext('2d')
  
  const fonts = [
    `bold ${props.fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`,
    `bold ${props.fontSize}px "Arial Black", "Helvetica Neue", sans-serif`,
    `bold ${props.fontSize}px "SimHei", "Microsoft YaHei", sans-serif`
  ]
  
  let success = false
  for (const font of fonts) {
    offCtx.clearRect(0, 0, w, h)
    offCtx.fillStyle = '#ffffff'
    offCtx.font = font
    offCtx.textAlign = 'center'
    offCtx.textBaseline = 'middle'
    
    // 两个"木"横排，第二个向下偏移
    const centerY = h / 2
    const offsetX = props.fontSize * 0.4 // 两个字的间距
    const offsetY = props.fontSize * props.offsetRatio // 第二个字下移
    
    // 第一个"木"在左边中心
    offCtx.fillText('木', w / 2 - offsetX, centerY)
    // 第二个"木"在右边，但往下移
    offCtx.fillText('木', w / 2 + offsetX, centerY + offsetY)
    
    const imageData = offCtx.getImageData(0, 0, w, h).data
    let hasWhite = false
    for (let i = 3; i < imageData.length; i += 4) {
      if (imageData[i] > 128) { hasWhite = true; break }
    }
    if (hasWhite) { success = true; break }
  }
  
  if (!success) {
    console.error('Text rendering failed')
    return
  }
  
  const imageData = offCtx.getImageData(0, 0, w, h).data
  particles = []
  
  for (let y = 0; y < h; y += props.gap) {
    for (let x = 0; x < w; x += props.gap) {
      const index = (y * w + x) * 4
      if (imageData[index + 3] > 128) {
        particles.push(new Particle(
          x + (Math.random() - 0.5) * 10,
          y + (Math.random() - 0.5) * 10,
          x, y,
          props.color
        ))
      }
    }
  }
}

function animate() {
  if (!ctx || !canvasRef.value) return
  
  const canvas = canvasRef.value
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  
  time = Date.now()
  
  particles.forEach(p => {
    p.update()
    p.draw(ctx)
  })
  
  animationId = requestAnimationFrame(animate)
}

function handleMouseMove(e) {
  const canvas = canvasRef.value
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  mouseX = e.clientX - rect.left
  mouseY = e.clientY - rect.top
}

function handleMouseLeave() {
  mouseX = -1000
  mouseY = -1000
}

onMounted(() => {
  setTimeout(() => {
    initParticles()
    animate()
  }, 150)
  window.addEventListener('mousemove', handleMouseMove)
  canvasRef.value?.addEventListener('mouseleave', handleMouseLeave)
  
  let resizeTimer
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => {
      cancelAnimationFrame(animationId)
      initParticles()
      animate()
    }, 300)
  })
})

onBeforeUnmount(() => {
  cancelAnimationFrame(animationId)
  window.removeEventListener('mousemove', handleMouseMove)
})
</script>

<template>
  <canvas 
    ref="canvasRef" 
    class="particle-canvas"
    @mouseleave="handleMouseLeave"
  />
</template>

<style scoped>
.particle-canvas {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
