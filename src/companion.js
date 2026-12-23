import { wrapBrim, wrapRunner } from './hat.js'
import { themePoses, searchFrames, glareFrames, reactionMs } from './theme-poses.js'
import { extendAtlas } from './extend-atlas.js'
export function initCompanion(){
const menu = document.querySelector('#menu')
const nav = document.querySelector('#nav')
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open)
  moveMenu(open)
}
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded')!=='true'))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
const $=id=>document.getElementById(id), clock=()=>performance.now(), reduce=matchMedia('(prefers-reduced-motion: reduce)')
const atlas=new Image(), frames=[]
const ctx=id=>$(id).getContext('2d'), sprite=ctx('bodySprite'),face=ctx('face'),pull=ctx('puller')
const term=$('term'),feed=$('feed'),say=$('say'),buddy=$('buddy'),cmd=$('cmd')
let start=clock(),taps=0,hit=-1e6,death=-1,mode='wave',blinkAt=0,modeAt=start,hideTimer,transition=null,blocks=[],dust=[],lastFrame=0
const clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>clamp(x)**2*(3-2*clamp(x)),pick=a=>a[Math.floor(Math.random()*a.length)]
function pose(name){mode=name;modeAt=clock()}
function bubble(message,link='',label='',hp=-1,ms=3100){
 clearTimeout(hideTimer);say.replaceChildren(message);say.hidden=false
 if(link){const a=document.createElement('a');a.href=link;a.target='_blank';a.rel='noopener';a.textContent=label+' ↗';say.append(a)}
 if(hp>=0){let hearts=document.createElement('em');hearts.textContent='♥'.repeat(hp)+'♡'.repeat(5-hp);hearts.setAttribute('aria-label',hp+' of 5 hearts');say.append(hearts)}
 layout();hideTimer=setTimeout(()=>say.hidden=true,ms)
}
const gh='https://github.com/nrashwin04',li='https://www.linkedin.com/in/nrashwin'
let hat=true,drag=null,ignoreClick=0,positioned=false,activity=0,seated=0,standAt=0,serial=0,quote=0
const pal=$('pal'),target=$('target'),fly=$('fly'),mail='mailto:ashwinsalil004@gmail.com'
const phrases=[
 ['Hey! I’m pocket-sized Ashwin.'],
 ['Curious about my code?',gh,'Explore GitHub'],
 ['Let’s connect!',li,'Find me on LinkedIn'],
 ['Try dragging the dots into an eye.'],
 ['Careful with the hat!'],
 ['Got a project idea?',mail,'Email me'],
 ['Hold my hoodie and move me around.'],
 ['Try skills in the terminal.'],
 ['Found a bug?',mail,'Tell me about it'],
 ['Want to build something together?',li,'Say hi on LinkedIn'],
 ['My code is an open book.',gh,'See my repos'],
 ['I’m here for the neural networks.']]
