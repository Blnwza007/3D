const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;  
canvas.height = window.innerHeight;
const centerX = canvas.width / 2;
const centerY = canvas.height / 2;

let t = 0;
let time = 0;

const n = 1500
const maxRadius = Math.min(canvas.width, canvas.height) / 2;
const k = maxRadius / Math.sqrt(n)
const height = maxRadius * 0.5;
const c = height / (maxRadius * maxRadius)
const f = maxRadius * 3;
const travel = canvas.width;

const toRad = (deg) => deg * Math.PI / 180
const clamp = (v) => Math.max(0, Math.min(1, v));

const points = Array.from( { length: n }, (_, i) => {
  const radius = k * Math.sqrt(i)
  const angle = toRad(i * 137.5)
  const u = radius / maxRadius
  const w = Math.sin(5 * angle + 4 * u)

  return {
    x: radius * Math.cos(angle),
    y: radius * Math.sin(angle),
    z: radius * radius * c + w * u * maxRadius * 0.1 + (1 - u) * (1 - u) * maxRadius * 0.35,
    u: u,
    speed: (Math.random()* 0.7)+ 0.3,
    lift: Math.random()- 0.5,
    delay: Math.random()* 0.5
  }
})

const tilt = toRad(60);

const frame = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  t += 0.01
  const drawn = []; 
  time += 1 / 60

  if (time > 11) time = 0;

  const bloom =  clamp(time / 3);
  const scatter = clamp((time - 8) / 3);
  const eased =  1 - Math.pow(1 - bloom, 3);

  for (const p of points){
    const px = p.x * eased
    const py = p.y * eased
    const pz = p.z * eased

    const x1 = px * Math.cos(t) - py * Math.sin(t)
    const y1 = px * Math.sin(t) + py * Math.cos(t)
    const z1 = pz

    const x2 = x1
    const y2 = y1 * Math.cos(tilt) - z1 * Math.sin(tilt)
    const z2 = y1 * Math.sin(tilt) + z1 * Math.cos(tilt)

    const zNear = maxRadius * 1.15;
    const zFar  = maxRadius * -0.67;
    const depth = clamp((z2 - zFar) / (zNear - zFar)); 

    const local = clamp((scatter - p.delay) / 0.5);
    const fade = 1 - clamp((local - 0.5 ) / 0.5);
    const l = local * local

    const scale   = f / (f - z2)
    const screenX = centerX + x2 * scale + l * p.speed * travel 
    const screenY = centerY + y2 * scale + l * p.lift * travel * 0.3
    const size = scale * 2

    drawn.push({ z2, screenX, screenY, size, depth, u: p.u, fade });
  }

  drawn.sort((a, b) => a.z2 - b.z2 )

  for (const d of drawn) {
    ctx.fillStyle = `hsl(${345 - 20 * d.u} ${92 - 50 * d.u}% ${20 + 50 * d.depth}%)`
    ctx.globalAlpha = d.fade;
    ctx.fillRect(d.screenX, d.screenY, d.size, d.size);
  }
  ctx.globalAlpha = 1; 
  
  requestAnimationFrame(frame);
}
frame();
