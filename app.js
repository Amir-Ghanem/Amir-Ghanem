{
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lang = () => root.lang === 'ar' ? 'ar' : 'en';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// The screens of each scene: file, English label, Arabic label. "*" files exist per language.
const SCREENS = {
  offices: [
    ['gov-dashboard', 'The whole city at a glance', 'المدينة كلها في نظرة'],
    ['gov-evaluations', 'Quarterly evaluations', 'التقييم الربعي'],
    ['gov-violations', 'Violations', 'المخالفات'],
    ['gov-executive', 'Executive dashboard', 'لوحة القيادة التنفيذية'],
    ['gov-reports', 'Reports', 'التقارير']],
  baraem: [
    ['bar-today', 'The branch today', 'الفرع اليوم'],
    ['bar-admissions', 'Admissions', 'القبول'],
    ['bar-children-*', 'Children and families', 'الأطفال والأسر'],
    ['bar-shifts', 'Staff shifts', 'ورديات الموظفين'],
    ['bar-payroll-*', 'Payroll', 'الرواتب'],
    ['bar-phone', 'On the phone', 'على الموبايل']],
  operations: [
    ['ops-pmo', 'Projects', 'المشاريع'],
    ['ops-stages', 'From tender to contract', 'من الطرح إلى العقد'],
    ['ops-claims', 'Payment claims', 'المستخلصات'],
    ['ops-quality', 'Field quality', 'الجودة الميدانية'],
    ['ops-tasks', 'Tasks', 'المهام'],
    ['ops-nursery', 'Plant nursery', 'المشتل']],
  lawyer: [
    ['law-dashboard-*', "The office's day", 'يوم المكتب'],
    ['law-cases-*', 'Every case', 'كل القضايا'],
    ['law-case-*', 'One case, one file', 'ملف واحد لكل قضية'],
    ['law-agenda-*', 'The hearings agenda', 'أجندة الجلسات']],
};
// The path of one click: the word the digits draw, the step, and what happens there.
const PATH = [
  ['CLICK', 'The screen', 'React checks the form before anything is sent.', 'ضغطة', 'الشاشة', 'يتحقق React من النموذج قبل إرسال أي شيء.'],
  ['API', 'The door', 'ASP.NET Core asks who you are and what you may do.', 'API', 'الباب', 'يسأل ASP.NET Core من أنت، وما المسموح لك.'],
  ['RULE', 'The decision', 'One handler applies one business rule, and nothing else.', 'قرار', 'القرار', 'معالج واحد يطبق قاعدة عمل واحدة، ولا شيء غيرها.'],
  ['SQL', 'The record', 'EF Core saves it to SQL Server, all of it or none of it.', 'SQL', 'السجل', 'يحفظه EF Core في SQL Server، كاملًا أو لا يحفظ شيئًا.'],
  ['LIVE', 'Everyone else', 'SignalR updates the other open screens. No refresh.', 'الآن', 'بقية الفريق', 'يحدّث SignalR الشاشات المفتوحة الأخرى دون إعادة تحميل.'],
];
// The street in "now": the step, and what its windows show.
const STREET = [
  ['units', 'Units', 'A lit window is a rented unit. A dark one is ready to let.', 'الوحدات', 'الشباك المضيء وحدة مؤجرة، والمظلم وحدة جاهزة للتأجير.'],
  ['leases', 'Leases', 'The leases about to end stand out before they do.', 'العقود', 'العقود التي أوشكت على الانتهاء تظهر قبل موعدها.'],
  ['rent', 'Rent', 'Green has paid. Gold is still due.', 'الإيجار', 'الأخضر دفع، والذهبي ما زال مستحقًا.'],
  ['repair', 'Maintenance', 'Each request points to its unit, until the repair is done.', 'الصيانة', 'كل بلاغ يشير إلى وحدته حتى ينتهي الإصلاح.'],
];
function street(svg) {
  let out = '', n = 0;
  // x, width, floors, windows per floor; far buildings first
  for (const [x, w, floors, cols, far] of [[60, 250, 6, 4, 1], [560, 230, 9, 4, 1], [1130, 250, 7, 4, 1], [250, 330, 8, 5], [770, 390, 6, 6]]) {
    const fh = 62, top = 620 - floors * fh - 34, gap = w / (cols + .4), ww = gap * .6;
    out += `<rect class="roof" x="${x - 6}" y="${top - 8}" width="${w + 12}" height="8"/><rect class="${far ? 'far' : 'wall'}" x="${x}" y="${top}" width="${w}" height="${620 - top}"/>`;
    for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
      const h = (n * 37 + f * 11 + c * 5) % 23; n++;
      const k = far ? '' : h % 5 ? ' let' + (h % 7 === 1 ? ' end' : '') + (h % 6 === 2 ? ' due' : '') + (h === 13 ? ' fix' : '') : '';
      out += `<rect class="w${k}" style="--d:${(f * 40 + c * 25)}ms" x="${(x + gap * (c + .4)).toFixed(1)}" y="${top + 20 + f * fh}" width="${ww.toFixed(1)}" height="36"/>`;
    }
  }
  svg.innerHTML = out + '<rect class="ground" x="0" y="620" width="1440" height="3"/>';
}
const src = f => `media/${f.replace('*', lang())}.webp`;