for (const card of document.querySelectorAll('#projects article[data-reaction]')) {
  let hoverTimer, lastTouch = 0
  function reactToProject() {
    clearTimeout(hoverTimer)
    if (sleep || taps>5 || death >= 0 || drag || term.open) return
    bubble(card.dataset.reaction, '', '', -1, 4300)
  }
  card.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') hoverTimer = setTimeout(reactToProject, 500)
  })
  card.addEventListener('pointerleave', () => clearTimeout(hoverTimer))
  card.querySelector('h3 a').addEventListener('focus', event => {
    if (event.target.matches(':focus-visible')) reactToProject()
  })
  const art = card.querySelector('.art')
  art.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') {
      lastTouch = performance.now()
      reactToProject()
    }
  })
  art.addEventListener('click', () => {
    if (performance.now() - lastTouch > 800) reactToProject()
  })
}
function layout(){
 let r=buddy.getBoundingClientRect()
 say.style.right=Math.min(0,r.right-say.offsetWidth-8)+'px'
 say.style.setProperty("--tail",Math.max(10,Math.min(say.offsetWidth-20,r.width/2+parseFloat(say.style.right)-7))+"px")
 say.style.top=r.top<say.offsetHeight+16?'calc(100% + 8px)':'auto'
 say.style.bottom=say.style.top==='auto'?'calc(100% + 8px)':'auto'
 say.classList.toggle('below',say.style.top!=='auto')
}
function place(x,y){
 positioned=true
 let w=buddy.offsetWidth,h=buddy.offsetHeight
 x=Math.max(0,Math.min(innerWidth-w,x));y=Math.max(0,Math.min(innerHeight-h-4,y))
 Object.assign(pal.style,{left:Math.round(x)+'px',top:Math.round(y)+'px',right:'auto',bottom:'auto'})
 Object.assign(target.style,{left:(x+w*.18)+'px',top:(y+h*.91)+'px',width:w*.64+'px'})
}
window.addEventListener('resize',()=>{if(positioned){let r=pal.getBoundingClientRect();place(r.left,r.top)}layout()})
function toss(){
 hat=false;buddy.dataset.hat='lost'
 let r=buddy.getBoundingClientRect(),w=buddy.offsetWidth*.54
 Object.assign(fly.style,{width:w+'px',top:r.top+r.height*.14+'px',left:r.left+r.width*.26+'px'})
 fly.hidden=false
 let x=r.left<innerWidth/2?innerWidth-r.left+w:-r.left-w*2
 let a=fly.animate([{transform:'translate(0,0) rotate(10deg)'},{transform:'translate('+x*.4+'px,-95px) rotate(145deg)'},{transform:'translate('+x+'px,35px) rotate(450deg)'}],{duration:reduce.matches?150:840,easing:'ease-out'})
 a.onfinish=()=>fly.hidden=true
}
function lift(){
 if(!drag||drag.active)return
 sleep=false;nap=null;drag.active=true;drag.at=clock();say.hidden=true;target.hidden=false;pal.classList.add('held')
 drag.swing=0;drag.prev=clock();drag.moved=clock()
 buddy.style.setProperty('--swing','0deg')
 grip(drag.x,drag.y)
 paint(sprite,56)
 if(!reduce.matches)buddy.animate([{transform:'translate('+(drag.left-pal.offsetLeft)+'px,'+(drag.top-pal.offsetTop)+'px)'},{transform:'translateY(-24px)'}],{duration:124,easing:'ease-out'})
}
function grip(x,y){place(x-buddy.offsetWidth*.21,y-buddy.offsetHeight*.15+24)}
buddy.oncontextmenu=e=>e.preventDefault()
buddy.onpointerdown=e=>{
 if(!frames.length||death>=0||drag||e.button!==0)return
 const r=buddy.getBoundingClientRect()
 buddy.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top,lastX:e.clientX,lastY:e.clientY,total:0,active:false,timer:setTimeout(lift,240)}
}
buddy.onpointermove=e=>{
 let d=drag;if(!d||d.id!==e.pointerId)return
 let x=e.clientX-d.x,y=e.clientY-d.y
 if(Math.hypot(x,y)>6)lift()
 if(!d.active)return
 d.total+=Math.hypot(e.clientX-d.lastX,e.clientY-d.lastY)
 let now=clock()
 let speed=(e.clientX-d.lastX)/Math.max(10,now-d.moved)
 d.swing=Math.max(-18,Math.min(18,d.swing*.64+speed*6));d.moved=now
 d.lastX=e.clientX;d.lastY=e.clientY
 grip(e.clientX,e.clientY)
 if(hat&&d.total>Math.min(400,innerWidth*.72))toss()
}
function drop(e){
 if(!drag||drag.id!==e.pointerId)return
 clearTimeout(drag.timer)
 if(drag.active){
 ignoreClick=clock()+320;target.hidden=true;pal.classList.remove('held')
 if(!reduce.matches)buddy.animate([{transform:'translateY(-24px) rotate('+drag.swing+'deg)'},{transform:'translateY(0)',offset:.56},{transform:'translateY(-4px)',offset:.76},{transform:'translateY(0)'}],{duration:360})
 seated=0;standAt=0;pose('land');activity=clock()
 }
 drag=null
}
buddy.onpointerup=buddy.onpointercancel=buddy.onlostpointercapture=drop
buddy.onclick=e=>{
 if(death>=0||!frames.length||clock()<ignoreClick)return
 let now=clock()
 if(sleep){wake(now,false);return}
 if(now-hit>12000&&taps<=5)taps=0
 hit=now;activity=now;taps++;buddy.dataset.taps=taps
 if(taps>=6){
 sprite.canvas.animate([{filter:'drop-shadow(0 0 8px #ff2020) drop-shadow(0 0 5px red)'},{filter:'drop-shadow(0 0 0 transparent)'}],{duration:460})
 }
 if(taps===10){
 clearTimeout(hideTimer);say.hidden=true;say.replaceChildren();pieces()
 death=now;buddy.setAttribute('aria-disabled','true');return
 }
 if(taps<=5){
 let line=phrases[quote++%phrases.length];bubble(...(!hat&&line===phrases[4]?["My hat went flying!"]:line))
 pose(['wave','heart','stretch','hop','dash','bow','cheer'][serial++%7])
 }else{
 bubble(pick([['Ouch!','Hey, easy!','That tickled. Almost.'],['My pixels!','Watch the glasses!','Hoodie armor failed.'],['Two hearts left!','I need a break.','That one hurt!'],['One heart left…','Last pixel standing!','Mercy?']][taps-6]),'','',10-taps,2500)
 pose('hurt')
 }
 if(taps>5)seated=0
 if(seated){standAt=now;modeAt+=seated*105}
}

