// Original line illustrations for the four project covers.
const { sin, cos, exp, PI } = Math
const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('')
const line = (points, opacity = 1, width = 1) =>
  `<path d="M${points}" fill="none" opacity="${opacity}" stroke-width="${width}"/>`

function landscape() {
  return repeat(47, j => {
    const y = j * 4.2 + 117
    const contour = repeat(121, i => {
      const x = i/120
      const peak = (center, spread) => exp(-(((x-center)/spread)**2))
      const height = 137*peak(.42+.06*sin(j*.15),.13) + 85*peak(.68,.1) + 55*peak(.17,.1)
      const ridge = height*(.82 + .13*sin(17*x+j*.18) + .06*cos(59*x-j*.2))
      return `${i*5} ${(y-ridge*exp(-(((j-14)/18)**2))).toFixed(1)} `
    })
    return line(contour, .48+.48*sin(j/48*PI), 1.35)
  })
}

function scan() {
  const half = repeat(20, i => {
    const path = repeat(181, j => {
      const t = 2*PI*j/180
      const inset = i * 2.4
      const noise = 3*sin(11*t+i*.23) + 5*cos(6*t+i*.35) + 3*sin(9*t)
      const x = 60+(54-inset+noise)*cos(t) + 8*sin(2*t)
      const y = (119-inset*1.8+noise)*sin(t)
      return `${x.toFixed(1)} ${y.toFixed(1)} `
    })
    return line(path+'Z',1-i/28,1.45)
  })
  return `<g transform="translate(300 150)">${half}<g transform="scale(-1 1)">${half}</g></g>`
}

function waterfall() {
  const values = [149, -104, 80, -68, -51, 39, 33, -25]
  const axes = repeat(11, i => line(`${100+i*40} 30v240`,.23))
  let x = 212
  return axes + values.map((delta, i) => {
    const y = 40 + i*28
    const direction = Math.sign(delta)
    const bar = `<path d="M${x} ${y}h${delta-10*direction}l${10*direction} 10 ${-10*direction} 10H${x}Z" fill="${delta>0?'currentColor':'none'}"/>`
    x += delta
    return bar + line(`${x} ${y+20}v8`,.6)
  }).join('')
}

function digits() {
  return repeat(3, i => {
    const d = ['M12 14 L76 8 L20 120', 'M8 37 Q20 -8 55 6 C103 25 42 86 3 115 L77 110', 'M16 0 Q0 65 6 67 L84 49 M69 6 L51 120'][i]
    return `<g transform="translate(${115+i*140} 88)"><path d="${d}" fill="none" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" opacity="${i===1?1:.38}"/></g>`
  }) + line('227 80V52h28 M345 52h28v28 M227 220v28h28 M345 248h28v-28',1,2)
}

for (const [selector, draw] of Object.entries({terrain:landscape, field:scan, bars:waterfall, digits})) {
  document.querySelector('.'+selector).innerHTML = `<svg viewBox="0 0 600 300" stroke="currentColor">${draw()}</svg>`
}