const ease = t => t * t * (3 - 2 * t), range = (v, a, b) => clamp((v - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t;
const films = $$('.film').map((el, i) => {
  const s = { el, id: el.id, first: !i, pin: $('.pin', el), text: $('.text,.intro', el), big: $('.stage,.name', el), stage: $('.stage', el), imgs: [], lis: [], i: -1, n: 0, ready: false };
  const labels = SCREENS[s.id]?.map(x => [x[1], x[2]]) || (s.id === 'click' ? PATH.map(x => [x[1], x[4]]) : s.id === 'now' ? STREET.map(x => [x[1], x[3]]) : []);
  if (labels.length) {
    s.n = labels.length; el.style.setProperty('--hold', (s.n * .6).toFixed(2));
    s.lis = labels.map(([en, ar], k) => {
      const li = document.createElement('li');
      li.innerHTML = `<button type="button"><span class="en">${en}</span><span class="ar">${ar}</span><i></i></button>`;
      li.firstChild.onclick = () => scrollTo({ top: s.top + H + (s.h - 3 * H) * (k + .3) / s.n, behavior: still ? 'auto' : 'smooth' });
      $('.steps', el).append(li); return li;
    });
  }
  const img = (f, en, ar, box) => { const im = new Image(1440, 900); im.decoding = 'async'; Object.assign(im.dataset, { f, en, ar }); box.append(im); return im };
  if (SCREENS[s.id]) s.imgs = SCREENS[s.id].map(x => img(...x, s.stage));
  if (s.id === 'languages') {
    const en = img('bar-children-en', 'The screen in English', 'الشاشة بالإنجليزية', s.stage), ar = img('bar-children-ar', 'The same screen in Arabic', 'الشاشة نفسها بالعربية', $('.over', el));
    s.stage.prepend(en); s.imgs = [en, ar]; s.both = true;
  }
  return s;
});
function loadScene(s) {
  s.ready = true;
  s.imgs.forEach(im => { im.src = src(im.dataset.f); im.alt = `${im.dataset[lang()]}, ${lang() === 'ar' ? 'شاشة من التطبيق ببيانات تجريبية' : 'app screen with sample data'}` });
}
function say(s) { // the word or the street, and the line, of the current step
  if (s.id === 'now') {
    const x = STREET[Math.max(0, s.i)], svg = $('svg', s.el);
    if (!svg.firstChild) street(svg);
    svg.dataset.s = x[0]; $('.say', s.el).textContent = x[lang() === 'ar' ? 4 : 2]; return;
  }
  const [w, , t, wa, , ta] = PATH[Math.max(0, s.i)], ar = lang() === 'ar';
  s.big = $('.name', s.el); s.big.dataset.maskEn = w; s.big.dataset.maskAr = wa; s.big.textContent = ar ? wa : w;
  $('.say', s.el).textContent = ar ? ta : t;
}
function show(s, i) {
  if (s.i === i) return;
  s.i = i;
  s.imgs.forEach((im, k) => im.classList.toggle('on', i >= 0 && (s.both || k === i)));
  s.lis.forEach((li, k) => { li.classList.toggle('on', k === Math.max(0, i)); li.firstChild.setAttribute('aria-current', k === i) });
  if (s.id === 'click' || s.id === 'now') say(s);
  if (s.imgs.length) { s.stage.classList.remove('go'); if (i >= 0) { void s.stage.offsetWidth; s.stage.classList.add('go') } }
}

// Drag the line between the two languages; until someone does, scrolling moves it.
const split = $('#split'), box = split.parentNode; let held = false;
const cut = v => { box.style.setProperty('--s', v + '%'); split.value = v };
split.oninput = () => { held = true; cut(+split.value) };

let H = innerHeight, y = scrollY, busy = 0, active = null, warp = 0, trip = 0;
function measure() {
  H = films[0].pin.offsetHeight;
  for (const s of films) { s.top = s.el.offsetTop; s.h = s.el.offsetHeight }
  move();
}
function film() {
  warp = 0; active = null;
  films.forEach((s, k) => {
    if (!s.ready && y > s.top - H * 2 && y < s.top + s.h + H) loadScene(s);
    const into = s.first ? 1 : clamp((y - s.top) / H), end = s.top + s.h - 2 * H, last = k === films.length - 1, out = last ? 0 : clamp((y - end) / H);
    const live = into > .4 && out < .55 && y < s.top + s.h;
    s.pin.style.visibility = live ? 'visible' : 'hidden';
    if (!last && out > 0 && out < 1) { warp = Math.sin(Math.PI * out); trip = k + out }
    if (!live) { if (into < .4) { show(s, -1); s.el.classList.remove('in'); if (s.both) held = false } return }
    if (into > .4 && out < .5) active = s;
    const a = ease(range(into, .4, 1)), z = range(out, 0, .55), seen = range(into, .4, .65) * (1 - range(out, .08, .34));
    const big = s.stage || s.big || $('table', s.pin), t = s.text || $('h2', s.pin);
    big.style.opacity = seen; if (!still) big.style.transform = into === 1 && !out ? '' : `scale(${(mix(.22, 1, a) * (1 + z * 1.5)).toFixed(4)})`;
    t.style.opacity = range(into, .62, .95) * (1 - range(out, 0, .22)); if (!still) t.style.transform = into === 1 && !out ? '' : `translateY(${((1 - a) * 70 - z * 90).toFixed(1)}px)`;
    s.el.classList.toggle('in', into > .8);
    const p = clamp((y - s.top - H) / (s.h - 3 * H));
    if (into < .72) show(s, -1);
    else show(s, s.n ? Math.min(s.n - 1, Math.floor(p * s.n)) : 0);
    s.lis.forEach((li, j) => li.style.setProperty('--p', clamp(p * s.n - j).toFixed(3)));
    if (s.both) { s.stage.classList.toggle('set', into > .9); if (!held) cut(Math.round(100 - 100 * ease(range(p, .1, .55)) + 50 * ease(range(p, .62, .9)))) }
  });
}
// The film follows the scroll a little behind, so a mouse wheel reads as one smooth move.
function tick() {
  busy = 0; const d = scrollY - y;
  y = still || Math.abs(d) < .5 || Math.abs(d) > H * 2 ? scrollY : y + d * .17;
  film(); if (y !== scrollY) move(); if (still && gl) draw();
}
function move() { busy ||= requestAnimationFrame(tick) }

/* The rain. One shader draws falling digits; where a mask lies (his name, or the next app screen)
   the digits light up in its shape, and then the real screen prints over them. */
const cv = $('#rain'), gl = cv.getContext('webgl', { antialias: false, alpha: false });
const U = {}, masks = new Map();
let paused = false, clock = 0, last = 0, target = null, since = 0, dim = .5, fontReady = false;

function setup() {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;
uniform vec2 R;uniform vec4 B;uniform float T,C,K,D,W,Q;uniform sampler2D A,M;
float h(float n){return fract(sin(n*12.9898)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),c=floor(p/C),f=fract(p/C);
  float s=h(c.x+1.),ph=fract(T*(.05+.09*s)+h(c.x+31.)-c.y/(38.+40.*s));
  float trail=pow(1.-ph,5.),head=smoothstep(.975,1.,1.-ph);
  float g=floor(h2(c+floor(T*(.4+3.*h2(c+3.))))*64.);
  float a=texture2D(A,(vec2(mod(g,8.),floor(g/8.))+f)/8.).r;
  vec2 q=((c+.5)*C-B.xy)/B.zw;
  float in_=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);
  float m=texture2D(M,clamp(q,0.,1.)).r*in_*smoothstep(0.,.25,K*1.25-q.y);
  float v=max(trail*D*(1.-.55*in_*K),m*(.72+.5*trail+.2*h2(c+floor(T*2.))));
  vec3 col=mix(vec3(0.,.86,.35),vec3(.82,1.,.88),clamp(head*D*1.4+max(0.,m-.8)*2.2*trail,0.,1.));
  vec3 o=col*a*v;
  if(W>.001){ // the tunnel: the same digits in rings that rush past the viewer
    vec2 e=p-R*.5;float r=length(e)/R.y;
    vec2 u=vec2((atan(e.y,e.x)/6.28318+.5)*88.,-log(r+.0001)*14.+Q),cc=floor(u),ff=fract(u);
    float n=h2(cc),b=step(.42,n)*smoothstep(.05,.45,r)*(.35+.9*h(cc.x+7.));
    float ga=texture2D(A,(vec2(mod(floor(n*640.),8.),floor(mod(n*6400.,8.)))+vec2(ff.x,ff.y))/8.).r;
    o=mix(o,mix(vec3(0.,.86,.35),vec3(.85,1.,.9),step(.93,n)+.35*smoothstep(.5,1.,r))*ga*b,W);
  }
  gl_FragColor=vec4(vec3(.008,.02,.012)+o,1.);
}`));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  for (const n of 'RBTCKDAMWQ') U[n] = gl.getUniformLocation(pr, n);
  gl.uniform1i(U.A, 0); gl.uniform1i(U.M, 1);
  atlas();
}
function texture(unit, source) {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
  return t;
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); return [c, x] };
function atlas() { // mostly digits, Western and Arabic, with a few letters
  const chars = ('0123456789٠١٢٣٤٥٦٧٨٩'.repeat(2) + 'أبجدهوزحطيكلمنسعفصقرشت').slice(0, 64), [c, x] = canvas(256, 256);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 25px Alexandria,monospace';
  [...chars].forEach((ch, i) => x.fillText(ch, i % 8 * 32 + 16, (i >> 3) * 32 + 17));
  texture(0, c);
}
function mask(el) { // brightness map of a name or a screen
  const key = el.tagName === 'IMG' ? el.src : el.dataset['mask' + (lang() === 'ar' ? 'Ar' : 'En')] + Math.round(el.offsetWidth / el.offsetHeight * 10);
  if (masks.has(key)) return masks.get(key);
  let c, x;
  if (el.tagName === 'IMG') {
    if (!el.complete || !el.naturalWidth) return null;
    const w = 288, h = 180;
    [c, x] = canvas(w, h); x.drawImage(el, 0, 0, w, h);
    try {
      const d = x.getImageData(0, 0, w, h), a = d.data, lum = i => (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / 255;
      // the page colour of the app becomes darkness; whatever differs from it lights up
      const bins = new Uint32Array(32); for (let i = 0; i < a.length; i += 4) bins[Math.min(31, lum(i) * 32 | 0)]++;
      const bg = (bins.indexOf(Math.max(...bins)) + .5) / 32;
      for (let i = 0; i < a.length; i += 4) { const v = clamp(Math.abs(lum(i) - bg) * 2.4 + .07) * 255; a[i] = a[i + 1] = a[i + 2] = v }
      x.putImageData(d, 0, 0);
    } catch { return null } // opened from disk: the browser keeps the pixels private
  } else {
    if (!fontReady) return null;
    const lines = el.dataset['mask' + (lang() === 'ar' ? 'Ar' : 'En')].split('|'), w = 768, h = Math.round(w * el.offsetHeight / el.offsetWidth);
    [c, x] = canvas(w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.font = '800 100px Alexandria,sans-serif';
    const ms = lines.map(l => x.measureText(l)), up = Math.max(...ms.map(m => m.actualBoundingBoxAscent)), dn = Math.max(...ms.map(m => m.actualBoundingBoxDescent)), gap = 16;
    const k = Math.min(w * .98 / Math.max(...ms.map(m => m.width)), h * .97 / ((up + dn) * lines.length + gap * (lines.length - 1)));
    x.setTransform(k, 0, 0, k, w / 2, (h - k * ((up + dn) * lines.length + gap * (lines.length - 1))) / 2);
    lines.forEach((l, i) => x.fillText(l, 0, up + i * (up + dn + gap)));
  }
  const t = texture(1, c); masks.set(key, t); return t;
}
function pick() { // what the digits should draw now: the name, word or screen of the scene in view
  if (active) return active.imgs[Math.max(0, active.both ? 0 : active.i)] || (active.big?.classList.contains('name') ? active.big : null);
  const el = $('#contact .name');
  return el.getBoundingClientRect().top < innerHeight * .8 ? el : null;
}
function size() {
  const d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h) }
  return d;
}
function draw(now = performance.now()) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!paused && !still) clock += dt;
  const d = size(), el = pick(), id = el && (el.src || el.dataset.maskEn) + lang();
  if (id !== target) { target = id; since = now }
  const tex = el && mask(el); if (el && !tex) since = now;
  const r = el ? el.getBoundingClientRect() : { left: 0, top: 0, width: 1, height: 1 }, name = el && el.classList.contains('name');
  dim += ((name ? .5 : .2) - dim) * (still ? 1 : .06);
  if (tex) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex) }
  const k = tex ? still ? 1 : clamp((now - since) / (name ? 1500 : 450)) : 0;
  gl.uniform2f(U.R, cv.width, cv.height);
  gl.uniform4f(U.B, r.left * d, r.top * d, r.width * d, r.height * d);
  gl.uniform1f(U.T, clock + 40); gl.uniform1f(U.C, Math.round((innerWidth < 700 ? 6 : 11) * d));
  gl.uniform1f(U.K, k); gl.uniform1f(U.D, dim);
  gl.uniform1f(U.W, still ? 0 : warp); gl.uniform1f(U.Q, trip * 34 + clock * 2);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function loop(now) { draw(now); requestAnimationFrame(loop) }

function setLang(l) {
  root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
  document.title = l === 'ar' ? 'أمير غانم' : 'Amir Ghanem';
  $('nav').setAttribute('aria-label', l === 'ar' ? 'القائمة الرئيسية' : 'Main');
  films.forEach(s => { if (s.ready) loadScene(s); if (s.id === 'click' || s.id === 'now') say(s) });
}
$('#lang').onclick = () => {
  // keep the reader on the same scene, since text length differs between the languages
  const at = $$('section,footer').find(e => e.getBoundingClientRect().bottom > innerHeight / 2), off = at.getBoundingClientRect().top;
  setLang(lang() === 'ar' ? 'en' : 'ar');
  try { localStorage.setItem('lang', lang()) } catch {}
  scrollBy({ top: at.getBoundingClientRect().top - off, behavior: 'instant' }); measure();
};
const pause = $('#pause');
if (still) pause.hidden = true;
pause.onclick = () => {
  paused = !paused; pause.setAttribute('aria-pressed', paused);
  pause.innerHTML = paused ? '<span class="en">Play</span><span class="ar">تشغيل</span>' : '<span class="en">Pause</span><span class="ar">إيقاف</span>';
};

setLang(lang());
root.classList.toggle('still', still);
addEventListener('scroll', move, { passive: true });
addEventListener('resize', measure);
measure();
const fonts = document.fonts ? Promise.all(['800 40px Alexandria', '600 25px Alexandria'].flatMap(f => [document.fonts.load(f, 'A0'), document.fonts.load(f, 'أ٠')])) : Promise.resolve();
try {
  if (!gl) throw Error('no WebGL');
  setup();
  cv.addEventListener('webglcontextlost', () => root.classList.add('no-gl'));
  fonts.catch(() => {}).then(() => { fontReady = true; atlas(); measure(); if (still) draw() });
  still ? draw() : requestAnimationFrame(loop);
} catch (e) { root.classList.add('no-gl'); cv.remove(); console.warn(e) }
}