let sleep=false,nap=null
const settle=[4,44,43,36,37,38,39]
const settleMs=settle.length*120
function wake(now,restored){
 const meditating=nap?.healing
 sleep=false;nap=null;seated=0;activity=now
 clearTimeout(hideTimer);say.hidden=true
 if(restored){
  taps=0;buddy.dataset.taps=0;hit=-1e6
  bubble('Fully rested!', '', '',5,2100)
 }
 pose(meditating?'energized':'refreshed')
}
function resting(now){
 if(!sleep){
  const hurt=taps>5
  if(now-activity<(hurt?4000:15000))return false
  sleep=true
  nap={start:now-(hurt?0:480),healing:hurt,next:now+settleMs+2000,done:Infinity}
  if(hurt)bubble('Meditating…','','',10-taps,3000)
 }
 const elapsed=now-nap.start
 if(elapsed<settleMs){
  paint(sprite,(nap.healing?[4,44,43,36,37,37,37]:settle)[Math.floor(elapsed/120)])
  return true
 }
 if(nap.healing&&taps>5&&now>=nap.next){
  taps--;buddy.dataset.taps=taps
  nap.next=now+2000
  bubble('+1 heart','','',10-taps,2300)
  if(taps===5)nap.done=now+900
 }
 if(now>=nap.done){wake(now,true);paint(sprite,88);return true}
 const cycle=reduce.matches?0:Math.floor((elapsed-settleMs)/260)%8
 paint(sprite,(nap.healing?88:96)+cycle)
 return true
}
const toned=new Map(), reactions=new Map()
function frameFor(i,wearing=hat){
 if(i>=104){
  const dark=i>=120,key=Number(wearing)*2+Number(dark)
  if(!reactions.has(key))reactions.set(key,themePoses((n,bare)=>frameFor(n,bare?false:wearing),dark))
  return reactions.get(key)[(i-104)%16]
 }
 if(i>=80)return frames[160+(wearing?0:24)+i-80]
 const key=i+(wearing?0:80)
 if(i<48)return frames[key]
 if(!toned.has(key)){
  const tile=frames[key].cloneNode(false)
  const g=tile.getContext('2d')
  g.drawImage(frames[key],0,0)
  const pixels=g.getImageData(0,0,192,224),d=pixels.data
  for(let j=0;j<d.length;j+=4){
   if(!d[j+3])continue
   // Deepen plum shadows while preserving gold trim, skin and white highlights.
   const k=d[j]>145?0.97:0.87
   d[j]*=k;d[j+1]*=k;d[j+2]*=k
  }
  g.putImageData(pixels,0,0)
  toned.set(key,tile)
 }
 return toned.get(key)
}
function paint(c,i,x=0,y=0){
 c.clearRect(0,0,192,224)
 c.imageSmoothingEnabled=false
 c.drawImage(frameFor(i),Math.round(x),Math.round(y))
}
const fx=document.createElement('canvas')
fx.setAttribute('aria-hidden','true')
fx.id='pixelDust'
fx.hidden=true
document.body.append(fx)
const layer=fx.getContext('2d')
const fall=[48,49,50,51,52,53,54,55]
const holdEnd=fall.length*125+2000,respawnMs=8000
const pixel=8
function sample(frame,step){
 const data=frame.getContext('2d').getImageData(0,0,192,224).data
 const parts=[]
 for(let y=0;y<224;y+=step)for(let x=0;x<192;x+=step){
  const j=4*((y+step/2)*192+x+step/2)
  if(data[j+3]<115)continue
  const a=Math.random()*Math.PI*2,r=65+Math.random()*185
  parts.push({x,y,dx:Math.cos(a)*r,dy:Math.sin(a)*r-98,delay:Math.random()*.23,col:'rgb('+data[j]+','+data[j+1]+','+data[j+2]+')'})
 }
 return parts
}
function pieces(){
 dust=sample(frameFor(fall.at(-1)),6)
 blocks=sample(frameFor(0,true),pixel)
}
function scatter(elapsed){
 const returning=elapsed>=respawnMs-1400
 if(elapsed>1350&&!returning){fx.hidden=true;return}
 if(fx.width!==innerWidth||fx.height!==innerHeight){fx.width=innerWidth;fx.height=innerHeight}
 fx.hidden=false
 layer.clearRect(0,0,fx.width,fx.height)
 const r=sprite.canvas.getBoundingClientRect(),scale=r.width/192
 const t=returning?(respawnMs-elapsed)/1400:elapsed/1350
 for(const b of returning?blocks:dust){
  const q=smooth((t-b.delay)/(1-b.delay))
  const drift=reduce.matches?0:q
  layer.globalAlpha=1-q*q
  layer.fillStyle=b.col
  const size=Math.max(1,Math.round(pixel*scale))
  layer.fillRect(Math.round(r.left+scale*(b.x+drift*b.dx)),Math.round(r.top+scale*(b.y+drift*b.dy+80*drift*drift)),size,size)
 }
 layer.globalAlpha=1
}
function fallen(dt){
 if(dt<holdEnd){paint(sprite,fall[Math.min(fall.length-1,Math.floor(dt/125))]);return}
 sprite.clearRect(0,0,192,224)
 if(dt<holdEnd+respawnMs){scatter(dt-holdEnd);return}
 fx.hidden=true;dust=[];blocks=[]
 hat=true;buddy.dataset.hat='on';activity=clock();seated=0;death=-1;taps=0;hit=-1e6
 buddy.dataset.taps=0;buddy.removeAttribute('aria-disabled')
 paint(sprite,0);pose('wave');bubble('Hi, I’m back again.', '', '',5,2700)
}
const moves={
 glare:glareFrames.map(i=>104+i),
 search:searchFrames.map(i=>120+i),
 refreshed:[39,38,37,36,43,44,45,46,47,45,0],
 wave:[8,9,10,11,12,13,12,11,12,13,14,15],
 heart:[72,73,74,75,76,77,78,79],
 stretch:[0,4,44,45,45,45,45,44,4,0],
 hop:[0,44,45,46,46,46,65,66,68,69,70,71],
 dash:[8,16,17,18,19,20,21,22,23,16,8],
 bow:[0,1,4,44,36,36,44,4,7,0],
 cheer:[8,9,10,45,46,45,46,45,10,9,8],
 hurt:[80,81,82,83,84,85,86,87],energized:[88,37,36,43,44,45,46,47,45,0],land:[56,65,66,67,68,69,70,71]
}
const bend=[0,4,44,43,36,37]
function onPage(now){
 if(death>=0){fallen(now-death);return}
 let t=Math.max(0,now-modeAt),dt=now-hit,i=0,x=0,y=0
 if(drag?.active){
 let elapsed=Math.max(0,now-drag.at)
 drag.swing*=Math.exp(-Math.max(0,now-drag.prev)/166);drag.prev=now
 let angle=reduce.matches?0:drag.swing
 buddy.style.setProperty('--swing',angle.toFixed(2)+'deg')
 paint(sprite,56+(reduce.matches?0:Math.floor(elapsed/125)%8));return
 }
 if(resting(now))return
 if(taps<=5&&taps&&dt>12000){taps=0;buddy.dataset.taps=0}
 let speed=(mode==='search'||mode==='glare')?reactionMs/moves[mode].length:mode==='hurt'?92:mode==='land'?76:mode==='dash'?85:110
 let seq=moves[mode],idx=Math.floor(t/speed)
 if(now<modeAt&&seated)i=bend[Math.min(seated,Math.ceil((modeAt-now)/105))]
 else if(seq&&idx>=0&&idx<seq.length){
 seated=0;i=reduce.matches&&seq[0]>=104?seq[6]:seq[idx]
 let u=t/(seq.length*speed)
 if(!reduce.matches){

 if(mode==='dash')x=-12*Math.sin(2*Math.PI*u)
 if(mode==='hop')y=-10*Math.sin(Math.PI*u)
 }
 }else{
 let idle=(now-activity)%20000
 if(idle>=10000){
 seated=Math.min(5,1+Math.floor((idle-10000)/135))
 i=bend[seated]
 if(seated===5){i=(idle%3200<240)?36:37;y=reduce.matches?0:Math.round(1.4*Math.sin(t/490))}
 }else{
 seated=0
 i=reduce.matches?0:[0,1,2,3,4,5,6,7,0,1,2,3,6,7][Math.floor(t/220)%14]
 }
 }
 paint(sprite,i,x,y)

}

