var AI_URL='https://wild-cloud-24ff.'+'mrtvhtn.workers.dev';


var CHAT=[
  {role:'keeper',syr:'ܫܠܡܐ ܠܟ ܐܚܝ ܒܒܝܬ ܐܒܝ',tr:'Shlomo lokh, akhi, b-Bayt Avi',
   en:'Peace be upon you, seeker! I am the Keeper of the Edessa Scroll. Ask me anything — about the Pearl, ancient Edessa, Aramaic roots, or the journey of the soul.',
   ru:'Мир тебе, путник! Я — Хранитель Эдесского свитка. Спроси меня о чём угодно — о Жемчужине, древней Эдессе, арамейских корнях или пути души.'}
];

function voiceAsk(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition, st=document.getElementById('kstat');
  if(!SR){if(st)st.textContent=LANG==='en'?'Use Chrome / Safari for voice chat':'Для голосового ввода откройте в Chrome или Safari';return;}
  var r=new SR(); r.lang=LANG==='en'?'en-GB':'ru-RU';
  if(st) st.textContent=LANG==='en'?'🎙 Listening to you...':'🎙 Слушаю ваш голос...';
  r.onresult=function(e){ if(st)st.textContent=''; askKeeper(e.results[0][0].transcript); };
  r.onerror=function(){ if(st)st.textContent=LANG==='en'?'Allow microphone access':'Разрешите доступ к микрофону'; };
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
    var ans=d.reply||(LANG==='en'?'The scroll is silent for a moment. Try again.':'Свиток на миг замолчал. Попробуйте спросить ещё раз.');
    CHAT.push({role:'keeper',syr:'ܡܪܓܢܝܬܐ',tr:'Edessa Scroll • Live AI',en:ans,ru:ans});
    render();
  })
  .catch(function(){
    CHAT.pop();
    CHAT.push({role:'keeper',syr:'ܫܠܡܐ',tr:'Connection paused',en:'Please check connection to the Keeper.',ru:'Проверьте подключение к Хранителю.'});
    render();
  });
}
