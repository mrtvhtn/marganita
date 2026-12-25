var AI_URL='https://wild-cloud-24ff.'+'mrtvhtn.workers.dev';

var CHAT=[
  {role:'keeper',syr:'ܫܠܡܐ ܠܟ ܐܚܝ ܒܒܝܬ ܐܒܝ',tr:'Shlomo lokh, akhi, b-Bayt Avi',
   en:'Peace be upon you, seeker! I am the Keeper of the Edessa Scroll. Press the microphone to speak or write your question.',
   ru:'Мир тебе, путник! Я — Хранитель Эдесского свитка. Нажми на микрофон, чтобы спросить голосом, или напиши свой вопрос.'}
];

function speakByIdx(idx){
  var m=CHAT[idx];
  if(!m)return;
  speakNeural(LANG==='en'?m.en:m.ru);
}

function speakNeural(text){
  var clean=String(text||'').replace(/[*#_`~]/g,'').replace(/[\u0700-\u074F\u0590-\u05FF]/g,'').replace(/\s+/g,' ').trim();
  if(!clean)return;
  var isRu=/[а-яё]/i.test(clean);
  var tl=isRu?'ru':'en-GB';
  var parts=clean.match(/.{1,170}(\s|$)/g)||[clean];
  var i=0;
  if(CUR_AUDIO){CUR_AUDIO.pause();}
  function next(){
    if(i>=parts.length)return;
    var chunk=encodeURIComponent(parts[i++].trim());
    CUR_AUDIO=new Audio('https://google.com);
    CUR_AUDIO.onended=next;
    CUR_AUDIO.onerror=function(){
      if(window.speechSynthesis){
        var u=new SpeechSynthesisUtterance(clean);
        u.lang=isRu?'ru-RU':'en-GB'; u.rate=0.92;
        window.speechSynthesis.speak(u);
      }
    };
    CUR_AUDIO.play().catch(function(){});
  }
  next();
}

function voiceAsk(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition, st=document.getElementById('kstat');
  if(!SR){if(st)st.textContent=LANG==='en'?'Use Chrome / Safari for voice chat':'Для голосового ввода откройте в Chrome или Safari';return;}
  var r=new SR(); r.lang=LANG==='en'?'en-GB':'ru-RU';
  if(st) st.textContent=LANG==='en'?'🎙 Listening to you... Speak now':'🎙 Слушаю ваш голос... Говорите';
  r.onresult=function(e){ if(st)st.textContent=''; askKeeper(e.results[0][0].transcript); };
  r.onerror=function(){ if(st)st.textContent=LANG==='en'?'Allow microphone access':'Разрешите доступ к микрофону в браузере'; };
  r.start();
}

function askKeeper(preset){
  var inp=document.getElementById('kinput');
  var q=(preset||(inp?inp.value:'')).trim();
  if(!q)return;
  CHAT.push({role:'user',text:q});
  CHAT.push({role:'keeper',syr:'...',tr:'Keeper is reflecting...',en:'Listening to the whispers of the scroll...',ru:'Прислушиваюсь к шёпоту древнего свитка...'});
  startSea(); render();

  fetch(AI_URL,{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({message:q,mode:'aramaic',lang:LANG})
  })
  .then(function(r){return r.json();})
  .then(function(d){
    CHAT.pop();
    var ans=d.reply||(d.error?'AI Note: '+d.error:'The scroll is silent for a moment.');
    CHAT.push({role:'keeper',syr:'ܡܪܓܢܝܬܐ',tr:'Edessa Scroll • Live AI',en:ans,ru:ans});
    render();
    speakNeural(ans);
  })
  .catch(function(){
    CHAT.pop();
    CHAT.push({role:'keeper',syr:'ܫܠܡܐ',tr:'Connection paused',en:'Please check connection to the Keeper.',ru:'Проверьте подключение к Хранителю.'});
    render();
  });
}