const responses={
 help:['Here’s the map. Pick a command.',0,'whoami · about · skills · projects · experience · education · contact · resume · github · linkedin · clear · exit'],
 whoami:['Hey, that’s me!',47,'Ashwin Salil Nair\nM.Sc. Computer Science (AI) at CUSAT\nAI Developer Intern at Singularis Ventures'],
 about:['I like teaching machines to see.',3,'I work on computer vision, AI agents and recommendation systems. Try projects to explore my work.'],
 skills:['These are my go-to tools.',2,'Languages   Python, SQL\nML          PyTorch, TensorFlow, scikit-learn\nVision      OpenCV, CNNs\nApps        FastAPI, Flask, Streamlit\nTools       Git, Docker, MLflow\nCurrently learning: Rust'],
 projects:['Eight projects. Pick one to see the code.',47,'Selected projects'],
 education:['Still learning!',1,'M.Sc. Computer Science (AI) · CUSAT · 2025–2027\nB.Sc. Computer Science · KC College · 2022–2025'],
 experience:['Here’s where I’ve worked.',0,'Singularis Ventures · AI Developer Intern\nVeegaland Builders · Data Entry Assistant'],
 contact:['Say hi. I read my mail.',47,'Get in touch'],
 github:['My code lives here.',5,'GitHub'],linkedin:['Let’s connect.',47,'LinkedIn'],resume:['Here’s the one-page version.',2,'Resume'],
 sleep:['Five more minutes…',4,'Taking a short break. Type wake to bring me back.'],wake:['I’m up!',47,'Ready when you are.']
}
const links={github:[gh,'GitHub'],linkedin:[li,'LinkedIn'],resume:[document.querySelector('.resume').href,'Open résumé'],contact:['mailto:ashwinsalil004@gmail.com','ashwinsalil004@gmail.com']}
let reaction=0,said=0,history=[],index=0
function react(s,i){$('quip').textContent=s;reaction=i;said=clock()}
function portrait(now){
 let i=now-said<2000||reaction===4?reaction:now%3550<155?4:now%5000<800?3:0
 face.clearRect(0,0,128,112);face.imageSmoothingEnabled=false;face.drawImage(frameFor(i),22,hat?9:36,148,hat?132:113,0,0,128,112)
}
function run(raw){
 const key=raw.trim().toLowerCase();if(!key)return
 history.push(raw);index=history.length;cmd.value=''
 if(key==='exit'){toggle(false);return}
 if(key==='clear'){feed.replaceChildren();react('Fresh start.',1);return}
 let [quote,id,out]=responses[key]||['I’m stumped. Try help.',5,'Unknown command. Type help for the list.']
 react(quote,id)
 let entry=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p')
 b.textContent='~ $ '+raw;p.textContent=out;entry.append(b,p)
 function link(url,label){let a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent=label+' ↗';p.append(a)}
 if(key==='projects')document.querySelectorAll('article h3 a').forEach(a=>link(a.href,a.textContent.trim()))
 if(links[key])link(...links[key]);if(key==='contact'){link(...links.github);link(...links.linkedin)}
 feed.append(entry);feed.scrollTop=entry.offsetHeight>feed.clientHeight?feed.scrollHeight-entry.offsetHeight:feed.scrollHeight
}
$('cli').onsubmit=e=>{e.preventDefault();run(cmd.value)}
cmd.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();index=Math.min(history.length,Math.max(0,index+(e.key==='ArrowUp'?-1:1)));cmd.value=history[index]||''}}
for(let name of ['help','skills','projects','about','contact','resume','clear']){let b=document.createElement('button');b.textContent=name;b.onclick=()=>run(name);$('cmds').append(b)}
let progress=0,want=false,watchdog
function viewport(){
 const v=window.visualViewport
 if(!term.open)return
 term.style.height=(v?v.height:innerHeight)+'px'
 term.style.top=(v?v.offsetTop:0)+'px'
 term.scrollTop=0
}
window.visualViewport?.addEventListener('resize',viewport)
window.visualViewport?.addEventListener('scroll',viewport)
function finish(open){
 clearTimeout(watchdog);progress=open?1:0;transition=null
 $('puller').hidden=true
 $('termInner').style.clipPath='';$('termInner').style.removeProperty('--travel')
 if(open){viewport();if(innerWidth>740&&!matchMedia('(pointer: coarse)').matches)cmd.focus({preventScroll:true})}
 else{term.close();pal.style.visibility='';$('enter').focus({preventScroll:true});activity=clock();seated=0;pose('wave')}
}
const slideMs=2000
function toggle(open){
 want=open
 if(transition?.open===open||(!transition&&open===term.open))return
 if(open&&!term.open){
 if(nav.classList.contains('open')){menu.setAttribute('aria-expanded','false');endMenu(false)}
 fx.hidden=true;term.showModal();viewport();say.hidden=true;pal.style.visibility='hidden'
 cmd.value='';feed.innerHTML='<h2>Ashwin Nair_</h2><p>Type help or choose a command below.</p>';run('whoami')
 }
 if(!open)cmd.blur()
 clearTimeout(watchdog)
 if(!frames.length||reduce.matches){finish(open);return}
 transition={open,at:clock(),from:progress}
 $('puller').hidden=false
 watchdog=setTimeout(()=>finish(open),slideMs+500)
 slide(clock())
}
// The grip coordinates are measured in the unscaled 192 by 224 sprite cells.
const fingertips=[[155,135],[154,138],[150,142],[147,148],[142,151],[135,153],[122,156],[116,169]]
function pixels(panel,fx,open,p,mini=false){
 const W=panel.offsetWidth,H=panel.offsetHeight
 if(!W||!H)return
 if(fx.width!==W||fx.height!==H){fx.width=W;fx.height=H}
 const c=fx.getContext('2d');c.clearRect(0,0,W,H);c.imageSmoothingEnabled=false
 const size=mini?Math.min(98,H*.45):Math.min(220,Math.max(118,W*.17),H*.48)
 const factor=size/192, cell=mini?5:Math.max(6,Math.round(W/142))
 const phase=(open?p:1-p)*2
 const cycle=phase%1,step=Math.min(11,Math.floor(cycle*12))
 const f=(open?[0,1,2,3,4,5,6,6,5,4,2,1]:[5,4,3,2,1,0,0,1,2,3,4,5])[step]
 const [hx,hy]=fingertips[f]
 const wave=Math.sin(Math.PI*p),strain=Math.pow(Math.max(0,wave),.78)
 const tension=Math.min(W*.225,mini?80:230)*strain*(.85-.15*Math.cos(phase*Math.PI*2))
 const gripY=Math.round(H*(mini?.53:.51)+size*.025*Math.sin(phase*Math.PI*2))
 // Start beyond the viewport and reach the edge before tension builds.
 const approach=Math.min(.19,size*.66/W)
 const lead=1-smooth(p/approach)
 const handX=W*(1-clamp((p-approach)/(1-approach)))+size*.86*lead
 const offset=Math.round(Math.min(180,W*.25)*(1-p))
 panel.style.setProperty('--travel',offset+'px')
 const spread=Math.min(H*.29,W*.36)
 const path=['100% 0','100% 100%']
 for(let row=Math.ceil(H/cell)-1;row>=0;row--){
  const y=row*cell,dist=Math.abs(y+cell/2-gripY),d=dist/spread
  const jitter=(Math.sin(row*43.17)*43758.5453)%1
  const bend=1-Math.exp(-Math.max(0,d-size*.043/spread)*1.9)
  const ripple=Math.sin(d*7-phase*6.28)*Math.exp(-d*.92)*bend*.19
  const fray=(jitter*cell*1.9+cell*Math.sin(d*11-phase*5))*strain*bend
  const raw=handX+(1-lead)*((open?1:-1)*tension*(bend+ripple)+fray)
  const edge=Math.max(0,Math.min(W,Math.round(dist<size*.048?handX:raw)))
  path.push(edge+'px '+Math.min(H,y+cell)+'px',edge+'px '+y+'px')
  if(!edge||edge===W)continue
  for(let k=0;k<5;k++){
    const u=(.5+.5*Math.sin(row*97.19+k*47.71+phase*2))
    const dx=k===0?0:Math.round((k*.79+u*2.1)*strain)*cell
    c.fillStyle=k===0?'#ffda11':k===2?'#fff4ad':'#e8ae09'
    c.globalAlpha=(k===0?.64+.33*u:u*.58/(1+k*.31))*Math.min(1,strain*5)
    c.fillRect(edge+dx,y,cell,cell)
    if(u>.68&&k>1&&dist>size*.08){
      c.globalAlpha=.8*u*strain
      c.fillRect(edge-dx,y,cell*.67,cell*.67)
    }
  }
 }
 panel.style.clipPath='polygon('+path.join(',')+')'
 c.globalAlpha=1
 // Keep the same side of the panel for the return trip. Lean into the push.
 const hand=Math.round(handX),bob=1.8*Math.sin(phase*Math.PI*4)
 const lean=open?0:.19+.065*Math.sin(phase*6.28)
 c.save();c.translate(hand,gripY);c.scale(factor,factor);c.transform(1,0,-lean,1,0,0)
 c.drawImage(frameFor(24+f),-hx,-hy+Math.round(bob))
 c.restore()
}
function slide(now){
 const {open,at,from}=transition
 const q=clamp((now-at)/(Math.max(.22,open?1-from:from)*slideMs))
 progress=from+((open?1:0)-from)*smooth(q)
 pixels($('termInner'),$('puller'),open,progress)
 if(q>=1)finish(open)
}
let menuMotion=null,menuP=0,menuRAF=0
const menuFx=$('menuFx')
function endMenu(open){
 cancelAnimationFrame(menuRAF);menuMotion=null;menuP=open?1:0
 nav.classList.toggle('open',open);nav.style.clipPath='';nav.style.removeProperty('--travel');menuFx.hidden=true
 if(!term.open)pal.style.visibility=''
}
function menuTick(now){
 const {open,at,from}=menuMotion
 const u=clamp((now-at)/(Math.max(.25,open?1-from:from)*880))
 menuP=from+((open?1:0)-from)*smooth(u)
 pixels(nav,menuFx,open,menuP,true)
 if(u>=1)endMenu(open);else menuRAF=requestAnimationFrame(menuTick)
}
const moveMenu=open=>{
 if(menuMotion?.open===open||(!menuMotion&&open===nav.classList.contains('open')))return
 if(!frames.length||reduce.matches||term.open||innerWidth>740){endMenu(open);return}
 cancelAnimationFrame(menuRAF);nav.classList.add('open');menuFx.hidden=false
 pal.style.visibility='hidden'
 menuMotion={open,from:menuP,at:clock()};menuTick(clock())
}
window.addEventListener('resize',()=>{if(innerWidth>740&&nav.classList.contains('open')){menu.setAttribute('aria-expanded','false');endMenu(false)}})

