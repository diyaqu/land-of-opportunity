/* Land of Opportunity — CA restaurant deck v0.1
   Card fields:
   id, m:[first,last] month window, type: letter|scam|postit|statement|invoice|form
   priority: drawn first when eligible
   requires/blockedBy: flag gates
   choices[].fx: {cash,trouble,sanity} or function(state)=>{cash,trouble,sanity,out,sue,carnage}
   legal: good|bad|neutral  (drives stamp color + liability tracking)
   Legal citations are real; in-game dollar amounts are simplified for play. */

const NPC = { barista: 'Marco', server: 'Jenny', cousin: 'Kevin' };

const DECK = [

{ id:'ftb800', m:[1,1], type:'letter', priority:true,
  agency:'STATE OF CALIFORNIA', agencyName:'Franchise Tax Board',
  from:['FRANCHISE TAX BOARD','PO BOX 942857','SACRAMENTO CA'],
  re:'RE: ANNUAL TAX — LIMITED LIABILITY COMPANY\n{SHOP} LLC',
  body:`Dear Taxpayer:\n\nOur records show your limited liability company is subject to the $800 annual minimum franchise tax. Payment is due whether or not your business has income.\n\nWelcome to California.`,
  source:'Real rule: every California LLC owes the $800 annual minimum franchise tax, profitable or not (ftb.ca.gov).',
  choices:[
    { t:'Pay the $800. Apparently existing costs money.', legal:'good', stamp:'PAID',
      fx:{cash:-800,trouble:0,sanity:0},
      out:'The first of many. Every California LLC pays this every single year, profit or not.' },
    { t:'Ignore it. You formed this LLC online; nobody mentioned an $800 toll.', legal:'bad', stamp:'FILED AWAY',
      fx:{cash:0,trouble:1,sanity:0}, set:['ftb_ignored'],
      out:'The FTB does not forget. Penalties and interest are now quietly accruing on a bill you could have paid.' }
  ]},

{ id:'scam', m:[1,2], type:'scam', real:true,
  agencyName:'U.S. Business Compliance Center',
  from:['U.S. BUSINESS COMPLIANCE CENTER','PROCESSING DIVISION','SUITE 400'],
  scamhead:'FINAL NOTICE — CERTIFICATE OF STATUS REQUIRED',
  re:'RE: {SHOP} LLC — RECORD DEFICIENCY',
  body:`Our records indicate {SHOP} LLC has NOT obtained its Certificate of Status. Remit $89.50 within 10 days to avoid administrative consequences.\n\n(A return envelope is enclosed for your convenience.)`,
  source:'Real phenomenon: the CA Secretary of State publishes warnings about misleading "compliance" mailers that target new businesses (sos.ca.gov).',
  choices:[
    { t:'Pay the $89.50. It looks official and you are new here.', legal:'bad', stamp:'PAID',
      fx:{cash:-90,trouble:0,sanity:-1},
      out:'It was junk mail with a flag on it. Real government letters cite code sections, not urgency. The "consequences" never existed.' },
    { t:'Text a photo of it to Sue, the lawyer your supplier recommended.', legal:'good', stamp:'SCAM',
      fx:{cash:0,trouble:0,sanity:1}, set:['sue_used'],
      out:'Sue replies in 30 seconds: scam. The state never sends these.',
      sue:'Frame it. First one’s free. —S' },
    { t:'Trash it. Something about the font.', legal:'good', stamp:'SHREDDED',
      fx:{cash:0,trouble:0,sanity:1},
      out:'Correct instinct. New LLCs get buried in official-looking junk. Real notices cite the code; junk cites the deadline.' }
  ]},

{ id:'permit', m:[1,2], type:'form',
  agency:'CALIFORNIA DEPARTMENT OF TAX AND FEE ADMINISTRATION', agencyName:'CDTFA',
  from:['CDTFA','SELLER’S PERMIT UNIT','SACRAMENTO CA'],
  re:'RE: SELLER’S PERMIT — REQUIRED BEFORE SALES BEGIN',
  body:`Before selling taxable goods, a seller's permit is required.\n\nThe permit itself is free. You will then collect and remit sales tax, forever.`,
  source:'Real rule: a CDTFA seller’s permit is required before making taxable sales in California; the permit is free (cdtfa.ca.gov).',
  choices:[
    { t:'Register now, before opening day.', legal:'good', stamp:'FILED',
      fx:{cash:0,trouble:0,sanity:0},
      out:'Done in an afternoon. Free, like the form says — one of the few things that is.' },
    { t:'Open first. Paperwork is a "later" problem.', legal:'bad', stamp:'SKIPPED',
      fx:{cash:0,trouble:1,sanity:0}, set:['no_permit'],
      out:'You are now selling without a permit. The CDTFA finds out eventually, and back taxes do not evaporate.' }
  ]},

{ id:'hire', m:[3,3], type:'postit', priority:true, real:true,
  from:['(stuck on the register)'],
  body:`cousin ${NPC.cousin} says: my buddy ${NPC.barista} can start TOMORROW. just 1099 him, everyone does it, way cheaper. no paperwork lol`,
  source:'Real rule: California’s ABC test (AB 5, Labor Code §2775) presumes workers are employees; misclassification triggers EDD assessments.',
  choices:[
    { t:`Put ${NPC.barista} on payroll. W-2, withholding, the whole ceremony.`, legal:'good', stamp:'HIRED',
      fx:{cash:-600,trouble:0,sanity:0}, set:['employee','w2'],
      out:'Payroll setup costs money and an afternoon. Boring. Correct.' },
    { t:'1099 him. He’s basically freelance if you squint.', legal:'bad', stamp:'HIRED*',
      fx:{cash:0,trouble:1,sanity:0}, set:['employee','misclass'],
      out:'A barista on your schedule, using your machines, serving your customers is almost never a contractor under the ABC test. This will come up again.' },
    { t:'Cash. Envelope. Friday nights.', legal:'bad', stamp:'OFF THE BOOKS', carnage:6000,
      fx:{cash:300,trouble:2,sanity:0}, set:['employee','cash_pay'],
      out:'Cheapest today. Radioactive later. The EDD treats off-the-books wages as its favorite food group.' }
  ]},

{ id:'foodcard', m:[3,4], type:'form', requires:['employee'],
  agency:'COUNTY ENVIRONMENTAL HEALTH', agencyName:'Food Handler Program',
  from:['COUNTY OF LOS ANGELES','ENVIRONMENTAL HEALTH'],
  re:'RE: FOOD HANDLER CARDS — NEW FOOD FACILITY',
  body:`California requires food employees to obtain a food handler card within 30 days of hire.\n\nYes, there is a card for handling food. Yes, the boba counts.`,
  source:'Real rule: CA Health & Safety Code §113948 — food handler card within 30 days of hire.',
  choices:[
    { t:'Sign everyone up this week.', legal:'good', stamp:'FILED',
      fx:{cash:-120,trouble:0,sanity:0},
      out:`Everyone passes the online course. ${NPC.barista} got 96% and printed his card.` },
    { t:'Skip it. It’s boba, not surgery.', legal:'bad', stamp:'SKIPPED',
      fx:{cash:0,trouble:1,sanity:0}, set:['fh_skip'],
      out:'One more line item for the inspector’s clipboard, later.' }
  ]},

{ id:'wcomp', m:[4,5], type:'letter', priority:true, requires:['employee'], real:true,
  agencyName:'Pacific Coast Insurance Brokerage',
  from:['PACIFIC COAST INSURANCE','COMMERCIAL LINES'],
  re:'RE: WORKERS’ COMPENSATION QUOTE — {SHOP}',
  body:`Quote attached for workers' compensation coverage.\n\nA reminder: in California coverage is mandatory from the first employee, and operating without it is a crime, not a paperwork problem.`,
  source:'Real rule: Labor Code §3700 — workers’ comp is mandatory for every employee; uninsured employers face stop orders and steep penalties (dir.ca.gov).',
  choices:[
    { t:'Buy the policy. Wince at the premium.', legal:'good', stamp:'COVERED',
      fx:{cash:-1800,trouble:0,sanity:0}, set:['wc_ok'],
      out:'Premiums hurt. Stop orders hurt more.' },
    { t:'"We’re a careful family business." Decline.', legal:'bad', stamp:'DECLINED',
      fx:{cash:0,trouble:1,sanity:0}, set:['wc_none'],
      out:'Careful families slip on tapioca too.',
      sue:'This is the one that ends people. —S' }
  ]},

{ id:'meals', m:[5,7], type:'postit', requires:['employee'], real:true,
  from:['(from the counter)'],
  body:`boss — lunch rush is NUTS. when do I actually take my 30 min?? I keep eating behind the register lol — ${NPC.barista}`,
  source:'Real rule: Labor Code §512 — meal period must start before the end of the 5th hour; §226.7 — one extra hour of pay owed per missed break.',
  choices:[
    { t:'Stagger the schedule; bring in a part-timer for coverage.', legal:'good', stamp:'SCHEDULED',
      fx:{cash:-900,trouble:0,sanity:0},
      out:'Coverage costs money. Premium pay costs more, and it never stops accruing.' },
    { t:'"Eat while you work, I’ll toss you a little extra."', legal:'bad', stamp:'NOTED',
      fx:{cash:200,trouble:1,sanity:0}, set:['meal_owed'],
      out:'California does not do vibes. A missed meal break owes one extra hour of pay — every single time it happens.' },
    { t:'"Clock out for lunch, then just… keep an eye on things."', legal:'bad', stamp:'CLOCKED OUT', carnage:4000,
      fx:{cash:400,trouble:2,sanity:0}, set:['meal_fraud'],
      out:'Off-the-clock work is wage theft with extra steps. Time records that lie are evidence that writes itself.' }
  ]},

{ id:'tips', m:[5,8], type:'postit', requires:['employee'],
  from:['(from your self-promoted shift lead)'],
  body:`I basically MANAGE now right? so I should get a cut of the tip jar. like 15%. industry standard. trust me`,
  source:'Real rule: Labor Code §351 — tips are the sole property of employees; employers and their agents may not take a share.',
  choices:[
    { t:'"No. Tips belong to the crew. Full stop."', legal:'good', stamp:'DENIED',
      fx:{cash:0,trouble:0,sanity:-1},
      out:'He sulks for a week and spells your name wrong on cups. The law, however, is unambiguous.' },
    { t:'"Fine, take 15%. Keep the peace."', legal:'bad', stamp:'APPROVED',
      fx:{cash:0,trouble:2,sanity:0}, set:['tip_theft'],
      out:'In California, tips belong to employees — managers and owners cannot take a cut. "Keeping the peace" is now wage theft.' }
  ]},

{ id:'dailyot', m:[5,8], type:'form', requires:['employee'], real:true,
  agencyName:'DRAFT SCHEDULE — WEEK 23',
  from:['(your own clipboard)'],
  body:`${NPC.barista}: MON 10h · TUE 9h · WED off · THU 10h · FRI 11h\nWEEKLY TOTAL: 40\n\ncousin ${NPC.cousin}: "forty hours, zero overtime. genius."`,
  source:'Real rule: Labor Code §510 — overtime is daily in California: over 8 hours in one workday pays time-and-a-half, even at 40 hours a week.',
  choices:[
    { t:'Pay the daily overtime. California counts days, not just weeks.', legal:'good', stamp:'PAID',
      fx:{cash:-700,trouble:0,sanity:0},
      out:'Over 8 in a day is overtime here, full stop. The schedule gets redrawn; the genius gets corrected.' },
    { t:'"It averages to 40. We’re fine."', legal:'bad', stamp:'AVERAGED',
      fx:{cash:300,trouble:2,sanity:0}, set:['ot_owed'],
      out:'Daily overtime does not average away. It accrues quietly, with penalties, in a ledger you don’t keep but the state does.' }
  ]},

{ id:'grade', m:[5,7], type:'form',
  agency:'COUNTY ENVIRONMENTAL HEALTH', agencyName:'Routine Inspection Notice',
  from:['COUNTY ENVIRONMENTAL HEALTH','FOOD FACILITY PROGRAM'],
  re:'RE: ROUTINE INSPECTION — WITHIN 30 DAYS',
  body:`A routine inspection of your food facility will occur within 30 days.\n\nYour letter grade will be posted in the front window. The whole street will see it.`,
  source:'Real practice: LA County and others post letter grades from health inspections in the storefront window (publichealth.lacounty.gov).',
  choices:[
    { t:'Deep clean, fix the cooler seal, drill the crew.', legal:'good', stamp:'A',
      fx:{cash:-900,trouble:0,sanity:1},
      out:'The "A" goes up in the window. Yelp notices. Worth every cent.' },
    { t:'"We’re clean enough. Wing it."', legal:'bad', stamp:'B',
      fx:(s)=>{ const lucky = Math.random()<0.5;
        return lucky
          ? {cash:0,trouble:0,sanity:0,out:'You got the A anyway. You also got lucky, and you know it.'}
          : {cash:0,trouble:0,sanity:-1,set:['bad_grade'],out:'A "B" in the window. In boba economics, a B is a C.'} } }
  ]},

{ id:'harass', m:[6,9], type:'postit', requires:['employee'], real:true,
  from:[`(from ${NPC.server}, your weekend server)`],
  body:`that Tuesday regular keeps making comments and tried to grab my wrist when I brought his order. I hate his table. — ${NPC.server}`,
  source:'Real rule: FEHA — employers must act on known harassment, including by customers; harassment-prevention training is required once you hit 5 employees (SB 1343).',
  choices:[
    { t:`Ban the regular. Back ${NPC.server} completely, in writing.`, legal:'good', stamp:'HANDLED',
      fx:{cash:-300,trouble:0,sanity:1},
      out:`He spent $200 a week. ${NPC.server} stays — along with everyone’s sense that you’re safe to work for. Cheap at the price.` },
    { t:'"He’s harmless. Just swap sections sometimes."', legal:'bad', stamp:'MINIMIZED',
      fx:{cash:0,trouble:2,sanity:-1}, set:['feha'],
      out:'Harassment by customers is still the employer’s problem once you know about it.',
      sue:'"He’s harmless" is what every Exhibit A email says. You knew. That’s the whole case. —S' }
  ]},

{ id:'finalpay', m:[6,9], type:'form', requires:['employee'],
  agencyName:'INCIDENT — 11:47 PM',
  from:['(text message, late)'],
  body:`Your night cook quits mid-shift, leaves the fryer on, and blocks your number.\n\nThe HR question you didn’t know you had: his final paycheck — when is it due?`,
  source:'Real rule: Labor Code §§201–203 — final pay due immediately if fired, within 72 hours if quitting without notice; late pay accrues a day’s wages per day, up to 30 days.',
  choices:[
    { t:'Cut the final check now and track him down to deliver it.', legal:'good', stamp:'PAID',
      fx:{cash:-1100,trouble:0,sanity:0},
      out:'Quit without notice = final wages due within 72 hours. Fired = same day. You beat the clock.' },
    { t:'"He’ll get it with the next normal payroll run."', legal:'bad', stamp:'QUEUED',
      fx:{cash:0,trouble:1,sanity:0}, set:['waiting_time'],
      out:'Late final pay accrues "waiting time penalties" — a full day’s wages per day late, up to 30 days. The most expensive lazy decision in the state.' }
  ]},

{ id:'w2question', m:[6,8], type:'postit', requires:['misclass'], real:true,
  from:[`(from ${NPC.barista})`],
  body:`hey my tax guy is confused, he says I should’ve gotten a W-2?? what do I tell him`,
  source:'Real rule: a signed contractor agreement does not override the ABC test (Labor Code §2775); tax filings routinely surface misclassification.',
  choices:[
    { t:'Fix it. Convert him to W-2, file the corrections, eat the cost.', legal:'good', stamp:'CORRECTED',
      fx:{cash:-1400,trouble:0,sanity:0}, set:['misclass_fixed'], clear:['misclass'],
      out:'Expensive, awkward, and the single best decision available to you. The audit, when it comes, will find a fixed problem instead of a live one.' },
    { t:'"Tell him you’re a contractor. You signed the form, remember?"', legal:'bad', stamp:'REAFFIRMED',
      fx:{cash:0,trouble:1,sanity:0}, set:['misclass_dug'],
      out:'Tax preparers report things. The form he signed means almost nothing under the ABC test.',
      sue:'A signature can’t turn a barista into a vendor. —S' }
  ]},

{ id:'injury_ok', m:[8,10], type:'letter', priority:true, requires:['employee','wc_ok'],
  agencyName:'Urgent Care — Patient Services',
  from:['VALLEY URGENT CARE','BILLING & INSURANCE'],
  re:'RE: WORKPLACE INJURY — INSURANCE INFORMATION REQUESTED',
  body:`${NPC.barista} slipped carrying a 40-lb bag of tapioca and sprained his wrist. He’s okay.\n\nUrgent care wants your workers’ comp carrier information.`,
  source:'Real rule: workplace injuries go through workers’ comp — the system you bought into (dir.ca.gov).',
  choices:[
    { t:'File the claim. This is exactly what the policy is for.', legal:'good', stamp:'FILED',
      fx:{cash:-700,trouble:0,sanity:-1},
      out:`The system does its job. Your premium ticks up at audit time. ${NPC.barista} heals, and tells everyone you handled it right.` }
  ]},

{ id:'injury_none', m:[8,10], type:'letter', priority:true, requires:['employee','wc_none'], real:true,
  agencyName:'Urgent Care — Patient Services',
  from:['VALLEY URGENT CARE','BILLING & INSURANCE'],
  re:'RE: WORKPLACE INJURY — INSURANCE INFORMATION REQUESTED',
  body:`${NPC.barista} slipped carrying a 40-lb bag of tapioca and sprained his wrist. He’s okay. He’s also asking questions.\n\nUrgent care wants insurance information you do not have.`,
  source:'Real rule: Labor Code §§3700/3706 — an uninsured workplace injury means medical costs, stop orders, and personal liability for the owner (dir.ca.gov).',
  choices:[
    { t:'Pay the clinic in cash. Apologize. Start praying.', legal:'bad', stamp:'UNINSURED', carnage:12000,
      fx:{cash:-9000,trouble:3,sanity:-2},
      out:'Uninsured injury: you owe the medical costs, a stop order is on the table, and the state’s uninsured-employer fund will come find you. This is the hole in the boat.',
      sue:'I told you. Stop. Order. —S' },
    { t:'"Tell the clinic it happened off the clock."', legal:'bad', stamp:'FABRICATED', carnage:16000,
      fx:{cash:-2000,trouble:4,sanity:-1},
      out:'Now it’s an uninsured injury plus a fabricated story, in writing, at a clinic. Some holes you dig with a backhoe.' }
  ]},

{ id:'ada', m:[7,10], type:'letter', real:true, cert:true,
  agencyName:'Law Offices of ████████ & Associates',
  from:['LAW OFFICES OF ██████','RE: ADA / UNRUH ACT'],
  re:'RE: DEMAND — ACCESSIBILITY BARRIERS, {SHOP}',
  body:`Our client visited your website and encountered barriers to access in violation of the ADA and California’s Unruh Act.\n\nWe are prepared to litigate. We are also prepared to settle.`,
  source:'Real phenomenon: ADA/Unruh website demand letters target CA small businesses; Unruh statutory damages start at $4,000 per violation (CA Civ. Code §52; ada.gov).',
  choices:[
    { t:'Forward to Sue before replying to anything.', legal:'good', stamp:'LAWYERED',
      fx:{cash:-2200,trouble:0,sanity:-1}, set:['sue_used'],
      out:'Sue negotiates it down, you fix the website for real. Annoying, survivable, extremely common.' },
    { t:'Ignore it. Sounds fake.', legal:'bad', stamp:'IGNORED', carnage:5500,
      fx:{cash:-5500,trouble:2,sanity:-1},
      out:'It was not fake. Unruh statutory damages start at $4,000 per violation, and silence is how small numbers become large ones.' },
    { t:'Pay whatever they ask. Today. Make it stop.', legal:'neutral', stamp:'SETTLED',
      fx:{cash:-4200,trouble:0,sanity:0},
      out:'Paid in full, no negotiation, website still broken. The fastest and most expensive flavor of relief.' }
  ]},

{ id:'qtax', m:[6,8], type:'form',
  agency:'CDTFA', agencyName:'Quarterly Sales Tax Return',
  from:['CDTFA','RETURN PROCESSING'],
  re:'RE: SALES AND USE TAX RETURN — DUE',
  body:`Your quarterly sales tax return is due.\n\nThe portal remembers you even when you forget it.`,
  source:'Real practice: CDTFA quarterly filings; late returns accrue penalties and interest (cdtfa.ca.gov).',
  choices:[
    { t:'File and remit. Watch the number leave.', legal:'good', stamp:'FILED',
      fx:(s)=>{ const extra = s.flags.has('ftb_ignored') ? 1700 : 0;
        return {cash:-(1300+extra),trouble:0,sanity:0,
          out: extra? 'Filed. And the FTB caught up with you while you were in the portal — that ignored $800 is now $2,500 with penalties and interest.' : 'Filed on time. The least dramatic money you will spend all year.'} } },
    { t:'Skip a quarter. Catch up "later."', legal:'bad', stamp:'DEFERRED',
      fx:{cash:0,trouble:1,sanity:0}, set:['tax_skip'],
      out:'Penalties and interest compound quietly. "Later" is the most expensive word in tax.' }
  ]},

{ id:'edd', m:[9,11], type:'letter', priority:true, cert:true, real:true, boss:true,
  agency:'STATE OF CALIFORNIA', agencyName:'Employment Development Department',
  from:['EMPLOYMENT DEVELOPMENT DEPT','TAX BRANCH — AUDIT UNIT','SACRAMENTO CA'],
  stampDoc:'SECOND NOTICE',
  re:'RE: PAYROLL TAX AUDIT — {SHOP} LLC\nAUDITOR ASSIGNED',
  body:`Your account has been selected for a payroll tax audit.\n\nProvide payroll records, time records, 1099/W-2 filings, and proof of workers’ compensation coverage for the period below.\n\nAn auditor has been assigned.`,
  sueNote:'Do NOT reply yet. Call me first. —S',
  source:'Real practice: EDD payroll tax audits examine contractor classification, cash wages, and records; assessments include back taxes and penalties (edd.ca.gov).',
  choices:[
    { t:'Call Sue. Gather every record. Cooperate properly.', legal:'good', stamp:'LAWYERED',
      fx:(s)=>eddDamage(s,1.0,'Sue manages the audit. ') , set:['sue_used'] },
    { t:'Reply yourself. How hard can an audit be.', legal:'bad', stamp:'SELF-REPRESENTED',
      fx:(s)=>eddDamage(s,1.5,'You manage the audit alone, and it shows. ') },
    { t:'Ignore it. Maybe audits expire.', legal:'bad', stamp:'IGNORED',
      fx:(s)=>eddDamage(s,2.0,'Audits do not expire; they escalate. ') }
  ]},

{ id:'bank_q2', m:[4,4], type:'statement',
  agencyName:'First Pacific Bank — Statement', from:['FIRST PACIFIC BANK'],
  source:'Your money, doing what money does.',
  choices:[ { t:'File it. Breathe.', legal:'neutral', stamp:'FILED',
    fx:(s)=>({cash:0,trouble:0,sanity:(s.cash>=18000?1:-1),
      out: s.cash>=18000 ? 'Still standing. The runway is real.' : 'The runway is getting short enough to read the numbers on it.'}) } ]},

{ id:'bank_q3', m:[8,8], type:'statement',
  agencyName:'First Pacific Bank — Statement', from:['FIRST PACIFIC BANK'],
  source:'Your money, doing what money does.',
  choices:[ { t:'File it. Don’t look twice.', legal:'neutral', stamp:'FILED',
    fx:(s)=>({cash:0,trouble:0,sanity:(s.cash>=12000?1:-1),
      out: s.cash>=12000 ? 'Tighter than spring, but alive.' : 'You have started doing the math in your sleep.'}) } ]},

{ id:'yelp', m:[6,9], type:'form', requires:['bad_grade'],
  agencyName:'YELP REVIEW — ★☆☆☆☆',
  from:['(everyone can see this)'],
  body:`"used to LOVE this place but there’s a B in the window now?? what happened. also my straw had a vibe." — Jessica K., Elite 2026`,
  source:'Real phenomenon: letter grades and review platforms move revenue; arguing with reviewers never has.',
  choices:[
    { t:'Reply warmly. Post the fixes you made, with photos.', legal:'good', stamp:'RESPONDED',
      fx:{cash:0,trouble:0,sanity:1},
      out:'You cannot argue with Jessica K. You can only out-polite her. It works, slowly.' },
    { t:'Reply at 1 AM defending the cooler.', legal:'bad', stamp:'POSTED',
      fx:{cash:-400,trouble:0,sanity:-2},
      out:'Screenshot. Shared. Viral — not the good kind. The cooler did not deserve you.' }
  ]},

{ id:'sue_invoice', m:[5,12], type:'invoice', requires:['sue_used'],
  agencyName:'SUE PARK, ESQ. — Attorney at Law',
  from:['SUE PARK, ESQ.','PROFESSIONAL SERVICES'],
  re:'INVOICE NO. 0047 — {SHOP}',
  body:`Professional services rendered: reading your mail before you do something expensive.\n\nAMOUNT DUE: $400.\n\n(You know it’s worth it.)`,
  source:'Real practice: a lawyer who answers texts is a business asset. Pay them on time.',
  choices:[
    { t:'Pay it the same week.', legal:'good', stamp:'PAID',
      fx:{cash:-400,trouble:0,sanity:1},
      out:'Sue answers your texts even faster now. Cheapest insurance you own.' },
    { t:'Let it age 60 days. She’s a friend, basically.', legal:'bad', stamp:'AGED',
      fx:{cash:0,trouble:0,sanity:-1}, set:['sue_mad'],
      out:'Sue still answers. Slower. With more sighs.' }
  ]}
];

