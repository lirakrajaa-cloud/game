/* ============================================================
   TIME WARP — game engine
   ============================================================ */
'use strict';

function qs(id){ return document.getElementById(id); }

var S = {
  screen:'title', era:'lab', t:0,
  clues:{}, seen:{}, puzzle:{}, ending:false,
  hover:null, dlg:null, warp:null, puzzleSel:null,
  dossiersShown:false, briefDone:false,
  diff:'medium', level:1, recovered:{}
};

var SAVE_KEY='tw_save_v1';
var $ = qs;

/* ---------- canvas refs ---------- */
var tcv=$('title-canvas'), tctx=tcv.getContext('2d');
var cv=$('scene-canvas'), ctx=cv.getContext('2d');
var wov=$('warp-overlay'), wctx=wov.getContext('2d');
var ecv=$('end-canvas'), ectx=ecv.getContext('2d');
var dpcv=$('dlg-portrait'), dpctx=dpcv.getContext('2d');
wov.width=1280; wov.height=720;

/* ---------- character images (real full-body art) ---------- */
var CHAR_IMGS={ horace:null, andromeda:null, quantum:null };
function loadCharImages(){
  ['horace','andromeda','quantum'].forEach(function(id){
    var im=new Image();
    im.onload=function(){ CHAR_IMGS[id]=im; };
    im.src='img/'+id+'.png';
  });
}

/* ---------- character voices (mp3) ---------- */
var VOICES={};
function ensureVoice(id){
  if(!VOICES[id]){
    try{
      VOICES[id]=new Audio('audio/'+id+'.mp3');
      VOICES[id].volume=0.9;
      VOICES[id].preload='auto';
    }catch(e){ VOICES[id]=null; }
  }
  return VOICES[id];
}
function playVoice(id){
  var a=ensureVoice(id);
  if(!a) return;
  try{
    if(AudioSys.isMuted()) return;
    a.currentTime=0;
    var p=a.play();
    if(p&&p.catch) p.catch(function(){});
  }catch(e){}
}
function stopVoice(id){
  var a=VOICES[id];
  if(a){ try{ a.pause(); }catch(e){} }
}
function stopAllVoices(){
  for(var k in VOICES) stopVoice(k);
}

/* ---------- save / load ---------- */
function loadSave(){
  try{
    var raw=localStorage.getItem(SAVE_KEY);
    if(raw){ var d=JSON.parse(raw); S.clues=d.clues||{}; S.seen=d.seen||{}; S.puzzle=d.puzzle||{}; S.ending=!!d.ending; S.diff=d.diff||'medium'; S.level=clamp(d.level||1,1,3); S.recovered=d.recovered||{}; }
  }catch(e){}
}
function save(){
  try{ localStorage.setItem(SAVE_KEY, JSON.stringify({clues:S.clues,seen:S.seen,puzzle:S.puzzle,ending:S.ending,diff:S.diff,level:S.level,recovered:S.recovered})); }catch(e){}
}
function resetSave(){
  try{ localStorage.removeItem(SAVE_KEY); }catch(e){}
  S.clues={}; S.seen={}; S.puzzle={}; S.ending=false; S.puzzleSel=null; S.recovered={}; S.level=1;
}
function clueCount(){ var n=0; for(var k in S.clues) n++; return n; }

/* ---------- difficulty / level helpers ---------- */
function setDiff(d){
  S.diff=d; save();
  document.querySelectorAll('.diff-btn').forEach(function(b){ b.classList.toggle('sel',b.getAttribute('data-diff')===d); });
}
function diffMeta(){ return DIFFS[S.diff]||DIFFS.medium; }
function levelData(){ return LEVELS[S.level]||LEVELS[1]; }
function levelCluesFound(){ var L=levelData(), n=0; for(var i=0;i<L.clueIds.length;i++){ if(S.clues[L.clueIds[i]]) n++; } return n; }
function levelCluesTotal(){ return levelData().clueIds.length; }
function levelRecoveryReady(){ return !S.recovered[levelData().artifact] && levelCluesFound()>=levelCluesTotal(); }
function allRecovered(){ for(var i=0;i<ARTIFACTS.length;i++){ if(!S.recovered[ARTIFACTS[i].id]) return false; } return true; }
function eraLocked(id){
  if(id==='lab') return false;
  var L=levelData();
  if(id===L.era) return false;
  return true;
}

