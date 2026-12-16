// Project covers share a 600 × 300 drawing area and the site's accent color.
const { sin, cos, exp, PI } = Math
const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('')
const line = (points, opacity = 1, width = 1) =>
  `<path d="M${points}" fill="none" opacity="${opacity}" stroke-width="${width}"/>`

function flood() {
  const hills = repeat(22, j => {
    const y = j * 4.2 + 117
    const contour = repeat(121, i => {
      const x = i/120
      const peak = (center, spread) => exp(-(((x-center)/spread)**2))
      const height = 137*peak(.42+.06*sin(j*.15),.13) + 85*peak(.68,.1) + 55*peak(.17,.1)
      const ridge = height*(.82 + .13*sin(17*x+j*.18) + .06*cos(59*x-j*.2))
      return `${i*5} ${(y-ridge*exp(-(((j-14)/18)**2))).toFixed(1)} `
    })
    return line(contour, .32+.42*sin(j/22*PI), 1.35)
  })
  const house = `<g fill="var(--paper)" stroke-width="2.5" stroke-linejoin="round">
    <path d="M256 207v-55l54-45h100l54 45v55"/>
    <path d="M244 157l66-56h102l66 56H376l-66-56"/>
    <path d="M364 157v50M291 207v-40h36v40M309 167v40M291 184h36M387 207v-34h52v34M413 173v34M387 190h52"/>
    ${repeat(10, i => line(`${320+i*9} 107l51 44`, .6, 1.4))}
    <path d="M390 123V84h20v51l-20-12Z"/>
  </g>`
  const water = repeat(16, i => {
    const wave = repeat(13, () => 'q12.5 -7 25 0t25 0')
    return line(`${-50+i*3} ${205+i*7}${wave}`, 1-i*.045, 1.8)
  })
  return hills + house + water
}

function scanScale() {
  const ticks = repeat(21, i => line(`115 ${50+i*10}h${i%5 ? 8 : 20}`, i%5 ? .4 : .85, 1.5))
  const side = ticks + line('115 50v200M149 150h24M161 138v24', .65, 1.5)
  return side + `<g transform="translate(600 0) scale(-1 1)">${side}</g>`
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

function documents() {
  const pages = repeat(3, i => `<g transform="translate(${105+i*14} ${36+i*11})" opacity="${.25+i*.375}">
    <path d="M0 0H108L144 36V193H0Z M108 0V36H144" fill="var(--paper)" stroke-width="2"/>
  </g>`)
  const lines = repeat(9, i => line(`156 ${115+i*14}h${[95,72,100,89,49,96,78,94,55][i]}`, i===3 || i===4 ? 1 : .46, 4))
  return pages + lines + `
    <path d="M156 87h59" stroke-width="8"/>
    <path d="M148 148h106v32H148Z" fill="currentColor" fill-opacity=".15"/>
    <path d="M254 164C325 164 298 113 360 113" stroke-width="2" stroke-dasharray="5 5" fill="none"/>
    <path d="M348 72h132q16 0 16 16v78q0 16-16 16h-78l-40 31v-31h-14q-16 0-16-16V88q0-16 16-16Z" fill="var(--paper)" stroke-width="2.5"/>
    ${repeat(3, i => `<circle cx="${384+i*30}" cy="127" r="6" fill="currentColor"/>`)}`
}

function investigation() {
  const code = repeat(12, i => {
    const indent = [0,1,1,2,2,3,2,1,1,2,1,0][i]
    const y = 49+i*18
    return line(`108 ${y}h9M${139+indent*21} ${y}h${40+i*17%67}m9 0h${74+i*31%88}`, .25+.12*(i%4), 5)
  })
  return code + `<g fill="var(--paper)" stroke-width="3" stroke-linecap="round">
    <path d="M415 176l80 72q10 10-3 21t-21-1l-74-77Z"/>
    <circle cx="365" cy="124" r="88"/>
    <circle cx="365" cy="124" r="79" opacity=".55" stroke-width="1.5"/>
    <path d="M341 116h-12l-11-12M341 134h-27M341 152h-12l-9 13M389 116h12l11-12M389 134h27M389 152h12l9 13M357 90l-9-13M373 90l9-13"/>
    <path d="M349 107a16 16 0 0 1 32 0M340 107h50v38a25 25 0 0 1-50 0ZM365 120v50" fill="currentColor" fill-opacity=".18"/>
  </g>`
}

function support() {
  return `<g stroke-width="3" stroke-linejoin="round" fill="var(--paper)">
    <rect x="124" y="71" width="309" height="164" rx="10"/>
    <path d="M127 231l105-88m194 86L325 143M127 75l138 96q13 9 26 0L430 75" fill="none"/>
    <circle cx="427" cy="192" r="58"/>
    <circle cx="427" cy="192" r="48" fill="currentColor" fill-opacity=".12" stroke-width="1"/>
    ${line('401 192l18 18 35-38',1,7)}
  </g>`
}

function incidents() {
  const grid = repeat(6,i => line(`62 ${50+i*40}h476`,.24))
  const trace = repeat(120,i => {
    const spike = (center, spread) => exp(-(((i-center)/spread)**2))
    const value = 198+9*sin(i*2.6)+11*cos(i*.6)-144*spike(69,4)-64*spike(82,5)
    return `${62+i*4} ${value.toFixed(1)} `
  })
  return grid + `<path d="M62 118h476" stroke-dasharray="7 6" opacity=".7"/>
    <path d="M318 50h48v200h-48Z" fill="currentColor" opacity=".1"/>`
    + line(trace,1,3) + '<circle cx="338" cy="54" r="18" fill="none" stroke-width="2"/>'
}

function research() {
  const sources = repeat(3, i => {
    const y = 62 + i*88
    return line(`161 ${y}C244 ${y} 205 150 300 150`, .8, 2)
      + `<circle cx="135" cy="${y}" r="26" fill="none" stroke-width="2"/>
         <ellipse cx="135" cy="${y}" rx="11" ry="26" fill="none" stroke-width="1.5"/>`
      + line(`109 ${y}h52m-47-14h42m0 28h-42`,.8,1.5)
  })
  return sources + `<circle cx="264" cy="150" r="6" fill="currentColor"/>
    <path d="M300 46H428L474 92V254H300Z M428 46V92H474" fill="none" stroke-width="2.5"/>
    ${line('323 88h72',1,8)}
    ${repeat(7, i => line(`323 ${118+17*i}h${[126,101,119,63,124,98,70][i]}`,i===2 || i===5 ? 1 : .46,4))}`
}

const covers = {terrain:flood, scan:scanScale, bars:waterfall, documents, investigation, support, incidents, research}
for (const [selector, draw] of Object.entries(covers)) {
  document.querySelector('.art.'+selector).insertAdjacentHTML('beforeend',
    `<svg viewBox="0 0 600 300" stroke="currentColor">${draw()}</svg>`)
}
