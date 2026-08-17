/* ============================================================
   TIME WARP — game data: characters, eras, clues, dialogues
   ============================================================ */
'use strict';

/* ---- tiny deterministic helpers ---- */
function h(i){ const s=Math.sin(i*127.1+311.7)*43758.5453; return s-Math.floor(s); } // hash 0..1
function clamp(v,a,b){ return v<a?a:(v>b?b:v); }
function lerp(a,b,t){ return a+(b-a)*t; }
function rnd(a,b){ return a+Math.random()*(b-a); }
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

var CFG = {
  W:1280, H:720,
  green:'#2ecc71', cyan:'#22d3ee', violet:'#a78bfa', amber:'#e8b45a', red:'#ff5d6c',
  ink:'#dce6f2', dim:'#8ba0b8'
};

/* ---- characters ---- */
var CHARACTERS = {
  horace: {
    id:'horace', name:'Horace Whitfield', color:'#e8b45a',
    era:'1888 · WHITECHAPEL', role:'Master Horologist',
    quote:'"I built a clock that listens to time itself. When it wept, I knew something was wrong."',
    bio:'A Victorian clockmaker whose experimental chrono-compass first detected the rips in the timeline. Gentle, brilliant, and slightly mad about gears.'
  },
  andromeda: {
    id:'andromeda', name:'Andromeda-7', color:'#22d3ee',
    era:'2150 · NEO-METRO', role:'Curator of the Temporal Archive',
    quote:'"History is my library, Chrono-Agent. Someone has been tearing out the pages."',
    bio:'A sentient archivist android who has catalogued every confirmed timeline for a thousand years. Precise, serene, and quietly alarmed.'
  },
  quantum: {
    id:'quantum', name:'Quantum', color:'#a78bfa',
    era:'THE DRIFT', role:'The Erased One',
    quote:'"I stole the anchors so the wound could not widen. I am the wound, agent. And the only one who can close it."',
    bio:'A chrono-agent removed from every record of existence. He exists only in the space between moments — flickering, guilty, and the key to everything.'
  }
};

/* ---- eras ---- */
var ERAS = {
  lab:    { id:'lab',    name:'Chrono Lab',     sub:'2026 · PRESENT',       accent:'#2ecc71',  swatch:'linear-gradient(180deg,#123522,#07110c)', intro:'HOME. The Chrono Corps lab. Your time machine hums at the center of the room, waiting.' },
  london: { id:'london', name:'Whitechapel',    sub:'1888 · PAST',          accent:'#e8b45a',  swatch:'linear-gradient(180deg,#4a3a1c,#171007)', intro:'LONDON, 1888. Gaslight. Fog. Somewhere below the street, the timeline is bleeding.' },
  metro:  { id:'metro',  name:'Neo-Metro',      sub:'2150 · FUTURE',        accent:'#22d3ee',  swatch:'linear-gradient(180deg,#0e3a4a,#06121a)', intro:'NEO-METRO, 2150. Rain over a hundred spires. The Archive knows what was stolen.' },
  drift:  { id:'drift',  name:'The Drift',      sub:'BETWEEN MOMENTS',      accent:'#a78bfa',  swatch:'linear-gradient(180deg,#2a1e4a,#0d0a1a)', intro:'THE DRIFT. A frozen second, shattered. The floor is a broken clock. Someone is waiting.' }
};
var ERA_ORDER = ['lab','london','metro','drift'];

