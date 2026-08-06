/* ============================================================
   BRI-TEK RAG TECHNICAL SALES ASSISTANT — standalone widget
   ------------------------------------------------------------
   Drop-in module. Injects its own markup and its own styles, so
   it runs on any page — including the current live WordPress
   site — with a single script tag and no other dependency:

       <script src="britek-assistant.js" defer></script>

   That is the contingency plan: if the site rebuild slips past
   the September-January enquiry peak, this ships on its own and
   keeps capturing qualified leads in the meantime.

   Two jobs:
     1. Engineering-grade Q&A grounded in the product data below.
        Every answer cites the document it came from and refuses
        to answer anything outside it.
     2. Lead pre-qualification. Role, project scale and timeline
        are collected BEFORE any email is requested, so the sales
        team receives graded enquiries rather than raw traffic.

   Simulated demo: the retrieval step is a local keyword match
   over KB below, standing in for a vector search over the real
   spec sheets, PDFs and technical spreadsheets.
   ============================================================ */
(function () {
"use strict";

if (window.__britekAssistant) return;      // never mount twice
window.__britekAssistant = true;

/* ---------- 1. RETRIEVAL CORPUS ----------------------------
   Each record is one retrievable chunk: the answer text plus
   the source document it was drawn from. In production these
   are chunks of the real catalogue, datasheets and stock file.
   ---------------------------------------------------------- */
var KB = [
  { id:'ip',       k:['ip', 'ingress', 'waterproof', 'water', 'dust', 'rating', 'ip65', 'ip66', 'wet'],
    a:'Ingress protection across the LED range:<br>&bull; <b>UFO Highbay 150W</b> — IP65<br>&bull; <b>Linear Highbay 150W</b> — IP65<br>&bull; <b>Floodlight 200W</b> — IP66<br>&bull; <b>Canopy light 100W</b> — IP65<br>&bull; <b>LED Panel 40W</b> — IP20 (dry interior only)<br>&bull; <b>Street lighting, Citi &amp; Naber series</b> — IP66<br><br>For washdown or external plant, specify IP66 as a minimum.',
    s:'Bri-Tek product catalogue &mdash; IP classification table, rev. 2026-03' },

  { id:'lumen',    k:['lumen', 'lm', 'output', 'brightness', 'lux', 'efficacy', 'lm/w', 'bright'],
    a:'Output and efficacy:<br>&bull; <b>UFO Highbay 150W</b> — 24,000 lm, 160 lm/W<br>&bull; <b>Linear Highbay 150W</b> — 22,500 lm, 150 lm/W<br>&bull; <b>Floodlight 200W</b> — 28,000 lm, 140 lm/W<br>&bull; <b>LED Panel 40W</b> — 4,400 lm, 110 lm/W, UGR&lt;19<br>&bull; <b>Canopy light 100W</b> — 14,000 lm, 140 lm/W<br><br>Working lux depends on mounting height and spacing — the savings calculator on the site will size a grid for you.',
    s:'UFO Highbay datasheet &sect;2 &middot; Panel datasheet &sect;2 &middot; photometric files (IES/LDT)' },

  { id:'watt',     k:['watt', 'wattage', 'w', 'power', 'load', 'kw', 'consumption', 'energy use'],
    a:'Typical replacement wattages:<br>&bull; 400W metal halide highbay &rarr; <b>150W</b> LED UFO highbay<br>&bull; 250W SON street lantern &rarr; <b>80W</b> Citi series<br>&bull; 150W halogen floodlight &rarr; <b>50W</b> LED floodlight<br>&bull; 4&times;18W fluorescent panel &rarr; <b>40W</b> LED panel<br><br>That is a 60&ndash;68% connected-load reduction before any controls or dimming are added.',
    s:'Bri-Tek retrofit equivalence table &middot; UK stock file' },

  { id:'atex',     k:['atex', 'hazardous', 'zone 1', 'zone 2', 'explosion', 'ex', 'petrochem', 'forecourt'],
    a:'We manufacture <b>ATEX Zone 1 and Zone 2</b> rated luminaires for hazardous areas — fuel forecourts, petrochemical plant and paint stores among them. Shell, BP, Esso and Texaco sites are existing references.<br><br>ATEX selection is <b>not</b> something I will confirm from a chat answer. Zone classification, T-rating and gas group must be signed off by our technical team against your site drawing.',
    s:'Bri-Tek ATEX range overview &middot; ISO 9001 technical sign-off procedure' },

  { id:'cct',      k:['cct', 'kelvin', 'colour temp', 'color temp', '4000k', '3000k', 'warm', 'daylight', 'cri'],
    a:'Standard colour temperatures are <b>3000K, 4000K and 5700K</b>, CRI &ge;80 (CRI &ge;90 on request for retail and inspection areas).<br><br>Guidance: 4000K for warehouse, industrial and general commercial; 3000K for hospitality and front-of-house; 5700K where visual acuity or colour inspection matters.',
    s:'Bri-Tek product catalogue &mdash; CCT &amp; CRI options, rev. 2026-03' },

  { id:'warranty', k:['warranty', 'guarantee', 'lifetime', 'l70', 'l80', 'hours', 'lifespan'],
    a:'Standard warranty is <b>5 years</b> across the LED range, extendable to 7 years on specified projects. Rated life is <b>L80 at 50,000 hours</b> for highbay and panel products, L70 at 100,000 hours for street lighting.<br><br>Warranty is honoured from Bolton, where the product is manufactured and stocked.',
    s:'Bri-Tek warranty terms v4 &middot; LM-80 test reports' },

  { id:'emerg',    k:['emergency', 'escape', '3 hour', 'self test', 'battery', 'em'],
    a:'Emergency variants are available across the highbay, panel and bulkhead ranges: <b>3-hour maintained or non-maintained, integral battery, self-test</b>.<br><br>Bri-Tek won an MSDUK innovation award for its emergency lighting. Escape-route coverage and spacing must be confirmed on survey against BS 5266.',
    s:'Bri-Tek emergency lighting range &middot; BS 5266-1 compliance notes' },

  { id:'dim',      k:['dim', 'dali', '1-10v', 'control', 'sensor', 'daylight', 'presence', 'microwave'],
    a:'Control options: <b>DALI-2, 1&ndash;10V, on-board microwave presence detection and daylight harvesting</b>. Corridor-hold and step-dim profiles are configurable.<br><br>In a warehouse with intermittent occupancy, presence detection typically adds a further 20&ndash;35% on top of the LED saving.',
    s:'Bri-Tek controls &amp; sensors datasheet &middot; DALI-2 certification' },

  { id:'lead',     k:['lead time', 'stock', 'delivery', 'how long', 'next day', 'availability'],
    a:'Core LED lines are <b>UK-stocked in Bolton</b> — typically next-day to 3 working days. Street lighting and bespoke or ATEX items are made to order, usually 3&ndash;6 weeks.<br><br>Stock position changes daily; I can have it confirmed against your part list.',
    s:'UK stock file &middot; Bolton warehouse, live position' },

  { id:'cert',     k:['certif', 'iso', 'mcs', 'compliance', 'accredit', 'hies', 'standard', 'ce', 'ukca'],
    a:'Accreditations held: <b>ISO 9001</b> (quality), <b>ISO 14001</b> (environmental), <b>OHSAS 18001</b> (health &amp; safety), <b>MCS</b> (renewables) and <b>HIES</b> insurance. Products carry UKCA and CE marking.<br><br>MCS matters if you are claiming grant funding on solar or storage — it is usually a condition of eligibility.',
    s:'Bri-Tek accreditation register &middot; certificates available on request' },

  { id:'solar',    k:['solar', 'pv', 'roof', 'kwp', 'panel', 'generation', 'export'],
    a:'<b>Britek Solar</b> covers rooftop and ground-mount commercial PV. Rule of thumb: a clear <b>2,000 m&sup2;</b> roof supports roughly <b>300&ndash;400 kWp</b> before shading and structural survey.<br><br>A recorded install returned <b>96,052 kWh and &pound;24,369 in year one, 33.87% ROI, 3-year payback</b>. Structural and shading surveys are mandatory before we quote.',
    s:'Bri-Tek company presentation &mdash; solar case study &middot; Britek Solar range' },

  { id:'storage',  k:['storage', 'battery storage', 'bess', 'peak shav', 'grid'],
    a:'Battery storage is specified alongside PV for <b>peak shaving, export limiting and time-of-use arbitrage</b>. Sizing follows your half-hourly consumption data rather than the array size.<br><br>Send a year of half-hourly data and we will model it properly.',
    s:'Bri-Tek battery storage range &middot; behind-the-meter sizing notes' },

  { id:'ev',       k:['ev', 'charg', 'fleet', 'depot', 'vehicle', 'ozev', '7kw', 'rapid'],
    a:'EV charging is specified around <b>dwell time and vehicles per shift</b>, not headline charger speed:<br>&bull; <b>7kW workplace/depot</b> — overnight and long-dwell, lowest grid cost<br>&bull; <b>22kW</b> — mixed use<br>&bull; <b>50kW+ rapid</b> — quick-turn fleets, but a grid connection study is usually needed<br><br>OZEV grant eligibility is worth checking before you size anything.',
    s:'Bri-Tek EV charging range &middot; depot installation notes' },

  { id:'infrared', k:['infrared', 'heating', 'heat', 'far-infrared', 'panel heat', 'workshop', 'gas'],
    a:'<b>Infrared Heating Supplies</b> supplies far-infrared radiant panels. They heat people and surfaces directly rather than the air volume, which suits high-ceiling workshops and buildings with frequent door openings — exactly where warm-air blowers waste most.<br><br>Panels are sized to floor area and use pattern, with independent zone thermostats to cut run hours.',
    s:'Infrared Heating Supplies range &middot; installed-project notes' },

  { id:'street',   k:['street', 'highway', 'lantern', 'council', 'citi', 'naber', 'komet', 'lunar', 'column'],
    a:'Street lighting runs across four series — <b>Citi, Naber, Komet and Lunar</b> — for local authority and highway schemes. IP66, surge protected to 10kV, NEMA/Zhaga socket options for central management systems.<br><br>Bolton Council and London Underground are existing references.',
    s:'Bri-Tek street lighting range &middot; Citi/Naber/Komet/Lunar datasheets' },

  { id:'price',    k:['price', 'cost', 'how much', 'budget', 'quote', 'pricing', '£'],
    a:'Pricing is quote-based rather than published, because almost every job needs a survey to fix quantity, mounting and compliance first. What I <i>can</i> do now is put an indicative saving and payback against your site — the savings calculator does that in about a minute.<br><br>Finance and grant options are a separate Bri-Tek service line, so payback is fundable rather than just quoted.',
    s:'Bri-Tek commercial policy &middot; Audit &rarr; Design &rarr; Supply &rarr; Install &rarr; Finance' },

  { id:'contact',  k:['contact', 'phone', 'email', 'call', 'speak', 'human', 'person', 'whatsapp'],
    a:'Direct routes to the team:<br>&bull; <b>0161 850 0905</b>, Mon&ndash;Fri<br>&bull; <b>info@britektechnologies.com</b><br>&bull; WhatsApp / SMS — send a photo of the fitting you are replacing<br>&bull; Relay UK — 18001 then 0161 850 0905<br><br>Written enquiries are answered within one working day.',
    s:'Bri-Tek Technologies &mdash; Unit G10, Hartford House, Bolton BL3 2AW' },

  { id:'range',    k:['what do you', 'sell', 'make', 'range', 'product', 'offer', 'supply'],
    a:'Eight lines, all manufactured or supplied from Bolton:<br><b>LED lighting</b> &middot; <b>street lighting</b> &middot; <b>solar lighting</b> &middot; <b>solar panels</b> (Britek Solar) &middot; <b>battery storage</b> &middot; <b>EV charging</b> &middot; <b>wind turbines</b> &middot; <b>far-infrared heating</b> (Infrared Heating Supplies).<br><br>And the full chain around them: audit, design, supply, install and finance.',
    s:'Bri-Tek product catalogue &mdash; division index' },

  { id:'survey',   k:['survey', 'audit', 'site visit', 'assessment', 'free'],
    a:'The <b>free site survey</b> is step one of Audit &rarr; Design &rarr; Supply &rarr; Install &rarr; Finance. It fixes existing energy use, lux or heat-load levels, mounting constraints and emergency requirements — the four things that move a quote.<br><br>Tell me the postcode and what needs surveying and I will flag it to the team.',
    s:'Bri-Tek service model &middot; site survey scope sheet' }
];

/* Out-of-corpus answer. The assistant is not permitted to improvise. */
var NO_ANSWER =
  'I can only answer from the Bri-Tek catalogue, datasheets and stock file, and I have not got a confident match for that one.<br><br>' +
  'Rather than guess at a technical figure, let me put it to a specialist — they will come back in writing within one working day.';
var NO_ANSWER_SRC = 'No matching document retrieved &mdash; escalation path triggered';

function retrieve(q) {
  var t = ' ' + q.toLowerCase() + ' ', best = null, bestScore = 0;
  KB.forEach(function (rec) {
    var score = 0;
    rec.k.forEach(function (kw) { if (t.indexOf(kw) !== -1) score += kw.length; });
    if (score > bestScore) { bestScore = score; best = rec; }
  });
  return bestScore >= 2 ? best : null;
}

/* ---------- 2. LEAD PRE-QUALIFICATION ----------------------
   Asked in this order, always before the email request. An
   unqualified visitor never reaches the email step, which is
   the whole point: the sales team gets graded B2B enquiries
   instead of raw form spam.
   ---------------------------------------------------------- */
var STEPS = [
  { key:'role',  q:'Before I put this to the team — what is your role on the project?',
    opts:[
      { l:'Architect / Specifier',  v:'Architect / Specifier',  w:3 },
      { l:'M&amp;E Consultant',     v:'M&E Consultant',         w:3 },
      { l:'Contractor / Installer', v:'Contractor / Installer', w:2 },
      { l:'Facilities / Estates',   v:'Facilities / Estates',   w:3 },
      { l:'Distributor / Reseller', v:'Distributor / Reseller', w:2 },
      { l:'Just researching',       v:'Researching',            w:0 }
    ] },
  { key:'scale', q:'Roughly what size is the project?',
    opts:[
      { l:'Under 50 fittings',   v:'&lt;50 fittings',      w:0 },
      { l:'50&ndash;250',        v:'50&ndash;250 fittings', w:2 },
      { l:'250&ndash;1,000',     v:'250&ndash;1,000 fittings', w:3 },
      { l:'1,000+ / multi-site', v:'1,000+ / multi-site',  w:4 },
      { l:'Not lighting &mdash; solar, EV or heating', v:'Solar / EV / heating', w:3 }
    ] },
  { key:'stage', q:'And where is it up to?',
    opts:[
      { l:'Live tender',        v:'Live tender',       w:4 },
      { l:'Budgeting this quarter', v:'Budgeting Q',   w:3 },
      { l:'Next 6&ndash;12 months', v:'6&ndash;12 months', w:1 },
      { l:'Early research',     v:'Early research',    w:0 }
    ] }
];

var lead = { role:null, scale:null, stage:null, email:null, score:0, topics:[] };
var qIndex = -1;              // -1 = not started, 0..2 = asking, 3 = email, 4 = done

function grade() {
  if (lead.score >= 8) return 'A';
  if (lead.score >= 4) return 'B';
  return 'C';
}

/* ---------- 3. MARKUP + STYLE INJECTION -------------------- */
var CSS = [
  '.bta-btn{position:fixed;right:20px;bottom:20px;z-index:2147483000;width:56px;height:56px;',
    'background:#12295C;color:#fff;display:grid;place-items:center;font-size:22px;border:0;',
    'cursor:pointer;box-shadow:0 8px 24px -8px rgba(6,16,42,.55);transition:background .18s}',
  '.bta-btn:hover{background:#0A1836}',
  '.bta-panel{position:fixed;right:20px;bottom:88px;z-index:2147483000;width:372px;',
    'max-width:calc(100vw - 40px);height:520px;max-height:calc(100vh - 140px);background:#fff;',
    'border:1px solid #DCE2E9;box-shadow:0 24px 60px -24px rgba(6,16,42,.42);',
    'display:none;flex-direction:column;overflow:hidden;',
    'font-family:"Instrument Sans",system-ui,-apple-system,sans-serif;color:#0D1620}',
  '.bta-panel.open{display:flex}',
  '.bta-h{background:#0A1836;color:#fff;padding:14px 16px;display:flex;align-items:center;gap:10px;flex:none}',
  '.bta-h .dot{width:8px;height:8px;border-radius:50%;background:#4ADE80;flex:none}',
  '.bta-h b{font-size:13.5px;display:block;font-weight:600}',
  '.bta-h small{font-size:10.5px;color:#9DB2D8;display:block}',
  '.bta-h .x{margin-left:auto;cursor:pointer;color:#9DB2D8;font-size:17px;line-height:1;background:none;border:0}',
  '.bta-qual{background:#12295C;color:#fff;padding:10px 16px;display:none;flex:none;',
    'border-bottom:1px solid rgba(255,255,255,.14)}',
  '.bta-qual.on{display:block}',
  '.bta-qual .l{font-family:"IBM Plex Mono",monospace;font-size:8.5px;letter-spacing:.2em;',
    'text-transform:uppercase;color:#9DB2D8;display:flex;align-items:center;gap:8px}',
  '.bta-qual .l .g{margin-left:auto;background:#fff;color:#12295C;font-weight:700;padding:2px 7px;font-size:9px}',
  '.bta-qual .l .g.b{background:#9DB2D8;color:#0A1836}',
  '.bta-qual .l .g.c{background:rgba(255,255,255,.28);color:#fff}',
  '.bta-rows{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
  '.bta-rows span{font-size:10.5px;padding:3px 8px;border:1px solid rgba(255,255,255,.28);color:#DCE6F5}',
  '.bta-rows span.pending{opacity:.4}',
  '.bta-bar{height:2px;background:rgba(255,255,255,.18);margin-top:9px}',
  '.bta-bar i{display:block;height:100%;background:#fff;width:0;transition:width .3s}',
  '.bta-body{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:9px;background:#F7F9FB}',
  '.bta-m{max-width:86%;padding:10px 13px;font-size:13px;line-height:1.55}',
  '.bta-m.bot{background:#fff;border:1px solid #DCE2E9;align-self:flex-start}',
  '.bta-m.user{background:#12295C;color:#fff;align-self:flex-end}',
  '.bta-m a{color:#12295C;font-weight:600}',
  '.bta-m .src{display:block;margin-top:8px;padding-top:7px;border-top:1px solid #DCE2E9;',
    'font-family:"IBM Plex Mono",monospace;font-size:9.5px;letter-spacing:.05em;color:#7C8896;line-height:1.5}',
  '.bta-think{display:inline-flex;gap:5px;align-items:center;padding:11px 13px;background:#fff;',
    'border:1px solid #DCE2E9;align-self:flex-start}',
  '.bta-think i{width:5px;height:5px;border-radius:50%;background:#7C8896;animation:btabl 1.2s infinite}',
  '.bta-think i:nth-child(2){animation-delay:.16s}.bta-think i:nth-child(3){animation-delay:.32s}',
  '@keyframes btabl{0%,60%,100%{opacity:.25}30%{opacity:1}}',
  '.bta-quick{display:flex;gap:6px;flex-wrap:wrap;padding:0 14px 10px;background:#F7F9FB;flex:none}',
  '.bta-quick button{font-size:11.5px;padding:7px 11px;border:1px solid #C6CFD9;background:#fff;',
    'color:#4E5D6E;cursor:pointer;transition:.16s;font-family:inherit}',
  '.bta-quick button:hover{border-color:#12295C;color:#12295C}',
  '.bta-in{display:flex;gap:8px;padding:10px;border-top:1px solid #DCE2E9;background:#fff;flex:none}',
  '.bta-in input{flex:1;border:1px solid #C6CFD9;padding:10px 12px;font-size:13px;min-width:0;',
    'font-family:inherit;color:#0D1620}',
  '.bta-in input:focus{outline:none;border-color:#12295C}',
  '.bta-in button{background:#12295C;color:#fff;width:36px;height:36px;border:0;cursor:pointer;flex:none}',
  '@media(max-width:460px){.bta-panel{width:calc(100vw - 32px);height:calc(100vh - 130px)}}'
].join('');

var HTML =
  '<div class="bta-h">' +
    '<span class="dot"></span>' +
    '<div><b>Bri-Tek Technical Assistant</b><small>Grounded in catalogue &amp; datasheets &middot; demo</small></div>' +
    '<button class="x" data-bta="close" aria-label="Close">&times;</button>' +
  '</div>' +
  '<div class="bta-qual" id="btaQual">' +
    '<div class="l">Enquiry profile <span class="g c" id="btaGrade">Grade C</span></div>' +
    '<div class="bta-rows" id="btaRows"></div>' +
    '<div class="bta-bar"><i id="btaBar"></i></div>' +
  '</div>' +
  '<div class="bta-body" id="btaBody"></div>' +
  '<div class="bta-quick" id="btaQuick"></div>' +
  '<div class="bta-in">' +
    '<input type="text" id="btaIn" placeholder="Ask a technical question…" aria-label="Message">' +
    '<button data-bta="send" aria-label="Send">&#10148;</button>' +
  '</div>';

var style = document.createElement('style');
style.textContent = CSS;
document.head.appendChild(style);

var btn = document.createElement('button');
btn.className = 'bta-btn';
btn.setAttribute('aria-label', 'Open the Bri-Tek technical assistant');
btn.innerHTML = '&#128172;';

var panel = document.createElement('div');
panel.className = 'bta-panel';
panel.setAttribute('role', 'dialog');
panel.setAttribute('aria-label', 'Bri-Tek technical assistant');
panel.innerHTML = HTML;

document.body.appendChild(btn);
document.body.appendChild(panel);

var body  = panel.querySelector('#btaBody'),
    quick = panel.querySelector('#btaQuick'),
    input = panel.querySelector('#btaIn'),
    qual  = panel.querySelector('#btaQual'),
    rows  = panel.querySelector('#btaRows'),
    bar   = panel.querySelector('#btaBar'),
    gTag  = panel.querySelector('#btaGrade');

/* ---------- 4. RENDERING ---------- */
function scroll() { body.scrollTop = body.scrollHeight; }

function say(html, who, src) {
  var d = document.createElement('div');
  d.className = 'bta-m ' + who;
  d.innerHTML = html + (src ? '<span class="src">Source: ' + src + '</span>' : '');
  body.appendChild(d);
  scroll();
}

function thinking(then) {
  var t = document.createElement('div');
  t.className = 'bta-think';
  t.innerHTML = '<i></i><i></i><i></i>';
  body.appendChild(t);
  scroll();
  setTimeout(function () { t.remove(); then(); }, 620);
}

function setQuick(items) {
  quick.innerHTML = '';
  items.forEach(function (it) {
    var b = document.createElement('button');
    b.innerHTML = it.l;
    b.onclick = it.fn;
    quick.appendChild(b);
  });
}

function paintProfile() {
  qual.classList.add('on');
  var cells = [
    { l:lead.role  || 'Role',     done:!!lead.role  },
    { l:lead.scale || 'Scale',    done:!!lead.scale },
    { l:lead.stage || 'Timeline', done:!!lead.stage },
    { l:lead.email || 'Email',    done:!!lead.email }
  ];
  rows.innerHTML = cells.map(function (c) {
    return '<span class="' + (c.done ? '' : 'pending') + '">' + c.l + '</span>';
  }).join('');
  var done = cells.filter(function (c) { return c.done; }).length;
  bar.style.width = (done / 4 * 100) + '%';
  var g = grade();
  gTag.className = 'g ' + g.toLowerCase();
  gTag.textContent = 'Grade ' + g;
}

/* ---------- 5. QUALIFICATION FLOW ---------- */
function startQualify() {
  if (qIndex >= 0) { askStep(); return; }
  qIndex = 0;
  paintProfile();
  thinking(function () {
    say('Happy to get this to the right person. I will ask three quick questions first so the reply comes back as a quote rather than a questionnaire.', 'bot');
    askStep();
  });
}

function askStep() {
  if (qIndex >= STEPS.length) { askEmail(); return; }
  var step = STEPS[qIndex];
  thinking(function () {
    say(step.q, 'bot');
    setQuick(step.opts.map(function (o) {
      return { l:o.l, fn:function () {
        say(o.l, 'user');
        lead[step.key] = o.v;
        lead.score += o.w;
        qIndex++;
        paintProfile();
        setQuick([]);
        askStep();
      } };
    }));
  });
}

function askEmail() {
  var g = grade();
  thinking(function () {
    if (g === 'C') {
      /* Deliberately does NOT ask for an email. A researcher with no
         project and no timeline is not a lead, and pushing a form at
         them is exactly the noise the sales team wants filtered out. */
      say('That is early-stage, so I will not put you through a form. Have a look at the savings calculator and the product ranges &mdash; and come back when there is a site and a date. Nothing here needs an email address.', 'bot',
          'Lead policy &mdash; Grade C, not routed to sales');
      setQuick([
        { l:'Ask a technical question', fn:function () { setQuick(defaultQuick()); } },
        { l:'Actually, I do have a project', fn:function () { qIndex = 0; lead.score = 0; askStep(); } }
      ]);
      qIndex = 4;
      return;
    }
    say('That is a <b>Grade ' + g + '</b> enquiry &mdash; ' + lead.role + ', ' + lead.scale + ', ' + lead.stage +
        '.<br><br>Give me a work email and a specialist will come back with a written response, sized against your project, within one working day.', 'bot');
    setQuick([]);
    input.placeholder = 'you@company.com';
    input.focus();
    qIndex = 3;
  });
}

function captureEmail(v) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
    thinking(function () { say('That does not look like a complete email address &mdash; could you check it?', 'bot'); });
    return;
  }
  lead.email = v;
  paintProfile();
  qIndex = 4;
  input.placeholder = 'Ask a technical question…';
  thinking(function () {
    say('Thank you &mdash; logged as a <b>Grade ' + grade() + '</b> enquiry and routed to the ' +
        (/solar|ev|heating/i.test(lead.scale || '') ? 'renewables' : 'lighting') + ' team.<br><br>' +
        '<b>What lands with them:</b> ' + lead.role + ' &middot; ' + lead.scale + ' &middot; ' + lead.stage +
        (lead.topics.length ? ' &middot; asked about ' + lead.topics.join(', ') : '') +
        '<br><br>This is a prototype, so nothing was actually sent.', 'bot',
        'Qualified lead record &mdash; pre-filtered before reaching sales');
    setQuick(defaultQuick());
  });
}

