/* ======================================================
   قوت - توصيل طلبات · ملف السكربتات
   ====================================================== */

/* ----- بناء مسار الحلزون (نفس الحلزون الذي يجسّد الهوية) ----- */
function spiralPath(cx, cy, startR, endR, turns, startAngle){
  const steps = 300;
  let d = '';
  for(let i = 0; i <= steps; i++){
    const t = i / steps;
    const theta = startAngle + t * turns * Math.PI * 2;
    const r = startR + (endR - startR) * t;
    const x = cx + r * Math.cos(theta);
    const y = cy + r * Math.sin(theta);
    d += (i === 0 ? 'M' : 'L') + x.toFixed(2) + ' ' + y.toFixed(2) + ' ';
  }
  return d;
}

/* ----- وضع مسارات الحلزون في الشعار والخلفية ----- */
const logoPath = spiralPath(60, 60, 6, 45, 2.35, -1.35);
const bgPath   = spiralPath(200, 200, 14, 188, 3.05, -1.35);

const logoEl = document.getElementById('logoSpiralPath');
const bgEl = document.getElementById('bgSpiralPath');
if(logoEl) logoEl.setAttribute('d', logoPath);
if(bgEl) bgEl.setAttribute('d', bgPath);

/* ----- دوران الشعار مع تسارع عند اللمس (فيزيائي ناعم) ----- */
const logoWrap = document.getElementById('logoWrap');
const logoSvg  = logoWrap ? logoWrap.querySelector('svg') : null;
const BASE_SPEED = 14, BOOST_SPEED = 76;   // درجة/ثانية
let angle = 0, speed = BASE_SPEED, targetSpeed = BASE_SPEED, last = performance.now();

function spinLoop(now){
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  speed += (targetSpeed - speed) * Math.min(1, dt * 2.6);
  angle = (angle + speed * dt) % 360;
  if(logoSvg) logoSvg.style.transform = `rotate(${angle}deg)`;
  requestAnimationFrame(spinLoop);
}
if(logoSvg) requestAnimationFrame(spinLoop);

if(logoWrap){
  logoWrap.setAttribute('role', 'button');
  logoWrap.setAttribute('tabindex', '0');
  logoWrap.setAttribute('aria-label', 'شعار قوت');
  const press  = () => { targetSpeed = BOOST_SPEED; logoWrap.classList.add('pressed'); };
  const release = () => { targetSpeed = BASE_SPEED; logoWrap.classList.remove('pressed'); };
  logoWrap.addEventListener('pointerdown', press);
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  logoWrap.addEventListener('keydown', (e) => { if(e.key === 'Enter' || e.key === ' '){ press(); } });
  logoWrap.addEventListener('keyup', release);
}

/* ----- الإطار ذو الزوايا المقصوصة: يمتد على كامل طول الصفحة ----- */
const shell = document.querySelector('.page-shell');
const frameSvg  = document.getElementById('frameSvg');
const framePath = document.getElementById('framePath');
const triTL = document.getElementById('triTL');
const triTR = document.getElementById('triTR');
const triBL = document.getElementById('triBL');
const triBR = document.getElementById('triBR');

function drawFrame(){
  if(!shell || !frameSvg) return;
  const W = shell.offsetWidth;
  const H = shell.offsetHeight;
  if(!W || !H) return;

  const m = W < 480 ? 10 : 13;                      // مسافة الإطار من الحواف
  const s = Math.min(W < 480 ? 52 : 86, W * 0.15);  // حجم المثلثات
  const x0 = m, y0 = m, x1 = W - m, y1 = H - m;

  frameSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  frameSvg.setAttribute('width', W);
  frameSvg.setAttribute('height', H);

  framePath.setAttribute('d',
    `M ${x0 + s} ${y0} L ${x1 - s} ${y0} L ${x1} ${y0 + s} L ${x1} ${y1 - s} L ${x1 - s} ${y1} L ${x0 + s} ${y1} L ${x0} ${y1 - s} L ${x0} ${y0 + s} Z`);

  triTL.setAttribute('points', `${x0} ${y0} ${x0 + s} ${y0} ${x0} ${y0 + s}`);
  triTR.setAttribute('points', `${x1} ${y0} ${x1 - s} ${y0} ${x1} ${y0 + s}`);
  triBL.setAttribute('points', `${x0} ${y1} ${x0 + s} ${y1} ${x0} ${y1 - s}`);
  triBR.setAttribute('points', `${x1} ${y1} ${x1 - s} ${y1} ${x1} ${y1 - s}`);
}

drawFrame();
window.addEventListener('resize', drawFrame);
if('ResizeObserver' in window) new ResizeObserver(drawFrame).observe(shell);
if(document.fonts && document.fonts.ready) document.fonts.ready.then(drawFrame);

/* ----- شريط عبارات متحرك: تكرار المحتوى للحلقة السلسة ----- */
const track = document.getElementById('tickerTrack');
if(track) track.innerHTML += track.innerHTML;

/* ----- توليد رموز QR لروابط التحميل ----- */
const URL_APPLE   = 'https://apps.apple.com/sa/app/%D9%82%D9%88%D8%AA-%D8%AA%D9%88%D8%B5%D9%8A%D9%84-%D8%B7%D9%84%D8%A8%D8%A7%D8%AA/id6740815271?l=ar';
const URL_ANDROID = 'https://play.google.com/store/apps/details?id=com.psitsa.qoot_customer';

function fillQR(imgId, url){
  const img = document.getElementById(imgId);
  if(!img) return;
  if(typeof QRCode === 'undefined'){
    img.style.display = 'none';
    const note = img.closest('.qr-card')?.querySelector('.qr-note');
    if(note){ note.textContent = 'تعذّر توليد الكود'; note.style.color = '#B5651D'; }
    img.alt = 'تعذّرت توليد كود QR';
    return;
  }
  QRCode.toDataURL(url, {
    width: 320, margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#E07A3A', light: '#FFFFFF' }
  })
  .then(dataUrl => { img.src = dataUrl; })
  .catch(() => { img.alt = 'تعذّر توليد كود QR'; });
}

fillQR('qrApple', URL_APPLE);
fillQR('qrAndroid', URL_ANDROID);
