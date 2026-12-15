// A ribbed tube swept along a trefoil. The small software renderer keeps the
// interaction available on devices where WebGL is disabled.
const { sin, cos, PI, hypot, max, min } = Math
const tau = 2 * PI
const ribs = 212
const radius = 0.775
// Distance along a rib, radius offset, normal tilt, and groove shading
const profile = [
  [0, -.105, -1.4, .12], [.19, -.025, -1.12, .47],
  [.31, -.004, -.62, .92], [.44, 0, -.1, 1],
  [.56, 0, .1, 1], [.69, -.004, .62, .92],
  [.81, -.025, 1.12, .47], [1, -.105, 1.4, .12],
]
const stride = 7

function path(t) {
  return [sin(t) + 2.08*sin(2*t), cos(t) - 2.08*cos(2*t), -1.19*sin(3*t)]
}
const unit = v => {
  const length = hypot(...v)
  return v.map(x => x/length)
}
const cross = ([x,y,z], [u,v,w]) => [y*w-z*v, z*u-x*w, x*v-y*u]

// Approximate ambient occlusion by sampling other sections of the tube.
const samples = Array.from({length: 72}, (_,i) => path(tau*i/72))
function exposure([x,y,z], [a,b,c]) {
  let blocked = 0
  for (const p of samples) {
    const dx = p[0]-x, dy = p[1]-y, dz = p[2]-z
    const facing = a*dx + b*dy + c*dz - radius*.7
    if (facing <= 0) continue
    const d = dx*dx + dy*dy + dz*dz
    blocked += facing / (d*d)
  }
  return .1 + .9*Math.exp(-2.45*blocked)
}

function buildMesh(sides, outline) {
  const count = ribs * sides * outline.length
  const mesh = new Float32Array(count * stride)
  const light = new Float32Array(sides)
  let offset = 0
  for (let i = 0; i < ribs; i++) {
    for (const [step, inset, tilt, shade] of outline) {
      const t = tau * (i + step) / ribs
      const center = path(t)
      const tangent = unit([cos(t)+4.16*cos(2*t), -sin(t)+4.16*sin(2*t), -3.57*cos(3*t)])
      const normal = unit(cross(tangent, [0,0,1]))
      const binormal = cross(tangent, normal)
      for (let j = 0; j < sides; j++) {
        const s = sin(tau*j/sides), c = cos(tau*j/sides)
        const radial = normal.map((n,k) => n*c + binormal[k]*s)
        if (step === 0) light[j] = exposure(center, radial)
        for (let k = 0; k < 3; k++) {
          mesh[offset + k] = center[k] + radial[k]*(radius+inset)
          mesh[offset + k + 3] = radial[k]*cos(tilt) + tangent[k]*sin(tilt)
        }
        mesh[offset + 6] = shade*light[j]
        offset += stride
      }
    }
  }
  return { mesh, sides, rows: outline.length, projected: new Float32Array(count*4) }
}

// Map light intensity to yellow enamel, from dark grooves to pale highlights.
// Pack once so the rasterizer only needs a lookup for each visible pixel.
const colors = new Uint32Array(256)
const stops = [
  [0, 12, 9, 2], [5, 50, 33, 2], [10, 110, 75, 0],
  [18, 169, 121, 0], [40, 234, 183, 0], [70, 255, 218, 17],
  [130, 255, 234, 90], [200, 255, 248, 193], [255, 255, 255, 245],
]
for (let i = 1; i < stops.length; i++) {
  const from = stops[i-1], to = stops[i]
  for (let level = from[0]; level <= to[0]; level++) {
    const t = (level-from[0])/(to[0]-from[0])
    const channel = k => Math.round(from[k] + t*(to[k]-from[k]))
    colors[level] = 0xff000000 | channel(3) << 16 | channel(2) << 8 | channel(1)
  }
}

// Orthographic projection and studio highlights.
function project(mesh, vertices, size, pitch, yaw, roll) {
  const a = cos(pitch), b = sin(pitch), c = cos(yaw), d = sin(yaw)
  const e = cos(roll), f = sin(roll)
  const scale = size / 8.18
  for (let i = 0, j = 0; i < mesh.length; i += stride, j += 4) {
    const x = mesh[i]*e - mesh[i+1]*f, y = mesh[i]*f + mesh[i+1]*e
    const z = mesh[i+2]*c - x*d
    vertices[j] = size/2 + scale*(x*c + mesh[i+2]*d)
    vertices[j+1] = size/2 - scale*(y*a - z*b)
    vertices[j+2] = y*b + z*a
    const u = mesh[i+3]*e - mesh[i+4]*f, v = mesh[i+3]*f + mesh[i+4]*e
    const w = mesh[i+5]*c - u*d
    const nx = u*c + mesh[i+5]*d, ny = v*a - w*b, nz = v*b + w*a
    const key = max(0, -.48*nx + .76*ny + .44*nz)
    const strip = max(0, -.34*nx + .55*ny + .763*nz)
    const rim = max(0, .82*nx + .44*ny + .36*nz)
    const bounce = max(0, .08*nx - .94*ny + .33*nz)
    const shine = (strip*strip*strip)**2, edge = rim*rim*rim, fill = bounce*bounce*bounce
    vertices[j+3] = 3 + mesh[i+6] * (11 + 59*key**2 + 143*shine*shine*shine + 122*(edge**2)**2 + 36*fill*fill*fill)
  }
}

