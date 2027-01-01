'use strict';
var SMARTLINK='https://asiafilm.org/4/a94b6b0340372cd20a1033f086a19c17';
var THEMES={
  forest:{main:'#2f6f4e',accent:'#e9b44c',soft:'#e6f2e9',ink:'#22332a'},
  ocean:{main:'#16697a',accent:'#f4a259',soft:'#e2f1f4',ink:'#1d3038'},
  plum:{main:'#6d3b63',accent:'#e8b4d8',soft:'#f6eaf3',ink:'#352233'},
  terracotta:{main:'#b5522f',accent:'#f2c57c',soft:'#faece3',ink:'#3a261c'},
  ink:{main:'#2b2d42',accent:'#ef8354',soft:'#e8e9f2',ink:'#23243a'}
};
var PRESETS={
  morning:['Wake up at 6 AM','Make the bed','Drink a glass of water','10 minutes of stretching','No phone for 30 minutes','Plan top 3 tasks','Healthy breakfast'],
  health:['Drink 8 glasses of water','Walk 8,000 steps','Eat 5 fruit & veg','No added sugar','Take vitamins','Sleep by 10:30 PM','10 minutes of sunlight'],
  study:['Read 20 pages','Study 1 hour','Review flashcards','Write 300 words','No social media before noon','Practice a language','Plan tomorrow'],
  kids:['Brush teeth morning & night','Make the bed','Read for 15 minutes','Tidy toys','Homework done','Help with one chore','Lights out on time'],
  fitness:['Workout 30 minutes','10,000 steps','Protein with every meal','Stretch 10 minutes','No late-night snacking','Track calories','Sleep 7+ hours']
};
function $(id){return document.getElementById(id)}
function monthLabel(v){if(!v)return'';var p=v.split('-');var names=['January','February','March','April','May','June','July','August','September','October','November','December'];return names[+p[1]-1]+' '+p[0]}
function daysInMonth(v){if(!v)return 31;var p=v.split('-');return new Date(+p[0],+p[1],0).getDate()}
function parseHabits(text){return text.split('\n').map(function(s){return s.trim()}).filter(Boolean).slice(0,15)}
function columns(mode,month){
  if(mode==='weekly')return ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  var d=daysInMonth(month),out=[];for(var i=1;i<=d;i++)out.push(String(i));return out;
}
function draw(){
  var c=$('preview');if(!c)return;var ctx=c.getContext('2d');
  var paper=$('paper').value;
  c.width=(paper==='a4'?1754:1650);c.height=(paper==='a4'?1240:1275);
  var t=THEMES[$('theme').value]||THEMES.forest;
  var mode=$('mode').value,habits=parseHabits($('habits').value);
  if(!habits.length)habits=['My habit'];
  var cols=columns(mode,$('month').value);
  ctx.fillStyle='#fffdf6';ctx.fillRect(0,0,c.width,c.height);
  ctx.fillStyle=t.main;ctx.fillRect(0,0,c.width,170);
  ctx.fillStyle='#fff';ctx.textAlign='center';
  ctx.font='bold 60px Georgia,serif';
  var name=($('title').value||'Habit Tracker').trim();
  ctx.fillText(name,c.width/2,82);
  ctx.font='32px Verdana';
  var sub=mode==='weekly'?'Weekly habit chart':monthLabel($('month').value)+'  •  Tick each day you complete a habit';
  ctx.fillText(sub,c.width/2,138);
  var x0=56,x1=c.width-56,y0=214,labelW=mode==='weekly'?520:430;
  var gridW=x1-x0-labelW,cw=gridW/cols.length;
  var avail=c.height-y0-96,rh=Math.min(76,avail/(habits.length+1));
  /* header row */
  ctx.font='bold '+(mode==='weekly'?30:24)+'px Verdana';
  ctx.fillStyle=t.accent;ctx.fillRect(x0,y0,labelW,rh);
  ctx.fillStyle=t.ink;ctx.textAlign='left';ctx.fillText('Habit',x0+18,y0+rh/2+10);
  ctx.textAlign='center';
  cols.forEach(function(col,i){
    var x=x0+labelW+i*cw;
    ctx.fillStyle=t.accent;ctx.fillRect(x,y0,cw,rh);
    ctx.strokeStyle='#cbbd97';ctx.strokeRect(x,y0,cw,rh);
    ctx.fillStyle=t.ink;ctx.fillText(col,x+cw/2,y0+rh/2+9);
  });
  ctx.strokeRect(x0,y0,labelW,rh);
  var mark=$('mark').value;
  habits.forEach(function(h,r){
    var y=y0+rh*(r+1);
    ctx.fillStyle=(r%2?t.soft:'#ffffff');ctx.fillRect(x0,y,labelW,rh);
    ctx.strokeStyle='#cbbd97';ctx.strokeRect(x0,y,labelW,rh);
    ctx.fillStyle=t.ink;ctx.textAlign='left';
    var fs=30;ctx.font=fs+'px Verdana';
    while(ctx.measureText(h).width>labelW-32&&fs>17){fs-=2;ctx.font=fs+'px Verdana'}
    ctx.fillText(h,x0+18,y+rh/2+fs/3);
    ctx.textAlign='center';
    cols.forEach(function(col,i){
      var x=x0+labelW+i*cw;
      ctx.fillStyle=(r%2?t.soft:'#ffffff');ctx.fillRect(x,y,cw,rh);
      ctx.strokeStyle='#cbbd97';ctx.strokeRect(x,y,cw,rh);
      var cx=x+cw/2,cy=y+rh/2,s=Math.min(cw,rh)*0.30;
      ctx.strokeStyle=t.main;ctx.lineWidth=2.5;
      if(mark==='circle'){ctx.beginPath();ctx.arc(cx,cy,s,0,Math.PI*2);ctx.stroke()}
      else if(mark==='star'){ctx.fillStyle='#d9b23c';ctx.font=Math.round(s*2.1)+'px Verdana';ctx.fillText('☆',cx,cy+s*0.75)}
      else{ctx.strokeRect(cx-s,cy-s,s*2,s*2)}
      ctx.lineWidth=1;
    });
  });
  ctx.fillStyle=t.main;ctx.font='italic 29px Georgia,serif';ctx.textAlign='center';
  ctx.fillText('Small steps every day beat big steps once in a while.  •  StreakSheet',c.width/2,c.height-38);
  saveSettings();renderCheckin(habits);
}
var pending=null;
function gate(kind){pending=kind;var m=$('gateModal');m.hidden=false;var s2=$('gateStep2');s2.disabled=true;s2.classList.add('disabled');$('gateStep1').focus()}
function download(){
  var c=$('preview'),kind=pending;$('gateModal').hidden=true;pending=null;
  if(kind==='png'){var a=document.createElement('a');a.download='habit-tracker.png';a.href=c.toDataURL('image/png');a.click()}
  else if(window.jspdf){var pdf=new window.jspdf.jsPDF({unit:'px',format:[c.width,c.height],orientation:'landscape'});pdf.addImage(c.toDataURL('image/png'),'PNG',0,0,c.width,c.height);pdf.save('habit-tracker.pdf')}
  else{window.print()}
}
function saveSettings(){
  try{localStorage.setItem('streaksheet_settings',JSON.stringify({
    title:$('title').value,month:$('month').value,habits:$('habits').value,mode:$('mode').value,
    theme:$('theme').value,paper:$('paper').value,mark:$('mark').value}))}catch(e){}
}
function loadSettings(){
  try{var s=JSON.parse(localStorage.getItem('streaksheet_settings')||'null');if(!s)return false;
    ['title','month','habits','mode','theme','paper','mark'].forEach(function(id){if(s[id]!=null&&$(id))$(id).value=s[id]});
    return true}catch(e){return false}
}
/* today's digital check-in, stored only in this browser */
function todayKey(){return new Date().toISOString().slice(0,10)}
function checkins(){try{return JSON.parse(localStorage.getItem('streaksheet_checkins')||'{}')}catch(e){return{}}}
function renderCheckin(habits){
  var box=$('checkinList');if(!box)return;
  var all=checkins(),done=all[todayKey()]||[];
  box.innerHTML='';
  habits.forEach(function(h){
    var label=document.createElement('label');label.className='check-item';
    var cb=document.createElement('input');cb.type='checkbox';cb.checked=done.indexOf(h)>-1;
    cb.addEventListener('change',function(){
      var a=checkins(),d=a[todayKey()]||[];
      if(cb.checked&&d.indexOf(h)<0)d.push(h);
      if(!cb.checked)d=d.filter(function(x){return x!==h});
      a[todayKey()]=d;localStorage.setItem('streaksheet_checkins',JSON.stringify(a));renderTotals(habits);
    });
    label.appendChild(cb);label.appendChild(document.createTextNode(' '+h));box.appendChild(label);
  });
  renderTotals(habits);
}
function renderTotals(habits){
  var el=$('checkinTotals');if(!el)return;
  var all=checkins(),days=Object.keys(all).filter(function(k){return all[k].length}).length;
  var today=(all[todayKey()]||[]).length;
  el.textContent='Today: '+today+' of '+habits.length+' habits done • '+days+' day'+(days===1?'':'s')+' with a check-in on this device.';
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',function(){
  var savedTheme=localStorage.getItem('streaksheet_theme');
  if(savedTheme==='dark')document.body.classList.add('dark');
  var tb=$('themeBtn');if(tb){tb.textContent=document.body.classList.contains('dark')?'Light':'Dark';
    tb.addEventListener('click',function(){document.body.classList.toggle('dark');var d=document.body.classList.contains('dark');localStorage.setItem('streaksheet_theme',d?'dark':'light');tb.textContent=d?'Light':'Dark'})}
  if(!$('preview'))return;
  var had=loadSettings();
  if(!had||!$('month').value)$('month').value=new Date().toISOString().slice(0,7);
  var q=new URLSearchParams(location.search);
  if(q.get('preset')&&PRESETS[q.get('preset')])$('habits').value=PRESETS[q.get('preset')].join('\n');
  if(q.get('mode')==='weekly'||q.get('mode')==='monthly')$('mode').value=q.get('mode');
  ['title','month','habits','mode','theme','paper','mark'].forEach(function(id){$(id).addEventListener('input',draw);$(id).addEventListener('change',draw)});
  document.querySelectorAll('[data-preset]').forEach(function(btn){
    btn.addEventListener('click',function(){$('habits').value=PRESETS[btn.getAttribute('data-preset')].join('\n');draw()});
  });
  draw();
  $('printBtn').addEventListener('click',function(){var w=window.open('','_blank');w.document.write('<img src="'+$('preview').toDataURL('image/png')+'" style="width:100%">');w.document.close();w.focus();setTimeout(function(){w.print()},350)});
  $('pngBtn').addEventListener('click',function(){gate('png')});
  $('pdfBtn').addEventListener('click',function(){gate('pdf')});
  $('gateStep1').addEventListener('click',function(){window.open(SMARTLINK,'_blank','noopener');var s=$('gateStep2');s.disabled=false;s.classList.remove('disabled')});
  $('gateStep2').addEventListener('click',download);
  $('gateClose').addEventListener('click',function(){$('gateModal').hidden=true;pending=null});
});
if(typeof module!=='undefined'){module.exports={monthLabel:monthLabel,daysInMonth:daysInMonth,parseHabits:parseHabits,columns:columns,THEMES:THEMES,PRESETS:PRESETS}}