/* ---------- screens ---------- */
function showScreen(id){
  document.querySelectorAll('.screen').forEach(function(s){ s.classList.remove('active'); });
  $('screen-'+id).classList.add('active');
  S.screen=id;
}

/* ---------- toast ---------- */
var toastTimer=null;
function toast(msg,warn){
  var el=$('toast');
  el.textContent=msg;
  el.classList.toggle('warn',!!warn);
  el.classList.add('show');
  if(toastTimer) clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){ el.classList.remove('show'); },3400);
}

/* ---------- typewriter ---------- */
function typewriter(el,lines,onDone,speed){
  var full=lines.join('\n'), i=0;
  el.innerHTML='';
  function tick(){
    if(i<full.length){
      i+=2;
      el.innerHTML=full.slice(0,i).replace(/\n/g,'<br>')+'<span class="cur"></span>';
      setTimeout(tick,speed||28);
    }else{
      el.innerHTML=full.replace(/\n/g,'<br>');
      if(onDone) onDone();
    }
  }
  tick();
  return function skip(){ if(i<full.length){ i=full.length; el.innerHTML=full.replace(/\n/g,'<br>'); if(onDone) onDone(); } };
}

/* ---------- audio ---------- */
var AudioSys=(function(){
  var actx=null, master=null, amb=null, muted=false;
  function init(){
    if(actx) return;
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return;
    actx=new AC();
    master=actx.createGain(); master.gain.value=0.5; master.connect(actx.destination);
  }
  function tone(freq,type,gain,dur,when,slideTo){
    if(!actx) return;
    var t0=when||actx.currentTime;
    var o=actx.createOscillator(), g=actx.createGain();
    o.type=type||'sine'; o.frequency.setValueAtTime(freq,t0);
    if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo,t0+dur);
    g.gain.setValueAtTime(0.0001,t0);
    g.gain.exponentialRampToValueAtTime(gain,t0+0.02);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0+dur+0.05);
  }
  function noiseBurst(dur,freqFrom,freqTo,gain){
    if(!actx) return;
    var t0=actx.currentTime;
    var len=Math.floor(actx.sampleRate*dur);
    var buf=actx.createBuffer(1,len,actx.sampleRate), ch=buf.getChannelData(0);
    for(var i=0;i<len;i++) ch[i]=Math.random()*2-1;
    var src=actx.createBufferSource(); src.buffer=buf;
    var f=actx.createBiquadFilter(); f.type='bandpass'; f.frequency.setValueAtTime(freqFrom,t0);
    f.frequency.exponentialRampToValueAtTime(freqTo,t0+dur); f.Q.value=1.2;
    var g=actx.createGain(); g.gain.setValueAtTime(gain,t0);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0);
  }
  function stopAmb(){
    if(amb){
      try{ if(amb.el){ amb.el.pause(); amb.el.currentTime=0; } }catch(e){}
      try{ if(amb.timer) clearInterval(amb.timer); amb.gain.gain.cancelScheduledValues(actx.currentTime); amb.gain.gain.linearRampToValueAtTime(0,actx.currentTime+0.25); }catch(e){}
      setTimeout(function(){ try{ amb.nodes.forEach(function(n){ try{n.disconnect();}catch(e){} }); }catch(e){} },350);
      amb=null;
    }
  }
  function startAmb(era){
    if(!actx||muted){ if(amb) return; return; }
    stopAmb();
    var g=actx.createGain(); g.gain.value=0; g.connect(master);
    var nodes=[g];
    if(era==='lab'){ nodes.push(tone(55,'sine',0.02,8)); nodes.push(tone(110.5,'sine',0.007,8)); }
    else if(era==='london'){
      // distant gunfire loop as the Whitechapel background sound
      var la=null;
      try{
        la=new Audio('audio/london_amb.mp3');
        la.loop=true; la.volume=0.3; la.preload='auto';
        var lp=la.play(); if(lp&&lp.catch) lp.catch(function(){});
      }catch(e){}
      amb={gain:g,nodes:nodes,el:la,timer:null};
      g.gain.linearRampToValueAtTime(1,actx.currentTime+1.2);
      return;
    }
    else if(era==='metro'){
      nodes.push(tone(220,'sine',0.009,8)); nodes.push(tone(220.7,'sine',0.006,8));
      amb={gain:g,nodes:nodes,timer:setInterval(function(){ tone(1500,'sine',0.0035,0.4); },1300)};
      g.gain.linearRampToValueAtTime(1,actx.currentTime+1);
      return;
    }
    else if(era==='drift'){
      var f=actx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=280;
      var o=actx.createOscillator(); o.type='sawtooth'; o.frequency.value=38;
      var og=actx.createGain(); og.gain.value=0.012;
      o.connect(f); f.connect(og); og.connect(g); o.start();
      nodes.push(o,f,og);
      amb={gain:g,nodes:nodes,timer:setInterval(function(){ if(Math.random()<0.5) tone(300+Math.random()*700,'square',0.004,0.09); },900)};
      g.gain.linearRampToValueAtTime(1,actx.currentTime+1.5);
      return;
    }
    else{
      amb={gain:g,nodes:nodes};
    }
    g.gain.linearRampToValueAtTime(1,actx.currentTime+1);
  }
  function whoosh(){ if(!actx) return; noiseBurst(1.4,300,3200,0.5); tone(120,'sine',0.05,1.4,undefined,900); }
  function blip(f){ tone(f||520,'sine',0.06,0.18); }
  function chime(){ tone(523,'sine',0.07,1.2); setTimeout(function(){ tone(659,'sine',0.06,1.3); },180); setTimeout(function(){ tone(784,'sine',0.05,1.6); },360); }
  function setMuted(m){ muted=m; if(master) master.gain.value=m?0:0.5; if(amb&&amb.el){ try{ if(m){ amb.el.pause(); } else { var p=amb.el.play(); if(p&&p.catch) p.catch(function(){}); } }catch(e){} } }
  function isMuted(){ return muted; }
  return {init:init,startAmb:startAmb,stopAmb:stopAmb,whoosh:whoosh,blip:blip,chime:chime,setMuted:setMuted,isMuted:isMuted};
})();

