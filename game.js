/* Land of Opportunity — engine v0.1 */
'use strict';

const $ = s => document.querySelector(s);
const MONTH_NAMES = ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
const fmt$ = n => (n<0?'-':'') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
const esc = t => String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const rand = (a,b) => a + Math.floor(Math.random()*(b-a+1));

let S = null;            // game state
let queue = [];          // cards pending this month
let currentCard = null;

/* ---------- title screen ---------- */
$('#diceBtn').addEventListener('click', () => {
  const cur = $('#shopName').value;
  let next = cur;
  while (next === cur) next = SHOP_NAMES[rand(0, SHOP_NAMES.length-1)];
  $('#shopName').value = next;
});
$('#modeSurvive').addEventListener('click', () => startGame('survive'));
$('#modeChaos').addEventListener('click', () => startGame('chaos'));
$('#startCA').addEventListener('click', () => startGame('survive'));
document.querySelectorAll('.postcard.locked').forEach(pc => {
  pc.addEventListener('click', () => {
    const key = 'lo_vote_' + pc.dataset.vote;
    localStorage.setItem(key, (parseInt(localStorage.getItem(key)||'0',10)+1).toString());
    const t = $('#voteToast');
    t.hidden = false;
    t.textContent = 'Noted. "' + pc.dataset.vote.replace('-',' × ') + '" has your vote.';
  });
});

/* ---------- game flow ---------- */
function startGame(mode){
  const shop = ($('#shopName').value.trim() || 'Sunrise Boba').toUpperCase();
  S = {
    mode, shop,
    month: 0,
    cash: 30000,
    trouble: 0,
    sanity: 7,
    flags: new Set(),
    drawn: new Set(),
    liability: 0,
    lastRev: 0, lastBurn: 0,
    endDay: rand(2,27),
  };
  $('#screen-title').hidden = true;
  $('#screen-end').hidden = true;
  $('#screen-game').hidden = false;
  const sw = document.querySelector('.scene-wrap');
  const gs = $('#screen-game');
  if (sw.parentElement !== gs) gs.insertBefore(sw, gs.firstChild);
  $('#shopSign').textContent = S.shop;
  $('#hudMode').textContent = mode === 'chaos' ? 'CHAOS' : 'SURVIVE';
  $('#hudMode').classList.toggle('chaos', mode === 'chaos');
  $('#hudCarnage').hidden = mode !== 'chaos';
  resetScene();
  advanceMonth();
}

function advanceMonth(){
  S.month++;
  if (S.month > 12) return endGame(S.mode === 'chaos' ? 'legit' : 'survived');
  applyEconomics();
  updateHUD();
  updateScene();
  const ended = checkEnd(); if (ended) return;
  queue = pickCards(S.month);
  renderMonthStart();
}

function applyEconomics(){
  const m = S.month;
  const ramp = m === 1 ? 0.4 : m === 2 ? 0.7 : 1;
  const emp = S.flags.has('employee');
  let rev = (3800 + m*260 + rand(-600,900) + (emp?2600:0)) * ramp;
  if (S.flags.has('bad_grade')) rev -= 1300;
  const burn = 4300 + (emp?3200:0) + (emp && m>=6 ? 600 : 0);
  S.lastRev = Math.round(rev);
  S.lastBurn = burn;
  S.cash += Math.round(rev - burn);
}

function pickCards(month){
  const ok = c =>
    !S.drawn.has(c.id) &&
    month >= c.m[0] && month <= c.m[1] &&
    (!c.requires  || c.requires.every(f => S.flags.has(f))) &&
    (!c.blockedBy || !c.blockedBy.some(f => S.flags.has(f)));
  const elig = DECK.filter(ok).sort((a,b) =>
    (b.priority?1:0)-(a.priority?1:0) || a.m[1]-b.m[1] || Math.random()-0.5);
  const picked = [];
  if (elig.length) picked.push(elig[0]);
  // a second card may force its way in if its window closes this month
  const must = elig.find(c => c !== elig[0] && c.m[1] === month);
  if (must) picked.push(must);
  picked.forEach(c => S.drawn.add(c.id));
  return picked;
}