// Barycentric interpolation of light and depth across front-facing triangles.
function triangle(v, a, b, c, depth, pixels, size) {
  const x = v[a], y = v[a+1]
  const ux = v[b]-x, uy = v[b+1]-y, vx = v[c]-x, vy = v[c+1]-y
  const area = ux*vy - uy*vx
  if (area >= -0.0001) return
  const left = max(0, Math.ceil(min(x,v[b],v[c])))
  const right = min(size-1, max(x,v[b],v[c]))
  const top = max(0, Math.ceil(min(y,v[b+1],v[c+1])))
  const bottom = min(size-1, max(y,v[b+1],v[c+1]))
  const du = vy/area, dv = -uy/area
  for (let py = top; py <= bottom; py++) {
    let u = (left-x)*du - (py-y)*vx/area
    let t = (left-x)*dv + (py-y)*ux/area
    let index = py*size + left
    for (let px = left; px <= right; px++, index++, u += du, t += dv) {
      const r = 1-u-t
      if (u < -1e-6 || t < -1e-6 || r < -1e-6) continue
      const z = v[a+2]*r + v[b+2]*u + v[c+2]*t
      if (z <= depth[index]) continue
      depth[index] = z
      const value = Math.round(v[a+3]*r + v[b+3]*u + v[c+3]*t)
      pixels[index] = colors[min(255, value)]
    }
  }
}

export function initKnot(canvas) {
  const ctx = canvas.getContext('2d')
  const full = buildMesh(64, profile)
  // Use a lighter mesh in motion, then supersample at rest.
  const quick = buildMesh(32, profile.filter((_,i) => i !== 1 && i !== 6))
  const initial = { pitch: -.02, yaw: .15 }
  let {pitch, yaw} = initial
  let renderFrame, animationFrame, drag, depth, data, pixels, settle
  let lastAnimation, resumeTimer
  let visible = false
  let introducing = !!document.querySelector('.splash:not([hidden])')
  const motion = document.querySelector('#motion')
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let paused = reduceMotion.matches

  function render(preview) {
    const {mesh, projected, sides, rows} = preview ? quick : full
    const size = preview ? min(800, Math.ceil(canvas.clientWidth*1.6)) : min(1800, Math.ceil(canvas.clientWidth*2.8))
    if (!data || data.width !== size) {
      canvas.width = canvas.height = size
      data = ctx.createImageData(size, size)
      pixels = new Uint32Array(data.data.buffer)
      depth = new Float32Array(size*size)
    }
    pixels.fill(0)
    depth.fill(-Infinity)
    project(mesh, projected, size, pitch, yaw, -.43)
    const row = 4*sides
    for (let i = 0; i < ribs*rows-1; i++) {
      if ((i+1)%rows === 0) continue
      for (let j = 0; j < sides; j++) {
        const a = i*row + j*4, b = i*row + (j+1)%sides*4
        triangle(projected, a, b, a+row, depth, pixels, size)
        triangle(projected, b, b+row, a+row, depth, pixels, size)
      }
    }
    ctx.putImageData(data, 0, 0)
  }

  function animate(timestamp) {
    const delta = timestamp - lastAnimation
    if (delta >= 32) {
      yaw += min(delta, 64) * .00022
      render(true)
      lastAnimation = timestamp
    }
    animationFrame = requestAnimationFrame(animate)
  }

  function syncMotion(delay = 0) {
    cancelAnimationFrame(animationFrame)
    clearTimeout(resumeTimer)
    if (introducing || paused || drag || !visible || document.hidden) return
    if (delay) {
      resumeTimer = setTimeout(syncMotion, delay)
      return
    }
    clearTimeout(settle)
    lastAnimation = performance.now()
    animationFrame = requestAnimationFrame(animate)
  }

  function setPaused(value) {
    paused = value
    motion.classList.toggle('paused', paused)
    motion.title = paused ? 'Play rotation' : 'Pause rotation'
    motion.setAttribute('aria-label', motion.title)
    syncMotion()
    if (paused && visible) render(false)
  }

  function schedule() {
    syncMotion(900)
    cancelAnimationFrame(renderFrame)
    clearTimeout(settle)
    renderFrame = requestAnimationFrame(() => render(true))
    settle = setTimeout(() => render(false), 150)
  }

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    canvas.setPointerCapture(event.pointerId)
    drag = {x: event.clientX, y: event.clientY, pitch, yaw}
    syncMotion()
  })
  canvas.addEventListener('pointermove', event => {
    if (!drag || !canvas.hasPointerCapture(event.pointerId)) return
    const speed = 5 / canvas.clientWidth
    pitch = drag.pitch + (event.clientY-drag.y)*speed
    yaw = drag.yaw + (event.clientX-drag.x)*speed
    schedule()
  })
  canvas.addEventListener('lostpointercapture', () => {
    drag = null
    syncMotion(500)
  })
  function reset() {
    pitch = initial.pitch
    yaw = initial.yaw
    schedule()
  }
  canvas.addEventListener('dblclick', reset)
  canvas.addEventListener('keydown', event => {
    switch (event.key) {
      case 'ArrowLeft': yaw -= .15; break
      case 'ArrowRight': yaw += .15; break
      case 'ArrowUp': pitch -= .15; break
      case 'ArrowDown': pitch += .15; break
      case 'Home': event.preventDefault(); reset(); return
      default: return
    }
    event.preventDefault()
    schedule()
  })
  document.querySelector('#reset').addEventListener('click', reset)
  motion.addEventListener('click', () => setPaused(!paused))
  reduceMotion.addEventListener('change', event => setPaused(event.matches))
  document.addEventListener('visibilitychange', () => syncMotion())
  document.addEventListener('introend', () => {
    introducing = false
    syncMotion()
  }, {once: true})
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    syncMotion()
  }).observe(canvas)
  new ResizeObserver(() => render(!paused)).observe(canvas)
  setPaused(paused)
}
