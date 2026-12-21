(function(){
'use strict';
const B = window.BOOK;
const $ = s => document.querySelector(s);
const app = $('#app');
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const esc = s => String(s||'').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TYPES = ['آية','حديث','نقل','لطيفة','فائدة','نداء','دعاء','خلاصة'];

/* ---------- index all items ---------- */
const ALL = [];
const MQS = B.intro ? [...B.maqamat, B.intro] : B.maqamat;
MQS.forEach((m, mi) => {
  if (!m.ready) return;
  m.babs.forEach((b, bi) => b.waqfat.forEach((w, wi) => w.items.forEach((it, ii) => {
    it.id = `${m.id}.${bi}.${wi}.${ii}`; it.m = m; it.w = w; it.b = b;
    ALL.push(it);
  })));
});
const byId = id => ALL.find(x => x.id === id);
const plain = s => String(s).replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');

/* ---------- favorites ---------- */
let FAV = [];
try { FAV = JSON.parse(localStorage.getItem('fafirru-fav') || '[]'); } catch(e) {}
const saveFav = () => { try { localStorage.setItem('fafirru-fav', JSON.stringify(FAV)); } catch(e) {} };
const isFav = id => FAV.includes(id);
function toggleFav(id, btn){
  if (isFav(id)) FAV = FAV.filter(x => x !== id); else FAV.unshift(id);
  saveFav(); if (btn){ btn.classList.toggle('on', isFav(id)); btn.textContent = isFav(id) ? '♥ محفوظة' : '♡ احفظ'; }
  toast(isFav(id) ? 'أُضيفت إلى المفضلة' : 'أُزيلت من المفضلة');
}
function toast(t){ const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 1800); }

function setTheme(m){ document.documentElement.style.setProperty('--c1', m ? m.c1 : '#0F5A4A'); document.documentElement.style.setProperty('--c2', m ? m.c2 : '#14705c'); }

/* ---------- daily ---------- */
function daily(){
  const pool = ALL.filter(x => ['آية','حديث','نداء','لطيفة','دعاء'].includes(x.type) && x.text.split(' ').length < 45);
  const d = new Date(); const k = d.getFullYear()*400 + d.getMonth()*31 + d.getDate();
  return pool[(k * 7919) % pool.length];
}
function srcLine(it){
  if (it.type === 'آية') return it.src ? `[${it.src}]` : '';
  if (it.src) return it.src;
  return `${it.w.k}: ${it.w.title}`;
}
function itemText(it){ return (it.head && it.type !== 'حديث' ? it.head + ': ' : '') + it.text; }

/* ---------- views ---------- */
function itemHTML(it){
  return `<div class="it ${it.type==='آية'?'ayah':''}" style="--c1:${it.m.c1}">
    <div class="ty">${it.type}${it.head && it.type!=='حديث' ? '' : (it.head ? ' · ' + esc(it.head) : '')}</div>
    ${it.head && it.type!=='حديث' ? `<div class="hd">${esc(it.head)}</div>` : ''}
    <div class="tx">${esc(it.text)}</div>
    <div class="sr">${esc(srcLine(it))}</div>
    <div class="acts">
      <button class="p" data-card="${it.id}">🖼 بطاقة</button>
      <button class="p" data-video="${it.id}">🎬 مقطع</button>
      <button data-copy="${it.id}">⧉ نسخ</button>
      <button class="fav ${isFav(it.id)?'on':''}" data-fav="${it.id}">${isFav(it.id)?'♥ محفوظة':'♡ احفظ'}</button>
    </div></div>`;
}
function home(){
  setTheme(null);
  const d = daily();
  app.innerHTML = `<div class="top"><h1>ففروا <span>إلى الله</span></h1><p>تجوّل بين الفوائد.. وانشرها بطاقةً أو حالةً أو مقطعًا</p></div>
  <div class="wrap">
    ${d ? `<div class="daily" style="background:linear-gradient(150deg,${d.m.c2},${d.m.c1})">
      <span class="lbl">فائدة اليوم · ${d.type}</span>
      <div class="tx">${esc(itemText(d))}</div><div class="sr">${esc(srcLine(d))}</div>
      <div class="acts"><button class="pill" data-card="${d.id}">🖼 بطاقة</button><button class="pill" data-video="${d.id}">🎬 مقطع</button><button class="pill o" data-fav="${d.id}">${isFav(d.id)?'♥ محفوظة':'♡ احفظ'}</button></div></div>` : ''}
    ${B.intro ? `<a class="wq" href="#/w/intro/0/0" style="background:linear-gradient(135deg,#fffdf6,#f3e6c6);border-color:#d9be7e"><span class="k" style="background:#9C7A2B">المقدمة</span><b style="font-family:Ruqaa;color:#7A1F3D">إلى من تفرّ؟.. من مقدمة الكتاب</b><span class="n">${AR(B.intro.babs[0].waqfat[0].items.length)}</span></a>` : ''}
    <h2 class="sec">المقامات السبعة</h2>
    <div class="grid">${B.maqamat.map(m => {
      const n = m.ready ? m.babs.reduce((a,b)=>a+b.waqfat.reduce((x,w)=>x+w.items.length,0),0) : 0;
      return `<a class="mq ${m.ready?'':'lock'}" href="${m.ready?'#/m/'+m.id:'javascript:void(0)'}" ${m.ready?'':'data-lock="1"'} style="background:linear-gradient(150deg,${m.c2},${m.c1})">
        <small>${m.label}</small><b>${m.title}</b><div class="cnt">${m.ready ? AR(n)+' فائدة' : 'قريبًا'}</div></a>`;}).join('')}
    </div>
    <div class="foot">من كتاب «ففروا إلى الله» لكليب بن أحمد بن ضيف الله الزهراني<br><a href="https://kmasskmass-svg.github.io/fafirru/">اقرأ الكتاب كاملًا</a></div>
  </div>`;
}
function maqam(id){
  const m = B.maqamat.find(x => x.id === id); if (!m || !m.ready) return home();
  setTheme(m);
  app.innerHTML = `<div class="wrap"><div class="hero" style="background:linear-gradient(150deg,${m.c2},${m.c1})">
    <button class="back" onclick="location.hash='#/'">→ الرئيسية</button>
    <h1>${m.title}</h1><div class="av">${m.ayah}</div></div>
    ${m.babs.map((b, bi) => `<div class="bab">${b.name}${b.title && b.name!=='ختام المقام' ? ': <span>'+b.title+'</span>' : ''}</div>
      ${b.waqfat.map((w, wi) => `<a class="wq" href="#/w/${m.id}/${bi}/${wi}"><span class="k">${w.k}</span><b>${w.title}</b><span class="n">${AR(w.items.length)}</span></a>`).join('')}`).join('')}
  </div>`;
}
let curFilter = 'الكل';
function waqfa(mid, bi, wi){
  const m = MQS.find(x => x.id === mid); const w = m && m.babs[bi] && m.babs[bi].waqfat[wi];
  if (!w) return home();
  setTheme(m);
  const types = ['الكل', ...TYPES.filter(t => w.items.some(i => i.type === t))];
  if (!types.includes(curFilter)) curFilter = 'الكل';
  const list = w.items.filter(i => curFilter === 'الكل' || i.type === curFilter);
  app.innerHTML = `<div class="wrap"><div class="hero" style="background:linear-gradient(150deg,${m.c2},${m.c1})">
    <button class="back" onclick="location.hash='${m.id==='intro'?'#/':'#/m/'+m.id}'">→ ${m.id==='intro'?'الرئيسية':m.title}</button>
    <div style="font-family:Marhey;font-size:13px;margin-top:6px;opacity:.9">${w.k}</div><h1>${w.title}</h1></div>
    <div class="filters">${types.map(t => `<button class="${t===curFilter?'on':''}" data-filter="${t}">${t}</button>`).join('')}</div>
    ${list.map(itemHTML).join('')}
    ${nextPrev(m, +bi, +wi)}
  </div>`;
}
function nextPrev(m, bi, wi){
  const flat = []; m.babs.forEach((b, x) => b.waqfat.forEach((w, y) => flat.push([x, y, w])));
  const i = flat.findIndex(f => f[0] === bi && f[1] === wi);
  const p = flat[i-1], n = flat[i+1];
  return `<div class="two" style="margin:16px 0">${p?`<a class="big g" style="text-align:center;text-decoration:none" href="#/w/${m.id}/${p[0]}/${p[1]}">→ السابقة</a>`:''}${n?`<a class="big g" style="text-align:center;text-decoration:none" href="#/w/${m.id}/${n[0]}/${n[1]}">التالية ←</a>`:''}</div>`;
}
function favView(){
  setTheme(null);
  const list = FAV.map(byId).filter(Boolean);
  app.innerHTML = `<div class="top"><h1 style="font-size:34px">المفضلة</h1><p>ما حفظته من الفوائد</p></div><div class="wrap">
  ${list.length ? list.map(itemHTML).join('') : '<div class="empty">لم تحفظ شيئًا بعد.. اضغط «♡ احفظ» على أي فائدة</div>'}</div>`;
}
function searchView(q){
  setTheme(null);
  app.innerHTML = `<div class="top"><h1 style="font-size:34px">بحث</h1></div><div class="wrap">
    <input class="search" id="q" placeholder="ابحث في الفوائد: توبة، رزق، دعاء…" value="${esc(q||'')}">
    <div id="res"></div></div>`;
  const run = () => {
    const v = plain($('#q').value.trim());
    if (v.length < 2) { $('#res').innerHTML = '<div class="empty">اكتب كلمة أو أكثر</div>'; return; }
    const words = v.split(/\s+/);
    const r = ALL.filter(it => { const t = plain(itemText(it) + ' ' + it.src); return words.every(w => t.includes(w)); }).slice(0, 60);
    $('#res').innerHTML = r.length ? `<div class="note" style="color:#8a7a5a">${AR(r.length)} نتيجة</div>` + r.map(itemHTML).join('') : '<div class="empty">لا نتائج</div>';
  };
  $('#q').addEventListener('input', run); run(); $('#q').focus();
}
function route(){
  const h = location.hash.slice(2).split('/');
  document.querySelectorAll('nav.bot a').forEach(a => a.classList.toggle('on', a.dataset.t === (h[0] || 'home')));
  if (h[0] === 'm') maqam(h[1]);
  else if (h[0] === 'w') waqfa(h[1], h[2], h[3]);
  else if (h[0] === 'fav') favView();
  else if (h[0] === 'search') searchView();
  else if (h[0] === 'random') { const r = ALL[Math.floor(Math.random()*ALL.length)]; const [mid, bi, wi] = r.id.split('.'); curFilter = 'الكل'; location.hash = `#/w/${mid}/${bi}/${wi}`; setTimeout(() => { const el = document.querySelector(`[data-card="${r.id}"]`); el && el.closest('.it').scrollIntoView({behavior:'smooth', block:'center'}); el && el.closest('.it').animate([{boxShadow:'0 0 0 4px #F0CF86'},{boxShadow:'0 0 0 0 transparent'}],{duration:1800}); }, 120); return; }
  else home();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', () => { if ($('#studio').classList.contains('open')) closeStudio(); route(); });
document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return;
  if (t.dataset.card) openStudio(byId(t.dataset.card), 'card');
  else if (t.dataset.video) openStudio(byId(t.dataset.video), 'video');
  else if (t.dataset.fav) toggleFav(t.dataset.fav, t);
  else if (t.dataset.copy) { const it = byId(t.dataset.copy); copy(itemText(it) + '\n' + srcLine(it) + '\n— من كتاب «ففروا إلى الله»'); }
  else if (t.dataset.filter) { curFilter = t.dataset.filter; route(); }
  else if (t.dataset.lock) toast('هذا المقام قريبًا بإذن الله');
});
function copy(s){ (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(() => toast('نُسخت الفائدة')).catch(() => { const ta = document.createElement('textarea'); ta.value = s; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('نُسخت الفائدة'); }); }

/* ================= STUDIO ================= */
const cv = $('#cv'), ctx = cv.getContext('2d');
const ST = { it: null, mode: 'card', size: 'sq', tpl: 'maqam', bg: 'stars', voice: null, voiceDur: 0, water: false, useVoice: false, anim: 0, busy: false };
const FONTS_READY = Promise.all([
  document.fonts.load('700 40px Amiri'), document.fonts.load('400 40px Amiri'),
  document.fonts.load('700 40px Ruqaa'), document.fonts.load('700 40px Marhey'), document.fonts.load('600 40px Marhey')
]).catch(() => {});

function openStudio(it, mode){
  if (!it) return;
  ST.it = it; ST.mode = mode; $('#studio').classList.add('open'); document.body.style.overflow = 'hidden';
  $('#outVideo').style.display = 'none'; cv.style.display = '';
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  FONTS_READY.then(() => { panel(); draw(); });
}
function closeStudio(){ if (ST.busy) return; $('#studio').classList.remove('open'); document.body.style.overflow = ''; cancelAnimationFrame(ST.anim); stopRecVoice(); }
$('#stClose').onclick = closeStudio;
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { if (ST.busy) return; ST.mode = b.dataset.m; document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b)); $('#outVideo').style.display = 'none'; cv.style.display = ''; panel(); draw(); });