function renderMonthStart(){
  const desk = $('#desk');
  desk.innerHTML = '<div class="month-flip">— MONTH ' + S.month + ' · ' + MONTH_NAMES[S.month-1] + ' —</div>';
  if (!queue.length){
    desk.innerHTML += '<p class="month-flip" style="letter-spacing:.08em">nothing in the mail. suspicious.</p>';
    setTimeout(advanceMonth, 900);
    return;
  }
  showNextCard();
}

function showNextCard(){
  if (!queue.length){
    const ended = checkEnd(); if (ended) return;
    return advanceMonth();
  }
  currentCard = queue.shift();
  const mailed = ['letter','scam','invoice'].includes(currentCard.type);
  if (mailed) renderEnvelope(currentCard); else renderDoc(currentCard);
}

function renderEnvelope(card){
  const env = document.createElement('div');
  env.className = 'envelope';
  env.innerHTML =
    '<div class="env-from">' + card.from.map(esc).join('<br>') + '</div>' +
    '<div class="env-stampcorner"></div>' +
    (card.cert ? '<div class="env-cert red">CERTIFIED</div>' : '') +
    '<div class="env-to">TO: ' + esc(S.shop) + ' LLC<br>YOUR DESK</div>' +
    '<span class="env-open">— TAP TO TEAR OPEN —</span>';
  env.addEventListener('click', () => { env.remove(); renderDoc(card); }, { once:true });
  $('#desk').appendChild(env);
  env.scrollIntoView({behavior:'smooth', block:'nearest'});
}

function sub(t){ return t.replace(/\{SHOP\}/g, S.shop); }

function renderDoc(card){
  const d = document.createElement('div');
  d.className = 'doc ' + card.type;
  let h = '';
  if (card.type === 'scam') h += '<p class="doc-scamhead">' + esc(card.scamhead) + '</p>';
  else if (card.type !== 'postit'){
    if (card.agency) h += '<p class="doc-agency">' + esc(card.agency) + '</p>';
    h += '<p class="doc-agency-name">' + esc(card.agencyName||'') + '</p><div class="doc-rule"></div>';
  }
  if (card.type !== 'postit' && card.type !== 'statement'){
    h += '<p class="doc-meta">MONTH ' + S.month + ', YEAR ONE</p>';
    if (card.re) h += '<p class="doc-re">' + esc(sub(card.re)).replace(/\n/g,'<br>') + '</p>';
  }
  if (card.stampDoc) h += '<div class="doc-stamp">' + esc(card.stampDoc) + '</div>';
  if (card.type === 'statement'){
    const net = S.lastRev - S.lastBurn;
    h += '<div style="height:8px"></div>' +
      row('REVENUE, LAST MONTH', '+' + fmt$(S.lastRev), 'pos') +
      row('RENT, PAYROLL, EVERYTHING', '-' + fmt$(S.lastBurn), 'neg') +
      row('NET', (net>=0?'+':'') + fmt$(net), net>=0?'pos':'neg') +
      '<div class="stmt-row total"><span>BALANCE</span><span>' + fmt$(S.cash) + '</span></div>';
  } else {
    h += '<p class="doc-body">' + esc(sub(card.body)).replace(/\n/g,'<br>') + '</p>';
  }
  if (card.sueNote) h += '<p class="doc-sue">' + esc(card.sueNote) + '</p>';
  if (card.real) h += '<p class="doc-real">based on a real case · <span class="redact">a shop somewhere in</span> <span class="redact">California</span> · details redacted</p>';
  if (card.source) h += '<p class="doc-source">' + esc(card.source) + '</p>';
  d.innerHTML = h;
  $('#desk').appendChild(d);

  const box = document.createElement('div');
  box.className = 'choices';
  card.choices.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'choice';
    b.innerHTML = '<span class="pre">[' + String.fromCharCode(65+i) + ']</span> ' + esc(c.t);
    b.addEventListener('click', () => resolve(card, c, box, d));
    box.appendChild(b);
  });
  $('#desk').appendChild(box);
  box.scrollIntoView({behavior:'smooth', block:'nearest'});
}