/* ---------- era UI ---------- */
function updateEraUI(){
  var e=ERAS[S.era];
  $('era-name').textContent=e.name.toUpperCase();
  $('era-sub').textContent=e.sub;
  $('era-name').style.color=e.accent;
  var L=levelData(), dm=diffMeta();
  $('level-pill').textContent='LVL '+S.level;
  $('diff-pill').textContent=dm.name;
  // objective
  var n=levelCluesFound(), tot=levelCluesTotal();
  if(S.recovered[L.artifact]) $('objective').innerHTML='OBJECTIVE: <b>'+L.artifactName.toUpperCase()+' RECOVERED</b> — proceed to the Lab';
  else if(n>=tot) $('objective').innerHTML='OBJECTIVE: <b>'+L.obj.toUpperCase()+'</b> — it has materialized!';
  else $('objective').innerHTML='OBJECTIVE: '+L.obj+' — clues <b>'+n+'/'+tot+'</b>';
  $('clue-count').textContent=n+'/'+tot;
  // hint bar (difficulty-aware)
  var hints={
    lab:{full:'Use the <b>TIME MACHINE</b> to reach '+ERAS[L.era].name+' · <b>J</b> journal · <b>T</b> jump',era:'Use the <b>TIME MACHINE</b> · <b>J</b> journal',none:'Use the <b>TIME MACHINE</b>'},
    london:{full:'Talk to <b>HORACE</b> by his shop · the rift by St. Anne\u2019s runs backward',era:'Find the clues in <b>Whitechapel</b>',none:''},
    metro:{full:'<b>ANDROMEDA-7</b> waits under the Archive canopy · check the Archive terminal',era:'Find the clues in <b>Neo-Metro</b>',none:''},
    drift:{full:'<b>QUANTUM</b> holds the answer · the shattered clock shows the way',era:'Find the clues in <b>The Drift</b>',none:''}
  };
  var hk=hints[S.era]||hints.lab;
  var hintText=dm.hints==='full'?hk.full:(dm.hints==='era'?hk.era:hk.none);
  $('hint-bar').innerHTML=hintText||'&nbsp;';
  AudioSys.startAmb(S.era);
}

