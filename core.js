/* ayan core logic — shared by browser app and Node tests. No DOM here. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AyanCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const uid = (p) => (p || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  const CN_NUM = { '零':0,'一':1,'二':2,'两':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10,'十一':11,'十二':12 };
  function cnNum(s){ if(s==null) return null; if(/^\d+$/.test(s)) return +s; if(s in CN_NUM) return CN_NUM[s];
    if(s.startsWith('十')) return 10 + (CN_NUM[s[1]]||0); if(s.includes('十')){const[a,b]=s.split('十');return (CN_NUM[a]||1)*10+(CN_NUM[b]||0);} return null; }
  const pad=n=>String(n).padStart(2,'0');
  const dateStr=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());

  function parseChineseDateTime(text, base){
    if(!text) return null;
    const b = base ? new Date(base) : new Date();
    let d = null;
    const wd = text.match(/(?:周|星期|礼拜)([一二三四五六日天])/);
    if(/后天/.test(text)){ d=new Date(b); d.setDate(d.getDate()+2); }
    else if(/明天|明日/.test(text)){ d=new Date(b); d.setDate(d.getDate()+1); }
    else if(/今天|今晚|今早|今下午/.test(text)){ d=new Date(b); }
    else if(wd){
      const target = '日一二三四五六'.indexOf(wd[1]==='天'?'日':wd[1]);
      let delta = (target - b.getDay() + 7) % 7;
      // “下周X” pushes a week; same weekday mentioned for a future plan also means next week
      // only when the text says 下周/下星期.
      if(/下(?:周|星期|礼拜)/.test(text)) delta += 7;
      d = new Date(b); d.setDate(d.getDate()+delta);
    } else {
      const md = text.match(/(\d{1,2})月(\d{1,2})[日号]/);
      if(md){ d=new Date(b.getFullYear(), +md[1]-1, +md[2]); if(d < new Date(b.getFullYear(),b.getMonth(),b.getDate())) d.setFullYear(d.getFullYear()+1); }
    }
    if(!d) return null;
    let time = null;
    const hm = text.match(/(\d{1,2})[:：](\d{2})/);
    if(hm) time = pad(+hm[1])+':'+hm[2];
    else {
      const t = text.match(/(凌晨|早上|上午|中午|下午|傍晚|晚上|夜里)?\s*([一二两三四五六七八九十\d]{1,3})点(半|([一二三四五]\d?|\d{1,2})分?)?/);
      if(t){
        let h = cnNum(t[2]); let min = 0;
        if(t[3]==='半') min=30; else if(t[4]) min = cnNum(t[4])||0;
        const period=t[1]||'';
        if((period==='下午'||period==='傍晚'||period==='晚上'||period==='夜里') && h<12) h+=12;
        if(period==='中午' && h<11) h+=12;
        if(h!=null && h<=23) time = pad(h)+':'+pad(min);
      }
    }
    return { date: dateStr(d), time, weekday: d.getDay() };
  }

  function extractPlace(text){
    // “…，弘大站三号口见” / “在弘大站三号口见” / “地点：X”
    let m = text.match(/地点[:：]\s*([^，。；\n]+)/);
    if(m) return m[1].trim();
    m = text.match(/(?:在|去|到)([^，。；\n]{2,24}?)(?:见面|见|集合|碰头)/);
    if(m) return m[1].trim();
    m = text.match(/[，,、]\s*([^，。；\n]{2,24}?)见(?:面|吧|哦|啦|[。！!]|$)/);
    if(m && !/明天|周|星期|点/.test(m[1])) return m[1].trim();
    return '';
  }

  const AGREE = /(好呀|好啊|好的|可以|没问题|就这么定|定了|行啊|嗯嗯|当然|不见不散)/;
  function extractAgreement(text, base){
    if(!text) return null;
    const dt = parseChineseDateTime(text, base);
    if(!dt) return null;
    const isQuestionOnly = /[吗？?]/.test(text) && !AGREE.test(text);
    if(isQuestionOnly) return null;
    if(!AGREE.test(text) && !/(见面|集合|碰头|一起吃|约)/.test(text)) return null;
    return { date: dt.date, time: dt.time, place: extractPlace(text), title: /吃/.test(text)?'一起吃饭':'见面' };
  }

  function upsertEvent(events, cand){
    // Same participants + same date = same appointment (reschedule updates in place).
    const key = (cand.participants||[]).slice().sort().join('|');
    const existing = events.find(e => e.status!=='cancelled' &&
      (e.participants||[]).slice().sort().join('|')===key && e.date===cand.date);
    if(existing){
      if(cand.time) existing.time = cand.time;
      if(cand.place) existing.place = cand.place;
      if(cand.title) existing.title = cand.title;
      existing.updatedAt = Date.now();
      return { event: existing, created: false };
    }
    const ev = Object.assign({ id: uid('ev'), status:'confirmed', createdAt: Date.now() }, cand);
    events.push(ev);
    return { event: ev, created: true };
  }

  function walletDeduct(wallet, amount, orderId, note){
    const txId = 'pay:'+orderId;
    if(wallet.tx.some(t=>t.id===txId)) return { ok:true, duplicate:true, balance:wallet.balance };
    if(wallet.balance < amount) return { ok:false, reason:'insufficient', balance:wallet.balance };
    wallet.balance = Math.round((wallet.balance-amount)*100)/100;
    wallet.tx.unshift({ id:txId, kind:'out', amount, note:note||'', orderId, at:Date.now() });
    return { ok:true, balance:wallet.balance };
  }
  function walletRefund(wallet, amount, orderId, note){
    const txId='refund:'+orderId;
    if(wallet.tx.some(t=>t.id===txId)) return { ok:true, duplicate:true, balance:wallet.balance };
    if(!wallet.tx.some(t=>t.id==='pay:'+orderId)) return { ok:false, reason:'no_payment', balance:wallet.balance };
    wallet.balance = Math.round((wallet.balance+amount)*100)/100;
    wallet.tx.unshift({ id:txId, kind:'in', amount, note:note||'订单退款', orderId, at:Date.now() });
    return { ok:true, balance:wallet.balance };
  }

  function orderStatus(order, now){
    if(order.status==='cancelled') return '已取消';
    const t = now||Date.now();
    const total = (order.etaMinutes||30)*60000;
    const frac = total>0 ? (t-order.createdAt)/total : 1;
    if(order.kind==='food'){
      if(frac>=1) return '已送达'; if(frac>=0.55) return '配送中'; if(frac>=0.2) return '制作中'; return '已接单';
    }
    if(frac>=1) return '已签收'; if(frac>=0.5) return '配送中'; if(frac>=0.15) return '打包中'; return '已下单';
  }
  const isDelivered = s => s==='已送达'||s==='已签收';

  function addInventoryOnce(inventory, item, sourceKey){
    if(sourceKey && inventory.some(i=>i.sourceKey===sourceKey)) return { added:false, duplicate:true };
    const it = Object.assign({ id: uid('item'), qty:1, obtainedAt: Date.now(), sourceKey: sourceKey||null }, item);
    inventory.unshift(it);
    return { added:true, item:it };
  }

  // Advance orders by elapsed time; delivery side-effects run exactly once.
  function advanceOrders(state, now){
    const changed=[];
    for(const o of state.orders){
      if(o.status==='cancelled') continue;
      const s = orderStatus(o, now);
      if(s!==o.displayStatus){ o.displayStatus=s; changed.push(o); }
      if(isDelivered(s) && !o.deliveryProcessed){
        o.deliveryProcessed = true; o.deliveredAt = o.createdAt + (o.etaMinutes||30)*60000;
        if(o.recipient==='self' && o.kind==='shopping'){
          for(const line of o.items){
            addInventoryOnce(state.inventory,
              { name:line.name, qty:line.qty||1, source:'自己购买', image:line.image||'', note:'订单 '+o.id },
              'order:'+o.id+':'+line.name);
          }
        }
        if(o.recipient==='self' && o.giftFrom){
          for(const line of o.items){
            addInventoryOnce(state.inventory,
              { name:line.name, qty:line.qty||1, source:'角色赠礼', giftFrom:o.giftFrom, note:o.giftNote||'' },
              'giftorder:'+o.id+':'+line.name);
          }
        }
      }
    }
    return changed;
  }

  function bookEntries(book){
    if(!book || !book.entries) return [];
    const arr = Array.isArray(book.entries) ? book.entries : Object.values(book.entries);
    return arr.slice().sort((a,b)=>(a.order??100)-(b.order??100));
  }
  function nextUid(book){
    const used = new Set(Object.keys(book.entries||{}).map(Number));
    let n=0; while(used.has(n)) n++; return n;
  }
  function keyHit(keys, text){
    return (keys||[]).some(k=>{
      if(!k) return false;
      const s=String(k).trim(); if(!s) return false;
      if(s.startsWith('/') && s.lastIndexOf('/')>0){
        try{ const i=s.lastIndexOf('/'); return new RegExp(s.slice(1,i), s.slice(i+1)).test(text); }catch(e){ return false; }
      }
      return text.toLowerCase().includes(s.toLowerCase());
    });
  }
  function entryTriggered(e, text){
    if(e.disable) return false;
    if(e.constant) return true;
    if(!keyHit(e.key, text)) return false;
    if(e.selective && (e.keysecondary||[]).length){
      const hits=(e.keysecondary||[]).filter(k=>keyHit([k],text)).length;
      const logic=e.selectiveLogic??0;
      if(logic===0 && hits===0) return false;                    // AND any
      if(logic===1 && hits===(e.keysecondary||[]).length) return false; // NOT all
      if(logic===2 && hits>0) return false;                      // NOT any
      if(logic===3 && hits<(e.keysecondary||[]).length) return false;   // AND all
    }
    if(e.useProbability && typeof e.probability==='number' && e.probability<100){
      if(Math.random()*100 >= e.probability) return false;
    }
    return true;
  }
  function triggerWorldbook(books, text, charId){
    const out=[];
    for(const book of books||[]){
      if(book.enabled===false) continue;
      if(book.boundCharIds && book.boundCharIds.length && charId && !book.boundCharIds.includes(charId)) continue;
      for(const e of bookEntries(book)) if(entryTriggered(e, text||'')) out.push({ book:book.name, entry:e });
    }
    return out.sort((a,b)=>((a.entry.position??0)-(b.entry.position??0))||((a.entry.order??100)-(b.entry.order??100)));
  }

  function presetOrderGroup(preset){
    const groups = preset.prompt_order||[];
    if(!groups.length) return [];
    const g = groups.find(x=>String(x.character_id)===String(preset.activeCharacterId)) || groups[0];
    return g.order||[];
  }
  function fillPlaceholders(s, ctx){
    return String(s||'')
      .replace(/\{\{char\}\}/gi, ctx.charName||'')
      .replace(/\{\{user\}\}/gi, ctx.userName||'')
      .replace(/\{\{worldinfo\}\}/gi, ctx.worldinfo||'')
      .replace(/\{\{charCard\}\}/gi, ctx.charCard||'')
      .replace(/\{\{userCard\}\}/gi, ctx.userCard||'')
      .replace(/\{\{history\}\}/gi, ctx.history||'')
      .replace(/\{\{time\}\}/gi, ctx.time||'');
  }
  function assemblePreset(preset, ctx){
    ctx=ctx||{};
    const byId={}; for(const p of preset.prompts||[]) byId[p.identifier]=p;
    const msgs=[];
    for(const rec of presetOrderGroup(preset)){
      if(rec.enabled===false) continue;
      const p=byId[rec.identifier]; if(!p) continue;
      let content=p.content||'';
      if(p.marker){
        if(/world/i.test(p.identifier)) content=ctx.worldinfo||'';
        else if(/char/i.test(p.identifier)) content=ctx.charCard||'';
        else if(/persona|user/i.test(p.identifier)) content=ctx.userCard||'';
        else if(/history|chat/i.test(p.identifier)) content=ctx.history||'';
        else content=content||'';
      }
      content=fillPlaceholders(content, ctx).trim();
      if(!content) continue;
      msgs.push({ role:['system','user','assistant'].includes(p.role)?p.role:'system', content, identifier:p.identifier });
    }
    return msgs;
  }

  // Parse optional machine block the model may append: ```ayan-events {json} ```
  function splitMachineEvents(text){
    if(!text) return { visible:'', events:[] };
    const m = text.match(/```ayan-events\s*([\s\S]*?)```/);
    if(!m) return { visible:text.trim(), events:[] };
    let events=[];
    try{ const j=JSON.parse(m[1]); events=Array.isArray(j)?j:(j.events||[]); }catch(e){ events=[]; }
    return { visible:text.replace(m[0],'').trim(), events };
  }

  return { uid, parseChineseDateTime, extractAgreement, extractPlace, upsertEvent,
    walletDeduct, walletRefund, orderStatus, isDelivered, advanceOrders, addInventoryOnce,
    bookEntries, nextUid, entryTriggered, triggerWorldbook, presetOrderGroup, assemblePreset,
    fillPlaceholders, splitMachineEvents, dateStr };
});
