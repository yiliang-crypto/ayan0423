/* Run: node tests/core.test.js */
const assert = require('assert');
const C = require('../core.js');
let passed = 0;
function t(name, fn){ fn(); passed++; console.log('ok -', name); }

// Acceptance 1: Tuesday proposal -> Thursday agreement -> reschedule -> single event
t('proposal alone creates no event', () => {
  const tue = new Date('2026-12-22T12:00:00'); // Tuesday
  assert.strictEqual(tue.getDay(), 2);
  assert.strictEqual(C.extractAgreement('周四一起吃饭吗？', tue), null);
});
t('agreement creates one Thursday 18:30 event at place', () => {
  const tue = new Date('2026-12-22T12:00:00');
  const a = C.extractAgreement('好呀，晚上六点半，弘大站三号口见', tue);
  // weekday came from the proposal context in-app; here test explicit form:
  const b = C.extractAgreement('好呀，周四晚上六点半，弘大站三号口见', tue);
  assert.strictEqual(b.date, '2026-12-24');
  assert.strictEqual(b.time, '18:30');
  assert.strictEqual(b.place, '弘大站三号口');
  const events = [];
  C.upsertEvent(events, { ...b, title:'一起吃饭', participants:['user','A'], source:'m1' });
  // reschedule to 19:00 same day -> updates in place, still one event
  const c = C.extractAgreement('好呀，周四晚上七点，弘大站三号口见', tue);
  const r = C.upsertEvent(events, { ...c, title:'一起吃饭', participants:['user','A'], source:'m2' });
  assert.strictEqual(r.created, false);
  assert.strictEqual(events.length, 1);
  assert.strictEqual(events[0].time, '19:00');
  // B is not a participant / not in knownBy
  assert.ok(!events[0].participants.includes('B'));
});
t('date without time stays time-pending', () => {
  const tue = new Date('2026-12-22T12:00:00');
  const a = C.extractAgreement('可以，周四见', tue);
  assert.strictEqual(a.time, null);
});

// Acceptance 6: wallet 100 -> order 30 -> 70 -> cancel -> 100; idempotent
t('wallet deduct/refund idempotent', () => {
  const w = { balance: 100, tx: [] };
  assert.strictEqual(C.walletDeduct(w, 30, 'ord1', '购物').balance, 70);
  assert.strictEqual(C.walletDeduct(w, 30, 'ord1', '购物').balance, 70); // retry no double charge
  assert.strictEqual(C.walletRefund(w, 30, 'ord1').balance, 100);
  assert.strictEqual(C.walletRefund(w, 30, 'ord1').balance, 100);       // retry no double refund
  assert.strictEqual(C.walletDeduct(w, 999, 'ord2').ok, false);          // insufficient keeps cart
  assert.strictEqual(w.balance, 100);
});

// Acceptance 3 + 6: order advances by elapsed time, delivery once, inventory once
t('food order stages and single delivery', () => {
  const t0 = Date.now();
  const state = { orders: [{ id:'o1', kind:'food', items:[{name:'泡菜豆腐汤',qty:1}],
    recipient:'A', etaMinutes:30, createdAt:t0, status:'active' }], inventory: [] };
  assert.strictEqual(C.orderStatus(state.orders[0], t0 + 1*60000), '已接单');
  assert.strictEqual(C.orderStatus(state.orders[0], t0 + 10*60000), '制作中');
  assert.strictEqual(C.orderStatus(state.orders[0], t0 + 20*60000), '配送中');
  C.advanceOrders(state, t0 + 31*60000);
  assert.strictEqual(state.orders[0].displayStatus, '已送达');
  C.advanceOrders(state, t0 + 60*60000); // reopen again: no repeat side effects
  assert.strictEqual(state.inventory.length, 0); // food for char does not enter user inventory
});
t('self shopping delivery enters inventory once; gift to char does not', () => {
  const t0 = Date.now();
  const state = { orders: [
    { id:'o2', kind:'shopping', items:[{name:'围巾',qty:1}], recipient:'self',
      etaMinutes:60, createdAt:t0, status:'active' },
    { id:'o3', kind:'shopping', items:[{name:'巧克力',qty:1}], recipient:'A',
      etaMinutes:60, createdAt:t0, status:'active' } ], inventory: [] };
  C.advanceOrders(state, t0 + 61*60000);
  C.advanceOrders(state, t0 + 120*60000);
  assert.strictEqual(state.inventory.length, 1);
  assert.strictEqual(state.inventory[0].name, '围巾');
  assert.strictEqual(state.inventory[0].source, '自己购买');
});
t('gift promise does not enter inventory; handover does, once', () => {
  const inv = [{ id:'i0', name:'相机', source:'原有物品', qty:1 }];
  // promise: no machine event -> nothing added (app only adds on gift_received)
  const { events } = C.splitMachineEvents('下次送你一条围巾');
  assert.strictEqual(events.length, 0);
  const r1 = C.addInventoryOnce(inv, { name:'围巾', source:'角色赠礼', giftFrom:'A' }, 'gift:scene1:围巾');
  const r2 = C.addInventoryOnce(inv, { name:'围巾', source:'角色赠礼', giftFrom:'A' }, 'gift:scene1:围巾');
  assert.strictEqual(r1.added, true); assert.strictEqual(r2.added, false);
  assert.strictEqual(inv.length, 2);
});

