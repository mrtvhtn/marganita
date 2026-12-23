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
function play(s){startSea();render();if(CUR_AUDIO)CUR_AUDIO.pause();CUR_AUDIO=new Audio(s+'?v='+Date.now());CUR_AUDIO.play().catch(function(){alert(LANG==='en'?'Track '+s+' is ready for upload':'Запись '+s+' ещё не загружена');});}

function openInfo(){
  var m=document.getElementById('mod'), b=document.getElementById('mbody');
  b.innerHTML=LANG==='en'
    ?'<h3 style="color:#ffe08a;margin-top:0">ℹ Curatorial &amp; Pedagogical Note</h3><p><b>Manuscript Source:</b> Inspired by the <i>Hymn of the Pearl</i> preserved in the 10th-century Syriac codex <b>British Library Add. MS 14645</b> (composed in Edessa, 3rd century CE).</p><p><b>Methodology:</b> Combines K. D. Ushinsky’s living-story pedagogy with sensory acoustic immersion (sea &amp; pearl harmonics) and direct visual transformation of Classical Syriac-Aramaic roots.</p><button class="voice" onclick="document.getElementById(\'mod\').style.display=\'none\'">Close</button>'
    :'<h3 style="color:#ffe08a;margin-top:0">ℹ Для кураторов и педагогов</h3><p><b>Рукописный источник:</b> По мотивам сирийско-арамейской <i>«Песни о Жемчужине»</i> из кодекса X века <b>British Library Add. MS 14645</b> (Эдесса, III век н. э.).</p><p><b>Методика:</b> Педагогика живого образа К. Д. Ушинского, акустическое погружение (шум моря и жемчужные переливы) и превращение древних корней в зримые символы.</p><button class="voice" onclick="document.getElementById(\'mod\').style.display=\'none\'">Понятно</button>';
  m.style.display='block';
}

function showWord(idx){
  var w=WORDS[idx], box=document.getElementById('wcard');
  box.style.display='block';
  box.innerHTML=w.svg+'<div style="font-size:20px;color:#d9bc75;margin-top:4px">'+w.syr+'</div><b style="color:#ffe08a;font-size:17px">'+w.ar+' • '+w.tr+'</b><div style="font-size:12px;color:#cbb994;margin:3px 0">'+(LANG==='en'?'Root: ':'Корень: ')+w.root+'</div><p style="font-size:13.5px;margin:6px 0">'+(LANG==='en'?w.de:w.dr)+'</p><button class="pill" onclick="mic()">'+(LANG==='en'?'🎤 Pronounce Aramaic Word':'🎤 Произнести слово')+'</button><div id="mres" style="font-size:12px;color:#a8e6cf;margin-top:6px"></div>';
  play(w.id+'.mp3');
}

function mic(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition, o=document.getElementById('mres');
  if(!SR){o.textContent=LANG==='en'?'Use Chrome / Safari for microphone':'Микрофон работает в Chrome / Safari';return;}
  var r=new SR();r.lang='he-IL';o.textContent=LANG==='en'?'Listening...':'Слушаю...';
  r.onresult=function(e){o.textContent=(LANG==='en'?'✦ Heard: «':'✦ Услышано: «')+e.results[0][0].transcript+'»';};
  r.onerror=function(){o.textContent=LANG==='en'?'Please allow microphone access':'Разрешите доступ к микрофону';};
  r.start();
}

function pick(id){FOUND[id]=true;play(id+'.mp3');render();}