/* ---------- time machine (jump) ---------- */
function openJump(){
  var grid=$('jump-grid');
  var cards=ERA_ORDER.map(function(id){
    var e=ERAS[id];
    var locked=eraLocked(id);
    var lockTag='';
    if(locked){
      var lv=1; for(var k in LEVELS){ if(LEVELS[k].era===id) lv=parseInt(k,10); }
      lockTag='🔒 LOCKED — COMPLETE LEVEL '+(lv-1);
    }else if(id!=='lab'){
      lockTag='LEVEL '+S.level;
    }
    return '<div class="era-card'+(locked?' locked':'')+'" onclick="jumpTo(\''+id+'\')" style="--ec:'+e.accent+';--ec2:'+e.swatch+'">'+
      (lockTag?'<div class="lock-tag">'+lockTag+'</div>':'')+
      '<div class="swatch" style="background:'+e.swatch+'"></div>'+
      '<h3>'+e.name+'</h3><div class="era-sub">'+e.sub+'</div>'+
      '<p>'+e.intro+'</p></div>';
  }).join('');
  grid.innerHTML=cards;
  $('jump-veil').classList.add('open');
}
function jumpTo(id){
  if(eraLocked(id)){ toast('That era is sealed — complete the current level first.',true); return; }
  closeVeils();
  if(id===S.era){ toast('You are already here.'); return; }
  playWarp(ERAS[S.era].accent,ERAS[id].accent,function(){
    S.era=id;
    updateEraUI();
    if(!S.seen['intro_'+id]){
      S.seen['intro_'+id]=true; save();
      toast(ERAS[id].intro);
      AudioSys.whoosh();
    }
  });
}

/* ---------- lab terminal ---------- */
function recoveredCount(){ var n=0; for(var i=0;i<ARTIFACTS.length;i++){ if(S.recovered[ARTIFACTS[i].id]) n++; } return n; }
function openTerminal(){
  var L=levelData();
  var lines=[
    'CHRONO CORPS // SECURE LINK v9.41',
    '> DRIFT READINGS ...... <span class="warn">UNSTABLE</span>',
    '> RIFT SIGNATURE ...... VIOLET — 9.41 THz',
    '> LEVEL ............... <span class="hl">'+S.level+' · '+L.name+'</span>',
    '> DIFFICULTY .......... '+(S.diff||'medium').toUpperCase(),
    '> CLUES (LEVEL) ....... <span class="hl">'+levelCluesFound()+' / '+levelCluesTotal()+'</span>',
    '> ANCHORS RECOVERED ... '+(recoveredCount()+' / 3')
  ];
  ARTIFACTS.forEach(function(a){
    var st=S.recovered[a.id]?'<span class="hl">OK</span>':'<span class="warn">MISSING</span>';
    lines.push('>   · '+a.name+' ...... '+st);
  });
  if(allRecovered()) lines.push('> TIMELINE CORE ..... <span class="hl">READY — INITIALIZE WHEN PREPARED</span>');
  else lines.push('> HINT: Recover all three anchors to initialize the Timeline Core.');
  $('term-body').innerHTML=lines.join('\n');
  $('term-core').style.display=allRecovered()?'inline-flex':'none';
  $('term-veil').classList.add('open');
}

