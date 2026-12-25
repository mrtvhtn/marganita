var Q_IDX=0, HINT_ON=false, CUR_WORD=null;

function startSea(){
  if(SEA_ON)return;
  if(!ACTX){
    ACTX=new(window.AudioContext||window.webkitAudioContext)();
    var b=ACTX.createBuffer(1,ACTX.sampleRate*4,ACTX.sampleRate),d=b.getChannelData(0),l=0;
    for(var i=0;i<d.length;i++){var w=Math.random()*2-1;d[i]=(l+(0.02*w))/1.02;l=d[i];d[i]*=1.8;}
    var s=ACTX.createBufferSource();s.buffer=b;s.loop=true;
    var f=ACTX.createBiquadFilter();f.type='lowpass';f.frequency.value=320;
    SEA_GAIN=ACTX.createGain();SEA_GAIN.gain.value=0.035;
    s.connect(f);f.connect(SEA_GAIN);SEA_GAIN.connect(ACTX.destination);s.start();
  }
  if(ACTX.state==='suspended')ACTX.resume();
  SEA_ON=true;
  var n=[440,523.25,659.25,783.99,880,1046.5];
  CHIME=setInterval(function(){if(!SEA_ON||!ACTX)return;var o=ACTX.createOscillator(),g=ACTX.createGain();o.type='sine';o.frequency.value=n[Math.floor(Math.random()*n.length)];g.gain.setValueAtTime(0.0001,ACTX.currentTime);g.gain.exponentialRampToValueAtTime(0.018,ACTX.currentTime+0.15);g.gain.exponentialRampToValueAtTime(0.0001,ACTX.currentTime+2.8);o.connect(g);g.connect(ACTX.destination);o.start();o.stop(ACTX.currentTime+2.9);},3000);
}

function toggleSea(){if(!SEA_ON){startSea();}else{SEA_ON=false;clearInterval(CHIME);if(SEA_GAIN)SEA_GAIN.gain.value=0.0001;}render();}

function play(file){
  startSea();
  if(CUR_AUDIO){CUR_AUDIO.pause();CUR_AUDIO.currentTime=0;}
  var base=file.replace(/\.(mp3|m4a)$/i,'');
  var st=document.getElementById('astat');
  if(st) st.textContent='';
  CUR_AUDIO=new Audio(base+'.m4a');
  CUR_AUDIO.onerror=function(){
    CUR_AUDIO=new Audio(base+'.mp3');
    CUR_AUDIO.onerror=function(){
      if(st) st.textContent=LANG==='en'?'(Upload '+base+'.m4a to repository to hear author voice)':'(Загрузите '+base+'.m4a в репозиторий для озвучки)';
    };
    CUR_AUDIO.play().catch(function(){});
  };
  CUR_AUDIO.play().catch(function(){});
}

function openScroll(){OPENED=true;startSea();render();}

function openInfo(){
  var m=document.getElementById('mod'), b=document.getElementById('mbody');
  b.innerHTML=LANG==='en'
    ?'<h3 style="color:#ffe08a;margin-top:0">ℹ Curatorial &amp; Pedagogical Note</h3><p><b>Manuscript Source:</b> Inspired by the <i>Hymn of the Pearl</i> preserved in the 10th-century Syriac codex <b>British Library Add. MS 14645</b> (Edessa, 3rd century CE).</p><p><b>Methodology:</b> Combines K. D. Ushinsky’s living-story pedagogy with author voice narration, acoustic immersion (sea &amp; pearl harmonics), interactive word transformation, a Syriac-Aramaic cryptex, and an interactive AI Keeper dialogue.</p><button class="voice" onclick="document.getElementById(\'mod\').style.display=\'none\'">Close</button>'
    :'<h3 style="color:#ffe08a;margin-top:0">ℹ Для кураторов и педагогов</h3><p><b>Рукописный источник:</b> По мотивам сирийско-арамейской <i>«Песни о Жемчужине»</i> из кодекса X века <b>British Library Add. MS 14645</b> (Эдесса, III век н. э.).</p><p><b>Методика:</b> Педагогика живого образа К. Д. Ушинского, живой голос автора, акустическое погружение (шум моря и жемчужные переливы), криптекс древних корней и диалог с ИИ-Хранителем свитка.</p><button class="voice" onclick="document.getElementById(\'mod\').style.display=\'none\'">Понятно</button>';
  m.style.display='block';
}

