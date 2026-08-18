/* ============================================================
   TIME WARP — canvas drawing: scenes, characters, effects
   Logical space: 1280 x 720
   ============================================================ */
'use strict';

function rr(ctx,x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}

function glowDot(ctx,x,y,r,color,alpha){
  ctx.save(); ctx.globalAlpha=alpha; ctx.shadowColor=color; ctx.shadowBlur=r*3;
  ctx.fillStyle=color; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); ctx.restore();
}

function drawGear(ctx,x,y,r,teeth,rot,color){
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot);
  ctx.fillStyle=color;
  ctx.beginPath();
  for(var i=0;i<teeth*2;i++){
    var a=i*Math.PI/teeth, rr2=i%2===0?r:r*0.72;
    var px=Math.cos(a)*rr2, py=Math.sin(a)*rr2;
    if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.55)';
  ctx.beginPath(); ctx.arc(0,0,r*0.38,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.arc(0,0,r*0.38,0,Math.PI*2); ctx.stroke();
  ctx.restore();
}

function drawClockFace(ctx,x,y,r,handA,handB,opts){
  opts=opts||{};
  ctx.save(); ctx.translate(x,y);
  ctx.fillStyle=opts.fill||'#0e141d'; ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle=opts.rim||'#c9a55c'; ctx.lineWidth=Math.max(2,r*0.06); ctx.stroke();
  ctx.fillStyle=opts.tick||'#dce6f2';
  for(var i=0;i<12;i++){
    var a=i*Math.PI/6 - Math.PI/2;
    ctx.save(); ctx.rotate(a);
    ctx.fillRect(r*0.78,-1.5,r*0.13,3);
    ctx.restore();
  }
  ctx.strokeStyle=opts.hand||'#0d1117'; ctx.lineCap='round';
  ctx.lineWidth=r*0.09; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(handA)*r*0.5,Math.sin(handA)*r*0.5); ctx.stroke();
  ctx.lineWidth=r*0.06; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(handB)*r*0.75,Math.sin(handB)*r*0.75); ctx.stroke();
  ctx.fillStyle=opts.cap||'#c9a55c'; ctx.beginPath(); ctx.arc(0,0,r*0.09,0,Math.PI*2); ctx.fill();
  ctx.restore();
}

/* ================= CHARACTERS (full body) ================= */
function drawChar(kind,ctx,x,y,s,t){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  if(kind==='horace') charHorace(ctx,t);
  else if(kind==='andromeda') charAndromeda(ctx,t);
  else if(kind==='quantum') charQuantum(ctx,t);
  ctx.restore();
}

/* ---- real character art: full-body sprite (falls back to canvas art) ---- */
function drawCharSprite(kind,ctx,x,y,h,t){
  var im=(typeof CHAR_IMGS!=='undefined')?CHAR_IMGS[kind]:null;
  if(im&&im.complete&&im.naturalWidth>0){
    var w=h*im.width/im.height;
    var bob=Math.sin(t*(kind==='andromeda'?2.2:1.6))*2;
    ctx.save();
    // ground shadow
    ctx.save(); ctx.globalAlpha=.32; ctx.fillStyle='#000';
    ctx.beginPath(); ctx.ellipse(x,y+3,w*0.40,h*0.045,0,0,Math.PI*2); ctx.fill(); ctx.restore();
    // soft era-colored glow behind the figure so they pop from the dark
    ctx.save(); ctx.globalAlpha=0.10+0.05*Math.sin(t*1.3);
    ctx.fillStyle=CHARACTERS[kind].color;
    ctx.beginPath(); ctx.ellipse(x,y-h*0.52,w*0.72,h*0.85,0,0,Math.PI*2); ctx.fill(); ctx.restore();
    ctx.drawImage(im,x-w/2,y-h+bob,w,h);
    ctx.restore();
  }else{
    drawChar(kind,ctx,x,y,h/190,t);
  }
}