/* ---------- dialogue ---------- */
function dlgMeta(who){
  if(who==='player') return {name:'YOU',color:'#2ecc71',glitch:false};
  if(who==='system') return {name:'TRANSMISSION',color:'#8ba0b8',glitch:false};
  var c=CHARACTERS[who];
  return {name:c.name.toUpperCase(),color:c.color,glitch:who==='quantum'};
}
function openDialogue(key,onDone){
  var lines=DIALOGUES[key];
  if(!lines) return;
  S.dlg={lines:lines,idx:0,chars:0,onDone:onDone||null,key:key};
  $('dialogue-panel').classList.add('open');
  renderDlgLine();
}
function renderDlgLine(){
  var l=S.dlg.lines[S.dlg.idx];
  var m=dlgMeta(l.who);
  var nameEl=$('dlg-name');
  nameEl.textContent=m.name;
  nameEl.style.color=m.color;
  nameEl.classList.toggle('glitchy',!!m.glitch);
  S.dlg.chars=0;
  // characters speak with their own voice
  if(l.who==='horace'||l.who==='andromeda'||l.who==='quantum') playVoice(l.who);
  else stopAllVoices();
}
function dlgTick(dt){
  if(!S.dlg) return;
  var l=S.dlg.lines[S.dlg.idx];
  S.dlg.chars+=dt*46;
  var shown=Math.floor(S.dlg.chars);
  var el=$('dlg-text');
  if(shown<l.text.length){
    el.innerHTML=l.text.slice(0,shown)+'<span class="cur"></span>';
  }else{
    el.innerHTML=l.text;
  }
}
function dlgAdvance(){
  if(!S.dlg) return;
  var l=S.dlg.lines[S.dlg.idx];
  if(Math.floor(S.dlg.chars)<l.text.length){ S.dlg.chars=l.text.length; return; }
  S.dlg.idx++;
  if(S.dlg.idx>=S.dlg.lines.length){
    stopAllVoices();
    var cb=S.dlg.onDone;
    S.dlg=null;
    $('dialogue-panel').classList.remove('open');
    if(cb) cb();
    return;
  }
  renderDlgLine();
}

/* ---------- clues ---------- */
function awardClue(cid){
  if(S.clues[cid]) return;
  S.clues[cid]=true;
  var c=CLUES[cid];
  var L=levelData();
  save();
  AudioSys.blip(620);
  toast('CLUE RECOVERED — '+c.name+' ('+levelCluesFound()+'/'+levelCluesTotal()+')');
  updateEraUI();
  renderJournal();
  if(levelRecoveryReady()){
    setTimeout(function(){
      toast('The '+L.artifactName+' has materialized — recover it in '+ERAS[L.era].name+'!');
      AudioSys.chime();
    },1100);
  }
}

/* ---------- artifact recovery (level completion) ---------- */
function recoverSpotId(era){ return {london:'pedestal', metro:'vault', drift:'anchors'}[era]||''; }
function recoverArtifact(){
  var L=levelData();
  if(S.recovered[L.artifact]) return;
  S.recovered[L.artifact]=true;
  save();
  AudioSys.chime();
  toast(L.artifactName+' recovered!');
  updateEraUI();
  renderJournal();
  setTimeout(function(){
    $('lvl-done-title').textContent=L.doneTitle;
    $('lvl-done-sub').textContent=L.doneSub;
    $('level-veil').classList.add('open');
  },1000);
}
function continueLevel(){
  $('level-veil').classList.remove('open');
  if(S.level<3){
    S.level++;
    save();
    var L=levelData();
    playWarp(ERAS[S.era].accent,'#2ecc71',function(){
      S.era='lab';
      updateEraUI();
      toast('LEVEL '+S.level+' UNLOCKED — '+L.name+' · '+ERAS[L.era].name);
      AudioSys.chime();
    });
  }else{
    playWarp(ERAS[S.era].accent,'#2ecc71',function(){
      S.era='lab';
      updateEraUI();
      toast('ALL ANCHORS RECOVERED — INITIALIZE TIMELINE CORE at the Lab Terminal');
      AudioSys.chime();
    });
  }
}

/* ---------- journal ---------- */
function renderJournal(){
  $('jrn-count-b').textContent=clueCount()+'/6';
  var html='';
  var order=['c1','c2','c3','c4','c5','c6'];
  order.forEach(function(id){
    var c=CLUES[id];
    if(S.clues[id]){
      html+='<div class="clue-item" style="--era:'+c.accent+'"><div class="cl-head"><span class="cl-era">'+c.eraLabel+'</span></div><div style="font-size:13px;font-weight:800;margin:4px 0 2px">'+c.name+'</div><div class="cl-text">'+c.text+'</div></div>';
    }else{
      html+='<div class="clue-locked"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>Clue sealed — investigate '+c.eraLabel+'</div>';
    }
  });
  $('jrn-list').innerHTML=html;
}