/* ---- clues (6) ---- */
var CLUES = {
  c1: { id:'c1', era:'london', name:'Horace\'s Note',   eraLabel:'1888 · Whitechapel', accent:'#e8b45a',
        text:'"The Orrery hummed at midnight, then stopped — as if time itself had held its breath. I saw a figure of violet light by the church. It wept, Agent. It knew my name." — H.W.' },
  c2: { id:'c2', era:'london', name:'The Backward Rift', eraLabel:'1888 · Whitechapel', accent:'#e8b45a',
        text:'The rift by St. Anne\'s bleeds violet light and its clock hands spin backwards — 9:41, over and over. Whatever tore the Orrery from its pedestal is not from the future. It is from the END.' },
  c3: { id:'c3', era:'metro',  name:'Andromeda\'s Scan',  eraLabel:'2150 · Neo-Metro',   accent:'#22d3ee',
        text:'"The Memory Crystal\'s final recorded image shows the same violet signature as the 1888 theft. Resonance: 9.41 THz — the Chronophage\'s heartbeat. It feeds on instability, not time itself."' },
  c4: { id:'c4', era:'metro',  name:'Archive Anomaly',   eraLabel:'2150 · Neo-Metro',   accent:'#22d3ee',
        text:'Archive log 9.41: the anomaly predates the oldest record in the vault. It is not from the future. It is from the end of everything — a paradox given hunger.' },
  c5: { id:'c5', era:'drift',  name:'Quantum\'s Confession', eraLabel:'The Drift',      accent:'#a78bfa',
        text:'"I took them. The Orrery. The Crystal. I am the tear in the world, agent — my failed jump cracked the timeline open. I gathered the anchors so the wound could not widen. Only the Key can seal me. Or end me."' },
  c6: { id:'c6', era:'drift',  name:'The Shattered Clock', eraLabel:'The Drift',        accent:'#a78bfa',
        text:'Three times, one wound. The Chronophage was born when Past, Present and Future were forced to touch at once. Return each anchor to its true moment — and the wound closes forever.' }
};

/* ---- artifacts for the final puzzle ---- */
var ARTIFACTS = [
  { id:'orrery',  name:'Celestial Orrery', dest:'london', icon:'☀', swatch:'#4a3a1c' },
  { id:'crystal', name:'Memory Crystal',   dest:'metro',  icon:'◆', swatch:'#0e3a4a' },
  { id:'key',     name:'Chrono Key',       dest:'drift',  icon:'⚿', swatch:'#2a1e4a' }
];
var ARTIFACT_DEST = { orrery:'london', crystal:'metro', key:'drift' };

/* ---- briefing ---- */
var INTRO_LINES = [
  "TRANSMISSION RECEIVED — CHRONO CORPS · EYES ONLY",
  "",
  "Agent. At 09:41:00 UTC the timeline tore. Three anchors of history — an Orrery from 1888, a Memory Crystal from 2150, a Key that exists only between moments — were stolen from their places in a single instant.",
  "",
  "What remains is a wound: a paradox-creature called the CHRONOPHAGE, feeding on the instability. It grows with every hour we hesitate.",
  "",
  "You are the last chrono-agent standing. Three guides will meet you across the eras. Find the six clues. Re-sync the timeline.",
  "",
  "The future is not written, Agent. It is being erased.",
  "— END TRANSMISSION"
];

/* ---- epilogue (end screen) ---- */
var EPILOGUE_LINES = [
  "The Orrery spins again above Whitechapel. Horace stands beneath it, pocket watch open, and for the first time in days it ticks true.",
  "",
  "In Neo-Metro the Archive shelves re-weave themselves, and Andromeda-7 closes her log with a single entry: \"Timeline 09.41 restored. All pages present.\"",
  "",
  "And in the space between moments, the flickering figure finally stops flickering. Quantum is no longer erased. He is simply — here.",
  "",
  "The Chronophage dissolves into the violet it was born from. Somewhere, a clock strikes once. And time, at last, flows forward.",
  "",
  "TIMELINE RESTORED. All clues recovered. All anchors returned."
];