const torch=$('torch'),root=document.documentElement
function updateTorch(){
 const lit=root.dataset.theme!=='dark'
 torch.setAttribute('aria-pressed',String(lit))
 torch.title=lit?'Switch to dark mode':'Switch to light mode'
}
updateTorch()
function applyTheme(dark){
 root.dataset.theme=dark?'dark':'light'
 try{localStorage.setItem('portfolio-theme',root.dataset.theme)}catch{}
 document.querySelector('meta[name="theme-color"]').content=dark?'#0a0a09':'#fdfbd4'
 updateTorch()
 document.dispatchEvent(new Event('themechange'))
 if(death>=0||drag?.active)return
 activity=clock()
 if(sleep)wake(activity,false)
 seated=0
 pose(dark?'search':'glare')
 bubble(dark?'Hey! Who turned off the lights?':'Aaah! My eyes burn!','','',-1,reactionMs)
}
let wave,requestedDark=root.dataset.theme==='dark'
torch.onclick=()=>{
 if(wave)wave.skipTransition()
 requestedDark=!requestedDark
 const dark=requestedDark
 if(reduce.matches||!document.startViewTransition)return applyTheme(dark)
 const lens=torch.querySelector('.lens').getBoundingClientRect()
 const x=lens.left+lens.width/2,y=lens.top+lens.height/2
 const reach=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))
 root.style.setProperty('--lamp-x',x+'px')
 root.style.setProperty('--lamp-y',y+'px')
 root.style.setProperty('--reach',Math.ceil(reach)+'px')
 const current=document.startViewTransition(()=>{if(dark===requestedDark)applyTheme(dark)})
 wave=current
 current.ready.catch(()=>{}) // A second click can interrupt the snapshot.
 current.finished.then(()=>{if(wave===current)wave=null})
}
$('enter').onclick=()=>toggle(true)
$('exit').onpointerdown=e=>{if(e.button===0){e.preventDefault();toggle(false)}}
$('exit').onclick=()=>toggle(false)
term.oncancel=e=>{e.preventDefault();toggle(false)}
term.onclose=()=>{if(!term.open){clearTimeout(watchdog);transition=null;progress=0;pal.style.visibility=''}}