/* ---------- core puzzle ---------- */
function initCore(){
  if(!allRecovered()){ toast('Recover all three anchors first.',true); return; }
  $('core-veil').classList.add('open');
  renderCore();
}
function renderCore(){
  var dm=diffMeta();
  var chips='';
  ARTIFACTS.forEach(function(a){
    var placed=!!S.puzzle[a.id];
    var st=placed?'RETURNED':(dm.puzzleHint?('→ '+ERAS[ARTIFACT_DEST[a.id]].name):'ANCHOR');
    chips+='<div class="chip'+(S.puzzleSel===a.id?' sel':'')+(placed?' placed':'')+'" onclick="pickArt(\''+a.id+'\')" style="--ec2:'+a.swatch+'">'+
      '<div class="icon" style="background:'+a.swatch+'">'+a.icon+'</div>'+
      '<div class="nm">'+a.name+'</div>'+
      '<div class="st">'+st+'</div></div>';
  });
  $('core-art').innerHTML=chips;
  var slots=[{id:'london',label:'1888 · PAST'},{id:'metro',label:'2150 · FUTURE'},{id:'drift',label:'THE DRIFT'}];
  var html='';
  slots.forEach(function(sl){
    var artId=null;
    for(var k in S.puzzle){ if(S.puzzle[k]===sl.id) artId=k; }
    var a=null;
    if(artId){ for(var i=0;i<ARTIFACTS.length;i++){ if(ARTIFACTS[i].id===artId) a=ARTIFACTS[i]; } }
    html+='<div class="core-slot'+(artId?' fused':'')+(S.shakeSlot===sl.id?' shake':'')+'" onclick="dropArt(\''+sl.id+'\')">'+
      '<div class="slot-era">'+sl.label+'</div>'+
      '<div class="slot-name'+(artId?'':' empty')+'">'+(a?a.name:'— return anchor —')+'</div></div>';
  });
  $('core-slots').innerHTML=html;
}
function pickArt(id){
  if(S.puzzle[id]) return;
  S.puzzleSel=(S.puzzleSel===id)?null:id;
  renderCore();
}
function allPlaced(){
  for(var i=0;i<ARTIFACTS.length;i++){ if(!S.puzzle[ARTIFACTS[i].id]) return false; }
  return true;
}
function dropArt(slotId){
  if(!S.puzzleSel){ shakeSlot(slotId); toast('Select an anchor first.',true); return; }
  var id=S.puzzleSel;
  if(S.puzzle[id]){ S.puzzleSel=null; renderCore(); return; }
  var a=null;
  for(var i=0;i<ARTIFACTS.length;i++){ if(ARTIFACTS[i].id===id) a=ARTIFACTS[i]; }
  if(ARTIFACT_DEST[id]===slotId){
    S.puzzle[id]=slotId;
    S.puzzleSel=null;
    AudioSys.blip(660);
    toast(a.name+' returned to its moment.');
    renderCore();
    if(allPlaced()) setTimeout(finishCore,1100);
  }else{
    S.puzzleSel=null;
    AudioSys.blip(140);
    toast('The timeline rejects that pairing.',true);
    S.shakeSlot=slotId;
    renderCore();
    setTimeout(function(){ S.shakeSlot=null; },460);
  }
}
function finishCore(){
  $('core-veil').classList.remove('open');
  AudioSys.stopAmb();
  playWarp('#a78bfa','#2ecc71',function(){
    showScreen('end');
    S.ending=true; save();
    var skip=typewriter($('end-text'),EPILOGUE_LINES,function(){},26);
    $('end-text').onclick=skip;
  });
}

/* ---------- warp transition ---------- */
function playWarp(from,to,cb){
  if(S.warp){ var old=S.warp; S.warp=null; if(old.cb) old.cb(); }
  var parts=[];
  for(var i=0;i<60;i++){
    parts.push({a:Math.random()*Math.PI*2,r:100+Math.random()*460,s:1.5+Math.random()*3.5,a2:0.3+Math.random()*0.6,c:Math.random()<0.5?from:to});
  }
  S.warp={t:0,dur:1.45,from:from,to:to,cb:cb,parts:parts,spin:0};
  wov.classList.add('active');
  AudioSys.whoosh();
}
function updateWarp(dt){
  if(!S.warp) return;
  S.warp.t+=dt;
  S.warp.spin+=dt*6;
  var p=S.warp;
  drawWarpFrame(wctx,p,p.from,p.to);
  if(p.t>=p.dur){
    S.warp=null;
    wov.classList.remove('active');
    wctx.clearRect(0,0,1280,720);
    if(p.cb) p.cb();
  }
}