// Worldbook: trigger, disable reverse semantics, constant, selective, uid allocation
t('worldbook triggering', () => {
  const book = { name:'b', enabled:true, boundCharIds:[], entries: {
    0:{ uid:0, comment:'弘大', key:['弘大'], keysecondary:[], content:'弘大设定', constant:false, disable:false, order:100 },
    2:{ uid:2, comment:'禁用条', key:['弘大'], keysecondary:[], content:'不应出现', constant:false, disable:true, order:90 },
    5:{ uid:5, comment:'常驻', key:[], keysecondary:[], content:'常驻设定', constant:true, disable:false, order:80 },
    7:{ uid:7, comment:'选择', key:['咖啡'], keysecondary:['夜晚'], content:'夜咖啡', constant:false,
        selective:true, selectiveLogic:0, disable:false, order:110 } } };
  const hits = C.triggerWorldbook([book], '我们去弘大喝咖啡', 'A').map(h => h.entry.content);
  assert.ok(hits.includes('弘大设定') && hits.includes('常驻设定'));
  assert.ok(!hits.includes('不应出现') && !hits.includes('夜咖啡'));
  const hits2 = C.triggerWorldbook([book], '夜晚去喝咖啡', 'A').map(h => h.entry.content);
  assert.ok(hits2.includes('夜咖啡'));
  assert.strictEqual(C.nextUid(book), 1); // fills unused uid, no renumbering
  const bound = { ...book, boundCharIds:['B'] };
  assert.strictEqual(C.triggerWorldbook([bound], '弘大', 'A').length, 0);
});

// Preset assembly: order, enabled, markers, placeholders; disabled excluded
t('preset assembly respects order/enabled/markers', () => {
  const preset = { prompts: [
      { identifier:'main', name:'主', role:'system', content:'你是{{char}}，陪{{user}}' },
      { identifier:'worldInfo', name:'世界书', role:'system', marker:true, content:'' },
      { identifier:'off', name:'关', role:'system', content:'不应注入' },
      { identifier:'chatHistory', name:'历史', role:'system', marker:true, content:'' } ],
    prompt_order: [{ character_id:100001, order: [
      { identifier:'main', enabled:true }, { identifier:'off', enabled:false },
      { identifier:'worldInfo', enabled:true }, { identifier:'chatHistory', enabled:true } ] }] };
  const msgs = C.assemblePreset(preset, { charName:'A', userName:'liang',
    worldinfo:'弘大设定', history:'liang：你好' });
  const joined = msgs.map(m => m.content).join('\n');
  assert.ok(joined.includes('你是A，陪liang'));
  assert.ok(joined.includes('弘大设定') && joined.includes('liang：你好'));
  assert.ok(!joined.includes('不应注入'));
});

// Machine events split from visible text
t('machine events are stripped from visible reply', () => {
  const { visible, events } = C.splitMachineEvents(
    '好呀，周四见。\n```ayan-events\n[{"type":"appointment","date":"2026-12-24","time":"19:00","place":"弘大站3号口"}]\n```');
  assert.strictEqual(visible, '好呀，周四见。');
  assert.strictEqual(events[0].type, 'appointment');
});

t('agreement reply inherits weekday from proposal context', () => {
  const tue = new Date('2026-12-22T12:00:00');
  const combined = '周四一起吃饭吗？ 好呀，晚上六点半，弘大站三号口见';
  const a = C.extractAgreement(combined, tue);
  assert.strictEqual(a.date, '2026-12-24');
  assert.strictEqual(a.time, '18:30');
  assert.strictEqual(a.place, '弘大站三号口');
});

console.log('\n' + passed + ' tests passed');
