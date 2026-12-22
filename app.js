/* ayan — personal AI companion phone. Local-first; AI via user-configured OpenAI-compatible API. */
'use strict';
const C = window.AyanCore, CAT = window.AYAN_CATALOG;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const now = () => Date.now();
const fmtTime = ts => { const d = new Date(ts); return String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0'); };
const fmtDay = ts => { const d = new Date(ts), t = new Date();
  if (d.toDateString() === t.toDateString()) return fmtTime(ts);
  const y = new Date(t); y.setDate(t.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return '昨天';
  return (d.getMonth()+1) + '月' + d.getDate() + '日'; };
const WEEK = ['周日','周一','周二','周三','周四','周五','周六'];
const money = n => (state.wallet.currency || '¥') + (Math.round(n*100)/100).toLocaleString('zh-CN',{minimumFractionDigits:2});

const APPS = {
  feed:    { name:'LIVE',   glyph:'🌀', bg:'linear-gradient(145deg,#fdfdfd,#e8e8ee)' },
  shop:    { name:'MALL',   glyph:'🛍️', bg:'linear-gradient(145deg,#ffe9d6,#ffd9c2)' },
  food:    { name:'饭点',   glyph:'🍱', bg:'linear-gradient(145deg,#c9f5ea,#9fe8d8)' },
  album:   { name:'相册',   glyph:'🌼', bg:'linear-gradient(145deg,#ffffff,#f2f2f7)' },
  calendar:{ name:'日历',   glyph:'📅', bg:'linear-gradient(145deg,#ffffff,#fdecec)' },
  settings:{ name:'设置',   glyph:'⚙️', bg:'linear-gradient(145deg,#e9e9ee,#c9c9d1)' },
  chat:    { name:'TALk',   glyph:'💬', bg:'linear-gradient(145deg,#b8f0c8,#7fe0a0)' },
  reality: { name:'现实',   glyph:'🚪', bg:'linear-gradient(145deg,#d9e6f7,#b9cfee)' },
  contacts:{ name:'联系人', glyph:'👤', bg:'linear-gradient(145deg,#d6d6de,#aeaeb8)' },
  looks:   { name:'Looks',  glyph:'📍', bg:'linear-gradient(145deg,#ffe3ec,#ffc2d4)' },
};


/* Original icon set v2: referenced apps keep their reference colours (vivid),
   the rest follow old-iOS skeuomorphic patterns from the user's reference
   screenshots: glossy top highlight, polka dots / stripes, metallic gears,
   red calendar header, map pin. References are inspiration, not copies. */
function glossIcon(id, c1, c2, inner, pattern){
  let pat = '';
  if (pattern === 'dots'){
    pat = '<g fill="#ffffff" fill-opacity=".5">' +
      [10,24,38,52].map(x => [12,26,40,54].map(y =>
        '<circle cx="' + x + '" cy="' + ((y + (x % 28 === 10 ? 0 : 7)) % 60) + '" r="2.6"/>').join('')).join('') + '</g>';
  } else if (pattern === 'stripes'){
    pat = '<g fill="#ffffff" fill-opacity=".35">' +
      [6,16,26,36,46,56].map(x => '<rect x="' + x + '" y="0" width="4.5" height="60"/>').join('') + '</g>';
  }
  return '<svg viewBox="0 0 60 60" aria-hidden="true"><defs>' +
    '<linearGradient id="fg-' + id + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient>' +
    '<linearGradient id="fh-' + id + '" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#ffffff" stop-opacity=".65"/>' +
    '<stop offset="1" stop-color="#ffffff" stop-opacity=".05"/></linearGradient>' +
    '<clipPath id="fc-' + id + '"><rect width="60" height="60" rx="14"/></clipPath></defs>' +
    '<g clip-path="url(#fc-' + id + ')">' +
    '<rect width="60" height="60" fill="url(#fg-' + id + ')"/>' + pat + inner +
    '<path d="M0 0h60v26c-18 7-42 7-60 0z" fill="url(#fh-' + id + ')"/></g>' +
    '<rect x=".75" y=".75" width="58.5" height="58.5" rx="13.5" fill="none" stroke="#000000" stroke-opacity=".18" stroke-width="1.5"/></svg>';
}
function appIconSvg(app){
  const d = new Date();
  const wd = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()];
  switch(app){
    case 'feed': // LIVE: X-style black tile, bold white L with diagonal cut
      return glossIcon('feed','#2b2c31','#000000',
        '<path d="M21 13h8v26h15v8H21z" fill="#ffffff"/>' +
        '<path d="M38 13l7 10h-7z" fill="#9a9aa2"/>');
    case 'shop': // MALL: Joom-style vivid violet-pink bag on white
      return glossIcon('shop','#ffffff','#f3e9ff',
        '<defs><linearGradient id="bag" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#7b2ff7"/><stop offset="1" stop-color="#f107a3"/></linearGradient></defs>' +
        '<path d="M16 22h28l-2.4 26a3.4 3.4 0 0 1-3.4 3H21.8a3.4 3.4 0 0 1-3.4-3z" fill="url(#bag)"/>' +
        '<path d="M23.5 22v-3.5a6.5 6.5 0 0 1 13 0V22" fill="none" stroke="#7b2ff7" stroke-width="3.6" stroke-linecap="round"/>' +
        '<path d="M24 36a7 7 0 0 0 12 0" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>' +
        '<circle cx="24.5" cy="31.5" r="1.9" fill="#ffffff"/><circle cx="35.5" cy="31.5" r="1.9" fill="#ffffff"/>');
    case 'food': // 饭点: Baemin mint, bold white character
      return glossIcon('food','#35d6d0','#12a8a2',
        '<text x="30" y="42" text-anchor="middle" font-size="28" font-weight="800" fill="#ffffff" font-family="-apple-system,PingFang SC,sans-serif">饭</text>');
    case 'chat': // TALk: Messenger gradient bubble (blue-violet-pink), white bolt
      return glossIcon('chat','#ffffff','#eef2ff',
        '<defs><linearGradient id="msg" x1="0" y1="1" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#0099ff"/><stop offset=".55" stop-color="#a033ff"/>' +
        '<stop offset="1" stop-color="#ff5280"/></linearGradient></defs>' +
        '<path d="M30 8a19 17.5 0 1 0 12 31L48.5 45 46.6 38A19 17.5 0 0 0 30 8z" fill="url(#msg)"/>' +
        '<path d="M34 17L23.5 32.5h6.8L27.5 41 39 25.5h-7z" fill="#ffffff"/>');
    case 'album': // old-iOS Photos pinwheel, vivid petals
      return glossIcon('album','#ffffff','#f2f2f4',
        [0,45,90,135,180,225,270,315].map((a,i) =>
          '<ellipse cx="30" cy="18.5" rx="5.4" ry="10.5" fill="' +
          ['#ff9500','#ffcc00','#4cd964','#5ac8fa','#007aff','#5856d6','#ff2d92','#ff3b30'][i] +
          '" fill-opacity=".88" transform="rotate(' + a + ' 30 30)"/>').join(''));
    case 'calendar': // old-iOS Calendar: red header, big date
      return glossIcon('cal','#ffffff','#e9e9ec',
        '<path d="M0 0h60v17H0z" fill="#e0332b"/>' +
        '<text x="30" y="13" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff" font-family="-apple-system,sans-serif">' + wd + '</text>' +
        '<text x="30" y="50" text-anchor="middle" font-size="30" font-weight="600" fill="#111114" font-family="-apple-system,sans-serif">' + d.getDate() + '</text>');
    case 'settings': // old-iOS metallic gears on perforated dark plate
      return glossIcon('set','#6d6e76','#33343a',
        '<g fill="#1d1e22" fill-opacity=".55">' +
        [9,19,29,39,49].map(x => [9,19,29,39,49].map(y =>
          '<circle cx="' + x + '" cy="' + y + '" r="1.6"/>').join('')).join('') + '</g>' +
        [0,40,80,120,160,200,240,280,320].map(a =>
          '<rect x="27" y="9" width="6" height="10" rx="1.6" fill="#c9c9cf" transform="rotate(' + a + ' 30 30)"/>').join('') +
        '<circle cx="30" cy="30" r="14.5" fill="#a7a7b0"/><circle cx="30" cy="30" r="10" fill="#7a7b84"/>' +
        '<circle cx="30" cy="30" r="4.4" fill="#43444b"/>' +
        [45,165,285].map(a =>
          '<rect x="28.6" y="19" width="2.8" height="9" rx="1.2" fill="#43444b" transform="rotate(' + a + ' 30 30)"/>').join(''));
    case 'looks': // old-iOS Maps: peach streets, route, brown pin
      return glossIcon('looks','#f7e3c8','#f3cfae',
        '<path d="M-4 40Q18 30 30 40T64 34" stroke="#ffffff" stroke-width="9" fill="none"/>' +
        '<path d="M14 -4Q22 22 12 64" stroke="#ffffff" stroke-width="7" fill="none"/>' +
        '<path d="M44 -4Q38 26 50 64" stroke="#f9d976" stroke-width="5" fill="none"/>' +
        '<path d="M38 12a10.5 10.5 0 0 1 10.5 10.5C48.5 30 38 41 38 41S27.5 30 27.5 22.5A10.5 10.5 0 0 1 38 12z" fill="#8a6d4f"/>' +
        '<circle cx="38" cy="22.5" r="4.4" fill="#3a2e22"/>');
    case 'contacts': // Korean theme: pink polka dots, white silhouette
      return glossIcon('con','#ffd3e2','#ff9fbe',
        '<circle cx="30" cy="23" r="9.5" fill="#ffffff"/>' +
        '<path d="M12 52c2.5-10 9.5-14.5 18-14.5S45.5 42 48 52z" fill="#ffffff"/>', 'dots');
    case 'reality': // Korean theme: brown polka dots, cream door
      return glossIcon('real','#a9825f','#7d5c3e',
        '<path d="M20 52V25a10 10 0 0 1 20 0v27z" fill="#fff6ea"/>' +
        '<path d="M24.5 52V27a5.5 5.5 0 0 1 11 0v25z" fill="#e8b4c8"/>' +
        '<circle cx="37.5" cy="40" r="1.9" fill="#7d5c3e"/>', 'dots');
    default: return '';
  }
}

function defaultPreset(name, style){
  return { id: C.uid('preset'), name, temperature: 0.8, top_p: 0.95,
    prompts: [
      { identifier:'main', name:'主提示', role:'system', marker:false,
        content:'你正在 ayan 里陪伴 {{user}}。当前时间：{{time}}。' + style },
      { identifier:'charCard', name:'角色卡', role:'system', marker:true, content:'' },
      { identifier:'userCard', name:'User 卡', role:'system', marker:true, content:'' },
      { identifier:'worldInfo', name:'世界书', role:'system', marker:true, content:'' },
      { identifier:'chatHistory', name:'历史', role:'system', marker:true, content:'' },
    ],
    prompt_order: [{ character_id: 100001, order: [
      { identifier:'main', enabled:true }, { identifier:'charCard', enabled:true },
      { identifier:'userCard', enabled:true }, { identifier:'worldInfo', enabled:true },
      { identifier:'chatHistory', enabled:true } ] }],
    activeCharacterId: 100001 };
}
function defaultState(){
  return {
    version: 1,
    user: { id:'user', name:'', callName:'', bio:'', avatar:'', bg:'' },
    chars: [],                       // {id,name,avatar,job,personality,speech,relation,background,places,routine,extra}
    layout: { desktop:['feed','shop','food','album','calendar','settings'],
              dock:['chat','reality','contacts','looks'] },
    wallpaper: '',
    customIcons: {},
    shopFavs: [],
    customProducts: [],
    hiddenProducts: [],
    customShops: [],
    hiddenShops: [],
    posts: [],                       // {id,authorId,text,image,at,likes:[],comments:[{id,authorId,text,at,replyTo}]}
    chats: {},                       // charId -> [{id,from:'me'|charId,text,image,at,quote,status}]
    unread: {},
    reality: { sessions: [] },       // {id,charIds,place,startedAt,entries:[{id,kind:'sys'|'me'|'ai',text,at}]}
    events: [],                      // {id,title,date,time,place,participants,status,source}
    photos: [],                      // {id,dataUrl,at,name}
    orders: [],
    wallet: { balance: 0, currency: '¥', initialized: false, tx: [] },
    inventory: [],
    worldbooks: [],
    presets: [ defaultPreset('聊天默认', '以角色本人身份发自然短消息，可分条；不要旁白、心理分析或大段动作描写。'),
               defaultPreset('现实默认', '你是线下场景主持人：描写环境、角色动作与对白，留出用户下一步选择；不代替用户决定或说话，不擅自跳到未来。') ],
    presetFor: { chat: null, reality: null },
    api: { chat: { base:'', model:'', rememberKey:false },
           reality: { useChat:true, base:'', model:'', rememberKey:false } },
    charStates: {},                  // charId -> {place,mood,body,activity,updatedAt,x,y}
    summaries: {},                   // charId -> [{at,text,upto}]
    guideDismissed: false,
    lastSeenAt: now(),
  };
}
let state = defaultState();
state.presetFor.chat = state.presets[0].id;
state.presetFor.reality = state.presets[1].id;

/* ---------- persistence: IndexedDB with localStorage fallback ---------- */
const DB = {
  db: null,
  open(){ return new Promise(res => {
    if (!window.indexedDB) return res(false);
    const req = indexedDB.open('ayan', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('kv');
    req.onsuccess = () => { DB.db = req.result; res(true); };
    req.onerror = () => res(false);
  });},
  get(key){ return new Promise(res => {
    if (!DB.db){ try{ res(localStorage.getItem(key)); }catch(e){ res(null); } return; }
    const rq = DB.db.transaction('kv').objectStore('kv').get(key);
    rq.onsuccess = () => res(rq.result ?? null); rq.onerror = () => res(null);
  });},
  set(key, val){ return new Promise(res => {
    if (!DB.db){ try{ localStorage.setItem(key, val); }catch(e){} return res(); }
    const tx = DB.db.transaction('kv','readwrite');
    tx.objectStore('kv').put(val, key);
    tx.oncomplete = () => res(); tx.onerror = () => res();
  });}
};
let saveTimer = null;
function save(){
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => DB.set('ayan-state-v1', JSON.stringify(state)), 150);
}
async function loadState(){
  await DB.open();
  const raw = await DB.get('ayan-state-v1');
  if (raw){
    try {
      const parsed = JSON.parse(raw);
      const base = defaultState();
      state = Object.assign(base, parsed);
      state.layout = Object.assign(base.layout, parsed.layout || {});
      state.wallet = Object.assign(base.wallet, parsed.wallet || {});
      state.api = Object.assign(base.api, parsed.api || {});
      if (!state.presets.length) state.presets = base.presets;
      if (!state.presetFor.chat) state.presetFor.chat = state.presets[0].id;
      if (!state.presetFor.reality) state.presetFor.reality = (state.presets[1] || state.presets[0]).id;
    } catch(e){ /* keep fresh state; never wipe on parse error silently in UI */ toast('存档读取失败，已以空白状态打开（原数据未删除）'); }
  }
}
/* API keys: session-only by default, localStorage only if user chose 记住 */
function getKey(scope){
  return sessionStorage.getItem('ayan-key-' + scope) || localStorage.getItem('ayan-key-' + scope) || '';
}
function setKey(scope, key, remember){
  sessionStorage.removeItem('ayan-key-' + scope);
  localStorage.removeItem('ayan-key-' + scope);
  if (!key) return;
  (remember ? localStorage : sessionStorage).setItem('ayan-key-' + scope, key);
}

/* ---------- UI primitives ---------- */
let toastTimer = null;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 2600);
}
function sheet(html){
  $('#sheet-root').innerHTML = '<div class="sheet-backdrop" data-act="sheet-bg"><div class="sheet" role="dialog">' +
    '<div class="grab"></div>' + html + '</div></div>';
}
function closeSheet(){ $('#sheet-root').innerHTML = ''; }
function confirmSheet(title, body, okLabel, onOk){
  sheet('<h2>' + esc(title) + '</h2><p style="line-height:1.6;color:var(--muted)">' + esc(body) + '</p>' +
    '<button class="btn danger" id="cf-ok">' + esc(okLabel) + '</button>' +
    '<button class="btn secondary" style="margin-top:10px" data-act="sheet-close">取消</button>');
  $('#cf-ok').onclick = () => { closeSheet(); onOk(); };
}
const avatarHtml = (person, cls) => '<span class="avatar ' + (cls||'') + '">' +
  (person && person.avatar ? '<img src="' + person.avatar + '" alt="">' : esc((person && person.name || '?').slice(0,1))) + '</span>';
const charById = id => state.chars.find(c => c.id === id);
const personById = id => id === 'user' ? state.user : charById(id);
const personName = id => (personById(id) || {}).name || '未知';

/* ---------- navigation ---------- */
let navStack = [];           // [{app,page,params}]
let scrollMemory = {};
const ui = { cartShop:{}, cartFood:{ shopId:null, items:{} }, quote:null, drafts:{},
  calMonth:null, calSel:null, albumPick:null, realityId:null, shopCat:'全部', foodCat:'全部',
  invFilter:'全部', editing:false };
function currentView(){ return navStack[navStack.length-1]; }
function openApp(app, page, params){
  const win = $('#app-window');
  const wasHidden = win.hidden;
  navStack = [{ app, page: page || 'home', params: params || {} }];
  win.hidden = false;
  if (wasHidden){ win.classList.remove('closing'); win.classList.add('opening');
    setTimeout(() => { win.classList.remove('opening');
      if (!win.hidden) document.body.classList.add('app-open'); }, 340); }
  render();
}
function push(page, params){
  const v = currentView(); if (!v) return;
  const sc = $('.scroll'); if (sc) scrollMemory[v.app + ':' + v.page] = sc.scrollTop;
  navStack.push({ app: v.app, page, params: params || {} });
  render();
}
function goBack(){
  if (navStack.length > 1){ navStack.pop(); render(true); }
  else closeApp();
}
function closeApp(){
  const win = $('#app-window');
  document.body.classList.remove('app-open');
  win.style.top = ''; win.style.height = ''; win.style.bottom = '';
  win.classList.add('closing');
  setTimeout(() => { win.hidden = true; win.classList.remove('closing'); navStack = []; renderDesktop(); }, 240);
}
function navbar(title, opts){
  opts = opts || {};
  return '<header class="navbar">' +
    '<button class="back" data-act="back" aria-label="返回">‹ ' + (navStack.length > 1 ? '返回' : '桌面') + '</button>' +
    '<div class="title">' + esc(title) + '</div>' +
    (opts.action ? '<button class="action" data-act="' + opts.action.act + '" data-arg="' + esc(opts.action.arg || '') + '">' + esc(opts.action.label) + '</button>'
                 : '<span style="min-width:44px"></span>') +
    '</header>';
}
function render(restoreScroll){
  const v = currentView(); if (!v) return;
  C.advanceOrders(state, now());
  const fn = (PAGES[v.app] || {})[v.page] || PAGES[v.app].home;
  $('#app-root').innerHTML = fn(v.params || {});
  const sc = $('.scroll');
  if (sc){
    if (restoreScroll && scrollMemory[v.app + ':' + v.page] != null) sc.scrollTop = scrollMemory[v.app + ':' + v.page];
    if (v.params && v.params.scrollBottom) sc.scrollTop = sc.scrollHeight;
  }
  const draftEl = $('[data-draft]');
  if (draftEl && ui.drafts[draftEl.dataset.draft] != null) draftEl.value = ui.drafts[draftEl.dataset.draft];
  save();
}

/* ---------- desktop ---------- */
function iconHtml(app){
  const a = APPS[app];
  const unread = app === 'chat' ? Object.values(state.unread).reduce((s,n) => s+n, 0) : 0;
  const custom = state.customIcons && state.customIcons[app];
  return '<button class="app-icon" data-app="' + app + '" aria-label="' + a.name + '">' +
    '<span class="glyph">' + (custom ? '<img src="' + custom + '" alt="">' : appIconSvg(app)) + '</span>' +
    '<span class="label">' + a.name + '</span>' +
    (unread ? '<span class="badge">' + unread + '</span>' : '') + '</button>';
}
function renderDesktop(){
  $('#wallpaper').style.backgroundImage = state.wallpaper
    ? 'url(' + state.wallpaper + ')' : '';
  $('#desktop-grid').innerHTML = state.layout.desktop.map(iconHtml).join('');
  $('#dock').innerHTML = state.layout.dock.map(iconHtml).join('');
  document.body.classList.toggle('editing', ui.editing);
  $('#edit-done').hidden = !ui.editing;
}
/* long-press to edit, drag to reorder (pointer events; dock capped at 4) */
(function desktopGestures(){
  let pressTimer = null, dragEl = null, startX = 0, startY = 0, moved = false;
  document.addEventListener('pointerdown', e => {
    const icon = e.target.closest('#desktop .app-icon'); if (!icon) return;
    startX = e.clientX; startY = e.clientY; moved = false;
    pressTimer = setTimeout(() => { if (!moved){ ui.editing = true; renderDesktop(); } }, 480);
    if (ui.editing) dragEl = icon;
  });
  document.addEventListener('pointermove', e => {
    if (Math.abs(e.clientX-startX) + Math.abs(e.clientY-startY) > 8){ moved = true; clearTimeout(pressTimer); }
    if (dragEl && ui.editing){
      dragEl.style.transform = 'translate(' + (e.clientX-startX) + 'px,' + (e.clientY-startY) + 'px) scale(1.12)';
      dragEl.style.zIndex = 9; dragEl.style.position = 'relative'; dragEl.style.pointerEvents = 'none';
    }
  });
  document.addEventListener('pointerup', e => {
    clearTimeout(pressTimer);
    const icon = e.target.closest('#desktop .app-icon');
    if (dragEl && ui.editing && moved){
      const app = dragEl.dataset.app;
      const under = document.elementFromPoint(e.clientX, e.clientY);
      const targetIcon = under && under.closest ? under.closest('#desktop .app-icon') : null;
      const inDock = !!(under && under.closest && under.closest('#dock'));
      moveIcon(app, targetIcon ? targetIcon.dataset.app : null, inDock);
      dragEl = null; renderDesktop(); save(); return;
    }
    dragEl = null;
    if (icon && !moved && !ui.editing) openApp(icon.dataset.app);
  });
  $('#edit-done').addEventListener('click', () => { ui.editing = false; renderDesktop(); });
})();
function moveIcon(app, targetApp, toDock){
  const L = state.layout;
  const fromDock = L.dock.includes(app);
  L.desktop = L.desktop.filter(a => a !== app);
  L.dock = L.dock.filter(a => a !== app);
  let dest = toDock ? L.dock : L.desktop;
  if (toDock && !fromDock && L.dock.length >= 4){ toast('Dock 最多放四个'); dest = L.desktop; }
  const idx = targetApp ? dest.indexOf(targetApp) : -1;
  if (idx >= 0) dest.splice(idx, 0, app); else dest.push(app);
}
/* left-edge swipe back inside apps */
(function edgeSwipe(){
  let sx = null, sy = null;
  document.addEventListener('touchstart', e => {
    if ($('#app-window').hidden) return;
    const t = e.touches[0];
    if (t.clientX < 24){ sx = t.clientX; sy = t.clientY; } else sx = null;
  }, { passive:true });
  document.addEventListener('touchend', e => {
    if (sx == null) return;
    const t = e.changedTouches[0];
    if (t.clientX - sx > 70 && Math.abs(t.clientY - sy) < 60) goBack();
    sx = null;
  }, { passive:true });
})();
/* keyboard / visualViewport: keep composer above keyboard */
if (window.visualViewport){
  const onVV = () => {
    const vv = window.visualViewport;
    document.documentElement.style.setProperty('--vvh', vv.height + 'px');
    const win = $('#app-window');
    if (!win.hidden){
      // Pin the window to the visual viewport so the composer stays above the
      // keyboard. Wallpaper is hidden while an app is open (body.app-open),
      // so the area below the shrunken window shows plain app background
      // instead of leaking the custom wallpaper above the keyboard.
      win.style.top = vv.offsetTop + 'px';
      win.style.bottom = 'auto';
      win.style.height = vv.height + 'px';
      const focused = document.activeElement;
      if (focused && /INPUT|TEXTAREA/.test(focused.tagName))
        setTimeout(() => focused.scrollIntoView({ block:'nearest' }), 60);
    }
  };
  window.visualViewport.addEventListener('resize', onVV);
  window.visualViewport.addEventListener('scroll', onVV);
}
document.addEventListener('input', e => {
  if (e.target.dataset && e.target.dataset.draft) ui.drafts[e.target.dataset.draft] = e.target.value;
});