function chips(label, key, opts){
  return `<div class="row"><label>${label}</label>${opts.map(([v, t]) => `<button class="ch ${ST[key]===v?'on':''}" data-k="${key}" data-v="${v}">${t}</button>`).join('')}</div>`;
}
function panel(){
  const p = $('#panel');
  if (ST.mode === 'card') {
    p.innerHTML = chips('المقاس', 'size', [['sq','مربع للنشر'],['st','طولي للحالة']]) +
      chips('القالب', 'tpl', [['maqam','لون المقام'],['paper','ورق عتيق'],['night','ليل ونجوم'],['dawn','فجر']]) +
      `<div class="two"><button class="big" id="shareImg">مشاركة البطاقة</button><button class="big g" id="saveImg">حفظ الصورة</button></div>`;
    $('#shareImg').onclick = () => exportImg(true); $('#saveImg').onclick = () => exportImg(false);
  } else {
    const clipOpts = CLIPS.map(c => ['clip:' + c.id, '🎞 ' + c.name]);
    p.innerHTML = chips('مرسومة', 'bg', [['stars','نجوم الليل'],['river','نهر يجري'],['dawn','فجر يطلع'],['clouds','سماء وغيوم']]) +
      (clipOpts.length ? chips('مصوّرة', 'bg', clipOpts) : '') +
      `<div class="row"><label>من جهازك</label><button class="ch ${ST.bg==='file'?'on':''}" id="pickBg">📁 اختر مقطعًا أو صورة</button><input type="file" id="bgFile" accept="video/*,image/*" hidden></div>` +
      `<div class="row"><label>الصوت</label>
        <button class="ch ${ST.useVoice?'on':''}" id="tVoice">🎙 صوتي</button>
        <button class="ch ${ST.water?'on':''}" id="tWater">💧 خرير ماء</button>
        <button class="ch ${!ST.useVoice&&!ST.water?'on':''}" id="tNone">بلا صوت</button></div>
      <div id="recBox" style="display:${ST.useVoice?'block':'none'}">
        <div class="rec" id="rec"><span class="dot"></span><span id="recT">${ST.voice ? 'تسجيلك جاهز: ' + AR(ST.voiceDur.toFixed(0)) + ' ث' : 'اقرأ الفائدة بصوتك'}</span>
          <button id="recBtn" style="margin-right:auto;background:#e53935;color:#fff">${ST.voice ? 'أعد التسجيل' : 'ابدأ التسجيل'}</button>
          ${ST.voice ? '<button id="recPlay" style="background:#fff">▶ استمع</button>' : ''}</div></div>
      <button class="big" id="mkVid">اصنع المقطع</button>
      <div class="prog" id="prog" style="display:none"><div></div></div>
      <div class="note" id="vnote">يُصنع المقطع في جهازك في مثل مدته، فابقَ في هذه الصفحة حتى يكتمل.</div>`;
    $('#tVoice').onclick = () => { ST.useVoice = !ST.useVoice; panel(); };
    $('#tWater').onclick = () => { ST.water = !ST.water; panel(); };
    $('#tNone').onclick = () => { ST.useVoice = false; ST.water = false; panel(); };
    if ($('#recBtn')) $('#recBtn').onclick = toggleRecVoice;
    if ($('#recPlay')) $('#recPlay').onclick = () => new Audio(URL.createObjectURL(ST.voice)).play();
    $('#mkVid').onclick = makeVideo;
    $('#pickBg').onclick = () => $('#bgFile').click();
    $('#bgFile').onchange = e => { const f = e.target.files[0]; if (!f) return; setMediaBg(URL.createObjectURL(f), f.type.startsWith('image') ? 'image' : 'video'); ST.bg = 'file'; panel(); draw(); };
  }
  p.querySelectorAll('.ch[data-k]').forEach(b => b.onclick = () => { ST[b.dataset.k] = b.dataset.v;
    if (b.dataset.v.startsWith('clip:')) { const c = CLIPS.find(x => 'clip:' + x.id === b.dataset.v); setMediaBg(c.src, 'video'); }
    panel(); draw(); });
}