function charHorace(ctx,t){
  var bob=Math.sin(t*1.6)*1.2, sway=Math.sin(t*0.9)*0.02;
  var check=((t+0.6)%5)<0.9; // every 5s checks pocket watch
  var armLift=check?Math.sin(((t+0.6)%5)/0.9*Math.PI)*0.9:0.25;
  ctx.translate(0,bob); ctx.rotate(sway);
  // shadow
  ctx.save(); ctx.globalAlpha=.35; ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(0,96,44,10,0,0,Math.PI*2); ctx.fill(); ctx.restore();
  // legs
  ctx.fillStyle='#2b2a33';
  rr(ctx,-17,48,15,44,5); ctx.fill(); rr(ctx,2,48,15,44,5); ctx.fill();
  ctx.fillStyle='#15141a'; rr(ctx,-19,86,19,9,3); ctx.fill(); rr(ctx,0,86,19,9,3); ctx.fill();
  // coat body
  ctx.fillStyle='#4a3f32';
  ctx.beginPath();
  ctx.moveTo(-26,-6); ctx.lineTo(26,-6); ctx.lineTo(31,58); ctx.lineTo(20,64);
  ctx.lineTo(9,30); ctx.lineTo(-9,30); ctx.lineTo(-20,64); ctx.lineTo(-31,58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle='#3a3026';
  ctx.beginPath(); ctx.moveTo(31,58); ctx.lineTo(20,64); ctx.lineTo(17,60); ctx.lineTo(26,50); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-31,58); ctx.lineTo(-20,64); ctx.lineTo(-17,60); ctx.lineTo(-26,50); ctx.closePath(); ctx.fill();
  // waistcoat + buttons
  ctx.fillStyle='#5c6b52';
  rr(ctx,-10,-4,20,38,6); ctx.fill();
  ctx.fillStyle='#c9a55c';
  for(var i=0;i<3;i++){ ctx.beginPath(); ctx.arc(0,-2+i*10,1.7,0,Math.PI*2); ctx.fill(); }
  // watch chain
  ctx.strokeStyle='#c9a55c'; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.moveTo(3,-1); ctx.quadraticCurveTo(24,4,26,12); ctx.stroke();
  ctx.fillStyle='#e8c46a'; ctx.beginPath(); ctx.arc(26,14,3.4,0,Math.PI*2); ctx.fill();
  // arms
  ctx.strokeStyle='#4a3f32'; ctx.lineWidth=9; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-24,2); ctx.lineTo(-38,16+armLift*10); ctx.stroke(); // cane arm
  ctx.beginPath(); ctx.moveTo(24,2); ctx.lineTo(36,14-armLift*6); ctx.stroke();    // watch arm
  ctx.strokeStyle='#3a3026';
  ctx.beginPath(); ctx.moveTo(-38,16+armLift*10); ctx.lineTo(-38,30+armLift*8); ctx.stroke();
  // cane
  ctx.strokeStyle='#241d14'; ctx.lineWidth=4;
  ctx.beginPath(); ctx.moveTo(-38,30); ctx.lineTo(-38,92); ctx.stroke();
  ctx.strokeStyle='#c9a55c'; ctx.lineWidth=4;
  ctx.beginPath(); ctx.moveTo(-38,88); ctx.quadraticCurveTo(-30,95,-27,90); ctx.stroke();
  // hands
  ctx.fillStyle='#d9b48c';
  ctx.beginPath(); ctx.arc(-38,32+armLift*8,3.4,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(36,16-armLift*6,3.4,0,Math.PI*2); ctx.fill();
  // pocket watch raised in hand
  if(check){
    ctx.save(); ctx.translate(36,12-armLift*6); ctx.rotate(-0.4);
    ctx.fillStyle='#e8c46a'; ctx.beginPath(); ctx.arc(0,0,5,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#b8903c'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.arc(0,0,5,0,Math.PI*2); ctx.stroke();
    ctx.strokeStyle='#b8903c'; ctx.lineWidth=1.2;
    ctx.beginPath(); ctx.moveTo(0,-1); ctx.lineTo(0,-3.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(2.4,1.6); ctx.stroke();
    ctx.restore();
  }
  // head
  ctx.fillStyle='#d9b48c';
  ctx.beginPath(); ctx.arc(0,-24,15,0,Math.PI*2); ctx.fill();
  // beard
  ctx.fillStyle='#e8e6e0';
  ctx.beginPath();
  ctx.arc(0,-20,12,0.15*Math.PI,0.85*Math.PI);
  ctx.quadraticCurveTo(9,6,0,10); ctx.quadraticCurveTo(-9,6,-12,-8);
  ctx.closePath(); ctx.fill();
  // nose
  ctx.fillStyle='#c99a72'; ctx.beginPath(); ctx.arc(0,-18,3.4,0,Math.PI*2); ctx.fill();
  // goggles on forehead
  ctx.fillStyle='#6b4f2a'; rr(ctx,-11,-32,22,6,3); ctx.fill();
  ctx.strokeStyle='#3c2c14'; ctx.lineWidth=2; rr(ctx,-11,-32,22,6,3); ctx.stroke();
  ctx.fillStyle='rgba(120,180,220,.8)'; ctx.beginPath(); ctx.arc(-5.5,-29,3.4,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(5.5,-29,3.4,0,Math.PI*2); ctx.fill();
  // eyes
  ctx.fillStyle='#1c2530'; ctx.beginPath(); ctx.arc(-4.5,-23,2,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(4.5,-23,2,0,Math.PI*2); ctx.fill();
  // eyebrows
  ctx.strokeStyle='#e8e6e0'; ctx.lineWidth=2.4; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-7,-27); ctx.lineTo(-2,-26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7,-27); ctx.lineTo(2,-26); ctx.stroke();
  // top hat
  ctx.fillStyle='#1e1c24';
  rr(ctx,-12,-52,24,22,4); ctx.fill();
  ctx.fillStyle='#26232e'; rr(ctx,-17,-32,34,5,2); ctx.fill();
  ctx.fillStyle='#3a3444'; rr(ctx,-12,-52,24,4,2); ctx.fill();
}

function charAndromeda(ctx,t){
  var bob=Math.sin(t*2.1)*3;
  ctx.translate(0,bob);
  // shadow
  ctx.save(); ctx.globalAlpha=.4; ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(0,100,40,8,0,0,Math.PI*2); ctx.fill(); ctx.restore();
  // holo rings (behind body)
  for(var i=0;i<3;i++){
    var a=t*0.9+i*Math.PI*2/3, tilt=0.5+Math.sin(t*0.6+i)*0.25;
    ctx.save(); ctx.globalAlpha=.5; ctx.strokeStyle='#22d3ee';
    ctx.lineWidth=2; ctx.translate(0,-4);
    ctx.beginPath(); ctx.ellipse(Math.cos(a)*22,Math.sin(a)*22,16,5,tilt,0,Math.PI*2); ctx.stroke();
    ctx.restore();
  }
  // legs
  ctx.fillStyle='#20242e';
  rr(ctx,-9,52,9,44,5); ctx.fill(); rr(ctx,0,52,9,44,5); ctx.fill();
  ctx.fillStyle='#cfe8f5'; rr(ctx,-10,90,11,8,4); ctx.fill(); rr(ctx,-1,90,11,8,4); ctx.fill();
  // body panels
  ctx.fillStyle='#e8f2f8'; rr(ctx,-19,-2,38,58,9); ctx.fill();
  ctx.fillStyle='#b9c9d6'; rr(ctx,-19,34,38,10,5); ctx.fill();
  ctx.fillStyle='#20242e'; rr(ctx,-19,44,38,12,5); ctx.fill();
  // chest core
  var pulse=0.55+Math.sin(t*3)*0.2;
  glowDot(ctx,0,16,5,'#22d3ee',pulse);
  // shoulder pauldrons
  ctx.fillStyle='#20242e';
  rr(ctx,-27,-6,12,14,6); ctx.fill(); rr(ctx,15,-6,12,14,6); ctx.fill();
  // arms
  ctx.strokeStyle='#e8f2f8'; ctx.lineWidth=8; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-22,2); ctx.lineTo(-34,26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22,2); ctx.lineTo(34,26); ctx.stroke();
  ctx.strokeStyle='#b9c9d6';
  ctx.beginPath(); ctx.moveTo(-34,26); ctx.lineTo(-34,40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(34,26); ctx.lineTo(34,40); ctx.stroke();
  // fingertips glow
  glowDot(ctx,-34,42,3,'#22d3ee',.8); glowDot(ctx,34,42,3,'#22d3ee',.8);
  // head
  ctx.fillStyle='#e8f2f8';
  rr(ctx,-13,-40,26,30,10); ctx.fill();
  ctx.fillStyle='#20242e'; rr(ctx,-13,-40,26,8,8); ctx.fill();
  // visor
  var vg=ctx.createLinearGradient(-13,-30,13,-30);
  vg.addColorStop(0,'#0e6f8f'); vg.addColorStop(.5,'#9ff3ff'); vg.addColorStop(1,'#0e6f8f');
  ctx.fillStyle=vg; rr(ctx,-10,-30,20,6,3); ctx.fill();
  ctx.strokeStyle='#06303f'; ctx.lineWidth=1.6; rr(ctx,-10,-30,20,6,3); ctx.stroke();
  // antenna
  ctx.strokeStyle='#b9c9d6'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(0,-40); ctx.lineTo(0,-50); ctx.stroke();
  glowDot(ctx,0,-51,2.4,'#22d3ee',.9);
  // floating data motes
  for(var m=0;m<4;m++){
    var ma=t*1.4+m*1.7, mx=Math.cos(ma)*34, my=-30+Math.sin(ma*1.3+m)*14;
    glowDot(ctx,mx,my,1.6,'#7de8ff',.6);
  }
}

function charQuantum(ctx,t){
  var glitch=Math.floor(t*13)%7===0;
  var dx=glitch?(h(Math.floor(t*20))*10-5):0;
  var alpha=0.6+Math.sin(t*5)*0.12;
  var flick=Math.floor(t*17)%5===0?0.25:alpha;
  ctx.save();
  ctx.globalAlpha=flick;
  if(glitch){ ctx.translate(dx,0); }
  // shadow
  ctx.save(); ctx.globalAlpha=.3; ctx.fillStyle='#a78bfa';
  ctx.beginPath(); ctx.ellipse(0,100,42,9,0,0,Math.PI*2); ctx.fill(); ctx.restore();
  // tattered cloak
  ctx.fillStyle='#191430';
  ctx.beginPath();
  ctx.moveTo(-34,-8); ctx.lineTo(34,-8); ctx.lineTo(30,70);
  ctx.lineTo(20,60); ctx.lineTo(12,78); ctx.lineTo(0,56);
  ctx.lineTo(-12,78); ctx.lineTo(-20,60); ctx.lineTo(-30,70);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(167,139,250,.75)'; ctx.lineWidth=1.6; ctx.stroke();
  // inner shadow
  ctx.fillStyle='rgba(0,0,0,.4)';
  ctx.beginPath(); ctx.moveTo(-20,4); ctx.lineTo(20,4); ctx.lineTo(16,50); ctx.lineTo(0,38); ctx.lineTo(-16,50); ctx.closePath(); ctx.fill();
  // hood + face
  ctx.fillStyle='#201a3c';
  ctx.beginPath(); ctx.arc(0,-26,20,Math.PI,0); ctx.quadraticCurveTo(20,-4,14,6); ctx.lineTo(-14,6); ctx.quadraticCurveTo(-20,-4,-20,-26); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(167,139,250,.8)'; ctx.lineWidth=1.6; ctx.stroke();
  ctx.fillStyle='#0a0814';
  ctx.beginPath(); ctx.arc(0,-18,12,0.15*Math.PI,0.85*Math.PI); ctx.quadraticCurveTo(9,2,0,6); ctx.quadraticCurveTo(-9,2,-10,-11); ctx.closePath(); ctx.fill();
  // glowing eye
  var eg=ctx.createRadialGradient(0,-20,0,0,-20,9);
  eg.addColorStop(0,'#d8c8ff'); eg.addColorStop(.4,'#a78bfa'); eg.addColorStop(1,'rgba(167,139,250,0)');
  ctx.fillStyle=eg; ctx.beginPath(); ctx.arc(0,-20,9,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#f3ecff'; ctx.beginPath(); ctx.arc(0,-20,3.2,0,Math.PI*2); ctx.fill();
  // arms
  ctx.strokeStyle='#1c1636'; ctx.lineWidth=8; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-30,6); ctx.lineTo(-40,30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30,6); ctx.lineTo(40,30); ctx.stroke();
  // faint hand glow
  glowDot(ctx,-40,32,3,'#a78bfa',.5); glowDot(ctx,40,32,3,'#a78bfa',.5);
  // orbiting fragments
  for(var i=0;i<5;i++){
    var a=t*1.7+i*Math.PI*2/5, ox=Math.cos(a)*46, oy=-14+Math.sin(a*1.4+i)*16;
    ctx.save(); ctx.globalAlpha=.7;
    ctx.fillStyle='#a78bfa';
    ctx.fillRect(ox-2,oy-2,4,4);
    ctx.restore();
  }
  ctx.restore();
  // ghost double when glitching
  if(glitch){
    ctx.save(); ctx.globalAlpha=.3; ctx.strokeStyle='#22d3ee'; ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.moveTo(-30,-40); ctx.lineTo(30,-40); ctx.lineTo(26,70); ctx.lineTo(-26,70); ctx.closePath(); ctx.stroke();
    ctx.restore();
  }
}

/* ================= PORTRAITS (dialogue/dossier) ================= */
function drawPortrait(kind,ctx,w,h,t){
  ctx.clearRect(0,0,w,h);
  var im=(typeof CHAR_IMGS!=='undefined')?CHAR_IMGS[kind]:null;
  if(im&&im.complete&&im.naturalWidth>0){
    // real art — show the WHOLE BODY, fitted into the frame
    var pad=Math.max(4,w*0.06);
    var s=Math.min((w-pad*2)/im.width,(h-pad*2)/im.height);
    var dw=im.width*s, dh=im.height*s;
    var bob=Math.sin(t*1.8)*1.2;
    ctx.save();
    ctx.drawImage(im,w/2-dw/2,h/2-dh/2+bob,dw,dh);
    ctx.restore();
    return;
  }
  var s2=w/148;
  ctx.save(); ctx.translate(w/2,h/2+6); ctx.scale(s2,s2);
  if(kind==='horace'){ ctx.translate(0,26); charHorace(ctx,t); }
  else if(kind==='andromeda'){ ctx.translate(0,24); charAndromeda(ctx,t); }
  else if(kind==='quantum'){ ctx.translate(0,24); charQuantum(ctx,t); }
  ctx.restore();
}

/* ================= SCENES ================= */
function drawScene(id,ctx,t){
  ctx.clearRect(0,0,CFG.W,CFG.H);
  if(id==='lab') drawLab(ctx,t);
  else if(id==='london') drawLondon(ctx,t);
  else if(id==='metro') drawMetro(ctx,t);
  else if(id==='drift') drawDrift(ctx,t);
}

/* ---------- LAB (hub) ---------- */
function drawLab(ctx,t){
  // wall
  var wg=ctx.createLinearGradient(0,0,0,720);
  wg.addColorStop(0,'#070d16'); wg.addColorStop(.7,'#060a11'); wg.addColorStop(1,'#030509');
  ctx.fillStyle=wg; ctx.fillRect(0,0,1280,720);
  // floor
  ctx.fillStyle='#05080d';
  ctx.beginPath(); ctx.moveTo(0,520); ctx.lineTo(1280,520); ctx.lineTo(1280,720); ctx.lineTo(0,720); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(46,204,113,.05)'; ctx.lineWidth=1;
  for(var i=0;i<9;i++){ ctx.beginPath(); ctx.moveTo(0,540+i*22); ctx.lineTo(1280,540+i*22); ctx.stroke(); }
  // ceiling work light
  ctx.save(); ctx.globalAlpha=.07; ctx.fillStyle='#2ecc71';
  ctx.beginPath(); ctx.moveTo(500,0); ctx.lineTo(780,0); ctx.lineTo(700,430); ctx.lineTo(580,430); ctx.closePath(); ctx.fill(); ctx.restore();
  // window (right)
  ctx.fillStyle='#060d1c'; rr(ctx,1060,60,170,210,10); ctx.fill();
  ctx.fillStyle='#070f22'; rr(ctx,1066,66,158,198,8); ctx.fill();
  // city skyline outside
  ctx.fillStyle='#050c1c';
  ctx.fillRect(1066,120,26,140); ctx.fillRect(1100,100,20,160); ctx.fillRect(1128,130,30,130); ctx.fillRect(1168,110,24,150); ctx.fillRect(1198,140,26,120);
  ctx.fillStyle='#0e1d36';
  for(var w2=0;w2<6;w2++){
    var wx=1070+w2*26+ ((w2*53)%14);
    for(var wy=0;wy<4;wy++){ if(h(w2*7+wy*13)>0.4) ctx.fillRect(wx,128+wy*30,7,9); }
  }
  glowDot(ctx,1215,84,7,'#c9d6e8',.7); // moon
  ctx.strokeStyle='rgba(46,204,113,.45)'; ctx.lineWidth=3; rr(ctx,1060,60,170,210,10); ctx.stroke();
  // monitor bank (left-center)
  var mx=210,my=150;
  ctx.fillStyle='#121b28'; rr(ctx,mx-30,my-24,320,210,12); ctx.fill();
  ctx.strokeStyle='#233040'; ctx.lineWidth=2; rr(ctx,mx-30,my-24,320,210,12); ctx.stroke();
  for(var m=0;m<3;m++){
    var ox=mx-12+m*100;
    ctx.fillStyle='#07110c'; rr(ctx,ox,my,86,66,6); ctx.fill();
    ctx.strokeStyle='#1a3a28'; ctx.lineWidth=1.6; rr(ctx,ox,my,86,66,6); ctx.stroke();
    ctx.fillStyle='rgba(46,204,113,.85)';
    ctx.font='10px Consolas,monospace';
    for(var li=0;li<5;li++){
      var lw=(h(m*9+li*3+Math.floor(t*2))*(m===1?0.9:0.5)+0.2)*80;
      ctx.fillRect(ox+5,my+8+li*11,lw,3);
    }
    if(Math.floor(t*4)%7===0){ ctx.fillStyle='rgba(46,204,113,.25)'; rr(ctx,ox,my,86,66,6); ctx.fill(); }
  }
  glowDot(ctx,mx+140,my-26,4,'#2ecc71',.5+Math.sin(t*2)*.2);
  // shelves left
  ctx.fillStyle='#141e2c'; rr(ctx,40,90,120,220,8); ctx.fill();
  ctx.strokeStyle='#233040'; ctx.lineWidth=2; rr(ctx,40,90,120,220,8); ctx.stroke();
  for(var sh=0;sh<4;sh++){ ctx.fillStyle='#1b2737'; ctx.fillRect(50,100+sh*54,100,4); }
  // shelf props
  drawGear(ctx,72,120,16,8,t*0.5,'#8a7a4f');
  drawGear(ctx,105,168,12,6,-t*0.7,'#5f6b7d');
  ctx.fillStyle='#2c3a52'; rr(ctx,60,196,30,38,3); ctx.fill();
  ctx.fillStyle='#e8e6e0'; ctx.fillRect(66,202,18,2);
  ctx.fillStyle='#3f4f6b'; rr(ctx,100,246,36,26,3); ctx.fill();
  ctx.fillStyle='#c9a55c'; ctx.beginPath(); ctx.arc(118,259,5,0,Math.PI*2); ctx.fill(); ctx.strokeStyle='#8a6b3f'; ctx.lineWidth=1.2; ctx.stroke();
  // radio on shelf top
  ctx.fillStyle='#2c3a52'; rr(ctx,52,262,52,34,5); ctx.fill();
  ctx.fillStyle='#4a5a76'; ctx.beginPath(); ctx.arc(78,276,11,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle='#1a2634';
  for(var r2=0;r2<3;r2++){ ctx.beginPath(); ctx.arc(78,276,2+r2*3,0,Math.PI*2); ctx.stroke(); }
  if(Math.floor(t*1.5)%3===0) glowDot(ctx,84,272,2,'#ffd166',.8);
  // blueprint table
  ctx.fillStyle='#1a2534'; rr(ctx,470,400,240,26,8); ctx.fill();
  ctx.strokeStyle='#233040'; ctx.lineWidth=1.6; rr(ctx,470,400,240,26,8); ctx.stroke();
  ctx.fillStyle='#0d141f'; rr(ctx,478,404,160,18,4); ctx.fill();
  ctx.strokeStyle='#2c3a52'; ctx.lineWidth=1.4;
  ctx.beginPath(); ctx.moveTo(486,412); ctx.lineTo(620,410); ctx.moveTo(486,417); ctx.lineTo(600,416); ctx.stroke();
  ctx.fillStyle='#e8e6e0'; ctx.save(); ctx.translate(640,412); ctx.rotate(0.4); ctx.fillRect(0,0,26,6); ctx.restore();
  ctx.fillStyle='#c9a55c'; ctx.beginPath(); ctx.arc(652,416,3,0,Math.PI*2); ctx.fill();
  // mug with steam
  ctx.fillStyle='#dce6f2'; rr(ctx,700,398,16,16,4); ctx.fill();
  ctx.fillStyle='#a9b6c8'; ctx.beginPath(); ctx.arc(708,404,6,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='rgba(220,230,242,.6)'; ctx.lineWidth=2;
  var st=((t*0.8)%2.4);
  ctx.beginPath(); ctx.moveTo(706+Math.sin(t*3)*1.5,398-st*8); ctx.lineTo(706+Math.sin(t*3+1)*1.5,392-st*10); ctx.stroke();
  // TIME MACHINE
  drawTimeMachine(ctx,t,930,430);
  // floor cables
  ctx.strokeStyle='#1c2b3d'; ctx.lineWidth=7;
  ctx.beginPath(); ctx.moveTo(760,520); ctx.quadraticCurveTo(820,540,880,470); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(700,520); ctx.quadraticCurveTo(760,560,830,500); ctx.stroke();
  // dust motes
  for(var d=0;d<14;d++){
    var dx=(h(d*3)+t*0.012*((d%3)+1))%1*1280, dy=60+h(d*7+Math.floor(t*0.6)*13)*580;
    ctx.save(); ctx.globalAlpha=0.08+0.1*Math.sin(t*2+d); ctx.fillStyle='#9fd8ff';
    ctx.fillRect(dx,dy,2,2); ctx.restore();
  }
}

function drawTimeMachine(ctx,t,x,y){
  // platform
  ctx.save(); ctx.translate(x,y);
  ctx.fillStyle='#141d2b'; rr(ctx,-130,30,260,26,10); ctx.fill();
  ctx.strokeStyle='#2ecc71'; ctx.lineWidth=2; rr(ctx,-130,30,260,26,10); ctx.stroke();
  ctx.fillStyle='#0f1622'; rr(ctx,-110,14,220,18,8); ctx.fill();
  ctx.strokeStyle='#233040'; rr(ctx,-110,14,220,18,8); ctx.stroke();
  // ring (torus): outer + inner ellipse with gap
  ctx.save();
  var pulse=0.5+Math.sin(t*1.6)*0.15;
  ctx.strokeStyle='rgba(46,204,113,'+(0.5+pulse*0.4)+')';
  ctx.lineWidth=10;
  ctx.beginPath(); ctx.ellipse(0,-40,120,58,0,0,Math.PI*2); ctx.stroke();
  ctx.strokeStyle='#0b1520'; ctx.lineWidth=18;
  ctx.beginPath(); ctx.ellipse(0,-40,120,58,0,0,Math.PI*2); ctx.stroke();
  ctx.strokeStyle='rgba(46,204,113,'+(0.35+pulse*0.3)+')';
  ctx.lineWidth=5;
  ctx.beginPath(); ctx.ellipse(0,-40,120,58,0,0,Math.PI*2); ctx.stroke();
  // rotating segments
  for(var i=0;i<8;i++){
    var a=t*1.2+i*Math.PI/4;
    var sx=Math.cos(a)*120, sy=-40+Math.sin(a)*58;
    ctx.fillStyle='#3fe08a';
    ctx.beginPath(); ctx.arc(sx,sy,5,0,Math.PI*2); ctx.fill();
  }
  // inner ring
  ctx.strokeStyle='rgba(46,204,113,.8)'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.ellipse(0,-40,92,44,0,0,Math.PI*2); ctx.stroke();
  // core sphere
  var cg=ctx.createRadialGradient(0,-40,0,0,-40,34);
  cg.addColorStop(0,'#eafff2'); cg.addColorStop(.35,'#3fe08a'); cg.addColorStop(.75,'rgba(46,204,113,.35)'); cg.addColorStop(1,'rgba(46,204,113,0)');
  ctx.fillStyle=cg; ctx.beginPath(); ctx.arc(0,-40,34,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(-8,-50,5,0,Math.PI*2); ctx.fill();
  // console
  ctx.fillStyle='#182334'; rr(ctx,150,6,64,30,6); ctx.fill();
  ctx.strokeStyle='#2ecc71'; ctx.lineWidth=1.4; rr(ctx,150,6,64,30,6); ctx.stroke();
  for(var bl=0;bl<3;bl++){
    var on=(h(bl+Math.floor(t*2)*3)>0.4);
    ctx.fillStyle=on?'#2ecc71':'#1c3a28';
    ctx.beginPath(); ctx.arc(166+bl*16,21,3,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
}

/* ---------- LONDON 1888 ---------- */
function drawLondon(ctx,t){
  // sky — deep night with a dying ember of dusk
  var sg=ctx.createLinearGradient(0,0,0,420);
  sg.addColorStop(0,'#070a18'); sg.addColorStop(.55,'#161226'); sg.addColorStop(.85,'#2a1c2c'); sg.addColorStop(1,'#33211f');
  ctx.fillStyle=sg; ctx.fillRect(0,0,1280,420);
  // stars
  for(var i=0;i<46;i++){ ctx.save(); ctx.globalAlpha=0.25+0.55*h(i*3+Math.floor(t)); ctx.fillStyle='#fff'; ctx.fillRect(h(i*7)*1280,8+h(i*11)*210,1.6,1.6); ctx.restore(); }
  glowDot(ctx,1080,80,11,'#dfe0d2',.75); // moon
  // far skyline (parliament)
  ctx.fillStyle='#120e20';
  ctx.fillRect(0,300,1280,120);
  ctx.fillStyle='#171226';
  for(var b=0;b<14;b++){ var bw=40+h(b*3)*60; ctx.fillRect(b*100,300-bw*0.25,bw,120); }
  // clock tower
  var tx=1000;
  ctx.fillStyle='#1a1428';
  ctx.fillRect(tx-28,180,56,240);
  ctx.fillRect(tx-44,320,88,60);
  ctx.fillRect(tx-16,120,32,70);
  ctx.beginPath(); ctx.moveTo(tx-16,120); ctx.lineTo(tx,78); ctx.lineTo(tx+16,120); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#241c34';
  for(var fl=0;fl<6;fl++){ ctx.fillRect(tx-20,190+fl*34,10,18); ctx.fillRect(tx+10,190+fl*34,10,18); }
  // tower clock: real time
  var now=new Date();
  var ha=((now.getHours()%12)+now.getMinutes()/60)/12*Math.PI*2 - Math.PI/2;
  var hb=(now.getMinutes()+now.getSeconds()/60)/60*Math.PI*2 - Math.PI/2;
  drawClockFace(ctx,tx,258,26,ha,hb,{fill:'#d9c9a2',rim:'#6b542f',tick:'#2e2410',hand:'#140e06',cap:'#6b542f'});
  ctx.fillStyle='#2a2140'; ctx.fillRect(tx-30,300,60,14);
  // chimneys + steam
  for(var ch=0;ch<4;ch++){
    var cx=120+ch*260, chh=40+h(ch)*30;
    ctx.fillStyle='#171226'; ctx.fillRect(cx-8,300-chh,16,chh);
    ctx.fillStyle='#241c34'; ctx.fillRect(cx-12,300-chh,24,6);
    // steam puffs
    for(var p=0;p<3;p++){
      var ph=((t*0.5+ch+p*0.33)%1);
      ctx.save(); ctx.globalAlpha=(1-ph)*0.22;
      ctx.fillStyle='#8f8598';
      ctx.beginPath(); ctx.arc(cx,300-chh-8-ph*70,14+ph*20,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
  }
  // fog bands
  for(var f=0;f<4;f++){
    ctx.save(); ctx.globalAlpha=(0.07+0.02*Math.sin(t*0.3+f*2))*((f===0||f===3)?0.6:1);
    ctx.fillStyle='#6e6580';
    ctx.fillRect(0,330+f*80,1280,42+f*8);
    ctx.restore();
  }
  // street
  ctx.fillStyle='#161116'; ctx.fillRect(0,420,1280,300);
  // cobblestones
  for(var row=0;row<9;row++){
    var yy=440+row*34;
    for(var col=0;col<24;col++){
      var xx=(col*54+(row%2)*27)+h(col*3+row*7)*8;
      var wob=h(col*11+row*3);
      ctx.fillStyle=wob>0.5?'#1d161b':'#191318';
      rr(ctx,xx,yy,46,24,8); ctx.fill();
      ctx.strokeStyle='rgba(0,0,0,.4)'; ctx.lineWidth=1.4; rr(ctx,xx,yy,46,24,8); ctx.stroke();
    }
  }
  // puddles with lamp reflections
  ctx.fillStyle='rgba(30,24,36,.8)'; ctx.beginPath(); ctx.ellipse(700,600,110,14,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(180,110,40,.22)'; ctx.beginPath(); ctx.ellipse(700,600,90,8,0,0,Math.PI*2); ctx.fill();
  // shops backdrop
  ctx.fillStyle='#15101c'; ctx.fillRect(0,300,1280,150);
  // left shop (Horace's)
  ctx.fillStyle='#1c1520'; rr(ctx,140,300,340,170,6); ctx.fill();
  ctx.strokeStyle='#32263c'; ctx.lineWidth=3; rr(ctx,140,300,340,170,6); ctx.stroke();
  // awning
  ctx.fillStyle='#331a20'; rr(ctx,140,300,340,34,4); ctx.fill();
  ctx.fillStyle='#4a2430';
  for(var a2=0;a2<10;a2++){ if(a2%2===0) ctx.fillRect(150+a2*34,300,34,34); }
  // shop window
  ctx.fillStyle='#241708'; rr(ctx,170,344,140,110,4); ctx.fill();
  var wglow=0.55+Math.sin(t*1.3)*0.12;
  ctx.fillStyle='rgba(255,170,70,'+wglow+')'; rr(ctx,176,350,128,98,4); ctx.fill();
  // orrery silhouette in window
  ctx.save(); ctx.globalAlpha=.8; ctx.strokeStyle='#c9a55c'; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.arc(240,400,22,0,Math.PI*2); ctx.stroke();
  ctx.beginPath(); ctx.arc(240,400,14,0,Math.PI*2); ctx.stroke();
  ctx.beginPath(); ctx.arc(240,400,8,0,Math.PI*2); ctx.fill();
  ctx.restore();
  // door
  ctx.fillStyle='#1c1420'; rr(ctx,330,344,120,130,6); ctx.fill();
  ctx.fillStyle='rgba(255,190,90,.5)'; rr(ctx,344,358,92,104,4); ctx.fill();
  ctx.fillStyle='#1c1420'; ctx.fillRect(344,358,92,104);
  ctx.fillStyle='#c9a55c'; ctx.beginPath(); ctx.arc(434,420,4,0,Math.PI*2); ctx.fill();
  // hanging sign
  ctx.strokeStyle='#1c1420'; ctx.lineWidth=2.4;
  ctx.beginPath(); ctx.moveTo(330,300); ctx.lineTo(330,340); ctx.stroke();
  ctx.fillStyle='#2e2330'; rr(ctx,268,330,126,44,5); ctx.fill();
  ctx.strokeStyle='#c9a55c'; ctx.lineWidth=1.6; rr(ctx,268,330,126,44,5); ctx.stroke();
  ctx.fillStyle='#e8c46a'; ctx.font='700 11px Georgia,serif'; ctx.textAlign='center';
  ctx.fillText('H. WHITFIELD',331,348);
  ctx.fillText('HOROLOGIST',331,362);
  ctx.textAlign='left';
  // right building
  ctx.fillStyle='#1c1520'; rr(ctx,760,300,300,170,6); ctx.fill();
  ctx.strokeStyle='#32263c'; ctx.lineWidth=3; rr(ctx,760,300,300,170,6); ctx.stroke();
  ctx.fillStyle='#331a20'; rr(ctx,760,300,300,30,4); ctx.fill();
  for(var a3=0;a3<9;a3++){ if(a3%2===0) ctx.fillRect(768+a3*33,300,33,30); }
  for(var w3=0;w3<4;w3++){ ctx.fillStyle='rgba(255,150,60,.35)'; ctx.fillRect(780+w3*64,360,44,60); }
  ctx.fillStyle='#120d16'; rr(ctx,900,360,120,110,4); ctx.fill();
  ctx.fillStyle='#6b542f'; ctx.beginPath(); ctx.arc(1004,416,4,0,Math.PI*2); ctx.fill();
  // gas lamps
  drawGasLamp(ctx,150,430,t,0);
  drawGasLamp(ctx,700,430,t,1);
  drawGasLamp(ctx,1120,430,t,2);
  // barrels + crate
  ctx.fillStyle='#2a1c10'; rr(ctx,600,470,36,44,8); ctx.fill();
  ctx.strokeStyle='#170f06'; ctx.lineWidth=2; rr(ctx,600,470,36,44,8); ctx.stroke();
  ctx.fillStyle='#221608'; rr(ctx,646,480,30,34,4); ctx.fill();
  ctx.strokeStyle='#140c04'; ctx.lineWidth=2; rr(ctx,646,480,30,34,4); ctx.stroke();
  // carriage silhouette
  ctx.save(); ctx.globalAlpha=.8;
  ctx.fillStyle='#0d0911';
  ctx.beginPath(); ctx.arc(1180,420,26,0,Math.PI*2); ctx.fill();
  ctx.fillRect(1140,420,80,26);
  ctx.beginPath(); ctx.moveTo(1140,420); ctx.lineTo(1104,420); ctx.lineTo(1104,438); ctx.lineTo(1140,438); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#151019'; rr(ctx,1152,394,10,10,5); ctx.fill();
  ctx.fillStyle='#151019'; rr(ctx,1196,394,10,10,5); ctx.fill();
  ctx.restore();
  // HORACE — full-body character art, standing outside his shop
  drawCharSprite('horace',ctx,330,585,300,t);
  // THE RIFT (near church arch at right)
  drawRift(ctx,960,330,t);
  // drifting ash
  for(var a4=0;a4<18;a4++){
    var ax=(h(a4*5)+t*0.006*((a4%3)+1))%1*1280, ay=200+h(a4*9+Math.floor(t*0.5)*17)*400;
    ctx.save(); ctx.globalAlpha=0.08+0.1*Math.sin(t*1.7+a4); ctx.fillStyle='#c9b49a';
    ctx.fillRect(ax,ay,2.4,2.4); ctx.restore();
  }
}

function drawGasLamp(ctx,x,y,t,id){
  var flick=0.8+Math.sin(t*9+id*2)*0.12+(h(Math.floor(t*6)+id)<0.12?-0.25:0);
  // post
  ctx.fillStyle='#1a1420'; ctx.fillRect(x-3,y+10,6,90);
  ctx.fillStyle='#241c2c'; rr(ctx,x-9,y-8,18,20,4); ctx.fill();
  // flame
  var fg=ctx.createRadialGradient(x,y,0,x,y,40);
  fg.addColorStop(0,'rgba(255,230,160,'+(0.85*flick)+')');
  fg.addColorStop(.35,'rgba(255,160,60,'+(0.5*flick)+')');
  fg.addColorStop(1,'rgba(255,160,60,0)');
  ctx.fillStyle=fg; ctx.beginPath(); ctx.arc(x,y,40,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#ffd27a';
  ctx.beginPath(); ctx.ellipse(x,y,4,7,0,0,Math.PI*2); ctx.fill();
  // glass
  ctx.strokeStyle='rgba(255,220,150,.5)'; ctx.lineWidth=1.2;
  ctx.beginPath(); ctx.ellipse(x,y,10,14,0,0,Math.PI*2); ctx.stroke();
}

function drawRift(ctx,x,y,t){
  ctx.save(); ctx.translate(x,y);
  var pulse=0.5+Math.sin(t*2.4)*0.2;
  // glow
  var rg=ctx.createRadialGradient(0,0,0,0,0,90);
  rg.addColorStop(0,'rgba(167,139,250,'+(0.55*pulse)+')');
  rg.addColorStop(1,'rgba(167,139,250,0)');
  ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(0,0,90,0,Math.PI*2); ctx.fill();
  // crack shape
  ctx.strokeStyle='rgba(216,200,255,'+(0.5+pulse*0.4)+')'; ctx.lineWidth=2.4;
  ctx.beginPath();
  ctx.moveTo(-30,-40); ctx.lineTo(-8,-22); ctx.lineTo(-16,-4); ctx.lineTo(6,12); ctx.lineTo(-2,32); ctx.lineTo(14,46);
  ctx.stroke();
  ctx.strokeStyle='rgba(167,139,250,'+(0.3+pulse*0.2)+')'; ctx.lineWidth=6;
  ctx.beginPath(); ctx.moveTo(-30,-40); ctx.lineTo(-8,-22); ctx.lineTo(-16,-4); ctx.lineTo(6,12); ctx.lineTo(-2,32); ctx.lineTo(14,46);
  ctx.stroke();
  // backward clock shimmer
  ctx.save(); ctx.globalAlpha=0.7; ctx.translate(26,-30);
  drawClockFace(ctx,0,0,13,-t*2.6,-t*1.2,{fill:'rgba(20,14,40,.9)',rim:'#a78bfa',tick:'#c9b8f5',hand:'#e8ddff',cap:'#a78bfa'});
  ctx.restore();
  // motes
  for(var i=0;i<5;i++){
    var a=t*1.8+i*1.3, mx=Math.cos(a)*50, my=Math.sin(a*1.4)*38;
    glowDot(ctx,mx,my,2,'#a78bfa',.7);
  }
  ctx.restore();
}

/* ---------- NEO-METRO 2150 ---------- */
function drawMetro(ctx,t){
  // sky — near-black indigo
  var sg=ctx.createLinearGradient(0,0,0,460);
  sg.addColorStop(0,'#02030a'); sg.addColorStop(.55,'#050a18'); sg.addColorStop(1,'#0a1428');
  ctx.fillStyle=sg; ctx.fillRect(0,0,1280,460);
  // stars + ringed planet
  for(var i=0;i<55;i++){ ctx.save(); ctx.globalAlpha=0.2+0.5*h(i*3+Math.floor(t)); ctx.fillStyle='#dce6f2'; ctx.fillRect(h(i*7)*1280,6+h(i*11)*250,1.6,1.6); ctx.restore(); }
  ctx.save(); ctx.globalAlpha=.85;
  ctx.fillStyle='#5f7196'; ctx.beginPath(); ctx.arc(1150,90,16,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#7c8cb0'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.ellipse(1150,90,30,7,-0.3,0,Math.PI*2); ctx.stroke();
  ctx.restore();
  // far spires
  for(var b=0;b<7;b++){
    var bw=70, bh=180+h(b*5)*160, bx=60+b*190;
    ctx.fillStyle='#060c18'; ctx.fillRect(bx,460-bh,bw,bh);
    ctx.fillStyle='rgba(34,211,238,'+(0.18+0.14*Math.sin(t*1.2+b))+')';
    ctx.fillRect(bx+2,460-bh,bw-4,2.4);
    // windows
    ctx.fillStyle='rgba(140,200,255,'+(0.07+0.05*Math.sin(t+b))+')';
    for(var wy=0;wy<10;wy++){ for(var wx2=0;wx2<3;wx2++){ if(h(b*7+wy*3+wx2)>0.5) ctx.fillRect(bx+10+wx2*18,460-bh+12+wy*26,8,12); } }
  }
  // holographic billboards
  for(var hb=0;hb<2;hb++){
    var hx=hb===0?280:820, hy=hb===0?210:150;
    ctx.save(); ctx.globalAlpha=(0.4+0.2*Math.sin(t*2+hb))*0.9;
    ctx.strokeStyle='#22d3ee'; ctx.lineWidth=1.6;
    rr(ctx,hx,hy,150,70,6); ctx.stroke();
    ctx.fillStyle='#22d3ee';
    for(var k=0;k<4;k++){ var kx=(h(hb*9+k*3)+t*0.04)%1; ctx.fillRect(hx+10+kx*120,hy+18+k*11,20,4); }
    ctx.restore();
  }
  // elevated rail
  ctx.fillStyle='#050c18'; ctx.fillRect(0,330,1280,8);
  ctx.fillStyle='#081020';
  for(var p2=0;p2<12;p2++){ ctx.fillRect(40+p2*110,338,10,22); }
  // train gliding
  var txr=((t*0.14)%1.6)*1280-320;
  ctx.fillStyle='#0d1a2e'; rr(ctx,txr,318,240,16,6); ctx.fill();
  ctx.fillStyle='#e8b23a';
  for(var tw=0;tw<5;tw++){ ctx.fillRect(txr+14+tw*46,322,22,6); }
  // street
  ctx.fillStyle='#04060b'; ctx.fillRect(0,460,1280,260);
  ctx.strokeStyle='rgba(34,211,238,.06)'; ctx.lineWidth=1;
  for(var sl=0;sl<8;sl++){ ctx.beginPath(); ctx.moveTo(0,486+sl*26); ctx.lineTo(1280,486+sl*26); ctx.stroke(); }
  // street glow lines
  ctx.strokeStyle='rgba(34,211,238,.22)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(0,474); ctx.lineTo(1280,474); ctx.stroke();
  ctx.strokeStyle='rgba(167,139,250,.18)'; ctx.beginPath(); ctx.moveTo(0,700); ctx.lineTo(1280,700); ctx.stroke();
  // flying car light trails (3 lanes, parallax)
  for(var lane=0;lane<3;lane++){
    var ly=200+lane*80, speed=0.25+lane*0.12, lx=((t*speed*900 + h(lane*31)*1280)%1)*1280;
    ctx.save(); ctx.globalAlpha=0.5;
    ctx.strokeStyle=lane===1?'#22d3ee':'#a78bfa'; ctx.lineWidth=2.4;
    ctx.beginPath(); ctx.moveTo(lx,ly); ctx.lineTo(lx-60,ly); ctx.stroke();
    glowDot(ctx,lx,ly,3,lane===1?'#22d3ee':'#a78bfa',.9);
    ctx.restore();
  }
  // archive building (right-center)
  ctx.fillStyle='#071120'; rr(ctx,720,300,420,250,10); ctx.fill();
  ctx.strokeStyle='rgba(34,211,238,.45)'; ctx.lineWidth=2; rr(ctx,720,300,420,250,10); ctx.stroke();
  // glass facade
  ctx.fillStyle='rgba(6,16,30,.9)'; rr(ctx,744,322,372,200,6); ctx.fill();
  ctx.fillStyle='rgba(34,211,238,.08)';
  for(var gy=0;gy<6;gy++){ for(var gx=0;gx<6;gx++){ if(h(gy*7+gx*3)>0.35) ctx.fillRect(756+gx*60,334+gy*30,44,16); } }
  // interior glow
  var ig=ctx.createLinearGradient(0,322,0,522);
  ig.addColorStop(0,'rgba(34,211,238,.12)'); ig.addColorStop(1,'rgba(34,211,238,.02)');
  ctx.fillStyle=ig; rr(ctx,744,322,372,200,6); ctx.fill();
  // neon sign
  ctx.save(); ctx.shadowColor='#22d3ee'; ctx.shadowBlur=12;
  ctx.fillStyle='#8fe8ff'; ctx.font='800 21px Inter,system-ui'; ctx.textAlign='center';
  ctx.fillText('TEMPORAL ARCHIVE',930,352);
  ctx.font='700 11px Inter,system-ui'; ctx.fillStyle='rgba(143,232,255,.6)';
  ctx.fillText('EST. 2099 · VAULT OF EVERY WHEN',930,370);
  ctx.textAlign='left'; ctx.restore();
  // canopy
  ctx.fillStyle='#0c1e30'; rr(ctx,300,470,320,26,8); ctx.fill();
  ctx.strokeStyle='rgba(34,211,238,.4)'; ctx.lineWidth=1.6; rr(ctx,300,470,320,26,8); ctx.stroke();
  // ANDROMEDA-7 — full-body character art, waiting under the canopy
  drawCharSprite('andromeda',ctx,350,585,290,t);
  // vault pedestal + glass case (violet residue)
  ctx.fillStyle='#0c1a2c'; rr(ctx,1060,420,90,60,8); ctx.fill();
  ctx.strokeStyle='rgba(167,139,250,.4)'; ctx.lineWidth=1.6; rr(ctx,1060,420,90,60,8); ctx.stroke();
  ctx.strokeStyle='rgba(167,139,250,.55)'; ctx.lineWidth=2; rr(ctx,1072,396,66,60,8); ctx.stroke();
  ctx.fillStyle='rgba(167,139,250,.09)'; rr(ctx,1072,396,66,60,8); ctx.fill();
  ctx.fillStyle='rgba(167,139,250,'+(0.26+0.12*Math.sin(t*2))+')'; ctx.beginPath(); ctx.ellipse(1105,430,16,22,0.4,0,Math.PI*2); ctx.fill();
  // rain
  for(var r3=0;r3<60;r3++){
    var rx=(h(r3*7)+t*0.25*((r3%3)+1))%1*1280, ry=(h(r3*13)*720);
    ctx.save(); ctx.globalAlpha=0.13; ctx.strokeStyle='#7db4d8'; ctx.lineWidth=1.2;
    ctx.beginPath(); ctx.moveTo(rx,ry); ctx.lineTo(rx-4,ry+14); ctx.stroke(); ctx.restore();
  }
  // puddle reflections
  for(var pr=0;pr<5;pr++){
    var px=180+pr*240;
    ctx.save(); ctx.globalAlpha=0.07+0.04*Math.sin(t+pr);
    ctx.fillStyle=pr%2?'#22d3ee':'#a78bfa';
    ctx.beginPath(); ctx.ellipse(px,640,60,7,0,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
  // motes
  for(var m=0;m<12;m++){
    var mx=(h(m*4)+t*0.008)%1*1280, my=90+h(m*9)*500;
    ctx.save(); ctx.globalAlpha=0.06+0.08*Math.sin(t*2+m); ctx.fillStyle='#6fd8ef'; ctx.fillRect(mx,my,2,2); ctx.restore();
  }
}

/* ---------- THE DRIFT ---------- */
function drawDrift(ctx,t){
  // vortex background
  var bg=ctx.createRadialGradient(640,360,10,640,360,720);
  bg.addColorStop(0,'#0e0a1f'); bg.addColorStop(.5,'#070512'); bg.addColorStop(1,'#020106');
  ctx.fillStyle=bg; ctx.fillRect(0,0,1280,720);
  // spiral arms
  ctx.save();
  ctx.translate(640,360);
  for(var arm=0;arm<3;arm++){
    ctx.save(); ctx.rotate(arm*Math.PI*2/3 + t*0.12);
    ctx.strokeStyle='rgba(167,139,250,'+(0.06+0.03*Math.sin(t*0.8+arm))+')';
    ctx.lineWidth=2;
    for(var s=0;s<9;s++){
      var a2=s*0.55, rr2=40+s*46;
      ctx.beginPath(); ctx.arc(0,0,rr2,a2,a2+0.3); ctx.stroke();
    }
    ctx.restore();
  }
  // stars
  for(var i=0;i<100;i++){ ctx.save(); ctx.globalAlpha=0.15+0.5*h(i*5+Math.floor(t*0.5)); ctx.fillStyle=i%3?'#d8cdf2':'#8a7ab8'; ctx.fillRect(h(i*13)*1280,h(i*17)*720,1.6,1.6); ctx.restore(); }
  ctx.restore();
  // shattered clock floor
  ctx.save();
  ctx.fillStyle='#0a0718'; ctx.beginPath(); ctx.ellipse(640,650,560,120,0,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='rgba(167,139,250,.4)'; ctx.lineWidth=2.4;
  ctx.beginPath(); ctx.ellipse(640,650,560,120,0,0,Math.PI*2); ctx.stroke();
  // crack lines
  ctx.strokeStyle='rgba(34,211,238,.22)'; ctx.lineWidth=1.4;
  for(var c=0;c<7;c++){
    var ca=c*Math.PI/7+t*0.02;
    ctx.beginPath(); ctx.moveTo(640,650); ctx.lineTo(640+Math.cos(ca)*520,650+Math.sin(ca)*100); ctx.stroke();
  }
  // giant hands (backward)
  ctx.save(); ctx.translate(640,650);
  ctx.rotate(-t*0.18);
  ctx.strokeStyle='#241c3e'; ctx.lineWidth=12; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(260,0); ctx.stroke();
  ctx.rotate(t*0.18 - t*0.42);
  ctx.lineWidth=18;
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(150,0); ctx.stroke();
  ctx.fillStyle='#7a6aa8'; ctx.beginPath(); ctx.arc(0,0,16,0,Math.PI*2); ctx.fill();
  ctx.restore();
  // floating roman numerals
  for(var n=0;n<8;n++){
    var na=n*Math.PI/4, nx=640+Math.cos(na)*440, ny=650+Math.sin(na)*80;
    ctx.save(); ctx.globalAlpha=0.26; ctx.fillStyle='#a89ac8';
    ctx.font='700 13px Georgia,serif'; ctx.textAlign='center';
    ctx.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][n*1.5|0]||'',nx,ny+4);
    ctx.restore();
  }
  ctx.textAlign='left';
  ctx.restore();
  // floating gear fragments
  for(var g=0;g<7;g++){
    var gx=60+h(g*11)*340, gy=90+h(g*17)*300, gr=10+h(g*3)*14;
    if(g===0){ gx=560; gy=150; } if(g===1){ gx=760; gy=110; }
    var gyo=Math.sin(t*0.6+g)*10;
    drawGear(ctx,gx,gy+gyo,gr,8,t*0.4*(g%2?-1:1)+g,'#3d3160');
  }
  // floating mini clock faces
  for(var mc=0;mc<3;mc++){
    var cxx=180+mc*80, cyy=140+mc*60, cf=Math.sin(t*0.5+mc)*8;
    drawClockFace(ctx,cxx,cyy+cf,16,-t*0.9-mc,-t*0.5-mc,{fill:'rgba(10,7,20,.92)',rim:'#4e4280',tick:'#8f82b8',hand:'#c9bce8',cap:'#7a6aa8'});
  }
  // tear lines
  for(var tl=0;tl<2;tl++){
    var tlx=tl===0?400:1050, tly=180+tl*120;
    if(h(Math.floor(t*2)+tl)>0.6){
      ctx.save(); ctx.globalAlpha=0.4;
      ctx.strokeStyle='#22d3ee'; ctx.lineWidth=1.6;
      ctx.beginPath(); ctx.moveTo(tlx,tly); ctx.lineTo(tlx+40,tly+30); ctx.stroke();
      ctx.restore();
    }
  }
  // anchors bubble (left)
  ctx.save(); ctx.translate(280,400);
  ctx.strokeStyle='rgba(167,139,250,'+(0.34+0.12*Math.sin(t*1.6))+')'; ctx.lineWidth=2;
  rr(ctx,-80,-70,160,140,20); ctx.stroke();
  ctx.fillStyle='rgba(167,139,250,.05)'; rr(ctx,-80,-70,160,140,20); ctx.fill();
  // orrery
  ctx.strokeStyle='#9a7f3c'; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.arc(-32,-14,14,0,Math.PI*2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-32,-14,20,8,-0.4,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle='#b89c44'; ctx.beginPath(); ctx.arc(-32,-14,4,0,Math.PI*2); ctx.fill();
  // crystal
  ctx.fillStyle='rgba(34,211,238,.7)';
  ctx.beginPath(); ctx.moveTo(6,-30); ctx.lineTo(18,-10); ctx.lineTo(6,6); ctx.lineTo(-6,-10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#5fc4dc'; ctx.lineWidth=1.2; ctx.stroke();
  // key
  ctx.save(); ctx.translate(30,2); ctx.rotate(0.5);
  ctx.strokeStyle='#8a7ab8'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(0,0,8,0,Math.PI*2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8,0); ctx.lineTo(22,0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16,0); ctx.lineTo(16,8); ctx.moveTo(20,0); ctx.lineTo(20,6); ctx.stroke();
  ctx.restore();
  // label
  ctx.fillStyle='rgba(168,154,204,.5)'; ctx.font='600 10px Inter,system-ui'; ctx.textAlign='center';
  ctx.fillText('THE ANCHORS — KEPT SAFE',0,86);
  ctx.textAlign='left';
  // QUANTUM — full-body character art at the heart of the shattered clock
  drawCharSprite('quantum',ctx,640,600,315,t);
  // floating motes
  for(var f2=0;f2<18;f2++){
    var fx=(h(f2*6)+t*0.006)%1*1280, fy=h(f2*13)*720;
    ctx.save(); ctx.globalAlpha=0.08+0.11*Math.sin(t*1.8+f2); ctx.fillStyle=f2%2?'#8a7ab8':'#1e8fa8';
    ctx.fillRect(fx,160+fy*0.5,2.2,2.2); ctx.restore();
  }
}

/* ================= HOTSPOT MARKERS ================= */
function drawHotspots(ctx,eraId,t,hoveredId){
  var hs=HOTSPOTS[eraId]||[];
  var diff=DIFFS[(typeof S!=='undefined'&&S.diff)?S.diff:'medium'];
  var mAlpha=diff.marker, labelsAlways=diff.labels==='always';
  for(var i=0;i<hs.length;i++){
    var hp=hs[i];
    var pulse=0.5+Math.sin(t*2.6+i*1.7)*0.25;
    var isHover=hp.id===hoveredId;
    ctx.save();
    // base ring
    ctx.strokeStyle=isHover?'rgba(255,255,255,.95)':'rgba(46,204,113,'+((0.4+pulse*0.3)*mAlpha)+')';
    ctx.lineWidth=isHover?2.6:2;
    ctx.beginPath(); ctx.arc(hp.x,hp.y,hp.r*0.5+pulse*3,0,Math.PI*2); ctx.stroke();
    // inner dot
    ctx.fillStyle=isHover?'#fff':'rgba(46,204,113,'+(0.7*mAlpha)+')';
    ctx.beginPath(); ctx.arc(hp.x,hp.y,3.5,0,Math.PI*2); ctx.fill();
    // label chip on hover (or always on easy)
    if(isHover||labelsAlways){
      ctx.font='700 12px Inter,system-ui';
      var tw=ctx.measureText(hp.label).width;
      ctx.fillStyle='rgba(8,12,18,'+(labelsAlways?0.72:0.9)+')';
      rr(ctx,hp.x-tw/2-12,hp.y-hp.r*0.5-44,tw+24,26,13); ctx.fill();
      ctx.strokeStyle='rgba(46,204,113,'+(labelsAlways?0.45:0.9)+')'; ctx.lineWidth=1.4; rr(ctx,hp.x-tw/2-12,hp.y-hp.r*0.5-44,tw+24,26,13); ctx.stroke();
      ctx.fillStyle=labelsAlways?'rgba(185,245,210,.85)':'#b9f5d2'; ctx.textAlign='center';
      ctx.fillText(hp.label,hp.x,hp.y-hp.r*0.5-26);
      ctx.textAlign='left';
    }
    ctx.restore();
  }
}

/* ================= GAMEPLAY: catch the clocks ================= */
function drawGlowClock(ctx,x,y,r,t,alpha,scale,accent){
  ctx.save();
  ctx.globalAlpha=alpha;
  ctx.translate(x,y); ctx.scale(scale,scale);
  // halo
  var pulse=1+0.08*Math.sin(t*6);
  var g=ctx.createRadialGradient(0,0,r*0.2,0,0,r*2.4);
  g.addColorStop(0,'rgba(46,204,113,.30)'); g.addColorStop(1,'rgba(46,204,113,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,r*2.4*pulse,0,Math.PI*2); ctx.fill();
  // dashed orbit ring
  ctx.save(); ctx.rotate(t*1.4);
  ctx.strokeStyle='rgba(46,204,113,'+(0.4+0.25*Math.sin(t*5))+')'; ctx.lineWidth=2;
  ctx.setLineDash([6,8]);
  ctx.beginPath(); ctx.arc(0,0,r*1.42*pulse,0,Math.PI*2); ctx.stroke();
  ctx.restore();
  // face
  ctx.fillStyle='#0b1520'; ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle=accent; ctx.lineWidth=r*0.09; ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.5)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.arc(0,0,r*0.92,0,Math.PI*2); ctx.stroke();
  // ticks
  ctx.strokeStyle='rgba(185,245,210,.85)'; ctx.lineWidth=Math.max(1.4,r*0.05);
  for(var i=0;i<12;i++){
    var a=i*Math.PI/6 - Math.PI/2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a)*r*0.78,Math.sin(a)*r*0.78);
    ctx.lineTo(Math.cos(a)*r*0.9,Math.sin(a)*r*0.9);
    ctx.stroke();
  }
  // hands — spinning fast, alive
  ctx.strokeStyle='#dffce9'; ctx.lineCap='round';
  ctx.lineWidth=r*0.08;
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(t*2.6)*r*0.52,Math.sin(t*2.6)*r*0.52); ctx.stroke();
  ctx.lineWidth=r*0.06;
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(-t*4.2)*r*0.74,Math.sin(-t*4.2)*r*0.74); ctx.stroke();
  // center cap
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(0,0,r*0.12,0,Math.PI*2); ctx.fill();
  ctx.restore();
}

function drawGameplayFrame(ctx,t,gp){
  ctx.clearRect(0,0,CFG.W,CFG.H);
  // deep background with slow vortex rings
  var bg=ctx.createRadialGradient(640,360,40,640,360,780);
  bg.addColorStop(0,'#0b1220'); bg.addColorStop(.55,'#060a12'); bg.addColorStop(1,'#020308');
  ctx.fillStyle=bg; ctx.fillRect(0,0,1280,720);
  ctx.save(); ctx.translate(640,360);
  for(var r2=0;r2<4;r2++){
    ctx.strokeStyle='rgba(46,204,113,'+(0.05-r2*0.008)+')';
    ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.arc(0,0,200+r2*130+t*(8+r2*3),0,Math.PI*2); ctx.stroke();
  }
  ctx.restore();
  // clocks
  for(var i=0;i<gp.clocks.length;i++){
    var c=gp.clocks[i];
    var frac=c.life/c.max;
    var alpha=frac<0.45?frac/0.45:1;
    var scale=0.88+0.12*frac;
    drawGlowClock(ctx,c.x,c.y,c.r,t,alpha*0.95,scale,'#2ecc71');
  }
  // particles + shockwave rings
  for(var j=0;j<gp.parts.length;j++){
    var p=gp.parts[j];
    var a2=clamp(p.life/p.max,0,1);
    if(p.ring){
      ctx.save(); ctx.globalAlpha=a2*0.8;
      ctx.strokeStyle=p.color; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r*(1+(1-a2)*2.2),0,Math.PI*2); ctx.stroke();
      ctx.restore();
    }else{
      ctx.save(); ctx.globalAlpha=a2;
      ctx.fillStyle=p.color;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.size*(0.5+0.5*a2),0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
  }
  // floating +10 text
  for(var k=0;k<gp.floaters.length;k++){
    var f=gp.floaters[k];
    ctx.save(); ctx.globalAlpha=clamp(f.life/f.max,0,1);
    ctx.font='900 30px Inter,system-ui'; ctx.textAlign='center';
    ctx.shadowColor=f.color; ctx.shadowBlur=14;
    ctx.fillStyle=f.color;
    ctx.fillText(f.text,f.x,f.y);
    ctx.restore();
  }
  ctx.textAlign='left';
}

/* ================= WARP OVERLAY ================= */
function drawWarpFrame(ctx,p,from,to){
  var W=CFG.W,H=CFG.H;
  ctx.clearRect(0,0,W,H);
  var t=p.t, prog=clamp(t/p.dur,0,1);
  // color transition
  var flash=Math.sin(prog*Math.PI);
  var mid=lerp(from,to,prog);
  ctx.fillStyle=mid;
  ctx.globalAlpha=0.35+flash*0.35;
  ctx.fillRect(0,0,W,H);
  ctx.globalAlpha=1;
  // radial tunnel
  var cx=W/2,cy=H/2;
  var tg=ctx.createRadialGradient(cx,cy,10,cx,cy,W*0.7);
  tg.addColorStop(0,'rgba(255,255,255,'+(0.25*flash)+')');
  tg.addColorStop(.6,'rgba(0,0,0,0)');
  tg.addColorStop(1,'rgba(0,0,0,'+(0.5*flash)+')');
  ctx.fillStyle=tg; ctx.fillRect(0,0,W,H);
  // spinning clock hands
  ctx.save(); ctx.translate(cx,cy);
  var spin=t.spin;
  ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineCap='round';
  for(var h2=0;h2<8;h2++){
    var a=spin+h2*Math.PI/4;
    ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(a)*260,Math.sin(a)*260); ctx.stroke();
    ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(a+Math.PI/2)*340,Math.sin(a+Math.PI/2)*340); ctx.stroke();
  }
  // particles
  for(var i=0;i<60;i++){
    var pa=p.parts[i];
    var px=Math.cos(pa.a)*pa.r, py=Math.sin(pa.a)*pa.r;
    ctx.globalAlpha=pa.a2;
    ctx.fillStyle=pa.c;
    ctx.beginPath(); ctx.arc(cx+px,cy+py,pa.s,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha=1;
}

/* ================= TITLE / END BACKGROUNDS ================= */
function drawTitle(ctx,t,W,H){
  ctx.clearRect(0,0,W,H);
  var bg=ctx.createRadialGradient(W*0.5,H*0.42,10,W*0.5,H*0.42,W*0.75);
  bg.addColorStop(0,'#0e1c38'); bg.addColorStop(.6,'#0a1018'); bg.addColorStop(1,'#06080d');
  ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
  // stars
  for(var i=0;i<110;i++){
    ctx.save(); ctx.globalAlpha=0.2+0.6*h(i*5+Math.floor(t*0.6));
    ctx.fillStyle=i%4?'#fff':'#7de8ff';
    var sx=h(i*13)*W, sy=h(i*17)*H;
    ctx.fillRect(sx,sy,1.6,1.6);
    ctx.restore();
  }
  // warp ring center
  ctx.save(); ctx.translate(W/2,H*0.55);
  for(var r=0;r<3;r++){
    ctx.strokeStyle='rgba(46,204,113,'+(0.25-r*0.06)+')';
    ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(0,0,90+r*60+t*8,0,Math.PI*2); ctx.stroke();
  }
  // rotating clock hands faint
  ctx.strokeStyle='rgba(34,211,238,.3)'; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(t*0.8)*260,Math.sin(t*0.8)*260); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(-t*1.3)*170,Math.sin(-t*1.3)*170); ctx.stroke();
  ctx.restore();
}

function drawEnd(ctx,t,W,H){
  ctx.clearRect(0,0,W,H);
  var bg=ctx.createRadialGradient(W*0.5,H*0.3,10,W*0.5,H*0.3,W*0.8);
  bg.addColorStop(0,'#101a3a'); bg.addColorStop(.55,'#0a0e18'); bg.addColorStop(1,'#06080d');
  ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
  for(var i=0;i<90;i++){
    ctx.save(); ctx.globalAlpha=0.15+0.5*h(i*7+Math.floor(t*0.5));
    ctx.fillStyle=i%3?'#9fd8ff':'#a78bfa';
    ctx.fillRect(h(i*11)*W,h(i*19)*H,1.6,1.6);
    ctx.restore();
  }
  // gentle clock ring
  ctx.save(); ctx.translate(W/2,H*0.72);
  ctx.strokeStyle='rgba(46,204,113,.22)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(0,0,70+t*6,0,Math.PI*2); ctx.stroke();
  ctx.strokeStyle='rgba(34,211,238,.2)';
  ctx.beginPath(); ctx.arc(0,0,110,0,Math.PI*2); ctx.stroke();
  ctx.restore();
}
