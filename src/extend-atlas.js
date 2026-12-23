// All coordinates are in the original 192 x 224 sprite cells.
export function extendAtlas(frames, makeCanvas) {
 for(const offset of [0,80]){
  const original=i=>frames[offset+i]
  for(let row=0;row<3;row++)for(let k=0;k<8;k++){
   const tile=makeCanvas(192,224),g=tile.getContext('2d')
   g.imageSmoothingEnabled=false
   const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   const breathe=[0,1,2,3,3,2,1,0][k]
   const ink='#211225',trim='#ffca52'
   if(row===0){
    // Brace, recoil, skid and regain balance. Feet lag behind the shoulders.
    const base=original([4,48,49,50,51,50,44,0][k])
    const dx=[0,-5,-17,-25,-22,-14,-6,0][k]
    const dy=[2,0,-8,-10,-2,2,0,0][k]
    for(let y=0;y<224;y++){
     const bend=Math.min(1,Math.max(0,(y-105)/90))
     const shift=Math.round(dx*(1-.68*bend))
     g.drawImage(base,0,y,192,1,shift,y+dy,192,1)
    }
    if(k>0&&k<5){
     const x=136+k*5,y=104-k*4
     rect(trim,x,y,6,6);rect('#fff3cf',x+7,y-8,5,5)
     rect('#e27243',x+5,y+13,k*4,4)
    }
    if(k>=4&&k<7)rect('#d89450',133+(k-4)*7,205,10,3)
   }else if(row===1){
    // Closed-eyed seated pose, folded legs, palms at the knees.
    const y=185-breathe
    rect('#160e1f',44,207,104,6)
    g.drawImage(original(37),0,0,192,187,0,-breathe,192,187)
    for(const flip of [false,true]){
     g.save()
     if(flip){g.translate(192,0);g.scale(-1,1)}
     rect(ink,42,y-5,57,22);rect(ink,51,y+14,49,6)
     rect('#372538',47,y,50,12);rect('#4b364a',50,y,25,4)
     rect(ink,72,y+5,23,12);rect('#eab24a',76,y+7,17,7)
     rect('#fff0cd',80,y+7,13,4)
     rect(ink,49,y-13,21,13);rect('#b96c47',52,y-10,15,7)
     rect('#ecab71',52,y-10,12,4)
     g.restore()
    }
    for(const x of [29,156]){
     const h=168-((k+(x===29?0:4))%8)*10
     rect('#8ceeac',x,h,4,12);rect('#8ceeac',x-4,h+4,12,4)
    }
   }else{
    // Pillow and continuous quilt silhouette on a two-pixel grid.
    function oval(c,x,y,rx,ry){
     for(let h=-ry;h<=ry;h+=2){
      const w=2*Math.round(rx*Math.sqrt(1-(h/ry)**2)/2)
      rect(c,x-w,y+h,2*w,2)
     }
    }
    oval(ink,96,201,90,14);oval('#b39bad',61,194,56,17)
    oval('#fff0d5',61,190,54,15)
    g.drawImage(original(39),0,0,192,224,-4,6-breathe,170,198)
    // Keep the head and pillow clear through the entire breathing cycle.
    for(let x=0;x<78;x+=2){
     const top=Math.round(145-breathe+Math.pow((x-27)/10,2)*1.85)
     const bottom=206-Math.round(9*Math.pow((x-39)/39,4))
     const left=107+x
     rect(ink,left,top,2,bottom-top+4)
     if(x>=4&&x<74){
      rect('#34314c',left,top+4,2,bottom-top-4)
      rect('#504867',left,top+5,2,Math.min(13,bottom-top-6))
      rect(trim,left,bottom-5,2,4)
      if(x<12)rect('#ead4a0',left,top+4,2,bottom-top-10)
     }
    }
    for(let n=0;n<3;n++){
     const t=(k+n*3)%8,size=2+Math.floor(t/3)
     g.globalAlpha=1-t/10
     ;['11111','00010','00100','01000','11111'].forEach((line,j)=>[...line].forEach((bit,i)=>{
      if(bit==='1')rect(trim,44+t*8+i*size,91-t*10+j*size,size,size)
     }))
    }
   }
   frames.push(tile)
  }
 }
}