/* ---------- text layout ---------- */
function wrap(text, font, maxW){
  ctx.font = font;
  const words = text.split(/\s+/); const lines = []; let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}
function fit(text, maxW, maxH, maxS, minS, weight){
  for (let s = maxS; s >= minS; s -= 2) {
    const font = `${weight||700} ${s}px Amiri`; const lh = s * 1.75;
    const lines = wrap(text, font, maxW);
    if (lines.length * lh <= maxH) return { font, lh, lines, s };
  }
  const font = `${weight||700} ${minS}px Amiri`; let lines = wrap(text, font, maxW); const lh = minS * 1.75;
  const maxL = Math.floor(maxH / lh); if (lines.length > maxL) { lines = lines.slice(0, maxL); lines[maxL-1] += ' …'; }
  return { font, lh, lines, s: minS };
}
function rr(x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x+r, y); ctx.arcTo(x+w, y, x+w, y+h, r); ctx.arcTo(x+w, y+h, x, y+h, r); ctx.arcTo(x, y+h, x, y, r); ctx.arcTo(x, y, x+w, y, r); ctx.closePath(); }
function hex2rgb(h){ const n = parseInt(h.slice(1), 16); return [n>>16, (n>>8)&255, n&255]; }
function rnd(seed){ let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ---------- backgrounds ---------- */
function bgMaqam(W, H, m){
  const g = ctx.createLinearGradient(0, 0, W*.3, H); g.addColorStop(0, m.c2); g.addColorStop(1, m.c1); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = ctx.createRadialGradient(W*.5, H*.42, 10, W*.5, H*.42, W*.8); r.addColorStop(0, 'rgba(255,255,255,.14)'); r.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = .07; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(W*.5, H*.5, W*(.25 + i*.12), 0, Math.PI*2); ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function bgPaper(W, H, m){
  const g = ctx.createRadialGradient(W*.5, H*.35, 10, W*.5, H*.5, H*.8); g.addColorStop(0, '#FFFDF6'); g.addColorStop(.7, '#F7EEDA'); g.addColorStop(1, '#EBDDBA'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = .25; ctx.strokeStyle = '#e4d3a8'; ctx.lineWidth = 2;
  for (let x = -H; x < W; x += 46) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + H, H); ctx.stroke(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = m.c1; ctx.fillRect(0, 0, W, 14); ctx.fillRect(0, H-14, W, 14);
}
function bgNight(W, H, t){
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#060B1F'); g.addColorStop(.6, '#101C45'); g.addColorStop(1, '#1D2D63'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const R = rnd(7);
  for (let i = 0; i < 170; i++) {
    const x = R()*W, y = R()*H*.92, s = R()*2.4 + .4, ph = R()*6.28, sp = .6 + R()*1.8;
    const a = .35 + .65 * Math.abs(Math.sin(ph + t*sp));
    const dx = ((x - t*6*(s/2)) % W + W) % W;
    ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(dx, y, s * W/1080, 0, 6.28); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // crescent
  const mx = W*.78, my = H*.13, mr = W*.07;
  const mg = ctx.createRadialGradient(mx, my, mr*.5, mx, my, mr*3); mg.addColorStop(0, 'rgba(255,240,200,.25)'); mg.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = mg; ctx.fillRect(mx-mr*3, my-mr*3, mr*6, mr*6);
  ctx.drawImage(moonImg(mr), mx - mr, my - mr);
  // shooting star
  const cyc = t % 7;
  if (cyc < 1.1) { const p = cyc/1.1; const sx = W*(.15 + p*.5), sy = H*(.08 + p*.18); const gr = ctx.createLinearGradient(sx, sy, sx - W*.18, sy - H*.06); gr.addColorStop(0, 'rgba(255,255,255,'+(1-p)+')'); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.strokeStyle = gr; ctx.lineWidth = 3*W/1080; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - W*.18, sy - H*.06); ctx.stroke(); }
}
function bgRiver(W, H, t){
  const g = ctx.createLinearGradient(0, 0, 0, H*.6); g.addColorStop(0, '#1B2A55'); g.addColorStop(.55, '#C46A4B'); g.addColorStop(1, '#F2B56B'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H*.62);
  // sun
  const sx = W*.5, sy = H*.5; const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, W*.5); sg.addColorStop(0, 'rgba(255,230,170,.9)'); sg.addColorStop(.15, 'rgba(255,200,120,.5)'); sg.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H*.62);
  // hills
  const hills = [['#5E3A4E', .50, .05, 1.3], ['#3E2A44', .55, .04, 2.1], ['#2A1E36', .59, .03, 3.3]];
  hills.forEach(([c, base, amp, f]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, H*base - Math.sin(x/W*Math.PI*f + f)*H*amp - Math.sin(x/W*13 + f)*H*.006); ctx.lineTo(W, H); ctx.fill(); });
  // river body
  const rg = ctx.createLinearGradient(0, H*.6, 0, H); rg.addColorStop(0, '#E8A266'); rg.addColorStop(.25, '#6F7FA8'); rg.addColorStop(1, '#1D2B50'); ctx.fillStyle = rg; ctx.fillRect(0, H*.6, W, H*.4);
  // flowing ripples
  const R = rnd(11);
  for (let i = 0; i < 90; i++) {
    const yy = H*.61 + Math.pow(R(), 1.6) * H*.39; const persp = (yy - H*.6) / (H*.4);
    const len = (20 + R()*90) * (0.3 + persp) * W/1080; const sp = (30 + R()*40) * (0.4 + persp);
    const x = ((R()*W + t*sp) % (W + len)) - len;
    ctx.globalAlpha = .25 + .5*R(); ctx.strokeStyle = persp < .3 ? '#FFE1A8' : '#C9D6F2'; ctx.lineWidth = (1 + persp*3) * W/1080;
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + len, yy + Math.sin(t*2 + i)*1.5); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // sun reflection shimmer
  for (let i = 0; i < 14; i++) { const yy = H*.62 + i*H*.018; const w = (W*.16 - i*W*.008) * (1 + .15*Math.sin(t*3 + i)); ctx.globalAlpha = .35 - i*.02; ctx.fillStyle = '#FFE3A8'; ctx.fillRect(W*.5 - w/2 + Math.sin(t*2 + i)*6, yy, w, 3*W/1080); }
  ctx.globalAlpha = 1;
}
function bgDawn(W, H, t, dur){
  const p = Math.min(1, t / Math.max(dur, 1));
  const top = mix([10,18,50], [58,96,160], p), mid = mix([40,40,90], [235,160,110], p), bot = mix([80,60,90], [252,220,160], p);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgb(top)); g.addColorStop(.65, rgb(mid)); g.addColorStop(1, rgb(bot)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const sy = H*(.95 - .25*p), sx = W*.5;
  const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, W*.7); sg.addColorStop(0, `rgba(255,236,180,${.4+.5*p})`); sg.addColorStop(.2, `rgba(255,200,130,${.2+.3*p})`); sg.addColorStop(1, 'rgba(255,200,130,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = `rgba(255,244,214,${.5+.5*p})`; ctx.beginPath(); ctx.arc(sx, sy, W*.09, 0, 6.28); ctx.fill();
  const R = rnd(3); ctx.fillStyle = '#fff';
  for (let i = 0; i < 90; i++) { const x = R()*W, y = R()*H*.6, s = R()*2 + .3; ctx.globalAlpha = (1-p) * (.4 + .6*Math.abs(Math.sin(t + i))); ctx.beginPath(); ctx.arc(x, y, s*W/1080, 0, 6.28); ctx.fill(); }
  ctx.globalAlpha = 1;
  // birds
  ctx.strokeStyle = 'rgba(40,30,40,.7)'; ctx.lineWidth = 2.5*W/1080;
  for (let i = 0; i < 5; i++) { const bx = ((t*40 + i*130) % (W + 200)) - 100, by = H*(.3 + i*.03) + Math.sin(t*2 + i)*8, f = Math.sin(t*8 + i)*8*W/1080 + 10*W/1080; ctx.beginPath(); ctx.moveTo(bx - 14*W/1080, by - f*.5); ctx.quadraticCurveTo(bx - 6*W/1080, by - f, bx, by); ctx.quadraticCurveTo(bx + 6*W/1080, by - f, bx + 14*W/1080, by - f*.5); ctx.stroke(); }
  ctx.fillStyle = '#2A1E2E'; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, H*.9 - Math.sin(x/W*5)*H*.02 - Math.sin(x/W*17)*H*.006); ctx.lineTo(W, H); ctx.fill();
}
function bgClouds(W, H, t){
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4F8FC9'); g.addColorStop(.6, '#9CC6E8'); g.addColorStop(1, '#E7F2FA'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const R = rnd(5);
  for (let i = 0; i < 12; i++) {
    const y = R()*H*.9, s = (.6 + R()) * W*.18, sp = 8 + R()*18; const x = ((R()*W + t*sp) % (W + s*3)) - s*1.5;
    ctx.globalAlpha = .7 + R()*.3;
    for (let k = 0; k < 7; k++) { const cx = x + (k-3)*s*.3, cy = y + Math.sin(k*1.7)*s*.1, cr = s*(.36 + .12*Math.sin(k*2.3));
      const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr); cg.addColorStop(0, 'rgba(255,255,255,.9)'); cg.addColorStop(.6, 'rgba(255,255,255,.55)'); cg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.28); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  const sg = ctx.createRadialGradient(W*.2, H*.12, 0, W*.2, H*.12, W*.5); sg.addColorStop(0, 'rgba(255,250,220,.7)'); sg.addColorStop(1, 'rgba(255,250,220,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
}
/* ---------- real footage backgrounds ---------- */
let CLIPS = [];
fetch('bg/clips.json').then(r => r.ok ? r.json() : []).then(j => Promise.all((j || []).map(c => fetch(c.src, { method: 'HEAD' }).then(r => r.ok ? c : null).catch(() => null)))).then(l => { CLIPS = l.filter(Boolean); }).catch(() => {});
const MEDIA = { el: null, kind: null };
function setMediaBg(src, kind){
  if (MEDIA.el && MEDIA.kind === 'video') { MEDIA.el.pause(); }
  if (kind === 'video') { const v = document.createElement('video'); v.src = src; v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.play().catch(() => {}); MEDIA.el = v; }
  else { const im = new Image(); im.src = src; MEDIA.el = im; }
  MEDIA.kind = kind;
}
function bgMedia(W, H, t, dur){
  const el = MEDIA.el; ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, H);
  if (!el) return;
  const iw = MEDIA.kind === 'video' ? el.videoWidth : el.naturalWidth, ih = MEDIA.kind === 'video' ? el.videoHeight : el.naturalHeight;
  if (!iw || !ih) return;
  let s = Math.max(W / iw, H / ih);
  if (MEDIA.kind === 'image') s *= 1 + .08 * Math.min(1, t / Math.max(dur, 1));   // تقريب بطيء للصورة
  const dw = iw * s, dh = ih * s;
  ctx.drawImage(el, (W - dw) / 2, (H - dh) / 2, dw, dh);
}
const _moon = {};
function moonImg(r){ r = Math.round(r); if (_moon[r]) return _moon[r]; const c = document.createElement('canvas'); c.width = c.height = r*2; const x = c.getContext('2d');
  x.fillStyle = '#F6E7B8'; x.beginPath(); x.arc(r, r, r, 0, 6.283); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(r + r*.45, r - r*.2, r*.9, 0, 6.283); x.fill(); return _moon[r] = c; }