/* ---- dialogues ---- */
var DIALOGUES = {

  horace_1: [
    { who:'horace', text:'Ah — you felt it too, then. The whole street did. My chrono-compass screamed at midnight and I thought the Queen herself had marched through my shop.' },
    { who:'player', text:'Horace, what was taken from you?' },
    { who:'horace', text:'My Celestial Orrery. A machine of brass and starlight — I built it to mirror the heavens. It sat on that pedestal for forty years.' },
    { who:'horace', text:'Then a figure of violet light passed through my door without opening it. It wept, Agent. It lifted the Orrery like a feather and whispered one word: "forgive me."' },
    { who:'player', text:'A violet figure that weeps... that matches the rift by the church.' },
    { who:'horace', text:'Take this note — I scratched it down before my hands stopped shaking. And mind the clock on St. Anne\'s. It\'s been running backwards all evening. Backwards, at 9:41. Nothing good ever came of that hour.' },
    { who:'player', text:'I\'ll find who did this, Horace.' },
    { who:'horace', text:'I believe you, Agent. You have the look of someone who keeps appointments with time itself.' }
  ],
  horace_repeat: [
    { who:'horace', text:'The note is yours, and my Orrery is gone — but the truth of it is out there in the fog. Mind the backward clock, Agent.' }
  ],
  london_rift: [
    { who:'player', text:'The rift... it hums like a tuning fork made of wrongness.' },
    { who:'player', text:'Its hands spin counter-clockwise — 9:41, again and again. The same hour the thefts began. I should record this in my journal.' }
  ],
  london_pedestal: [
    { who:'player', text:'An empty brass pedestal. Dust outlines where a machine of stars once stood. The Orrery left a shadow of itself behind.' }
  ],

  andromeda_1: [
    { who:'andromeda', text:'Welcome to Neo-Metro, chrono-agent. I have been expecting you since approximately 11 seconds before you arrived.' },
    { who:'player', text:'You knew I was coming?' },
    { who:'andromeda', text:'The Archive catalogues every confirmed timeline, Agent. In most of them, you arrive precisely now. In a few — well, we do not speak of those.' },
    { who:'andromeda', text:'What concerns me is this: the Memory Crystal in Vault Seven was removed from the timeline eleven minutes ago. Its final scan shows a violet signature. Resonance, 9.41 terahertz.' },
    { who:'player', text:'9.41 again. The same frequency as the 1888 theft.' },
    { who:'andromeda', text:'Precisely. The Chronophage — that is what my models call it — feeds on instability, not time. Every erased anchor makes it stronger. We are running out of pages to lose.' },
    { who:'player', text:'Who took the Crystal, Andromeda?' },
    { who:'andromeda', text:'The signature matches one being: a chrono-agent scrubbed from every record. The designation the Corps gave him before the scrub was — Quantum.' },
    { who:'player', text:'Quantum... The erased one.' },
    { who:'andromeda', text:'He is the thief. He is also, my models suggest, the only one who knows how to end this. Find him, Agent. He exists where the timelines fray — between the moments.' }
  ],
  andromeda_repeat: [
    { who:'andromeda', text:'The Archive is at your disposal, Agent. Find Quantum. He waits in the space between moments — follow the violet.' }
  ],
  metro_terminal: [
    { who:'player', text:'Archive terminal. Log 9.41 glows in violet — older than the oldest vault. "Not from the future. From the end of everything." I should record this.' }
  ],
  metro_vault: [
    { who:'player', text:'Vault Seven is open. The Crystal\'s case still holds a violet afterimage, like heat off a road. Whatever left with it — it was in a hurry.' }
  ],

  quantum_1: [
    { who:'quantum', text:'You found me. Took you... three eras. Or is it three seconds? Here, they are the same thing.' },
    { who:'player', text:'Quantum — you stole the Orrery and the Crystal. Why?' },
    { who:'quantum', text:'To keep them safe. You think I am the villain — I am the wound, Agent. My last jump cracked the timeline. The Chronophage crawled out of that crack, hungry for anchors.' },
    { who:'player', text:'So you took them before it could.' },
    { who:'quantum', text:'Before it could, yes. I gather them here, in the Drift, where it cannot reach. But the Drift is collapsing, and when it goes — everything goes.' },
    { who:'player', text:'How do we close the wound?' },
    { who:'quantum', text:'Three times, one wound. The Chronophage was born when Past, Present and Future touched at once. Return each anchor to its true moment and the loop closes. The Orrery to 1888. The Crystal to 2150. And me — the Key — to the Drift.' },
    { who:'player', text:'And you? What happens to you when the loop closes?' },
    { who:'quantum', text:'(a long pause) ...I stop being the tear in the world. Maybe I stop being erased. Maybe I just — become part of the story again. I have missed being part of a story, Agent.' },
    { who:'player', text:'Then let\'s write you back into it.' }
  ],
  quantum_repeat: [
    { who:'quantum', text:'The anchors are safe here, but the Drift grows thinner by the moment. Return them, Agent. Orrery to 1888. Crystal to 2150. Key to the Drift. Then — close it.' }
  ],
  drift_clock: [
    { who:'player', text:'A shattered clockface, three times as large as life. Its hands point to three moments at once — past, present, future. "Return each anchor to its true moment." Noted.' }
  ],
  drift_anchors: [
    { who:'player', text:'The three anchors float in a cage of violet light: the Orrery, the Crystal, and the Chrono Key. Quantum has kept them safe. Now they must go home.' }
  ],

  lab_terminal_hint: [
    { who:'player', text:'Lab terminal online. Drift readings are unstable — the rift frequency holds at 9.41 THz. The Time Machine can jump to any unlocked era.' }
  ],
  lab_window: [
    { who:'player', text:'Outside the lab window, the city moves on, unknowing. Somewhere above, a clock ticks. For now.' }
  ],
  lab_radio: [
    { who:'player', text:'The radio crackles with static. Beneath the noise, a whisper in violet: "...return them... orrery... crystal... key... the drift grows thin..."' }
  ]
};

