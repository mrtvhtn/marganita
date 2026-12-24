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
