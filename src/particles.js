import { cortexData } from './cortex.js'

export function createParticleModels(logoPath) {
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

  const logo = new Path2D(logoPath);
  logo.moveTo(90, 37);
  logo.arc(85, 37, 5, 0, tau);
  const sampler = document.createElement('canvas').getContext('2d');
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

    let x, h;
    do { x = random()*90; h = random()*44; } while (!sampler.isPointInPath(logo, x, h));
    const depth = random() < .52 ? (random() < .5 ? -1 : 1) : 2 * random() - 1;
    letters.set([(x-45)/43, (h-22)/43, depth*.12], j);

    const [a,b] = links[i % links.length];
    const u = random();
    for (let k = 0; k < 3; k++) {
      network[j+k] = i % 3 ? a[k] + (b[k] - a[k])*u + .007*(random()-.5)
        : a[k] + globe[j+k]*.056;
    }
  }

  const shapes = [brain, network, globe, letters];
  const names = ['Brain', 'Network', 'Sphere', 'AN'];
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
    const cortex = weight(brain), sphere = weight(globe), mark = weight(letters);
    const networkWeight = weight(network);
    const view = camera(yaw - .42*cortex + .24*sin(t*.59) + sphere*(t % (period*shapes.length))*.14 - mark*.14,
      pitch - .32*cortex + .095*sin(t*.7) - mark*.1);
    const [c,s,v,w] = view;
    zMap.fill(-2);
    const size = 1 - .145*sphere;
    for (let i = 0; i < count; i++) {
      const j = i*3, n = noise[i];
      const f = ease(u*1.33 - n*.33);
      const arc = f*(1-f)*1.38;
      let x = a[j] + f*(b[j]-a[j]) + arc*globe[j];
      let y = a[j+1] + f*(b[j+1]-a[j+1]) + arc*globe[j+1];
      let z = a[j+2] + f*(b[j+2]-a[j+2]) + arc*globe[j+2];
      if (mark) {
        const scatter = mark * (.008 + .23*ease((n-.91)*12)*(.5+.5*sin(t*1.7+n*52)));
        x += scatter*globe[j]; y += scatter*globe[j+1]; z += scatter*globe[j+2];
      }
      const d = c*z - s*x;
      let px = (c*x + s*z)*size, py = (v*y - w*d)*size;
      const pz = (w*y + v*d)*size;
      if (pointer) {
        const dx = px-pointer.x, dy = py-pointer.y;
        const force = clamp(1 - (dx*dx + dy*dy)*10) ** 2 * pointer.power;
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
      if (sphere) {
        const band = sin(y*26 + x*4 + z*7 + t*1.6);
        brightness *= 1 + sphere*(.57*band - .15);
        if (band > .5) accent = true;
      }
      if (networkWeight) brightness *= 1 - .55*networkWeight;
      if (mark && z < -.07) { accent = true; brightness *= .8; }
      if (brightness < .05) continue;
      const radius = base*(.73 + n*.68 + z*.18 + cortex*.26);
      ctx.globalAlpha = clamp(brightness);
      ctx.fillStyle = accent ? color : '#f1f7ff';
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