/* ---------- onboarding guide ---------- */
function guideSteps(){
  return [
    { label:'联系人', done: !!state.user.name || state.chars.length > 0, go:() => openApp('contacts') },
    { label:'创建我的名片', done: !!state.user.name, go:() => openApp('contacts','userEdit') },
    { label:'添加角色', done: state.chars.length > 0, go:() => openApp('contacts','charEdit',{ }) },
    { label:'设置', done: !!state.api.chat.base, go:() => openApp('settings') },
    { label:'API', done: !!state.api.chat.base && !!state.api.chat.model, go:() => openApp('settings','api') },
    { label:'测试连接', done: !!state.api.chat.testedOk, go:() => openApp('settings','api') },
    { label:'开始 TALk', done: Object.keys(state.chats).length > 0, go:() => openApp('chat') },
  ];
}
function maybeGuide(){
  if (state.guideDismissed) return;
  const steps = guideSteps();
  if (steps.every(s => s.done)) return;
  sheet('<h2>欢迎来到 ayan</h2>' +
    '<p style="color:var(--muted);line-height:1.6;margin:0 0 8px">一张你的名片、一张角色卡、一个可用 API，就能开始。' +
    '建议优先从主屏幕图标打开再建档——Safari 与主屏幕的存档不一定共享。</p>' +
    '<div class="guide-steps">' + steps.map((s,i) =>
      '<button class="guide-step ' + (s.done?'done':'') + '" data-guide="' + i + '">' +
      '<span class="n">' + (s.done ? '✓' : i+1) + '</span><span>' + s.label + '</span></button>').join('') + '</div>' +
    '<button class="btn secondary" data-act="guide-dismiss">先逛逛桌面</button>');
  $$('[data-guide]').forEach(b => b.onclick = () => { closeSheet(); guideSteps()[+b.dataset.guide].go(); });
}
function missingSetup(kind){
  // returns {label, go} for first missing prerequisite, or null
  if (!state.user.name) return { label:'先创建你的名片', go:() => openApp('contacts','userEdit') };
  if (!state.chars.length) return { label:'先添加一位角色', go:() => openApp('contacts','charEdit',{}) };
  const cfg = apiConfig(kind || 'chat');
  if (!cfg.base || !cfg.model) return { label:'先配置 API（地址与模型）', go:() => openApp('settings','api') };
  return null;
}
function requireSetup(kind){
  const m = missingSetup(kind);
  if (!m) return true;
  sheet('<h2>还差一步</h2><p style="color:var(--muted);line-height:1.6">这个操作需要 AI。' + esc(m.label) + '，就能继续。</p>' +
    '<button class="btn" id="ms-go">' + esc(m.label) + '</button>' +
    '<button class="btn secondary" style="margin-top:10px" data-act="sheet-close">稍后再说</button>');
  $('#ms-go').onclick = () => { closeSheet(); m.go(); };
  return false;
}

/* ---------- AI ---------- */
function apiConfig(kind){
  if (kind === 'reality' && !state.api.reality.useChat){
    return { base: state.api.reality.base, model: state.api.reality.model, key: getKey('reality') };
  }
  return { base: state.api.chat.base, model: state.api.chat.model, key: getKey('chat') };
}
function charCardText(c){
  if (!c) return '';
  return ['角色：' + c.name, c.job && '职业：' + c.job, c.personality && '性格：' + c.personality,
    c.speech && '说话习惯：' + c.speech, c.relation && '与 User 的关系：' + c.relation,
    c.background && '背景：' + c.background, c.places && '常去地点：' + c.places,
    c.routine && '作息：' + c.routine, c.extra].filter(Boolean).join('\n');
}
function userCardText(){
  const u = state.user;
  return ['User：' + (u.name || '未命名'), u.callName && '希望被称呼为：' + u.callName, u.bio && '简介：' + u.bio]
    .filter(Boolean).join('\n');
}
function visibleHistory(charId, limit){
  // Only this character's own chat + shared events they took part in. A's private chat never leaks to B.
  const msgs = (state.chats[charId] || []).slice(-(limit || 30));
  const lines = msgs.map(m => (m.from === 'me' ? (state.user.name || 'User') : personName(charId)) + '：' +
    (m.text || (m.image ? '[图片]' : '')));
  const evs = state.events.filter(e => (e.participants || []).includes(charId) && e.status !== 'cancelled')
    .map(e => '[约定] ' + e.date + ' ' + (e.time || '时间待定') + ' ' + (e.place || '') + ' ' + e.title);
  const sum = (state.summaries[charId] || []).slice(-1).map(s => '[此前摘要] ' + s.text);
  return sum.concat(evs, lines).join('\n');
}
function buildMessages(kind, charId, userText, extraSystem){
  const preset = state.presets.find(p => p.id === state.presetFor[kind]) || state.presets[0];
  const historyText = charId ? visibleHistory(charId) : '';
  const triggerText = historyText + '\n' + (userText || '');
  const hits = C.triggerWorldbook(state.worldbooks, triggerText, charId);
  const worldinfo = hits.map(h => h.entry.content).filter(Boolean).join('\n\n');
  const ctx = { charName: personName(charId), userName: state.user.name || 'User',
    charCard: charCardText(charById(charId)), userCard: userCardText(),
    worldinfo, history: historyText,
    time: new Date().toLocaleString('zh-CN', { weekday:'long', hour:'2-digit', minute:'2-digit' }) };
  let msgs = C.assemblePreset(preset, ctx);
  if (!msgs.length) msgs = [{ role:'system', content: ctx.charCard + '\n' + ctx.userCard + '\n' + worldinfo }];
  if (extraSystem) msgs.push({ role:'system', content: extraSystem });
  msgs.push({ role:'system', content:
    '若本轮明确达成约定、完成礼物交接、或角色位置变化，可在回复末尾附一个 ```ayan-events 代码块，' +
    '内容为 JSON 数组，元素如 {"type":"appointment","date":"2026-12-24","time":"18:30","place":"弘大站3号口","title":"一起吃饭"}、' +
    '{"type":"gift_received","item":"围巾","note":"赠言"}、{"type":"location","place":"弘大","mood":"开心","activity":"散步"}。' +
    '只是提议、口头承诺或尚未发生的事不要写入。不要在正文里提及这个代码块。' });
  if (userText != null) msgs.push({ role:'user', content: userText });
  return { msgs, preset };
}
async function callAI(kind, charId, userText, extraSystem){
  const cfg = apiConfig(kind);
  if (!cfg.base || !cfg.model) throw new Error('尚未配置 API 地址或模型');
  const { msgs, preset } = buildMessages(kind, charId, userText, extraSystem);
  const url = cfg.base.replace(/\/+$/, '') + (cfg.base.includes('/chat/completions') ? '' : '/chat/completions');
  let res;
  try {
    res = await fetch(url, { method:'POST',
      headers: Object.assign({ 'Content-Type':'application/json' },
        cfg.key ? { 'Authorization':'Bearer ' + cfg.key } : {}),
      body: JSON.stringify({ model: cfg.model, messages: msgs.map(m => ({ role:m.role, content:m.content })),
        temperature: preset.temperature ?? 0.8, top_p: preset.top_p ?? 0.95 }) });
  } catch(e){
    throw new Error('连接失败：可能是网络问题，或接口不允许浏览器跨域（CORS）。可改用支持 CORS 的接口，或自托管一个转发代理再填代理地址。');
  }
  if (!res.ok){
    const t = await res.text().catch(() => '');
    throw new Error('API 返回 ' + res.status + (t ? '：' + t.slice(0, 180) : ''));
  }
  const data = await res.json();
  const text = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  if (!text) throw new Error('API 没有返回内容');
  return text;
}
/* Apply machine events + heuristics. Validates ids/source; dedupes. AI cannot touch config. */
function applyWorldEvents(charId, visibleText, machineEvents, sourceRef, contextText){
  const notes = [];
  for (const ev of machineEvents || []){
    if (!ev || !ev.type) continue;
    if (ev.type === 'appointment' && ev.date){
      const { event, created } = C.upsertEvent(state.events, {
        title: ev.title || '见面', date: ev.date, time: ev.time || null, place: ev.place || '',
        participants: ['user', charId], source: sourceRef, knownBy: ['user', charId] });
      notes.push((created ? '已记入日历：' : '已更新日历：') + event.date + ' ' + (event.time || '时间待定'));
    }
    if (ev.type === 'gift_received' && ev.item){
      const r = C.addInventoryOnce(state.inventory,
        { name: ev.item, source:'角色赠礼', giftFrom: charId, note: ev.note || '', sourceRef },
        'gift:' + sourceRef + ':' + ev.item);
      if (r.added) notes.push('已放入物品栏：' + ev.item);
    }
    if (ev.type === 'location' && charId){
      state.charStates[charId] = Object.assign({}, state.charStates[charId], {
        place: ev.place || (state.charStates[charId]||{}).place || '',
        mood: ev.mood || (state.charStates[charId]||{}).mood || '',
        activity: ev.activity || (state.charStates[charId]||{}).activity || '',
        updatedAt: now() });
    }
  }
  if (!(machineEvents || []).some(e => e.type === 'appointment')){
    const agree = C.extractAgreement((contextText ? contextText + ' ' : '') + visibleText, new Date());
    if (agree && charId){
      const { event, created } = C.upsertEvent(state.events, Object.assign({}, agree, {
        participants: ['user', charId], source: sourceRef, knownBy: ['user', charId] }));
      notes.push((created ? '已记入日历：' : '已更新日历：') + event.date + ' ' + (event.time || '时间待定') +
        (event.place ? ' · ' + event.place : ''));
    }
  }
  return notes;
}
async function maybeSummarize(charId){
  const msgs = state.chats[charId] || [];
  if (msgs.length < 20 || msgs.length % 20 !== 0) return;
  try {
    const text = await callAI('chat', charId, null,
      '请把上面的聊天历史压缩成不超过200字的摘要，保留约定、重要事实与关系变化。只输出摘要。');
    const { visible } = C.splitMachineEvents(text);
    (state.summaries[charId] = state.summaries[charId] || []).push({ at: now(), text: visible, upto: msgs.length });
    save();
  } catch(e){ /* summary failure is non-fatal; originals kept, retry next round */ }
}

/* ---------- shared form helpers ---------- */
const field = (id, label, val, attrs) => '<div class="field"><label for="' + id + '">' + label + '</label>' +
  '<input type="text" id="' + id + '" value="' + esc(val || '') + '" ' + (attrs || '') + '></div>';
const area = (id, label, val, ph) => '<div class="field"><label for="' + id + '">' + label + '</label>' +
  '<textarea id="' + id + '" placeholder="' + esc(ph || '') + '">' + esc(val || '') + '</textarea></div>';
const val = id => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
const switchRow = (label, checked, act, arg) => '<div class="row"><span class="grow">' + label + '</span>' +
  '<span class="switch"><input type="checkbox" data-change="' + act + '" data-arg="' + esc(arg || '') + '"' +
  (checked ? ' checked' : '') + '><span class="track"></span></span></div>';
function pickFile(accept, cb){
  const inp = $('#global-file');
  inp.accept = accept || 'image/*'; inp.multiple = false; inp.value = '';
  inp.onchange = () => { if (inp.files[0]) cb(inp.files[0]); };
  inp.click();
}
function fileToDataUrl(file, maxSide){
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, (maxSide || 1200) / Math.max(img.width, img.height));
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      res(cv.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = rej; img.src = url;
  });
}
function download(name, text){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type:'application/json' }));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ---------- Contacts ---------- */
const PAGES = {};
PAGES.contacts = {
  home(){
    const q = (ui.contactQ || '').toLowerCase();
    const list = state.chars.filter(c => !q || c.name.toLowerCase().includes(q));
    return navbar('联系人', { action:{ label:'＋', act:'char-new' } }) +
    '<div class="scroll"><div class="large-title">联系人</div>' +
    '<input class="searchbar" placeholder="搜索角色" value="' + esc(ui.contactQ || '') + '" data-input="contact-search">' +
    '<div class="group-title">我的名片</div><div class="group">' +
      '<button class="row" data-act="user-edit">' + avatarHtml(state.user) +
      '<span class="grow"><div>' + esc(state.user.name || '创建我的名片') + '</div>' +
      '<div class="sub">' + esc(state.user.bio || '头像、姓名、称呼与简介') + '</div></span><span class="chev">›</span></button></div>' +
    '<div class="group-title">角色</div>' +
    (list.length ? '<div class="group">' + list.map(c =>
      '<button class="row" data-act="char-open" data-arg="' + c.id + '">' + avatarHtml(c) +
      '<span class="grow"><div>' + esc(c.name) + '</div><div class="sub">' +
      esc([c.job, c.relation].filter(Boolean).join(' · ') || '点击查看') + '</div></span><span class="chev">›</span></button>').join('') + '</div>'
      : '<div class="empty"><span class="big">👤</span>还没有角色。<br>点右上角 ＋ 添加第一位角色，只有姓名必填。</div>') +
    '</div>';
  },
  userEdit(){
    const u = state.user;
    return navbar('我的名片', { action:{ label:'保存', act:'user-save' } }) +
    '<div class="scroll">' +
    '<div style="text-align:center;margin:10px 0 18px">' + avatarHtml(u, 'big') +
    '<div><button data-act="user-avatar" style="color:var(--accent)">更换头像</button>' +
    '<button data-act="user-bg" style="color:var(--accent)">自定义背景</button></div></div>' +
    field('f-name','姓名 *', u.name) + field('f-call','希望被称呼为', u.callName) +
    area('f-bio','简介', u.bio, '让角色了解你') +
    (u.bg ? '<img src="' + u.bg + '" style="width:100%;border-radius:14px" alt="背景">' : '') +
    '</div>';
  },
  charOpen(p){
    const c = charById(p.id); if (!c) return navbar('联系人') + '<div class="scroll"><div class="empty">角色不存在</div></div>';
    const rows = [['职业',c.job],['性格',c.personality],['说话习惯',c.speech],['关系',c.relation],
      ['背景',c.background],['常去地点',c.places],['作息',c.routine],['补充',c.extra]]
      .filter(r => r[1]).map(r => '<div class="row"><span style="color:var(--muted);width:76px;flex:none">' + r[0] +
        '</span><span class="grow" style="white-space:pre-wrap">' + esc(r[1]) + '</span></div>').join('');
    return navbar(c.name, { action:{ label:'编辑', act:'char-edit', arg:c.id } }) +
    '<div class="scroll">' +
    (c.bg ? '<img src="' + c.bg + '" style="width:100%;border-radius:14px;margin-bottom:14px" alt="">' : '') +
    '<div style="text-align:center;margin-bottom:16px">' + avatarHtml(c,'big') +
    '<div style="font-size:22px;font-weight:700;margin-top:8px">' + esc(c.name) + '</div></div>' +
    '<div style="display:flex;gap:10px;margin-bottom:18px">' +
    '<button class="btn" data-act="goto-chat" data-arg="' + c.id + '">聊天</button>' +
    '<button class="btn secondary" data-act="goto-looks" data-arg="' + c.id + '">Looks</button></div>' +
    (rows ? '<div class="group">' + rows + '</div>' : '<div class="empty">还没有填写更多资料，点「编辑」补充。</div>') +
    '<button class="btn danger" data-act="char-delete" data-arg="' + c.id + '">删除角色</button></div>';
  },
  charEdit(p){
    const c = p.id ? charById(p.id) : { name:'' };
    if (!c) return navbar('角色') + '<div class="scroll"><div class="empty">角色不存在</div></div>';
    return navbar(p.id ? '编辑角色' : '添加角色', { action:{ label:'保存', act:'char-save', arg:p.id || '' } }) +
    '<div class="scroll">' +
    '<div style="text-align:center;margin:10px 0 18px">' + avatarHtml(c,'big') +
    '<div><button data-act="char-avatar" data-arg="' + (p.id || '') + '" style="color:var(--accent)">更换头像</button></div></div>' +
    field('f-name','姓名 *', c.name) + field('f-job','职业', c.job) +
    area('f-personality','性格', c.personality) + area('f-speech','说话习惯', c.speech, '例如：短句、爱用语气词') +
    field('f-relation','与你的关系', c.relation) + area('f-background','背景', c.background) +
    field('f-places','常去地点', c.places) + field('f-routine','作息', c.routine, '例如：夜猫子，上午上课') +
    area('f-extra','自由补充', c.extra) + '</div>';
  }
};