const mix = (a, b, p) => a.map((v, i) => Math.round(v + (b[i]-v)*p));
const rgb = a => `rgb(${a[0]},${a[1]},${a[2]})`;

/* ---------- card ---------- */
function drawCard(){
  const it = ST.it, m = it.m;
  const W = 1080, H = ST.size === 'sq' ? 1080 : 1920;
  cv.width = W; cv.height = H;
  ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const dark = ST.tpl !== 'paper';
  if (ST.tpl === 'maqam') bgMaqam(W, H, m);
  else if (ST.tpl === 'paper') bgPaper(W, H, m);
  else if (ST.tpl === 'night') bgNight(W, H, 3);
  else bgDawn(W, H, 7, 10);
  const fg = dark ? '#FFFFFF' : '#1d3a33', gold = dark ? '#F0CF86' : '#9C7A2B', accent = dark ? '#F6DFA4' : m.c1;
  // frame
  ctx.strokeStyle = dark ? 'rgba(240,207,134,.7)' : m.c1; ctx.lineWidth = 3; rr(40, 40, W-80, H-80, 26); ctx.stroke();
  ctx.lineWidth = 1.2; ctx.strokeStyle = dark ? 'rgba(240,207,134,.4)' : 'rgba(156,122,43,.6)'; rr(54, 54, W-108, H-108, 20); ctx.stroke();
  // top pill
  const label = it.type;
  ctx.font = '700 34px Marhey'; const pw = ctx.measureText(label).width + 60;
  const ty = ST.size === 'sq' ? 130 : 240;
  ctx.fillStyle = dark ? 'rgba(255,255,255,.16)' : m.c1; rr(W/2 - pw/2, ty - 30, pw, 60, 30); ctx.fill();
  ctx.fillStyle = dark ? '#fff' : '#fff'; ctx.fillText(label, W/2, ty + 2);
  // body
  const top = ty + 70, bottom = H - (ST.size === 'sq' ? 230 : 380);
  let y0 = top;
  if (it.head && it.type !== 'حديث') {
    const hf = fit(it.head, W - 220, 160, 54, 34);
    ctx.fillStyle = accent; ctx.font = hf.font;
    hf.lines.forEach((l, i) => ctx.fillText(l, W/2, y0 + hf.lh*(i + .5)));
    y0 += hf.lines.length * hf.lh + 10;
  }
  const isAyah = it.type === 'آية';
  const f = fit(it.text, W - 200, bottom - y0, ST.size === 'sq' ? 66 : 74, 30);
  const blockH = f.lines.length * f.lh; let y = y0 + (bottom - y0 - blockH)/2;
  ctx.fillStyle = isAyah ? (dark ? '#FFF3D0' : '#0B5D3B') : fg; ctx.font = f.font;
  if (dark) { ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 10; }
  f.lines.forEach((l, i) => ctx.fillText(l, W/2, y + f.lh*(i + .5)));
  ctx.shadowBlur = 0;
  // source
  const src = srcLine(it); const s0 = src.split(/[،.]/)[0];
  ctx.fillStyle = gold; ctx.font = '400 30px Amiri';
  const sl = wrap(isAyah ? src : s0, '400 30px Amiri', W - 240).slice(0, 2);
  const sy = H - (ST.size === 'sq' ? 190 : 330);
  sl.forEach((l, i) => ctx.fillText(l, W/2, sy + i*44));
  // brand
  ctx.fillStyle = gold; ctx.fillRect(W/2 - 60, H - (ST.size === 'sq' ? 140 : 240), 120, 2);
  ctx.font = '700 46px Ruqaa'; ctx.fillStyle = dark ? '#fff' : m.c1; ctx.fillText('ففروا إلى الله', W/2, H - (ST.size === 'sq' ? 100 : 190));
  ctx.font = '400 24px Amiri'; ctx.fillStyle = dark ? 'rgba(255,255,255,.75)' : '#7a6a4a'; ctx.fillText('من كتاب «ففروا إلى الله» — كليب بن أحمد الزهراني', W/2, H - (ST.size === 'sq' ? 66 : 145));
}

