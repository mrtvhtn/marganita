var LANG='en', OPENED=false, STEP=0, PG=0, SEA_ON=false, CUR_AUDIO=null, ACTX=null, SEA_GAIN=null, CHIME=null, FOUND={}, Q_IDX=0;

var WORDS={
  malka:{ar:'מַלְכָּא',syr:'ܡܠܟܐ',tr:'Malka • Малка́',root:'מ-ל-כ',
    de:'King, Prince — the soul’s noble origin, remembering its celestial home.',
    dr:'Царь, Царевич — образ благородного происхождения души, помнящей свой дом.',
    svg:'<svg viewBox="0 0 64 48" width="32" height="22" fill="none" stroke="#ffe08a" stroke-width="2"><path d="M10 36 L14 16 L26 26 L32 10 L38 26 L50 16 L54 36 Z"/></svg>'},
  levusha:{ar:'לְבוּשָׁא',syr:'ܠܒܘܫܐ',tr:'Levusha • Левуша́',root:'ל-ב-ש',
    de:'Robe of Light — the luminous garment of the soul’s wholeness.',
    dr:'Сияющее одеяние — одежда из чистого света, знак целостности души.',
    svg:'<svg viewBox="0 0 64 48" width="32" height="22" fill="none" stroke="#ffe08a" stroke-width="1.8"><path d="M32 6 L35 16 L46 19 L35 22 L32 32 L29 22 L18 19 L29 16 Z" fill="rgba(255,224,138,.25)"/></svg>'},
  orkha:{ar:'אוֹרְחָא',syr:'ܐܘܪܚܐ',tr:'Orkha • Орха́',root:'א-ר-ח',
    de:'The Path — the journey across a foreign land toward supreme truth.',
    dr:'Путь, Дорога — странствие через чужой мир навстречу истине.',
    svg:'<svg viewBox="0 0 64 48" width="32" height="22" fill="none" stroke="#ffe08a" stroke-width="2"><path d="M16 42 C18 28, 44 26, 40 12"/><circle cx="44" cy="8" r="2.5" fill="#ffe08a"/></svg>'},
  yamma:{ar:'יַמָּא',syr:'ܝܡܐ',tr:'Yamma • Ямма́',root:'י-מ-מ',
    de:'The Deep Sea — silent waters concealing the precious pearl.',
    dr:'Море, Глубина — тихие воды, на дне которых сокрыта жемчужина.',
    svg:'<svg viewBox="0 0 64 48" width="32" height="22" fill="none" stroke="#ffe08a" stroke-width="2"><path d="M6 22 Q18 14 32 22 T58 22"/><path d="M6 32 Q18 24 32 32 T58 32"/></svg>'},
  iggarta:{ar:'אִגַּרְתָּא',syr:'ܐܓܪܬܐ',tr:'Iggarta • Иггарта́',root:'א-ג-ר',
    de:'The Letter — a scroll flying like a white bird to awaken the prince.',
    dr:'Письмо, Весть — свиток из дома, прилетевший как белая птица.',
    svg:'<svg viewBox="0 0 64 48" width="32" height="22" fill="none" stroke="#ffe08a" stroke-width="1.8"><path d="M8 26 Q24 10 32 24 Q40 10 56 26"/><path d="M22 28 L42 28 L39 40 L25 40 Z"/></svg>'},
  marganita:{ar:'מַרְגָּנִיתָא',syr:'ܡܪܓܢܝܬܐ',tr:'Marganita • Маргани́та',root:'מ-ר-ג-נ',
    de:'The One Pearl — the unique truth worth the entire journey.',
    dr:'Жемчужина — та единственная истина, ради которой пройден путь.',
    svg:'<svg viewBox="0 0 64 48" width="32" height="22" fill="none" stroke="#ffe08a" stroke-width="1.8"><path d="M12 30 C16 14, 48 14, 52 30 C44 38, 20 38, 12 30 Z"/><circle cx="32" cy="27" r="6.5" fill="#fff8e7"/></svg>'}
};

var WLIST=[WORDS.malka,WORDS.levusha,WORDS.orkha,WORDS.yamma,WORDS.iggarta,WORDS.marganita];

var PAGES=[
  {a:'p4.mp3',te:'Page I • The Father’s House',ti_en:'The Robe of Light',tr:'Страница I • Дом Отца',ti_ru:'Сияющее одеяние',
   he:'When I was still a young <span class="w" onclick="hit(this,\'malka\')">מַלְכָּא</span> in my Father’s kingdom, my parents gently took off my glittering <span class="w" onclick="hit(this,\'levusha\')">לְבוּשָׁא</span> and said: “When you return bearing the one pearl, you shall wear this light once more.”',
   hr:'Когда я был ещё юным <span class="w" onclick="hit(this,\'malka\')">מַלְכָּא</span> в царстве отца моего, родители сняли с меня моё сияющее <span class="w" onclick="hit(this,\'levusha\')">לְבוּשָׁא</span> и сказали: «Когда вернёшься с одной жемчужиной, ты снова облечёшься в этот свет».'},
  {a:'p2.mp3',te:'Page II • The Distant Journey',ti_en:'Beyond the Deep Sea',tr:'Страница II • Дальнее странствие',ti_ru:'За глубоким морем',
   he:'I set out upon a long <span class="w" onclick="hit(this,\'orkha\')">אוֹרְחָא</span> — across foreign borders, beyond the deep <span class="w" onclick="hit(this,\'yamma\')">יַמָּא</span>. Amid the noise of a strange land I fell asleep and forgot who I was and why I had come.',
   hr:'Я отправился в дальний <span class="w" onclick="hit(this,\'orkha\')">אוֹרְחָא</span> — через чужие земли, за глубокое <span class="w" onclick="hit(this,\'yamma\')">יַמָּא</span>. В суете чужого края я уснул и забыл, кто я и зачем пришёл.'},
  {a:'p3.mp3',te:'Page III • Awakening & Return',ti_en:'The Letter Like a Bird',tr:'Страница III • Возвращение',ti_ru:'Письмо, похожее на птицу',
   he:'Yet at home I was remembered. An <span class="w" onclick="hit(this,\'iggarta\')">אִגַּרְתָּא</span> flew to me like a white bird and spoke with the voice of love. I awoke, descended into the deep, claimed the precious <span class="w" onclick="hit(this,\'marganita\')">מַרְגָּנִיתָא</span>, and returned home.',
   hr:'Но дома обо мне помнили. Ко мне прилетело <span class="w" onclick="hit(this,\'iggarta\')">אִגַּרְתָּא</span>, похожее на белую птицу. Я проснулся, взял драгоценную <span class="w" onclick="hit(this,\'marganita\')">מַרְגָּנִיתָא</span> и вернулся домой.'}
];