/* ---------- Settings ---------- */
function walletBodyHtml(){
  const w = state.wallet;
  return '<div class="wallet-hero"><div style="opacity:.85;font-size:14px">余额</div>' +
  '<div class="amount">' + money(w.balance) + '</div></div>' +
  '<div class="group">' +
  '<button class="row" data-act="wallet-init"><span class="grow">' + (w.initialized ? '调整初始余额 / 币种' : '设置初始余额') + '</span><span class="chev">›</span></button></div>' +
  '<div class="group-title">收支明细</div>' +
  (w.tx.length ? '<div class="group">' + w.tx.map(t =>
    '<div class="row"><span class="grow"><div>' + esc(t.note || (t.kind==='in'?'收入':'支出')) + '</div>' +
    '<div class="sub">' + new Date(t.at).toLocaleString('zh-CN') + (t.orderId ? ' · 订单 ' + esc(t.orderId) : '') + '</div></span>' +
    '<span style="color:' + (t.kind==='in' ? '#34c759' : 'var(--text)') + '">' +
    (t.kind==='in' ? '+' : '−') + money(t.amount) + '</span></div>').join('') + '</div>'
    : '<div class="empty">暂无收支。下单时会自动扣款，取消已付款订单会原路退回。</div>');
}
PAGES.settings = {
  home(){
    const u = state.user;
    return navbar('设置') + '<div class="scroll"><div class="large-title">设置</div>' +
    '<div class="group"><button class="row" data-act="set-profile">' + avatarHtml(u) +
      '<span class="grow"><div style="font-weight:600">' + esc(u.name || '我的名片') + '</div>' +
      '<div class="sub">' + esc(u.bio || '个人资料、钱包与物品栏') + '</div></span><span class="chev">›</span></button></div>' +
    '<div class="group">' +
      '<button class="row" data-act="set-worldbooks"><span class="grow">世界书</span><span class="sub">' + state.worldbooks.length + ' 本</span><span class="chev">›</span></button>' +
      '<button class="row" data-act="set-presets"><span class="grow">预设</span><span class="sub">' + state.presets.length + ' 套</span><span class="chev">›</span></button>' +
      '<button class="row" data-act="set-wallpaper"><span class="grow">壁纸</span><span class="chev">›</span></button>' +
      '<button class="row" data-act="set-icons"><span class="grow">图标装修</span><span class="sub">参考色 + iOS 拟物</span><span class="chev">›</span></button>' +
      '<button class="row" data-act="set-api"><span class="grow">API</span><span class="sub">' +
        esc(state.api.chat.model || '未配置') + '</span><span class="chev">›</span></button>' +
      '<button class="row" data-act="set-backup"><span class="grow">数据备份与恢复</span><span class="chev">›</span></button>' +
    '</div>' +
    '<p style="color:var(--muted);font-size:13px;line-height:1.6">个人数据默认只保存在这台设备。' +
    '购物与外卖均为虚拟体验，不接真实支付。配置只能由你通过界面修改，AI 无权增删或切换。</p></div>';
  },
  profile(){
    const u = state.user, w = state.wallet;
    const items = state.inventory.slice(0, 8);
    return navbar('个人资料', { action:{ label:'编辑', act:'user-edit' } }) +
    '<div class="scroll">' +
    '<div style="text-align:center;margin:8px 0 18px">' + avatarHtml(u,'big') +
    '<div style="font-size:22px;font-weight:700;margin-top:8px">' + esc(u.name || '未命名') + '</div>' +
    '<div style="color:var(--muted)">' + esc(u.bio || '') + '</div></div>' +
    '<button class="wallet-hero" data-act="set-wallet" style="width:100%;text-align:left">' +
      '<div style="opacity:.85;font-size:14px">虚拟钱包</div><div class="amount">' + money(w.balance) + '</div>' +
      '<div style="opacity:.85;font-size:13px">点击查看收支明细 ›</div></button>' +
    '<div class="group-title">物品栏</div>' +
    (items.length
      ? '<div class="group" style="padding:14px"><div class="item-grid">' + items.map(itemCell).join('') + '</div>' +
        '<button class="btn secondary" style="margin-top:14px" data-act="set-inventory">查看全部物品</button></div>'
      : '<div class="group" style="padding:18px;text-align:center;color:var(--muted)">物品栏还是空的。<br>' +
        '<button data-act="set-inventory" style="color:var(--accent)">添加已有物品</button>，也可以跳过，不影响开局。</div>') +
    '</div>';
  },
  wallet(){
    return navbar('虚拟钱包') + '<div class="scroll">' + walletBodyHtml() + '</div>';
  },
  inventory(){
    const filters = ['全部','原有物品','角色赠礼','自己购买','其他'];
    const list = state.inventory.filter(i => ui.invFilter === '全部' || i.source === ui.invFilter);
    return navbar('物品栏', { action:{ label:'＋', act:'item-new' } }) + '<div class="scroll">' +
    '<div class="chips">' + filters.map(f => '<button class="chip ' + (ui.invFilter===f?'on':'') +
      '" data-act="inv-filter" data-arg="' + f + '">' + f + '</button>').join('') + '</div>' +
    (list.length ? '<div class="group" style="padding:14px"><div class="item-grid">' +
      list.map(itemCell).join('') + '</div></div>'
      : '<div class="empty"><span class="big">🎒</span>这里还没有物品。<br>点右上角添加已有物品，或等角色送你礼物。</div>') +
    '</div>';
  },
  itemOpen(p){
    const it = state.inventory.find(i => i.id === p.id);
    if (!it) return navbar('物品') + '<div class="scroll"><div class="empty">物品不存在</div></div>';
    const src = it.giftFrom ? personName(it.giftFrom) + ' 赠送' : it.source;
    return navbar(it.name, { action:{ label:'编辑', act:'item-edit', arg:it.id } }) + '<div class="scroll">' +
    '<div style="text-align:center;font-size:72px;margin:16px 0">' +
      (it.image ? '<img src="' + it.image + '" style="width:160px;height:160px;object-fit:cover;border-radius:20px" alt="">' : '🎁') + '</div>' +
    '<div class="group">' +
      '<div class="row"><span style="color:var(--muted);width:76px">来源</span><span class="grow">' + esc(src) + '</span></div>' +
      '<div class="row"><span style="color:var(--muted);width:76px">数量</span><span class="grow">' + (it.qty || 1) + '</span></div>' +
      (it.obtainedAt ? '<div class="row"><span style="color:var(--muted);width:76px">获得时间</span><span class="grow">' +
        new Date(it.obtainedAt).toLocaleString('zh-CN') + '</span></div>' : '') +
      (it.note ? '<div class="row"><span style="color:var(--muted);width:76px">备注</span><span class="grow" style="white-space:pre-wrap">' + esc(it.note) + '</span></div>' : '') +
    '</div>' +
    (it.sourceRef ? '<button class="btn secondary" data-act="item-source" data-arg="' + esc(it.sourceRef) + '">回看来源（对话 / 场景）</button>' : '') +
    '<button class="btn danger" style="margin-top:12px" data-act="item-delete" data-arg="' + it.id + '">移除物品</button></div>';
  },
  itemEdit(p){
    const it = p.id ? state.inventory.find(i => i.id === p.id) : { source:'原有物品', qty:1 };
    if (!it) return navbar('物品') + '<div class="scroll"><div class="empty">物品不存在</div></div>';
    return navbar(p.id ? '编辑物品' : '添加物品', { action:{ label:'保存', act:'item-save', arg:p.id || '' } }) +
    '<div class="scroll">' + field('f-name','名称 *', it.name) +
    '<div class="field"><label>来源</label><select id="f-source">' +
      ['原有物品','角色赠礼','自己购买','其他'].map(s =>
        '<option' + (it.source===s?' selected':'') + '>' + s + '</option>').join('') + '</select></div>' +
    field('f-qty','数量', it.qty || 1, 'inputmode="numeric"') +
    area('f-note','备注', it.note) +
    '<button class="btn secondary" data-act="item-image" data-arg="' + (p.id || '') + '">从相册选择图片</button>' +
    '<p style="color:var(--muted);font-size:13px">原有物品无需填写购买记录或日期。</p></div>';
  },

  icons(){
    return navbar('图标装修') + '<div class="scroll">' +
    '<p style="color:var(--muted);line-height:1.6;margin-top:0">默认套装：有参考的 App 保留参考色，其他是 iOS 拟物风。点任意图标可以换成你自己的图片，换过的会打标记；随时可以恢复默认。</p>' +
    '<div class="group">' + Object.keys(APPS).map(app =>
      '<button class="row" data-act="icon-change" data-arg="' + app + '">' +
      '<span class="icon-preview">' + (state.customIcons[app]
        ? '<img src="' + state.customIcons[app] + '" alt="">' : appIconSvg(app)) + '</span>' +
      '<span class="grow"><div>' + APPS[app].name + '</div>' +
      '<div class="sub">' + (state.customIcons[app] ? '自定义图片 · 点击更换' : '默认图标 · 点击换图') + '</div></span>' +
      (state.customIcons[app]
        ? '<span data-act="icon-reset-one" data-arg="' + app + '" style="color:var(--accent);padding:8px">恢复</span>' : '') +
      '<span class="chev">›</span></button>').join('') + '</div>' +
    '<button class="btn secondary" data-act="icons-reset-all">全部恢复默认图标</button></div>';
  },
  wallpaper(){
    return navbar('壁纸') + '<div class="scroll">' +
    '<div style="height:340px;border-radius:24px;margin-bottom:16px;background:' +
      (state.wallpaper ? 'url(' + state.wallpaper + ') center/cover' : 'linear-gradient(160deg,#cfe0f2,#e6eef6)') + '"></div>' +
    '<button class="btn" data-act="wallpaper-pick">从相册选择壁纸</button>' +
    '<button class="btn secondary" style="margin-top:10px" data-act="wallpaper-reset">恢复默认壁纸</button>' +
    '<p style="color:var(--muted);font-size:13px;line-height:1.6">选图后会按屏幕比例居中裁切并预览，应用后重启仍保持。图标名称带阴影，明暗壁纸下都可读。</p></div>';
  },
  api(){
    const a = state.api;
    return navbar('API') + '<div class="scroll">' +
    '<div class="group-title">TALk / LIVE（默认）</div>' +
    field('api-base','接口地址（OpenAI 兼容，如 https://api.example.com/v1）', a.chat.base, 'inputmode="url" autocapitalize="off"') +
    field('api-model','模型', a.chat.model, 'autocapitalize="off"') +
    '<div class="field"><label>密钥（默认仅本次会话使用）</label>' +
      '<input type="password" id="api-key" placeholder="' + (getKey('chat') ? '已保存（留空不修改）' : 'sk-…') + '" autocomplete="off"></div>' +
    '<div class="group">' + switchRow('记住密钥（存于本机）', a.chat.rememberKey, 'api-remember', 'chat') + '</div>' +
    '<div class="group-title">现实</div>' +
    '<div class="group">' + switchRow('与聊天共用同一 API', a.reality.useChat, 'api-reality-share') + '</div>' +
    (a.reality.useChat ? '' :
      field('api-rbase','现实接口地址', a.reality.base, 'inputmode="url" autocapitalize="off"') +
      field('api-rmodel','现实模型', a.reality.model, 'autocapitalize="off"') +
      '<div class="field"><label>现实密钥</label><input type="password" id="api-rkey" placeholder="' +
        (getKey('reality') ? '已保存（留空不修改）' : 'sk-…') + '" autocomplete="off"></div>') +
    '<button class="btn" data-act="api-save">保存</button>' +
    '<button class="btn secondary" style="margin-top:10px" data-act="api-test">测试连接</button>' +
    '<button class="btn danger" style="margin-top:10px" data-act="api-clear-key">清除已保存密钥</button>' +
    '<p id="api-result" style="line-height:1.6;color:var(--muted)">' +
      (a.chat.testedOk ? '上次测试连接成功 ✓' : '示例：地址填 https://api.openai.com/v1，模型填 gpt-4o-mini。' +
      '若接口不允许浏览器跨域（CORS），可自托管转发代理后填代理地址。密钥不会写进备份或日志。') + '</p></div>';
  },
  backup(){
    return navbar('数据备份与恢复') + '<div class="scroll">' +
    '<div class="group">' +
    '<button class="row" data-act="backup-export"><span class="grow">导出备份（含照片，不含密钥）</span><span class="chev">›</span></button>' +
    '<button class="row" data-act="backup-import"><span class="grow">从备份恢复</span><span class="chev">›</span></button></div>' +
    '<p style="color:var(--muted);line-height:1.65;font-size:14px">备份包含名片、角色、聊天、动态、日历、订单、钱包、物品、世界书、预设与照片；默认排除 API 密钥。' +
    '恢复会覆盖当前存档，覆盖前会再次确认。Safari 与主屏幕应用的存档不一定共享，建议优先从主屏幕开始建档，已有数据可用备份手动迁移。' +
    '应用更新不会清空存档。</p></div>';
  },
  /* ----- worldbooks ----- */
  worldbooks(){
    return navbar('世界书', { action:{ label:'＋', act:'wb-new-menu' } }) + '<div class="scroll">' +
    '<div style="display:flex;gap:10px;margin-bottom:16px">' +
    '<button class="btn secondary" data-act="wb-import">导入 JSON</button>' +
    '<button class="btn secondary" data-act="wb-create">手动新建</button></div>' +
    (state.worldbooks.length ? state.worldbooks.map(b =>
      '<div class="group"><button class="row" data-act="wb-open" data-arg="' + b.id + '">' +
      '<span class="grow"><div>' + esc(b.name) + '</div><div class="sub">' +
      C.bookEntries(b).length + ' 条词条' + (b.boundCharIds && b.boundCharIds.length
        ? ' · 绑定 ' + b.boundCharIds.map(personName).join('、') : ' · 全部角色') + '</div></span>' +
      '<span class="chev">›</span></button>' +
      switchRow('启用整本书', b.enabled !== false, 'wb-toggle', b.id) + '</div>').join('')
      : '<div class="empty"><span class="big">📖</span>还没有世界书。可以直接导入 SillyTavern（酒馆）导出的 JSON，或手动新建；也可以留空。</div>') +
    '</div>';
  },
  worldbook(p){
    const b = state.worldbooks.find(x => x.id === p.id);
    if (!b) return navbar('世界书') + '<div class="scroll"><div class="empty">不存在</div></div>';
    const q = (ui.wbQ || '').toLowerCase();
    const entries = C.bookEntries(b).filter(e => !q ||
      (e.comment || '').toLowerCase().includes(q) || (e.key || []).join(' ').toLowerCase().includes(q));
    return navbar(b.name, { action:{ label:'＋', act:'wb-entry-new', arg:b.id } }) + '<div class="scroll">' +
    '<input class="searchbar" placeholder="搜索词条" value="' + esc(ui.wbQ || '') + '" data-input="wb-search">' +
    '<div class="group">' +
      '<button class="row" data-act="wb-rename" data-arg="' + b.id + '"><span class="grow">重命名</span><span class="chev">›</span></button>' +
      '<button class="row" data-act="wb-bind" data-arg="' + b.id + '"><span class="grow">绑定角色</span>' +
        '<span class="sub">' + (b.boundCharIds && b.boundCharIds.length ? b.boundCharIds.map(personName).join('、') : '全部') + '</span><span class="chev">›</span></button>' +
      '<button class="row" data-act="wb-duplicate" data-arg="' + b.id + '"><span class="grow">复制整本</span><span class="chev">›</span></button>' +
      '<button class="row" data-act="wb-export" data-arg="' + b.id + '"><span class="grow">导出 JSON（酒馆格式）</span><span class="chev">›</span></button>' +
    '</div>' +
    (entries.length ? '<div class="group">' + entries.map(e =>
      '<button class="row" data-act="wb-entry-open" data-arg="' + b.id + ':' + e.uid + '">' +
      '<span class="grow"><div>' + esc(e.comment || (e.key || []).join('、') || '未命名词条') +
      (e.constant ? ' <span class="sim-tag">常驻</span>' : '') + (e.disable ? ' <span class="sim-tag">已禁用</span>' : '') + '</div>' +
      '<div class="sub">' + esc((e.key || []).join('、')) + '</div></span><span class="chev">›</span></button>').join('') + '</div>'
      : '<div class="empty">暂无词条，点右上角添加。</div>') +
    '<button class="btn danger" data-act="wb-delete" data-arg="' + b.id + '">删除整本书</button></div>';
  },
  wbEntry(p){
    const b = state.worldbooks.find(x => x.id === p.bookId);
    const e = b && (p.uid != null ? b.entries[p.uid] : null);
    const isNew = p.uid == null;
    const d = e || { comment:'', key:[], keysecondary:[], content:'', constant:false, selective:false,
      selectiveLogic:0, disable:false, position:0, order:100, depth:4, probability:100, useProbability:false };
    return navbar(isNew ? '新建词条' : '编辑词条',
      { action:{ label:'保存', act:'wb-entry-save', arg:p.bookId + ':' + (p.uid ?? '') } }) +
    '<div class="scroll">' +
    field('e-comment','标题 comment', d.comment) +
    field('e-key','主关键词 key（逗号分隔）', (d.key || []).join(', ')) +
    field('e-key2','辅助关键词 keysecondary（逗号分隔）', (d.keysecondary || []).join(', ')) +
    area('e-content','正文 content', d.content) +
    '<div class="group">' +
      switchRow('常驻 constant（始终注入）', !!d.constant, 'noop') +
      switchRow('启用（关闭即 disable）', !d.disable, 'noop') +
      switchRow('选择逻辑 selective', !!d.selective, 'noop') +
      switchRow('按概率触发 useProbability', !!d.useProbability, 'noop') +
    '</div>' +
    '<div class="field"><label>选择逻辑 selectiveLogic</label><select id="e-logic">' +
      ['0 · AND any（任一辅助词）','1 · NOT all','2 · NOT any','3 · AND all（全部辅助词）'].map((s,i) =>
        '<option value="' + i + '"' + (d.selectiveLogic===i?' selected':'') + '>' + s + '</option>').join('') + '</select></div>' +
    field('e-position','插入位置 position（0 角色前 / 1 角色后 / 4 深度）', d.position, 'inputmode="numeric"') +
    field('e-order','顺序 order', d.order, 'inputmode="numeric"') +
    field('e-depth','深度 depth', d.depth, 'inputmode="numeric"') +
    field('e-prob','概率 probability（0–100）', d.probability, 'inputmode="numeric"') +
    (isNew ? '' : '<div style="display:flex;gap:10px"><button class="btn secondary" data-act="wb-entry-dup" data-arg="' +
      p.bookId + ':' + p.uid + '">复制词条</button>' +
      '<button class="btn danger" data-act="wb-entry-delete" data-arg="' + p.bookId + ':' + p.uid + '">删除词条</button></div>') +
    '</div>';
  },
  /* ----- presets ----- */
  presets(){
    return navbar('预设', { action:{ label:'＋', act:'preset-new-menu' } }) + '<div class="scroll">' +
    '<div style="display:flex;gap:10px;margin-bottom:16px">' +
    '<button class="btn secondary" data-act="preset-import">导入 JSON</button>' +
    '<button class="btn secondary" data-act="preset-create">手动新建</button></div>' +
    '<div class="group-title">聊天使用</div><div class="group">' + state.presets.map(pr =>
      '<button class="row" data-act="preset-use" data-arg="chat:' + pr.id + '"><span class="grow">' + esc(pr.name) +
      '</span>' + (state.presetFor.chat===pr.id ? '<span style="color:var(--accent)">✓</span>' : '') + '</button>').join('') + '</div>' +
    '<div class="group-title">现实使用</div><div class="group">' + state.presets.map(pr =>
      '<button class="row" data-act="preset-use" data-arg="reality:' + pr.id + '"><span class="grow">' + esc(pr.name) +
      '</span>' + (state.presetFor.reality===pr.id ? '<span style="color:var(--accent)">✓</span>' : '') + '</button>').join('') + '</div>' +
    '<div class="group-title">全部预设</div><div class="group">' + state.presets.map(pr =>
      '<button class="row" data-act="preset-open" data-arg="' + pr.id + '"><span class="grow">' + esc(pr.name) +
      '<div class="sub">' + (pr.prompts || []).length + ' 条提示词 · temperature ' + (pr.temperature ?? '—') + '</div></span>' +
      '<span class="chev">›</span></button>').join('') + '</div></div>';
  },
  preset(p){
    const pr = state.presets.find(x => x.id === p.id);
    if (!pr) return navbar('预设') + '<div class="scroll"><div class="empty">不存在</div></div>';
    const byId = {}; (pr.prompts || []).forEach(x => byId[x.identifier] = x);
    const order = C.presetOrderGroup(pr);
    const inOrder = new Set(order.map(o => o.identifier));
    const rest = (pr.prompts || []).filter(x => !inOrder.has(x.identifier));
    const rowFor = (rec, idx) => { const x = byId[rec.identifier]; if (!x) return '';
      return '<div class="row"><span class="grow" data-act="prompt-open" data-arg="' + pr.id + ':' + x.identifier + '" style="cursor:pointer">' +
        '<div>' + esc(x.name || x.identifier) + (x.marker ? ' <span class="sim-tag">marker</span>' : '') + '</div>' +
        '<div class="sub">' + esc(x.role || 'system') + ' · ' + esc((x.content || '').slice(0, 40)) + '</div></span>' +
        '<button data-act="prompt-up" data-arg="' + pr.id + ':' + idx + '" aria-label="上移">↑</button>' +
        '<button data-act="prompt-down" data-arg="' + pr.id + ':' + idx + '" aria-label="下移">↓</button>' +
        '<span class="switch"><input type="checkbox" data-change="prompt-toggle" data-arg="' + pr.id + ':' + x.identifier + '"' +
        (rec.enabled !== false ? ' checked' : '') + '><span class="track"></span></span></div>'; };
    return navbar(pr.name, { action:{ label:'＋', act:'prompt-new', arg:pr.id } }) + '<div class="scroll">' +
    field('pr-name','名称', pr.name) +
    field('pr-temp','temperature', pr.temperature ?? 0.8, 'inputmode="decimal"') +
    field('pr-topp','top_p', pr.top_p ?? 0.95, 'inputmode="decimal"') +
    '<button class="btn secondary" data-act="preset-save-params" data-arg="' + pr.id + '">保存参数</button>' +
    '<div class="group-title" style="margin-top:18px">当前顺序组（拖动用 ↑↓ 调整）</div>' +
    '<div class="group">' + order.map(rowFor).join('') + '</div>' +
    (rest.length ? '<div class="group-title">未加入当前组</div><div class="group">' + rest.map(x =>
      '<div class="row"><span class="grow">' + esc(x.name || x.identifier) + '</span>' +
      '<button data-act="prompt-add-group" data-arg="' + pr.id + ':' + x.identifier + '" style="color:var(--accent)">加入</button></div>').join('') + '</div>' : '') +
    '<div style="display:flex;gap:10px"><button class="btn secondary" data-act="preset-duplicate" data-arg="' + pr.id + '">复制整套</button>' +
    '<button class="btn secondary" data-act="preset-export" data-arg="' + pr.id + '">导出 JSON</button></div>' +
    '<button class="btn secondary" style="margin-top:10px" data-act="preset-reset" data-arg="' + pr.id + '">重置为默认文风</button>' +
    '<button class="btn danger" style="margin-top:10px" data-act="preset-delete" data-arg="' + pr.id + '">删除整套预设</button></div>';
  },
  prompt(p){
    const pr = state.presets.find(x => x.id === p.presetId);
    const x = pr && (pr.prompts || []).find(y => y.identifier === p.identifier);
    const isNew = !x;
    const d = x || { identifier:'', name:'', role:'system', content:'', marker:false };
    return navbar(isNew ? '新建提示词' : '编辑提示词',
      { action:{ label:'保存', act:'prompt-save', arg:p.presetId + ':' + (p.identifier || '') } }) +
    '<div class="scroll">' +
    field('pm-name','名称 name', d.name) +
    (isNew ? field('pm-id','identifier（留空自动生成）', '') :
      '<div class="field"><label>identifier</label><input type="text" value="' + esc(d.identifier) + '" disabled></div>') +
    '<div class="field"><label>role</label><select id="pm-role">' +
      ['system','user','assistant'].map(r => '<option' + (d.role===r?' selected':'') + '>' + r + '</option>').join('') + '</select></div>' +
    area('pm-content','内容 content（可用 {{char}} {{user}} {{time}}）', d.content) +
    '<div class="group">' + switchRow('marker（占位项，运行时填充）', !!d.marker, 'noop') + '</div>' +
    (isNew ? '' : '<div style="display:flex;gap:10px">' +
      '<button class="btn secondary" data-act="prompt-remove-group" data-arg="' + p.presetId + ':' + d.identifier + '">移出当前组</button>' +
      '<button class="btn danger" data-act="prompt-delete" data-arg="' + p.presetId + ':' + d.identifier + '">彻底删除</button></div>') +
    '</div>';
  }
};
function itemCell(it){
  return '<button class="item-cell" data-act="item-open" data-arg="' + it.id + '">' +
    '<span class="thumb">' + (it.image ? '<img src="' + it.image + '" alt="">' : '🎁') + '</span>' +
    esc(it.name) + (it.qty > 1 ? ' ×' + it.qty : '') + '</button>';
}

/* ---------- Chat ---------- */
PAGES.chat = {
  home(){
    if (!state.chars.length) return navbar('TALk') + '<div class="scroll">' +
      '<div class="empty"><span class="big">💬</span>还没有角色。<br>' +
      '<button data-act="char-new" style="color:var(--accent)">先添加一位角色</button></div></div>';
    const rows = state.chars.map(c => {
      const msgs = state.chats[c.id] || [];
      const last = msgs[msgs.length - 1];
      return { c, last, unread: state.unread[c.id] || 0 };
    }).sort((a,b) => (b.last?.at || 0) - (a.last?.at || 0));
    return navbar('TALk') + '<div class="scroll" style="padding-left:0;padding-right:0">' +
    '<div class="large-title" style="padding:0 16px">TALk</div><div class="group" style="border-radius:0">' +
    rows.map(({c,last,unread}) =>
      '<button class="row" data-act="chat-open" data-arg="' + c.id + '">' + avatarHtml(c) +
      '<span class="grow"><div style="display:flex;justify-content:space-between"><b>' + esc(c.name) + '</b>' +
      '<span class="sub">' + (last ? fmtDay(last.at) : '') + '</span></div>' +
      '<div class="sub">' + esc(last ? (last.text || '[图片]') : '打个招呼吧') + '</div></span>' +
      (unread ? '<span style="background:var(--danger);color:#fff;border-radius:10px;min-width:20px;height:20px;display:grid;place-items:center;font-size:12px;padding:0 5px">' + unread + '</span>' : '') +
      '</button>').join('') + '</div></div>';
  },
  thread(p){
    const c = charById(p.charId);
    if (!c) return navbar('TALk') + '<div class="scroll"><div class="empty">角色不存在</div></div>';
    const msgs = state.chats[c.id] || [];
    let lastDay = '';
    const body = msgs.map(m => {
      const day = new Date(m.at).toDateString();
      let sep = '';
      if (day !== lastDay){ lastDay = day; sep = '<div class="time-sep">' + fmtDay(m.at) + ' ' + fmtTime(m.at) + '</div>'; }
      const me = m.from === 'me';
      return sep + '<div class="msg-row ' + (me ? 'me' : '') + '">' +
        (me ? '' : avatarHtml(c,'sm')) +
        '<div><div class="bubble" data-act="msg-quote" data-arg="' + c.id + ':' + m.id + '">' +
        (m.quote ? '<div class="quote">' + esc(m.quote) + '</div>' : '') +
        (m.image ? '<img src="' + m.image + '" alt="图片">' : '') + esc(m.text || '') + '</div>' +
        '<div class="msg-meta" style="text-align:' + (me?'right':'left') + '">' + fmtTime(m.at) +
        (m.status === 'failed' ? ' · 发送失败 <button data-act="msg-retry" data-arg="' + c.id + ':' + m.id + '">重试</button>' : '') +
        (m.status === 'sending' ? ' · 发送中…' : '') + '</div></div></div>';
    }).join('');
    return navbar(c.name, { action:{ label:'资料', act:'char-open', arg:c.id } }) +
    '<div class="scroll chat-scroll">' +
    (msgs.length ? body : '<div class="empty">和 ' + esc(c.name) + ' 的第一句话，从这里开始。</div>') +
    (ui.typing === c.id ? '<div class="typing">' + esc(c.name) + ' 正在输入…</div>' : '') +
    '</div>' +
    (ui.quote ? '<div style="padding:6px 16px;background:#eef2f8;font-size:13px;color:var(--muted)">引用：' +
      esc(ui.quote.slice(0,60)) + ' <button data-act="quote-clear" style="color:var(--accent);min-height:28px">取消</button></div>' : '') +
    '<div class="composer">' +
      '<button class="round" data-act="chat-image" data-arg="' + c.id + '" aria-label="发送图片">＋</button>' +
      '<textarea rows="1" placeholder="发消息" data-draft="chat-' + c.id + '" id="chat-input"></textarea>' +
      '<button class="round send" data-act="chat-send" data-arg="' + c.id + '">↑</button></div>';
  }
};
async function sendChat(charId, retryMsgId){
  const msgs = state.chats[charId] = state.chats[charId] || [];
  let mine;
  if (retryMsgId){
    mine = msgs.find(m => m.id === retryMsgId);
    if (!mine) return;
    mine.status = 'sending';
  } else {
    const input = $('#chat-input');
    const text = (input ? input.value : '').trim();
    if (!text && !ui.pendingImage) return;
    if (!requireSetup('chat')) return;
    mine = { id: C.uid('msg'), from:'me', text, image: ui.pendingImage || '', at: now(),
      quote: ui.quote || '', status:'sending' };
    ui.pendingImage = ''; ui.quote = null;
    if (input) input.value = '';
    ui.drafts['chat-' + charId] = '';
    msgs.push(mine);
  }
  ui.typing = charId; render();
  try {
    const raw = await callAI('chat', charId, mine.text || '[用户发来一张图片]',
      '现在以角色本人身份回复。自然短消息，可用换行分条（每行一条）。不要旁白、心理分析或大段动作描写。');
    const { visible, events } = C.splitMachineEvents(raw);
    mine.status = 'sent';
    const parts = visible.split(/\n+/).map(s => s.trim()).filter(Boolean).slice(0, 6);
    for (const part of parts){
      msgs.push({ id: C.uid('msg'), from: charId, text: part, at: now(), status:'sent' });
      const notes = applyWorldEvents(charId, part, [], mine.id, mine.text);
      notes.forEach(n => toast(n));
    }
    const notes = applyWorldEvents(charId, '', events, mine.id);
    notes.forEach(n => toast(n));
    maybeSummarize(charId);
  } catch(e){
    mine.status = 'failed';
    toast(e.message);
  }
  ui.typing = null;
  const v = currentView();
  if (v && v.app === 'chat' && v.page === 'thread') { v.params.scrollBottom = true; render(); }
  else { state.unread[charId] = (state.unread[charId] || 0) + 1; renderDesktop(); }
  save();
}

