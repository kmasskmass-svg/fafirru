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
      ${ayahRefs(it) ? `<button data-listen="${it.id}">🔊 استمع</button>` : ''}
      <button class="add ${BASKET.includes(it.id)?'on':''}" data-add="${it.id}">➕ للمقطع</button>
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
  else if (t.dataset.video) { const it = byId(t.dataset.video); const q = BASKET.length ? [...new Set([...BASKET, it.id])].map(byId).filter(Boolean) : [it]; openStudio(it, 'video', q); }
  else if (t.dataset.fav) toggleFav(t.dataset.fav, t);
  else if (t.dataset.add) addToBasket(t.dataset.add);
  else if (t.dataset.listen) listenAyah(byId(t.dataset.listen), t);
  else if (t.dataset.copy) { const it = byId(t.dataset.copy); copy(itemText(it) + '\n' + srcLine(it) + '\n— من كتاب «ففروا إلى الله»'); }
  else if (t.dataset.filter) { curFilter = t.dataset.filter; route(); }
  else if (t.dataset.lock) toast('هذا المقام قريبًا بإذن الله');
});
function copy(s){ (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(() => toast('نُسخت الفائدة')).catch(() => { const ta = document.createElement('textarea'); ta.value = s; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('نُسخت الفائدة'); }); }

/* ================= STUDIO ================= */
const cv = $('#cv'), ctx = cv.getContext('2d');
const ST = { it: null, queue: [], mode: 'card', size: 'sq', tpl: 'maqam', bg: 'stars', voice: null, voiceDur: 0, water: false, useVoice: false, echo: 'none', split: true, useQari: false, qLoading: false, anim: 0, busy: false, preview: null };
const FONTS_READY = Promise.all([
  document.fonts.load('700 40px Amiri'), document.fonts.load('400 40px Amiri'),
  document.fonts.load('700 40px Ruqaa'), document.fonts.load('700 40px Marhey'), document.fonts.load('600 40px Marhey')
]).catch(() => {});

function openStudio(it, mode, queue){
  if (!it) return;
  ST.it = it; ST.mode = mode; ST.queue = queue && queue.length ? queue.slice() : [it]; ST.parts = null; $('#studio').classList.add('open'); document.body.style.overflow = 'hidden';
  $('#outVideo').style.display = 'none'; cv.style.display = '';
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  FONTS_READY.then(() => { panel(); draw(); });
}
function closeStudio(){ if (ST.busy) return; stopPreview(); $('#studio').classList.remove('open'); document.body.style.overflow = ''; cancelAnimationFrame(ST.anim); stopRecVoice(); }
$('#stClose').onclick = closeStudio;
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { if (ST.busy) return; stopPreview(); ST.mode = b.dataset.m; document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b)); $('#outVideo').style.display = 'none'; cv.style.display = ''; panel(); draw(); });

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
    const q = ST.queue; const tot = totalDur();
    p.innerHTML = `<div id="parts"></div>` +
      `<div class="qbox"><div class="qh">فوائد المقطع (${AR(q.length)}) · المدة نحو ${AR(Math.round(tot))} ث</div>
        ${q.map((it, i) => `<div class="qi"><span class="qn">${AR(i+1)}</span><span class="qt">${esc(itemText(it)).slice(0, 70)}…</span>
          ${i > 0 ? `<button data-up="${i}" title="تقديم">▲</button>` : ''}${q.length > 1 ? `<button data-rm="${i}" title="حذف">✕</button>` : ''}</div>`).join('')}
        <div class="note">لإضافة فائدة أخرى: أغلق هذه النافذة واضغط «➕ للمقطع» على أي فائدة، ثم افتح المقطع من الشريط السفلي.</div></div>` +
      chips('مرسومة', 'bg', [['stars','نجوم الليل'],['river','نهر يجري'],['dawn','فجر يطلع'],['clouds','سماء وغيوم']]) +
      (clipOpts.length ? chips('مصوّرة', 'bg', clipOpts) : '') +
      `<div class="row"><label>من جهازك</label><button class="ch ${ST.bg==='file'?'on':''}" id="pickBg">📁 اختر مقطعًا أو صورة</button><input type="file" id="bgFile" accept="video/*,image/*" hidden></div>` +
      (ST.queue.some(it => ayahRefs(it)) ? `<div class="row"><label>الآيات</label><button class="ch ${ST.useQari?'on':''}" id="tQari">📖 بصوت قارئ</button>
        <select id="qSel" class="qsel">${QARIS.map(q => `<option value="${q[0]}" ${q[0]===QARI?'selected':''}>${q[2]}</option>`).join('')}</select>
        ${ST.qLoading ? '<span class="note">… تُحمَّل التلاوة</span>' : ''}</div>
        <div class="row"><label></label>${savedQaris().includes(QARI) ? '<span class="note">✓ تلاوات الكتاب بهذا الصوت محفوظة على جهازك</span>' : `<button class="ch" id="qDl">${_dl ? '⬇ ' + AR(_dl.done) + ' / ' + AR(_dl.total) : '⬇ احفظ آيات الكتاب كلها بهذا الصوت (للعمل دون إنترنت)'}</button>`}</div>
        ${ST.useQari && ST.queue.some(it => recitOf(it) && recitOf(it).partial) ? '<div class="note">⚠ بعض الآيات في الكتاب جزءٌ من آية أطول، فيتلوها القارئ كاملة؛ عاينها قبل الاعتماد.</div>' : ''}` : '') +
      `<div class="row"><label>الصوت</label>
        <button class="ch ${ST.useVoice?'on':''}" id="tVoice">🎙 صوتي</button>
        <button class="ch ${ST.water?'on':''}" id="tWater">💧 خرير ماء</button>
        <button class="ch ${!ST.useVoice&&!ST.water?'on':''}" id="tNone">بلا صوت</button></div>
      <div id="recBox" style="display:${ST.useVoice?'block':'none'}">
        <div class="qh">اضغط على أي مقطع لتقرأه وتسجّله وحده</div>
        <div class="tiles">${q.map((it, i) => { const v = VOICES[it.id], r = recitOf(it); return `<button class="tile ${r?'qari':v?'done':''}" data-recfor="${i}"><b>المقطع ${AR(i+1)}</b><small>${r ? '📖 بصوت القارئ' : v ? '✓ مسجّل · ' + AR(v.dur.toFixed(0)) + ' ث' : '🎙 لم يُسجّل'}</small></button>`; }).join('')}</div>
        ${chips('الصدى', 'echo', [['none','بلا صدى'],['room','خفيف'],['hall','متوسط'],['mosque','واسع كالمسجد']])}
      </div>
      ${tot > 30 ? `<div class="row"><label>الحالة</label><button class="ch ${ST.split?'on':''}" id="tSplit">✂ قسّمه أجزاءً كلٌّ منها ٣٠ ثانية (${Math.ceil(tot / 29.5) === 2 ? 'جزآن' : AR(Math.ceil(tot / 29.5)) + ' أجزاء'})</button></div>` : ''}
      <div class="two"><button class="big g" id="pvVid">${ST.preview ? '■ أوقف المعاينة' : '▶ معاينة قبل الاعتماد'}</button><button class="big" id="mkVid">اعتمد واصنع المقطع</button></div>
      <div class="prog" id="prog" style="display:none"><div></div></div>
      <div class="note" id="vnote">المعاينة تعرض المقطع بصوته وصداه دون حفظ. فإذا رضيته فاضغط «اعتمد»؛ يُصنع في جهازك في مثل مدته، فابقَ في الصفحة حتى يكتمل.</div>`;
    if ($('#qDl')) $('#qDl').onclick = saveAllAyat;
    if ($('#tQari')) { $('#tQari').onclick = () => { ST.useQari = !ST.useQari; stopPreview(); if (ST.useQari) prepareQari(); else { panel(); draw(); } }; $('#qSel').onchange = e => { QARI = e.target.value; try { localStorage.setItem('fafirru-qari', QARI); } catch(x) {} stopPreview(); if (ST.useQari) prepareQari(); }; }
    $('#tVoice').onclick = () => { ST.useVoice = !ST.useVoice; stopPreview(); panel(); };
    $('#tWater').onclick = () => { ST.water = !ST.water; stopPreview(); panel(); };
    $('#tNone').onclick = () => { ST.useVoice = false; ST.water = false; stopPreview(); panel(); };
    if ($('#tSplit')) $('#tSplit').onclick = () => { ST.split = !ST.split; panel(); };
    p.querySelectorAll('[data-recfor]').forEach(b => b.onclick = () => { stopPreview(); openRec(+b.dataset.recfor); });
    $('#mkVid').onclick = () => { stopPreview(); makeVideo(); };
    $('#pvVid').onclick = () => { if (ST.preview) { stopPreview(); panel(); draw(); } else startPreview(); };
    $('#pickBg').onclick = () => $('#bgFile').click();
    $('#bgFile').onchange = e => { const f = e.target.files[0]; if (!f) return; setMediaBg(URL.createObjectURL(f), f.type.startsWith('image') ? 'image' : 'video'); ST.bg = 'file'; panel(); draw(); };
    p.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { ST.queue.splice(+b.dataset.rm, 1); syncBasket(); stopPreview(); panel(); draw(); });
    p.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const i = +b.dataset.up; [ST.queue[i-1], ST.queue[i]] = [ST.queue[i], ST.queue[i-1]]; syncBasket(); stopPreview(); panel(); draw(); });
    if (ST.parts) showParts();
  }
  p.querySelectorAll('.ch[data-k]').forEach(b => b.onclick = () => { ST[b.dataset.k] = b.dataset.v; if (b.dataset.k !== 'echo') stopPreview();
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

/* ---------- video: scenes ---------- */
const W_V = 720, H_V = 1280;
function sceneText(it){ return it.text; }
function wordsOf(it){ return (it.text + ' ' + (it.head || '')).split(/\s+/).length; }
function itemDur(it){ return Math.max(7, Math.min(32, 3.5 + wordsOf(it) * 0.5)); }
const VOICES = {};
const hasVoice = () => ST.queue.some(it => recitOf(it) || (ST.useVoice && VOICES[it.id]));
function sceneLens(){ const q = ST.queue; return q.map((it, i) => { const r = recitOf(it); const v = r || (ST.useVoice && VOICES[it.id]); return v ? v.dur + (i === q.length - 1 ? 2.6 : 1.6) : itemDur(it); }); }
function totalDur(){ return sceneLens().reduce((s, x) => s + x, 0); }
function buildPlan(){
  ctx.direction = 'rtl';
  const dur = totalDur(); const q = ST.queue;
  // scene lengths: by text, or proportional to words when there is a voice
  const lens = sceneLens();
  let t = 0;
  const scenes = q.map((it, i) => {
    const head = it.head && it.type !== 'حديث' ? it.head : '';
    const f = fit(sceneText(it), W_V - 150, H_V * (head ? .44 : .5), 50, 24);
    const sc = { it, head, f, start: t, len: lens[i] }; t += lens[i]; return sc;
  });
  return { W: W_V, H: H_V, dur, scenes };
}
function drawBg(W, H, t, dur){
  if (ST.bg.startsWith('clip:') || ST.bg === 'file') bgMedia(W, H, t, dur); else if (ST.bg === 'stars') bgNight(W, H, t); else if (ST.bg === 'river') bgRiver(W, H, t); else if (ST.bg === 'dawn') bgDawn(W, H, t, dur); else bgClouds(W, H, t);
  const k = ST.bg === 'clouds' ? .5 : (ST.bg.startsWith('clip:') || ST.bg === 'file') ? .45 : .36;
  const vg = ctx.createLinearGradient(0, 0, 0, H); vg.addColorStop(0, 'rgba(0,0,0,'+(k*.4)+')'); vg.addColorStop(.15, 'rgba(0,0,0,'+k+')'); vg.addColorStop(.8, 'rgba(0,0,0,'+k+')'); vg.addColorStop(1, 'rgba(0,0,0,'+(k*1.3)+')'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}
function drawVideoFrame(t, plan){
  const { W, H, dur, scenes } = plan;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  drawBg(W, H, t, dur);
  let si = scenes.findIndex(s => t < s.start + s.len); if (si < 0) si = scenes.length - 1;
  const sc = scenes[si], it = sc.it, lt = t - sc.start, last = si === scenes.length - 1;
  const fin = Math.min(1, lt / .6), fout = last ? 1 : Math.max(0, Math.min(1, (sc.len - lt) / .5));
  const A = fin * fout;
  // counter for several items
  if (scenes.length > 1) { ctx.globalAlpha = .85; ctx.font = '600 20px Marhey'; ctx.fillStyle = '#F0CF86'; ctx.fillText(AR(si + 1) + ' / ' + AR(scenes.length), W/2, H*.14); }
  ctx.globalAlpha = A; ctx.font = '700 24px Marhey'; const label = it.type; const pw = ctx.measureText(label).width + 44;
  ctx.fillStyle = 'rgba(255,255,255,.18)'; rr(W/2 - pw/2, H*.2 - 22, pw, 44, 22); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(label, W/2, H*.2 + 1);
  let y0 = H*.2 + 50;
  if (sc.head) { const hl = wrap(sc.head, '700 36px Amiri', W - 160).slice(0, 2); ctx.font = '700 36px Amiri'; ctx.fillStyle = '#F6DFA4'; hl.forEach((l, i) => ctx.fillText(l, W/2, y0 + 30 + i*58)); y0 += 40 + 58*hl.length; }
  const f = sc.f, n = f.lines.length; const revealEnd = Math.max(1.6, sc.len - (last ? 2.4 : 1.6));
  const blockH = n * f.lh; const yStart = Math.max(y0, H*.5 - blockH/2);
  ctx.font = f.font; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 12;
  f.lines.forEach((l, i) => {
    const ts = .5 + (revealEnd - .5) * (i / n); const a = Math.max(0, Math.min(1, (lt - ts) / .6));
    ctx.globalAlpha = a * fout; ctx.fillStyle = it.type === 'آية' ? '#FFF3D0' : '#fff';
    ctx.fillText(l, W/2, yStart + f.lh*(i + .5) + (1 - a) * 14);
  });
  ctx.shadowBlur = 0;
  const a2 = Math.max(0, Math.min(1, (lt - revealEnd) / .6)) * fout;
  ctx.globalAlpha = a2; ctx.font = '400 22px Amiri'; ctx.fillStyle = '#F0CF86';
  const src = srcLine(it); ctx.fillText(it.type === 'آية' ? src : src.split(/[،.]/)[0], W/2, H*.82);
  if (recitOf(it)) { ctx.globalAlpha = A * .9; ctx.font = '400 19px Amiri'; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillText('بصوت الشيخ ' + qariName(QARI), W/2, H*.855); }
  ctx.globalAlpha = Math.min(1, t / .8); ctx.font = '700 36px Ruqaa'; ctx.fillStyle = '#fff'; ctx.fillText('ففروا إلى الله', W/2, H*.9);
  ctx.font = '400 17px Amiri'; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillText('من كتاب «ففروا إلى الله» — كليب بن أحمد الزهراني', W/2, H*.93);
  ctx.globalAlpha = 1;
  ctx.fillStyle = it.m.c2; ctx.fillRect(0, H - 8, W * Math.min(1, t / dur), 8);
}
function draw(){
  cancelAnimationFrame(ST.anim);
  if (ST.mode === 'card') { drawCard(); return; }
  if (ST.parts) return;
  const plan = buildPlan(); const t0 = performance.now();
  const loop = () => { const t = ((performance.now() - t0) / 1000) % (plan.dur + 1); drawVideoFrame(Math.min(t, plan.dur), plan); ST.anim = requestAnimationFrame(loop); };
  loop();
}

/* ---------- audio graph: voice + echo + water ---------- */
function impulse(ac, seconds, decay){
  const rate = ac.sampleRate, len = Math.floor(rate * seconds), buf = ac.createBuffer(2, len, rate);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
  return buf;
}
const ECHO = { none: null, room: { sec: 1.2, decay: 3, wet: .22, delay: 0 }, hall: { sec: 2.2, decay: 2.6, wet: .34, delay: .12 }, mosque: { sec: 3.6, decay: 2.2, wet: .48, delay: .22 } };
function echoBus(ac, dest){
  const bus = ac.createGain(); const dry = ac.createGain(); dry.gain.value = 1.05; bus.connect(dry); dry.connect(dest);
  const e = ECHO[ST.echo];
  if (e) {
    const conv = ac.createConvolver(); conv.buffer = impulse(ac, e.sec, e.decay);
    const wet = ac.createGain(); wet.gain.value = e.wet; bus.connect(conv); conv.connect(wet); wet.connect(dest);
    if (e.delay) { const dl = ac.createDelay(1); dl.delayTime.value = e.delay; const fb = ac.createGain(); fb.gain.value = .28; const dg = ac.createGain(); dg.gain.value = .3; bus.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(dg); dg.connect(dest); }
  }
  return bus;
}
async function voiceBuf(ac, v){ return v.buf || (v.buf = await ac.decodeAudioData(await v.blob.arrayBuffer())); }
async function buildAudio(ac, dest, at, plan){
  const nodes = { srcs: [], water: null };
  if (ST.water) nodes.water = waterNode(ac, dest, hasVoice() ? .10 : .22);
  if (hasVoice()) {
    const bus = echoBus(ac, dest);
    for (const sc of plan.scenes) {
      const r = recitOf(sc.it);
      if (r) { const s = ac.createBufferSource(); s.buffer = r.buf; const g = ac.createGain(); g.gain.value = 1; s.connect(g); g.connect(dest); s.start(ac.currentTime + (at || 0) + sc.start + .45); nodes.srcs.push(s); continue; }
      const v = ST.useVoice && VOICES[sc.it.id]; if (!v) continue;
      const s = ac.createBufferSource(); s.buffer = await voiceBuf(ac, v); s.connect(bus);
      s.start(ac.currentTime + (at || 0) + sc.start + .45); nodes.srcs.push(s);
    }
  }
  return nodes;
}
async function playOne(id){
  stopPreview(); const v = VOICES[id]; if (!v) return;
  const ac = new (window.AudioContext || window.webkitAudioContext)(); await ac.resume();
  const s = ac.createBufferSource(); s.buffer = await voiceBuf(ac, v); s.connect(echoBus(ac, ac.destination)); s.start();
  ST.preview = { ac, voiceOnly: true };
  setTimeout(() => { if (ST.preview && ST.preview.ac === ac) stopPreview(); }, (v.dur + 4) * 1000);
}
async function startPreview(){
  if (ST.useVoice && !hasVoice()) { toast('سجّل مقطعًا واحدًا على الأقل، أو ألغِ خيار «صوتي»'); return; }
  if (ST.qLoading) { toast('انتظر حتى تُحمَّل التلاوة'); return; }
  stopPreview(); cancelAnimationFrame(ST.anim);
  $('#outVideo').style.display = 'none'; cv.style.display = ''; ST.parts = null;
  const plan = buildPlan();
  let ac = null;
  if (hasVoice() || ST.water) { ac = new (window.AudioContext || window.webkitAudioContext)(); await ac.resume(); await buildAudio(ac, ac.destination, 0, plan); }
  if (MEDIA.el && MEDIA.kind === 'video' && (ST.bg.startsWith('clip:') || ST.bg === 'file')) { try { MEDIA.el.currentTime = 0; MEDIA.el.play(); } catch(e) {} }
  const t0 = performance.now(); ST.preview = { ac };
  $('#pvVid').textContent = '■ أوقف المعاينة';
  const loop = () => { if (!ST.preview) return; const t = (performance.now() - t0) / 1000; drawVideoFrame(Math.min(t, plan.dur), plan); if (t >= plan.dur + .4) { stopPreview(); if ($('#pvVid')) $('#pvVid').textContent = '▶ أعد المعاينة'; return; } ST.anim = requestAnimationFrame(loop); };
  loop();
}
function stopPreview(){ if (!ST.preview) return; try { ST.preview.ac && ST.preview.ac.close(); } catch(e) {} ST.preview = null; cancelAnimationFrame(ST.anim); }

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

/* ---------- Qur'an reciters (ayah-by-ayah from everyayah.com) ---------- */
const QARIS = [
 ['ar.alafasy','Alafasy_128kbps','مشاري العفاسي'],['ar.husary','Husary_128kbps','محمود خليل الحصري'],['ar.minshawi','Minshawy_Murattal_128kbps','محمد صديق المنشاوي'],
 ['ar.abdulbasitmurattal','Abdul_Basit_Murattal_192kbps','عبد الباسط عبد الصمد'],['ar.mahermuaiqly','MaherAlMuaiqly128kbps','ماهر المعيقلي'],['ar.abdurrahmaansudais','Abdurrahmaan_As-Sudais_192kbps','عبد الرحمن السديس'],
 ['ar.saoodshuraym','Saood_ash-Shuraym_128kbps','سعود الشريم'],['ar.hudhaify','Hudhaify_128kbps','علي الحذيفي'],['ar.muhammadayyoub','Muhammad_Ayyoub_128kbps','محمد أيوب'],
 ['ar.shaatree','Abu_Bakr_Ash-Shaatree_128kbps','أبو بكر الشاطري'],['ar.ahmedajamy','Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net','أحمد العجمي'],['ar.hanirifai','Hani_Rifai_192kbps','هاني الرفاعي'],
 ['ar.muhammadjibreel','Muhammad_Jibreel_128kbps','محمد جبريل'],['ar.abdullahbasfar','Abdullah_Basfar_192kbps','عبد الله بصفر']];
const AYC = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const SURAS = 'الفاتحة البقرة آل_عمران النساء المائدة الأنعام الأعراف الأنفال التوبة يونس هود يوسف الرعد إبراهيم الحجر النحل الإسراء الكهف مريم طه الأنبياء الحج المؤمنون النور الفرقان الشعراء النمل القصص العنكبوت الروم لقمان السجدة الأحزاب سبأ فاطر يس الصافات ص الزمر غافر فصلت الشورى الزخرف الدخان الجاثية الأحقاف محمد الفتح الحجرات ق الذاريات الطور النجم القمر الرحمن الواقعة الحديد المجادلة الحشر الممتحنة الصف الجمعة المنافقون التغابن الطلاق التحريم الملك القلم الحاقة المعارج نوح الجن المزمل المدثر القيامة الإنسان المرسلات النبأ النازعات عبس التكوير الانفطار المطففين الانشقاق البروج الطارق الأعلى الغاشية الفجر البلد الشمس الليل الضحى الشرح التين العلق القدر البينة الزلزلة العاديات القارعة التكاثر العصر الهمزة الفيل قريش الماعون الكوثر الكافرون النصر المسد الإخلاص الفلق الناس'.split(' ').map(s => s.replace('_', ' '));
const toInt = s => parseInt(String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), 10);
function ayahRefs(it){
  if (it.type !== 'آية' || !it.src) return null;
  const m = it.src.match(/^(.+?):\s*([٠-٩0-9]+)(?:\s*[–\-]\s*([٠-٩0-9]+))?/); if (!m) return null;
  const si = SURAS.indexOf(m[1].trim()); if (si < 0) return null;
  const a1 = toInt(m[2]), a2 = m[3] ? toInt(m[3]) : a1; if (!(a1 >= 1 && a2 >= a1 && a2 <= AYC[si])) return null;
  let base = 0; for (let i = 0; i < si; i++) base += AYC[i];
  const out = []; for (let k = a1; k <= a2 && out.length < 8; k++) out.push(base + k); return out;
}
let QARI = 'ar.alafasy'; try { QARI = localStorage.getItem('fafirru-qari') || QARI; } catch(e) {}
const qariName = id => (QARIS.find(q => q[0] === id) || QARIS[0])[2];
const RECIT = {};   // key qari|itemId -> {buf, dur, partial}
const _ayBuf = {};
let _qac = null; const qac = () => _qac || (_qac = new (window.AudioContext || window.webkitAudioContext)());
const QCACHE = 'fafirru-quran';
function ayahUrl(folder, n){
  let si = 0; while (n > AYC[si]) { n -= AYC[si]; si++; }
  const p = x => String(x).padStart(3, '0');
  return `https://everyayah.com/data/${folder}/${p(si + 1)}${p(n)}.mp3`;
}
async function ayahBytes(folder, n){
  const url = ayahUrl(folder, n);
  let c = null; try { c = await caches.open(QCACHE); const hit = await c.match(url); if (hit) return await hit.arrayBuffer(); } catch(e) {}
  const r = await fetch(url, { mode: 'cors' });
  if (!r.ok) throw new Error('http ' + r.status);
  if (c) { try { await c.put(url, r.clone()); } catch(e) {} }
  return await r.arrayBuffer();
}
async function fetchAyah(n){
  const q = QARIS.find(x => x[0] === QARI) || QARIS[0]; const key = q[0] + ':' + n;
  if (_ayBuf[key]) return _ayBuf[key];
  return _ayBuf[key] = await qac().decodeAudioData(await ayahBytes(q[1], n));
}
function bookAyat(){
  const set = new Set(); const all = [];
  (window.BOOK.maqamat || []).forEach(m => m.babs.forEach(b => b.waqfat.forEach(w => all.push(...w.items))));
  all.push(...((window.BOOK.intro && window.BOOK.intro.items) || []));
  all.forEach(it => (ayahRefs(it) || []).forEach(n => set.add(n)));
  return [...set].sort((a, b) => a - b);
}
const SAVED_KEY = 'fafirru-qari-saved';
const savedQaris = () => { try { return JSON.parse(localStorage.getItem(SAVED_KEY) || '[]'); } catch(e) { return []; } };
let _dl = null;
async function saveAllAyat(){
  if (_dl) return;
  const q = QARIS.find(x => x[0] === QARI) || QARIS[0]; const list = bookAyat();
  _dl = { done: 0, total: list.length, bytes: 0 }; panel();
  let fail = 0, i = 0;
  const worker = async () => { while (i < list.length) { const n = list[i++]; try { const b = await ayahBytes(q[1], n); _dl.bytes += b.byteLength; } catch(e) { fail++; } _dl.done++; const el = $('#qDl'); if (el) el.textContent = `⬇ ${AR(_dl.done)} / ${AR(_dl.total)}`; } };
  await Promise.all([worker(), worker(), worker(), worker()]);
  const mb = (_dl.bytes / 1048576).toFixed(1); _dl = null;
  if (!fail) { const sv = savedQaris(); if (!sv.includes(q[0])) sv.push(q[0]); try { localStorage.setItem(SAVED_KEY, JSON.stringify(sv)); } catch(e) {} toast(`حُفظت آيات الكتاب كلها بصوت ${q[2]} (${mb} م.ب)، وتعمل الآن دون إنترنت`); }
  else toast('حُفظ بعضها، وتعذّر ' + AR(fail) + ' آية؛ أعد المحاولة');
  panel();
}
async function recitationFor(it){
  const key = QARI + '|' + it.id; if (RECIT[key]) return RECIT[key];
  const refs = ayahRefs(it); if (!refs) return null;
  const bufs = []; for (const n of refs) bufs.push(await fetchAyah(n));
  const ac = qac(), gap = Math.round(ac.sampleRate * .35), sr = bufs[0].sampleRate, ch = Math.max(...bufs.map(b => b.numberOfChannels));
  const len = bufs.reduce((s, b) => s + b.length, 0) + gap * (bufs.length - 1);
  const out = ac.createBuffer(ch, len, sr); let off = 0;
  bufs.forEach(b => { for (let c = 0; c < ch; c++) out.getChannelData(c).set(b.getChannelData(Math.min(c, b.numberOfChannels - 1)), off); off += b.length + gap; });
  const words = it.text.split(/\s+/).length;
  return RECIT[key] = { buf: out, dur: out.duration, partial: out.duration > words * 1.5 + 4 };
}
const recitOf = it => ST.useQari && it.type === 'آية' ? RECIT[QARI + '|' + it.id] : null;
async function prepareQari(){
  const ay = ST.queue.filter(it => ayahRefs(it)); if (!ay.length) return;
  ST.qLoading = true; panel();
  let fail = 0; for (const it of ay) { try { await recitationFor(it); } catch(e) { fail++; } }
  ST.qLoading = false; if (fail) toast('تعذّر تحميل التلاوة لـ ' + AR(fail) + ' آية؛ تأكّد من الاتصال');
  panel(); draw();
}
let _listen = null;
async function listenAyah(it, btn){
  if (_listen) { try { _listen.stop(); } catch(e) {} _listen = null; if (btn && btn.dataset.playing) { delete btn.dataset.playing; btn.textContent = '🔊 استمع'; return; } }
  btn && (btn.textContent = '… يُحمَّل');
  try {
    const r = await recitationFor(it); const ac = qac(); await ac.resume();
    const s = ac.createBufferSource(); s.buffer = r.buf; s.connect(ac.destination); s.start(); _listen = s;
    if (btn) { btn.dataset.playing = 1; btn.textContent = '■ إيقاف'; }
    s.onended = () => { if (btn) { delete btn.dataset.playing; btn.textContent = '🔊 استمع'; } if (_listen === s) _listen = null; };
    toast('بصوت الشيخ ' + qariName(QARI));
  } catch(e) { toast('تعذّر تحميل التلاوة؛ تأكّد من الاتصال'); if (btn) btn.textContent = '🔊 استمع'; }
}

/* ---------- voice recording: one recording per item ---------- */
let recMR = null, recStream = null, recT0 = 0, recTimer = 0, recIdx = 0;
function openRec(i){
  recIdx = i; const q = ST.queue, it = q[i], v = VOICES[it.id];
  let m = $('#recModal'); if (!m) { m = document.createElement('div'); m.id = 'recModal'; $('#studio').appendChild(m); }
  const rec = recMR && recMR.state === 'recording';
  m.innerHTML = `<div class="rm-card">
    <div class="rm-top"><b>المقطع ${AR(i+1)} من ${AR(q.length)}</b><span class="ty">${it.type}</span><button class="x" id="rmClose">✕</button></div>
    <div class="rm-text">${it.head && it.type !== 'حديث' ? `<div class="hd">${esc(it.head)}</div>` : ''}${esc(it.text)}</div>
    <div class="rm-st" id="rmSt">${rec ? '' : v ? '✓ مسجّل · ' + AR(v.dur.toFixed(1)) + ' ث' : 'اقرأ النص بتأنٍّ، ويمكنك تمرير النص إن طال'}</div>
    <div class="rm-btns">
      <button class="rb rec ${rec?'on':''}" id="rmRec">${rec ? '■ إيقاف' : (v ? '● أعد التسجيل' : '● تسجيل')}</button>
      <button class="rb" id="rmPlay" ${v && !rec ? '' : 'disabled'}>▶ معاينة</button>
      <button class="rb" id="rmDel" ${v && !rec ? '' : 'disabled'}>🗑 حذف</button>
    </div>
    <div class="rm-nav"><button class="rb n" id="rmPrev" ${i > 0 && !rec ? '' : 'disabled'}>→ السابق</button><button class="rb n" id="rmNext" ${i < q.length - 1 && !rec ? '' : 'disabled'}>التالي ←</button></div>
  </div>`;
  m.style.display = 'flex';
  $('#rmClose').onclick = () => { if (recMR && recMR.state === 'recording') return toast('أوقف التسجيل أولًا'); stopPreview(); m.style.display = 'none'; panel(); draw(); };
  $('#rmRec').onclick = () => { stopPreview(); toggleRec(it.id); };
  $('#rmPlay').onclick = () => playOne(it.id);
  $('#rmDel').onclick = () => { stopPreview(); delete VOICES[it.id]; openRec(i); };
  $('#rmPrev').onclick = () => { stopPreview(); openRec(i - 1); };
  $('#rmNext').onclick = () => { stopPreview(); openRec(i + 1); };
}
async function toggleRec(id){
  if (recMR && recMR.state === 'recording') { recMR.stop(); return; }
  try { recStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch(e) { toast('لم يُسمح باستعمال الميكروفون'); return; }
  const chunks = []; const type = ['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
  recMR = new MediaRecorder(recStream, type ? { mimeType: type } : {});
  recMR.ondataavailable = e => e.data.size && chunks.push(e.data);
  recMR.onstop = async () => {
    clearInterval(recTimer); recStream.getTracks().forEach(t => t.stop());
    const blob = new Blob(chunks, { type: recMR.mimeType || 'audio/webm' });
    const v = { blob, dur: (performance.now() - recT0) / 1000 };
    try { const ac = new (window.AudioContext || window.webkitAudioContext)(); v.buf = await ac.decodeAudioData(await blob.arrayBuffer()); v.dur = v.buf.duration; ac.close(); } catch(e) {}
    VOICES[id] = v; openRec(recIdx);
  };
  recMR.start(); recT0 = performance.now(); openRec(recIdx);
  recTimer = setInterval(() => { const s = (performance.now() - recT0) / 1000; const el = $('#rmSt'); if (el) el.innerHTML = '<span class="dotr"></span> يسجّل.. ' + AR(s.toFixed(0)) + ' ث'; if (s > 120) recMR.stop(); }, 250);
}
function stopRecVoice(){ if (recMR && recMR.state === 'recording') recMR.stop(); const m = $('#recModal'); if (m) m.style.display = 'none'; }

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

/* ---------- make video (with 30s parts for WhatsApp status) ---------- */
const SEG = 29.5;
function pickMime(){ const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']; return types.find(t => MediaRecorder.isTypeSupported(t)) || ''; }
async function makeVideo(){
  if (ST.busy) return;
  if (!window.MediaRecorder || !cv.captureStream) { toast('متصفحك لا يدعم صنع المقاطع، جرّب كروم أو سفاري الحديث'); return; }
  if (ST.useVoice && !hasVoice()) { toast('سجّل مقطعًا واحدًا على الأقل، أو ألغِ خيار «صوتي»'); return; }
  if (ST.qLoading) { toast('انتظر حتى تُحمَّل التلاوة'); return; }
  ST.busy = true; ST.parts = null; cancelAnimationFrame(ST.anim);
  $('#outVideo').style.display = 'none'; cv.style.display = ''; $('#parts').innerHTML = '';
  const btn = $('#mkVid'); btn.disabled = true; btn.textContent = 'يُصنع المقطع…'; $('#pvVid').disabled = true;
  $('#prog').style.display = 'block'; const bar = $('#prog div');
  const plan = buildPlan(), dur = plan.dur;
  const split = ST.split && dur > 30; const nParts = split ? Math.ceil(dur / SEG) : 1;
  if (MEDIA.el && MEDIA.kind === 'video' && (ST.bg.startsWith('clip:') || ST.bg === 'file')) { try { MEDIA.el.currentTime = 0; await MEDIA.el.play(); } catch(e) {} }
  drawVideoFrame(0, plan);
  const vStream = cv.captureStream(30);
  let ac = null, tracks = [...vStream.getVideoTracks()], nodes = null;
  if (hasVoice() || ST.water) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); await ac.resume();
    const dest = ac.createMediaStreamDestination();
    nodes = await buildAudio(ac, dest, 0, plan);
    tracks = tracks.concat(dest.stream.getAudioTracks());
  }
  const stream = new MediaStream(tracks), mime = pickMime();
  const parts = [];
  const newRec = () => { const mr = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 5e6 } : { videoBitsPerSecond: 5e6 }); const chunks = []; mr.ondataavailable = e => e.data.size && chunks.push(e.data); const done = new Promise(r => mr.onstop = () => r(new Blob(chunks, { type: (mr.mimeType || mime || 'video/webm').split(';')[0] }))); mr.start(250); return { mr, done }; };
  let cur = newRec(), segIdx = 0;
  const t0 = performance.now();
  await new Promise(res => {
    const step = () => {
      const t = (performance.now() - t0) / 1000;
      drawVideoFrame(Math.min(t, dur), plan);
      bar.style.width = Math.min(100, t / dur * 100) + '%';
      if (split && t >= (segIdx + 1) * SEG && t < dur - .5) { cur.mr.stop(); parts.push(cur.done); segIdx++; cur = newRec(); }
      if (nodes && nodes.water && t > dur - 1.3 && !nodes._s) { nodes._s = 1; nodes.water.stop(ac.currentTime + 1.2); }
      if (t >= dur + .3) return res();
      requestAnimationFrame(step);
    };
    step();
  });
  cur.mr.stop(); parts.push(cur.done);
  const blobs = await Promise.all(parts); if (ac) ac.close();
  ST.parts = blobs.map((b, i) => ({ blob: b, url: URL.createObjectURL(b), ext: b.type.includes('mp4') ? 'mp4' : 'webm', name: 'ففروا-إلى-الله-' + Date.now() + (blobs.length > 1 ? '-جزء' + (i + 1) : '') + '.' + (b.type.includes('mp4') ? 'mp4' : 'webm') }));
  ST.busy = false; btn.disabled = false; btn.textContent = 'اصنع من جديد'; $('#pvVid').disabled = false;
  showParts(0); $('#panel').scrollTop = 0;
}
function showParts(sel){
  const P = ST.parts; if (!P) return;
  const vid = $('#outVideo'); vid.src = P[sel || 0].url; vid.style.display = ''; cv.style.display = 'none'; vid.play().catch(() => {});
  $('#parts').innerHTML = `<div class="pbox">
    <div class="qh">${P.length > 1 ? (P.length === 2 ? 'جاهز في جزأين' : 'جاهز في ' + AR(P.length) + ' أجزاء') + '، كلٌّ منها ٣٠ ثانية أو أقل — شاهد كل جزء قبل نشره' : 'المقطع جاهز — شاهده قبل نشره'}</div>
    ${P.map((p, i) => `<div class="pi"><button class="ch" data-pv="${i}">▶ ${P.length > 1 ? 'الجزء ' + AR(i + 1) : 'شاهد'}</button><button class="ch" data-psh="${i}">مشاركة</button><button class="ch" data-psv="${i}">حفظ</button></div>`).join('')}
    ${P.length > 1 ? `<div class="two"><button class="big" id="shAll">مشاركة الأجزاء كلها</button><button class="big g" id="svAll">حفظ الأجزاء كلها</button></div>` : `<div class="two"><button class="big" id="shAll">مشاركة المقطع</button><button class="big g" id="svAll">حفظ المقطع</button></div>`}
    <button class="ch" id="backEdit" style="margin-top:8px">↺ ارجع للتعديل</button>
    ${P[0].ext === 'webm' ? '<div class="note">صيغة المقطع webm؛ يعمل في واتساب على أندرويد، وقد تحتاج تحويله على بعض الأجهزة.</div>' : ''}
    <div class="note">لوضعه في حالة واتساب: اضغط «مشاركة» ثم اختر واتساب ثم «حالتي». انشر الأجزاء بالترتيب: ١ ثم ٢…</div></div>`;
  const file = p => new File([p.blob], p.name, { type: p.blob.type });
  const share = async list => { const files = list.map(file); if (navigator.canShare && navigator.canShare({ files })) { try { await navigator.share({ files, text: 'من كتاب «ففروا إلى الله»' }); } catch(e) {} } else list.forEach((p, i) => setTimeout(() => download(p.blob, p.name), i * 700)); };
  $('#parts').querySelectorAll('[data-pv]').forEach(b => b.onclick = () => { vid.src = P[+b.dataset.pv].url; vid.play().catch(() => {}); });
  $('#parts').querySelectorAll('[data-psh]').forEach(b => b.onclick = () => share([P[+b.dataset.psh]]));
  $('#parts').querySelectorAll('[data-psv]').forEach(b => b.onclick = () => download(P[+b.dataset.psv].blob, P[+b.dataset.psv].name));
  $('#shAll').onclick = () => share(P);
  $('#svAll').onclick = () => P.forEach((p, i) => setTimeout(() => download(p.blob, p.name), i * 700));
  $('#backEdit').onclick = () => { ST.parts = null; vid.pause(); vid.style.display = 'none'; cv.style.display = ''; panel(); draw(); };
}

/* ---------- basket: several items in one video ---------- */
let BASKET = [];
try { BASKET = JSON.parse(sessionStorage.getItem('fafirru-basket') || '[]'); } catch(e) {}
function saveBasket(){ try { sessionStorage.setItem('fafirru-basket', JSON.stringify(BASKET)); } catch(e) {} renderBasket(); }
function syncBasket(){ if (ST.queue.length > 1 || BASKET.length) { BASKET = ST.queue.map(x => x.id); saveBasket(); } }
function addToBasket(id){
  if (BASKET.includes(id)) { BASKET = BASKET.filter(x => x !== id); toast('أُزيلت من المقطع'); }
  else { BASKET.push(id); toast('أُضيفت إلى المقطع (' + AR(BASKET.length) + ')'); }
  saveBasket(); document.querySelectorAll(`[data-add="${id}"]`).forEach(b => b.classList.toggle('on', BASKET.includes(id)));
}
function renderBasket(){
  let bar = $('#basket');
  if (!bar) { bar = document.createElement('div'); bar.id = 'basket'; document.body.appendChild(bar); }
  if (!BASKET.length) { bar.style.display = 'none'; return; }
  bar.style.display = 'flex';
  bar.innerHTML = `<span>🎬 ${AR(BASKET.length)} ${BASKET.length > 2 && BASKET.length < 11 ? 'فوائد' : 'فائدة'} للمقطع</span><button id="bkOpen">اصنع المقطع</button><button id="bkClr" class="o">إفراغ</button>`;
  $('#bkOpen').onclick = () => { const q = BASKET.map(byId).filter(Boolean); if (q.length) openStudio(q[0], 'video', q); };
  $('#bkClr').onclick = () => { BASKET = []; saveBasket(); document.querySelectorAll('[data-add].on').forEach(b => b.classList.remove('on')); };
}

/* ---------- PWA ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
route(); renderBasket();
})();