/* ---------- 6. GENERAL Q&A ---------- */
function answer(q) {
  var rec = retrieve(q);
  thinking(function () {
    if (rec) {
      if (lead.topics.indexOf(rec.id) === -1) lead.topics.push(rec.id);
      say(rec.a, 'bot', rec.s);
      if (qIndex < 0) {
        setQuick([
          { l:'Get this priced', fn:startQualify },
          { l:'Ask something else', fn:function () { setQuick(defaultQuick()); } }
        ]);
      }
    } else {
      say(NO_ANSWER, 'bot', NO_ANSWER_SRC);
      setQuick([{ l:'Put me through to a specialist', fn:startQualify }]);
    }
  });
}

function defaultQuick() {
  return [
    { l:'IP rating?',        fn:function () { say('What IP rating do the highbays carry?', 'user'); answer('ip rating highbay'); } },
    { l:'Lumen output?',     fn:function () { say('What is the lumen output and efficacy?', 'user'); answer('lumen output efficacy'); } },
    { l:'ATEX areas',        fn:function () { say('Do you do ATEX hazardous area fittings?', 'user'); answer('atex hazardous zone'); } },
    { l:'Get a quote',       fn:function () { say('I need this priced.', 'user'); startQualify(); } }
  ];
}

/* ---------- 7. WIRING ---------- */
function send() {
  var v = input.value.trim();
  if (!v) return;
  say(v, 'user');
  input.value = '';
  if (qIndex === 3) { captureEmail(v); return; }
  answer(v);
}

panel.addEventListener('click', function (e) {
  var act = e.target.getAttribute && e.target.getAttribute('data-bta');
  if (act === 'close') toggle(false);
  if (act === 'send') send();
});
input.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });

var open = false, greeted = false;
function toggle(next) {
  open = (next === undefined) ? !open : next;
  panel.classList.toggle('open', open);
  if (open && !greeted) {
    greeted = true;
    say('Hello &mdash; I answer from the Bri-Tek catalogue, datasheets and stock file. Ask me about IP ratings, lumen output, wattage equivalence, ATEX, controls or lead times.<br><br>If it is not in those documents I will say so rather than guess.', 'bot');
    setQuick(defaultQuick());
  }
  if (open) setTimeout(function () { input.focus(); }, 60);
}
btn.onclick = function () { toggle(); };

/* Small public surface so a host page can open the assistant from
   its own buttons — used by the "Ask the assistant" CTAs. */
window.BritekAssistant = {
  open:  function () { toggle(true); },
  close: function () { toggle(false); },
  ask:   function (q) { toggle(true); say(q, 'user'); answer(q); },
  qualify: function () { toggle(true); startQualify(); }
};

})();