/* ---------- Reality ---------- */
function currentSession(){
  return state.reality.sessions.find(s => s.id === ui.realityId) ||
         state.reality.sessions[state.reality.sessions.length - 1];
}
PAGES.reality = {
  home(){
    const s = currentSession();
    const d = new Date();
    const place = s ? s.place : '尚未选择地点';
    const head = '<div class="reality-top"><div class="when">' + WEEK[d.getDay()] + ' ' + fmtTime(now()) +
      ' · ' + esc(place) + '</div><div class="where">' +
      (s ? '在场：' + (s.charIds.length ? s.charIds.map(personName).join('、') : '独处') : '线下相处') +
      ' <button data-act="reality-setup" style="color:var(--accent);min-height:28px">切换场景</button></div></div>';
    if (!s){
      return navbar('现实') + head + '<div class="scroll"><div class="empty"><span class="big">🚪</span>' +
        '这是线下相处的地方。选一位在场角色和起始地点，就可以推门进去了。<br>' +
        '<button class="btn" style="margin-top:14px" data-act="reality-setup">选择角色与地点</button></div></div>';
    }
    ui.realityId = s.id;
    const body = s.entries.map(e => {
      if (e.kind === 'sys') return '<p class="para sys">' + esc(e.text) + '</p>';
      if (e.kind === 'me') return '<p class="para mine">' + esc(e.text) + '</p>';
      return '<p class="para">' + esc(e.text) + '</p>';
    }).join('');
    return navbar('现实') + head +
    '<div class="scroll narration">' + (body || '<p class="para sys">场景已就绪，写下你的第一个动作或台词。</p>') +
    (ui.typing === 'reality' ? '<p class="para sys">……</p>' : '') + '</div>' +
    '<div class="composer"><textarea rows="1" placeholder="你的动作或台词" data-draft="reality" id="reality-input"></textarea>' +
    '<button class="round send" data-act="reality-send">↑</button></div>';
  }
};
async function sendReality(){
  const s = currentSession(); if (!s) return;
  const input = $('#reality-input');
  const text = (input ? input.value : '').trim(); if (!text) return;
  if (!requireSetup('reality')) return;
  if (input) input.value = '';
  ui.drafts.reality = '';
  const entry = { id: C.uid('re'), kind:'me', text, at: now() };
  s.entries.push(entry);
  ui.typing = 'reality'; render();
  const d = new Date();
  const sceneCtx = '当前场景：' + WEEK[d.getDay()] + ' ' + fmtTime(now()) + '，地点「' + s.place + '」，在场角色：' +
    (s.charIds.length ? s.charIds.map(id => charCardText(charById(id))).join('\n---\n') : '无（用户独处）') +
    '。此前场景记录：\n' + s.entries.slice(-14).map(e =>
      (e.kind === 'me' ? (state.user.name || 'User') + '：' : e.kind === 'ai' ? '' : '[场景] ') + e.text).join('\n');
  try {
    const raw = await callAI('reality', s.charIds[0] || null, text,
      sceneCtx + '\n以主持人身份续写：描写环境、在场角色的动作与对白及后果，停在需要用户下一步选择的地方。' +
      '不得代替用户决定、说话，不得擅自跳到未来。篇幅适中。');
    const { visible, events } = C.splitMachineEvents(raw);
    s.entries.push({ id: C.uid('re'), kind:'ai', text: visible, at: now() });
    for (const cid of s.charIds){
      const notes = applyWorldEvents(cid, visible, events, entry.id, text);
      notes.forEach(n => toast(n));
      // keep Looks consistent with the scene
      state.charStates[cid] = Object.assign({}, state.charStates[cid],
        { place: s.place, activity:'与你见面中', updatedAt: now() });
    }
    if (!s.charIds.length) applyWorldEvents(null, visible, events, entry.id);
  } catch(e){
    toast(e.message + '（你的输入已保留在场景中，可再次发送续写）');
  }
  ui.typing = null;
  const v = currentView();
  if (v && v.app === 'reality'){ v.params.scrollBottom = true; render(); }
  save();
}

/* ---------- Calendar ---------- */
PAGES.calendar = {
  home(){
    const base = ui.calMonth ? new Date(ui.calMonth) : new Date();
    const y = base.getFullYear(), m = base.getMonth();
    const first = new Date(y, m, 1);
    const startDay = first.getDay();
    const daysIn = new Date(y, m + 1, 0).getDate();
    const sel = ui.calSel || C.dateStr(new Date());
    const evOn = ds => state.events.filter(e => e.date === ds);
    let cells = ['日','一','二','三','四','五','六'].map(d => '<div class="dow">' + d + '</div>').join('');
    for (let i = 0; i < startDay; i++) cells += '<div></div>';
    for (let d = 1; d <= daysIn; d++){
      const ds = y + '-' + String(m+1).padStart(2,'0') + '-' + String(d).padStart(2,'0');
      const isToday = ds === C.dateStr(new Date());
      cells += '<button class="cal-day ' + (isToday?'today':'') + (ds===sel?' sel':'') +
        '" data-act="cal-day" data-arg="' + ds + '">' + d +
        (evOn(ds).length ? '<span class="dots">' + evOn(ds).slice(0,3).map(() => '<i></i>').join('') + '</span>' : '') +
        '</button>';
    }
    const dayEvents = evOn(sel).sort((a,b) => (a.time||'99').localeCompare(b.time||'99'));
    return navbar('日历', { action:{ label:'＋', act:'event-new', arg: sel } }) +
    '<div class="scroll"><div class="large-title">日历</div>' +
    '<div class="cal-head"><button data-act="cal-prev">‹</button><b>' + y + ' 年 ' + (m+1) + ' 月</b>' +
    '<button data-act="cal-next">›</button></div>' +
    '<div class="cal-grid">' + cells + '</div>' +
    '<div class="group-title" style="margin-top:18px">' + sel + ' ' + WEEK[new Date(sel + 'T12:00').getDay()] + '</div>' +
    (dayEvents.length ? '<div class="group">' + dayEvents.map(e =>
      '<button class="row" data-act="event-open" data-arg="' + e.id + '">' +
      '<span style="color:var(--danger);font-weight:600;width:64px;flex:none">' + (e.time || '时间待定') + '</span>' +
      '<span class="grow"><div>' + esc(e.title) + (e.status==='cancelled' ? '（已取消）' : '') + '</div>' +
      '<div class="sub">' + esc([e.place, (e.participants||[]).filter(p=>p!=='user').map(personName).join('、')]
        .filter(Boolean).join(' · ')) + '</div></span><span class="chev">›</span></button>').join('') + '</div>'
      : '<div class="empty">这一天还没有约定。聊天里明确约好的见面会自动记到这里。</div>') +
    '</div>';
  },
  eventOpen(p){
    const e = state.events.find(x => x.id === p.id);
    if (!e) return navbar('日历') + '<div class="scroll"><div class="empty">事件不存在</div></div>';
    const due = e.date === C.dateStr(new Date()) && e.status !== 'cancelled';
    return navbar('事件详情', { action:{ label:'编辑', act:'event-edit', arg:e.id } }) + '<div class="scroll">' +
    '<div class="large-title" style="font-size:26px">' + esc(e.title) + '</div>' +
    '<div class="group">' +
      '<div class="row"><span style="color:var(--muted);width:76px">日期</span><span class="grow">' + e.date + ' ' + WEEK[new Date(e.date+'T12:00').getDay()] + '</span></div>' +
      '<div class="row"><span style="color:var(--muted);width:76px">时间</span><span class="grow">' + (e.time || '时间待定') + '</span></div>' +
      '<div class="row"><span style="color:var(--muted);width:76px">地点</span><span class="grow">' + esc(e.place || '未定') + '</span></div>' +
      '<div class="row"><span style="color:var(--muted);width:76px">参与人</span><span class="grow">' +
        esc((e.participants||[]).map(id => id==='user' ? (state.user.name||'我') : personName(id)).join('、')) + '</span></div>' +
      '<div class="row"><span style="color:var(--muted);width:76px">状态</span><span class="grow">' +
        (e.status==='cancelled' ? '已取消（保留标记）' : '已确认') + '</span></div>' +
    '</div>' +
    (e.source ? '<button class="btn secondary" data-act="event-source" data-arg="' + e.id + '">查看来源对话</button>' : '') +
    (due ? '<button class="btn" style="margin-top:10px" data-act="event-reality" data-arg="' + e.id + '">到点了，进入现实</button>' : '') +
    (e.status !== 'cancelled'
      ? '<button class="btn danger" style="margin-top:10px" data-act="event-cancel" data-arg="' + e.id + '">取消这个约定</button>'
      : '<button class="btn secondary" style="margin-top:10px" data-act="event-restore" data-arg="' + e.id + '">恢复约定</button>') +
    '</div>';
  },
  eventEdit(p){
    const e = p.id ? state.events.find(x => x.id === p.id)
      : { title:'', date: p.date || C.dateStr(new Date()), time:'', place:'', participants:['user'] };
    if (!e) return navbar('日历') + '<div class="scroll"><div class="empty">事件不存在</div></div>';
    return navbar(p.id ? '编辑事件' : '添加事件', { action:{ label:'保存', act:'event-save', arg:p.id || '' } }) +
    '<div class="scroll">' + field('ev-title','标题', e.title) +
    '<div class="field"><label>日期</label><input type="date" id="ev-date" value="' + e.date + '"></div>' +
    '<div class="field"><label>时间（可空 = 时间待定）</label><input type="time" id="ev-time" value="' + (e.time || '') + '"></div>' +
    field('ev-place','地点', e.place) +
    '<div class="group-title">参与角色</div><div class="group">' +
      (state.chars.length ? state.chars.map(c =>
        '<label class="row"><span class="grow">' + esc(c.name) + '</span>' +
        '<input type="checkbox" class="ev-part" value="' + c.id + '"' +
        ((e.participants||[]).includes(c.id) ? ' checked' : '') + ' style="width:22px;height:22px"></label>').join('')
        : '<div class="row"><span class="sub">暂无角色</span></div>') +
    '</div></div>';
  }
};

/* ---------- Looks ---------- */
PAGES.looks = {
  home(p){
    const cid = p.charId || ui.looksChar || (state.chars[0] && state.chars[0].id);
    if (!state.chars.length) return navbar('Looks') + '<div class="scroll">' +
      '<div class="empty"><span class="big">📍</span>还没有角色。<br>' +
      '<button data-act="char-new" style="color:var(--accent)">先添加一位角色</button></div></div>';
    ui.looksChar = cid;
    const c = charById(cid);
    const st = state.charStates[cid] || {};
    const x = st.x ?? (30 + (cid.charCodeAt(cid.length-1) % 40));
    const y = st.y ?? (35 + (cid.charCodeAt(0) % 30));
    const known = st.updatedAt && (now() - st.updatedAt < 12 * 3600 * 1000);
    return navbar('Looks') +
    '<div style="flex:none;padding:8px 16px;background:var(--glass);backdrop-filter:blur(18px);border-bottom:1px solid var(--line)">' +
      '<div class="chips" style="padding:0">' + state.chars.map(ch =>
        '<button class="chip ' + (ch.id===cid?'on':'') + '" data-act="looks-char" data-arg="' + ch.id + '">' +
        esc(ch.name) + '</button>').join('') + '</div></div>' +
    '<div class="map-wrap" id="looks-map"><div class="map-canvas" id="map-canvas">' + fictionalMap() +
      '<div class="map-pin" style="left:' + x + '%;top:' + y + '%">' + avatarHtml(c) +
      '<div class="pin-label">' + esc(c.name) + '</div></div></div>' +
      '<div class="looks-card">' +
        '<div class="kv"><span>地点</span><b>' + esc(known ? (st.place || '未知') : '未知') + '</b></div>' +
        '<div class="kv"><span>更新时间</span><span>' + (st.updatedAt ? fmtDay(st.updatedAt) + ' ' + fmtTime(st.updatedAt) : '—') + '</span></div>' +
        '<div class="kv"><span>心情</span><span>' + esc(known ? (st.mood || '未知') : '未知') + '</span></div>' +
        '<div class="kv"><span>身体状况</span><span>' + esc(known ? (st.body || '未知') : '未知') + '</span></div>' +
        '<div class="kv"><span>当前活动</span><span>' + esc(known ? (st.activity || '未知') : '未知') + '</span></div>' +
        '<div style="display:flex;gap:10px;margin-top:10px">' +
        '<button class="btn secondary" data-act="looks-refresh" data-arg="' + cid + '">看看 TA 在做什么</button>' +
        '<button class="btn" data-act="goto-chat" data-arg="' + cid + '">聊天</button></div>' +
      '</div></div>';
  }
};
function fictionalMap(){
  return '<svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" aria-label="虚构街区地图">' +
    '<rect width="400" height="600" fill="#e9f0e3"/>' +
    '<path d="M0 430 Q140 390 220 450 T400 420 L400 600 L0 600 Z" fill="#cfe3f2"/>' +
    '<g stroke="#ffffff" stroke-width="16" stroke-linecap="round">' +
    '<path d="M-10 120 H410"/><path d="M-10 260 H410"/><path d="M-10 380 H410"/>' +
    '<path d="M80 -10 V610"/><path d="M200 -10 V610"/><path d="M320 -10 V610"/>' +
    '<path d="M-10 60 Q200 160 410 90" fill="none"/></g>' +
    '<g stroke="#f5d98b" stroke-width="5"><path d="M-10 190 H410"/><path d="M140 -10 V610"/></g>' +
    '<g fill="#dce8d2"><rect x="95" y="135" width="90" height="110" rx="10"/>' +
    '<rect x="215" y="275" width="90" height="90" rx="10"/><rect x="20" y="275" width="45" height="90" rx="10"/></g>' +
    '<g font-size="13" fill="#7a8a72" font-family="sans-serif">' +
    '<text x="105" y="195">中央公园</text><text x="228" y="325">大学路</text>' +
    '<text x="168" y="112">弘大站</text><text x="288" y="252">咖啡街</text>' +
    '<text x="30" y="372">市场</text><text x="250" y="500">河边步道</text>' +
    '<text x="330" y="140">图书馆</text></g>' +
    '<g fill="#b9cfee"><circle cx="200" cy="120" r="7"/><circle cx="320" cy="260" r="6"/></g></svg>';
}

/* ---------- Feed ---------- */
PAGES.feed = {
  home(){
    const posts = state.posts.slice().sort((a,b) => b.at - a.at);
    return navbar('LIVE', { action:{ label:'＋', act:'post-new' } }) +
    '<div class="scroll"><div class="large-title">LIVE</div>' +
    (state.chars.length ? '<button class="btn secondary" style="margin-bottom:14px" data-act="post-char">看看角色有没有发动态</button>' : '') +
    (posts.length ? posts.map(postHtml).join('')
      : '<div class="empty"><span class="big">🌀</span>还没有动态。点右上角发第一条，或等角色分享生活。</div>') +
    '</div>';
  },
  profile(p){
    const person = personById(p.id);
    if (!person) return navbar('LIVE') + '<div class="scroll"><div class="empty">不存在</div></div>';
    const posts = state.posts.filter(x => x.authorId === p.id).sort((a,b) => b.at - a.at);
    return navbar(person.name || '主页') + '<div class="scroll">' +
    '<div style="text-align:center;margin:10px 0 18px">' + avatarHtml(person,'big') +
    '<div style="font-size:22px;font-weight:700;margin-top:8px">' + esc(person.name || '') + '</div>' +
    '<div style="color:var(--muted)">' + esc(person.bio || person.job || '') + '</div></div>' +
    (posts.length ? posts.map(postHtml).join('') : '<div class="empty">还没有发过动态。</div>') + '</div>';
  }
};
function postHtml(post){
  const author = personById(post.authorId) || { name:'未知' };
  const liked = (post.likes || []).includes('user');
  return '<article class="post"><div class="post-head">' +
    '<button data-act="post-profile" data-arg="' + post.authorId + '" style="padding:0;min-height:0">' + avatarHtml(author) + '</button>' +
    '<div><div class="name">' + esc(author.name || '') + '</div>' +
    '<div class="when">' + fmtDay(post.at) + ' ' + fmtTime(post.at) + '</div></div></div>' +
    (post.text ? '<p>' + esc(post.text) + '</p>' : '') +
    (post.image ? '<img class="photo" src="' + post.image + '" alt="">' : '') +
    '<div class="post-actions">' +
      '<button class="' + (liked?'liked':'') + '" data-act="post-like" data-arg="' + post.id + '">' +
        (liked ? '♥' : '♡') + ' ' + (post.likes || []).length + '</button>' +
      '<button data-act="post-comment" data-arg="' + post.id + '">💬 ' + (post.comments || []).length + '</button>' +
      (post.authorId === 'user' ? '<button data-act="post-delete" data-arg="' + post.id + '">删除</button>' : '') +
    '</div>' +
    (post.comments || []).map(cm =>
      '<div class="comment"><b>' + esc(personName(cm.authorId) || '我') + '</b> ' +
      (cm.replyTo ? '回复 <b>' + esc(personName(cm.replyTo) || '') + '</b>：' : '') + esc(cm.text) +
      ' <button data-act="post-reply" data-arg="' + post.id + ':' + cm.authorId + '" style="color:var(--muted);min-height:28px;font-size:13px">回复</button></div>').join('') +
    '</article>';
}

/* ---------- Album ---------- */
PAGES.album = {
  home(){
    return navbar('相册', { action:{ label:'＋', act:'album-add' } }) + '<div class="scroll" style="padding-left:0;padding-right:0">' +
    '<div class="large-title" style="padding:0 16px">相册</div>' +
    (ui.albumPick ? '<p style="padding:0 16px;color:var(--muted)">选择一张照片用作' + esc(ui.albumPick.label) +
      ' <button data-act="album-pick-cancel" style="color:var(--accent)">取消</button></p>' : '') +
    (state.photos.length
      ? '<div class="photo-grid">' + state.photos.map(ph =>
          '<button data-act="album-open" data-arg="' + ph.id + '"><img src="' + ph.dataUrl + '" alt=""></button>').join('') + '</div>'
      : '<div class="empty"><span class="big">🌼</span>相册还是空的。点右上角从设备添加照片，头像、壁纸、动态和聊天都能用。</div>') +
    '</div>';
  }
};
function photoReferences(photo){
  const refs = [];
  if (state.user.avatar === photo.dataUrl) refs.push('你的头像');
  if (state.wallpaper === photo.dataUrl) refs.push('壁纸');
  state.chars.forEach(c => { if (c.avatar === photo.dataUrl) refs.push(c.name + ' 的头像'); });
  if (state.posts.some(p => p.image === photo.dataUrl)) refs.push('动态配图');
  if (Object.values(state.chats).flat().some(m => m.image === photo.dataUrl)) refs.push('聊天图片');
  if (state.inventory.some(i => i.image === photo.dataUrl)) refs.push('物品图片');
  return refs;
}

/* ---------- Shop & Food (virtual) ---------- */
function cartCount(cart){ return Object.values(cart).reduce((s,n) => s+n, 0); }
/* MALL UI: follows the user's reference — black canvas, condensed bold
   title, pill chips, two-column photo cards with hearts, floating wallet
   banner, bottom tab bar; detail = halftone card stack + cream sheet. */
const MALL_GRADS = [
  'linear-gradient(150deg,#3d4a55,#14181d)','linear-gradient(150deg,#6b5a4a,#2a2019)',
  'linear-gradient(150deg,#7a8b99,#39434c)','linear-gradient(150deg,#9db4bd,#5d727c)',
  'linear-gradient(150deg,#5c554e,#26221e)','linear-gradient(150deg,#42506b,#1a2130)',
  'linear-gradient(150deg,#7d4a4a,#38201f)','linear-gradient(150deg,#8a7f6a,#4a4234)',
  'linear-gradient(150deg,#4a5d58,#202b28)','linear-gradient(150deg,#96707e,#4c343e)',
  'linear-gradient(150deg,#55606e,#232a33)','linear-gradient(150deg,#8f7a4d,#4c3f24)'];
