var AI_URL = 'https://wild-cloud-24ff.' + 'mrtvhtn.workers.dev';

var CHAT = [
  {
    role: 'keeper',
    syr: 'ܫܠܡܐ ܠܟ ܐܚܝ ܒܒܝܬ ܐܒܝ',
    tr: 'Shlomo lokh, akhi, b-Bayt Avi',
    en: 'Peace be upon you, seeker! Press the mic to speak or write your question.',
    ru: 'Мир тебе, путник! Нажми на микрофон, чтобы спросить голосом, или напиши свой вопрос.'
  }
];

var CHIPS_EN = ['About the Pearl', 'The Robe of Light', 'The White Bird', 'The Deep Sea'];
var CHIPS_RU = ['О Жемчужине', 'Одеяние Света', 'Белая Птица', 'Глубокое Море'];

function renderKeeper(en) {
  var msgs = CHAT.map(function(m, idx) {
    if (m.role === 'user') {
      return '<div style="text-align:right;margin:8px 0">'
        + '<span style="display:inline-block;background:rgba(201,166,84,.25);border:1px solid #c9a654;padding:8px 12px;border-radius:12px;color:#fff;font-size:13.5px">'
        + m.text + '</span></div>';
    }
    var t = en ? m.en : m.ru;
    return '<div style="text-align:left;margin:8px 0;background:#070e1a;border:1px solid rgba(201,166,84,.5);padding:10px 12px;border-radius:12px">'
      + '<div style="display:flex;justify-content:space-between;align-items:center">'
      + '<span style="font-size:18px;color:#ffe08a">' + m.syr + '</span>'
      + '<button class="pill" style="padding:2px 8px;font-size:11px" onclick="speakByIdx(' + idx + ')">🔊</button></div>'
      + '<div style="font-size:11.5px;color:#d9bc75;font-style:italic;margin-bottom:4px">' + m.tr + '</div>'
      + '<div style="font-size:13.5px;color:#f2ece1">' + t + '</div></div>';
  }).join('');

  var chips = en ? CHIPS_EN : CHIPS_RU;
  var chipBtns = chips.map(function(c, i) {
    return '<button class="pill" style="margin:2px;font-size:11px" onclick="askChip(' + i + ')">' + c + '</button>';
  }).join('');

  var title = en ? 'AI Keeper of Edessa • Voice &amp; Text' : 'ИИ-Хранитель Эдессы • Голос и текст';
  var ph = en ? 'Speak or write...' : 'Скажите или напишите...';

  return '<div class="card"><div class="sub">' + title + '</div>'
    + '<div style="max-height:250px;overflow-y:auto;padding-right:4px">' + msgs + '</div>'
    + '<div id="kstat" style="font-size:11.5px;color:#a8e6cf;margin:4px 0"></div>'
    + '<div style="margin:6px 0">' + chipBtns + '</div>'
    + '<form onsubmit="event.preventDefault();askKeeper()" style="display:flex;gap:6px;margin-top:6px">'
    + '<button type="button" class="pill" onclick="voiceAsk()">🎙</button>'
    + '<input id="kinput" placeholder="' + ph + '" style="flex:1;padding:9px;border-radius:8px;border:1px solid #c9a654;background:#070e1a;color:#ffe08a;font-family:Georgia,serif;font-size:13.5px">'
    + '<button type="submit" class="voice" style="margin:0;padding:8px 14px">➤</button>'
    + '</form></div>';
}

function askChip(i) {
  var list = LANG === 'en' ? CHIPS_EN : CHIPS_RU;
  askKeeper(list[i]);
}

function speakByIdx(idx) {
  var m = CHAT[idx];
  if (!m) return;
  speakNeural(LANG === 'en' ? m.en : m.ru);
}

function speakNeural(text) {
  var clean = String(text || '').replace(/[*#_`~]/g, '').replace(/[\u0700-\u074F\u0590-\u05FF]/g, '').trim();
  if (!clean || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  var u = new SpeechSynthesisUtterance(clean);
  u.lang = /[а-яё]/i.test(clean) ? 'ru-RU' : 'en-GB';
  u.rate = 0.92;
  u.pitch = 0.95;
  window.speechSynthesis.speak(u);
}

function voiceAsk() {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var st = document.getElementById('kstat');
  if (!SR) {
    if (st) st.textContent = LANG === 'en' ? 'Use Chrome / Safari for voice' : 'Откройте в Chrome или Safari для голоса';
    return;
  }
  var r = new SR();
  r.lang = LANG === 'en' ? 'en-GB' : 'ru-RU';
  if (st) st.textContent = LANG === 'en' ? '🎙 Listening...' : '🎙 Слушаю вас...';
  r.onresult = function(e) {
    if (st) st.textContent = '';
    askKeeper(e.results[0][0].transcript);
  };
  r.onerror = function() {
    if (st) st.textContent = LANG === 'en' ? 'Allow mic access' : 'Разрешите микрофон в браузере';
  };
  r.start();
}

function askKeeper(preset) {
  var inp = document.getElementById('kinput');
  var q = (preset || (inp ? inp.value : '')).trim();
  if (!q) return;
  CHAT.push({ role: 'user', text: q });
  CHAT.push({
    role: 'keeper',
    syr: '...',
    tr: 'Keeper is reflecting...',
    en: 'Listening to the scroll...',
    ru: 'Прислушиваюсь к шёпоту свитка...'
  });
  startSea();
  render();

  fetch(AI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: q, mode: 'aramaic', lang: LANG })
  })
  .then(function(r) { return r.json(); })
  .then(function(d) {
    CHAT.pop();
    var ans = d.reply || (d.error ? 'AI Note: ' + d.error : 'The scroll is silent for a moment.');
    CHAT.push({ role: 'keeper', syr: 'ܡܪܓܢܝܬܐ', tr: 'Edessa Scroll • Live AI', en: ans, ru: ans });
    render();
    speakNeural(ans);
  })
  .catch(function() {
    CHAT.pop();
    CHAT.push({
      role: 'keeper',
      syr: 'ܫܠܡܐ',
      tr: 'Connection paused',
      en: 'Please check connection.',
      ru: 'Проверьте подключение к Хранителю.'
    });
    render();
  });
}