/* ---------- hotspot interaction ---------- */
function interact(hp){
  var a=hp.act;
  // artifact recovery takes priority when the level is ready
  if(levelRecoveryReady()&&S.era===levelData().era&&hp.id===recoverSpotId(S.era)){
    AudioSys.blip(660); recoverArtifact(); return;
  }
  // already-recovered anchor spots read as restored
  var spotArt={pedestal:'orrery', vault:'crystal', anchors:'key'};
  if(spotArt[hp.id]&&S.recovered[spotArt[hp.id]]){
    toast('The anchor rests in its place — the timeline holds.');
    return;
  }
  if(a==='openJump'){ AudioSys.blip(440); openJump(); }
  else if(a==='openTerminal'){ AudioSys.blip(440); openTerminal(); }
  else if(a==='horaceInteract'){
    if(S.seen['horace_1']) openDialogue('horace_repeat');
    else openDialogue('horace_1',function(){ awardClue('c1'); });
  }
  else if(a==='andromedaInteract'){
    if(S.seen['andromeda_1']) openDialogue('andromeda_repeat');
    else openDialogue('andromeda_1',function(){ awardClue('c3'); });
  }
  else if(a==='quantumInteract'){
    if(S.seen['quantum_1']) openDialogue('quantum_repeat');
    else openDialogue('quantum_1',function(){ awardClue('c5'); });
  }
  else if(a.indexOf('dlg:')===0){
    var key=a.slice(4);
    openDialogue(key,function(){ if(hp.clue) awardClue(hp.clue); });
  }
}
function canvasPoint(e){
  var r=cv.getBoundingClientRect();
  var lx=(e.clientX-r.left)*(1280/r.width);
  var ly=(e.clientY-r.top)*(720/r.height);
  return {x:lx,y:ly};
}
function findHotspot(px,py){
  var hs=HOTSPOTS[S.era]||[];
  for(var i=hs.length-1;i>=0;i--){
    var hp=hs[i];
    var d=Math.hypot(px-hp.x,py-hp.y);
    if(d<hp.r) return hp;
  }
  return null;
}

/* ---------- briefing ---------- */
function startBriefing(){
  var done=false;
  typewriter($('brief-text'),INTRO_LINES,function(){ showDossiers(); },20);
  $('btn-brief-go').onclick=function(){ enterGame(); };
}
function showDossiers(){
  if(S.dossiersShown) return;
  S.dossiersShown=true;
  var grid=$('dossier-grid');
  grid.style.display='grid';
  var order=['horace','andromeda','quantum'];
  grid.innerHTML=order.map(function(id){
    var c=CHARACTERS[id];
    return '<div class="dossier" style="--accent:'+c.color+'">'+
      '<canvas class="portrait" id="dos-'+id+'" width="220" height="220"></canvas>'+
      '<h3>'+c.name+'</h3><div class="role">'+c.role+'</div><p>'+c.bio+'</p>'+
      '<p style="margin-top:8px;color:'+c.color+';font-style:italic">'+c.quote+'</p></div>';
  }).join('');
  $('btn-brief-go').style.display='inline-flex';
}
function drawDossiers(){
  ['horace','andromeda','quantum'].forEach(function(id){
    var el=$( 'dos-'+id );
    if(!el) return;
    var c=el.getContext('2d');
    drawPortrait(id,c,220,220,S.t);
  });
}

