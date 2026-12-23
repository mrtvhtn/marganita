function startSea(){
  if(SEA_ON)return;
  if(!ACTX){
    ACTX=new(window.AudioContext||window.webkitAudioContext)();
    var b=ACTX.createBuffer(1,ACTX.sampleRate*4,ACTX.sampleRate),d=b.getChannelData(0),l=0;
    for(var i=0;i<d.length;i++){var w=Math.random()*2-1;d[i]=(l+(0.02*w))/1.02;l=d[i];d[i]*=1.8;}
    var s=ACTX.createBufferSource();s.buffer=b;s.loop=true;
    var f=ACTX.createBiquadFilter();f.type='lowpass';f.frequency.value=320;
    SEA_GAIN=ACTX.createGain();SEA_GAIN.gain.value=0.045;
    s.connect(f);f.connect(SEA_GAIN);SEA_GAIN.connect(ACTX.destination);s.start();
  }
  if(ACTX.state==='suspended')ACTX.resume();
  SEA_ON=true;
  var n=[440,523.25,659.25,783.99,880,1046.5];
  CHIME=setInterval(function(){if(!SEA_ON||!ACTX)return;var o=ACTX.createOscillator(),g=ACTX.createGain();o.type='sine';o.frequency.value=n[Math.floor(Math.random()*n.length)];g.gain.setValueAtTime(0.0001,ACTX.currentTime);g.gain.exponentialRampToValueAtTime(0.022,ACTX.currentTime+0.15);g.gain.exponentialRampToValueAtTime(0.0001,ACTX.currentTime+2.8);o.connect(g);g.connect(ACTX.destination);o.start();o.stop(ACTX.currentTime+2.9);},2800);
}
function toggleSea(){if(!SEA_ON){startSea();}else{SEA_ON=false;clearInterval(CHIME);if(SEA_GAIN)SEA_GAIN.gain.value=0.0001;}render();}
function play(s){startSea();render();if(CUR_AUDIO)CUR_AUDIO.pause();CUR_AUDIO=new Audio(s+'?v='+Date.now());CUR_AUDIO.play().catch(function(){});}

function openScroll(){OPENED=true;startSea();render();}

function openInfo(){
  var m=document.getElementById('mod'), b=document.getElementById('mbody');
  b.innerHTML=LANG==='en'
    ?'<h3 style="color:#ffe08a;margin-top:0">ℹ Curatorial &amp; Pedagogical Note</h3><p><b>Manuscript Source:</b> Inspired by the <i>Hymn of the Pearl</i> preserved in the 10th-century Syriac codex <b>British Library Add. MS 14645</b> (Edessa, 3rd century CE).</p><p><b>Methodology:</b> Combines K. D. Ushinsky’s living-story pedagogy with acoustic immersion (sea &amp; pearl harmonics), interactive word transformation, and a Syriac-Aramaic cryptex.</p><button class="voice" onclick="document.getElementById(\'mod\').style.display=\'none\'">Close</button>'
    :'<h3 style="color:#ffe08a;margin-top:0">ℹ Для кураторов и педагогов</h3><p><b>Рукописный источник:</b> По мотивам сирийско-арамейской <i>«Песни о Жемчужине»</i> из кодекса X века <b>British Library Add. MS 14645</b> (Эдесса, III век н. э.).</p><p><b>Методика:</b> Педагогика живого образа К. Д. Ушинского, акустическое погружение (шум моря и жемчужные переливы) и превращение древних слов в образы внутри рассказа.</p><button class="voice" onclick="document.getElementById(\'mod\').style.display=\'none\'">Понятно</button>';
  m.style.display='block';
}

function hit(el,id){
  var w=WORDS[id], box=document.getElementById('wbox');
  el.innerHTML=w.svg;
  box.style.display='block';
  box.innerHTML=w.svg+'<div style="font-size:20px;color:#d9bc75;margin-top:4px">'+w.syr+'</div><b style="color:#ffe08a;font-size:17px">'+w.ar+' • '+w.tr+'</b><div style="font-size:12px;color:#cbb994;margin:3px 0">'+(LANG==='en'?'Root: ':'Корень: ')+w.root+'</div><p style="font-size:13.5px;margin:6px 0">'+(LANG==='en'?w.de:w.dr)+'</p><button class="pill" onclick="mic()">'+(LANG==='en'?'🎤 Pronounce Word':'🎤 Произнести слово')+'</button><div id="mres" style="font-size:12px;color:#a8e6cf;margin-top:6px"></div>';
  play(id+'.mp3');
}