/* ---------- video frame ---------- */
function videoPlan(dur){
  const it = ST.it; const W = 720, H = 1280;
  ctx.direction = 'rtl';
  const head = it.head && it.type !== 'حديث' ? it.head : '';
  const f = fit(it.text, W - 150, H*.5, 50, 24);
  return { W, H, head, f };
}
function drawVideoFrame(t, dur, plan){
  const { W, H, head, f } = plan; const it = ST.it, m = it.m;
  if (cv.width !== W) { cv.width = W; cv.height = H; }
  ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (ST.bg.startsWith('clip:') || ST.bg === 'file') bgMedia(W, H, t, dur); else if (ST.bg === 'stars') bgNight(W, H, t); else if (ST.bg === 'river') bgRiver(W, H, t); else if (ST.bg === 'dawn') bgDawn(W, H, t, dur); else bgClouds(W, H, t);
  // readability veil
  const k = ST.bg === 'clouds' ? .5 : (ST.bg.startsWith('clip:') || ST.bg === 'file') ? .45 : .36;
  const vg = ctx.createLinearGradient(0, 0, 0, H); vg.addColorStop(0, 'rgba(0,0,0,'+(k*.4)+')'); vg.addColorStop(.15, 'rgba(0,0,0,'+k+')'); vg.addColorStop(.8, 'rgba(0,0,0,'+k+')'); vg.addColorStop(1, 'rgba(0,0,0,'+(k*1.3)+')'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  const fadeIn = Math.min(1, t / .8);
  // label
  ctx.globalAlpha = fadeIn; ctx.font = '700 24px Marhey'; const label = it.type; const pw = ctx.measureText(label).width + 44;
  ctx.fillStyle = 'rgba(255,255,255,.18)'; rr(W/2 - pw/2, H*.2 - 22, pw, 44, 22); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(label, W/2, H*.2 + 1);
  let y0 = H*.2 + 50;
  if (head) { ctx.font = '700 36px Amiri'; ctx.fillStyle = '#F6DFA4'; wrap(head, '700 36px Amiri', W - 160).slice(0,2).forEach((l, i) => ctx.fillText(l, W/2, y0 + 30 + i*58)); y0 += 40 + 58*Math.min(2, wrap(head,'700 36px Amiri',W-160).length); }
  // lines reveal
  const n = f.lines.length; const revealEnd = Math.max(2, (ST._revealDur || dur - 3));
  const blockH = n * f.lh; const yStart = Math.max(y0, H*.5 - blockH/2);
  ctx.font = f.font; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 12;
  f.lines.forEach((l, i) => {
    const ts = .9 + (revealEnd - .9) * (i / n); const a = Math.max(0, Math.min(1, (t - ts) / .7));
    ctx.globalAlpha = a; ctx.fillStyle = it.type === 'آية' ? '#FFF3D0' : '#fff';
    ctx.fillText(l, W/2, yStart + f.lh*(i + .5) + (1 - a) * 14);
  });
  ctx.shadowBlur = 0;
  // source + brand
  const a2 = Math.max(0, Math.min(1, (t - revealEnd) / .8));
  ctx.globalAlpha = a2; ctx.font = '400 22px Amiri'; ctx.fillStyle = '#F0CF86';
  const src = srcLine(it); ctx.fillText(it.type === 'آية' ? src : src.split(/[،.]/)[0], W/2, H*.82);
  ctx.globalAlpha = fadeIn; ctx.font = '700 36px Ruqaa'; ctx.fillStyle = '#fff'; ctx.fillText('ففروا إلى الله', W/2, H*.9);
  ctx.font = '400 17px Amiri'; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillText('من كتاب «ففروا إلى الله» — كليب بن أحمد الزهراني', W/2, H*.93);
  ctx.globalAlpha = 1;
  // maqam color strip
  ctx.fillStyle = m.c2; ctx.fillRect(0, H - 8, W, 8);
}
function textDur(){ const w = ST.it.text.split(/\s+/).length; return Math.max(10, Math.min(40, 4 + w * 0.55)); }
function draw(){
  cancelAnimationFrame(ST.anim);
  if (ST.mode === 'card') { drawCard(); return; }
  const dur = ST.useVoice && ST.voice ? Math.max(ST.voiceDur + 2, 8) : textDur();
  ST._revealDur = ST.useVoice && ST.voice ? Math.max(2, ST.voiceDur) : dur - 3;
  const plan = videoPlan(dur); const t0 = performance.now();
  const loop = () => { const t = ((performance.now() - t0) / 1000) % (dur + 1); drawVideoFrame(t, dur, plan); ST.anim = requestAnimationFrame(loop); };
  loop();
}

/* ---------- export image ---------- */
function exportImg(share){
  drawCard();
  cv.toBlob(async blob => {
    const name = 'ففروا-إلى-الله-' + Date.now() + '.png';
    const file = new File([blob], name, { type: 'image/png' });
    if (share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: 'من كتاب «ففروا إلى الله»' }); } catch(e) {}
    } else download(blob, name);
  }, 'image/png');
}
function download(blob, name){ const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); toast('حُفظ الملف'); }