function tick(now){
 if(transition)slide(now);now=clock()
 if(now-lastFrame>=32){if(term.open)portrait(now);else onPage(now);lastFrame=now}
 requestAnimationFrame(tick)
}
wrapRunner($("runner"))
atlas.onload=()=>{
 for(let i=0;i<160;i++){
 let c=document.createElement('canvas');c.width=192;c.height=224
 c.getContext('2d').drawImage(atlas,i%8*192,Math.floor(i/8)*224,192,224,0,0,192,224)
 if(i<80){
  const ctx=c.getContext("2d")
  if([45,46,64,65].includes(i)){
   // The original brim cutout also removed part of the raised hands.
   ctx.save();ctx.globalCompositeOperation="destination-over"
   const top=i===45?102:i===64?88:94
   ctx.drawImage(atlas,i%8*192,(Math.floor(i/8)+10)*224+top,192,42,0,top,192,42)
   ctx.restore()
  }
  wrapBrim(ctx,i)
 }
 frames.push(c)
 }
 extendAtlas(frames,(width,height)=>Object.assign(document.createElement('canvas'),{width,height}))
 activity=modeAt=clock();requestAnimationFrame(tick)
 setTimeout(()=>{if(mode!=='search'&&mode!=='glare'&&!term.open&&!drag&&!taps&&!positioned&&death<0)bubble('Tap me or drag my hoodie!', '', '',-1,4600)},2200)
}
atlas.onerror=()=>{buddy.hidden=true}
atlas.src='/hoodie.webp'
}