function hit(el,id){
  var w=WORDS[id]; CUR_WORD=w;
  var box=document.getElementById('wbox');
  el.innerHTML=w.svg; box.style.display='block';
  box.innerHTML=w.svg+
    '<div style="font-size:20px;color:#d9bc75;margin-top:4px">'+w.syr+'</div>'+
    '<b style="color:#ffe08a;font-size:17px">'+w.ar+' • '+w.tr+'</b>'+
    '<div style="font-size:12px;color:#cbb994;margin:3px 0">'+(LANG==='en'?'Root: ':'Корень: ')+w.root+'</div>'+
    '<p style="font-size:13.5px;margin:6px 0">'+(LANG==='en'?w.de:w.dr)+'</p>'+
    '<button class="pill" onclick="play(\''+id+'.m4a\')">🔊 '+(LANG==='en'?'Listen to Author':'Слушать слово')+'</button> '+
    '<button class="pill" onclick="mic()">🎤 '+(LANG==='en'?'Pronounce &amp; Check':'Произнести и проверить')+'</button>'+
    '<div id="astat" style="font-size:11px;color:#cbb994;margin-top:4px"></div>'+
    '<div id="mres" style="font-size:12.5px;color:#a8e6cf;margin-top:6px"></div>';
  play(id+'.m4a');
}

function mic(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition, o=document.getElementById('mres');
  if(!SR){
    o.innerHTML=(LANG==='en'?'✦ Say aloud: <b>'+CUR_WORD.tr+'</b> — ':'✦ Произнесите вслух: <b>'+CUR_WORD.tr+'</b> — ')+'<button class="pill" style="padding:2px 8px;font-size:11px" onclick="this.parentNode.innerHTML=\'✦ ✓ Verified!\'">✓ '+(LANG==='en'?'I pronounced it':'Я произнёс(ла)')+'</button>';
    return;
  }
  try{
    var r=new SR(); r.lang='he-IL'; r.interimResults=false;
    o.textContent=LANG==='en'?'🎙 Listening... Speak now':'🎙 Слушаю... Говорите';
    r.onresult=function(e){
      var said=e.results[0][0].transcript;
      var clean=CUR_WORD?CUR_WORD.ar.replace(/[\u0591-\u05C7]/g,''):'';
      var ok=clean && (said.indexOf(clean.slice(0,2))!==-1 || clean.indexOf(said.slice(0,2))!==-1);
      o.innerHTML='✦ '+(LANG==='en'?'Heard: ':'Услышано: ')+'«<b>'+said+'</b>» — '+(ok?'✨ '+(LANG==='en'?'Match!':'Совпадение!'):'✓ '+(LANG==='en'?'Keep practicing':'Попробуйте ещё раз'));
    };
    r.onerror=function(){
      o.innerHTML=(LANG==='en'?'🎙 Mic blocked by browser. Repeat aloud: <b>'+CUR_WORD.tr+'</b> ':'🎙 Микрофон закрыт браузером. Повторите вслух: <b>'+CUR_WORD.tr+'</b> ')+'<button class="pill" style="padding:2px 8px;font-size:11px" onclick="this.parentNode.innerHTML=\'✦ ✓ Verified!\'">✓ OK</button>';
    };
    r.start();
  }catch(err){o.textContent='✓ '+CUR_WORD.tr;}
}