const MALL_SELLERS = ['ayan select','mono store','grey lab','seoul pick','daily goods','atelier k'];
function allProducts(){
  const map = new Map(CAT.products.map(p => [p.id, p]));
  for (const p of state.customProducts) map.set(p.id, p);
  return [...map.values()].filter(p => !state.hiddenProducts.includes(p.id));
}
function productImages(prod){
  if (prod.images && prod.images.length) return prod.images;
  return prod.image ? [prod.image] : [];
}
function mallVisual(prod, big, imgOverride){
  const i = Math.max(0, allProducts().indexOf(prod));
  const img = imgOverride !== undefined ? imgOverride : productImages(prod)[0];
  if (img) return '<div class="mall-visual' + (big ? ' big' : '') + '">' +
    '<img class="mall-img" src="' + img + '" alt=""></div>';
  return '<div class="mall-visual' + (big ? ' big' : '') + '" style="background:' + MALL_GRADS[i % MALL_GRADS.length] + '">' +
    '<span class="mall-emoji">' + (prod.emoji || '🛍️') + '</span></div>';
}
function mallHeader(title){
  return '<header class="mall-head"><button class="mall-back" data-act="back" aria-label="返回">‹</button>' +
    '<div class="mall-head-title">' + esc(title) + '</div><span style="width:44px"></span></header>';
}
function mallTabs(active){
  const n = cartCount(ui.cartShop);
  const tab = (key, icon, label, act) =>
    '<button class="mall-tab' + (active === key ? ' on' : '') + '" data-act="' + act + '">' +
    '<span class="mall-tab-icon">' + icon + '</span><span>' + label + '</span></button>';
  return '<nav class="mall-tabs">' +
    tab('home','▦','SHOP','mall-home') +
    tab('cart','🛒','CART' + (n ? ' ' + n : ''),'shop-cart') +
    tab('orders','▤','ORDERS','orders-open') +
    tab('wallet','◎','WALLET','mall-wallet') + '</nav>';
}
PAGES.shop = {
  home(){
    const q = (ui.shopQ || '').toLowerCase();
    let list = allProducts().filter(p =>
      (ui.shopCat === '全部' || p.cat === ui.shopCat) && (!q || p.name.toLowerCase().includes(q)));
    if (ui.shopFilter === 'fav') list = list.filter(p => state.shopFavs.includes(p.id));
    if (ui.shopFilter === 'fast') list = list.filter(p => p.eta <= 1440);
    const catIcon = { '全部':'♥','生活':'⌂','服饰':'✦','数码':'◎','礼物':'🎁','食品':'●' };
    return '<div class="mall-page">' +
    '<div class="scroll mall-scroll">' +
      '<div class="mall-toprow"><button class="mall-back" data-act="back" aria-label="返回桌面">‹</button>' +
      '<span class="mall-sim">SIMULATED · 模拟</span>' +
      '<button class="mall-manage-btn" data-act="mall-manage">＋ 商品管理</button></div>' +
      '<h1 class="mall-title">MALL</h1>' +
      '<input class="mall-search" placeholder="SEARCH 搜索商品" value="' + esc(ui.shopQ || '') + '" data-input="shop-search">' +
      '<div class="mall-chips">' + CAT.shopCategories.map(c =>
        '<button class="mall-chip' + (ui.shopCat === c ? ' on' : '') + '" data-act="shop-cat" data-arg="' + c + '">' +
        '<span>' + (catIcon[c] || '●') + '</span>' + c + '</button>').join('') + '</div>' +
      '<div class="mall-filters">' +
        '<button class="mall-filter hot' + (!ui.shopFilter ? ' on' : '') + '" data-act="mall-filter" data-arg="">全部</button>' +
        '<button class="mall-filter' + (ui.shopFilter === 'fav' ? ' on' : '') + '" data-act="mall-filter" data-arg="fav">♥ 收藏</button>' +
        '<button class="mall-filter' + (ui.shopFilter === 'fast' ? ' on' : '') + '" data-act="mall-filter" data-arg="fast">快送达</button>' +
      '</div>' +
      '<div class="mall-results">Results <span>' + list.length + ' items</span></div>' +
      (list.length ? '<div class="mall-grid">' + list.map(p => {
        const i = allProducts().indexOf(p);
        const fav = state.shopFavs.includes(p.id);
        return '<div class="mall-card" data-act="product-open" data-arg="' + p.id + '">' +
          '<div class="mall-photo">' + mallVisual(p) +
            '<button class="mall-heart' + (fav ? ' on' : '') + '" data-act="mall-fav" data-arg="' + p.id +
              '" aria-label="收藏">' + (fav ? '♥' : '♡') + '</button>' +
            '<span class="mall-users">✎ ' + (3 + (i * 7) % 120) + 'K users</span></div>' +
          '<div class="mall-name">' + esc(p.name) + '</div>' +
          '<div class="mall-by">by ' + MALL_SELLERS[i % MALL_SELLERS.length] + '</div>' +
          '<div class="mall-price">' + money(p.price) + '</div></div>';
      }).join('') + '</div>'
      : '<div class="mall-empty">NO RESULTS<br><span>换个分类或关键词试试</span></div>') +
      '<div class="mall-banner"><div class="mall-banner-text"><b>★ 虚拟钱包</b>' +
        '<span>余额 ' + money(state.wallet.balance) + ' · 下单自动扣款</span></div>' +
        '<button class="mall-banner-btn" data-act="mall-wallet">WALLET</button></div>' +
    '</div>' + mallTabs('home') + '</div>';
  },
  product(p){
    const prod = allProducts().find(x => x.id === p.id);
    if (!prod) return '<div class="mall-page">' + mallHeader('MALL') + '<div class="scroll mall-scroll"><div class="mall-empty">商品不存在</div></div></div>';
    const spec = ui.spec || prod.specs[0];
    const fav = state.shopFavs.includes(prod.id);
    return '<div class="mall-page"><div class="scroll mall-scroll mall-detail-scroll">' +
      '<div class="mall-hero">' +
        '<button class="mall-back dark" data-act="back" aria-label="返回">‹</button>' +
        '<span class="mall-info">▤ INFO</span>' +
        '<button class="mall-heart hero' + (fav ? ' on' : '') + '" data-act="mall-fav" data-arg="' + prod.id + '">' +
          (fav ? '♥' : '♡') + '</button>' +
        (() => {
          const imgs = productImages(prod);
          const slides = imgs.length ? imgs : [null];
          const idx = Math.min(ui.productImgIdx || 0, slides.length - 1);
          const prev = slides[(idx - 1 + slides.length) % slides.length];
          const next = slides[(idx + 1) % slides.length];
          return '<div class="mall-stack" data-carousel="' + slides.length + '">' +
            '<div class="mall-stack-card back2">' + (slides.length > 2 ? mallVisual(prod, true, prev) : '') + '</div>' +
            '<div class="mall-stack-card back1">' + (slides.length > 1 ? mallVisual(prod, true, next) : '') + '</div>' +
            '<div class="mall-stack-card front">' + mallVisual(prod, true, slides[idx]) + '</div>' +
            (slides.length > 1
              ? '<button class="mall-arrow left" data-act="product-img-prev" aria-label="上一张">‹</button>' +
                '<button class="mall-arrow right" data-act="product-img-next" aria-label="下一张">›</button>' : '') +
            '</div>' +
            '<div class="mall-dots">' + slides.map((_, i) =>
              '<i class="' + (i === idx ? 'on' : '') + '" data-act="product-img-dot" data-arg="' + i + '"></i>').join('') +
            '</div>' +
            (slides.length > 1 ? '<div class="mall-swipe-tip">左右滑动查看 ' + (idx + 1) + ' / ' + slides.length + '</div>' : '');
        })() +
      '</div>' +
      '<div class="mall-sheet">' +
        '<div class="mall-tags"><span class="mall-tag">' + esc(prod.cat) + '</span>' +
        '<span class="mall-tag">模拟商品</span></div>' +
        '<h2 class="mall-sheet-title">' + esc(prod.name) + '</h2>' +
        '<p class="mall-sheet-desc">' + esc(prod.desc) + '预计 ' + etaText(prod.eta) +
          '送达（虚拟物流），可自购或送给角色，签收后自购商品会进入物品栏。</p>' +
        '<div class="mall-spec-label">规格 SPEC</div>' +
        '<div class="mall-chips dark">' + prod.specs.map(sp =>
          '<button class="mall-chip' + (spec === sp ? ' on' : '') + '" data-act="product-spec" data-arg="' + esc(sp) + '">' +
          esc(sp) + '</button>').join('') + '</div>' +
        '<div class="mall-qty-row"><span>数量 QTY</span>' +
          '<span class="qty"><button data-act="qty-dec">−</button><b>' + (ui.qty || 1) + '</b>' +
          '<button data-act="qty-inc">＋</button></span></div>' +
        '<div class="mall-sheet-price">' + money(prod.price) + '</div>' +
        '<button class="mall-cta" data-act="shop-buy-now" data-arg="' + prod.id + '">BUY NOW 立即购买</button>' +
        '<button class="mall-cta ghost" data-act="shop-add" data-arg="' + prod.id + '">ADD TO CART 加入购物车</button>' +
      '</div>' +
    '</div>' + mallTabs('home') + '</div>';
  },
  cart(){
    const lines = Object.entries(ui.cartShop).map(([key, qty]) => {
      const [pid, spec] = key.split('|');
      const prod = allProducts().find(p => p.id === pid);
      return prod ? { key, prod, spec, qty } : null;
    }).filter(Boolean);
    const total = lines.reduce((s,l) => s + l.prod.price * l.qty, 0);
    return '<div class="mall-page">' + mallHeader('CART') +
    '<div class="scroll mall-scroll">' +
    (lines.length ? lines.map(l =>
      '<div class="mall-line">' + mallVisual(l.prod) +
      '<div class="mall-line-main"><div class="mall-name">' + esc(l.prod.name) + '</div>' +
      '<div class="mall-by">' + esc(l.spec || '') + '</div>' +
      '<div class="mall-price">' + money(l.prod.price * l.qty) + '</div></div>' +
      '<span class="qty dark"><button data-act="cart-dec" data-arg="' + esc(l.key) + '">−</button><b>' + l.qty + '</b>' +
      '<button data-act="cart-inc" data-arg="' + esc(l.key) + '">＋</button></span></div>').join('') +
      '<div class="mall-banner"><div class="mall-banner-text"><b>★ 合计 ' + money(total) + '</b>' +
      '<span>虚拟钱包余额 ' + money(state.wallet.balance) + '</span></div>' +
      '<button class="mall-banner-btn" data-act="shop-checkout">CHECKOUT</button></div>'
      : '<div class="mall-empty">CART IS EMPTY<br><span>购物车是空的，去逛逛吧</span></div>') +
    '</div>' + mallTabs('cart') + '</div>';
  }
};

PAGES.shop.manage = () => {
  const customIds = new Set(state.customProducts.map(p => p.id));
  const rows = allProducts().map(p =>
    '<div class="mall-line">' + mallVisual(p) +
    '<div class="mall-line-main"><div class="mall-name">' + esc(p.name) +
    (customIds.has(p.id) ? ' <span class="mall-custom-tag">自定义</span>' : '') + '</div>' +
    '<div class="mall-by">' + esc(p.cat) + ' · ' + money(p.price) + '</div></div>' +
    '<button class="mall-mini" data-act="product-edit" data-arg="' + p.id + '">编辑</button>' +
    '<button class="mall-mini danger" data-act="product-delete" data-arg="' + p.id + '">删除</button></div>').join('');
  const hidden = CAT.products.filter(p => state.hiddenProducts.includes(p.id));
  return '<div class="mall-page">' + mallHeader('MANAGE') +
  '<div class="scroll mall-scroll">' +
    '<button class="mall-cta" data-act="product-new">＋ ADD PRODUCT 添加商品</button>' +
    '<div class="mall-results" style="margin-top:20px">Products <span>' + allProducts().length + ' items</span></div>' +
    rows +
    (hidden.length ? '<div class="mall-results">已删除的默认商品</div>' + hidden.map(p =>
      '<div class="mall-line dim">' + mallVisual(p) +
      '<div class="mall-line-main"><div class="mall-name">' + esc(p.name) + '</div>' +
      '<div class="mall-by">' + money(p.price) + '</div></div>' +
      '<button class="mall-mini" data-act="product-restore" data-arg="' + p.id + '">恢复</button></div>').join('') : '') +
  '</div>' + mallTabs('home') + '</div>';
};
PAGES.shop.productEdit = p => {
  const prod = p.id ? allProducts().find(x => x.id === p.id) : null;
  const d = prod || { name:'', price:'', cat:'生活', desc:'', emoji:'🛍️', specs:['默认'], eta:1440 };
  const imgs = ui.productDraftImages !== undefined ? ui.productDraftImages : productImages(d);
  const img = imgs[0] || null;
  const cats = CAT.shopCategories.filter(c => c !== '全部');
  return '<div class="mall-page">' + mallHeader(prod ? 'EDIT' : 'NEW PRODUCT') +
  '<div class="scroll mall-scroll"><div class="mall-form">' +
    '<div class="mall-form-photo" data-act="product-image-pick">' +
      (img ? '<img src="' + img + '" alt="">' : '<span>' + (d.emoji || '🛍️') + '</span>') +
      '<div class="mall-form-photo-tip">点击添加商品图片（可多选）</div></div>' +
    (imgs.length ? '<div class="mall-thumbs">' + imgs.map((im, i) =>
      '<div class="mall-thumb"><img src="' + im + '" alt="">' +
      (i === 0 ? '<span class="mall-thumb-cover">封面</span>' : '') +
      '<button class="mall-thumb-x" data-act="product-image-remove" data-arg="' + i + '" aria-label="删除这张">×</button></div>'
    ).join('') + '</div>' +
    '<div class="mall-thumbs-tip">第一张是封面；详情页左右滑动按顺序看，比如蓝、黑、白三个颜色依次上传即可。</div>' : '') +
    field('pf-name','商品名称', d.name) +
    field('pf-price','价格', d.price, 'inputmode="decimal"') +
    '<div class="field"><label>分类</label><select id="pf-cat" class="input">' +
      cats.map(c => '<option' + (d.cat === c ? ' selected' : '') + '>' + c + '</option>').join('') + '</select></div>' +
    field('pf-emoji','图样（没有图片时显示）', d.emoji || '🛍️') +
    field('pf-specs','规格（用逗号分隔）', (d.specs || ['默认']).join('，')) +
    field('pf-eta','送达时间（小时）', Math.round((d.eta || 1440) / 60), 'inputmode="numeric"') +
    area('pf-desc','商品说明', d.desc || '') +
    '<button class="mall-cta" data-act="product-save" data-arg="' + (prod ? prod.id : '') + '">SAVE 保存商品</button>' +
    (prod ? '<button class="mall-cta danger" data-act="product-delete" data-arg="' + prod.id + '">DELETE 删除商品</button>' : '') +
  '</div></div>' + mallTabs('home') + '</div>';
};
/* 饭点 UI: follows the user's reference — orange dot-matrix header,
   cream grid menu, black dish detail, MY ORDER sheet, delivery status. */
function allShops(){
  const map = new Map(CAT.shops.map(x => [x.id, x]));
  for (const x of state.customShops) map.set(x.id, x);
  return [...map.values()].filter(x => !state.hiddenShops.includes(x.id));
}
function saveShopCopy(shop){
  const copy = JSON.parse(JSON.stringify(shop));
  const i = state.customShops.findIndex(x => x.id === copy.id);
  if (i >= 0) state.customShops[i] = copy; else state.customShops.push(copy);
  state.hiddenShops = state.hiddenShops.filter(x => x !== copy.id);
  save();
}
function foodVisual(item, cls){
  return item.image
    ? '<img class="' + cls + ' food-img" src="' + item.image + '" alt="">'
    : '<div class="' + cls + '">' + (item.emoji || '🍱') + '</div>';
}
function foodCartTotal(){
  const s = allShops().find(x => x.id === ui.cartFood.shopId);
  if (!s) return 0;
  return Object.entries(ui.cartFood.items).reduce((a, [key, qty]) => {
    const m = s.menu.find(x => x.id === key.split('|')[0]);
    const unit = (ui.cartFood.prices || {})[key] || (m ? m.price : 0);
    return a + unit * qty;
  }, 0);
}
function foodHeader(headline){
  return '<div class="food-hero">' +
    '<div class="food-toprow"><button class="food-round" data-act="back" aria-label="返回">‹</button>' +
    '<button class="food-loc" data-act="food-orders">⌖ 家里 · 模拟配送 ⌄</button>' +
    '<button class="food-round" data-act="food-orders" aria-label="订单">▤</button></div>' +
    '<h1 class="food-headline">' + headline + '</h1></div>';
}
function foodCartFab(){
  const n = cartCount(ui.cartFood.items);
  if (!n) return '';
  return '<button class="food-fab" data-act="food-cart"><span class="food-fab-bag">🛍</span>' +
    money(foodCartTotal()) + '<i>' + n + '</i></button>';
}
PAGES.food = {
  home(){
    const list = allShops().filter(s => ui.foodCat === '全部' || s.cat === ui.foodCat);
    const active = state.orders.filter(o => o.kind === 'food' && o.status !== 'cancelled' &&
      !C.isDelivered(C.orderStatus(o, now()))).sort((a,b) => b.createdAt - a.createdAt)[0];
    return '<div class="food-page"><div class="scroll food-scroll">' +
      foodHeader('今天想吃<br>点什么？') +
      '<div class="food-tabs">' + CAT.foodCategories.map(c =>
        '<button class="food-tab' + (ui.foodCat === c ? ' on' : '') + '" data-act="food-cat" data-arg="' + c + '">' +
        (c === '全部' ? 'FOR YOU' : c) + '</button>').join('') + '</div>' +
      (active ? '<button class="food-live" data-act="food-status" data-arg="' + active.id + '">' +
        '<span class="food-live-dot"></span><span class="grow"><b>' + esc(active.shopName) + ' · ' +
        C.orderStatus(active, now()) + '</b><small>点开看出餐 / 送餐进度</small></span><span>›</span></button>' : '') +
      '<div class="food-grid">' + list.map(s =>
        '<div class="food-cell" data-act="store-open" data-arg="' + s.id + '">' +
        '<div class="food-cell-name">' + esc(s.name) + '</div>' +
        '<div class="food-cell-sub">★ ' + s.rating + ' · 约 ' + s.eta + ' 分钟</div>' +
        '<div class="food-cell-price">配送费 ' + money(s.fee) + '</div>' +
        foodVisual(s, 'food-cell-emoji') +
        '<span class="food-plus">›</span></div>').join('') + '</div>' +
      '<p class="food-note">模拟店铺 · 虚拟钱包支付 · 不会真实配送</p>' +
      '<button class="food-manage-entry" data-act="food-manage">店铺 / 餐品管理 ›</button>' +
    '</div>' + foodCartFab() + '</div>';
  },
  store(p){
    const s = allShops().find(x => x.id === p.id);
    if (!s) return '<div class="food-page">' + foodHeader('饭点') + '<div class="scroll food-scroll"><div class="empty">店铺不存在</div></div></div>';
    return '<div class="food-page"><div class="scroll food-scroll">' +
      foodHeader(esc(s.name)) +
      '<div class="food-tabs"><span class="food-tab on">MENU</span>' +
      '<span class="food-tab plain">★ ' + s.rating + '</span>' +
      '<span class="food-tab plain">约 ' + s.eta + ' 分钟</span>' +
      '<span class="food-tab plain">配送费 ' + money(s.fee) + '</span></div>' +
      '<div class="food-grid">' + s.menu.map(m => {
        const qty = Object.entries(ui.cartFood.items)
          .filter(([k]) => k.startsWith(m.id + '|')).reduce((a,[,v]) => a+v, 0);
        return '<div class="food-cell" data-act="dish-open" data-arg="' + s.id + ':' + m.id + '">' +
          '<div class="food-cell-name">' + esc(m.name) + '</div>' +
          '<div class="food-cell-price">' + money(m.price) + '</div>' +
          foodVisual(m, 'food-cell-emoji') +
          (qty ? '<span class="food-qty-badge">' + qty + '</span>' : '') +
          '<button class="food-plus" data-act="food-add" data-arg="' + s.id + ':' + m.id + '" aria-label="加入餐车">＋</button></div>';
      }).join('') + '</div>' +
    '</div>' + foodCartFab() + '</div>';
  },
  dish(p){
    const s = allShops().find(x => x.id === p.shopId);
    const m = s && s.menu.find(x => x.id === p.dishId);
    if (!m) return '<div class="food-page">' + foodHeader('饭点') + '<div class="scroll food-scroll"><div class="empty">餐品不存在</div></div></div>';
    const opt = (ui.foodOpt || {})[m.id] || (m.opts[0] || '');
    const size = ui.dishSize || 'M';
    const qty = ui.dishQty || 1;
    const unit = m.price + (size === 'L' ? Math.round(m.price * 0.3) : 0);
    const bars = [['#ff4d00', 52, '主味'], ['#141414', 20, '浓郁'], ['#d8d2c4', 16, '清爽'], ['#c6d92e', 12, '点缀']];
    return '<div class="food-page"><div class="scroll food-scroll food-dish-scroll">' +
      '<div class="food-dish-hero"><button class="food-close" data-act="back" aria-label="返回">×</button>' +
        '<div class="food-dish-name">' + esc(m.name) + '<small>' + esc(s.name) + ' · 模拟餐品</small></div>' +
        foodVisual(m, 'food-dish-emoji') + '</div>' +
      '<div class="food-dish-sheet">' +
        '<p class="food-dish-desc">' + esc(s.name) + '现做现送，预计 ' + s.eta +
          ' 分钟送达。口味与份量都可以按你的喜好调整，送达不等于已食用。</p>' +
        '<div class="food-bars">' + bars.map(b =>
          '<span style="background:' + b[0] + ';flex:' + b[1] + '"></span>').join('') + '</div>' +
        '<div class="food-legend">' + bars.map(b =>
          '<span><i style="background:' + b[0] + '"></i>' + b[2] + '</span>').join('') + '</div>' +
        '<div class="food-size-row">' +
          '<button class="food-size' + (size === 'M' ? ' on' : '') + '" data-act="dish-size" data-arg="M">' +
            '<b>M</b><small>标准份</small></button>' +
          '<button class="food-size' + (size === 'L' ? ' on' : '') + '" data-act="dish-size" data-arg="L">' +
            '<b>L</b><small>大份 +' + money(Math.round(m.price * 0.3)) + '</small></button></div>' +
        (m.opts.length ? '<div class="food-opt-label">口味</div><div class="food-seg">' + m.opts.map(o =>
          '<button class="' + (opt === o ? 'on' : '') + '" data-act="food-opt" data-arg="' + m.id + '|' + esc(o) + '">' +
          esc(o) + '</button>').join('') + '</div>' : '') +
        '<div class="food-add-row"><span class="food-qty">' +
          '<button data-act="dish-qty-dec">−</button><b>' + qty + '</b>' +
          '<button data-act="dish-qty-inc">＋</button></span>' +
          '<button class="food-add-btn" data-act="dish-add" data-arg="' + s.id + ':' + m.id + '">' +
          '<span>🛍 加入餐车</span><b>' + money(unit * qty) + '</b></button></div>' +
      '</div>' +
    '</div></div>';
  },
  cart(){
    const s = allShops().find(x => x.id === ui.cartFood.shopId);
    const mode = ui.foodMode || 'delivery';
    const lines = Object.entries(ui.cartFood.items).map(([key, qty]) => {
      const [mid, opt] = key.split('|');
      const item = s && s.menu.find(m => m.id === mid);
      return item ? { key, item, opt, qty } : null;
    }).filter(Boolean);
    const subtotal = lines.reduce((a,l) =>
      a + (((ui.cartFood.prices || {})[l.key]) || l.item.price) * l.qty, 0);
    const fee = s && mode === 'delivery' ? s.fee : 0;
    const total = subtotal + fee;
    const count = lines.reduce((a,l) => a + l.qty, 0);
    return '<div class="food-page"><div class="scroll food-scroll food-order-scroll">' +
      '<div class="food-order-head"><button class="food-back" data-act="back" aria-label="返回">←</button>' +
      '<div class="food-order-title">MY ORDER</div>' +
      (lines.length ? '<button class="food-trash" data-act="food-cart-clear" aria-label="清空">🗑</button>' : '<span style="width:44px"></span>') + '</div>' +
      '<div class="food-mode"><button class="' + (mode === 'delivery' ? 'on' : '') + '" data-act="food-mode" data-arg="delivery">DELIVERY 外卖</button>' +
      '<button class="' + (mode === 'pickup' ? 'on' : '') + '" data-act="food-mode" data-arg="pickup">DINE-IN 自取</button></div>' +
      (lines.length && s
        ? lines.map(l => '<div class="food-line"><span class="food-line-emoji">' + l.item.emoji + '</span>' +
            '<span class="grow"><div class="food-line-name">' + esc(l.item.name) + '</div>' +
            '<div class="food-line-opt">' + esc(l.opt || '标准') + '</div>' +
            '<div class="food-line-price">' + money((((ui.cartFood.prices || {})[l.key]) || l.item.price) * l.qty) + '</div></span>' +
            '<span class="food-line-qty"><button data-act="food-line-dec" data-arg="' + esc(l.key) + '">−</button>' +
            '<b>' + l.qty + '</b><button data-act="food-line-inc" data-arg="' + esc(l.key) + '">＋</button></span></div>').join('') +
          '<div class="food-sum"><div><span>' + count + ' Items · ' + esc(s.name) + '</span><b>' + money(subtotal) + '</b></div>' +
          '<div><span>Delivery Fee</span><b>' + (fee ? money(fee) : '免配送费') + '</b></div>' +
          '<div class="food-total"><span>Total</span><b>' + money(total) + '</b></div></div>' +
          '<p class="food-note">虚拟钱包余额 ' + money(state.wallet.balance) + ' · 模拟订单，不会真实配送</p>' +
          '<button class="food-pay" data-act="food-checkout"><span>PAY NOW</span><b>' + money(total) + '</b></button>'
        : '<div class="empty"><span class="big">🍱</span>餐车是空的，先去选一家店。</div>') +
    '</div></div>';
  },
  orders(){
    const list = state.orders.filter(o => o.kind === 'food').sort((a,b) => b.createdAt - a.createdAt);
    return '<div class="food-page"><div class="scroll food-scroll food-order-scroll">' +
      '<div class="food-order-head"><button class="food-back" data-act="back" aria-label="返回">←</button>' +
      '<div class="food-order-title">MY ORDERS</div><span style="width:44px"></span></div>' +
      (list.length ? list.map(o => {
        const status = C.orderStatus(o, now());
        return '<button class="food-order-card" data-act="food-status" data-arg="' + o.id + '">' +
          '<span class="grow"><b>' + esc(o.shopName) + '</b>' +
          '<small>' + o.items.map(i => esc(i.name) + ' ×' + i.qty).join('、') + '</small>' +
          '<small>' + new Date(o.createdAt).toLocaleString('zh-CN') + ' · ' + money(o.total) + '</small></span>' +
          '<span class="food-status-tag' + (C.isDelivered(status) ? ' done' : status === '已取消' ? ' cancel' : '') + '">' +
          status + '</span></button>';
      }).join('') : '<div class="empty">还没有订单。</div>') +
    '</div></div>';
  },
  status(p){
    const o = state.orders.find(x => x.id === p.id);
    if (!o) return '<div class="food-page">' + foodHeader('订单') + '<div class="scroll food-scroll"><div class="empty">订单不存在</div></div></div>';
    const status = C.orderStatus(o, now());
    const totalMs = (o.etaMinutes || 30) * 60000;
    const frac = Math.min(1, Math.max(0, (now() - o.createdAt) / totalMs));
    const remainMin = Math.max(0, Math.ceil((o.createdAt + totalMs - now()) / 60000));
    const stages = [
      { name:'已接单', desc:'店铺已收到订单', at:0 },
      { name:'制作中', desc:'后厨正在出餐', at:0.2 },
      { name:'配送中', desc:'骑手已取餐，正在路上', at:0.55 },
      { name:'已送达', desc:'餐品已送到，请及时取餐', at:1 }];
    const idx = status === '已取消' ? -1 : stages.findIndex(x => x.name === status);
    const fmt = t => new Date(t).toLocaleTimeString('zh-CN', { hour:'2-digit', minute:'2-digit' });
    return '<div class="food-page"><div class="scroll food-scroll food-order-scroll">' +
      '<div class="food-order-head"><button class="food-back" data-act="back" aria-label="返回">←</button>' +
      '<div class="food-order-title">ORDER STATUS</div><span style="width:44px"></span></div>' +
      '<div class="food-status-hero">' +
        '<div class="food-status-big">' + (status === '已取消' ? '已取消' :
          status === '已送达' ? '已送达 🎉' : '约 ' + remainMin + ' 分钟送达') + '</div>' +
        '<div class="food-status-sub">' + esc(o.shopName) + ' · ' + status +
          (status !== '已取消' && status !== '已送达' ? ' · 预计 ' + fmt(o.createdAt + totalMs) + ' 到' : '') + '</div>' +
        '<div class="food-progress"><span style="width:' + Math.round(frac * 100) + '%"></span></div>' +
        '<div class="food-progress-icons"><span>🧾</span><span>🍳</span><span>🛵</span><span>🏠</span></div>' +
      '</div>' +
      '<div class="food-timeline">' + stages.map((st, i) => {
        const stateCls = status === '已取消' ? '' : i < idx ? 'done' : i === idx ? 'current' : '';
        const t = o.createdAt + totalMs * st.at;
        return '<div class="food-stage ' + stateCls + '"><span class="food-stage-dot">' +
          (i < idx || status === '已送达' ? '✓' : i + 1) + '</span>' +
          '<span class="grow"><b>' + st.name + (st.name === '制作中' ? ' · 出餐' : st.name === '配送中' ? ' · 送餐' : '') + '</b>' +
          '<small>' + st.desc + '</small></span>' +
          '<span class="food-stage-time">' + (status === '已取消' ? '' : fmt(t)) + '</span></div>';
      }).join('') + '</div>' +
      (idx === 2 ? '<div class="food-rider"><span class="food-rider-emoji">🛵</span>' +
        '<span class="grow"><b>模拟骑手 · 小饭</b><small>正在赶往「' + esc(o.place || '家里') + '」，请保持电话畅通（模拟）</small></span></div>' : '') +
      '<div class="food-sum">' + o.items.map(i =>
        '<div><span>' + esc(i.name) + ' ×' + i.qty + '</span><b>' + money(i.price * i.qty) + '</b></div>').join('') +
        '<div class="food-total"><span>Total</span><b>' + money(o.total) + '</b></div></div>' +
      '<p class="food-note">收件人：' + esc(o.recipient === 'self' ? (state.user.name || '我') : personName(o.recipient)) +
        ' · ' + esc(o.place || '') + ' · 下单 ' + new Date(o.createdAt).toLocaleString('zh-CN') + '</p>' +
      (!C.isDelivered(status) && status !== '已取消'
        ? '<button class="food-cancel" data-act="order-cancel" data-arg="' + o.id + '">取消订单（退款到虚拟钱包）</button>' : '') +
    '</div></div>';
  }
};