/* ---------- input ---------- */
function initInput(){
  cv.addEventListener('mousedown',function(e){
    if(S.warp) return;
    if(S.dlg){ return; }
    if(document.querySelector('.modal-veil.open')) return;
    var p=canvasPoint(e);
    var hp=findHotspot(p.x,p.y);
    if(hp){ interact(hp); }
  });
  cv.addEventListener('mousemove',function(e){
    if(S.warp||S.dlg) return;
    var p=canvasPoint(e);
    var hp=findHotspot(p.x,p.y);
    S.hover=hp?hp.id:null;
    cv.style.cursor=hp?'pointer':'default';
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){
      if(document.querySelector('.modal-veil.open')){ closeVeils(); return; }
      if($('journal-panel').classList.contains('open')){ $('journal-panel').classList.remove('open'); return; }
      if(S.dlg){ stopAllVoices(); S.dlg=null; $('dialogue-panel').classList.remove('open'); return; }
      if(S.screen==='briefing'&&!S.briefDone){ skipBriefing(); }
      return;
    }
    if(e.key==='j'||e.key==='J'){ toggleJournal(); }
    if(e.key==='t'||e.key==='T'){ if(S.screen==='game'&&!S.warp) openJump(); }
    if((e.key===' '||e.key==='Enter')&&S.dlg){ e.preventDefault(); dlgAdvance(); }
  });
  $('dlg-box').addEventListener('click',function(){ if(S.dlg) dlgAdvance(); });
  $('btn-journal').addEventListener('click',toggleJournal);
  $('jrn-close').addEventListener('click',function(){ $('journal-panel').classList.remove('open'); });
  $('btn-jump').addEventListener('click',function(){ if(S.screen==='game'&&!S.warp) openJump(); });
  $('btn-mute').addEventListener('click',function(){
    var m=!AudioSys.isMuted();
    AudioSys.setMuted(m);
    $('ico-sound').outerHTML=m
      ?'<svg id="ico-sound" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M16 9l6 6M22 9l-6 6"/></svg>'
      :'<svg id="ico-sound" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  });
  $('term-close').addEventListener('click',function(){ $('term-veil').classList.remove('open'); });
  $('term-core').addEventListener('click',function(){ $('term-veil').classList.remove('open'); initCore(); });
  $('lvl-done-go').addEventListener('click',continueLevel);
  $('core-close').addEventListener('click',function(){ $('core-veil').classList.remove('open'); S.puzzleSel=null; });
  document.querySelectorAll('.modal-veil').forEach(function(v){
    v.addEventListener('mousedown',function(e){ if(e.target===v) v.classList.remove('open'); });
  });
  $('btn-restart').addEventListener('click',function(){
    resetSave();
    S.era='lab'; S.hover=null; S.dlg=null; S.dossiersShown=false; S.briefDone=false;
    $('journal-panel').classList.remove('open');
    AudioSys.stopAmb();
    showScreen('title');
  });
  $('btn-start').addEventListener('click',function(){
    AudioSys.init();
    showScreen('briefing');
    startBriefing();
  });
  document.addEventListener('click',function(e){
    if(S.screen==='title'&&e.target.id!=='btn-start'){ AudioSys.init(); showScreen('briefing'); startBriefing(); }
  });
}
function closeVeils(){
  document.querySelectorAll('.modal-veil.open').forEach(function(v){ v.classList.remove('open'); });
  S.puzzleSel=null;
}
function toggleJournal(){
  if(S.screen!=='game') return;
  var p=$('journal-panel');
  if(p.classList.contains('open')) p.classList.remove('open');
  else{ renderJournal(); p.classList.add('open'); }
}
function skipBriefing(){
  S.briefDone=true;
  showDossiers();
  $('btn-brief-go').style.display='inline-flex';
}
function enterGame(){
  AudioSys.startAmb('lab');
  showScreen('game');
  S.era='lab';
  updateEraUI();
  if(!S.seen['intro_lab']){
    S.seen['intro_lab']=true; save();
    toast(ERAS.lab.intro);
  }
}

/* ---------- main loop ---------- */
var last=performance.now();
function loop(now){
  var dt=Math.min((now-last)/1000,0.05);
  last=now;
  S.t+=dt;
  var t=S.t;
  if(S.screen==='title'){
    drawTitle(tctx,t,tcv.width,tcv.height);
  }else if(S.screen==='briefing'){
    if(S.dossiersShown) drawDossiers();
  }else if(S.screen==='game'){
    drawScene(S.era,ctx,t);
    drawHotspots(ctx,S.era,t,S.hover);
    if(S.dlg){ dlgTick(dt); drawPortrait(S.dlg.lines[S.dlg.idx].who,dpctx,148,148,t); }
    if(S.warp) updateWarp(dt);
  }else if(S.screen==='end'){
    drawEnd(ectx,t,ecv.width,ecv.height);
  }
  requestAnimationFrame(loop);
}

/* ---------- boot ---------- */
loadSave();
loadCharImages();
document.querySelectorAll('.diff-btn').forEach(function(b){ b.classList.toggle('sel',b.getAttribute('data-diff')===S.diff); });
initInput();
requestAnimationFrame(loop);