function row(l, v, cls){ return '<div class="stmt-row"><span>' + l + '</span><span class="' + cls + '">' + v + '</span></div>'; }

function resolve(card, choice, choicesBox, docEl){
  let fx = typeof choice.fx === 'function' ? choice.fx(S) : Object.assign({}, choice.fx);
  const cash = fx.cash||0, tr = fx.trouble||0, sa = fx.sanity||0;
  S.cash += cash;
  S.trouble = Math.max(0, Math.min(10, S.trouble + tr));
  S.sanity = Math.max(0, Math.min(10, S.sanity + sa));
  (choice.set||[]).forEach(f => S.flags.add(f));
  (fx.set||[]).forEach(f => S.flags.add(f));
  (choice.clear||[]).forEach(f => S.flags.delete(f));
  if (choice.legal === 'bad' || fx.carnage || choice.carnage){
    const lost = Math.max(0, -cash);
    S.liability += Math.max(lost, choice.carnage || 0, fx.carnage || 0);
  }

  choicesBox.remove();
  const outText = fx.out || choice.out || '';
  const sueText = fx.sue || choice.sue || '';
  const stamp = choice.stamp || (choice.legal === 'bad' ? 'VIOLATION' : 'NOTED');
  const cls = choice.legal === 'bad' ? 'bad' : choice.legal === 'good' ? 'good' : 'neutral';
  const fxBits = [];
  if (cash) fxBits.push('CASH ' + (cash>0?'+':'−') + '$' + Math.abs(cash).toLocaleString('en-US'));
  if (tr) fxBits.push('TROUBLE ' + (tr>0?'+':'−') + Math.abs(tr));
  if (sa) fxBits.push('SANITY ' + (sa>0?'+':'−') + Math.abs(sa));
  const o = document.createElement('div');
  o.className = 'outcome';
  o.innerHTML =
    '<span class="outcome-stamp ' + cls + '">' + esc(stamp) + '</span>' +
    '<p class="outcome-text">' + esc(outText) + '</p>' +
    (fxBits.length ? '<p class="outcome-fx">' + fxBits.join(' · ') + '</p>' : '') +
    (sueText ? '<p class="outcome-sue">' + esc(sueText) + '</p>' : '') +
    '<button class="continue">CONTINUE →</button>';
  $('#desk').appendChild(o);
  o.querySelector('.continue').addEventListener('click', () => {
    docEl.remove(); o.remove();
    const ended = checkEnd(); if (ended) return;
    showNextCard();
  }, { once:true });
  if (cls === 'bad'){ document.body.classList.add('shake'); setTimeout(()=>document.body.classList.remove('shake'), 450); }
  updateHUD();
  updateScene();
  o.scrollIntoView({behavior:'smooth', block:'nearest'});
}

/* ---------- HUD & scene ---------- */
function updateHUD(){
  $('#hudMonth').textContent = 'MONTH ' + S.month + ' · ' + MONTH_NAMES[S.month-1];
  const c = $('#hudCash');
  c.textContent = fmt$(S.cash);
  c.classList.toggle('low', S.cash < 15000 && S.cash >= 5000);
  c.classList.toggle('danger', S.cash < 5000);
  $('#hudTrouble').textContent = 'TROUBLE ' + '▓'.repeat(S.trouble) + '░'.repeat(10-S.trouble);
  $('#hudSanity').textContent  = 'SANITY '  + '▓'.repeat(S.sanity)  + '░'.repeat(10-S.sanity);
  if (S.mode === 'chaos') $('#hudCarnage').textContent = 'CARNAGE: ' + fmt$(S.liability);
}