/* ---- hotspots per era ---- */
var HOTSPOTS = {
  lab: [
    { id:'machine',  x:930, y:430, r:150, label:'TIME MACHINE',      icon:'◉', act:'openJump' },
    { id:'terminal', x:330, y:430, r:95,  label:'LAB TERMINAL',      icon:'⌁', act:'openTerminal' },
    { id:'window',   x:1145,y:250, r:110, label:'VIEWPORT',          icon:'◇', act:'dlg:lab_window' },
    { id:'radio',    x:150, y:520, r:70,  label:'CRACKLING RADIO',   icon:'◌', act:'dlg:lab_radio' }
  ],
  london: [
    { id:'horace',  x:350, y:500, r:115, label:'HORACE',             icon:'◉', act:'horaceInteract' },
    { id:'rift',    x:960, y:330, r:95,  label:'THE RIFT',           icon:'◉', act:'dlg:london_rift', clue:'c2' },
    { id:'pedestal',x:620, y:470, r:80,  label:'ORRERY PEDESTAL',    icon:'◌', act:'dlg:london_pedestal' }
  ],
  metro: [
    { id:'andromeda',x:350, y:480, r:115, label:'ANDROMEDA-7',       icon:'◉', act:'andromedaInteract' },
    { id:'terminal', x:800, y:430, r:90,  label:'ARCHIVE TERMINAL',  icon:'⌁', act:'dlg:metro_terminal', clue:'c4' },
    { id:'vault',    x:1080,y:380, r:85,  label:'VAULT SEVEN',       icon:'◇', act:'dlg:metro_vault' }
  ],
  drift: [
    { id:'quantum', x:640, y:400, r:120, label:'QUANTUM',            icon:'◉', act:'quantumInteract' },
    { id:'clock',   x:1040,y:540, r:95,  label:'SHATTERED CLOCK',    icon:'◉', act:'dlg:drift_clock', clue:'c6' },
    { id:'anchors', x:280, y:400, r:90,  label:'THE ANCHORS',        icon:'◌', act:'dlg:drift_anchors' }
  ]
};

/* ---- levels (campaign progression) ---- */
var LEVELS = {
  1: { name:'THE FIRST RIFT',   era:'london', artifact:'orrery',  artifactName:'Celestial Orrery', clueIds:['c1','c2'],
       obj:'Recover the Celestial Orrery',   recoverLine:'The Celestial Orrery hums back to life on its pedestal.',
       doneTitle:'LEVEL 1 COMPLETE', doneSub:'The First Rift is sealed. The Orrery spins again over Whitechapel.' },
  2: { name:'THE ARCHIVE HEIST',era:'metro',  artifact:'crystal', artifactName:'Memory Crystal',   clueIds:['c3','c4'],
       obj:'Recover the Memory Crystal',     recoverLine:'The Memory Crystal reforms inside Vault Seven.',
       doneTitle:'LEVEL 2 COMPLETE', doneSub:'The Archive shelves re-weave. The Crystal is safe — for now.' },
  3: { name:'THE DRIFT',        era:'drift',  artifact:'key',     artifactName:'Chrono Key',        clueIds:['c5','c6'],
       obj:'Recover the Chrono Key',         recoverLine:'The Chrono Key glows cold in Quantum\u2019s hand.',
       doneTitle:'LEVEL 3 COMPLETE', doneSub:'All three anchors are yours. The Chronophage cannot feed.' }
};

/* ---- difficulty presets ---- */
var DIFFS = {
  easy:   { name:'EASY',   marker:1.0,  labels:'always', puzzleHint:true,  hints:'full' },
  medium: { name:'MEDIUM', marker:0.75, labels:'hover',  puzzleHint:false, hints:'era'   },
  hard:   { name:'HARD',   marker:0.45, labels:'hover',  puzzleHint:false, hints:'none'  }
};

/* ---- how many clues before drift unlocks / core unlocks ---- */
var DRIFT_UNLOCK_CLUES = 4;
var CORE_UNLOCK_CLUES = 6;
var TOTAL_ARTIFACTS = 3;