/* EDD audit dynamic damage — the boss fight resolves your whole year */
function eddDamage(s, mult, prefix){
  let dmg = 1500, tr = 0, findings = [];
  if (s.flags.has('cash_pay')) { dmg += 12000; tr += 3; findings.push('off-the-books cash wages'); }
  if (s.flags.has('misclass') || s.flags.has('misclass_dug')) { dmg += 6500; tr += 2; findings.push('worker misclassification (ABC test)'); }
  if (s.flags.has('misclass_fixed')) { dmg += 800; findings.push('a corrected misclassification (noted, forgiven-ish)'); }
  if (s.flags.has('meal_owed') || s.flags.has('meal_fraud')) { dmg += 1200; tr += 1; findings.push('meal break premiums never paid'); }
  if (s.flags.has('ot_owed')) { dmg += 1200; tr += 1; findings.push('unpaid daily overtime'); }
  if (s.flags.has('waiting_time')) { dmg += 1200; findings.push('waiting time penalties'); }
  if (s.flags.has('wc_none')) { dmg += 2500; tr += 1; findings.push('no workers’ comp on file'); }
  if (mult >= 2.0) tr += 2; else if (mult > 1.0) tr += 1;
  dmg = Math.round(dmg * mult);
  const out = findings.length
    ? prefix + 'Findings: ' + findings.join('; ') + '. Assessment: $' + dmg.toLocaleString('en-US') + ' in back taxes and penalties.'
    : prefix + 'Clean books. A small assessment for sloppy records: $' + dmg.toLocaleString('en-US') + '. The auditor seems almost disappointed.';
  return {cash:-dmg, trouble:tr, sanity:-1, out, carnage:dmg};
}

const SHOP_NAMES = ['Sunrise Boba','Golden Spoon Diner','Lucky Panda Kitchen','Mama Lin’s Dumplings','Pacific Pearl Tea','Big Sky Noodles','Honest Wok','Two Brothers Pho','Jade Rabbit Café','Sweetwater Bagels'];
