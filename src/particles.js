import { cortexData } from './cortex.js'

export function createParticleModels() {
  const { sin, cos, sqrt, PI, min, max } = Math;
  const tau = 2 * PI;
  const clamp = x => max(0, min(1, x));
  const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  let seed = 710;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const bytes = Uint8Array.from(atob(cortexData), c => c.charCodeAt(0));
  const count = bytes.length / 6;
  const cloud = () => new Float32Array(count * 3);
  const brain = cloud(), normals = cloud(), globe = cloud(), letters = cloud();
  const network = cloud(), projected = cloud();
  const noise = new Float32Array(count);
  const layers = [4, 7, 8, 7, 4].map((size, column) =>
    Array.from({length: size}, (_, row) =>
      [(column - 2) * .45, (row - (size - 1) / 2) * .205, .19 * sin(row * 2 + column)]));
  const links = [];
  for (let i = 1; i < layers.length; i++) {
    for (const a of layers[i - 1]) for (const b of layers[i]) {
      if (Math.abs(a[1] - b[1]) < .82) links.push([a, b]);
    }
  }


  const eyeKind=new Uint8Array(count),eyeLight=new Float32Array(count),eye=cloud(), label=document.createElement('canvas')
  label.width=1000; label.height=300
  const sampler=label.getContext('2d')
  sampler.font='900 276px Arial, sans-serif'
  sampler.textAlign='center'
  sampler.fillText('Ashwin',500,249,975)
  const mask=sampler.getImageData(0,0,1000,300).data
  for (let i = 0; i < count; i++) {
    const j = i * 3;
    noise[i] = random();
    for (let k = 0; k < 3; k++) {
      brain[j+k] = (bytes[2*j+k] - 128) / 110;
      normals[j+k] = (bytes[2*j+k+3] - 128) / 127;
    }
    const y = 1 - 2 * (i + .5) / count, r = sqrt(1 - y*y);
    const theta = i * 2.39996323 + .28 * sin(9*y);
    globe.set([r*cos(theta), y, r*sin(theta)], j);


    let x,h;
    do{x=random()*1000|0;h=random()*300|0}while(mask[(1000*h+x)*4+3]<125);
    letters.set([(x-500)/452,(h-150)/452,(random()-.5)*.092],j)
    // Give the eye its own random stream so the other models keep their points.
    const q=random(),ang=tau*random(),X=random()*2-1,side=random()<.5?-1:1
    let ex,ey,ez,kind=0,intensity=1
    const rise=Math.pow(1-X*X,.87)
    const top=-.505*rise-.048*X, bottom=.423*rise-.048*X
    if(q<.22){
      const upper=side<0
      const ridge=(upper?top:bottom)
      const depth=random()
      ex=X;ey=ridge+side*rise*(depth-.32)*(upper?.063:.034)
      ez=.28*rise+.027*(1-depth)
      intensity=(upper?.98:.81)-depth*.35
      kind=1
    }else if(q<.29){
      ex=X;ey=top-.12*rise+.012*random();ez=.16*rise
      kind=2;intensity=.56*rise
    }else if(q<.46){
      ex=X;ey=top+(bottom-top)*random();ez=.327*rise-.29*ey*ey
      kind=3;intensity=.09+.24*Math.abs(X)+.12*noise[i]
    }else if(q<.955){
      // Curved radial fibres, inner collarette, outer limbal ring and a dark pupil.
      const ray=Math.floor(ang*158/tau), phase=ray*tau/158
      const inner=.171+.008*sin(phase*13), outer=.374+.006*sin(phase*23)
      const f=random(), edge=q<.52, rim=q>=.52&&q<.57
      const r=edge?.393+f*.011:rim?.164+f*.009:inner+(outer-inner)*f
      const theta=phase+(random()-.5)*.012+.022*sin(6*f+phase*9)+.065*f
      ex=r*cos(theta);ey=r*sin(theta)-.036;ez=.428-.46*r*r
      intensity=edge?.92:rim?.81:(.56+.31*sin(phase*67)+.11*sin(phase*37)+.12*sin(f*15+phase*8))*(.88-.27*sin(theta))
      kind=4
    }else{
      const big=q<.99, r=sqrt(random())*(big?.048:.021)
      ex=(big?-.112:-.033)+r*cos(ang);ey=(big?-.17:-.214)+r*sin(ang);ez=.455
      kind=5
    }
    eyeKind[i]=kind;eyeLight[i]=intensity
    eye.set([ex,ey,ez],j)

    const [a,b] = links[i % links.length];
    const u = random();
    for (let k = 0; k < 3; k++) {
      network[j+k] = i % 3 ? a[k] + (b[k] - a[k])*u + .007*(random()-.5)
        : a[k] + globe[j+k]*.056;
    }
  }

  const avatar = letters.slice()
  const avatarColors = []
  const sheet = new Image()
  sheet.onload = () => {
    // The first atlas cell contains the standing companion with his straw hat.
    const canvas = document.createElement('canvas')
    canvas.width = 96
    canvas.height = 112
    const ctx = canvas.getContext('2d')
    ctx.drawImage(sheet, 0, 0, 192, 224, 0, 0, 96, 112)
    const rgba = ctx.getImageData(0, 0, 96, 112).data
    const pixels = []
    const colors = new Map()
    for (let offset = 0; offset < rgba.length; offset += 4) {
      if (rgba[offset + 3] < 160) continue
      const pixel = offset / 4
      const rgb = (rgba[offset] << 16) | (rgba[offset + 1] << 8) | rgba[offset + 2]
      if (!colors.has(rgb)) colors.set(rgb, '#' + rgb.toString(16).padStart(6, '0'))
      pixels.push([pixel % 96, Math.floor(pixel / 96), colors.get(rgb)])
    }
    if (!pixels.length) return
    for (let i = 0; i < count; i++) {
      const [x, y, color] = pixels[Math.floor(random() * pixels.length)]
      avatar.set([(x - 48 + random()) / 53, (y - 57 + random()) / 53,
        .08 * (1 - ((x - 48) / 44) ** 2) + random() * .025], i * 3)
      avatarColors[i] = color
    }
  }
  sheet.src = '/hoodie.webp'
  const shapes = [brain, network, avatar, letters, eye];
  const names = ['Brain', 'Network', 'Pixel Ashwin', 'Ashwin', 'Eye'];
  const period = 5;
  const phase = t => Math.floor(t / period) % shapes.length;
  function camera(yaw, pitch) {
    const c = cos(yaw), s = sin(yaw), v = cos(pitch), w = sin(pitch);
    return [c, s, v, w];
  }
  function rotate([c,s,v,w], [x,y,z]) {
    const d = c*z - s*x;
    return [c*x + s*z, v*y - w*d, w*y + v*d];
  }

  function line(ctx, a, b, opacity, width) {
    ctx.globalAlpha = opacity;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(a[0],a[1]);
    ctx.lineTo(b[0],b[1]);
    ctx.stroke();
  }
  function light(ctx, x, y, radius, color, strength) {
    const g = ctx.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(.13, color);
    g.addColorStop(.37, color + '55');
    g.addColorStop(1, color + '00');
    ctx.globalAlpha = strength;
    ctx.fillStyle = g;
    ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
  }

  // A sparse depth map keeps the far cortex from obscuring folds on the near side.
  const zMap = new Float32Array(160*160);
  function particles(ctx, t, yaw, pitch, pointer, color, scale) {
    const index = phase(t);
    const u = (t % period - 3.15) / 1.85;
    const a = shapes[index], b = shapes[(index + 1) % shapes.length];
    const blend = ease(u);
    const weight = shape => a === shape ? 1-blend : b === shape ? blend : 0;
    const cortex = weight(brain), avatarWeight = weight(avatar), mark = weight(letters);
    const networkWeight = weight(network),vision=weight(eye);
    const gazeX=.085*Math.tanh(3*sin(t*2.3))+.038*(pointer?.x||0),gazeY=.038*sin(t*2.7)
    const blink=vision*.95*Math.exp(-(((t%period-2.35)/.095)**2))
    const view = camera(yaw - .42*cortex + .24*sin(t*.59) - mark*.14,
      pitch - .32*cortex + .095*sin(t*.7) - mark*.1);
    const [c,s,v,w] = view;
    zMap.fill(-2);
    const size = 1;
    for (let i = 0; i < count; i++) {
      const j = i*3, n = noise[i];
      const f = ease(u*1.33 - n*.33);
      const arc = f*(1-f)*1.38;
      let x = a[j] + f*(b[j]-a[j]) + arc*globe[j];
      let y = a[j+1] + f*(b[j+1]-a[j+1]) + arc*globe[j+1];
      let z = a[j+2] + f*(b[j+2]-a[j+2]) + arc*globe[j+2];
      if(vision){
        if(eyeKind[i]>=4){x+=vision*gazeX;y+=vision*gazeY}
        y+=blink*(-.048*x-y)
      }
      if (mark) {
        const scatter = mark * (.008 + .23*ease((n-.91)*12)*(.5+.5*sin(t*1.7+n*52)));
        x += scatter*globe[j]; y += scatter*globe[j+1]; z += scatter*globe[j+2];
      }
      const d = c*z - s*x;
      let px = (c*x + s*z)*size, py = (v*y - w*d)*size;
      const pz = (w*y + v*d)*size;
      if (pointer) {
        const dx = px-pointer.x, dy = py-pointer.y;
        const force = clamp(1 - (dx*dx + dy*dy)*10) ** 2 * pointer.power*(1-vision);
        px += force*(dx*.75 + globe[j]*(.042+mark*.24));
        py += force*(dy*.75 + globe[j+1]*(.042+mark*.24));
      }
      projected[j] = px; projected[j+1] = py; projected[j+2] = pz;
      if (cortex > .01) {
        const cell = (80+px*60|0) + (80+py*60|0)*160;
        for (let k = cell-160; k <= cell+160; k += 160) {
          zMap[k] = max(pz,zMap[k]); zMap[k+1] = max(pz,zMap[k+1]); zMap[k-1] = max(pz,zMap[k-1]);
        }
      }
    }

    ctx.strokeStyle = color;
    if (networkWeight) {
      for (const [a,b] of links) line(ctx,rotate(view,a),rotate(view,b),networkWeight*.33,1/scale);
      for (const node of layers.flat()) {
        const [x,y] = rotate(view,node);
        light(ctx,x,y,.1,color,.95*networkWeight);
      }
    }
    const firing = [];
    const sweep = (t*.56 % 2.8) - 1.4;
    const base = max(.0065, 1.18/scale);
    for (let i = 0; i < count; i++) {
      const j = i*3, x = projected[j], y = projected[j+1], z = projected[j+2], n = noise[i];
      let brightness = .26 + z*.25 + n*.46;
      let accent = n > .862;
      if (cortex) {
        const cell = (80+x*60|0) + (80+y*60|0)*160;
        const visible = clamp(1-(zMap[cell]-z-.05)*4.5);
        const nz = c*normals[j+2] - s*normals[j];
        const shade = clamp(.29 + .56*(w*normals[j+1]+v*nz)
            - .47*(v*normals[j+1]-w*nz) - .28*(c*normals[j]+s*normals[j+2]));
        const pulse = clamp(1 - Math.abs(x+y*.28-sweep)*5.5);
        brightness += cortex * ((.09 + .91*visible)*(.12 + shade*.76 + .24*n + pulse*.38) - brightness);
        if (visible > .65 && n > .989) firing.push([x,y,z,pulse]);
        if (pulse > .45 && n > .4) accent = true;
      }
      brightness += avatarWeight * (.97 - brightness);
      if(vision){
        const kind=eyeKind[i]
        let lit=eyeLight[i]
        if(kind===3&&(eye[j]-gazeX)**2+(eye[j+1]+.036-gazeY)**2<.173)lit=0
        if(kind>=4)lit*=1-blink
        brightness+=vision*(lit-brightness)
        if(vision>.35)accent=kind===4?n>.085:kind===1?n>.28:kind===2
      } if (networkWeight) brightness *= 1 - .55*networkWeight;
      if (mark && z < -.07) { accent = true; brightness *= .8; }
      if (brightness < .05) continue;
      const radius = avatarWeight * .013 + base*(.73 + n*.68 + z*.18 + cortex*.26);
      ctx.globalAlpha = clamp(brightness);
      ctx.fillStyle = avatarWeight > .5 && avatarColors[i] ? avatarColors[i] : accent ? color : '#f1f7ff';
      ctx.fillRect(x-radius*.5,y-radius*.5,radius,radius);
    }

    if (networkWeight) {
      for (let k = 0; k < links.length; k += 5) {
        const [from,to] = links[k], f = (t*.62 + k*.21)%1;
        const [x,y] = rotate(view, from.map((p,i) => p+(to[i]-p)*f));
        light(ctx,x,y,.034,color,networkWeight);
      }
    }
    // Short connections and a traveling wave of activity on the visible hemisphere.
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < firing.length; i++) {
      const p = firing[i];
      for (let k = i+1; k < firing.length; k++) {
        const q = firing[k];
        const length = (p[0]-q[0])**2 + (p[1]-q[1])**2 + (p[2]-q[2])**2;
        if (length < .055) line(ctx,p,q,cortex*(.22+.5*p[3]),.8/scale);
      }
      const pulse = .5+.5*sin(t*2.6+p[0]*9+p[2]*3);
      light(ctx,p[0],p[1],.028+.028*pulse+.05*p[3],color,cortex*(.45+.45*pulse));
    }
  }

  return { particles, names, period, phase };
}
