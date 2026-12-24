var CHAT=[
  {role:'keeper',syr:'ܫܠܡܐ ܠܟ ܐܚܝ ܒܒܝܬ ܐܒܝ',tr:'Shlomo lokh, akhi, b-Bayt Avi',au:'',
   en:'Peace be upon you, seeker! I am the Keeper of the Edessa Scroll. Ask me in English, Russian, or Aramaic about the Pearl, the Prince, the Robe of Light, or the White Bird.',
   ru:'Мир тебе, путник! Я — Хранитель Эдесского свитка. Спроси меня на русском, английском или арамейском о Жемчужине, Принце, Одеянии Света или Белой Птице.'}
];

var LORE=[
  {k:['pearl','marganita','жемчуж','марган','מרגנ','ܡܪܓܢ'],syr:'ܡܪܓܢܝܬܐ ܚܕܐ ܕܒܝܡܐ ܪܒܐ',tr:'Marganita khda d-b-Yamma rabba',au:'marganita',
   en:'The One Pearl (Marganita) is the luminous truth of the soul, guarded in the deep sea until you remember your royal name.',
   ru:'Единая Жемчужина (Марганита) — это сияющая истина души, сокрытая на дне глубокого моря, пока ты не вспомнишь своё царское имя.'},
  {k:['prince','king','malka','принц','цар','малк','מלכ','ܡܠܟ'],syr:'ܟܕ ܛܠܝܐ ܗܘܝܬ ܒܒܝܬ ܐܒܝ',tr:'Kad talya hwayt b-Bayt Avi',au:'malka',
   en:'You are the young Prince (Malka) of the Kingdom of Light. Though you fell asleep in a foreign land, your origin remains royal.',
   ru:'Ты — юный Царевич (Малка) из Царства Света. Даже если ты уснул в чужом краю, твоё происхождение остаётся царским.'},
  {k:['robe','light','levusha','одежд','одеян','свет','левуш','לבוש','ܠܒܘܫ'],syr:'ܠܒܘܫܐ ܕܢܘܗܪܐ ܘܕܫܘܒܚܐ',tr:'Levusha d-nuhra w-d-shubkha',au:'levusha',
   en:'The Robe of Light (Levusha) awaits your return. When you bring back the Pearl, your luminous garment recognizes you as its own.',
   ru:'Сияющее Одеяние (Левуша) ждёт твоего возвращения. Когда ты принесёшь Жемчужину, одежда из чистого света узнает тебя.'},
  {k:['bird','letter','scroll','iggarta','птиц','письм','свит','иггарт','אגרת','ܐܓܪܬ'],syr:'ܘܐܬܬ ܐܓܪܬܐ ܐܝܟ ܢܫܪܐ ܘܦܪܚܬ',tr:'W-etat iggarta aykh neshra w-ferkhat',au:'iggarta',
   en:'The Letter (Iggarta) flew like a white bird from your Father’s house and spoke with the voice of love to awaken you from sleep.',
   ru:'Письмо (Иггарта) прилетело из Дома Отца подобно белой птице и заговорило голосом любви, чтобы пробудить тебя ото сна.'},
  {k:['sea','water','yamma','мор','вод','глубин','ямм','ימ','ܝܡ'],syr:'ܢܚܬܬ ܠܝܡܐ ܥܡܝܩܐ',tr:'Nekhtet l-Yamma ammiqa',au:'yamma',
   en:'The Deep Sea (Yamma) seems dark and silent, yet beneath its waves rests the treasure worth the entire journey.',
   ru:'Глубокое Море (Ямма) кажется тёмным и безмолвным, но под его волнами покоится сокровище, ради которого пройден весь путь.'},
  {k:['hello','hi','shalom','peace','привет','здравст','мир','שלום','שלמ'],syr:'ܫܠܡܐ ܘܢܘܗܪܐ ܥܡܟ',tr:'Shlomo w-nuhra amakh',au:'',
   en:'Peace and light be with you! Speak any Aramaic word you have learned, or ask what you seek on this path.',
   ru:'Мир и свет да пребудут с тобой! Произнеси или напиши любое арамейское слово или спроси, что ты ищешь на этом пути.'}
];

function speakKeeper(txt,au){
  startSea();
  if(au) play(au+'.m4a');
  if(!window.speechSynthesis)return;
  window.speechSynthesis.cancel();
  var u=new SpeechSynthesisUtterance(txt);
  u.lang=LANG==='en'?'en-GB':'ru-RU';
  u.rate=0.92; u.pitch=0.95;
  window.speechSynthesis.speak(u);
}

function askKeeper(preset){
  var inp=document.getElementById('kinput');
  var q=(preset||(inp?inp.value:'')).trim();
  if(!q)return;
  CHAT.push({role:'user',text:q});
  var low=q.toLowerCase(), hit=null;
  for(var i=0;i<LORE.length;i++){
    for(var j=0;j<LORE[i].k.length;j++){ if(low.indexOf(LORE[i].k[j])!==-1){hit=LORE[i];break;} }
    if(hit)break;
  }
  if(!hit){
    hit={syr:'ܒܥܝ ܘܬܫܟܚ ܡܪܓܢܝܬܐ',tr:'B-ay w-teshkakh Marganita',au:'marganita',
      en:'Seek with a quiet heart, and you shall find. Ask me about the Pearl (Marganita), the Robe (Levusha), the Sea (Yamma), or the Bird (Iggarta).',
      ru:'Ищи с тихим сердцем — и обрящешь. Спроси меня о Жемчужине (Марганита), Одеянии (Левуша), Море (Ямма) или Белой Птице (Иггарта).'};
  }
  CHAT.push({role:'keeper',syr:hit.syr,tr:hit.tr,au:hit.au,en:hit.en,ru:hit.ru});
  render();
  speakKeeper(LANG==='en'?hit.en:hit.ru,hit.au);
}