const SKY = {
  winter:['#2E5258','#7FA39B','#E8DCC0'],
  spring:['#1C4A52','#6E9A95','#EFE0B8'],
  summer:['#173E46','#5E8F86','#F4DFA3'],
  fall:['#3A4A42','#7E9181','#EAD3A8']
};
function season(m){ return m<=2||m===12 ? 'winter' : m<=5 ? 'spring' : m<=8 ? 'summer' : 'fall'; }
function paintSky(m){
  const s = SKY[season(Math.max(1, m))];
  $('#skyTop').setAttribute('fill', s[0]);
  $('#skyMid').setAttribute('fill', s[1]);
  $('#skyHor').setAttribute('fill', s[2]);
}

function resetScene(){
  paintSky(S ? S.month : 1);
  ['notices','inspector','boards','closedSign'].forEach(id => $('#'+id).setAttribute('opacity','0'));
  $('#openSign').setAttribute('opacity','1');
  $('#scene').style.filter = 'none';
}
const STREET_NOTES = [
  null,
  'OUTSIDE: someone stapled a notice to your wall.',
  'OUTSIDE: the street looks… grayer than you remember.',
  'OUTSIDE: a man with a briefcase now stands across the street. He never orders anything.',
  'OUTSIDE: even the palm trees look nervous.',
];
function sceneTier(){ return S.trouble >= 8 ? 4 : S.trouble >= 6 ? 3 : S.trouble >= 4 ? 2 : S.trouble >= 2 ? 1 : 0; }
function updateScene(){
  paintSky(S.month);
  const tier = sceneTier();
  $('#notices').setAttribute('opacity', tier >= 1 ? '1' : '0');
  $('#inspector').setAttribute('opacity', tier >= 3 ? '1' : '0');
  const sat = tier >= 4 ? 0.55 : tier >= 3 ? 0.7 : tier >= 2 ? 0.85 : 1;
  $('#scene').style.filter = sat < 1 ? 'saturate(' + sat + ')' : 'none';
  if (tier > (S.sceneTier||0)){
    S.sceneTier = tier;
    const n = document.createElement('p');
    n.className = 'street-note';
    n.textContent = STREET_NOTES[tier];
    $('#desk').appendChild(n);
    $('#scene').scrollIntoView({behavior:'smooth', block:'start'});
    setTimeout(()=>{ const o=document.querySelector('.outcome'); if(o) o.scrollIntoView({behavior:'smooth', block:'nearest'}); }, 1200);
  }
}
function deadScene(){
  $('#boards').setAttribute('opacity','1');
  $('#closedSign').setAttribute('opacity','1');
  $('#openSign').setAttribute('opacity','0');
  $('#scene').style.filter = 'saturate(0.35)';
}

/* ---------- endings ---------- */
function checkEnd(){
  if (S.cash < 0)      { endGame('broke');    return true; }
  if (S.trouble >= 10) { endGame('shutdown'); return true; }
  if (S.sanity <= 0)   { endGame('quit');     return true; }
  return false;
}

const FACTOR_TEXT = {
  cash_pay:'wages paid in cash, off the books',
  misclass:'an employee filed as a "1099 contractor"',
  misclass_dug:'doubling down on the 1099 story',
  wc_none:'no workers’ comp policy',
  meal_owed:'meal breaks owed and unpaid',
  meal_fraud:'time records that lied',
  ot_owed:'daily overtime, "averaged away"',
  tip_theft:'a manager’s hand in the tip jar',
  waiting_time:'a final paycheck that took its time',
  feha:'a harassment complaint, minimized',
  ftb_ignored:'an ignored $800 franchise tax bill',
  no_permit:'sales without a seller’s permit',
  fh_skip:'no food handler cards',
  tax_skip:'a skipped sales tax quarter',
  ada_ignored:'an ignored demand letter',
  bad_grade:'a "B" in the window',
  sue_mad:'an unpaid lawyer (never wise)',
};
const CAUSE_BY_FLAG = [
  ['cash_pay','Paying wages in cash, off the books'],
  ['misclass_dug','Worker misclassification, with conviction'],
  ['misclass','Worker misclassification (the ABC test always knew)'],
  ['wc_none','An injury with no workers’ comp behind it'],
  ['tip_theft','A hand in the tip jar'],
  ['ot_owed','Daily overtime that never averaged away'],
  ['feha','A harassment complaint handled with a shrug'],
];