function render(){
  var en=LANG==='en', cnt=Object.keys(FOUND).length;
  var scroll='<div class="scene"><svg viewBox="0 0 360 160" style="width:100%;display:block"><rect x="24" y="8" width="312" height="144" rx="4" fill="#dfc599" stroke="#7d5630" stroke-width="1.5"/><rect x="11" y="4" width="16" height="152" rx="6" fill="#52351e" stroke="#d9bc75"/><rect x="333" y="4" width="16" height="152" rx="6" fill="#52351e" stroke="#d9bc75"/><text x="180" y="36" text-anchor="middle" fill="#362010" font-size="15" font-family="serif">ܟܕ ܛܠܝܐ ܗܘܝܬ ܒܒܝܬ ܐܒܝ</text><text x="180" y="68" text-anchor="middle" fill="#362010" font-size="15" font-family="serif">ܘܒܡܠܟܘܬܗ ܢܦܫܝ ܢܝܚܐ ܗܘܬ</text><text x="180" y="100" text-anchor="middle" fill="#7c2818" font-size="16" font-weight="bold" font-family="serif">ܡܪܓܢܝܬܐ ܚܕܐ ܕܒܝܡܐ</text><text x="180" y="132" text-anchor="middle" fill="#362010" font-size="15" font-family="serif">ܘܐܬܬ ܐܓܪܬܐ ܐܝܟ ܢܫܪܐ ܘܦܪܚܬ</text></svg><div class="cap">British Library Syriac MS Add. 14645 • Edessa, 3rd Century CE</div></div>';

  var body='';
  if(STEP===0){
    body=scroll+CHAPTERS.map(function(c){
      return '<div class="card"><b style="color:#ffe08a">'+(en?c.te:c.tr)+'</b><button class="voice" onclick="play(\''+c.a+'\')">'+(en?'▶ Listen with Sea &amp; Pearls':'▶ Слушать с шумом моря и жемчужин')+'</button><div class="txt">'+(en?c.he:c.hr)+'</div></div>';
    }).join('');
  } else if(STEP===1){
    body='<p style="text-align:center;font-size:13.5px;color:#d9c49e">'+(en?'Touch any Aramaic word to awaken its visual symbol and voice:':'Нажмите на любое арамейское слово, чтобы пробудить его образ и голос:')+'</p><div class="grid">'+WORDS.map(function(w,idx){
      return '<div class="tile" onclick="showWord('+idx+')">'+w.svg+'<div style="color:#ffe08a;font-size:18px">'+w.ar+'</div><div style="font-size:12px;color:#cbb994">'+w.tr+'</div></div>';
    }).join('')+'</div><div class="card" id="wcard" style="display:none"></div>';
  } else if(STEP===2){
    body='<p style="text-align:center;font-size:14px">'+(en?'Gather all 6 sacred symbols of the Prince’s memory ('+cnt+' / 6):':'Соберите все 6 символов памяти юного Принца ('+cnt+' / 6):')+'</p><div class="grid">'+WORDS.map(function(w){
      var ok=FOUND[w.id];
      return '<div class="tile" style="'+(ok?'border-color:#a8e6cf;background:rgba(168,230,207,.12)':'')+'" onclick="pick(\''+w.id+'\')">'+w.svg+'<div style="color:#ffe08a;font-size:16px">'+(ok?'✦ '+w.tr:w.ar)+'</div></div>';
    }).join('')+'</div>'+(cnt===6?'<button class="voice" onclick="STEP=3;render()">'+(en?'Open Royal Seal →':'Открыть Грамоту Хранителя →')+'</button>':'');
  } else {
    body='<div class="card" style="border:1.5px solid #ffe08a"><div class="sub">'+(en?'Certificate of the Pearl Keeper':'Грамота Хранителя Жемчужины')+'</div><h2 style="color:#ffe08a">✦ '+WORDS[5].syr+' • '+WORDS[5].ar+' ✦</h2><p style="font-size:14px;line-height:1.7">'+(en?'Completed all 4 stages of <b>The Hymn of the Pearl</b> — interactive Syriac-Aramaic heritage experience based on <b>British Library MS Add. 14645</b>.':'Пройдены все 4 этапа интерактивной мистерии <b>«Песнь о Жемчужине»</b> по мотивам рукописи <b>British Library MS Add. 14645</b>.')+'</p><div style="font-size:12px;color:#d9bc75;margin-top:10px">Author, Voice &amp; Concept: <b>Marta Vakhtina</b> • Atelier Lumière &amp; Mer • 2026</div><button class="voice" onclick="FOUND={};STEP=0;render()">'+(en?'↻ Experience Again':'↻ Пройти заново')+'</button></div>';
  }

  var tabs=en?['1. Scroll','2. Words','3. Quest','4. Seal']:['1. Свиток','2. Слова','3. Квест','4. Грамота'];
  document.getElementById('app').innerHTML=
    '<div class="bar">'+
      '<button class="pill '+(SEA_ON?'on':'')+'" onclick="toggleSea()">'+(en?(SEA_ON?'🌊 Sea & Pearls: ON':'🌊 Sea & Pearls'):(SEA_ON?'🌊 Море и жемчуг: ВКЛ':'🌊 Море и жемчуг'))+'</button>'+
      '<button class="pill" onclick="openInfo()">ℹ '+(en?'Curators':'Кураторам')+'</button>'+
      '<div><button class="pill '+(en?'on':'')+'" onclick="LANG=\'en\';render()">EN</button> <button class="pill '+(!en?'on':'')+'" onclick="LANG=\'ru\';render()">RU</button></div>'+
    '</div>'+
    '<div class="sub">'+(en?'British Library MS Add. 14645 • Interactive Heritage':'По мотивам рукописи Британской библиотеки Add. MS 14645')+'</div>'+
    '<h1>'+(en?'The Hymn of the Pearl':'Песнь о Жемчужине')+'</h1>'+
    '<div class="steps">'+tabs.map(function(t,i){return '<div class="st '+(STEP===i?'act':'')+'" onclick="STEP='+i+';render()">'+t+'</div>';}).join('')+'</div>'+
    body;
}
render();

