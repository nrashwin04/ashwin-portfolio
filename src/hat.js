// Red band center and rotation in degrees, in 192 x 224 cell coordinates.
const bands = [
  [95,77,0], [96,73,0], [95,71,0], [95,74,0], [95,82,0], [96,80,0], [95,77,0], [95,74,0],
  [95,77,0], [95,75,0], [95,75,0], [95,76,0], [98,76,0], [98,77,0], [95,77,0], [95,77,0],
  [117,89,9], [117,82,9], [120,80,9], [114,77,9], [116,87,9], [117,81,9], [120,78,9], [114,77,9],
  [84,79,0], [82,80,0], [82,81,0], [86,84,0], [88,88,0], [89,90,0], [90,96,0], [90,100,12],
  [95,77,0], [96,81,1], [95,82,0], [95,86,1], [95,99,0], [95,108,0], [72,123,-19], [50,150,-37],
  [131,153,37], [120,126,17], [90,119,-4], [88,93,-7], [101,95,0], [96,80,0], [96,72,0], [95,77,1],
  [95,77,0], [95,73,0], [101,80,0], [88,84,-7], [90,119,-4], [120,122,17], [130,148,37], [131,153,37],
  [102,64,12], [99,68,15], [98,71,19], [99,68,15], [102,64,12], [105,59,8], [106,56,4], [105,59,8],
  [96,66,0], [96,73,0], [101,95,0], [88,93,-7], [101,95,0], [95,82,0], [96,73,0], [95,77,0],
  [94,77,0], [95,75,0], [95,75,0], [96,76,0], [98,76,0], [98,77,0], [95,77,0], [95,77,0]
]

// Draw behind the hair and hands. The stepped arc curls inward at each ear.
export function wrapBrim(ctx, frame) {
  const [x,y,angle] = bands[frame]
  ctx.save()
  ctx.globalCompositeOperation = 'destination-over'
  ctx.translate(x,y)
  ctx.rotate(angle * Math.PI / 180)
  for (const side of [-1,1]) {
    ctx.save()
    ctx.scale(side,1)
    // Use a continuous outline so rotation cannot open seams between pixels.
    for (const [color,offset] of [['#241323',3],['#a25a28',0]]) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(53,11)
      for (let i=0; i<11; i++) {
        const edge = 53 - 2*i
        const bottom = 19 + Math.round(1.6*i - .06*i*i) + offset
        ctx.lineTo(edge,bottom)
        ctx.lineTo(edge-2,bottom)
      }
      ctx.lineTo(31,11)
      ctx.fill()
    }
    ctx.restore()
  }
  ctx.restore()
}

// The intro uses a half-size copy of running cells 16–23.
export function wrapRunner(runner) {
  const strip = document.createElement('canvas')
  strip.width = 768
  strip.height = 112
  const ctx = strip.getContext('2d')
  ctx.scale(.5,.5)
  for (let i=0; i<8; i++) {
    wrapBrim(ctx,16+i)
    ctx.translate(192,0)
  }
  runner.style.backgroundImage = "url('/runner.png'),url(" + strip.toDataURL() + ")"
}
