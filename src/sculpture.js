import { createParticleModels } from './particles.js'

export function initSculpture(canvas) {
  const { particles, phase, period, names } = createParticleModels()
  const ctx = canvas.getContext('2d')
  document.addEventListener("themechange", draw)
  const motion = document.querySelector('#motion')
  const shape = document.querySelector('#shape')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const start = Math.max(0,names.indexOf('Signal Prism')) * period
  let time = start, yaw = 0, pitch = 0
  let drag = null, pointer = null, visible = false, paused = reduced.matches
  let previous = 0, frame = 0

  function draw() {
    const { width, height } = canvas
    const scale = Math.min(width * .442, height * .47)
    ctx.clearRect(0, 0, width, height)
    ctx.save()
    ctx.translate(width / 2, height / 2)
    ctx.scale(scale, scale)
    const lightMode = document.documentElement.dataset.theme !== "dark"
    particles(ctx, time, yaw, pitch, pointer, lightMode ? "#bd7900" : "#ffda11", scale, lightMode ? "#28251e" : "#f1f7ff")
    ctx.restore()
    const name = names[phase(time)]
    if (shape.firstElementChild.textContent !== name) {
      shape.firstElementChild.textContent = name
    }
  }

  function animate(now) {
    const elapsed = now - previous
    if (elapsed >= 30) {
      time += Math.min(elapsed, 100) / 1000
      previous = now
      draw()
    }
    frame = requestAnimationFrame(animate)
  }

  function syncMotion() {
    cancelAnimationFrame(frame)
    if (paused || drag || !visible || document.hidden || document.querySelector('.splash:not([hidden])')) return
    previous = performance.now()
    frame = requestAnimationFrame(animate)
  }

  function setPaused(value) {
    paused = value
    pointer = null
    motion.classList.toggle('paused', paused)
    motion.title = paused ? 'Play animation' : 'Pause animation'
    motion.setAttribute('aria-label', motion.title)
    syncMotion()
    if (visible) draw()
  }

  function reset() {
    time = start
    yaw = pitch = 0
    pointer = null
    draw()
  }
  shape.addEventListener('click', () => {
    time = ((phase(time) + 1) % names.length) * period
    draw()
  })
  document.querySelector('#reset').addEventListener('click', reset)
  motion.addEventListener('click', () => setPaused(!paused))
  canvas.addEventListener('dblclick', reset)
  canvas.addEventListener('keydown', event => {
    switch (event.key) {
      case 'ArrowLeft': yaw -= .16; break
      case 'ArrowRight': yaw += .16; break
      case 'ArrowUp': pitch += .16; break
      case 'ArrowDown': pitch -= .16; break
      case 'Home': reset(); break
      default: return
    }
    event.preventDefault()
    draw()
  })
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    canvas.setPointerCapture(event.pointerId)
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw, pitch }
    pointer = null
    syncMotion()
  })
  canvas.addEventListener('pointermove', event => {
    if (!event.isPrimary) return
    const rect = canvas.getBoundingClientRect()
    if (drag && event.pointerId === drag.id) {
      const gain = 4.8 / rect.height
      yaw = drag.yaw + (event.clientX - drag.x) * gain
      pitch = drag.pitch - (event.clientY - drag.y) * gain
      draw()
    } else if (!paused && event.pointerType !== 'touch') {
      const scale = Math.min(rect.width * .442, rect.height * .47)
      pointer = {
        x: (event.clientX - rect.left - rect.width / 2) / scale,
        y: (event.clientY - rect.top - rect.height / 2) / scale,
        power: 1
      }
    }
  })
  canvas.addEventListener('pointerleave', () => { pointer = null })
  canvas.addEventListener('lostpointercapture', event => {
    if (drag?.id !== event.pointerId) return
    drag = null
    syncMotion()
  })
  function fit() {
    if (!canvas.clientWidth || !canvas.clientHeight) return
    const ratio = Math.min(2, Math.max(1.5, devicePixelRatio))
    canvas.width = Math.round(canvas.clientWidth * ratio)
    canvas.height = Math.round(canvas.clientHeight * ratio)
    draw()
  }
  fit()
  new ResizeObserver(fit).observe(canvas)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) fit()
    syncMotion()
  }).observe(canvas)
  reduced.addEventListener('change', event => setPaused(event.matches))
  document.addEventListener('visibilitychange', syncMotion)
  document.addEventListener('introend', () => { fit(); syncMotion() }, { once: true })
  setPaused(paused)
}
