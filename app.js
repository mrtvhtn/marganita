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
