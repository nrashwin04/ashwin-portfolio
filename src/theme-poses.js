// 50 frames at 100 ms. Ease into the crouch and sweep the cane four times.
const scan=[3,4,5,6,7,8,9,10,11,12,8]
export const searchFrames=[0,1,2,...scan,...scan,...scan,...scan,13,14,15]
export const glareFrames=[0,1,2,...Array.from({length:44},(_,i)=>3+i%10),13,14,15]
export const reactionMs=5000

// 16 cells per reaction, on the same 192 x 224 grid as the companion.
export function themePoses(source, dark) {
 const ink='#211225',skin='#ce824d',shade='#914734',gold='#ffbf22'
 return Array.from({length:16},(_,k)=>{
  const tile=source(0).cloneNode(false),g=tile.getContext('2d')
  g.imageSmoothingEnabled=false
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
  function stroke(c,w,points){
   for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[x,y]=points[i]
    const n=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/3))
    for(let j=0;j<=n;j++)rect(c,a+(x-a)*j/n-w/2,b+(y-b)*j/n-w/2,w,w)
   }
  }
  if(k<2||k>=14){
   g.drawImage(source(k===0||k===15?0:dark?44:4),0,0)
   return tile
  }
  const enter=k===2||k===13
  const sweep=[0,0,0,-4,-10,-14,-14,-9,0,10,14,14,8,2,0,0][k]
  const jitter=[0,-3,2,-1][k%4]
  // Keep the approved hoodie, cuffs and fists together as a single pose.
  const dx=dark?Math.round(sweep*.55):jitter
  const dy=dark?(enter?15:25+Math.round(Math.abs(sweep)/4)):-9+jitter
  const body=source(dark?44:45,true)
  const split=dark?147:125
  g.drawImage(body,0,split,192,224-split,0,split,192,224-split)
  if(!dark){
   for(const x of [36,130])g.drawImage(body,x,100,30,25,x,100,30,25)
  }
  g.save();g.translate(97+dx,115+Math.round(dy));g.rotate(dark?sweep*.011:-.035+jitter*.017);g.translate(-97,-115)
  g.drawImage(source(0),0,0,192,140,0,0,192,140)
  for(const s of [-1,1]){
   const x=98+s*14
   rect(skin,x-7,105,14,13)
   if(dark){
    rect('#100e19',x-13,102,26,15)
    rect('#100e19',x-10,117,20,3)
    rect('#393549',x-10,104,20,2)
    const glint=x-6-Math.round(sweep/5)
    for(let j=0;j<3;j++)rect('#9895a8',glint-j*2,106+j*2,4,2)
    rect('#fff8d1',glint,106,3,2)
   }else{
    stroke(ink,4,[[x+s*6,106],[x-s*4,111],[x+s*6,115]])
    rect('#fff6b6',x-7,105,4,4)
   }
  }
  if(dark){
   rect("#100e19",92,106,12,4)
   rect(skin,88,125,20,7);rect(shade,92,124,12,10);rect(ink,95,126,6,6)
  }else{
   const h=enter?12:17+jitter
   rect(ink,87,126,22,h-5);rect(ink,90,123,16,h+2);rect(ink,93,121,10,h+6)
   rect('#fff8de',90,124,16,4);rect('#c64d6c',92,120+h,12,5)
  }
  g.restore()
  if(dark){
   // Pivot the white cane behind the approved right fist.
   const end=136+Math.round(3.1*sweep),tip=[end,218]
   const along=t=>[127+(end-127)*(t<0?t*.55:t),182+36*t]
   stroke(ink,9,[along(-.36),tip])
   stroke('#faf7de',5,[along(0),tip])
   stroke('#e04435',6,[along(.69),tip])
   stroke('#575369',5,[along(-.36),along(.06)])
   rect('#ece6ce',end-3,216,7,5)
   g.drawImage(body,116,169,20,19,116,169,20,19)
  }else{
   for(let i=0;i<32;i++){
    const age=(k*5+i*13)%52,side=i%2?1:-1
    const x=96+side*(18+i*17%39+age*.55),y=63+(i*23%42)-age*1.9
    if(y<3||y>54&&Math.abs(x-96)<55)continue
    const w=3+i%4
    rect([gold,'#b7753b','#563147'][i%3],x,y,w,w)
   }
  }
  return tile
 })
}