PAGES.food.manage = () => {
  const customIds = new Set(state.customShops.map(x => x.id));
  const hidden = CAT.shops.filter(x => state.hiddenShops.includes(x.id));
  return '<div class="food-page"><div class="scroll food-scroll food-order-scroll">' +
    '<div class="food-order-head"><button class="food-back" data-act="back" aria-label="返回">←</button>' +
    '<div class="food-order-title">MANAGE 店铺管理</div><span style="width:44px"></span></div>' +
    '<button class="food-pay" data-act="shop-new"><span>＋ ADD SHOP 添加店铺</span><b>›</b></button>' +
    allShops().map(x =>
      '<div class="food-line">' + foodVisual(x, 'food-line-emoji') +
      '<span class="grow"><div class="food-line-name">' + esc(x.name) +
      (customIds.has(x.id) ? ' <span class="mall-custom-tag">自定义</span>' : '') + '</div>' +
      '<div class="food-line-opt">' + esc(x.cat) + ' · ' + x.menu.length + ' 道餐品 · 约 ' + x.eta + ' 分钟</div></span>' +
      '<button class="mall-mini" data-act="shop-edit" data-arg="' + x.id + '">编辑</button>' +
      '<button class="mall-mini danger" data-act="shop-delete" data-arg="' + x.id + '">删除</button></div>').join('') +
    (hidden.length ? '<div class="food-opt-label" style="margin-top:24px">已删除的默认店铺</div>' +
      hidden.map(x => '<div class="food-line" style="opacity:.55">' + foodVisual(x, 'food-line-emoji') +
        '<span class="grow"><div class="food-line-name">' + esc(x.name) + '</div></span>' +
        '<button class="mall-mini" data-act="shop-restore" data-arg="' + x.id + '">恢复</button></div>').join('') : '') +
  '</div></div>';
};
PAGES.food.shopEdit = p => {
  const shop = p.id ? allShops().find(x => x.id === p.id) : null;
  const d = shop || { name:'', cat:'中餐', emoji:'🍱', rating:4.8, eta:30, fee:3, menu:[] };
  const img = ui.shopDraftImage !== undefined ? ui.shopDraftImage : (d.image || null);
  const cats = CAT.foodCategories.filter(c => c !== '全部');
  return '<div class="food-page"><div class="scroll food-scroll food-order-scroll">' +
    '<div class="food-order-head"><button class="food-back" data-act="back" aria-label="返回">←</button>' +
    '<div class="food-order-title">' + (shop ? 'EDIT SHOP' : 'NEW SHOP') + '</div><span style="width:44px"></span></div>' +
    '<div class="mall-form">' +
      '<div class="mall-form-photo" data-act="shop-image-pick">' +
        (img ? '<img src="' + img + '" alt="">' : '<span>' + (d.emoji || '🍱') + '</span>') +
        '<div class="mall-form-photo-tip">点击上传店铺照片</div></div>' +
      (img ? '<button class="mall-mini" data-act="shop-image-clear">移除照片，改用图样</button>' : '') +
      field('sf-name','店铺名称', d.name) +
      '<div class="field"><label>分类</label><select id="sf-cat" class="input">' +
        cats.map(c => '<option' + (d.cat === c ? ' selected' : '') + '>' + c + '</option>').join('') + '</select></div>' +
      field('sf-emoji','图样（没有照片时显示）', d.emoji || '🍱') +
      field('sf-eta','送达时间（分钟）', d.eta, 'inputmode="numeric"') +
      field('sf-fee','配送费', d.fee, 'inputmode="decimal"') +
      field('sf-rating','评分', d.rating, 'inputmode="decimal"') +
      '<button class="food-pay" data-act="shop-save" data-arg="' + (shop ? shop.id : '') + '"><span>SAVE 保存店铺</span><b>›</b></button>' +
    '</div>' +
    (shop ? '<div class="food-opt-label" style="margin:26px 0 6px">餐品 MENU（' + shop.menu.length + '）</div>' +
      '<button class="food-pay" data-act="dish-new" data-arg="' + shop.id + '"><span>＋ ADD DISH 添加餐品</span><b>›</b></button>' +
      shop.menu.map(m => '<div class="food-line">' + foodVisual(m, 'food-line-emoji') +
        '<span class="grow"><div class="food-line-name">' + esc(m.name) + '</div>' +
        '<div class="food-line-opt">' + money(m.price) + (m.opts.length ? ' · ' + m.opts.map(esc).join(' / ') : '') + '</div></span>' +
        '<button class="mall-mini" data-act="dish-edit" data-arg="' + shop.id + ':' + m.id + '">编辑</button>' +
        '<button class="mall-mini danger" data-act="dish-delete" data-arg="' + shop.id + ':' + m.id + '">删除</button></div>').join('')
      : '<p class="food-note">先保存店铺，再回来添加餐品。</p>') +
  '</div></div>';
};
PAGES.food.dishEdit = p => {
  const shop = allShops().find(x => x.id === p.shopId);
  const dish = shop && p.dishId ? shop.menu.find(m => m.id === p.dishId) : null;
  const d = dish || { name:'', price:'', emoji:'🍽️', opts:[] };
  const img = ui.dishDraftImage !== undefined ? ui.dishDraftImage : (d.image || null);
  return '<div class="food-page"><div class="scroll food-scroll food-order-scroll">' +
    '<div class="food-order-head"><button class="food-back" data-act="back" aria-label="返回">←</button>' +
    '<div class="food-order-title">' + (dish ? 'EDIT DISH' : 'NEW DISH') + '</div><span style="width:44px"></span></div>' +
    '<div class="mall-form">' +
      '<div class="mall-form-photo" data-act="dish-image-pick">' +
        (img ? '<img src="' + img + '" alt="">' : '<span>' + (d.emoji || '🍽️') + '</span>') +
        '<div class="mall-form-photo-tip">点击上传食物照片</div></div>' +
      (img ? '<button class="mall-mini" data-act="dish-image-clear">移除照片，改用图样</button>' : '') +
      field('df-name','餐品名称', d.name) +
      field('df-price','价格', d.price, 'inputmode="decimal"') +
      field('df-emoji','图样（没有照片时显示）', d.emoji || '🍽️') +
      field('df-opts','口味选项（用逗号分隔，可空）', (d.opts || []).join('，')) +
      '<button class="food-pay" data-act="dish-save" data-arg="' + p.shopId + ':' + (dish ? dish.id : '') + '">' +
        '<span>SAVE 保存餐品</span><b>›</b></button>' +
    '</div>' +
  '</div></div>';
};
function etaText(min){ return min >= 1440 ? Math.round(min/1440) + ' 天' : min >= 60 ? Math.round(min/60) + ' 小时' : min + ' 分钟'; }
function ordersListHtml(kind){
  const list = state.orders.filter(o => o.kind === kind).sort((a,b) => b.createdAt - a.createdAt);
  const steps = kind === 'food' ? ['已接单','制作中','配送中','已送达'] : ['已下单','打包中','配送中','已签收'];
  return (list.length ? list.map(o => {
    const status = C.orderStatus(o, now());
    const idx = steps.indexOf(status);
    return '<div class="group" style="padding:14px">' +
      '<div style="display:flex;justify-content:space-between"><b>' + esc(o.shopName || '购物') + '</b>' +
      '<span style="color:var(--mint);font-weight:600">' + status + '</span></div>' +
      '<div style="color:var(--muted);font-size:14px;margin-top:4px">' +
        o.items.map(i => esc(i.name) + ' ×' + i.qty).join('、') + '<br>' +
        '收件人：' + esc(o.recipient === 'self' ? (state.user.name || '我') : personName(o.recipient)) +
        ' · ' + esc(o.place || '') + '<br>金额 ' + money(o.total) + ' · 下单 ' +
        new Date(o.createdAt).toLocaleString('zh-CN') + ' · 预计 ' + etaText(o.etaMinutes) + '送达</div>' +
      (status === '已取消' ? '' : '<div class="progress">' + steps.map((s,i) =>
        '<div class="step ' + (i <= idx ? 'done' : '') + '"><div class="dot"></div>' + s + '</div>').join('') + '</div>') +
      (!C.isDelivered(status) && status !== '已取消'
        ? '<button class="btn danger" data-act="order-cancel" data-arg="' + o.id + '">取消订单（退款到虚拟钱包）</button>' : '') +
      '</div>';
  }).join('') : '<div class="empty">还没有订单。</div>');
}
function ordersPage(kind){
  return navbar(kind === 'food' ? '饭点订单' : 'MALL 订单') +
    '<div class="scroll">' + ordersListHtml(kind) + '</div>';
}
PAGES.shop.wallet = p => '<div class="mall-page">' + mallHeader('WALLET') +
  '<div class="scroll mall-scroll mall-wallet-scroll">' + walletBodyHtml() + '</div>' + mallTabs('wallet') + '</div>';
PAGES.shop.orders = p => '<div class="mall-page">' + mallHeader('ORDERS') +
  '<div class="scroll mall-scroll">' + ordersListHtml('shopping') + '</div>' + mallTabs('orders') + '</div>';