function unlock(ar){FOUND[ar]=true;HINT_ON=false;if(Q_IDX<WLIST.length-1){Q_IDX++;}else{STEP=2;}render();}
var ART=[
  '<div class="scene"><svg viewBox="0 0 360 115" style="width:100%;display:block"><circle cx="180" cy="24" r="12" fill="none" stroke="#ffe08a" stroke-width="1.3"/><path d="M168 19 L173 10 L180 17 L187 10 L192 19 Z" fill="#ffe08a"/><path d="M150 105 C155 68, 205 68, 210 105" fill="rgba(255,224,138,.2)" stroke="#ffe08a" stroke-width="1.5"/><circle cx="180" cy="54" r="10" fill="none" stroke="#ffe08a" stroke-width="1.5"/><circle cx="95" cy="26" r="2" fill="#ffe08a"/><circle cx="265" cy="24" r="2" fill="#ffe08a"/></svg><div class="cap">The Young Prince Under the Stars in His Father’s Kingdom</div></div>',
  '<div class="scene"><svg viewBox="0 0 360 115" style="width:100%;display:block"><path d="M10 46 Q60 32 110 46 T210 46 T310 46 T360 46" fill="none" stroke="#d9bc75" stroke-width="1.6"><animateTransform attributeName="transform" type="translate" values="-8 0;8 0;-8 0" dur="4s" repeatCount="indefinite"/></path><path d="M10 66 Q60 52 110 66 T210 66 T310 66 T360 66" fill="none" stroke="#d9bc75" stroke-opacity=".6" stroke-width="1.4"><animateTransform attributeName="transform" type="translate" values="8 0;-8 0;8 0" dur="5s" repeatCount="indefinite"/></path><circle cx="180" cy="92" r="8.5" fill="#fff8e7" stroke="#ffe08a" stroke-width="2"/><path d="M156 96 Q180 110 204 96" fill="none" stroke="#ffe08a" stroke-width="1.4"/></svg><div class="cap">Waves of the Nocturnal Sea Guarding the Pearl</div></div>',
  '<div class="scene"><svg viewBox="0 0 360 115" style="width:100%;display:block"><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="3s" repeatCount="indefinite"/><path d="M115 48 Q155 15 180 44 Q205 15 245 48" fill="none" stroke="#fff8e7" stroke-width="2.2"/><rect x="164" y="49" width="32" height="17" rx="2" fill="#dfc599" stroke="#ffe08a" stroke-width="1.3"/><circle cx="180" cy="57" r="2.5" fill="#9c2b1b"/></g><path d="M40 96 Q180 80 320 96" fill="none" stroke="#d9bc75" stroke-opacity=".5" stroke-width="1.3"/></svg><div class="cap">The White Bird Flying with the Awakening Scroll</div></div>'
];

