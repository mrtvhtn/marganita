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