function checkoutSheet(kind){
  let items, total, eta, shopName;
  if (kind === 'shopping'){
    items = Object.entries(ui.cartShop).map(([key, qty]) => {
      const [pid, spec] = key.split('|'); const prod = allProducts().find(p => p.id === pid);
      return { name: prod.name + (spec ? '（' + spec + '）' : ''), qty, price: prod.price, eta: prod.eta };
    });
    total = items.reduce((s,i) => s + i.price * i.qty, 0);
    eta = Math.max(...items.map(i => i.eta));
    shopName = 'MALL（模拟）';
  } else {
    const s = allShops().find(x => x.id === ui.cartFood.shopId);
    items = Object.entries(ui.cartFood.items).map(([key, qty]) => {
      const [mid, opt] = key.split('|'); const m = s.menu.find(x => x.id === mid);
      return { name: m.name + (opt ? '（' + opt + '）' : ''), qty, price: (ui.cartFood.prices || {})[key] || m.price };
    });
    total = items.reduce((a,i) => a + i.price * i.qty, 0) + (ui.foodMode === 'pickup' ? 0 : s.fee);
    eta = s.eta; shopName = s.name;
  }
  sheet('<h2>确认订单 <span class="sim-tag">模拟</span></h2>' +
    '<div class="group">' + items.map(i =>
      '<div class="row"><span class="grow">' + esc(i.name) + ' ×' + i.qty + '</span><span>' + money(i.price*i.qty) + '</span></div>').join('') +
    (kind === 'food' ? '<div class="row"><span class="grow">配送费</span><span>' + money(total - items.reduce((a,i)=>a+i.price*i.qty,0)) + '</span></div>' : '') +
    '<div class="row"><span class="grow"><b>合计</b></span><b class="price">' + money(total) + '</b></div></div>' +
    '<div class="field"><label>送给谁</label><select id="co-recipient">' +
      '<option value="self">我自己</option>' +
      state.chars.map(c => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('') + '</select></div>' +
    field('co-place','送达地点（虚构即可）', kind === 'food' ? '家里' : '家里') +
    '<p style="color:var(--muted);font-size:14px;line-height:1.6">预计 ' + etaText(eta) + '送达。' +
    '将从虚拟钱包扣款（余额 ' + money(state.wallet.balance) + '）。这是虚拟体验，不会真实发货或扣款。</p>' +
    '<button class="btn" id="co-confirm">确认下单</button>' +
    '<button class="btn secondary" style="margin-top:10px" data-act="sheet-close">再想想</button>');
  $('#co-confirm').onclick = () => {
    const order = { id: C.uid('ord'), kind, shopName, items, total,
      recipient: $('#co-recipient').value, place: val('co-place') || '家里',
      etaMinutes: eta, createdAt: now(), status:'active', displayStatus:'', deliveryProcessed:false };
    const pay = C.walletDeduct(state.wallet, total, order.id, shopName);
    if (!pay.ok){ toast('虚拟钱包余额不足，购物车已保留。可在设置 → 个人资料里调整余额。'); return; }
    state.orders.push(order);
    if (kind === 'shopping') ui.cartShop = {}; else ui.cartFood = { shopId:null, items:{} };
    closeSheet(); save();
    toast('下单成功，余额 ' + money(state.wallet.balance));
    if (kind === 'food') push('status', { id: order.id }); else push('orders');
  };
}

/* ---------- import helpers (SillyTavern-compatible) ---------- */
function importJsonFile(cb){
  pickFile('application/json,.json', async file => {
    try { cb(JSON.parse(await file.text()), file.name); }
    catch(e){ toast('文件不是有效的 JSON，原数据未改动'); }
  });
}
function normalizeWorldbook(raw, fallbackName){
  // Accept ST world info: {name?, entries:{uid:{...}}} or {entries:[...]} or bare entries object.
  let entriesRaw = raw.entries || raw;
  const entries = {};
  const list = Array.isArray(entriesRaw) ? entriesRaw : Object.values(entriesRaw);
  list.forEach((e, i) => {
    if (!e || typeof e !== 'object') return;
    const uid = (e.uid != null && entries[e.uid] == null) ? e.uid : (() => { let n=i; while(entries[n]) n++; return n; })();
    entries[uid] = Object.assign({}, e, {   // unknown extension fields preserved verbatim
      uid, comment: e.comment || '', key: [].concat(e.key || []),
      keysecondary: [].concat(e.keysecondary || []), content: e.content || '',
      constant: !!e.constant, selective: !!e.selective, selectiveLogic: e.selectiveLogic ?? 0,
      disable: !!e.disable, position: e.position ?? 0, order: e.order ?? 100,
      depth: e.depth ?? 4, probability: e.probability ?? 100, useProbability: !!e.useProbability });
  });
  let name = raw.name || fallbackName || '导入的世界书';
  if (state.worldbooks.some(b => b.name === name)) name += '（副本）';
  return { id: C.uid('wb'), name, enabled: true, boundCharIds: [], entries,
    _extra: Object.fromEntries(Object.entries(raw).filter(([k]) => !['name','entries'].includes(k))) };
}
function normalizePreset(raw, fallbackName){
  let name = raw.name || fallbackName || '导入的预设';
  if (state.presets.some(p => p.name === name)) name += '（副本）';
  const copy = JSON.parse(JSON.stringify(raw));   // preserve unknown fields; never touch API addr/headers/key
  delete copy.api_url; delete copy.reverse_proxy; delete copy.custom_url;
  return Object.assign(copy, {
    id: C.uid('preset'), name,
    temperature: raw.temperature ?? 0.8, top_p: raw.top_p ?? 0.95,
    prompts: (raw.prompts || []).map(p => Object.assign({}, p)),
    prompt_order: JSON.parse(JSON.stringify(raw.prompt_order || [])),
    activeCharacterId: (raw.prompt_order && raw.prompt_order[0] && raw.prompt_order[0].character_id) ?? 100001 });
}

/* ---------- actions ---------- */
const ACTIONS = {
  'back': () => goBack(),
  'sheet-close': () => closeSheet(),
  'sheet-bg': (arg, el, e) => { if (e.target.classList.contains('sheet-backdrop')) closeSheet(); },
  'guide-dismiss': () => { state.guideDismissed = true; save(); closeSheet(); },
  /* contacts */
  'char-new': () => { if (currentView()?.app === 'contacts') push('charEdit', {}); else openApp('contacts','charEdit',{}); },
  'user-edit': () => { if (currentView()?.app === 'contacts') push('userEdit'); else openApp('contacts','userEdit'); },
  'char-open': id => { if (currentView()?.app === 'contacts') push('charOpen', { id }); else openApp('contacts','charOpen',{ id }); },
  'char-edit': id => push('charEdit', { id }),
  'user-avatar': () => pickImage(dataUrl => { state.user.avatar = dataUrl; save(); render(); }),
  'user-bg': () => pickImage(dataUrl => { state.user.bg = dataUrl; save(); render(); }),
  'char-avatar': id => pickImage(dataUrl => {
    if (id){ const c = charById(id); if (c) c.avatar = dataUrl; }
    else ui.pendingCharAvatar = dataUrl;
    save(); render();
  }),
  'user-save': () => {
    const name = val('f-name'); if (!name) return toast('姓名必填');
    state.user.name = name; state.user.callName = val('f-call'); state.user.bio = val('f-bio');
    save(); toast('名片已保存'); goBack();
  },
  'char-save': id => {
    const name = val('f-name'); if (!name) return toast('姓名必填');
    const data = { name, job: val('f-job'), personality: val('f-personality'), speech: val('f-speech'),
      relation: val('f-relation'), background: val('f-background'), places: val('f-places'),
      routine: val('f-routine'), extra: val('f-extra') };
    if (id) Object.assign(charById(id), data);
    else state.chars.push(Object.assign({ id: C.uid('char'), avatar: ui.pendingCharAvatar || '' }, data));
    ui.pendingCharAvatar = '';
    save(); toast('角色已保存'); goBack();
  },
  'char-delete': id => {
    const c = charById(id);
    confirmSheet('删除角色', '将删除「' + c.name + '」及其聊天记录、相关约定与动态评论。此操作不可恢复。', '删除', () => {
      state.chars = state.chars.filter(x => x.id !== id);
      delete state.chats[id]; delete state.unread[id]; delete state.charStates[id];
      state.events = state.events.filter(e => !(e.participants || []).includes(id));
      state.posts = state.posts.filter(p => p.authorId !== id);
      save(); navStack = [{ app:'contacts', page:'home', params:{} }]; render();
    });
  },
  'goto-chat': id => openApp('chat','thread',{ charId:id, scrollBottom:true }),
  'goto-looks': id => openApp('looks','home',{ charId:id }),
  /* settings */
  'set-profile': () => push('profile'),
  'set-wallet': () => push('wallet'),
  'set-inventory': () => push('inventory'),
  'set-worldbooks': () => push('worldbooks'),
  'set-presets': () => push('presets'),
  'set-wallpaper': () => push('wallpaper'),
  'set-icons': () => push('icons'),
  'icon-change': app => pickImage(dataUrl => {
    state.customIcons[app] = dataUrl; save(); render(); renderDesktop(); toast(APPS[app].name + ' 图标已更换');
  }, 400),
  'icon-reset-one': (app, el, e) => { e.stopPropagation();
    delete state.customIcons[app]; save(); render(); renderDesktop(); },
  'icons-reset-all': () => confirmSheet('恢复默认图标', '将清除全部自定义图标图片，回到默认套装。', '全部恢复', () => {
    state.customIcons = {}; save(); render(); renderDesktop();
  }),
  'set-api': () => push('api'),
  'set-backup': () => push('backup'),
  'wallet-init': () => {
    sheet('<h2>虚拟钱包</h2>' + field('w-balance','余额', state.wallet.balance, 'inputmode="decimal"') +
      field('w-currency','币种符号', state.wallet.currency) +
      '<button class="btn" id="w-save">保存</button>' +
      '<button class="btn secondary" style="margin-top:10px" data-act="sheet-close">取消</button>');
    $('#w-save').onclick = () => {
      const n = parseFloat(val('w-balance'));
      if (isNaN(n) || n < 0) return toast('请输入有效余额');
      state.wallet.balance = Math.round(n*100)/100;
      state.wallet.currency = val('w-currency') || '¥';
      state.wallet.initialized = true;
      closeSheet(); save(); render();
    };
  },
  'inv-filter': f => { ui.invFilter = f; render(); },
  'item-new': () => push('itemEdit', {}),
  'item-edit': id => push('itemEdit', { id }),
  'item-open': id => push('itemOpen', { id }),
  'item-image': id => pickImage(dataUrl => {
    if (id){ const it = state.inventory.find(i => i.id === id); if (it) it.image = dataUrl; }
    else ui.pendingItemImage = dataUrl;
    save(); render();
  }),
  'item-save': id => {
    const name = val('f-name'); if (!name) return toast('名称必填');
    const data = { name, source: $('#f-source').value, qty: Math.max(1, parseInt(val('f-qty')) || 1),
      note: val('f-note') };
    if (id) Object.assign(state.inventory.find(i => i.id === id), data);
    else state.inventory.unshift(Object.assign(
      { id: C.uid('item'), obtainedAt: data.source === '原有物品' ? null : now(),
        image: ui.pendingItemImage || '' }, data));
    ui.pendingItemImage = '';
    save(); goBack();
  },
  'item-delete': id => confirmSheet('移除物品', '确定要从物品栏移除这件物品吗？', '移除', () => {
    state.inventory = state.inventory.filter(i => i.id !== id); save(); goBack();
  }),
  'item-source': ref => {
    for (const [cid, msgs] of Object.entries(state.chats))
      if (msgs.some(m => m.id === ref)) return openApp('chat','thread',{ charId:cid, scrollBottom:true });
    if (state.reality.sessions.some(s => s.entries.some(e => e.id === ref)))
      return openApp('reality');
    toast('来源记录已不在当前存档中');
  },
  'wallpaper-pick': () => pickImage(dataUrl => { state.wallpaper = dataUrl; save(); render(); renderDesktop(); }, 1600),
  'wallpaper-reset': () => { state.wallpaper = ''; save(); render(); renderDesktop(); },
  'api-save': () => { saveApiForm(); toast('API 配置已保存'); },
  'api-clear-key': () => confirmSheet('清除密钥', '将清除本机保存的全部 API 密钥。', '清除', () => {
    setKey('chat',''); setKey('reality',''); toast('密钥已清除'); render();
  }),
  'api-test': async () => {
    saveApiForm();
    const el = $('#api-result'); if (el) el.textContent = '正在测试连接…';
    try {
      const cfg = apiConfig('chat');
      if (!cfg.base || !cfg.model) throw new Error('请先填写接口地址与模型');
      const url = cfg.base.replace(/\/+$/,'') + (cfg.base.includes('/chat/completions') ? '' : '/chat/completions');
      const res = await fetch(url, { method:'POST',
        headers: Object.assign({ 'Content-Type':'application/json' },
          cfg.key ? { 'Authorization':'Bearer ' + cfg.key } : {}),
        body: JSON.stringify({ model: cfg.model, messages:[{ role:'user', content:'ping' }], max_tokens: 1 }) });
      if (!res.ok) throw new Error('API 返回 ' + res.status + '：' + (await res.text()).slice(0,160));
      state.api.chat.testedOk = true; save();
      if (el) el.textContent = '连接成功 ✓ 可以开始聊天了。';
      toast('连接成功');
    } catch(e){
      state.api.chat.testedOk = false; save();
      if (el) el.textContent = '连接失败：' + e.message +
        '。若是跨域（CORS）限制，可自托管转发代理后填代理地址。';
    }
  },
  'backup-export': () => {
    const copy = JSON.parse(JSON.stringify(state));
    download('ayan-backup-' + C.dateStr(new Date()) + '.json',
      JSON.stringify({ app:'ayan', exportedAt: new Date().toISOString(), state: copy }, null, 2));
    toast('备份已导出（不含 API 密钥）');
  },
  'backup-import': () => importJsonFile(raw => {
    const incoming = raw.state || raw;
    if (!incoming || !incoming.user || !Array.isArray(incoming.chars))
      return toast('这不是有效的 ayan 备份，原数据未改动');
    confirmSheet('恢复备份', '将用备份覆盖当前全部存档（角色 ' + incoming.chars.length + ' 位）。确定继续？', '覆盖恢复', () => {
      state = Object.assign(defaultState(), incoming);
      save(); renderDesktop(); navStack = [{ app:'settings', page:'home', params:{} }]; render();
      toast('恢复完成');
    });
  }),
  /* worldbooks */
  'wb-new-menu': () => ACTIONS['wb-create'](),
  'wb-create': () => {
    const book = { id: C.uid('wb'), name:'新世界书', enabled:true, boundCharIds:[], entries:{} };
    state.worldbooks.push(book); save(); push('worldbook', { id: book.id });
  },
  'wb-import': () => importJsonFile((raw, filename) => {
    const book = normalizeWorldbook(raw, filename.replace(/\.json$/i,''));
    sheet('<h2>导入预览</h2><p style="line-height:1.6;color:var(--muted)">「' + esc(book.name) + '」共 ' +
      C.bookEntries(book).length + ' 条词条。同名时已自动另存副本，未知扩展字段原样保留。</p>' +
      '<button class="btn" id="wb-imp-ok">确认导入</button>' +
      '<button class="btn secondary" style="margin-top:10px" data-act="sheet-close">取消</button>');
    $('#wb-imp-ok').onclick = () => { state.worldbooks.push(book); closeSheet(); save(); render(); toast('世界书已导入'); };
  }),
  'wb-open': id => push('worldbook', { id }),
  'wb-rename': id => {
    const b = state.worldbooks.find(x => x.id === id);
    sheet('<h2>重命名</h2>' + field('wb-name','名称', b.name) +
      '<button class="btn" id="wb-rn-ok">保存</button>');
    $('#wb-rn-ok').onclick = () => { b.name = val('wb-name') || b.name; closeSheet(); save(); render(); };
  },
  'wb-bind': id => {
    const b = state.worldbooks.find(x => x.id === id);
    sheet('<h2>绑定角色</h2><p style="color:var(--muted)">不勾选任何角色 = 对全部角色生效。</p>' +
      '<div class="group">' + (state.chars.length ? state.chars.map(c =>
        '<label class="row"><span class="grow">' + esc(c.name) + '</span>' +
        '<input type="checkbox" class="wb-bind-c" value="' + c.id + '"' +
        ((b.boundCharIds||[]).includes(c.id) ? ' checked' : '') + ' style="width:22px;height:22px"></label>').join('')
        : '<div class="row"><span class="sub">暂无角色</span></div>') + '</div>' +
      '<button class="btn" id="wb-bind-ok">保存</button>');
    $('#wb-bind-ok').onclick = () => {
      b.boundCharIds = $$('.wb-bind-c').filter(x => x.checked).map(x => x.value);
      closeSheet(); save(); render();
    };
  },
  'wb-duplicate': id => {
    const b = JSON.parse(JSON.stringify(state.worldbooks.find(x => x.id === id)));
    b.id = C.uid('wb'); b.name += '（副本）';
    state.worldbooks.push(b); save(); render(); toast('已复制整本');
  },
  'wb-export': id => {
    const b = state.worldbooks.find(x => x.id === id);
    download(b.name + '.json', JSON.stringify(Object.assign({}, b._extra || {},
      { name: b.name, entries: b.entries }), null, 2));
  },
  'wb-delete': id => {
    const b = state.worldbooks.find(x => x.id === id);
    confirmSheet('删除世界书', '将删除「' + b.name + '」及其 ' + C.bookEntries(b).length + ' 条词条。', '删除', () => {
      state.worldbooks = state.worldbooks.filter(x => x.id !== id); save(); goBack();
    });
  },
  'wb-entry-new': bookId => push('wbEntry', { bookId }),
  'wb-entry-open': arg => { const [bookId, uid] = arg.split(':'); push('wbEntry', { bookId, uid: +uid }); },
  'wb-entry-save': arg => {
    const [bookId, uidStr] = arg.split(':');
    const b = state.worldbooks.find(x => x.id === bookId);
    const switches = $$('.switch input');
    const data = { comment: val('e-comment'),
      key: val('e-key').split(/[,，]/).map(s => s.trim()).filter(Boolean),
      keysecondary: val('e-key2').split(/[,，]/).map(s => s.trim()).filter(Boolean),
      content: val('e-content'),
      constant: switches[0]?.checked || false,
      disable: !(switches[1]?.checked ?? true),
      selective: switches[2]?.checked || false,
      useProbability: switches[3]?.checked || false,
      selectiveLogic: +$('#e-logic').value,
      position: parseInt(val('e-position')) || 0,
      order: parseInt(val('e-order')) || 100,
      depth: parseInt(val('e-depth')) || 4,
      probability: Math.min(100, Math.max(0, parseInt(val('e-prob')) || 100)) };
    if (uidStr === '' || uidStr == null){
      const uid = C.nextUid(b);
      b.entries[uid] = Object.assign({ uid }, data);
    } else {
      Object.assign(b.entries[+uidStr], data);   // extension fields preserved
    }
    save(); toast('词条已保存'); goBack();
  },
  'wb-entry-dup': arg => {
    const [bookId, uid] = arg.split(':');
    const b = state.worldbooks.find(x => x.id === bookId);
    const copy = JSON.parse(JSON.stringify(b.entries[+uid]));
    copy.uid = C.nextUid(b); copy.comment = (copy.comment || '') + '（副本）';
    b.entries[copy.uid] = copy; save(); toast('已复制词条'); goBack();
  },
  'wb-entry-delete': arg => {
    const [bookId, uid] = arg.split(':');
    confirmSheet('删除词条', '删除后其他词条的 uid 不会重排。', '删除', () => {
      const b = state.worldbooks.find(x => x.id === bookId);
      delete b.entries[+uid]; save(); goBack();
    });
  },
  /* presets */
  'preset-new-menu': () => ACTIONS['preset-create'](),
  'preset-create': () => {
    const pr = defaultPreset('新预设', '');
    state.presets.push(pr); save(); push('preset', { id: pr.id });
  },
  'preset-import': () => importJsonFile((raw, filename) => {
    if (!Array.isArray(raw.prompts)) return toast('这不是聊天补全预设（缺少 prompts），原数据未改动');
    const pr = normalizePreset(raw, filename.replace(/\.json$/i,''));
    sheet('<h2>导入预览</h2><p style="line-height:1.6;color:var(--muted)">「' + esc(pr.name) + '」共 ' +
      pr.prompts.length + ' 条提示词。导入不会改动你的 API 地址、请求头或密钥；同名已另存副本。</p>' +
      '<button class="btn" id="pr-imp-ok">确认导入</button>' +
      '<button class="btn secondary" style="margin-top:10px" data-act="sheet-close">取消</button>');
    $('#pr-imp-ok').onclick = () => { state.presets.push(pr); closeSheet(); save(); render(); toast('预设已导入'); };
  }),
  'preset-use': arg => { const [kind, id] = arg.split(':'); state.presetFor[kind] = id; save(); render(); },
  'preset-open': id => push('preset', { id }),
  'preset-save-params': id => {
    const pr = state.presets.find(x => x.id === id);
    pr.name = val('pr-name') || pr.name;
    pr.temperature = parseFloat(val('pr-temp')) ?? pr.temperature;
    pr.top_p = parseFloat(val('pr-topp')) ?? pr.top_p;
    save(); toast('参数已保存'); render();
  },
  'preset-duplicate': id => {
    const pr = JSON.parse(JSON.stringify(state.presets.find(x => x.id === id)));
    pr.id = C.uid('preset'); pr.name += '（副本）';
    state.presets.push(pr); save(); render(); toast('已复制整套');
  },
  'preset-export': id => {
    const pr = state.presets.find(x => x.id === id);
    const copy = Object.assign({}, pr); delete copy.id;
    download(pr.name + '.json', JSON.stringify(copy, null, 2));
  },
  'preset-reset': id => confirmSheet('重置预设', '将把这套预设恢复为默认文风提示词。', '重置', () => {
    const idx = state.presets.findIndex(x => x.id === id);
    const fresh = defaultPreset(state.presets[idx].name, '');
    fresh.id = id; state.presets[idx] = fresh; save(); render();
  }),
  'preset-delete': id => {
    if (state.presets.length <= 1) return toast('至少保留一套预设');
    const pr = state.presets.find(x => x.id === id);
    confirmSheet('删除预设', '将删除「' + pr.name + '」。正在使用它的模式会切换到第一套预设。', '删除', () => {
      state.presets = state.presets.filter(x => x.id !== id);
      if (state.presetFor.chat === id) state.presetFor.chat = state.presets[0].id;
      if (state.presetFor.reality === id) state.presetFor.reality = state.presets[0].id;
      save(); goBack();
    });
  },
  'prompt-new': presetId => push('prompt', { presetId }),
  'prompt-open': arg => { const [presetId, identifier] = arg.split(':'); push('prompt', { presetId, identifier }); },
  'prompt-save': arg => {
    const [presetId, identifier] = arg.split(':');
    const pr = state.presets.find(x => x.id === presetId);
    const data = { name: val('pm-name'), role: $('#pm-role').value, content: val('pm-content'),
      marker: $$('.switch input')[0]?.checked || false };
    if (identifier){
      Object.assign(pr.prompts.find(p => p.identifier === identifier), data);
    } else {
      const idNew = val('pm-id') || C.uid('prompt');
      if (pr.prompts.some(p => p.identifier === idNew)) return toast('identifier 已存在');
      pr.prompts.push(Object.assign({ identifier: idNew }, data));
      const group = (pr.prompt_order || [])[0] ||
        (pr.prompt_order = [{ character_id: 100001, order: [] }])[0];
      group.order.push({ identifier: idNew, enabled: true });   // sync into current order group
    }
    save(); toast('提示词已保存'); goBack();
  },
  'prompt-up': arg => movePrompt(arg, -1),
  'prompt-down': arg => movePrompt(arg, 1),
  'prompt-add-group': arg => {
    const [presetId, identifier] = arg.split(':');
    const pr = state.presets.find(x => x.id === presetId);
    const group = (pr.prompt_order || [])[0] || (pr.prompt_order = [{ character_id:100001, order:[] }])[0];
    if (!group.order.some(o => o.identifier === identifier))
      group.order.push({ identifier, enabled:true });
    save(); render();
  },
  'prompt-remove-group': arg => {
    const [presetId, identifier] = arg.split(':');
    const pr = state.presets.find(x => x.id === presetId);
    const group = (pr.prompt_order || [])[0];
    if (group) group.order = group.order.filter(o => o.identifier !== identifier);
    save(); toast('已移出当前组（定义仍保留）'); goBack();
  },
  'prompt-delete': arg => {
    const [presetId, identifier] = arg.split(':');
    confirmSheet('彻底删除提示词', '将删除定义，并清理所有顺序组中的引用。', '彻底删除', () => {
      const pr = state.presets.find(x => x.id === presetId);
      pr.prompts = pr.prompts.filter(p => p.identifier !== identifier);
      (pr.prompt_order || []).forEach(g => g.order = (g.order || []).filter(o => o.identifier !== identifier));
      save(); goBack();
    });
  },
  /* chat */
  'chat-open': id => { state.unread[id] = 0; save(); push('thread', { charId:id, scrollBottom:true }); },
  'chat-send': id => sendChat(id),
  'msg-retry': arg => { const [cid, mid] = arg.split(':'); sendChat(cid, mid); },
  'msg-quote': arg => {
    const [cid, mid] = arg.split(':');
    const m = (state.chats[cid] || []).find(x => x.id === mid);
    if (m){ ui.quote = m.text || '[图片]'; render(); $('#chat-input')?.focus(); }
  },
  'quote-clear': () => { ui.quote = null; render(); },
  'chat-image': id => {
    if (!requireSetup('chat')) return;
    sheet('<h2>发送图片</h2>' +
      '<button class="btn secondary" id="ci-album">从相册选择</button>' +
      '<button class="btn secondary" style="margin-top:10px" id="ci-file">从设备选择</button>' +
      '<button class="btn secondary" style="margin-top:10px" data-act="sheet-close">取消</button>');
    $('#ci-file').onclick = () => { closeSheet(); pickImage(dataUrl => {
      ui.pendingImage = dataUrl;
      const input = $('#chat-input'); if (input && !input.value) input.value = '给你看这张照片';
      toast('图片已就绪，点发送即可');
    }); };
    $('#ci-album').onclick = () => {
      closeSheet();
      ui.albumPick = { label:'发送到聊天', cb: dataUrl => {
        ui.pendingImage = dataUrl; openApp('chat','thread',{ charId:id, scrollBottom:true });
        toast('图片已就绪，点发送即可');
      }};
      openApp('album');
    };
  },
  /* reality */
  'reality-setup': () => {
    const s = currentSession();
    sheet('<h2>选择场景</h2><div class="group-title">在场角色（可多选，不选为独处）</div>' +
      '<div class="group">' + (state.chars.length ? state.chars.map(c =>
        '<label class="row"><span class="grow">' + esc(c.name) + '</span>' +
        '<input type="checkbox" class="re-char" value="' + c.id + '"' +
        (s && s.charIds.includes(c.id) ? ' checked' : '') + ' style="width:22px;height:22px"></label>').join('')
        : '<div class="row"><span class="sub">暂无角色，可先独处或去联系人添加</span></div>') + '</div>' +
      field('re-place','起始地点', s ? s.place : '', ) +
      '<button class="btn" id="re-start">进入场景</button>' +
      '<button class="btn secondary" style="margin-top:10px" data-act="sheet-close">取消</button>');
    $('#re-start').onclick = () => {
      const charIds = $$('.re-char').filter(x => x.checked).map(x => x.value);
      const place = val('re-place') || '街角';
      const session = { id: C.uid('scene'), charIds, place, startedAt: now(),
        entries: [{ id: C.uid('re'), kind:'sys',
          text: WEEK[new Date().getDay()] + ' ' + fmtTime(now()) + ' · ' + place +
            (charIds.length ? '，' + charIds.map(personName).join('、') + ' 在场' : '，你独自一人'), at: now() }] };
      state.reality.sessions.push(session);
      ui.realityId = session.id;
      charIds.forEach(cid => state.charStates[cid] = Object.assign({}, state.charStates[cid],
        { place, activity:'与你见面中', updatedAt: now() }));
      closeSheet(); save();
      if (currentView()?.app === 'reality') render(); else openApp('reality');
    };
  },
  'reality-send': () => sendReality(),
  /* calendar */
  'cal-day': ds => { ui.calSel = ds; render(); },
  'cal-prev': () => shiftMonth(-1),
  'cal-next': () => shiftMonth(1),
  'event-new': date => push('eventEdit', { date }),
  'event-open': id => push('eventOpen', { id }),
  'event-edit': id => push('eventEdit', { id }),
  'event-save': id => {
    const title = val('ev-title') || '见面';
    const date = $('#ev-date').value; if (!date) return toast('请选择日期');
    const data = { title, date, time: $('#ev-time').value || null, place: val('ev-place'),
      participants: ['user'].concat($$('.ev-part').filter(x => x.checked).map(x => x.value)) };
    if (id) Object.assign(state.events.find(e => e.id === id), data);
    else state.events.push(Object.assign({ id: C.uid('ev'), status:'confirmed', source:'', createdAt: now() }, data));
    ui.calSel = date; save(); goBack();
  },
  'event-cancel': id => { state.events.find(e => e.id === id).status = 'cancelled'; save(); render(); },
  'event-restore': id => { state.events.find(e => e.id === id).status = 'confirmed'; save(); render(); },
  'event-source': id => {
    const e = state.events.find(x => x.id === id);
    const cid = (e.participants || []).find(p => p !== 'user');
    if (cid) openApp('chat','thread',{ charId:cid, scrollBottom:true });
    else toast('这个约定没有来源对话');
  },
  'event-reality': id => {
    const e = state.events.find(x => x.id === id);
    const session = { id: C.uid('scene'),
      charIds: (e.participants || []).filter(p => p !== 'user'),
      place: e.place || '约定地点', startedAt: now(),
      entries: [{ id: C.uid('re'), kind:'sys',
        text: '约定的时间到了：' + (e.time || '') + ' · ' + (e.place || ''), at: now() }] };
    state.reality.sessions.push(session); ui.realityId = session.id; save();
    openApp('reality');
  },
  /* looks */
  'looks-char': id => { ui.looksChar = id; render(); },
  'looks-refresh': async id => {
    if (!requireSetup('chat')) return;
    toast('正在看看 ' + personName(id) + ' 在做什么…');
    try {
      const raw = await callAI('chat', id, null,
        '根据角色作息与当前时间，推断角色此刻的状态。只输出一个 ```ayan-events 代码块，含一条 ' +
        '{"type":"location","place":"地点","mood":"心情","activity":"活动"}，正文留空。不要编造与用户的新约定。');
      const { events } = C.splitMachineEvents(raw);
      applyWorldEvents(id, '', events, 'looks');
      if (!events.length) toast('暂时看不清 TA 在做什么');
      save(); render();
    } catch(e){ toast(e.message); }
  },
  /* feed */
  'post-new': () => {
    sheet('<h2>发动态</h2>' + area('post-text','想说点什么', '') +
      '<button class="btn secondary" id="post-img">添加图片</button>' +
      '<button class="btn" style="margin-top:10px" id="post-publish">发布</button>');
    let image = '';
    $('#post-img').onclick = () => pickImage(d => { image = d; toast('图片已添加'); });
    $('#post-publish').onclick = () => {
      const text = val('post-text');
      if (!text && !image) return toast('写点什么或加张图吧');
      state.posts.unshift({ id: C.uid('post'), authorId:'user', text, image, at: now(), likes:[], comments:[] });
      closeSheet(); save(); render();
      maybeCharReact();
    };
  },
  'post-char': async () => {
    if (!requireSetup('chat')) return;
    const c = state.chars[Math.floor(Math.random() * state.chars.length)];
    toast('看看 ' + c.name + ' 有没有发动态…');
    try {
      const raw = await callAI('chat', c.id, null,
        '以角色身份发一条社交动态：贴合性格与作息，只写正文，一两句。私聊内容保密，不要提及与用户的私聊细节。');
      const { visible } = C.splitMachineEvents(raw);
      if (visible){
        state.posts.unshift({ id: C.uid('post'), authorId: c.id, text: visible, image:'', at: now(), likes:[], comments:[] });
        save(); render();
      }
    } catch(e){ toast(e.message); }
  },
  'post-profile': id => push('profile', { id }),
  'post-like': id => {
    const post = state.posts.find(p => p.id === id);
    post.likes = post.likes || [];
    const i = post.likes.indexOf('user');
    if (i >= 0) post.likes.splice(i, 1); else post.likes.push('user');
    save(); render();
  },
  'post-comment': id => commentSheet(id, null),
  'post-reply': arg => { const [id, authorId] = arg.split(':'); commentSheet(id, authorId); },
  'post-delete': id => confirmSheet('删除动态', '确定删除这条动态吗？', '删除', () => {
    state.posts = state.posts.filter(p => p.id !== id); save(); render();
  }),
  /* album */
  'album-add': () => {
    const inp = $('#global-file');
    inp.accept = 'image/*'; inp.multiple = true; inp.value = '';
    inp.onchange = async () => {
      for (const file of inp.files){
        const dataUrl = await fileToDataUrl(file, 1400);
        state.photos.unshift({ id: C.uid('photo'), dataUrl, at: now(), name: file.name });
      }
      save(); render(); toast('已添加 ' + inp.files.length + ' 张照片');
    };
    inp.click();
  },
  'album-open': id => {
    const photo = state.photos.find(p => p.id === id); if (!photo) return;
    if (ui.albumPick){
      const cb = ui.albumPick.cb; ui.albumPick = null; cb(photo.dataUrl); return;
    }
    const refs = photoReferences(photo);
    sheet('<img src="' + photo.dataUrl + '" style="width:100%;border-radius:14px" alt="">' +
      '<p style="color:var(--muted);font-size:14px">' + new Date(photo.at).toLocaleString('zh-CN') +
      (refs.length ? '<br>正在被引用：' + esc(refs.join('、')) + '。删除后这些位置的图片会失效。' : '') + '</p>' +
      '<div style="display:flex;gap:10px">' +
      '<button class="btn secondary" id="ph-avatar">设为我的头像</button>' +
      '<button class="btn secondary" id="ph-wall">设为壁纸</button></div>' +
      '<button class="btn danger" style="margin-top:10px" id="ph-del">删除照片</button>' +
      '<button class="btn secondary" style="margin-top:10px" data-act="sheet-close">关闭</button>');
    $('#ph-avatar').onclick = () => { state.user.avatar = photo.dataUrl; closeSheet(); save(); toast('已设为头像'); };
    $('#ph-wall').onclick = () => { state.wallpaper = photo.dataUrl; closeSheet(); save(); renderDesktop(); toast('已设为壁纸'); };
    $('#ph-del').onclick = () => confirmSheet('删除照片',
      refs.length ? '这张照片正在被引用（' + refs.join('、') + '），删除后对应位置会失效。' : '确定删除这张照片吗？',
      '删除', () => { state.photos = state.photos.filter(p => p.id !== id); save(); render(); });
  },
  'album-pick-cancel': () => { ui.albumPick = null; render(); },
  /* shop / food */
  'shop-cat': c => { ui.shopCat = c; render(); },
  'mall-filter': f => { ui.shopFilter = f || null; render(); },
  'mall-fav': (id, el, e) => { e.stopPropagation();
    const i = state.shopFavs.indexOf(id);
    if (i >= 0) state.shopFavs.splice(i, 1); else state.shopFavs.push(id);
    save(); render(); },
  'mall-manage': () => push('manage'),
  'product-new': () => { ui.productDraftImages = undefined; push('productEdit', {}); },
  'product-edit': id => { ui.productDraftImages = undefined; push('productEdit', { id }); },
  'product-image-pick': () => {
    const restore = preserveForm();
    const input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*'; input.multiple = true;
    input.onchange = async () => {
      const files = [...input.files].slice(0, 9);
      if (!files.length) return;
      const v = currentView();
      const prod = v && v.params && v.params.id ? allProducts().find(p => p.id === v.params.id) : null;
      const cur = ui.productDraftImages !== undefined ? ui.productDraftImages
        : (prod ? productImages(prod) : []);
      try {
        const added = [];
        for (const f of files) added.push(await fileToDataUrl(f, 900));
        ui.productDraftImages = [...cur, ...added].slice(0, 9);
        render(); restore();
      } catch(e){ toast('图片读取失败'); }
    };
    input.click();
  },
  'product-image-remove': i => {
    const v = currentView();
    const prod = v && v.params && v.params.id ? allProducts().find(p => p.id === v.params.id) : null;
    const cur = ui.productDraftImages !== undefined ? [...ui.productDraftImages]
      : (prod ? [...productImages(prod)] : []);
    cur.splice(Number(i), 1);
    ui.productDraftImages = cur; render();
  },
  'product-save': id => {
    const name = val('pf-name'), price = parseFloat(val('pf-price'));
    if (!name) return toast('请填写商品名称');
    if (!(price >= 0)) return toast('请填写有效价格');
    const existing = id ? allProducts().find(p => p.id === id) : null;
    const prod = {
      id: id || C.uid('prod'), name, price: Math.round(price * 100) / 100,
      cat: $('#pf-cat').value, emoji: val('pf-emoji') || '🛍️',
      specs: val('pf-specs').split(/[,，]/).map(x => x.trim()).filter(Boolean).slice(0, 8),
      eta: Math.max(5, (parseFloat(val('pf-eta')) || 24) * 60),
      desc: val('pf-desc'),
      images: ui.productDraftImages !== undefined ? ui.productDraftImages
        : (existing ? productImages(existing) : []),
      image: null
    };
    if (!prod.specs.length) prod.specs = ['默认'];
    const i = state.customProducts.findIndex(p => p.id === prod.id);
    if (i >= 0) state.customProducts[i] = prod; else state.customProducts.push(prod);
    state.hiddenProducts = state.hiddenProducts.filter(x => x !== prod.id);
    prod.image = prod.images[0] || null;
    ui.productDraftImages = undefined;
    save(); toast('商品已保存'); goBack();
  },
  'product-delete': id => {
    const prod = allProducts().find(p => p.id === id);
    if (!prod) return;
    confirmSheet('删除商品', '确定删除「' + prod.name + '」吗？已下单的订单不受影响。', '删除', () => {
      const isCustomOnly = state.customProducts.some(p => p.id === id) &&
        !CAT.products.some(p => p.id === id);
      state.customProducts = state.customProducts.filter(p => p.id !== id);
      if (!isCustomOnly && !state.hiddenProducts.includes(id)) state.hiddenProducts.push(id);
      state.shopFavs = state.shopFavs.filter(x => x !== id);
      for (const k of Object.keys(ui.cartShop)) if (k.startsWith(id + '|')) delete ui.cartShop[k];
      save(); toast('已删除');
      const v = currentView();
      if (v && v.page === 'productEdit') goBack(); else render();
    });
  },
  'product-restore': id => {
    state.hiddenProducts = state.hiddenProducts.filter(x => x !== id);
    save(); render(); toast('已恢复');
  },
  'mall-home': () => { navStack = [{ app:'shop', page:'home', params:{} }]; render(); },
  'mall-wallet': () => { const v = currentView();
    if (v && v.app === 'shop'){ if (v.page !== 'wallet') push('wallet'); }
    else openApp('shop','wallet'); },
  'food-cat': c => { ui.foodCat = c; render(); },
  'product-open': id => { ui.spec = null; ui.qty = 1; ui.productImgIdx = 0; push('product', { id }); },
  'product-img-dot': i => { ui.productImgIdx = Number(i); render(); },
  'product-img-prev': () => { ui.productImgIdx = Math.max(0, (ui.productImgIdx || 0) - 1); render(); },
  'product-img-next': () => { ui.productImgIdx = (ui.productImgIdx || 0) + 1; render(); },
  'product-spec': s => { ui.spec = s;
    const v = currentView();
    const prod = v && v.params ? allProducts().find(p => p.id === v.params.id) : null;
    if (prod){ const i = (prod.specs || []).indexOf(s);
      if (i >= 0 && productImages(prod).length > i) ui.productImgIdx = i; }
    render(); },
  'qty-inc': () => { ui.qty = (ui.qty || 1) + 1; render(); },
  'qty-dec': () => { ui.qty = Math.max(1, (ui.qty || 1) - 1); render(); },
  'shop-add': id => {
    const prod = allProducts().find(p => p.id === id);
    const key = id + '|' + (ui.spec || prod.specs[0]);
    ui.cartShop[key] = (ui.cartShop[key] || 0) + (ui.qty || 1);
    toast('已加入购物车');
  },
  'shop-buy-now': id => { ACTIONS['shop-add'](id); push('cart'); },
  'shop-cart': () => push('cart'),
  'cart-inc': key => { ui.cartShop[key]++; render(); },
  'cart-dec': key => { ui.cartShop[key]--; if (ui.cartShop[key] <= 0) delete ui.cartShop[key]; render(); },
  'shop-checkout': () => checkoutSheet('shopping'),
  'store-open': id => push('store', { id }),
  'food-opt': arg => { const [mid, opt] = arg.split('|'); (ui.foodOpt = ui.foodOpt || {})[mid] = opt; render(); },
  'food-add': arg => {
    const [sid, mid] = arg.split(':');
    if (ui.cartFood.shopId && ui.cartFood.shopId !== sid && cartCount(ui.cartFood.items)){
      return confirmSheet('换一家店？', '餐车里已有其他店铺的餐品，继续将清空餐车。', '清空并添加', () => {
        ui.cartFood = { shopId: sid, items:{} }; ACTIONS['food-add'](arg);
      });
    }
    ui.cartFood.shopId = sid;
    const key = mid + '|' + ((ui.foodOpt || {})[mid] || '');
    ui.cartFood.items[key] = (ui.cartFood.items[key] || 0) + 1;
    render();
  },
  'food-dec': mid => {
    const key = Object.keys(ui.cartFood.items).find(k => k.startsWith(mid + '|'));
    if (key){ ui.cartFood.items[key]--; if (ui.cartFood.items[key] <= 0) delete ui.cartFood.items[key]; }
    render();
  },

  'food-manage': () => push('manage'),
  'shop-new': () => { ui.shopDraftImage = undefined; push('shopEdit', {}); },
  'shop-edit': id => { ui.shopDraftImage = undefined; push('shopEdit', { id }); },
  'shop-image-pick': () => {
    const restore = preserveForm();
    pickFile('image/*', async file => {
      try { ui.shopDraftImage = await fileToDataUrl(file, 900); render(); restore(); }
      catch(e){ toast('图片读取失败'); }
    });
  },
  'shop-image-clear': () => { ui.shopDraftImage = null; render(); },
  'shop-save': id => {
    const name = val('sf-name');
    if (!name) return toast('请填写店铺名称');
    const existing = id ? allShops().find(x => x.id === id) : null;
    const shop = {
      id: id || C.uid('shop'), name, cat: $('#sf-cat').value,
      emoji: val('sf-emoji') || '🍱',
      eta: Math.max(5, parseFloat(val('sf-eta')) || 30),
      fee: Math.max(0, parseFloat(val('sf-fee')) || 0),
      rating: Math.min(5, Math.max(0, parseFloat(val('sf-rating')) || 4.8)),
      image: ui.shopDraftImage !== undefined ? ui.shopDraftImage : (existing ? existing.image || null : null),
      menu: existing ? JSON.parse(JSON.stringify(existing.menu)) : []
    };
    ui.shopDraftImage = undefined;
    saveShopCopy(shop); toast('店铺已保存');
    if (!existing) { navStack[navStack.length - 1] = { app:'food', page:'shopEdit', params:{ id: shop.id } }; render(); }
    else goBack();
  },
  'shop-delete': id => {
    const shop = allShops().find(x => x.id === id);
    if (!shop) return;
    confirmSheet('删除店铺', '确定删除「' + shop.name + '」和它的全部餐品吗？已下单的订单不受影响。', '删除', () => {
      const customOnly = state.customShops.some(x => x.id === id) && !CAT.shops.some(x => x.id === id);
      state.customShops = state.customShops.filter(x => x.id !== id);
      if (!customOnly && !state.hiddenShops.includes(id)) state.hiddenShops.push(id);
      if (ui.cartFood.shopId === id) ui.cartFood = { shopId:null, items:{} };
      save(); toast('已删除'); render();
    });
  },
  'shop-restore': id => {
    state.hiddenShops = state.hiddenShops.filter(x => x !== id);
    save(); render(); toast('已恢复');
  },
  'dish-new': shopId => { ui.dishDraftImage = undefined; push('dishEdit', { shopId }); },
  'dish-edit': arg => { const [shopId, dishId] = arg.split(':');
    ui.dishDraftImage = undefined; push('dishEdit', { shopId, dishId }); },
  'dish-image-pick': () => {
    const restore = preserveForm();
    pickFile('image/*', async file => {
      try { ui.dishDraftImage = await fileToDataUrl(file, 900); render(); restore(); }
      catch(e){ toast('图片读取失败'); }
    });
  },
  'dish-image-clear': () => { ui.dishDraftImage = null; render(); },
  'dish-save': arg => {
    const [shopId, dishId] = arg.split(':');
    const shop = allShops().find(x => x.id === shopId);
    if (!shop) return;
    const name = val('df-name'), price = parseFloat(val('df-price'));
    if (!name) return toast('请填写餐品名称');
    if (!(price >= 0)) return toast('请填写有效价格');
    const copy = JSON.parse(JSON.stringify(shop));
    const existing = dishId ? copy.menu.find(m => m.id === dishId) : null;
    const dish = {
      id: dishId || C.uid('dish'), name, price: Math.round(price * 100) / 100,
      emoji: val('df-emoji') || '🍽️',
      opts: val('df-opts').split(/[,，]/).map(x => x.trim()).filter(Boolean).slice(0, 6),
      image: ui.dishDraftImage !== undefined ? ui.dishDraftImage : (existing ? existing.image || null : null)
    };
    if (existing) Object.assign(existing, dish); else copy.menu.push(dish);
    ui.dishDraftImage = undefined;
    saveShopCopy(copy); toast('餐品已保存'); goBack();
  },
  'dish-delete': arg => {
    const [shopId, dishId] = arg.split(':');
    const shop = allShops().find(x => x.id === shopId);
    const dish = shop && shop.menu.find(m => m.id === dishId);
    if (!dish) return;
    confirmSheet('删除餐品', '确定删除「' + dish.name + '」吗？', '删除', () => {
      const copy = JSON.parse(JSON.stringify(shop));
      copy.menu = copy.menu.filter(m => m.id !== dishId);
      for (const k of Object.keys(ui.cartFood.items))
        if (k.startsWith(dishId + '|')) delete ui.cartFood.items[k];
      saveShopCopy(copy); toast('已删除'); render();
    });
  },
  'food-cart': () => push('cart'),
  'food-orders': () => push('orders'),
  'food-status': id => push('status', { id }),
  'food-mode': m => { ui.foodMode = m; render(); },
  'food-cart-clear': () => { ui.cartFood = { shopId:null, items:{} }; render(); },
  'food-line-inc': key => { ui.cartFood.items[key]++; render(); },
  'food-line-dec': key => { ui.cartFood.items[key]--;
    if (ui.cartFood.items[key] <= 0) delete ui.cartFood.items[key]; render(); },
  'dish-open': arg => { const [sid, mid] = arg.split(':');
    ui.dishQty = 1; ui.dishSize = 'M'; push('dish', { shopId: sid, dishId: mid }); },
  'dish-size': sz => { ui.dishSize = sz; render(); },
  'dish-qty-inc': () => { ui.dishQty = Math.min(99, (ui.dishQty || 1) + 1); render(); },
  'dish-qty-dec': () => { ui.dishQty = Math.max(1, (ui.dishQty || 1) - 1); render(); },
  'dish-add': arg => {
    const [sid, mid] = arg.split(':');
    const shop = allShops().find(x => x.id === sid);
    const m = shop && shop.menu.find(x => x.id === mid);
    if (!m) return;
    if (ui.cartFood.shopId && ui.cartFood.shopId !== sid && cartCount(ui.cartFood.items)){
      return confirmSheet('换一家店？', '餐车里已有其他店铺的餐品，继续将清空餐车。', '清空并添加', () => {
        ui.cartFood = { shopId: sid, items:{} }; ACTIONS['dish-add'](arg);
      });
    }
    ui.cartFood.shopId = sid;
    const opt = [ui.dishSize === 'L' ? '大份' : '标准份', (ui.foodOpt || {})[mid] || m.opts[0] || '']
      .filter(Boolean).join(' · ');
    const key = mid + '|' + opt;
    ui.cartFood.items[key] = (ui.cartFood.items[key] || 0) + (ui.dishQty || 1);
    (ui.cartFood.prices = ui.cartFood.prices || {})[key] =
      m.price + (ui.dishSize === 'L' ? Math.round(m.price * 0.3) : 0);
    toast('已加入餐车'); goBack();
  },
  'food-checkout': () => checkoutSheet('food'),
  'orders-open': kind => push('orders'),
  'order-cancel': id => {
    const o = state.orders.find(x => x.id === id);
    confirmSheet('取消订单', '已付款金额 ' + money(o.total) + ' 将退回虚拟钱包。', '取消订单', () => {
      o.status = 'cancelled';
      C.walletRefund(state.wallet, o.total, o.id, '取消订单退款');
      save(); render(); toast('已取消，余额 ' + money(state.wallet.balance));
    });
  },
};
function movePrompt(arg, dir){
  const [presetId, idxStr] = arg.split(':');
  const pr = state.presets.find(x => x.id === presetId);
  const group = (pr.prompt_order || [])[0]; if (!group) return;
  const i = +idxStr, j = i + dir;
  if (j < 0 || j >= group.order.length) return;
  [group.order[i], group.order[j]] = [group.order[j], group.order[i]];
  save(); render();
}
function shiftMonth(dir){
  const base = ui.calMonth ? new Date(ui.calMonth) : new Date();
  base.setMonth(base.getMonth() + dir);
  ui.calMonth = base.toISOString(); render();
}
function preserveForm(){
  const values = {};
  $$('#app-root input[id], #app-root textarea[id], #app-root select[id]').forEach(el => values[el.id] = el.value);
  return () => Object.entries(values).forEach(([id, v]) => { const el = document.getElementById(id); if (el) el.value = v; });
}
function pickImage(cb, maxSide){
  const restore = preserveForm();
  const wrapped = dataUrl => { cb(dataUrl); restore(); };
  pickFile('image/*', async file => {
    try {
      const dataUrl = await fileToDataUrl(file, maxSide || 900);
      state.photos.unshift({ id: C.uid('photo'), dataUrl, at: now(), name: file.name });
      wrapped(dataUrl);
    } catch(e){ toast('图片读取失败'); }
  });
}
function saveApiForm(){
  const a = state.api;
  if ($('#api-base')) a.chat.base = val('api-base');
  if ($('#api-model')) a.chat.model = val('api-model');
  const key = $('#api-key') ? $('#api-key').value.trim() : '';
  if (key) setKey('chat', key, a.chat.rememberKey);
  if (!a.reality.useChat){
    if ($('#api-rbase')) a.reality.base = val('api-rbase');
    if ($('#api-rmodel')) a.reality.model = val('api-rmodel');
    const rk = $('#api-rkey') ? $('#api-rkey').value.trim() : '';
    if (rk) setKey('reality', rk, a.reality.rememberKey);
  }
  save();
}
function commentSheet(postId, replyTo){
  sheet('<h2>' + (replyTo ? '回复 ' + esc(personName(replyTo) || '') : '评论') + '</h2>' +
    area('cm-text','评论', '') +
    '<button class="btn" id="cm-send">发送</button>' +
    '<button class="btn secondary" style="margin-top:10px" data-act="sheet-close">取消</button>');
  $('#cm-send').onclick = async () => {
    const text = val('cm-text'); if (!text) return;
    const post = state.posts.find(p => p.id === postId);
    post.comments = post.comments || [];
    post.comments.push({ id: C.uid('cm'), authorId:'user', text, at: now(), replyTo });
    closeSheet(); save(); render();
    // character author may reply (best-effort, only if API ready)
    if (post.authorId !== 'user' && !missingSetup('chat')){
      try {
        const raw = await callAI('chat', post.authorId, null,
          '你在动态下收到评论：「' + text + '」。以角色身份简短回复一句，只输出回复正文。私聊内容保密。');
        const { visible } = C.splitMachineEvents(raw);
        if (visible){
          post.comments.push({ id: C.uid('cm'), authorId: post.authorId, text: visible, at: now(), replyTo:'user' });
          save(); if (currentView()?.app === 'feed') render();
        }
      } catch(e){ /* silent: comment already saved */ }
    }
  };
}
async function maybeCharReact(){
  if (!state.chars.length || missingSetup('chat')) return;
  const post = state.posts[0];
  const c = state.chars[Math.floor(Math.random() * state.chars.length)];
  try {
    const raw = await callAI('chat', c.id, null,
      '用户刚发了动态：「' + (post.text || '[图片]') + '」。以角色身份简短评论一句，只输出评论正文。');
    const { visible } = C.splitMachineEvents(raw);
    if (visible){
      post.comments.push({ id: C.uid('cm'), authorId: c.id, text: visible, at: now() });
      if (!post.likes.includes(c.id)) post.likes.push(c.id);
      save(); if (currentView()?.app === 'feed') render();
    }
  } catch(e){ /* best-effort */ }
}

/* global event delegation */
let carouselStartX = null;
document.addEventListener('pointerdown', e => {
  if (e.target.closest('.mall-stack')) carouselStartX = e.clientX;
});
document.addEventListener('pointerup', e => {
  if (carouselStartX === null) return;
  const dx = e.clientX - carouselStartX; carouselStartX = null;
  const stack = e.target.closest('.mall-stack');
  if (!stack || Math.abs(dx) < 42) return;
  const total = Number(stack.dataset.carousel || 1);
  const idx = ui.productImgIdx || 0;
  ui.productImgIdx = dx < 0 ? Math.min(total - 1, idx + 1) : Math.max(0, idx - 1);
  render();
});
setInterval(() => {
  const v = currentView();
  if (v && v.app === 'food' && (v.page === 'status' || v.page === 'orders' || v.page === 'home') &&
      !($('#sheet-root') && $('#sheet-root').innerHTML)) render(true);
}, 20000);
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = ACTIONS[el.dataset.act];
  if (fn) fn(el.dataset.arg, el, e);
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-change]'); if (!el) return;
  const act = el.dataset.change, arg = el.dataset.arg;
  if (act === 'wb-toggle'){
    const b = state.worldbooks.find(x => x.id === arg);
    if (b) b.enabled = el.checked;
  } else if (act === 'prompt-toggle'){
    const [presetId, identifier] = arg.split(':');
    const pr = state.presets.find(x => x.id === presetId);
    const rec = C.presetOrderGroup(pr).find(o => o.identifier === identifier);
    if (rec) rec.enabled = el.checked;
  } else if (act === 'api-remember'){
    state.api.chat.rememberKey = el.checked;
    const key = getKey('chat'); if (key) setKey('chat', key, el.checked);
  } else if (act === 'api-reality-share'){
    state.api.reality.useChat = el.checked; save(); render(); return;
  }
  save();
});
document.addEventListener('input', e => {
  const el = e.target.closest('[data-input]'); if (!el) return;
  const map = { 'contact-search':'contactQ', 'wb-search':'wbQ', 'shop-search':'shopQ' };
  ui[map[el.dataset.input]] = el.value;
  const pos = el.selectionStart;
  render();
  const again = $('[data-input="' + el.dataset.input + '"]');
  if (again){ again.focus(); again.setSelectionRange(pos, pos); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'chat-input'){
    e.preventDefault();
    const v = currentView(); if (v) sendChat(v.params.charId);
  }
  if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'reality-input'){
    e.preventDefault(); sendReality();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden){ state.lastSeenAt = now(); save(); }
  else {
    C.advanceOrders(state, now());   // catch up elapsed time exactly once per order
    save(); renderDesktop();
    if (!$('#app-window').hidden) render();
  }
});