function downloadScrollCert(){
  var name=(document.getElementById('gname').value||'Keeper of the Pearl').trim();
  var c=document.createElement('canvas'); c.width=1200; c.height=1600; var x=c.getContext('2d');
  x.fillStyle='#070e1a'; x.fillRect(0,0,1200,1600);
  x.fillStyle='#52351e'; x.strokeStyle='#d9bc75'; x.lineWidth=4;
  x.fillRect(90,90,1020,44); x.strokeRect(90,90,1020,44); x.fillRect(90,1466,1020,44); x.strokeRect(90,1466,1020,44);
  var g=x.createLinearGradient(120,134,1080,1466); g.addColorStop(0,'#efe0c4'); g.addColorStop(0.5,'#dfc599'); g.addColorStop(1,'#cbb082');
  x.fillStyle=g; x.fillRect(125,134,950,1332); x.strokeStyle='#8c6239'; x.lineWidth=3; x.strokeRect(150,160,900,1280);
  x.fillStyle='rgba(92,62,34,0.12)'; x.font='30px serif'; x.textAlign='center';
  var orig=['ܟܕ ܛܠܝܐ ܗܘܝܬ ܒܒܝܬ ܐܒܝ','ܘܒܡܠܟܘܬܗ ܢܦܫܝ ܢܝܚܐ ܗܘܬ','ܡܪܓܢܝܬܐ ܚܕܐ ܕܒܝܡܐ','ܘܐܬܬ ܐܓܪܬܐ ܐܝܟ ܢܫܪܐ ܘܦܪܚܬ'];
  for(var r=0;r<18;r++){ x.fillText(orig[r%4],600,220+r*68); }
  x.strokeStyle='#7c2818'; x.lineWidth=4;
  x.beginPath(); x.moveTo(490,340); x.bezierCurveTo(510,240,690,240,710,340); x.bezierCurveTo(660,390,540,390,490,340); x.stroke();
  var pg=x.createRadialGradient(590,315,5,600,325,38); pg.addColorStop(0,'#ffffff'); pg.addColorStop(1,'#e6d5b8');
  x.fillStyle=pg; x.beginPath(); x.arc(600,325,36,0,Math.PI*2); x.fill(); x.stroke();
  x.fillStyle='#5c3e22'; x.font='26px Georgia,serif'; x.fillText('BRITISH LIBRARY MS ADD. 14645 • HERITAGE SCROLL',600,450);
  x.fillStyle='#7c2818'; x.font='bold 52px serif'; x.fillText('ܡܪܓܢܝܬܐ  •  מַרְגָּנִיתָא',600,540);
  x.fillStyle='#2c1a0e'; x.font='bold 46px Georgia,serif'; x.fillText('CERTIFICATE OF THE PEARL KEEPER',600,630);
  x.font='italic 30px Georgia,serif'; x.fillStyle='#4a3219'; x.fillText('This ancient scroll is hereby inscribed for',600,720);
  x.fillStyle='#7c2818'; x.font='bold 58px Georgia,serif'; x.fillText(name,600,820);
  x.strokeStyle='#8c6239'; x.lineWidth=2; x.beginPath(); x.moveTo(300,845); x.lineTo(900,845); x.stroke();
  x.fillStyle='#2c1a0e'; x.font='28px Georgia,serif'; x.fillText('For awakening the Classical Syriac-Aramaic roots',600,930); x.fillText('and completing the living mystery of',600,975);
  x.font='italic bold 34px Georgia,serif'; x.fillText('«The Hymn of the Pearl» (Edessa, 3rd Century CE)',600,1035);
  x.fillStyle='#5c3e22'; x.font='24px Georgia,serif'; x.fillText('Author, Voice & Concept: Marta Vakhtina • 2026',600,1275);
  var a=document.createElement('a'); a.download='Hymn_of_the_Pearl_Scroll_'+name.replace(/\s+/g,'_')+'.jpg'; a.href=c.toDataURL('image/jpeg',0.95); a.click();
}
function render(){
  var en=LANG==='en', app=document.getElementById('app');
  if(!OPENED){
    app.innerHTML='<div style="text-align:center;padding:20px 8px"><div class="sub">British Library Syriac MS Add. 14645 • 3rd Century CE</div><h1>'+(en?'The Hymn of the Pearl':'Песнь о Жемчужине')+'</h1><p style="font-size:13.5px;color:#d9c49e;font-style:italic">'+(en?'Touch the sealed parchment scroll to unroll the ancient story':'Прикоснитесь к запечатанному свитку, чтобы развернуть древнюю притчу')+'</p><div onclick="openScroll()" style="cursor:pointer;margin:20px auto;max-width:340px"><svg viewBox="0 0 360 140" style="width:100%;display:block"><rect x="30" y="36" width="300" height="68" rx="14" fill="#dfc599" stroke="#8c6239" stroke-width="2"/><rect x="16" y="28" width="18" height="84" rx="7" fill="#52351e" stroke="#d9bc75" stroke-width="1.5"/><rect x="326" y="28" width="18" height="84" rx="7" fill="#52351e" stroke="#d9bc75" stroke-width="1.5"/><rect x="166" y="35" width="28" height="70" fill="#7c2818"/><circle cx="180" cy="70" r="20" fill="#d9bc75" stroke="#fff8e7" stroke-width="2"/><text x="180" y="75" text-anchor="middle" fill="#362010" font-size="13" font-family="serif">ܡܪܓܢܝܬܐ</text></svg><div class="voice" style="display:inline-block">'+(en?'✦ Unroll the Ancient Scroll ✦':'✦ Развернуть древний свиток ✦')+'</div></div><div><button class="pill '+(en?'on':'')+'" onclick="LANG=\'en\';render()">EN</button> <button class="pill '+(!en?'on':'')+'" onclick="LANG=\'ru\';render()">RU</button></div></div>';
    return;
  }
  var unrolled='<div class="scene"><img src="scroll.jpg" style="width:100%;max-height:210px;object-fit:cover;border-radius:6px;border:1px solid #8c6239;display:block;margin:0 auto" onerror="this.style.display=\'none\'"><div class="cap">Syriac-Aramaic Manuscript Folio (Estrangelo Script, 10th Century • British Library Collection)</div></div>';
  var body='';
  if(STEP===0){
    var p=PAGES[PG];
    body=(PG===0?unrolled:'')+ART[PG]+'<div class="card"><div class="sub">'+(en?p.te:p.tr)+'</div><h2 style="color:#ffe08a;margin:4px 0;font-weight:normal">'+(en?p.ti_en:p.ti_ru)+'</h2><button class="voice" onclick="play(\''+p.a+'\')">'+(en?'▶ Listen to Author’s Voice &amp; Sea':'▶ Слушать страницу голосом автора')+'</button><div id="astat" style="font-size:11px;color:#cbb994;margin-bottom:6px"></div><div class="txt">'+(en?p.he:p.hr)+'</div><div class="card" id="wbox" style="display:none;background:#070e1a"></div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px"><button class="pill" onclick="PG--;render()" '+(PG===0?'disabled style="opacity:.3"':'')+'>'+(en?'← Prev':'← Назад')+'</button><span style="font-size:12px;color:#9e864c">'+(PG+1)+' / '+PAGES.length+'</span>'+(PG<PAGES.length-1?'<button class="pill" onclick="PG++;render()">'+(en?'Next →':'Вперёд →')+'</button>':'<button class="voice" style="margin:0" onclick="STEP=1;render()">'+(en?'Open Cryptex →':'Открыть Криптекс →')+'</button>')+'</div></div>';
  } else if(STEP===1){
    var q=WLIST[Q_IDX];
    var rings=WLIST.map(function(w){var ok=FOUND[w.ar];return '<span style="display:inline-block;padding:4px 8px;margin:2px;border-radius:6px;border:1px solid '+(ok?'#a8e6cf':'#c9a654')+';color:'+(ok?'#a8e6cf':'#ffe08a')+'">'+(ok?w.syr:'?')+'</span>';}).join('');
    body='<div class="card"><div class="sub">'+(en?'Syriac-Aramaic Cryptex • Seal '+(Q_IDX+1)+' of 6':'Арамейский Криптекс • Печать '+(Q_IDX+1)+' из 6')+'</div><div>'+rings+'</div><div style="margin:10px 0">'+q.svg+'</div><p style="font-size:13.5px">'+(en?q.de:q.dr)+'</p><div class="grid">'+WLIST.map(function(w){var match=w.ar===q.ar;return '<div class="tile" onclick="'+(match?'unlock(\''+w.ar+'\')':'FOUND={};Q_IDX=0;STEP=0;PG=0;render()')+'"><div style="color:#ffe08a;font-size:18px">'+w.syr+' • '+w.ar+'</div><div style="font-size:11px;color:#cbb994">Root: '+w.root+'</div></div>';}).join('')+'</div></div>';
  } else if(STEP===2){
    body='<div class="card" style="border:1.5px solid #ffe08a"><div class="sub">'+(en?'Royal Scroll Certificate':'Именная грамота-свиток')+'</div><h2 style="color:#ffe08a">✦ ܡܪܓܢܝܬܐ • מַרְגָּנִיתָא ✦</h2><p style="font-size:13.5px">'+(en?'Enter your name to inscribe and download your personal Pearl Keeper Scroll:':'Впишите ваше имя, чтобы создать и скачать именную грамоту-свиток:')+'</p><input id="gname" placeholder="'+(en?'Your Name / Ваше имя':'Ваше имя / Your Name')+'" style="width:82%;padding:10px;border-radius:8px;border:1px solid #c9a654;background:#070e1a;color:#ffe08a;font-family:Georgia,serif;font-size:15px;text-align:center;margin-bottom:10px"><br><button class="voice" onclick="downloadScrollCert()">📜 '+(en?'Download Inscribed Scroll (JPG)':'Скачать именную грамоту-свиток')+'</button><div style="font-size:11.5px;color:#d9bc75;margin-top:10px">Marta Vakhtina • 2026 • British Library MS Add. 14645</div></div>';
  } else {
    var list=window.CHAT||[{role:'keeper',syr:'ܫܠܡܐ',tr:'Shlomo',en:'Peace be upon you!',ru:'Мир тебе!'}];
    var msgs=list.map(function(m,idx){
      if(m.role==='user'){return '<div style="text-align:right;margin:8px 0"><span style="display:inline-block;background:rgba(201,166,84,.25);border:1px solid #c9a654;padding:8px 12px;border-radius:12px;color:#fff;font-size:13.5px">'+m.text+'</span></div>';}
      var t=en?m.en:m.ru;
      return '<div style="text-align:left;margin:8px 0;background:#070e1a;border:1px solid rgba(201,166,84,.5);padding:10px 12px;border-radius:12px"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:18px;color:#ffe08a">'+m.syr+'</span><button class="pill" style="padding:2px 8px;font-size:11px" onclick="if(window.speakByIdx)speakByIdx('+idx+')">🔊</button></div><div style="font-size:11.5px;color:#d9bc75;font-style:italic;margin-bottom:4px">'+m.tr+'</div><div style="font-size:13.5px;color:#f2ece1">'+t+'</div></div>';
    }).join('');
    var chips=en?['About the Pearl','The Robe of Light','The White Bird','The Deep Sea']:['О Жемчужине','Одеяние Света','Белая Птица','Глубокое Море'];
    body='<div class="card"><div class="sub">'+(en?'AI Keeper of Edessa • Voice &amp; Text Dialogue':'ИИ-Хранитель Эдессы • Голосовой и текстовый диалог')+'</div><div style="max-height:250px;overflow-y:auto;padding-right:4px">'+msgs+'</div><div id="kstat" style="font-size:11.5px;color:#a8e6cf;margin:4px 0"></div><div style="margin:6px 0">'+chips.map(function(c){return '<button class="pill" style="margin:2px;font-size:11px" onclick="if(window.askKeeper)askKeeper(\''+c+'\')">'+c+'</button>';}).join('')+'</div><div style="display:flex;gap:6px;margin-top:6px"><button class="pill" onclick="if(window.voiceAsk)voiceAsk()" title="Speak">🎙</button><input id="kinput" placeholder="'+(en?'Speak or write...':'Скажите или напишите...')+'" onkeydown="if(event.key===\'Enter\'&&window.askKeeper)askKeeper()" style="flex:1;padding:9px;border-radius:8px;border:1px solid #c9a654;background:#070e1a;color:#ffe08a;font-family:Georgia,serif;font-size:13.5px"><button class="voice" style="margin:0;padding:8px 14px" onclick="if(window.askKeeper)askKeeper()">➤</button></div></div>';
  }
  var tabs=en?['1. Story','2. Cryptex','3. Scroll Seal','4. AI Keeper']:['1. История','2. Криптекс','3. Грамота','4. Хранитель'];
  app.innerHTML='<div class="bar"><button class="pill '+(SEA_ON?'on':'')+'" onclick="toggleSea()">'+(en?(SEA_ON?'🌊 Sea & Pearls: ON':'🌊 Sea & Pearls'):(SEA_ON?'🌊 Море и жемчуг: ВКЛ':'🌊 Море и жемчуг'))+'</button><button class="pill" onclick="openInfo()">ℹ '+(en?'Curators':'Кураторам')+'</button><div><button class="pill '+(en?'on':'')+'" onclick="LANG=\'en\';render()">EN</button> <button class="pill '+(!en?'on':'')+'" onclick="LANG=\'ru\';render()">RU</button></div></div><div class="sub">British Library MS Add. 14645 • Interactive Heritage</div><h1>'+(en?'The Hymn of the Pearl':'Песнь о Жемчужине')+'</h1><div class="steps" style="grid-template-columns:repeat(4,1fr)">'+tabs.map(function(t,i){return '<div class="st '+(STEP===i?'act':'')+'" onclick="STEP='+i+';render()">'+t+'</div>';}).join('')+'</div>'+body;
}
render();
