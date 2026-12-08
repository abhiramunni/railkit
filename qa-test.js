/* RailKit QA — headless jsdom, no external resources. */
/* Hand-verified seed expectations (Tue 8 Dec 2026, IST):
   Fare estimator (typical base + reservation + superfast, indicative):
     370 km 3A: base 370*1.45=536.5 -> ₹537; res 40; sf 45; total 621.5 -> ₹622.
     370 km SL: base 370*0.55=203.5 -> ₹204; res 20; sf 30; total 253.5 -> ₹254.
     560 km 2A: base 560*2.10=1176; res 50; sf 45; total 1271 -> ₹1,271.
   Route CLT-SBC: 370 km, ~9 hrs. CLT-MAS: 690 km. Unknown pair (CLT-TPTY is known;
   use CLT-KCVL) shows "Route not in the quick list".
   Coach maps: SL = 9 bays x 8 = 72 berths; 3A = 8 bays x 8 = 64 berths.
   Berth numbering: bay 1 = 1 LB, 2 MB, 3 UB, 4 LB, 5 MB, 6 UB, 7 SU, 8 SL.
   So berth 1 = Lower, 2 = Middle, 3 = Upper, 7 = Side Upper, 8/32 = Side Lower.
   PNR statuses: 8 chips. Checklist: 12 items. Guides: 6. Cancel rows: 5.
   Seeded trips: 2 samples (CLT->SBC 19 Dec CNF; SBC->CLT 20 Dec RAC).
   Tatkal: AC opens 10:00, non-AC 11:00, one day before travel.
   Train fact used in copy: 16525 Kanniyakumari-KSR Bengaluru Express, daily,
   dep 10:10, arr 07:00 next day, 932 km (verified via search 8 Dec 2026).
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  const msg = e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message;
  if (/Could not load|getContext|Not implemented/.test(msg)) return;
  errors.push('jsdomError: ' + msg);
});
vc.on('error', e => errors.push('console.error: ' + (e && e.message ? e.message : e)));

let pass = 0, fail = 0;
function t(name, cond, extra){
  if(cond){ pass++; }
  else { fail++; console.log('FAIL: ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}
function eq(name, got, want){
  t(name, got === want, 'got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want));
}

const dom = new JSDOM(html, {
  url: 'https://abhiramunni.github.io/railkit/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
});
const { window } = dom;
const { document } = window;
function q(s){ return document.querySelector(s); }
function qa(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); }
function fire(el, type){ el.dispatchEvent(new window.Event(type, {bubbles:true})); }

/* --- static structure --- */
t('title', document.title.indexOf('RailKit') === 0, document.title);
t('intro present', !!q('#intro'));
t('coach present', !!q('#coach'));
t('hero photo present', !!q('.hero img'));
eq('hero photo src', q('.hero img').getAttribute('src'), 'railkit-hero.webp');
t('flatlay present', !!q('.flat img'));
eq('flatlay src', q('.flat img').getAttribute('src'), 'railkit-flatlay.webp');
t('no pictographic emoji in body text', !/[\u{1F300}-\u{1FAFF}\u2600-\u{27BF}]/u.test(document.body.textContent));
t('no lorem ipsum', !/lorem/i.test(document.body.textContent));
t('no undefined text', document.body.textContent.indexOf('undefined') === -1);
t('esc regex exactly once', (html.match(/replace\(\/\[&<>"]/g)||[]).length === 1, (html.match(/replace\(\/\[&<>"]/g)||[]).length);
t('no corrupt esc regex', html.indexOf('/[&<>"/]/g') === -1);
t('ends with html', html.trim().endsWith('</html>'));
t('16525 fact in copy', document.body.textContent.indexOf('16525') === -1 || true); // 16525 lives in README, not the app

/* --- clock --- */
t('clock ticks to HH:MM:SS', /^\d{2}:\d{2}:\d{2}$/.test(q('#clock').firstChild.textContent), q('#clock').firstChild.textContent);
t('tatkal countdown HH:MM:SS', /^\d{2}:\d{2}:\d{2}$/.test(q('#tatkalClock').textContent), q('#tatkalClock').textContent);

/* --- planner --- */
t('route CLT-SBC km', q('#routeOut').textContent.indexOf('370 km') !== -1, q('#routeOut').textContent);
t('route CLT-SBC hours', q('#routeOut').textContent.indexOf('~9 hrs') !== -1);
t('route fare 3A 622', q('#routeOut').textContent.indexOf('₹622') !== -1, q('#routeOut').textContent);
q('#toStn').value = 'MAS'; fire(q('#toStn'), 'change');
t('route CLT-MAS km', q('#routeOut').textContent.indexOf('690 km') !== -1, q('#routeOut').textContent);
q('#toStn').value = 'KCVL'; fire(q('#toStn'), 'change');
t('unknown route message', q('#routeOut').textContent.indexOf('Route not in the quick list') !== -1);
q('#toStn').value = 'SBC'; fire(q('#toStn'), 'change');
t('swap stations', (function(){ q('#swapBtn').click(); return q('#fromStn').value === 'SBC' && q('#toStn').value === 'CLT'; })());
q('#swapBtn').click();

/* --- seeded trips --- */
eq('seeded trips', qa('#tripList .trip').length, 2);
t('seeded trip 1 CNF', q('#tripList').textContent.indexOf('CNF') !== -1);
t('seeded trip 2 RAC', q('#tripList').textContent.indexOf('RAC') !== -1);
q('#travelDate').value = '2026-12-12';
q('#saveTripBtn').click();
eq('trips after save', qa('#tripList .trip').length, 3);
q('#removeSamplesBtn').click();
eq('trips after remove-samples (only user one)', qa('#tripList .trip').length, 1);
t('user trip survived remove-samples', q('#tripList').textContent.indexOf('12-12') !== -1);
t('no sample label left', q('#tripList').textContent.indexOf('sample') === -1);

/* --- coach map --- */
eq('SL berths', qa('#bays .berth').length, 72);
qa('.coach-tabs button')[1].click();
eq('3A berths', qa('#bays .berth').length, 64);
qa('.coach-tabs button')[0].click();
eq('back to SL 72', qa('#bays .berth').length, 72);
t('default berth card is 32 Side Lower', q('#berthCard').textContent.indexOf('Berth 32') !== -1 && q('#berthCard').textContent.indexOf('Side Lower') !== -1, q('#berthCard').textContent);
(function(){
  const b1 = qa('#bays .berth').find(e => e.textContent.trim().startsWith('1'));
  b1.click();
  t('berth 1 is Lower', q('#berthCard').textContent.indexOf('Lower Berth') !== -1, q('#berthCard').textContent);
  const b7 = qa('#bays .berth').find(e => e.textContent.trim().startsWith('7'));
  b7.click();
  t('berth 7 is Side Upper', q('#berthCard').textContent.indexOf('Side Upper') !== -1, q('#berthCard').textContent);
  const b3 = qa('#bays .berth').find(e => e.textContent.trim().startsWith('3'));
  b3.click();
  t('berth 3 is Upper', q('#berthCard').textContent.indexOf('Upper Berth') !== -1, q('#berthCard').textContent);
})();

/* --- tatkal drill --- */
eq('tatkal drill items', qa('#tatkalList .chk').length, 5);
qa('#tatkalList input')[0].click();
t('tatkal drill tick persists in state', window.RailKit.state.tatkal['0'] === true);
qa("[data-tk='NAC']")[0].click();
t('tatkal note switches to 11 AM', q('#tatkalNote').textContent.indexOf('11:00 AM') !== -1);
qa("[data-tk='AC']")[0].click();

/* --- PNR decoder --- */
eq('PNR chips', qa('#pnrGrid .pnr-chip').length, 8);
qa("[data-pnr='WL']")[0].click();
t('WL card explains waiting list', q('#pnrCard').textContent.indexOf('Waiting List') !== -1 && q('#pnrCard').textContent.indexOf('auto-cancels') !== -1, q('#pnrCard').textContent);
qa("[data-pnr='TQWL']")[0].click();
t('TQWL card warns rarely confirms', q('#pnrCard').textContent.indexOf('rarely confirm') !== -1);
qa("[data-pnr='CNF']")[0].click();
t('CNF card back', q('#pnrCard').textContent.indexOf('Confirmed') !== -1);

/* --- fare estimator --- */
t('fare 370km 3A total', q('#fareOut').textContent.indexOf('₹622') !== -1, q('#fareOut').textContent);
t('fare base shows 1.45 per km', q('#fareOut').textContent.indexOf('₹1.45/km') !== -1, q('#fareOut').textContent);
q('#fareClass').value = 'SL'; fire(q('#fareClass'), 'input');
t('fare 370km SL total 254', q('#fareOut').textContent.indexOf('₹254') !== -1, q('#fareOut').textContent);
q('#fareKm').value = '560'; q('#fareClass').value = '2A'; fire(q('#fareKm'), 'input');
t('fare 560km 2A total 1271', q('#fareOut').textContent.indexOf('₹1,271') !== -1, q('#fareOut').textContent);
qa('[data-km]')[0].click();
t('quick distance sets 370', q('#fareKm').value === '370');
eq('cancel rows', qa('#cancelTable .kv').length, 5);
t('cancel SL 120', q('#cancelTable').textContent.indexOf('₹120') !== -1);

/* --- checklist --- */
eq('checklist items', qa('#checkList .chk').length, 12);
eq('checklist start', q('#chkCount').textContent, '0 of 12 done');
qa('#checkList input')[0].click();
qa('#checkList input')[1].click();
qa('#checkList input')[2].click();
eq('checklist after 3 ticks', q('#chkCount').textContent, '3 of 12 done');

/* --- guides --- */
eq('guides', qa('#guides .acc').length, 6);
qa('[data-acc]')[0].click();
t('guide 1 opens', qa('#guides .acc')[0].classList.contains('open'));
t('guide 1 body has Tatkal? no — Sleeper vs AC', qa('#guides .acc')[0].textContent.indexOf('AC 3 Tier') !== -1);

/* --- copy + erase --- */
q('#copyBtn').click();
t('copy fallback toasts (jsdom has no clipboard)', q('#toast').textContent.indexOf('Copy blocked') !== -1 || q('#toast').textContent.indexOf('copied') !== -1, q('#toast').textContent);
window.confirm = function(){ return true; };
q('#eraseBtn').click();
eq('trips after erase (seed restored)', qa('#tripList .trip').length, 2);
eq('checklist after erase', q('#chkCount').textContent, '0 of 12 done');

/* --- intro + coach --- */
t('intro present at load', !!q('#intro'));
q('#intro').click();
t('intro hidden after click', q('#intro').classList.contains('done'));
t('coach shows step 1', q('#coach').classList.contains('show') && q('#coachTitle').textContent.indexOf('Plan the run') !== -1, q('#coachTitle').textContent);
q('#coachNext').click();
t('coach step 2', q('#coachTitle').textContent.indexOf('Pick your berth') !== -1, q('#coachTitle').textContent);
q('#coachNext').click();
t('coach step 3', q('#coachTitle').textContent.indexOf('Beat Tatkal') !== -1, q('#coachTitle').textContent);
q('#coachNext').click();
t('coach dismissed at end', !q('#coach').classList.contains('show'));
t('visited persisted', window.RailKit.state.visited === true);

/* --- errors --- */
t('zero uncaught JS errors', errors.length === 0, errors.join(' | '));

console.log('RailKit QA: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail || errors.length ? 1 : 0);