function causeOfDeath(kind){
  if (kind === 'quit') return 'Founder burnout. The paperwork won.';
  for (const [f, txt] of CAUSE_BY_FLAG) if (S.flags.has(f)) return txt;
  if (kind === 'broke') return 'Ran out of money doing everything right (it happens)';
  return 'An impressive general collection of violations';
}
function contributing(){
  const out = [];
  for (const f of S.flags) if (FACTOR_TEXT[f]) out.push(FACTOR_TEXT[f]);
  if (!out.length) out.push('none — the books were clean, the luck was not');
  return out.slice(0,3).join('; ');
}

function endGame(kind){
  const days = Math.min(360, (S.month-1)*30 + S.endDay);
  const age = (S.month-1) + ' months, ' + S.endDay + ' days';
  deadIf(kind); updateRecords(kind, days);
  const w = $('#certWrap');
  let copyText = '';

  if (kind === 'survived'){
    w.innerHTML = cert('CERTIFICATE OF GOOD STANDING', 'gold', 'IN GOOD STANDING', [
      ['Name of survivor', S.shop + ' LLC'],
      ['Registered in', 'California (nightmare mode)'],
      ['Age', '12 months. A full year.'],
      ['Condition', 'Alive. Tired. Real.'],
      ['Cash on hand', fmt$(S.cash)],
      ['Scar tissue', contributing()],
    ], 'Renewal notice: the $800 franchise tax is due again in January. It never ends. That’s the point.', true);
    copyText = 'I survived year one of running ' + S.shop + ' in California.\nCash left: ' + fmt$(S.cash) + '\nMost people don’t make it. LAND OF OPPORTUNITY — ' + shareUrl();
  } else if (kind === 'legit'){
    w.innerHTML = cert('FINDING OF FACT', 'gold', 'LEGITIMATE', [
      ['Subject', S.shop + ' LLC'],
      ['Allegation', 'Attempted speedrun to a shutdown order'],
      ['Finding', 'You failed to get shut down.'],
      ['Explanation', 'You accidentally built a fairly decent business.'],
      ['Damage done', fmt$(S.liability)],
    ], 'The state has no further questions. Frankly, it’s disappointed.', false);
    copyText = 'I tried to speedrun a shutdown order in California and FAILED — I accidentally built a legitimate business. LAND OF OPPORTUNITY — ' + shareUrl();
  } else if (kind === 'shutdown'){
    const title = S.mode === 'chaos' ? 'NOTICE OF SHUTDOWN (SPEEDRUN)' : 'CERTIFICATE OF STARTUP DEATH';
    w.innerHTML = cert(title, 'red', 'SHUT DOWN', [
      ['Name of deceased', S.shop + ' LLC'],
      ['Registered in', 'California (nightmare mode)'],
      ['Age at death', age],
      ['Cause of death', causeOfDeath(kind), 'cause'],
      ['Contributing factors', contributing()],
      ['Final liability', fmt$(S.liability), 'liab'],
    ], S.mode === 'chaos'
        ? 'Achievement: full attention of the State of California in ' + days + ' days.'
        : 'The state extends no condolences.', false);
    copyText = (S.mode === 'chaos'
      ? 'SPEEDRUN: the State of California shut down ' + S.shop + ' in ' + days + ' days. Carnage: ' + fmt$(S.liability)
      : 'My company ' + S.shop + ' survived ' + age + ' in California.\nCause of death: ' + causeOfDeath(kind) + '\nLiability: ' + fmt$(S.liability))
      + '\nThink you’d last longer? LAND OF OPPORTUNITY — ' + shareUrl();
  } else { // broke or quit
    w.innerHTML = cert('CERTIFICATE OF STARTUP DEATH', 'red', 'DECEASED', [
      ['Name of deceased', S.shop + ' LLC'],
      ['Registered in', 'California (nightmare mode)'],
      ['Age at death', age],
      ['Cause of death', causeOfDeath(kind), 'cause'],
      ['Contributing factors', contributing()],
      ['Final liability', fmt$(S.liability), 'liab'],
    ], 'Pronounced by Sue Park, Esq., who would like her last invoice paid.', false);
    copyText = 'My company ' + S.shop + ' survived ' + age + ' in California.\nCause of death: ' + causeOfDeath(kind) + '\nThink you’d last longer? LAND OF OPPORTUNITY — ' + shareUrl();
  }

  $('#screen-game').hidden = true;
  $('#screen-end').hidden = false;
  $('#screen-end').insertBefore(document.querySelector('.scene-wrap'), $('#certWrap'));
  $('#recordLine').textContent = recordLine();
  const btn = $('#copyBtn');
  btn.textContent = 'COPY MY RUN';
  btn.onclick = () => navigator.clipboard.writeText(copyText).then(()=>{ btn.textContent = 'COPIED — PASTE ANYWHERE'; });
  $('#againBtn').onclick = () => startGame(S.mode);
  $('#titleBtn').onclick = () => { $('#screen-end').hidden = true; $('#screen-title').hidden = false; };
}