/* Looks map: drag to pan, wheel / pinch to zoom (fictional map, no GPS) */
(function mapGestures(){
  let drag = null; const pointers = new Map(); let pinchDist = 0;
  const apply = () => { const cv = $('#map-canvas'); if (!cv) return;
    const m = ui.map = ui.map || { x:0, y:0, scale:1 };
    cv.style.transform = 'translate(' + m.x + 'px,' + m.y + 'px) scale(' + m.scale + ')'; };
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest('#looks-map') || e.target.closest('.looks-card')) return;
    pointers.set(e.pointerId, { x:e.clientX, y:e.clientY });
    drag = { x:e.clientX, y:e.clientY };
    if (pointers.size === 2){
      const [a,b] = [...pointers.values()];
      pinchDist = Math.hypot(a.x-b.x, a.y-b.y);
    }
  });
  document.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x:e.clientX, y:e.clientY });
    const m = ui.map = ui.map || { x:0, y:0, scale:1 };
    if (pointers.size === 2){
      const [a,b] = [...pointers.values()];
      const d = Math.hypot(a.x-b.x, a.y-b.y);
      if (pinchDist) m.scale = Math.min(3, Math.max(0.7, m.scale * d / pinchDist));
      pinchDist = d; apply(); return;
    }
    if (drag){ m.x += e.clientX - drag.x; m.y += e.clientY - drag.y;
      drag = { x:e.clientX, y:e.clientY }; apply(); }
  });
  const end = e => { pointers.delete(e.pointerId); if (!pointers.size) drag = null; };
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
  document.addEventListener('wheel', e => {
    if (!e.target.closest('#looks-map')) return;
    const m = ui.map = ui.map || { x:0, y:0, scale:1 };
    m.scale = Math.min(3, Math.max(0.7, m.scale * (e.deltaY < 0 ? 1.08 : 0.93)));
    apply();
  }, { passive:true });
})();

/* ---------- init ---------- */
(async function init(){
  await loadState();
  C.advanceOrders(state, now());
  renderDesktop();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')){
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  setTimeout(maybeGuide, 500);
})();