function mic(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition, o=document.getElementById('mres');
  if(!SR){o.textContent=LANG==='en'?'Use Chrome / Safari for mic':'Микрофон работает в Chrome / Safari';return;}
  var r=new SR();r.lang='he-IL';o.textContent=LANG==='en'?'Listening...':'Слушаю...';
  r.onresult=function(e){o.textContent=(LANG==='en'?'✦ Heard: «':'✦ Услышано: «')+e.results[0][0].transcript+'»';};
  r.onerror=function(){o.textContent=LANG==='en'?'Allow mic access':'Разрешите микрофон';};
  r.start();
}

function guess(id){
  var target=WLIST[Q_IDX];
  if(id===target.ar){
    FOUND[id]=true;
    if(Q_IDX<WLIST.length-1){Q_IDX++;} else {STEP=2;}
    render();
  } else {
    var msg=document.getElementById('cmsg');
    if(msg) msg.textContent=LANG==='en'?'✦ Look closely at the symbol and root, try again...':'✦ Присмотритесь к символу и корню, попробуйте ещё раз...';
  }
}

function downloadScrollCert(){
  var name=(document.getElementById('gname').value||'Keeper of the Pearl').trim();
  var c=document.createElement('canvas'); c.width=1200; c.height=1600;
  var x=c.getContext('2d');
  x.fillStyle='#070e1a'; x.fillRect(0,0,1200,1600);
  x.fillStyle='#52351e'; x.strokeStyle='#d9bc75'; x.lineWidth=4;
  x.fillRect(90,90,1020,44); x.strokeRect(90,90,1020,44);
  x.fillRect(90,1466,1020,44); x.strokeRect(90,1466,1020,44);
  var g=x.createLinearGradient(120,134,1080,1466);
  g.addColorStop(0,'#efe0c4'); g.addColorStop(0.5,'#dfc599'); g.addColorStop(1,'#cbb082');
  x.fillStyle=g; x.fillRect(125,134,950,1332);
  x.strokeStyle='#8c6239'; x.lineWidth=3; x.strokeRect(150,160,900,1280);
  x.fillStyle='rgba(92,62,34,0.12)'; x.font='30px serif'; x.textAlign='center';
  var orig=['ܟܕ ܛܠܝܐ ܗܘܝܬ ܒܒܝܬ ܐܒܝ','ܘܒܡܠܟܘܬܗ ܢܦܫܝ ܢܝܚܐ ܗܘܬ','ܡܪܓܢܝܬܐ ܚܕܐ ܕܒܝܡܐ','ܘܐܬܬ ܐܓܪܬܐ ܐܝܟ ܢܫܪܐ ܘܦܪܚܬ'];
  for(var r=0;r<18;r++){ x.fillText(orig[r%4],600,220+r*68); }
  x.strokeStyle='#7c2818'; x.lineWidth=4;
  x.beginPath(); x.moveTo(490,340); x.bezierCurveTo(510,240,690,240,710,340); x.bezierCurveTo(660,390,540,390,490,340); x.stroke();
  var pg=x.createRadialGradient(590,315,5,600,325,38);
  pg.addColorStop(0,'#ffffff'); pg.addColorStop(1,'#e6d5b8');
  x.fillStyle=pg; x.beginPath(); x.arc(600,325,36,0,Math.PI*2); x.fill(); x.stroke();
  x.fillStyle='#5c3e22'; x.font='26px Georgia,serif';
  x.fillText('BRITISH LIBRARY MS ADD. 14645 • HERITAGE SCROLL',600,450);
  x.fillStyle='#7c2818'; x.font='bold 52px serif';
  x.fillText('ܡܪܓܢܝܬܐ  •  מַרְגָּנִיתָא',600,540);
  x.fillStyle='#2c1a0e'; x.font='bold 46px Georgia,serif';
  x.fillText('CERTIFICATE OF THE PEARL KEEPER',600,630);
  x.font='italic 30px Georgia,serif'; x.fillStyle='#4a3219';
  x.fillText('This ancient scroll is hereby inscribed for',600,720);
  x.fillStyle='#7c2818'; x.font='bold 58px Georgia,serif';
  x.fillText(name,600,820);
  x.strokeStyle='#8c6239'; x.lineWidth=2; x.beginPath(); x.moveTo(300,845); x.lineTo(900,845); x.stroke();
  x.fillStyle='#2c1a0e'; x.font='28px Georgia,serif';
  x.fillText('For awakening the Classical Syriac-Aramaic roots',600,930);
  x.fillText('and completing the living mystery of',600,975);
  x.font='italic bold 34px Georgia,serif';
  x.fillText('«The Hymn of the Pearl» (Edessa, 3rd Century CE)',600,1035);
  x.fillStyle='#5c3e22'; x.font='24px Georgia,serif';
  x.fillText('Author, Voice & Concept: Marta Vakhtina',600,1260);
  x.fillText('Atelier Lumière & Mer • 2026',600,1300);
  var a=document.createElement('a'); a.download='Hymn_of_the_Pearl_Scroll_'+name.replace(/\s+/g,'_')+'.jpg'; a.href=c.toDataURL('image/jpeg',0.95); a.click();
}
function render(){
  var en=LANG==='en', app=document.getElementById('app');
  if(!OPENED){
    app.innerHTML='<div style="text-align:center;padding:24px 10px">'+
      '<div class="sub">British Library Syriac MS Add. 14645 • 3rd Century CE</div>'+
      '<h1>'+(en?'The Hymn of the Pearl':'Песнь о Жемчужине')+'</h1>'+
      '<p style="font-size:13.5px;color:#d9c49e;font-style:italic">'+(en?'Touch the sealed parchment scroll to unroll the ancient story':'Прикоснитесь к запечатанному свитку, чтобы развернуть древнюю притчу')+'</p>'+
      '<div onclick="openScroll()" style="cursor:pointer;margin:24px auto;max-width:340px">'+
        '<svg viewBox="0 0 360 140" style="width:100%;display:block">'+
          '<rect x="30" y="36" width="300" height="68" rx="14" fill="#dfc599" stroke="#8c6239" stroke-width="2"/>'+
          '<rect x="16" y="28" width="18" height="84" rx="7" fill="#52351e" stroke="#d9bc75" stroke-width="1.5"/>'+
          '<rect x="326" y="28" width="18" height="84" rx="7" fill="#52351e" stroke="#d9bc75" stroke-width="1.5"/>'+
          '<rect x="166" y="35" width="28" height="70" fill="#7c2818"/>'+
          '<circle cx="180" cy="70" r="20" fill="#d9bc75" stroke="#fff8e7" stroke-width="2"/>'+
          '<text x="180" y="75" text-anchor="middle" fill="#362010" font-size="13" font-family="serif">ܡܪܓܢܝܬܐ</text>'+
        '</svg>'+
        '<div class="voice" style="display:inline-block">'+(en?'✦ Unroll the Ancient Scroll ✦':'✦ Развернуть древний свиток ✦')+'</div>'+
      '</div>'+
      '<div><button class="pill '+(en?'on':'')+'" onclick="LANG=\'en\';render()">EN</button> <button class="pill '+(!en?'on':'')+'" onclick="LANG=\'ru\';render()">RU</button></div>'+
    '</div>';
    return;
  }
  var body='';
  if(STEP===0){
    var p=PAGES[PG];
    body='<div class="card"><div class="sub">'+(en?p.te:p.tr)+'</div><h2 style="color:#ffe08a;margin:4px 0;font-weight:normal">'+(en?p.ti_en:p.ti_ru)+'</h2>'+
      '<button class="voice" onclick="play(\''+p.a+'\')">'+(en?'▶ Listen with Sea &amp; Pearls':'▶ Слушать с шумом моря и жемчужин')+'</button>'+
      '<div class="txt">'+(en?p.he:p.hr)+'</div>'+
      '<div class="card" id="wbox" style="display:none;background:#070e1a"></div>'+
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px">'+
        '<button class="pill" onclick="PG--;render()" '+(PG===0?'disabled style="opacity:.3"':'')+'>'+(en?'← Prev':'← Назад')+'</button>'+
        '<span style="font-size:12px;color:#9e864c">'+(PG+1)+' / '+PAGES.length+'</span>'+
        (PG<PAGES.length-1?'<button class="pill" onclick="PG++;render()">'+(en?'Next →':'Вперёд →')+'</button>':'<button class="voice" style="margin:0" onclick="STEP=1;render()">'+(en?'Open Cryptex →':'Открыть Криптекс →')+'</button>')+
      '</div></div>';
  } else if(STEP===1){
    var q=WLIST[Q_IDX];
    var rings=WLIST.map(function(w,i){var ok=FOUND[w.ar];return '<span style="display:inline-block;padding:4px 8px;margin:2px;border-radius:6px;border:1px solid '+(ok?'#a8e6cf':'#c9a654')+';color:'+(ok?'#a8e6cf':'#ffe08a')+'">'+(ok?w.syr:'?')+'</span>';}).join('');
    body='<div class="card"><div class="sub">'+(en?'Syriac-Aramaic Cryptex • Seal '+(Q_IDX+1)+' of 6':'Арамейский Криптекс • Печать '+(Q_IDX+1)+' из 6')+'</div><div>'+rings+'</div><div style="margin:10px 0">'+q.svg+'</div><p style="font-size:13.5px">'+(en?q.de:q.dr)+'</p><div id="cmsg" style="font-size:12px;color:#ffe08a;min-height:18px"></div><div class="grid">'+WLIST.map(function(w){return '<div class="tile" onclick="guess(\''+w.ar+'\')"><div style="color:#ffe08a;font-size:18px">'+w.syr+' • '+w.ar+'</div><div style="font-size:11px;color:#cbb994">Root: '+w.root+'</div></div>';}).join('')+'</div></div>';
  } else {
    body='<div class="card" style="border:1.5px solid #ffe08a"><div class="sub">'+(en?'Royal Scroll Certificate':'Именная грамота-свиток')+'</div><h2 style="color:#ffe08a">✦ ܡܪܓܢܝܬܐ • מַרְגָּנִיתָא ✦</h2><p style="font-size:13.5px">'+(en?'Enter your name to inscribe and download your personal Pearl Keeper Scroll:':'Впишите ваше имя, чтобы создать и скачать именную грамоту-свиток:')+'</p><input id="gname" placeholder="'+(en?'Your Name / Ваше имя':'Ваше имя / Your Name')+'" style="width:82%;padding:10px;border-radius:8px;border:1px solid #c9a654;background:#070e1a;color:#ffe08a;font-family:Georgia,serif;font-size:15px;text-align:center;margin-bottom:10px"><br><button class="voice" onclick="downloadScrollCert()">📜 '+(en?'Download Inscribed Scroll (JPG)':'Скачать именную грамоту-свиток')+'</button><div style="font-size:11.5px;color:#d9bc75;margin-top:10px">Marta Vakhtina • Atelier Lumière &amp; Mer • British Library MS Add. 14645</div></div>';
  }
  var tabs=en?['1. Story','2. Cryptex','3. Scroll Seal']:['1. История','2. Криптекс','3. Грамота'];
  app.innerHTML='<div class="bar"><button class="pill '+(SEA_ON?'on':'')+'" onclick="toggleSea()">'+(en?(SEA_ON?'🌊 Sea & Pearls: ON':'🌊 Sea & Pearls'):(SEA_ON?'🌊 Море и жемчуг: ВКЛ':'🌊 Море и жемчуг'))+'</button><button class="pill" onclick="openInfo()">ℹ '+(en?'Curators':'Кураторам')+'</button><div><button class="pill '+(en?'on':'')+'" onclick="LANG=\'en\';render()">EN</button> <button class="pill '+(!en?'on':'')+'" onclick="LANG=\'ru\';render()">RU</button></div></div><div class="sub">British Library MS Add. 14645 • Interactive Heritage</div><h1>'+(en?'The Hymn of the Pearl':'Песнь о Жемчужине')+'</h1><div class="steps" style="grid-template-columns:repeat(3,1fr)">'+tabs.map(function(t,i){return '<div class="st '+(STEP===i?'act':'')+'" onclick="STEP='+i+';render()">'+t+'</div>';}).join('')+'</div>'+body;
}
render();