function deadIf(kind){ if (kind !== 'survived' && kind !== 'legit') deadScene(); }

function cert(title, stampCls, stampTxt, rows, footNote, seal){
  return '<div class="cert">' +
    '<p class="cert-case">LAND OF OPPORTUNITY · CASE NO. ' + rand(100,9999).toString().padStart(4,'0') + '</p>' +
    '<p class="cert-title">' + esc(title.toLowerCase().replace(/^./, c=>c.toUpperCase())) + '</p>' +
    '<div class="cert-stamp ' + (stampCls==='gold'?'gold':'') + '">' + esc(stampTxt) + '</div>' +
    '<table>' + rows.map(r =>
      '<tr><td>' + esc(r[0]) + '</td><td class="' + (r[2]||'') + '">' + esc(r[1]) + '</td></tr>').join('') + '</table>' +
    (seal ? '<div class="cert-seal">YEAR<br>ONE<br>★</div>' : '') +
    '<p class="cert-sue">' + (stampCls==='gold' ? 'Proud of you. Invoice to follow. —S' : 'I have notes. —S') + '</p>' +
    '<p class="cert-foot">' + esc(footNote) + '<br>Legal citations in this game are real (California); dollar amounts are simplified for play. Not legal advice.</p>' +
  '</div>';
}

function shareUrl(){ return location.href.split('#')[0].split('?')[0]; }

function updateRecords(kind, days){
  const inc = k => localStorage.setItem(k, (parseInt(localStorage.getItem(k)||'0',10)+1).toString());
  inc('lo_runs');
  if (kind === 'survived') inc('lo_survived');
  if (S.mode === 'chaos' && kind === 'shutdown'){
    const best = parseInt(localStorage.getItem('lo_best_days')||'9999',10);
    if (days < best) localStorage.setItem('lo_best_days', days.toString());
  }
}
function recordLine(){
  const runs = localStorage.getItem('lo_runs')||'0';
  const surv = localStorage.getItem('lo_survived')||'0';
  const best = localStorage.getItem('lo_best_days');
  return 'YOUR LEDGER: ' + runs + ' attempts · ' + surv + ' survived' + (best ? ' · fastest shutdown: ' + best + ' days' : '');
}