/* ---------- voice recording ---------- */
let recMR = null, recStream = null, recT0 = 0, recTimer = 0;
async function toggleRecVoice(){
  if (recMR && recMR.state === 'recording') { recMR.stop(); return; }
  try { recStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch(e) { toast('لم يُسمح باستعمال الميكروفون'); return; }
  const chunks = []; const type = ['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
  recMR = new MediaRecorder(recStream, type ? { mimeType: type } : {});
  recMR.ondataavailable = e => e.data.size && chunks.push(e.data);
  recMR.onstop = async () => {
    clearInterval(recTimer); recStream.getTracks().forEach(t => t.stop());
    ST.voice = new Blob(chunks, { type: recMR.mimeType || 'audio/webm' });
    try { const ac = new (window.AudioContext || window.webkitAudioContext)(); const buf = await ac.decodeAudioData(await ST.voice.arrayBuffer()); ST.voiceDur = buf.duration; ST.voiceBuf = buf; ac.close(); }
    catch(e) { ST.voiceDur = (performance.now() - recT0) / 1000; }
    panel(); draw();
  };
  recMR.start(); recT0 = performance.now();
  $('#rec').classList.add('on'); $('#recBtn').textContent = 'إيقاف'; 
  recTimer = setInterval(() => { const s = (performance.now() - recT0) / 1000; $('#recT').textContent = 'يسجّل.. ' + AR(s.toFixed(0)) + ' ث'; if (s > 60) recMR.stop(); }, 250);
}
function stopRecVoice(){ if (recMR && recMR.state === 'recording') recMR.stop(); }

/* ---------- water sound (generated) ---------- */
function waterNode(ac, dest, vol){
  const len = ac.sampleRate * 4; const buf = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let last = 0; for (let i = 0; i < len; i++) { const w = Math.random()*2 - 1; last = (last + .02*w) / 1.02; d[i] = last * 3.5; } }
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = .7;
  const lfo = ac.createOscillator(); lfo.frequency.value = .35; const lg = ac.createGain(); lg.gain.value = 260; lfo.connect(lg); lg.connect(bp.frequency);
  const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 180;
  // babble: second noisy layer with faster modulation
  const src2 = ac.createBufferSource(); src2.buffer = buf; src2.loop = true; src2.playbackRate.value = 1.7;
  const bp2 = ac.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.value = 1500; bp2.Q.value = 2.5;
  const lfo2 = ac.createOscillator(); lfo2.frequency.value = 3.1; const lg2 = ac.createGain(); lg2.gain.value = 600; lfo2.connect(lg2); lg2.connect(bp2.frequency);
  const g = ac.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(vol, ac.currentTime + 1.2);
  const g2 = ac.createGain(); g2.gain.value = .35;
  src.connect(bp); bp.connect(hp); hp.connect(g); src2.connect(bp2); bp2.connect(g2); g2.connect(g); g.connect(dest);
  src.start(); src2.start(); lfo.start(); lfo2.start();
  return { stop: (at) => { g.gain.linearRampToValueAtTime(0, at); }, g };
}

/* ---------- make video ---------- */
async function makeVideo(){
  if (ST.busy) return;
  if (!window.MediaRecorder || !cv.captureStream) { toast('متصفحك لا يدعم صنع المقاطع، جرّب كروم أو سفاري الحديث'); return; }
  if (ST.useVoice && !ST.voice) { toast('سجّل صوتك أولًا، أو ألغِ خيار «صوتي»'); return; }
  ST.busy = true; cancelAnimationFrame(ST.anim);
  const btn = $('#mkVid'); btn.disabled = true; btn.textContent = 'يُصنع المقطع…';
  $('#prog').style.display = 'block'; const bar = $('#prog div');
  const dur = ST.useVoice ? Math.max(ST.voiceDur + 2, 8) : textDur();
  ST._revealDur = ST.useVoice ? Math.max(2, ST.voiceDur) : dur - 3;
  const plan = videoPlan(dur);
  if (MEDIA.el && MEDIA.kind === 'video' && (ST.bg.startsWith('clip:') || ST.bg === 'file')) { try { MEDIA.el.currentTime = 0; await MEDIA.el.play(); } catch(e) {} }
  drawVideoFrame(0, dur, plan);
  const vStream = cv.captureStream(30);
  let ac = null, tracks = [...vStream.getVideoTracks()], water = null;
  if (ST.useVoice || ST.water) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); await ac.resume();
    const dest = ac.createMediaStreamDestination();
    if (ST.water) water = waterNode(ac, dest, ST.useVoice ? .10 : .22);
    if (ST.useVoice) {
      let buf = ST.voiceBuf; if (!buf) buf = await ac.decodeAudioData(await ST.voice.arrayBuffer());
      const s = ac.createBufferSource(); s.buffer = buf; const vg = ac.createGain(); vg.gain.value = 1.1; s.connect(vg); vg.connect(dest); s.start(ac.currentTime + .8);
    }
    tracks = tracks.concat(dest.stream.getAudioTracks());
  }
  const stream = new MediaStream(tracks);
  const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
  const mime = types.find(t => MediaRecorder.isTypeSupported(t)) || '';
  const mr = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 5e6 } : { videoBitsPerSecond: 5e6 });
  const chunks = []; mr.ondataavailable = e => e.data.size && chunks.push(e.data);
  const done = new Promise(r => mr.onstop = r);
  mr.start(250);
  const t0 = performance.now();
  await new Promise(res => {
    const step = () => {
      const t = (performance.now() - t0) / 1000;
      drawVideoFrame(Math.min(t, dur), dur, plan);
      bar.style.width = Math.min(100, t / dur * 100) + '%';
      if (water && t > dur - 1.3 && !water._s) { water._s = 1; water.stop(ac.currentTime + 1.2); }
      if (t >= dur) return res();
      requestAnimationFrame(step);
    };
    step();
  });
  mr.stop(); await done; if (ac) ac.close();
  const outType = (mr.mimeType || mime || 'video/webm').split(';')[0];
  const blob = new Blob(chunks, { type: outType });
  const ext = outType.includes('mp4') ? 'mp4' : 'webm';
  const vid = $('#outVideo'); vid.src = URL.createObjectURL(blob); vid.style.display = ''; cv.style.display = 'none'; vid.play().catch(() => {});
  ST.busy = false; btn.disabled = false; btn.textContent = 'اصنع مقطعًا آخر';
  $('#vnote').innerHTML = `<div class="two"><button class="big" id="shareVid">مشاركة المقطع</button><button class="big g" id="saveVid">حفظ المقطع</button></div>` + (ext === 'webm' ? '<div class="note">صيغة المقطع webm؛ يعمل في واتساب على أندرويد، وقد تحتاج تحويله على بعض الأجهزة.</div>' : '');
  const name = 'ففروا-إلى-الله-' + Date.now() + '.' + ext;
  $('#shareVid').onclick = async () => { const file = new File([blob], name, { type: outType }); if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text: 'من كتاب «ففروا إلى الله»' }); } catch(e) {} } else download(blob, name); };
  $('#saveVid').onclick = () => download(blob, name);
}

/* ---------- PWA ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
route();
})();
