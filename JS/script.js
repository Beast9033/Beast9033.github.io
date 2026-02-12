const sounds = {
  type: new Audio('sound/type.mp3'),       
  confirm: new Audio('sound/confirm.mp3'),
  hover: new Audio('sound/hover.mp3')      
};

sounds.type.volume = 0.6;
sounds.confirm.volume = 0.8;
sounds.hover.volume = 0.7;

let isTyping = false;

let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let lastMove = 0;
const throttleMs = 50;

document.addEventListener('mousemove', e => {
  const now = Date.now();
  if (now - lastMove < throttleMs) return;
  lastMove = now;

  mouse.x = e.clientX;
  mouse.y = e.clientY;
  document.documentElement.style.setProperty('--mx', `${mouse.x}px`);
  document.documentElement.style.setProperty('--my', `${mouse.y}px`);

  document.getElementById('cursor').style.left = `${mouse.x}px`;
  document.getElementById('cursor').style.top  = `${mouse.y}px`;
}, { passive: true });

const cursor = document.getElementById('cursor');
document.addEventListener('mousedown', () => cursor.classList.add('active'), { passive: true });
document.addEventListener('mouseup',   () => cursor.classList.remove('active'), { passive: true });

const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン'.split('');
const fontSize = 14;
const columns = Math.floor(canvas.width / fontSize);
const drops = new Array(columns).fill(1);

const particles = [];
class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height * 0.7;
    this.size = Math.random() * 1.8 + 0.4;
    this.alpha = Math.random() * 0.35 + 0.12;
    this.hue = 260 + Math.random() * 50;
    this.vy = Math.random() * 0.35 + 0.08;
  }
  update() {
    this.y += this.vy;
    if (this.y > canvas.height) this.reset();
    const dx = mouse.x - this.x;
    const dy = mouse.y - this.y;
    const d = Math.hypot(dx, dy);
    if (d < 160) {
      this.x -= dx * 0.003;
      this.y -= dy * 0.003;
    }
  }
  draw() {
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = `hsla(${this.hue},80%,70%,${this.alpha})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

for (let i = 0; i < 50; i++) particles.push(new Particle());

function animate() {
  ctx.fillStyle = 'rgba(2,0,10,0.07)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(179,136,255,0.3)';
  ctx.font = `${fontSize}px monospace`;
  drops.forEach((y, i) => {
    const text = chars[Math.floor(Math.random() * chars.length)];
    const x = i * fontSize;
    ctx.fillText(text, x, y * fontSize);
    if (y * fontSize > canvas.height && Math.random() > 0.982) drops[i] = 0;
    drops[i]++;
  });

  particles.forEach(p => { p.update(); p.draw(); });

  requestAnimationFrame(animate);
}
animate();

window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}, { passive: true });

const consoleEl = document.getElementById('console');
const loaderLines = [
  "YUGVERSE SINGULARITY ACTIVATING...",
  "ORIGIN NODE SYNCHRONIZED...",
  "STREAMING FRAGMENTS...",
  "HOLOGRAPHIC FIELD COLLAPSING...",
  "IMMERSION PROTOCOL → ENGAGED"
];
let line = 0, ch = 0;
function type() {
  if (line < loaderLines.length) {
    if (ch <= loaderLines[line].length) {
      consoleEl.textContent += loaderLines[line][ch++] || '';
      
      if (ch % 3 === 0) {
        sounds.type.currentTime = 0;
        sounds.type.play().catch(e => console.error('Type sound error:', e.message));
      }
      
      setTimeout(type, Math.random() * 55 + 45);
    } else {
      consoleEl.textContent += '\n';
      ch = 0; line++;
      setTimeout(type, 1100);
    }
  } else {
    setTimeout(() => document.getElementById('loader').classList.add('hidden'), 2000);
  }
}
type();

const sections = document.querySelectorAll('.section');
const footer = document.querySelector('footer');
const obs = new IntersectionObserver(es => {
  es.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      if (e.target === footer) footer.classList.add('visible');
    }
  });
}, { threshold: 0.18 });
sections.forEach(s => obs.observe(s));
obs.observe(footer);

const fragText = {
  keep: "> GENESIS UNLOCKED: Origin Keeper materialized. Signature immutable. Directive: safeguard the first spark.",
  protect: "> DEFENSE MATRIX ONLINE: Distortion layers active. Anomalies purged. Integrity stable.",
  reimagine: "> ASCENSION CYCLE STARTED: 67%... Lattice expanding. Collective invited. Rewrite now."
};

document.querySelectorAll('.hold').forEach(el => {
  el.addEventListener('mouseenter', () => {
    sounds.hover.currentTime = 0;
    sounds.hover.play().catch(e => console.error('Hover sound error:', e.message));
  }, { passive: true });

  let t;
  el.addEventListener('pointerdown', () => {
    t = setTimeout(() => {
      el.classList.add('revealed');
      const target = document.getElementById(el.dataset.target);
      target.classList.add('show');

      sounds.confirm.currentTime = 0;
      sounds.confirm.play().catch(e => console.error('Confirm sound error:', e.message));

      let i = 0;
      function tp() {
        if (i <= fragText[el.dataset.target].length) {
          target.textContent += fragText[el.dataset.target][i++];
          
          if (i % 3 === 0) {
            sounds.type.currentTime = 0;
            sounds.type.play().catch(e => console.error('Typing sound error:', e.message));
          }
          
          setTimeout(tp, Math.random() * 40 + 35);
        }
      }
      tp();
      el.textContent = 'FRAGMENT UNLOCKED';
    }, 1400);
  }, { passive: true });
  el.addEventListener('pointerup pointerleave', () => clearTimeout(t), { passive: true });
});

let lastS = 0;
window.addEventListener('scroll', () => {
  const n = Date.now();
  if (n - lastS < 200) return;
  lastS = n;
  const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight);
  document.querySelector('h1').style.animationDuration = `${10 - pct*6}s`;
}, { passive: true });