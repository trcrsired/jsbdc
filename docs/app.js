'use strict';

/* ============================================================
   极速背单词 · 无框架 Web / PWA 实现
   单页应用：只在 /（或 /jsbdc/）加载一次，所有页面都是视图
   ============================================================ */

const APP_VERSION = '2.1';
const FEEDBACK_EMAIL = 'derekxu416@hotmail.com';
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const FORGET_TIME_POINTS = [
  0,
  3 * MINUTE,
  7 * MINUTE,
  3 * HOUR,
  9 * HOUR,
  22 * HOUR,
  2 * DAY,
  3 * DAY,
  5 * DAY,
  7 * DAY,
  50000 * DAY,
];
const ACHIEVEMENT_LEVEL = FORGET_TIME_POINTS.length - 2;
const NEW_WORD_REMEMBER_TIMES = 3;
const RETRY_COOLDOWN = 30 * MINUTE;
const RETRY_ROUND_LIMIT = 10;
const MIN_QUEUE_WORD_COUNT = 7;
const EXAM_WORD_BLOCK = 2000;
const EXAM_WORD_PER_BLOCK = 50;
const examWordCount = (total) => {
  const words = Number(total) || 0;
  if (words <= 0) return EXAM_WORD_PER_BLOCK;
  const blocks = Math.floor(words / EXAM_WORD_BLOCK) + (words % EXAM_WORD_BLOCK ? 1 : 0);
  return blocks * EXAM_WORD_PER_BLOCK;
};
const EXAM_SECONDS_PER_WORD = 12;
const examTimeLimitMs = (count) => Math.max(0, Number(count) || 0) * EXAM_SECONDS_PER_WORD * 1000;
const FAILED_BOOK_ID = 72;
const FAILED_BOOK = {
  id: FAILED_BOOK_ID,
  name: 'Failed Words',
  count: 0,
  failedBook: true,
};
const DICT_GROUP_COUNT = 10;
const KANA_ROMAJI = {"あ":"a","ア":"a","い":"i","イ":"i","う":"u","ウ":"u","え":"e","エ":"e","お":"o","オ":"o","か":"ka","カ":"ka","き":"ki","キ":"ki","く":"ku","ク":"ku","け":"ke","ケ":"ke","こ":"ko","コ":"ko","さ":"sa","サ":"sa","し":"shi","シ":"shi","す":"su","ス":"su","せ":"se","セ":"se","そ":"so","ソ":"so","た":"ta","タ":"ta","ち":"chi","チ":"chi","つ":"tsu","ツ":"tsu","て":"te","テ":"te","と":"to","ト":"to","な":"na","ナ":"na","に":"ni","ニ":"ni","ぬ":"nu","ヌ":"nu","ね":"ne","ネ":"ne","の":"no","ノ":"no","は":"ha","ハ":"ha","ひ":"hi","ヒ":"hi","ふ":"fu","フ":"fu","へ":"he","ヘ":"he","ほ":"ho","ホ":"ho","ま":"ma","マ":"ma","み":"mi","ミ":"mi","む":"mu","ム":"mu","め":"me","メ":"me","も":"mo","モ":"mo","や":"ya","ヤ":"ya","ゆ":"yu","ユ":"yu","よ":"yo","ヨ":"yo","ら":"ra","ラ":"ra","り":"ri","リ":"ri","る":"ru","ル":"ru","れ":"re","レ":"re","ろ":"ro","ロ":"ro","わ":"wa","ワ":"wa","を":"wo","ヲ":"wo","ん":"n","ン":"n","が":"ga","ガ":"ga","ぎ":"gi","ギ":"gi","ぐ":"gu","グ":"gu","げ":"ge","ゲ":"ge","ご":"go","ゴ":"go","ざ":"za","ザ":"za","じ":"ji","ジ":"ji","ず":"zu","ズ":"zu","ぜ":"ze","ゼ":"ze","ぞ":"zo","ゾ":"zo","だ":"da","ダ":"da","ぢ":"ji","ヂ":"ji","づ":"zu","ヅ":"zu","で":"de","デ":"de","ど":"do","ド":"do","ば":"ba","バ":"ba","び":"bi","ビ":"bi","ぶ":"bu","ブ":"bu","べ":"be","ベ":"be","ぼ":"bo","ボ":"bo","ぱ":"pa","パ":"pa","ぴ":"pi","ピ":"pi","ぷ":"pu","プ":"pu","ぺ":"pe","ペ":"pe","ぽ":"po","ポ":"po","きゃ":"kya","キャ":"kya","きゅ":"kyu","キュ":"kyu","きょ":"kyo","キョ":"kyo","しゃ":"sha","シャ":"sha","しゅ":"shu","シュ":"shu","しょ":"sho","ショ":"sho","ちゃ":"cha","チャ":"cha","ちゅ":"chu","チュ":"chu","ちょ":"cho","チョ":"cho","にゃ":"nya","ニャ":"nya","にゅ":"nyu","ニュ":"nyu","にょ":"nyo","ニョ":"nyo","ひゃ":"hya","ヒャ":"hya","ひゅ":"hyu","ヒュ":"hyu","ひょ":"hyo","ヒョ":"hyo","みゃ":"mya","ミャ":"mya","みゅ":"myu","ミュ":"myu","みょ":"myo","ミョ":"myo","りゃ":"rya","リャ":"rya","りゅ":"ryu","リュ":"ryu","りょ":"ryo","リョ":"ryo","ぎゃ":"gya","ギャ":"gya","ぎゅ":"gyu","ギュ":"gyu","ぎょ":"gyo","ギョ":"gyo","じゃ":"ja","ジャ":"ja","じゅ":"ju","ジュ":"ju","じょ":"jo","ジョ":"jo","びゃ":"bya","ビャ":"bya","びゅ":"byu","ビュ":"byu","びょ":"byo","ビョ":"byo","ぴゃ":"pya","ピャ":"pya","ぴゅ":"pyu","ピュ":"pyu","ぴょ":"pyo","ピョ":"pyo"};

const kanaAnswerVariants = (romaji) => {
  const variants = new Set([romaji]);
  if (romaji === 'wo') variants.add('o');
  if (romaji === 'shi') variants.add('si');
  if (romaji === 'chi') variants.add('ti');
  if (romaji === 'tsu') variants.add('tu');
  if (romaji === 'fu') variants.add('hu');
  if (romaji === 'ji') {
    variants.add('zi');
    variants.add('di');
  }
  if (romaji === 'zu') variants.add('du');
  if (romaji === 'ja') {
    variants.add('jya');
    variants.add('zya');
  }
  if (romaji === 'ju') {
    variants.add('jyu');
    variants.add('zyu');
  }
  if (romaji === 'jo') {
    variants.add('jyo');
    variants.add('zyo');
  }
  return variants;
};

const INPUT_BOOK_IDS = new Set([41, 102, 103, 104, 105, 106, 107, 108, 109]);
const isInputBook = (bookId) => INPUT_BOOK_IDS.has(Number(bookId));
// Input-method books share characters/letters but not answers, so each input
// book gets its own progress (and backup/failed-word) namespace. Normal books
// keep sharing progress by word.
const scopedRecordKey = (bookId, word) =>
  isInputBook(bookId) ? `input:${Number(bookId)}:${word}` : word;
const recordKey = (record) => record?.key || record?.english || '';
const inputBookKind = (bookId) => {
  switch (Number(bookId)) {
    case 41:
      return 'kana';
    case 106:
      return 'bingji';
    case 107:
      return 'code-case';
    case 102:
    case 103:
    case 104:
    case 105:
    case 108:
    case 109:
      return 'code';
    default:
      return null;
  }
};

const BINGJI_CHORDS = {
  a: ['a;'],
  b: ['an'],
  c: ['a,'],
  d: ['ak'],
  e: ['ai'],
  f: ['aj'],
  g: ['ah'],
  h: ['ajo'],
  i: ['aio'],
  j: ['ajk'],
  k: ['akl'],
  l: ['ajl'],
  m: ['am,', 'anm,'],
  n: ['aml', 'a,l', 'anml'],
  o: ['auo'],
  p: ['aup'],
  q: ['ap'],
  r: ['au'],
  s: ['al'],
  t: ['ay'],
  u: ['aui'],
  v: ['am', 'anm'],
  w: ['ao'],
  x: ['a.'],
  y: ['aji'],
  z: ['a/'],
};

const bingjiMatches = (word, typed) => {
  const letters = String(word || '').toLowerCase();
  const text = String(typed || '').trim().toLowerCase().replace(/\s+/g, '');
  let positions = new Set([0]);
  for (const letter of letters) {
    const chords = BINGJI_CHORDS[letter];
    if (!chords) return false;
    const next = new Set();
    for (const position of positions) {
      for (const chord of chords) {
        if (text.startsWith(chord, position)) next.add(position + chord.length);
      }
    }
    if (!next.size) return false;
    positions = next;
  }
  return positions.has(text.length);
};

const inputEntryFor = (word) => state.bookEntries?.get(word) ?? null;

const inputAnswer = (bookId, word) => {
  const kind = inputBookKind(bookId);
  if (!kind) return null;
  if (kind === 'kana') {
    const expected = KANA_ROMAJI[word];
    if (!expected) return null;
    return {
      expected,
      check: (answer) => kanaAnswerVariants(expected).has(answer),
    };
  }
  const entry = inputEntryFor(word);
  const expected = entry?.ans?.[0] ?? '';
  if (!expected) return null;
  if (kind === 'bingji') {
    return { expected, check: (answer) => bingjiMatches(word, answer) };
  }
  const accepted = new Set(entry.ans || []);
  return { expected, check: (answer) => accepted.has(answer) };
};

const normalizeInputAnswer = (bookId, raw) => {
  const compact = String(raw || '').trim().replace(/\s+/g, '');
  return inputBookKind(bookId) === 'code-case' ? compact : compact.toLowerCase();
};

const inputPromptInfo = (bookId, word) => {
  const kind = inputBookKind(bookId);
  if (kind === 'kana') {
    return {
      title: t('kana.prompt'),
      hint: t('kana.hint'),
      placeholder: t('kana.placeholder'),
      check: t('kana.check'),
      extra: '',
    };
  }
  const entry = inputEntryFor(word);
  const extraParts = [];
  if (entry?.pyt) extraParts.push(entry.pyt);
  if (entry?.ex) extraParts.push(entry.ex);
  const isBingji = kind === 'bingji';
  return {
    title: t(isBingji ? 'input.chordPrompt' : 'input.codePrompt'),
    hint: t(isBingji ? 'input.chordHint' : 'input.codeHint'),
    placeholder: t(isBingji ? 'input.chordPlaceholder' : 'input.codePlaceholder'),
    check: t('input.check'),
    extra: extraParts.join(' · '),
  };
};

const renderInputPractice = (bookId, word, options = {}) => {
  const info = inputPromptInfo(bookId, word);
  const exam = options.exam === true;
  const disabled = options.busy ? ' disabled' : '';
  return `<div class="review-prompt">
      <p class="review-prompt__title">${esc(info.title)}</p>
      ${info.extra ? `<p class="input-prompt__extra">${esc(info.extra)}</p>` : ''}
      <p class="review-prompt__hint">${esc(info.hint)}</p>
    </div>
    <form class="kana-form" id="${exam ? 'examKanaForm' : 'kanaForm'}" data-role="kana-form"${
      exam ? ' data-mode="exam"' : ''
    } autocomplete="off">
      <button
        type="button"
        class="input-not-known"
        data-action="${exam ? 'exam-dont-know' : 'dont-know'}"
        ${disabled}
      >
        <img src="${asset('assets/nav-no.webp')}" alt="" />
        <span>${esc(t(exam ? 'exam.dontKnow' : 'review.dontKnow'))}</span>
      </button>
      <input
        type="text"
        class="kana-input"
        data-role="kana-input"
        name="answer"
        placeholder="${esc(info.placeholder)}"
        aria-label="${esc(info.title)}"
        autocomplete="off"
        autocapitalize="off"
        autocorrect="off"
        spellcheck="false"
        enterkeyhint="done"
        autofocus
      />
      <button type="submit" class="button button--primary kana-submit"${disabled}>${esc(
        info.check,
      )}</button>
    </form>`;
};

const speakInputAnswer = (bookId, word) => {
  if (!settings.autoPlayVoice) return;
  const id = Number(bookId);
  if (id === 41) {
    speakWord(word, 'ja');
    return;
  }
  if (id === 104 || id === 108) {
    const example = inputEntryFor(word)?.ex;
    if (example) speakWord(example, 'zh');
    return;
  }
  speakWord(word, currentLanguage(word));
};

const VIEWS = new Set([
  'review',
  'select-book',
  'score',
  'achievement',
  'exam',
  'voice',
  'option',
  'profile',
  'about',
  'preview',
]);

const thisScript = document.currentScript;
const APP_BASE = new URL('./', thisScript ? thisScript.src : location.href);
const url = (path) => new URL(path, APP_BASE).href;
const asset = (path) => url(path);
const AUDIO_PACK_API =
  location.hostname === 'jsbdc.pages.dev'
    ? '/api/voice'
    : 'https://jsbdc.pages.dev/api/voice';

const $ = (selector) => document.querySelector(selector);
const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (character) => {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[character];
  });

const pad = (value) => String(value).padStart(2, '0');
const dateKey = (date = new Date()) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const previousDateKey = (date = new Date()) => {
  const copy = new Date(date);
  copy.setDate(copy.getDate() - 1);
  return dateKey(copy);
};
const scoreId = (bookId, date) => `${bookId}:${date}`;

const insertAt = (list, index, value) => {
  const safeIndex = Math.min(Math.max(index, 0), list.length);
  list.splice(safeIndex, 0, value);
};

// Shuffle permutations come from docs/shuffle.wasm: a fast_io Fisher-Yates
// loop over fast_io's white-hole entropy engine (see wasm/shuffle.cpp). The
// JS side only maps indices, like pwa-player. If Wasm is unavailable, fall
// back to a Web Crypto Fisher-Yates loop.
const shuffleWasm = { ready: false, exports: null };
let shuffleWasmInstance = null;

const loadShuffleWasm = async () => {
  if (typeof WebAssembly === 'undefined') return null;
  try {
    const response = await fetch(url('shuffle.wasm'));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const imports = {
      wasi_snapshot_preview1: {
        random_get(pointer, length) {
          const memory = shuffleWasmInstance?.exports?.memory;
          if (!(memory instanceof WebAssembly.Memory)) return 1;
          const view = new Uint8Array(memory.buffer, pointer, length);
          for (let offset = 0; offset < view.length; offset += 65536) {
            const chunk = view.subarray(offset, Math.min(offset + 65536, view.length));
            if (globalThis.crypto?.getRandomValues) {
              globalThis.crypto.getRandomValues(chunk);
            } else {
              for (let index = 0; index < chunk.length; index += 1) {
                chunk[index] = Math.floor(Math.random() * 256);
              }
            }
          }
          return 0;
        },
      },
    };
    const bytes = await response.arrayBuffer();
    const { instance } = await WebAssembly.instantiate(bytes, imports);
    shuffleWasmInstance = instance;
    instance.exports.__wasm_call_ctors?.();
    shuffleWasm.exports = instance.exports;
    shuffleWasm.ready = true;
    return instance.exports;
  } catch (error) {
    console.warn('jsbdc: shuffle.wasm unavailable, using JS fallback', error);
    return null;
  }
};

const shuffleWasmReady = loadShuffleWasm();

const shuffle = (input) => {
  const list = [...input];
  if (list.length < 2) return list;
  if (shuffleWasm.ready) {
    const exports = shuffleWasm.exports;
    const length = exports.shuffle_permutation(list.length);
    if (length === list.length) {
      const pointer = exports.shuffle_permutation_ptr();
      const permutation = new Uint32Array(exports.memory.buffer, pointer, length).slice();
      const result = new Array(length);
      for (let index = 0; index < length; index += 1) {
        result[index] = list[permutation[index]];
      }
      return result;
    }
  }
  let randomValues = null;
  try {
    randomValues = crypto.getRandomValues(new Uint32Array(list.length));
  } catch {
    randomValues = null;
  }
  for (let index = list.length - 1; index > 0; index -= 1) {
    const random = randomValues ? randomValues[index] / 0x100000000 : Math.random();
    const swap = Math.floor(random * (index + 1));
    [list[index], list[swap]] = [list[swap], list[index]];
  }
  return list;
};

/* ---------- 设置 ---------- */

const detectLanguage = () => {
  const preferred = navigator.languages?.[0] ?? navigator.language ?? 'en';
  return preferred.toLowerCase().startsWith('zh') ? 'zh' : 'en';
};

const DEFAULT_SETTINGS = {
  userBookId: 0,
  orderType: 1,
  autoPlayVoice: true,
  pronunciationType: 'us',
  pronunciationEngine: 'webtts',
  webttsVoiceUri: '',
  showWordGroup: true,
  showSynonym: true,
  showSentence: true,
  confirmMarkKnown: true,
  vibrateOnFail: true,
  limitRetryRounds: true,
  failedWordsMode: 'exam',
  language: detectLanguage(),
  learnerLanguage: 'zh',
  theme: 'system',
  uiScale: 100,
  disableScaling: false,
};

const loadSettings = () => {
  try {
    const raw = JSON.parse(localStorage.getItem('jsbdc-settings') || 'null');
    const saved = raw?.state ?? raw ?? {};
    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      orderType: saved.orderType === 0 ? 0 : 1,
      autoPlayVoice: saved.autoPlayVoice !== false,
      vibrateOnFail: saved.vibrateOnFail !== false,
      limitRetryRounds: saved.limitRetryRounds !== false,
      failedWordsMode:
        saved.failedWordsMode === 'off' ||
        saved.failedWordsMode === 'exam' ||
        saved.failedWordsMode === 'all'
          ? saved.failedWordsMode
          : saved.addExamFailsToBook === false
            ? 'off'
            : 'exam',
      pronunciationEngine: saved.pronunciationEngine === 'youdao' ? 'youdao' : 'webtts',
      pronunciationType: saved.pronunciationType === 'uk' ? 'uk' : 'us',
      language: saved.language === 'zh' || saved.language === 'en' ? saved.language : detectLanguage(),
      learnerLanguage: 'zh',
      theme:
        saved.theme === 'light' || saved.theme === 'dark' || saved.theme === 'system'
          ? saved.theme
          : 'system',
      uiScale: [100, 110, 125, 150].includes(Number(saved.uiScale))
        ? Number(saved.uiScale)
        : 100,
      disableScaling: saved.disableScaling === true,
      webttsVoiceUri: typeof saved.webttsVoiceUri === 'string' ? saved.webttsVoiceUri : '',
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

let settings = loadSettings();

const saveSettings = () => {
  try {
    localStorage.setItem('jsbdc-settings', JSON.stringify({ state: settings, version: 3 }));
  } catch {
    // ignore
  }
};

const vibrationSupported = () =>
  typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

const PENALTY_VIBRATION_MS = 3400;

const vibratePenalty = () => {
  if (!settings.vibrateOnFail || !vibrationSupported()) return;
  try {
    navigator.vibrate(PENALTY_VIBRATION_MS);
  } catch {
    // ignore devices that reject vibration
  }
};

const resolveTheme = () => {
  if (settings.theme !== 'system') return settings.theme;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const applyTheme = () => {
  const resolved = resolveTheme();
  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.colorScheme = resolved;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', resolved === 'dark' ? '#000000' : '#f5f7fa');
};

const applyUiScale = () => {
  const percent = settings.disableScaling ? 100 : settings.uiScale;
  document.documentElement.style.setProperty('--ui-scale', String(percent / 100));
};

/* ---------- 翻译 ---------- */

const STRINGS = {
  zh: {
    'app.title': '极速背单词',
    'app.version': 'Web 版 · v{version}',
    'app.feedbackSubject': '{title} 反馈',
    'common.cancel': '取消',
    'common.confirm': '确认',
    'common.back': '返回',
    'common.menu': '菜单',
    'common.retry': '重试',
    'common.installed': '已安装',
    'common.current': '当前',
    'common.wordCount': '{count} 个',
    'common.loading': '正在加载',
    'common.failed': '加载失败',
    'nav.achievement': '学习成果',
    'nav.score': '成绩',
    'nav.books': '词库',
    'nav.more': '更多',
    'menu.title': '菜单',
    'menu.voice': '发音设置',
    'menu.settings': '设置',
    'menu.profile': '个人资料',
    'menu.feedback': '反馈意见',
    'menu.rate': '给个好评',
    'menu.about': '关于',
    'menu.thanks': '感谢支持！',
    'empty.title': '无词可学，休息一下',
    'failedBook.emptyTitle': '错题本是空的',
    'failedBook.emptyText': '测验中答错的单词会出现在这里，方便集中复习。',
    'empty.text': '当前词库已经学完，去成绩页看看成果吧。',
    'loading.starting': '正在启动',
    'loading.books': '正在加载词库...',
    'loading.records': '正在加载学习记录...',
    'loading.book': '正在加载 {name}...',
    'loading.initFailed': '初始化失败',
    'loading.saveFailed': '保存失败',
    'loading.clearSuccess': '清除学习记录成功',
    'loading.clearFailed': '清除失败',
    'word.empty': '词典中暂无该词条。',
    'word.phonetic': '音标',
    'word.reading': '假名',
    'word.pinyin': '拼音',
    'word.exampleChar': '例字',
    'word.inputCode': '输入编码',
    'word.keyMapping': '键位说明',
    'word.meaning': '释义',
    'word.synonym': '同义',
    'word.phrase': '词组',
    'word.related': '相关词',
    'word.example': '例句',
    'word.readMeaning': '朗读释义',
    'word.readExample': '朗读例句',
    'word.readSynonyms': '朗读同义词',
    'word.readRelated': '朗读相关词',
    'word.readPhrase': '朗读词组',
    'word.ttsUnsupported': '当前浏览器不支持语音合成',
    'about.title': '关于',
    'about.lead': '学习英语是长期过程，如不坚持，本应用对您的帮助甚微。',
    'about.text':
      '本应用基于 2013 年 Windows Phone 版《极速背单词 免费版》逆向重写，保留原版的词库、记忆曲线、学习队列和成绩体系，可在手机、平板、桌面和 VR 等任何现代浏览器中运行，并支持 PWA。',
    'about.books': '本词书',
    'about.entries': '个词条',
    'about.offline': '离线',
    'about.pwa': 'PWA 可用',
    'about.feedback': '反馈意见',
    'about.install': '安装到主屏幕',
    'about.github': 'GitHub 仓库',
    'about.license': '许可证：GPLv3',
    'about.footnote':
      '原版作者：DerekXu · 本版本为非官方个人重写版，仅用于学习与交流。学习记录与设置仅保存在本机浏览器中，不会上传。',
    'achievement.title': '学习成果',
    'achievement.tabs': '学习成果分类',
    'achievement.tab.all': '全部',
    'achievement.tab.review': '待复习单词',
    'achievement.tab.learned': '学会的单词',
    'achievement.tab.learning': '在学的单词',
    'achievement.total': '共 {count} 个',
    'achievement.search': '搜索全部单词',
    'achievement.searchEmpty': '没有匹配的单词',
    'achievement.clearSearch': '清除搜索',
    'achievement.scrollTop': '回到顶部',
    'achievement.scrollBottom': '跳到底部',
    'achievement.level': '记忆级别',
    'achievement.empty': '暂无单词',
    'achievement.pagination': '单词分页',
    'achievement.pagePrev': '上一页',
    'achievement.pageNext': '下一页',
    'achievement.pageJump': '跳转到页码',
    'review.noWords': '目前没有需要记忆的单词',
    'review.addKnown': '加为熟词',
    'review.addKnownMessage':
      '当前单词加为熟词后，将不再出现在你的复习和学习计划中，是否继续？',
    'review.markKnownHint': '不再出现在复习和学习计划中',
    'review.addKnownSuccess': '已加为熟词',
    'review.status.mature': '熟词',
    'review.status.learning': '学习中',
    'review.status.new': '生词',
    'review.queue': '{count} 个待学',
    'review.progressLearning': '在学 {count}',
    'review.progressLearned': '已会 {count}',
    'review.progressTotal': '共 {count}',
    'review.play': '播放发音',
    'review.promptTitle': '这个单词认识吗？',
    'review.promptHint': '先回忆意思，再选择“认识”或“不认识”。',
    'kana.prompt': '输入罗马字',
    'kana.hint': '按回车检查。',
    'kana.placeholder': 'romaji',
    'kana.check': '检查',
    'kana.correct': '正确！',
    'kana.wrong': '错误！罗马字：{answer}',
    'input.codePrompt': '输入编码',
    'input.codeHint': '按回车检查。',
    'input.codePlaceholder': '编码',
    'input.chordPrompt': '输入左手键和右手键',
    'input.chordHint': '依次输入该字母对应的左手键和右手键，再按回车检查。',
    'input.chordPlaceholder': '左手键 + 右手键',
    'input.check': '检查',
    'input.correct': '正确！',
    'input.wrong': '错误！编码：{answer}',
    'review.dontKnow': '不认识',
    'review.know': '认识',
    'review.next': '下一个',
    'review.wrong': '错误',
    'review.right': '正确',
    'preview.title': '单词预览',
    'preview.return': '返回',
    'preview.prev': '上一个',
    'preview.next': '下一个',
    'preview.position': '{current} / {total}',
    'preview.jump': '跳转到单词',
    'preview.restoreKnown': '恢复记忆等级',
    'preview.restoreKnownSuccess': '已恢复记忆等级',
    'preview.restoreKnownMessage': '将该单词恢复为之前的记忆等级？',
    'preview.restoreKnownConfirm': '恢复',
    'exam.title': '词书测验',
    'exam.subtitle': '随机抽测单词',
    'exam.menu': '词书测验',
    'exam.introTitle': '完成词书测验',
    'exam.introText':
      '从当前词书中随机抽取 {count} 个单词（不足则全部抽取），包括已经记住的单词，限时 {time}。全部答对，词书才算真正完成。',
    'exam.introNote':
      '答错的单词不会降低记忆等级；可在设置中决定是否加入“错题本”继续学习。时间到而未作答的单词同样不会降低记忆等级。测验结果也可以用来估算你已经认识多少单词。',
    'exam.start': '开始测验',
    'exam.startExam': '开始测验',
    'exam.retake': '重新测验',
    'exam.backToReview': '返回学习',
    'exam.quitTitle': '退出测验',
    'exam.quitMessage': '退出后本次测验结果不会保存，是否退出？',
    'exam.quit': '退出',
    'exam.progress': '{current} / {total}',
    'exam.knownCount': '认识 {count} 个',
    'exam.promptTitle': '这个单词认识吗？',
    'exam.promptHint': '先回忆意思，再选择“认识”或“不认识”。',
    'exam.dontKnow': '不认识',
    'exam.know': '认识',
    'exam.wrong': '错误',
    'exam.right': '正确',
    'exam.resultTitlePassed': '测验通过！',
    'exam.resultTitleSamplePassed': '抽测通过',
    'exam.resultTitleFailed': '测验未通过',
    'exam.resultPassedText': '所有单词都通过了，这本词书已经完成。',
    'exam.resultSamplePassedText':
      '本次抽测全部通过，但词书中还有 {count} 个单词需要继续复习，全部达到最高等级后词书才算完成。',
    'exam.resultFailedText':
      '有 {count} 个单词没有通过。它们不会降低记忆等级，继续学习后再来测验吧。',
    'exam.failedWords': '需要继续复习的单词',
    'exam.resultPassedBadge': '词书已完成',
    'exam.resultSampleBadge': '抽测通过',
    'exam.resultFailedBadge': '词书未完成',
    'exam.resultScore': '通过 {passed} / {total}',
    'exam.resultEstimate': '估计认识 {count} 个单词',
    'exam.resultEstimateHint': '按随机抽测比例估算，本词书共 {count} 个单词',
    'exam.timeSpent': '用时 {time}',
    'exam.timeUsedOfLimit': '用时 {used} / 限时 {limit}',
    'exam.timeLeftTitle': '剩余时间',
    'exam.timeUp': '时间到，测验未通过；未作答的单词不会降低记忆等级。',
    'exam.resultTimedOutText': '时间到，测验未通过。未作答的 {count} 个单词不会降低记忆等级。',
    'exam.unansweredCount': '未作答 {count} 个（不计为答错）',
    'exam.lastResult': '上次测验：通过 {passed} / {total}',
    'exam.estimate': '估计认识 {count} 个单词',
    'exam.entryTitle': '词书测验',
    'exam.entryText': '随机抽测 {count} 个单词，全部通过才算完成词书，也可以用来估算词汇量。',
    'exam.finishedTitle': '这本词书已学完',
    'exam.finishedText': '参加 {count} 词测验并全部答对，才算真正完成这本词书。',
    'exam.noWords': '当前词书没有可测验的单词',
    'score.title': '学习成绩',
    'score.heroLabel': '当前成绩',
    'score.bookMeta': '{name} · 共 {count} 词',
    'score.today': '今日得分',
    'score.current': '目前成绩',
    'score.completion': '完成度',
    'score.history': '历史成绩',
    'score.date': '日期',
    'score.score': '得分',
    'score.empty': '暂无成绩记录',
    'book.title': '选择词库',
    'book.subtitle': '选择一本词书开始学习',
    'book.selectTitle': '选择课本',
    'book.selectMessage': '您选择了 {name}，是否进行学习？',
    'book.start': '开始学习',
    'book.loadFailed': '词库加载失败，请稍后重试',
    'book.switchFailed': '切换词库失败，请稍后重试',
    'book.current': '当前',
    'book.meta': '共 {count} · 在学 {learning} · 已会 {learned}',
    'book.switching': '正在切换词库...',
    'voice.title': '单词发音',
    'voice.subtitle': '浏览器语音 / 有道在线发音',
    'voice.source': '发音来源',
    'voice.sourceHint': '选择使用浏览器内置语音（WebTTS）或有道在线发音。',
    'voice.webtts': '浏览器语音',
    'voice.youdao': '有道在线发音',
    'voice.webttsText':
      '使用浏览器内置的 Web Speech 语音合成朗读单词，不需要网络；具体的英语音色取决于系统已安装的语音。',
    'voice.webttsUnsupported': '当前浏览器不支持 Web Speech 语音合成',
    'voice.webttsFailed': '浏览器语音播放失败',
    'voice.webttsUnavailable': '当前系统没有可用的语音',
    'voice.voice': '浏览器语音',
    'voice.voiceHint': '选择 WebTTS 使用的系统语音；自动会根据语言匹配。',
    'voice.autoVoice': '自动选择',
    'voice.autoVoiceHint': '按语言自动匹配',
    'voice.noVoices': '未检测到浏览器语音',
    'voice.selectedVoice': '当前语音',
    'voice.offlineTitle': '离线可用',
    'voice.webttsNoteText':
      '浏览器语音由系统朗读引擎生成，不经过有道接口，也不需要联网。若系统没有安装对应语言的语音，可能无法发声或音色不理想。',
    'voice.japaneseTitle': '日语发音',
    'voice.japaneseNote':
      '选择有道发音时，日语单词、相关词和例句会使用有道日语发音（le=ja），点击朗读时缓存到 OPFS；接口失败自动改用浏览器 ja-JP 语音。',
    'voice.testJa': '试听 こんにちは',
    'voice.russianTitle': '俄语发音',
    'voice.russianNote':
      '选择有道发音时，俄语单词、相关词和例句会使用有道俄语音频（le=ru），点击朗读时缓存到 OPFS；接口失败自动改用浏览器 ru-RU 语音。',
    'voice.testRu': '试听 привет',
    'voice.romanceTitle': '法语 / 西班牙语 / 葡萄牙语发音',
    'voice.romanceNote':
      '选择有道发音时，法语、西班牙语和葡萄牙语单词、相关词和例句会使用有道教发音（le=fr / es / pt），点击朗读时缓存到 OPFS；接口失败自动改用浏览器 fr-FR / es-ES / pt-PT 语音。',
    'voice.arabicTitle': '阿拉伯语发音',
    'voice.arabicNote':
      '阿拉伯语只使用浏览器 ar-SA 语音（WebTTS），不提供有道发音和离线语音包；请先在系统中安装阿拉伯语语音。',
    'voice.testAr': '试听 مرحبا',
    'voice.packArabic':
      '阿拉伯语使用浏览器 ar-SA 语音，不提供有道离线语音包。',
    'voice.youdaoFallback': '有道发音不可用，已改用浏览器语音',
    'voice.packTitle': '离线语音包',
    'voice.packDesc':
      '为当前词书下载单词发音，保存到本机 OPFS。相同单词只保存一份，跨词书不会重复下载。',
    'voice.packWebtts':
      '浏览器 WebTTS 可用，语音包是可选的；仅在没有合适语音或需要固定离线音色时下载。',
    'voice.packNoWebtts':
      '当前浏览器没有可用的 WebTTS；下载语音包后可离线播放单词发音。',
    'voice.packUnsupported': '此浏览器不支持 OPFS，无法保存离线语音包。',
    'voice.packWords': '单词数',
    'voice.packEstimated': '预计大小',
    'voice.packStorage': '站点存储占用',
    'voice.packProgressLabel': '已保存',
    'voice.packDedupe': '相同单词只保存一份，跨词书不会重复下载。',
    'voice.packText':
      '例句、同义词和相关词不包含在词书语音包中；点击朗读时会按需获取并缓存到 OPFS。',
    'voice.packProxy': '下载需要联网；音频通过有道接口获取。',
    'voice.packDownload': '下载本词书语音包',
    'voice.packContinue': '继续下载',
    'voice.packRetry': '重试缺失音频',
    'voice.packCancel': '取消下载',
    'voice.packDelete': '删除本词书语音包',
    'voice.packClear': '清除全部离线语音',
    'voice.packDownloadTitle': '下载语音包',
    'voice.packDownloadMessage': '将下载 {count} 个单词的发音，预计 {size}。是否继续？',
    'voice.packDone': '语音包下载完成',
    'voice.packCancelled': '已取消下载',
    'voice.packFailed': '有 {count} 个单词没有可用音频',
    'voice.packDeleteTitle': '删除语音包',
    'voice.packDeleteMessage':
      '删除本词书的语音包？共享的音频文件只有在其他词书不再使用时才会删除。',
    'voice.packDeleted': '语音包已删除',
    'voice.packClearTitle': '清除全部离线语音',
    'voice.packClearMessage':
      '清除所有词书的离线语音？这会删除本机保存的全部单词音频。',
    'voice.packCleared': '离线语音已清除',
    'voice.test': '试听 ability',
    'voice.stop': '停止',
    'voice.type': '发音类型',
    'voice.us': '美音',
    'voice.uk': '英音',
    'voice.typeHint': '切换后，单词旁喇叭和自动发音都会使用对应口音。',
    'voice.diag': '播放诊断',
    'voice.engine': '播放引擎',
    'voice.supported': 'HTMLAudio 支持',
    'voice.unsupported': '不支持',
    'voice.current': '当前发音',
    'voice.usWeb': '美音（en-US）',
    'voice.ukWeb': '英音（en-GB）',
    'voice.playState': '播放状态',
    'voice.loading': '正在加载',
    'voice.playing': '正在播放',
    'voice.playFailed': '播放失败',
    'voice.ready': '就绪',
    'voice.unsupportedWarning': '当前浏览器不支持 HTMLAudio，无法播放在线发音。',
    'voice.networkTitle': '需要网络连接',
    'voice.networkText':
      '有道接口没有返回 CORS 头，浏览器只能直接播放，不能把 MP3 读入本地缓存。词库和学习记录仍可离线使用，但发音需要联网。',
    'voice.noSoundTitle': '听不到声音？',
    'voice.noSoundText':
      '检查系统音量和静音开关；确认当前网络能访问 dict.youdao.com；受浏览器自动播放限制，首次播放需要点击喇叭。',
    'voice.youdaoFailed': '有道发音加载失败',
    'voice.networkFailed': '有道发音加载失败，请检查网络连接',
    'voice.blocked': '浏览器阻止了播放，请再次点击喇叭',
    'voice.formatFailed': '浏览器不支持该音频格式',
    'settings.title': '设置',
    'settings.learning': '学习',
    'settings.autoPlay': '自动发音',
    'settings.autoPlayDesc': '显示新单词时自动朗读',
    'settings.markKnownConfirm': '加为熟词前确认',
    'settings.markKnownConfirmDesc': '关闭后，点击“加为熟词”会直接生效',
    'settings.vibrateOnFail': '答错震动',
    'settings.vibrateOnFailDesc': '点“不认识”或“错误”时连续震动约 3.4 秒作为惩罚提醒（仅支持振动的设备）',
    'settings.limitRetryRounds': '连续答错循环上限（10 轮）',
    'settings.limitRetryRoundsDesc': '开启：答错后照常插回队列，但同一个词连续循环最多 10 轮，之后暂停一段时间，避免一直卡住；答对后重新计数；词书单词不足时会忽略暂停，直接补回队列。关闭：恢复原版算法，没有轮数上限，可能一直循环。只影响学习队列，不影响测验',
    'settings.failedWordsMode': '错题本收录',
    'settings.failedWordsModeDesc': '关闭：不收录；仅测验：只收录测验错词；全部：测验和学习中的错词都收录',
    'settings.failedWordsModeOff': '关闭',
    'settings.failedWordsModeExam': '仅测验',
    'settings.failedWordsModeAll': '全部',
    'settings.order': '单词学习排序方式',
    'settings.orderDesc': '切换后会重新生成学习队列',
    'settings.sequential': '顺序学习',
    'settings.random': '乱序学习',
    'settings.display': '显示内容',
    'settings.synonym': '同义词',
    'settings.synonymDesc': '在释义下方显示同义词',
    'settings.wordGroup': '词组',
    'settings.wordGroupDesc': '显示该单词的常见词组',
    'settings.sentence': '例句',
    'settings.sentenceDesc': '显示第一条例句和翻译',
    'settings.pronunciation': '发音',
    'settings.pronunciationDesc': '选择系统语音、调整语速',
    'settings.language': '界面语言',
    'settings.languageDesc': '界面语言，默认跟随浏览器',
    'settings.learnerLanguage': '学习者语言',
    'settings.learnerLanguageDesc': '词义和解释使用的语言，目前仅支持简体中文',
    'settings.appearance': '外观',
    'settings.scaling': '界面缩放',
    'settings.scalingDesc': '只在应用内放大界面控件，不使用浏览器页面缩放。100% 为原始大小',
    'settings.disableScaling': '禁用界面缩放',
    'settings.disableScalingDesc': '开启后强制恢复 100%，忽略上面的缩放比例',
    'settings.themeDesc': '选择浅色、深色或跟随系统',
    'settings.theme.light': '浅色',
    'settings.theme.dark': '深色',
    'settings.theme.system': '跟随系统',
    'settings.data': '数据',
    'settings.profile': '个人资料与备份',
    'settings.profileDesc': '导出或导入学习进度',
    'settings.clear': '清除学习记录',
    'settings.clearTitle': '提示',
    'settings.clearMessage':
      '清除学习记录将清除您所有的学习记录，导致当前的学习进度丢失，确认清除吗？',
    'settings.clearConfirm': '清除',
    'learnerLanguage.zh': '中文（简体）',
    'profile.title': '个人资料',
    'profile.subtitle': '导出或导入学习进度',
    'profile.currentBook': '当前词书',
    'profile.noBook': '尚未选择词书',
    'profile.learning': '在学单词',
    'profile.learned': '已学会',
    'profile.scores': '成绩记录',
    'profile.export': '导出学习进度',
    'profile.exportHint':
      '导出为 JSON 文件，包含单词记忆状态、成绩和当前队列，可在其他设备导入。',
    'profile.import': '导入学习进度',
    'profile.importHint': '选择之前导出的 JSON 文件。导入会与当前进度合并，不会覆盖已有进度。',
    'profile.exported': '学习进度已导出',
    'profile.imported': '学习进度已合并',
    'profile.invalid': '文件格式不正确，无法导入',
    'profile.importTitle': '合并学习进度',
    'profile.importMessage':
      '将合并 {words} 条单词记录和 {scores} 条成绩记录；同一单词保留更高的记忆等级。',
    'profile.importConfirm': '合并',
    'profile.reading': '正在读取文件...',
    'profile.importing': '正在合并学习进度，请稍候...',
    'profile.failed': '导入失败：{message}',
    'profile.exportFailed': '导出失败：{message}',
    'profile.note': '备份文件仅包含学习进度，不包含词库数据。词库会随应用一起加载。',
    'pwa.updateTitle': '新版本可用',
    'pwa.updateText': '检测到新版本。立即更新会重新加载应用，学习进度保存在本机，不会丢失。',
    'pwa.updateNow': '立即更新',
    'pwa.later': '稍后',
  },
  en: {
    'app.title': 'Speed Vocab',
    'app.version': 'Web · v{version}',
    'app.feedbackSubject': '{title} feedback',
    'common.cancel': 'Cancel',
    'common.confirm': 'OK',
    'common.back': 'Back',
    'common.menu': 'Menu',
    'common.retry': 'Retry',
    'common.installed': 'Installed',
    'common.current': 'Current',
    'common.wordCount': '{count} words',
    'common.loading': 'Loading',
    'common.failed': 'Failed to load',
    'nav.achievement': 'Progress',
    'nav.score': 'Scores',
    'nav.books': 'Word books',
    'nav.more': 'More',
    'menu.title': 'Menu',
    'menu.voice': 'Pronunciation',
    'menu.settings': 'Settings',
    'menu.profile': 'Profile',
    'menu.feedback': 'Feedback',
    'menu.rate': 'Rate this app',
    'menu.about': 'About',
    'menu.thanks': 'Thanks for your support!',
    'empty.title': 'Nothing left to learn',
    'failedBook.emptyTitle': 'Failed Words is empty',
    'failedBook.emptyText': 'Words marked wrong in exams will appear here for focused review.',
    'empty.text': 'You have finished this word book. Check your scores for the results.',
    'loading.starting': 'Starting',
    'loading.books': 'Loading word books...',
    'loading.records': 'Loading study records...',
    'loading.book': 'Loading {name}...',
    'loading.initFailed': 'Failed to initialize',
    'loading.saveFailed': 'Failed to save',
    'loading.clearSuccess': 'Study records cleared',
    'loading.clearFailed': 'Failed to clear records',
    'word.empty': 'This word is not in the dictionary.',
    'word.phonetic': 'Phonetic',
    'word.reading': 'Reading',
    'word.pinyin': 'Pinyin',
    'word.exampleChar': 'Example character',
    'word.inputCode': 'Input code',
    'word.keyMapping': 'Key mapping',
    'word.meaning': 'Meaning',
    'word.synonym': 'Synonyms',
    'word.phrase': 'Phrases',
    'word.related': 'Related',
    'word.example': 'Example',
    'word.readMeaning': 'Read meaning',
    'word.readExample': 'Read example sentence',
    'word.readSynonyms': 'Read synonyms',
    'word.readRelated': 'Read related word',
    'word.readPhrase': 'Read phrase',
    'word.ttsUnsupported': 'Speech synthesis is not supported in this browser',
    'about.title': 'About',
    'about.lead': 'Learning English takes time. Without consistency, this app can only help a little.',
    'about.text':
      'This app is an unofficial rewrite of the 2013 Windows Phone app “极速背单词 免费版”. It keeps the original word books, forgetting curve, study queue and scoring system, and runs in any modern browser on phones, tablets, desktops and VR, with PWA support.',
    'about.books': 'word books',
    'about.entries': 'entries',
    'about.offline': 'Offline',
    'about.pwa': 'PWA ready',
    'about.feedback': 'Feedback',
    'about.install': 'Install to home screen',
    'about.github': 'GitHub repository',
    'about.license': 'License: GPLv3',
    'about.footnote':
      'Original author: DerekXu · This is an unofficial personal rewrite for learning and exchange. Study records and settings stay in this browser and are never uploaded.',
    'achievement.title': 'Progress',
    'achievement.tabs': 'Progress categories',
    'achievement.tab.all': 'All',
    'achievement.tab.review': 'Due for review',
    'achievement.tab.learned': 'Learned',
    'achievement.tab.learning': 'Learning',
    'achievement.total': '{count} total',
    'achievement.search': 'Search all words',
    'achievement.searchEmpty': 'No matching words',
    'achievement.clearSearch': 'Clear search',
    'achievement.scrollTop': 'Back to top',
    'achievement.scrollBottom': 'Go to bottom',
    'achievement.level': 'Level',
    'achievement.empty': 'No words',
    'achievement.pagination': 'Word list pagination',
    'achievement.pagePrev': 'Previous',
    'achievement.pageNext': 'Next',
    'achievement.pageJump': 'Jump to page',
    'review.noWords': 'No words to study right now',
    'review.addKnown': 'Mark known',
    'review.addKnownMessage': 'This word will be removed from your review and study plan. Continue?',
    'review.markKnownHint': 'Remove it from your review and study plan',
    'review.addKnownSuccess': 'Marked as known',
    'review.status.mature': 'Known',
    'review.status.learning': 'Learning',
    'review.status.new': 'New',
    'review.queue': '{count} to learn',
    'review.progressLearning': 'Learning {count}',
    'review.progressLearned': 'Learned {count}',
    'review.progressTotal': '{count} total',
    'review.play': 'Play pronunciation',
    'review.promptTitle': 'Do you know this word?',
    'review.promptHint': 'Recall the meaning first, then choose “Know” or “Don’t know”.',
    'kana.prompt': 'Type the romaji',
    'kana.hint': 'Press Enter to check.',
    'kana.placeholder': 'romaji',
    'kana.check': 'Check',
    'kana.correct': 'Right!',
    'kana.wrong': 'Wrong! Romaji: {answer}',
    'input.codePrompt': 'Type the code',
    'input.codeHint': 'Press Enter to check.',
    'input.codePlaceholder': 'code',
    'input.chordPrompt': 'Type the left- and right-hand keys',
    'input.chordHint': 'Type the left-hand and right-hand keys for this letter, then press Enter to check.',
    'input.chordPlaceholder': 'left-hand + right-hand keys',
    'input.check': 'Check',
    'input.correct': 'Right!',
    'input.wrong': 'Wrong! Code: {answer}',
    'review.dontKnow': 'Don’t know',
    'review.know': 'Know',
    'review.next': 'Next',
    'review.wrong': 'Wrong',
    'review.right': 'Right',
    'preview.title': 'Word preview',
    'preview.return': 'Return',
    'preview.prev': 'Previous',
    'preview.next': 'Next',
    'preview.position': '{current} / {total}',
    'preview.jump': 'Go to word',
    'preview.restoreKnown': 'Restore memory level',
    'preview.restoreKnownSuccess': 'Memory level restored',
    'preview.restoreKnownMessage': 'Restore this word to its previous memory level?',
    'preview.restoreKnownConfirm': 'Restore',
    'exam.title': 'Book exam',
    'exam.subtitle': 'Random words',
    'exam.menu': 'Book exam',
    'exam.introTitle': 'Finish with an exam',
    'exam.introText':
      '{count} words are drawn at random from the current book (or all words if the book is smaller), including words you have already learned. Time limit: {time}. You must pass every word for the book to count as finished.',
    'exam.introNote':
      'Wrong answers do not lower memory levels; you can choose in Settings whether they are added to Failed Words for more practice. Unanswered words after a timeout are not penalized either. The result also estimates how many words you know.',
    'exam.start': 'Start exam',
    'exam.startExam': 'Start exam',
    'exam.retake': 'Retake exam',
    'exam.backToReview': 'Back to study',
    'exam.quitTitle': 'Quit exam',
    'exam.quitMessage': 'Your answers will not be saved. Quit the exam?',
    'exam.quit': 'Quit',
    'exam.progress': '{current} / {total}',
    'exam.knownCount': '{count} known',
    'exam.promptTitle': 'Do you know this word?',
    'exam.promptHint': 'Recall the meaning, then choose “Know” or “Don’t know”.',
    'exam.dontKnow': 'Don’t know',
    'exam.know': 'Know',
    'exam.wrong': 'Wrong',
    'exam.right': 'Right',
    'exam.resultTitlePassed': 'Exam passed!',
    'exam.resultTitleSamplePassed': 'Sample passed',
    'exam.resultTitleFailed': 'Exam not passed',
    'exam.resultPassedText': 'You passed every word. This word book is complete.',
    'exam.resultSamplePassedText':
      'You passed this sample, but {count} words in the book still need review before the book is finished.',
    'exam.resultFailedText':
      '{count} words failed. Their memory levels are unchanged; keep learning and try again.',
    'exam.failedWords': 'Words to keep reviewing',
    'exam.resultPassedBadge': 'Book completed',
    'exam.resultSampleBadge': 'Sample passed',
    'exam.resultFailedBadge': 'Book not completed',
    'exam.resultScore': 'Passed {passed} / {total}',
    'exam.resultEstimate': 'Estimated vocabulary: {count} words',
    'exam.resultEstimateHint': 'Estimated from the random sample; this book has {count} words.',
    'exam.timeSpent': 'Time: {time}',
    'exam.timeUsedOfLimit': 'Time: {used} / limit {limit}',
    'exam.timeLeftTitle': 'Time remaining',
    'exam.timeUp': 'Time is up. The exam is not passed; unanswered words are not penalized.',
    'exam.resultTimedOutText': 'Time is up, so the exam is not passed. The {count} unanswered words are not penalized.',
    'exam.unansweredCount': '{count} unanswered (not counted as wrong)',
    'exam.lastResult': 'Last exam: {passed} / {total} passed',
    'exam.estimate': 'Estimated vocabulary: {count} words',
    'exam.entryTitle': 'Book exam',
    'exam.entryText':
      'A {count}-word random test. Pass every word to finish the book, and estimate your vocabulary.',
    'exam.finishedTitle': 'You finished this book',
    'exam.finishedText': 'Pass the {count}-word exam to make it official.',
    'exam.noWords': 'No words available for the exam',
    'score.title': 'Scores',
    'score.heroLabel': 'Current score',
    'score.bookMeta': '{name} · {count} words',
    'score.today': 'Today',
    'score.current': 'Current score',
    'score.completion': 'Completion',
    'score.history': 'Score history',
    'score.date': 'Date',
    'score.score': 'Score',
    'score.empty': 'No score records yet',
    'book.title': 'Word books',
    'book.subtitle': 'Choose a word book to start learning',
    'book.selectTitle': 'Choose a word book',
    'book.selectMessage': 'You selected {name}. Start learning?',
    'book.start': 'Start learning',
    'book.loadFailed': 'Failed to load word books. Please try again later.',
    'book.switchFailed': 'Failed to switch word book. Please try again later.',
    'book.current': 'Current',
    'book.meta': '{count} total · {learning} learning · {learned} learned',
    'book.switching': 'Switching word book...',
    'voice.title': 'Pronunciation',
    'voice.subtitle': 'Browser speech / Youdao online audio',
    'voice.source': 'Pronunciation source',
    'voice.sourceHint': 'Choose the browser’s built-in speech synthesis (WebTTS) or Youdao online audio.',
    'voice.webtts': 'Browser speech',
    'voice.youdao': 'Youdao online audio',
    'voice.webttsText':
      'Uses the browser’s built-in Web Speech synthesis to read words. No network is required; the actual voice depends on the voices installed on your system.',
    'voice.webttsUnsupported': 'Browser speech synthesis is not supported in this browser',
    'voice.webttsFailed': 'Browser speech playback failed',
    'voice.webttsUnavailable': 'No voice is available on this system',
    'voice.voice': 'Browser voice',
    'voice.voiceHint': 'Choose the system voice used by WebTTS. Auto matches by language.',
    'voice.autoVoice': 'Auto',
    'voice.autoVoiceHint': 'Match by language',
    'voice.noVoices': 'No browser voices detected',
    'voice.selectedVoice': 'Selected voice',
    'voice.offlineTitle': 'Works offline',
    'voice.webttsNoteText':
      'Browser speech is generated by the system speech engine, does not use Youdao, and works without a network connection. If no matching voice is installed, playback may fail or sound poor.',
    'voice.japaneseTitle': 'Japanese speech',
    'voice.japaneseNote':
      'When Youdao is selected, Japanese words, related words and examples use Youdao Japanese audio (le=ja), cached in OPFS when read; fallback to browser ja-JP on failure.',
    'voice.testJa': 'Test こんにちは',
    'voice.russianTitle': 'Russian speech',
    'voice.russianNote':
      'When Youdao is selected, Russian words, related words and examples use Youdao Russian audio (le=ru), cached in OPFS when read; fallback to browser ru-RU on failure.',
    'voice.testRu': 'Test привет',
    'voice.romanceTitle': 'French / Spanish / Portuguese speech',
    'voice.romanceNote':
      'When Youdao is selected, French, Spanish and Portuguese words, related words and examples use Youdao audio (le=fr / es / pt), cached in OPFS when read; fallback to browser fr-FR / es-ES / pt-PT on failure.',
    'voice.arabicTitle': 'Arabic speech',
    'voice.arabicNote':
      'Arabic uses browser ar-SA WebTTS only. Youdao audio and offline audio packs are not offered for Arabic; install an Arabic system voice first.',
    'voice.testAr': 'Test مرحبا',
    'voice.packArabic':
      'Arabic uses browser ar-SA WebTTS; no Youdao offline audio pack is available.',
    'voice.youdaoFallback': 'Youdao audio unavailable; using browser speech',
    'voice.packTitle': 'Offline audio pack',
    'voice.packDesc':
      'Download word pronunciation for the current book into OPFS. Duplicate words are stored only once and shared across books.',
    'voice.packWebtts':
      'Browser WebTTS is available, so the pack is optional. Download it only if you have no suitable voice or want a fixed offline voice.',
    'voice.packNoWebtts':
      'No usable WebTTS was detected in this browser. Download the pack to play word audio offline.',
    'voice.packUnsupported': 'This browser does not support OPFS, so offline audio packs cannot be stored.',
    'voice.packWords': 'Words',
    'voice.packEstimated': 'Estimated size',
    'voice.packStorage': 'Site storage',
    'voice.packProgressLabel': 'Saved',
    'voice.packDedupe': 'Duplicate words are stored only once and are not downloaded again across books.',
    'voice.packText':
      'Examples, synonyms and related words are not included in the book pack; they are fetched and cached in OPFS when you click to read them.',
    'voice.packProxy': 'Downloading requires a network connection; audio comes from Youdao.',
    'voice.packDownload': 'Download audio pack',
    'voice.packContinue': 'Continue download',
    'voice.packRetry': 'Retry missing audio',
    'voice.packCancel': 'Cancel download',
    'voice.packDelete': 'Delete this book pack',
    'voice.packClear': 'Clear all offline audio',
    'voice.packDownloadTitle': 'Download audio pack',
    'voice.packDownloadMessage':
      'Download pronunciation for {count} words? Estimated size: {size}.',
    'voice.packDone': 'Audio pack downloaded',
    'voice.packCancelled': 'Download cancelled',
    'voice.packFailed': '{count} words have no available audio',
    'voice.packDeleteTitle': 'Delete audio pack',
    'voice.packDeleteMessage':
      'Delete the audio pack for this book? Shared audio files are removed only when no other book uses them.',
    'voice.packDeleted': 'Audio pack deleted',
    'voice.packClearTitle': 'Clear all offline audio',
    'voice.packClearMessage':
      'Clear offline audio for all books? All word audio stored on this device will be deleted.',
    'voice.packCleared': 'Offline audio cleared',
    'voice.test': 'Test “ability”',
    'voice.stop': 'Stop',
    'voice.type': 'Accent',
    'voice.us': 'US',
    'voice.uk': 'UK',
    'voice.typeHint':
      'The original app uses US pronunciation by default. Changing this affects both the speaker button and auto-play.',
    'voice.diag': 'Playback diagnostics',
    'voice.engine': 'Playback engine',
    'voice.supported': 'HTMLAudio supported',
    'voice.unsupported': 'Unsupported',
    'voice.current': 'Current accent',
    'voice.usWeb': 'US (en-US)',
    'voice.ukWeb': 'UK (en-GB)',
    'voice.playState': 'Playback status',
    'voice.loading': 'Loading',
    'voice.playing': 'Playing',
    'voice.playFailed': 'Playback failed',
    'voice.ready': 'Ready',
    'voice.unsupportedWarning':
      'This browser does not support HTMLAudio, so online pronunciation cannot be played.',
    'voice.networkTitle': 'Network required',
    'voice.networkText':
      'The Youdao endpoint does not send CORS headers, so the browser can only play audio directly; MP3 files cannot be read into the local cache. Word books and study records still work offline, but pronunciation needs a network connection.',
    'voice.noSoundTitle': 'No sound?',
    'voice.noSoundText':
      'Check the system volume and mute switch; make sure dict.youdao.com is reachable; browsers block autoplay, so the first playback needs a tap on the speaker.',
    'voice.youdaoFailed': 'Failed to load Youdao audio',
    'voice.networkFailed': 'Failed to load Youdao audio. Check your network connection.',
    'voice.blocked': 'The browser blocked playback. Tap the speaker again.',
    'voice.formatFailed': 'This audio format is not supported by the browser',
    'settings.title': 'Settings',
    'settings.learning': 'Learning',
    'settings.autoPlay': 'Auto-play pronunciation',
    'settings.autoPlayDesc': 'Read new words aloud automatically',
    'settings.markKnownConfirm': 'Confirm before marking known',
    'settings.markKnownConfirmDesc': 'When off, marking known takes effect immediately',
    'settings.vibrateOnFail': 'Vibrate on mistakes',
    'settings.vibrateOnFailDesc': 'An unpleasant ~3.4-second vibration when you choose “Don’t know” or “Wrong” (supported devices only)',
    'settings.limitRetryRounds': 'Consecutive loop cap (10 rounds)',
    'settings.limitRetryRoundsDesc': 'On: missed words are still reinserted into the queue, but one word can loop at most 10 consecutive rounds before taking a break; a correct recall starts the count over. If the book has too few words, the break is ignored and the word returns immediately. Off: original Jsbdc algorithm — no round cap, so a missed word can loop forever. Affects the study queue only, never exams',
    'settings.failedWordsMode': 'Failed Words collection',
    'settings.failedWordsModeDesc': 'Off: never; Exams only: exam wrong answers; All: exam and practice wrong answers',
    'settings.failedWordsModeOff': 'Off',
    'settings.failedWordsModeExam': 'Exams only',
    'settings.failedWordsModeAll': 'All failures',
    'settings.order': 'Study order',
    'settings.orderDesc': 'Changing this rebuilds the study queue',
    'settings.sequential': 'Sequential',
    'settings.random': 'Random',
    'settings.display': 'Displayed content',
    'settings.synonym': 'Synonyms',
    'settings.synonymDesc': 'Show synonyms below the meaning',
    'settings.wordGroup': 'Phrases',
    'settings.wordGroupDesc': 'Show common phrases for the word',
    'settings.sentence': 'Example sentence',
    'settings.sentenceDesc': 'Show the first example and its translation',
    'settings.pronunciation': 'Pronunciation',
    'settings.pronunciationDesc': 'Choose the accent and playback options',
    'settings.language': 'Interface language',
    'settings.languageDesc': 'Interface language, defaults to your browser',
    'settings.learnerLanguage': 'Learner language',
    'settings.learnerLanguageDesc': 'Language used for word meanings and explanations. Simplified Chinese only for now',
    'settings.appearance': 'Appearance',
    'settings.scaling': 'Interface scale',
    'settings.scalingDesc': 'Enlarges widgets inside the app without using browser page zoom. 100% is the original size',
    'settings.disableScaling': 'Disable interface scaling',
    'settings.disableScalingDesc': 'Forces 100% and ignores the scale chosen above',
    'settings.themeDesc': 'Light, dark, or follow the system',
    'settings.theme.light': 'Light',
    'settings.theme.dark': 'Dark',
    'settings.theme.system': 'System',
    'settings.data': 'Data',
    'settings.profile': 'Profile & backup',
    'settings.profileDesc': 'Export or import your study progress',
    'settings.clear': 'Clear study records',
    'settings.clearTitle': 'Notice',
    'settings.clearMessage': 'Clearing study records will erase all learning progress. Are you sure?',
    'settings.clearConfirm': 'Clear',
    'learnerLanguage.zh': 'Chinese (Simplified)',
    'profile.title': 'Profile',
    'profile.subtitle': 'Export or import study progress',
    'profile.currentBook': 'Current word book',
    'profile.noBook': 'No word book selected',
    'profile.learning': 'Learning',
    'profile.learned': 'Learned',
    'profile.scores': 'Score records',
    'profile.export': 'Export progress',
    'profile.exportHint':
      'Exports a JSON file with word memory states, scores and the current queue. You can import it on another device.',
    'profile.import': 'Import progress',
    'profile.importHint':
      'Choose a JSON file exported earlier. Importing merges with the current progress and does not replace it.',
    'profile.exported': 'Progress exported',
    'profile.imported': 'Progress merged',
    'profile.invalid': 'Invalid file format. Nothing was imported.',
    'profile.importTitle': 'Merge progress',
    'profile.importMessage':
      'Merge {words} word records and {scores} score records. For the same word, the higher memory level is kept.',
    'profile.importConfirm': 'Merge',
    'profile.reading': 'Reading file...',
    'profile.importing': 'Merging progress, please wait...',
    'profile.failed': 'Import failed: {message}',
    'profile.exportFailed': 'Export failed: {message}',
    'profile.note': 'Backup files contain study progress only; word books are bundled with the app.',
    'pwa.updateTitle': 'Update available',
    'pwa.updateText': 'A new version is available. Updating will reload the app; your progress stays on this device.',
    'pwa.updateNow': 'Update now',
    'pwa.later': 'Later',
  },
};

const BOOK_NAMES = {
  1: { zh: '中考词汇', en: 'Middle School Exam' },
  2: { zh: '高考词汇', en: 'College Entrance Exam' },
  4: { zh: '全国大学英语四级', en: 'CET-4' },
  6: { zh: '全国大学英语六级', en: 'CET-6' },
  7: { zh: '研究生入学考试', en: 'Postgraduate Entrance Exam' },
  21: { zh: 'TOEFL', en: 'TOEFL' },
  22: { zh: 'IELTS', en: 'IELTS' },
  23: { zh: 'GRE', en: 'GRE' },
  31: { zh: '多邻国 CEFR A1–C2', en: 'Duolingo CEFR A1–C2' },
  57: { zh: '英语专业八级', en: 'TEM-8' },
  58: { zh: 'SAT', en: 'SAT' },
  59: { zh: 'TOEIC', en: 'TOEIC' },
  11: { zh: '新概念英语1', en: 'New Concept English 1' },
  12: { zh: '新概念英语2', en: 'New Concept English 2' },
  13: { zh: '新概念英语3', en: 'New Concept English 3' },
  14: { zh: '新概念英语4', en: 'New Concept English 4' },
  41: { zh: '五十音', en: 'Kana' },
  42: { zh: '新标日 全部词汇', en: 'New Standard Japanese' },
  43: { zh: 'JLPT N5', en: 'JLPT N5' },
  44: { zh: 'JLPT N4', en: 'JLPT N4' },
  45: { zh: 'JLPT N3', en: 'JLPT N3' },
  46: { zh: 'JLPT N2', en: 'JLPT N2' },
  47: { zh: 'JLPT N1', en: 'JLPT N1' },
  51: { zh: '俄语 TORFL A1', en: 'TORFL A1' },
  52: { zh: '俄语 TORFL A2', en: 'TORFL A2' },
  53: { zh: '俄语 TORFL B1', en: 'TORFL B1' },
  54: { zh: '俄语 TORFL B2', en: 'TORFL B2' },
  55: { zh: '俄语 TORFL C1', en: 'TORFL C1' },
  56: { zh: '俄语 TORFL C2', en: 'TORFL C2' },
  61: { zh: '阿拉伯语 CEFR A1', en: 'Arabic CEFR A1' },
  62: { zh: '阿拉伯语 CEFR A2', en: 'Arabic CEFR A2' },
  63: { zh: '阿拉伯语 CEFR B1', en: 'Arabic CEFR B1' },
  64: { zh: '阿拉伯语 CEFR B2', en: 'Arabic CEFR B2' },
  65: { zh: '阿拉伯语 CEFR C1', en: 'Arabic CEFR C1' },
  66: { zh: '阿拉伯语 CEFR C2', en: 'Arabic CEFR C2' },
  67: { zh: '阿拉伯语 综合词汇', en: 'Arabic Vocabulary' },
  71: { zh: '男性空间', en: 'Manosphere' },
  72: { zh: '错题本', en: 'Failed Words' },
  73: { zh: '金融', en: 'Finance' },
  74: { zh: '魔兽世界', en: 'World of Warcraft' },
  75: { zh: '医学', en: 'Medical' },
  81: { zh: '法语 综合词汇', en: 'French Vocabulary' },
  82: { zh: '西班牙语 综合词汇', en: 'Spanish Vocabulary' },
  83: { zh: '葡萄牙语 综合词汇', en: 'Portuguese Vocabulary' },
  84: { zh: '法语 DELF A1', en: 'French DELF A1' },
  85: { zh: '法语 DELF A2', en: 'French DELF A2' },
  86: { zh: '法语 DELF B1', en: 'French DELF B1' },
  87: { zh: '法语 DELF B2', en: 'French DELF B2' },
  88: { zh: '法语 DALF C1', en: 'French DALF C1' },
  89: { zh: '法语 DALF C2', en: 'French DALF C2' },
  90: { zh: '西班牙语 DELE A1', en: 'Spanish DELE A1' },
  91: { zh: '西班牙语 DELE A2', en: 'Spanish DELE A2' },
  92: { zh: '西班牙语 DELE B1', en: 'Spanish DELE B1' },
  93: { zh: '西班牙语 DELE B2', en: 'Spanish DELE B2' },
  94: { zh: '西班牙语 DELE C1', en: 'Spanish DELE C1' },
  95: { zh: '西班牙语 DELE C2', en: 'Spanish DELE C2' },
  96: { zh: '葡萄牙语 CAPLE A1', en: 'Portuguese CAPLE A1' },
  97: { zh: '葡萄牙语 CAPLE A2', en: 'Portuguese CAPLE A2' },
  98: { zh: '葡萄牙语 CAPLE B1', en: 'Portuguese CAPLE B1' },
  99: { zh: '葡萄牙语 CAPLE B2', en: 'Portuguese CAPLE B2' },
  100: { zh: '葡萄牙语 CAPLE C1', en: 'Portuguese CAPLE C1' },
  101: { zh: '葡萄牙语 CAPLE C2', en: 'Portuguese CAPLE C2' },
  102: { zh: '五笔 86', en: 'Wubi 86' },
  103: { zh: '五笔 98', en: 'Wubi 98' },
  104: { zh: '小鹤双拼 · 拼音', en: 'Xiaohe Shuangpin · Pinyin' },
  105: { zh: '小鹤双拼 · 汉字', en: 'Xiaohe Shuangpin · Characters' },
  106: { zh: '并击', en: 'Chord Type' },
  107: { zh: '空明码', en: 'Kongming Ma' },
  108: { zh: '自然码双拼 · 拼音', en: 'Ziranma Shuangpin · Pinyin' },
  109: { zh: '自然码双拼 · 汉字', en: 'Ziranma Shuangpin · Characters' },
};

const t = (key, params) => {
  const language = settings?.language === 'zh' ? 'zh' : 'en';
  const template = STRINGS[language]?.[key] ?? STRINGS.zh[key] ?? key;
  return params
    ? template.replace(/\{(\w+)\}/g, (match, name) =>
        params[name] === undefined ? match : String(params[name]),
      )
    : template;
};

const bookName = (book) =>
  BOOK_NAMES[book?.id]?.[settings.language] ?? book?.name ?? '';

const locale = () => (settings.language === 'zh' ? 'zh-CN' : 'en-US');
const formatCount = (value) => Number(value || 0).toLocaleString(locale());

/* ---------- IndexedDB ---------- */

let dbPromise = null;
const openDb = () => {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open('jsbdc', 2);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('userWords')) {
        db.createObjectStore('userWords', { keyPath: 'key' });
      } else {
        const store = request.transaction.objectStore('userWords');
        if (store.keyPath !== 'key') {
          // Version 1 used english as the primary key. Migrate existing
          // global records to key = english so normal books keep them.
          const getAll = store.getAll();
          getAll.onsuccess = () => {
            const rows = getAll.result || [];
            db.deleteObjectStore('userWords');
            const upgraded = db.createObjectStore('userWords', { keyPath: 'key' });
            for (const row of rows) {
              const key =
                typeof row.key === 'string' && row.key ? row.key : row.english;
              if (key) upgraded.put({ ...row, key });
            }
          };
        }
      }
      if (!db.objectStoreNames.contains('scores')) {
        db.createObjectStore('scores', { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
};

const storeGetAll = async (store) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, 'readonly');
    const request = transaction.objectStore(store).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const storeBulkGet = async (store, keys) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, 'readonly');
    const objectStore = transaction.objectStore(store);
    const requests = keys.map(
      (key) =>
        new Promise((done) => {
          const request = objectStore.get(key);
          request.onsuccess = () => done(request.result);
          request.onerror = () => done(undefined);
        }),
    );
    Promise.all(requests).then(resolve).catch(reject);
  });
};

const storePut = async (store, value) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, 'readwrite');
    transaction.objectStore(store).put(value);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
};

const storeBulkPut = async (store, values) => {
  if (!values.length) return;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, 'readwrite');
    const objectStore = transaction.objectStore(store);
    for (const value of values) objectStore.put(value);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
};

const storeClear = async (store) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, 'readwrite');
    transaction.objectStore(store).clear();
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
};

/* ---------- 数据加载 ---------- */

const jsonCache = new Map();
const fetchJson = async (path) => {
  const target = url(path);
  if (jsonCache.has(target)) return jsonCache.get(target);
  const promise = fetch(target).then((response) => {
    if (!response.ok) {
      throw new Error(`${t('common.failed')}: ${target} (${response.status})`);
    }
    return response.json();
  });
  jsonCache.set(target, promise);
  try {
    return await promise;
  } catch (error) {
    jsonCache.delete(target);
    throw error;
  }
};

const loadBooks = async () => {
  const books = [...(await fetchJson('data/books.json'))];
  const virtual = {
    ...FAILED_BOOK,
    count: failedWordList().length,
  };
  const manosphere = books.findIndex((book) => book.id === 71);
  if (manosphere >= 0) {
    books.splice(manosphere, 0, virtual);
  } else {
    books.push(virtual);
  }
  return books;
};

const loadRelation = async (bookId) => {
  if (bookId === FAILED_BOOK_ID) return failedWordList();
  const data = await fetchJson(`data/relations/${bookId}.json`);
  return data.words;
};

const dictCache = new Map();
const dictGroupForWord = (word, language = 'en') => {
  const first = [...String(word || '')][0] || '';
  const code = first.codePointAt(0) ?? 0;
  if (language === 'ja') return `ja-${code % DICT_GROUP_COUNT}`;
  if (language === 'ru') return `ru-${code % DICT_GROUP_COUNT}`;
  if (language === 'ar') return `ar-${code % DICT_GROUP_COUNT}`;
  if (language === 'fr') return `fr-${code % DICT_GROUP_COUNT}`;
  if (language === 'es') return `es-${code % DICT_GROUP_COUNT}`;
  if (language === 'pt') return `pt-${code % DICT_GROUP_COUNT}`;
  const lower = first
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return /^[a-z]$/.test(lower) ? lower : `ja-${code % DICT_GROUP_COUNT}`;
};

const loadDictGroup = async (group) => {
  if (dictCache.has(group)) return dictCache.get(group);
  const promise = fetchJson(`data/dictionary/${group}.json`).then((list) => {
    const map = new Map();
    for (const entry of list) map.set(entry.e, entry);
    dictCache.set(group, map);
    return map;
  });
  dictCache.set(group, promise);
  try {
    return await promise;
  } catch (error) {
    dictCache.delete(group);
    throw error;
  }
};

const getEntry = async (word, language = 'en') => {
  if (!word) return null;
  const map = await loadDictGroup(dictGroupForWord(word, language));
  return map.get(word) ?? null;
};

const preloadGroups = async (words, language = 'en') => {
  const groups = [
    ...new Set(
      words
        .filter((word) => !state.bookEntries?.has(word))
        .map((word) => dictGroupForWord(word, language)),
    ),
  ];
  const queue = [...groups];
  const worker = async () => {
    while (queue.length) {
      const group = queue.shift();
      if (!group) break;
      try {
        await loadDictGroup(group);
      } catch {
        // 预加载失败不阻塞主流程
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(3, queue.length) }, worker));
};

/* ---------- 发音 ---------- */

let audioElement = null;
let audioToken = 0;
let speechRequestToken = 0;
let packedObjectUrl = null;
const YOUDAO_BASE = 'https://dict.youdao.com/dictvoice';

const speechSupported = () =>
  typeof window !== 'undefined' && 'speechSynthesis' in window;

const audioSupported = () => typeof Audio !== 'undefined';

const pickVoice = (lang, voiceUri) => {
  if (!speechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  const prefix = lang.split('-')[0].toLowerCase();
  if (voiceUri) {
    const selected = voices.find((voice) => voice.voiceURI === voiceUri);
    if (selected && selected.lang.toLowerCase().startsWith(prefix)) return selected;
  }
  return (
    voices.find((voice) => voice.lang.toLowerCase() === lang.toLowerCase()) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith(prefix)) ??
    null
  );
};

// Youdao supports Japanese (le=ja), Russian (le=ru), French (le=fr),
// Spanish (le=es) and Portuguese (le=pt) dictionary audio.
// Arabic sentence audio is unreliable, so Arabic deliberately uses WebTTS only.
const youdaoLanguage = (language) => {
  if (language === 'ja') return 'ja';
  if (language === 'ru') return 'ru';
  if (language === 'fr') return 'fr';
  if (language === 'es') return 'es';
  if (language === 'pt') return 'pt';
  return null;
};

const canUseYoudao = (language) => youdaoLanguage(language) !== null;

const canPronounce = (language) =>
  speechSupported() || (canUseYoudao(language) && audioSupported());

const speechLang = (language, type) => {
  if (language === 'ja') return 'ja-JP';
  if (language === 'ru') return 'ru-RU';
  if (language === 'ar') return 'ar-SA';
  if (language === 'fr') return 'fr-FR';
  if (language === 'es') return 'es-ES';
  if (language === 'pt') return 'pt-PT';
  if (language === 'zh') return 'zh-CN';
  return type === 'uk' ? 'en-GB' : 'en-US';
};

const youdaoUrl = (word, type, language) => {
  const le = youdaoLanguage(language);
  return `${YOUDAO_BASE}?audio=${encodeURIComponent(word)}&type=${
    type === 'uk' ? 1 : 2
  }${le ? `&le=${le}` : ''}`;
};

const releasePackedUrl = () => {
  if (!packedObjectUrl) return;
  URL.revokeObjectURL(packedObjectUrl);
  packedObjectUrl = null;
};

const speakPacked = async (word, language, request) => {
  if (!opfsSupported()) return false;
  if (request !== speechRequestToken) return true;
  const file = await getPackedAudioFile(language, word);
  if (!file) return false;
  if (request !== speechRequestToken) return true;
  if (!audioSupported()) return false;
  if (speechSupported()) window.speechSynthesis.cancel();
  if (!audioElement) audioElement = new Audio();

  const token = ++audioToken;
  releasePackedUrl();
  const url = URL.createObjectURL(file);
  packedObjectUrl = url;
  const cleanup = () => {
    if (packedObjectUrl === url) {
      URL.revokeObjectURL(url);
      packedObjectUrl = null;
    }
  };

  audioElement.onerror = cleanup;
  audioElement.onended = cleanup;
  audioElement.pause();
  audioElement.src = url;

  try {
    await audioElement.play();
    return true;
  } catch {
    cleanup();
    if (token !== audioToken || request !== speechRequestToken) return true;
    return false;
  }
};

const speakWord = (word, language = 'en', options = {}) => {
  const request = ++speechRequestToken;
  const value = String(word || '').trim();
  if (!value) return false;

  if (!options.skipPack && language !== 'ar') {
    void speakPacked(value, language, request).then((played) => {
      if (!played && request === speechRequestToken) {
        speakWord(value, language, { ...options, skipPack: true });
      }
    });
    return true;
  }

  const silent = options.silent === true;
  const type = options.type ?? settings.pronunciationType;
  const engine =
    language === 'ar' ? 'webtts' : options.engine ?? settings.pronunciationEngine;

  if (engine === 'webtts') {
    releasePackedUrl();
    if (audioElement) {
      audioToken += 1;
      audioElement.onerror = null;
      audioElement.onended = null;
      audioElement.pause();
    }
    if (!speechSupported()) {
      if (!silent) showToast(t('voice.webttsUnsupported'), 'error');
      return false;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(value);
    utterance.lang = speechLang(language, type);
    utterance.rate =
      language === 'ja' || language === 'ar' || language === 'ru' ? 0.9 : 0.95;
    const voice = pickVoice(utterance.lang, settings.webttsVoiceUri);
    if (voice) utterance.voice = voice;
    utterance.onerror = (event) => {
      if (event.error === 'canceled' || event.error === 'interrupted') return;
      if (!silent) {
        showToast(
          event.error === 'language-unavailable' || event.error === 'voice-unavailable'
            ? t('voice.webttsUnavailable')
            : t('voice.webttsFailed'),
          'error',
        );
      }
    };
    window.speechSynthesis.speak(utterance);
    return true;
  }

  if (!audioSupported()) {
    if (!silent) showToast(t('voice.unsupportedWarning'), 'error');
    return false;
  }

  releasePackedUrl();
  if (!audioElement) audioElement = new Audio();
  const token = ++audioToken;

  const fallback = () => {
    if (token !== audioToken || request !== speechRequestToken) return;
    audioToken += 1;
    if (speechSupported()) {
      speakWord(value, language, {
        engine: 'webtts',
        type,
        silent: true,
        skipPack: true,
      });
      if (!silent) showToast(t('voice.youdaoFallback'), 'default');
    } else if (!silent) {
      showToast(t('voice.webttsUnsupported'), 'error');
    }
  };

  audioElement.onerror = fallback;
  audioElement.onended = null;
  audioElement.pause();
  audioElement.src = youdaoUrl(value, type, language);
  audioElement.load();
  audioElement.play().catch(fallback);
  return true;
};

const playAudioBlob = async (blob, request) => {
  if (request !== speechRequestToken || !audioSupported()) return false;
  if (speechSupported()) window.speechSynthesis.cancel();
  if (!audioElement) audioElement = new Audio();
  const token = ++audioToken;
  releasePackedUrl();
  const url = URL.createObjectURL(blob);
  packedObjectUrl = url;
  const cleanup = () => {
    if (packedObjectUrl === url) {
      URL.revokeObjectURL(url);
      packedObjectUrl = null;
    }
  };

  audioElement.onerror = cleanup;
  audioElement.onended = cleanup;
  audioElement.pause();
  audioElement.src = url;

  try {
    await audioElement.play();
    return true;
  } catch {
    cleanup();
    if (token !== audioToken || request !== speechRequestToken) return true;
    return false;
  }
};

const speakTextWebTts = (value, language, silent = false) => {
  releasePackedUrl();
  if (audioElement) {
    audioToken += 1;
    audioElement.onerror = null;
    audioElement.onended = null;
    audioElement.pause();
  }
  if (!speechSupported()) {
    if (!silent) showToast(t('voice.webttsUnsupported'), 'error');
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(value);
  utterance.lang = speechLang(language, 'us');
  utterance.rate =
    language === 'ja' || language === 'ar' || language === 'ru' ? 0.9 : 0.95;
  const voice = pickVoice(utterance.lang, settings.webttsVoiceUri);
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
  return true;
};

const speakYoudaoText = async (value, language, request) => {
  if (!canUseYoudao(language)) return false;
  if (request !== speechRequestToken) return true;
  const cached = await getPhraseAudioFile(language, value);
  if (cached) {
    const played = await playAudioBlob(cached, request);
    if (played) return true;
    if (request !== speechRequestToken) return true;
  }

  try {
    const response = await fetch(
      `${AUDIO_PACK_API}?word=${encodeURIComponent(value)}&le=${
        youdaoLanguage(language) ?? 'en'
      }&type=2`,
    );
    if (!response.ok) return false;
    const blob = await response.blob();
    if (blob.size < 1000) return false;
    if (request !== speechRequestToken) return true;
    // Cache only on click; examples are never part of the word pack.
    writePhraseAudioFile(language, value, blob).catch(() => {});
    return await playAudioBlob(blob, request);
  } catch {
    return false;
  }
};

const speakText = (text, language = 'en') => {
  const request = ++speechRequestToken;
  const value = String(text || '').trim();
  if (!value) return false;

  if (settings.pronunciationEngine !== 'youdao' || !canUseYoudao(language)) {
    speakTextWebTts(value, language);
    return true;
  }

  void speakYoudaoText(value, language, request).then((played) => {
    if (!played && request === speechRequestToken) {
      speakTextWebTts(value, language, true);
      showToast(t('voice.youdaoFallback'), 'default');
    }
  });
  return true;
};

const stopSpeak = () => {
  speechRequestToken += 1;
  audioToken += 1;
  releasePackedUrl();
  if (speechSupported()) window.speechSynthesis.cancel();
  if (audioElement) {
    audioElement.onerror = null;
    audioElement.onended = null;
    audioElement.pause();
  }
};

/* ---------- 学习记录 / 队列 / 测验记录 ---------- */

const queueKey = (bookId) => `jsbdc-queue:${bookId}`;

const readQueue = (bookId) => {
  try {
    const parsed = JSON.parse(localStorage.getItem(queueKey(bookId)) || '[]');
    return Array.isArray(parsed)
      ? parsed.filter((item) => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
};

const persistQueue = (bookId, queue) => {
  try {
    localStorage.setItem(queueKey(bookId), JSON.stringify(queue));
  } catch {
    // ignore
  }
};

const readQueues = () => {
  const queues = {};
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key?.startsWith('jsbdc-queue:')) continue;
      const id = key.slice('jsbdc-queue:'.length);
      try {
        const parsed = JSON.parse(localStorage.getItem(key) || '[]');
        if (Array.isArray(parsed)) {
          queues[id] = parsed.filter((item) => typeof item === 'string');
        }
      } catch {
        // ignore
      }
    }
  } catch {
    // ignore
  }
  return queues;
};

const clearQueues = () => {
  const keys = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith('jsbdc-queue:')) keys.push(key);
  }
  for (const key of keys) localStorage.removeItem(key);
};

const readExamRecords = () => {
  const records = {};
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key?.startsWith('jsbdc-exam:')) continue;
      const record = JSON.parse(localStorage.getItem(key) || 'null');
      if (record && typeof record.bookId === 'number') {
        records[String(record.bookId)] = record;
      }
    }
  } catch {
    // ignore
  }
  return records;
};

const writeExamRecord = (record) => {
  try {
    localStorage.setItem(`jsbdc-exam:${record.bookId}`, JSON.stringify(record));
  } catch {
    // ignore
  }
};

const clearExamRecords = () => {
  const keys = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith('jsbdc-exam:')) keys.push(key);
  }
  for (const key of keys) localStorage.removeItem(key);
};

/* ---------- 学习引擎状态 ---------- */

const state = {
  view: 'select-book',
  ready: false,
  error: null,
  loadMessage: t('loading.starting'),
  books: [],
  details: null,
  detailsLoading: false,
  currentBook: null,
  words: {},
  wordOrder: [],
  queue: [],
  currentWord: null,
  retryRounds: new Map(),
  scores: [],
  todayScore: 0,
  currentScore: 0,
  completedRatio: 0,
  busy: false,
  reviewMode: 'ask',
  inputResult: null,
  markKnown: false,
  entry: null,
  entryWord: null,
  entryLoading: false,
  bookEntries: null,
  lastAutoPlayed: null,
  autoPlayTimer: null,
  exam: {
    phase: 'idle',
    bookId: null,
    words: [],
    index: 0,
    revealed: false,
    inputResult: null,
    results: {},
    busy: false,
  },
  examRecords: readExamRecords(),
  promptShown: false,
  menuOpen: false,
  confirm: null,
  toast: null,
  voices: [],
  installPrompt: null,
  achievementTab: 0,
  achievementQuery: '',
  achievementPage: 1,
  previewReturnScroll: null,
  previewWord: null,
  previewList: [],
  previewIndex: -1,
  wordLanguages: null,
  importing: false,
  audioPack: {
    supported: Boolean(navigator.storage?.getDirectory),
    loading: false,
    running: false,
    cancel: false,
    total: 0,
    done: 0,
    failed: 0,
    bytes: 0,
    usage: 0,
    quota: 0,
    pack: null,
  },
};

let confirmResolver = null;
let navigationDepth = 0;
let toastId = 0;
let toastTimer = null;
let examTimer = null;
let updatePromptWorker = null;

const currentLanguage = (word) =>
  (word && state.wordLanguages?.get(word)) || state.currentBook?.language || 'en';


/* ---------- OPFS 离线语音包 ---------- */

const AUDIO_PACK_ROOT = 'jsbdc-audio';
let audioPackRootPromise = null;
const audioHashCache = new Map();

const opfsSupported = () => Boolean(navigator.storage?.getDirectory);

const formatBytes = (bytes) => {
  if (!bytes) return '0 MB';
  const mb = bytes / 1024 / 1024;
  return mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(1)} MB`;
};

const getOpfsRoot = async () => {
  if (!opfsSupported()) return null;
  if (!audioPackRootPromise) audioPackRootPromise = navigator.storage.getDirectory();
  try {
    return await audioPackRootPromise;
  } catch {
    audioPackRootPromise = null;
    return null;
  }
};

const getAudioPackRoot = async (create = false) => {
  const root = await getOpfsRoot();
  if (!root) return null;
  try {
    return await root.getDirectoryHandle(AUDIO_PACK_ROOT, { create });
  } catch {
    return null;
  }
};

const getAudioLanguageDir = async (language, create = false) => {
  const root = await getAudioPackRoot(create);
  if (!root) return null;
  try {
    return await root.getDirectoryHandle(language, { create });
  } catch {
    return null;
  }
};

const audioHash = async (word) => {
  if (audioHashCache.has(word)) return audioHashCache.get(word);
  let hash;
  try {
    const digest = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(word),
    );
    hash = [...new Uint8Array(digest)]
      .map((value) => value.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    let value = 0x811c9dc5;
    for (let index = 0; index < word.length; index += 1) {
      value ^= word.charCodeAt(index);
      value = Math.imul(value, 0x01000193);
    }
    hash = (value >>> 0).toString(16);
  }
  audioHashCache.set(word, hash);
  return hash;
};

const emptyAudioIndex = () => ({ version: 1, packs: {}, files: {} });

const loadAudioIndex = async () => {
  const root = await getAudioPackRoot(false);
  if (!root) return emptyAudioIndex();
  try {
    const fileHandle = await root.getFileHandle('index.json');
    const data = JSON.parse(await (await fileHandle.getFile()).text());
    if (!data || typeof data !== 'object') return emptyAudioIndex();
    return {
      version: 1,
      packs: data.packs && typeof data.packs === 'object' ? data.packs : {},
      files: data.files && typeof data.files === 'object' ? data.files : {},
    };
  } catch {
    return emptyAudioIndex();
  }
};

const saveAudioIndex = async (index) => {
  const root = await getAudioPackRoot(true);
  if (!root) return;
  const fileHandle = await root.getFileHandle('index.json', { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(
    new Blob([JSON.stringify(index)], { type: 'application/json' }),
  );
  await writable.close();
};

const packedAudioPath = async (language, word) =>
  `${language}/${await audioHash(word)}.mp3`;

const getPhraseLanguageDir = async (language, create = false) => {
  const root = await getAudioPackRoot(create);
  if (!root) return null;
  try {
    const phrases = await root.getDirectoryHandle('phrases', { create });
    return await phrases.getDirectoryHandle(language, { create });
  } catch {
    return null;
  }
};

const getPhraseAudioFile = async (language, text) => {
  const dir = await getPhraseLanguageDir(language, false);
  if (!dir) return null;
  try {
    const fileHandle = await dir.getFileHandle(`${await audioHash(text)}.mp3`);
    return await fileHandle.getFile();
  } catch {
    return null;
  }
};

const writePhraseAudioFile = async (language, text, blob) => {
  const dir = await getPhraseLanguageDir(language, true);
  if (!dir) throw new Error('OPFS unavailable');
  const fileHandle = await dir.getFileHandle(`${await audioHash(text)}.mp3`, {
    create: true,
  });
  const writable = await fileHandle.createWritable();
  await writable.write(blob);
  await writable.close();
};


const getPackedAudioFile = async (language, word) => {
  const dir = await getAudioLanguageDir(language, false);
  if (!dir) return null;
  try {
    const fileHandle = await dir.getFileHandle(`${await audioHash(word)}.mp3`);
    return await fileHandle.getFile();
  } catch {
    return null;
  }
};

const writePackedAudioFile = async (language, word, blob) => {
  const dir = await getAudioLanguageDir(language, true);
  if (!dir) throw new Error('OPFS unavailable');
  const fileHandle = await dir.getFileHandle(`${await audioHash(word)}.mp3`, {
    create: true,
  });
  const writable = await fileHandle.createWritable();
  await writable.write(blob);
  await writable.close();
  return packedAudioPath(language, word);
};

const deletePackedAudioFile = async (file) => {
  const [language, name] = String(file).split('/');
  if (!language || !name) return;
  const dir = await getAudioLanguageDir(language, false);
  if (!dir) return;
  try {
    await dir.removeEntry(name);
  } catch {
    // ignore
  }
};

const refreshAudioPackInfo = async () => {
  const supported = opfsSupported();
  let pack = null;
  let usage = 0;
  let quota = 0;
  if (supported && state.currentBook) {
    try {
      const index = await loadAudioIndex();
      pack = index.packs[String(state.currentBook.id)] ?? null;
    } catch {
      pack = null;
    }
    try {
      const estimate = await navigator.storage.estimate();
      usage = estimate.usage ?? 0;
      quota = estimate.quota ?? 0;
    } catch {
      // ignore
    }
  }
  state.audioPack = {
    ...state.audioPack,
    supported,
    pack,
    usage,
    quota,
    loading: false,
  };
  if (state.view === 'voice') render();
};

const startAudioPackDownload = async () => {
  const book = state.currentBook;
  if (!book || state.audioPack.running) return;
  if (!opfsSupported()) {
    showToast(t('voice.packUnsupported'), 'error');
    return;
  }
  const words = [...new Set(state.wordOrder)];
  if (!words.length) {
    showToast(t('exam.noWords'), 'error');
    return;
  }
  const language = book.language ?? 'en';
  if (!canUseYoudao(language)) {
    showToast(t('voice.packArabic'), 'default');
    return;
  }
  const estimated = words.length * (language === 'ja' ? 24000 : 12000);
  const confirmed = await confirmDialog({
    title: t('voice.packDownloadTitle'),
    message: t('voice.packDownloadMessage', {
      count: formatCount(words.length),
      size: formatBytes(estimated),
    }),
    confirmText: t('voice.packDownload'),
  });
  if (!confirmed) return;

  try {
    await navigator.storage.persist?.();
  } catch {
    // ignore
  }

  const index = await loadAudioIndex();
  const packId = String(book.id);
  const pack = {
    language,
    total: words.length,
    done: 0,
    failed: 0,
    updatedAt: Date.now(),
  };
  index.packs[packId] = pack;
  state.audioPack = {
    ...state.audioPack,
    running: true,
    cancel: false,
    total: words.length,
    done: 0,
    failed: 0,
    bytes: 0,
    pack,
  };
  render();

  let cursor = 0;
  const worker = async () => {
    while (true) {
      if (state.audioPack.cancel) return;
      const indexAt = cursor;
      cursor += 1;
      if (indexAt >= words.length) return;
      const word = words[indexAt];
      const key = `${language}:${word}`;
      const previous = index.files[key];
      const packs = Array.isArray(previous?.packs)
        ? [...previous.packs]
        : [];
      if (!packs.map(String).includes(packId)) packs.push(packId);

      try {
        const existingFile = await getPackedAudioFile(language, word);
        if (existingFile) {
          index.files[key] = {
            file: await packedAudioPath(language, word),
            size: existingFile.size,
            packs,
          };
          state.audioPack.done += 1;
        } else {
          const response = await fetch(
            `${AUDIO_PACK_API}?word=${encodeURIComponent(word)}&le=${
              youdaoLanguage(language) ?? 'en'
            }&type=2`,
          );
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const blob = await response.blob();
          if (blob.size < 1000) throw new Error('empty audio');
          const file = await writePackedAudioFile(language, word, blob);
          index.files[key] = { file, size: blob.size, packs };
          state.audioPack.done += 1;
          state.audioPack.bytes += blob.size;
        }
      } catch {
        state.audioPack.failed += 1;
      }

      pack.done = state.audioPack.done;
      pack.failed = state.audioPack.failed;
      const processed = state.audioPack.done + state.audioPack.failed;
      if (processed % 10 === 0) render();
    }
  };

  await Promise.all([worker(), worker(), worker(), worker()]);
  const cancelled = state.audioPack.cancel;
  pack.done = state.audioPack.done;
  pack.failed = state.audioPack.failed;
  pack.updatedAt = Date.now();
  await saveAudioIndex(index);
  state.audioPack.running = false;
  state.audioPack.cancel = false;
  await refreshAudioPackInfo();
  render();
  if (cancelled) {
    showToast(t('voice.packCancelled'), 'default');
  } else if (state.audioPack.failed > 0) {
    showToast(
      t('voice.packFailed', { count: formatCount(state.audioPack.failed) }),
      'default',
    );
  } else {
    showToast(t('voice.packDone'), 'success');
  }
};

const deleteAudioPack = async () => {
  const book = state.currentBook;
  if (!book) return;
  const confirmed = await confirmDialog({
    title: t('voice.packDeleteTitle'),
    message: t('voice.packDeleteMessage'),
    confirmText: t('voice.packDelete'),
    danger: true,
  });
  if (!confirmed) return;
  stopSpeak();
  const index = await loadAudioIndex();
  const packId = String(book.id);
  for (const [key, entry] of Object.entries(index.files)) {
    entry.packs = (entry.packs ?? []).filter((id) => String(id) !== packId);
    if (entry.packs.length === 0) {
      await deletePackedAudioFile(entry.file);
      delete index.files[key];
    }
  }
  delete index.packs[packId];
  await saveAudioIndex(index);
  await refreshAudioPackInfo();
  render();
  showToast(t('voice.packDeleted'), 'success');
};

const clearAudioPacks = async () => {
  const confirmed = await confirmDialog({
    title: t('voice.packClearTitle'),
    message: t('voice.packClearMessage'),
    confirmText: t('voice.packClear'),
    danger: true,
  });
  if (!confirmed) return;
  stopSpeak();
  try {
    const root = await getOpfsRoot();
    await root?.removeEntry(AUDIO_PACK_ROOT, { recursive: true });
  } catch {
    // ignore
  }
  audioPackRootPromise = null;
  await refreshAudioPackInfo();
  render();
  showToast(t('voice.packCleared'), 'success');
};


const KNOWN_BACKUP_KEY = 'jsbdc-known-backups';

const readKnownBackups = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(KNOWN_BACKUP_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const writeKnownBackups = (backups) => {
  try {
    localStorage.setItem(KNOWN_BACKUP_KEY, JSON.stringify(backups));
  } catch {
    // ignore
  }
};

const saveKnownBackup = (key, record) => {
  const backups = readKnownBackups();
  if (backups[key]) return;
  backups[key] = {
    rememberLevel: record.rememberLevel,
    rememberTimes: record.rememberTimes,
    startRememberingAt: record.startRememberingAt,
    lastRememberingAt: record.lastRememberingAt,
    isInTheWordBook: record.isInTheWordBook,
    rememberCounter: record.rememberCounter,
    notRememberCounter: record.notRememberCounter,
  };
  writeKnownBackups(backups);
};

const removeKnownBackup = (key) => {
  const backups = readKnownBackups();
  if (!backups[key]) return;
  delete backups[key];
  writeKnownBackups(backups);
};

const FAILED_WORDS_KEY = 'jsbdc-failed-words';

const failedWordsModeAllows = (source = 'exam') => {
  if (settings.failedWordsMode === 'off') return false;
  if (settings.failedWordsMode === 'all') return true;
  return source === 'exam';
};

const readFailedWords = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(FAILED_WORDS_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const writeFailedWords = (records) => {
  try {
    localStorage.setItem(FAILED_WORDS_KEY, JSON.stringify(records));
  } catch {
    // ignore
  }
};

const failedWordStorageKey = (bookId, word) =>
  isInputBook(bookId) ? `input:${Number(bookId)}:${word}` : word;

const failedWordRecords = () => {
  const byWord = new Map();
  for (const record of Object.values(readFailedWords())) {
    if (!record || !record.word) continue;
    const previous = byWord.get(record.word);
    if (!previous || (record.failedAt || 0) > (previous.failedAt || 0)) {
      byWord.set(record.word, record);
    }
  }
  return [...byWord.values()].sort(
    (left, right) => (right.failedAt || 0) - (left.failedAt || 0),
  );
};

const failedWordList = () => failedWordRecords().map((record) => record.word);

const createRecord = (english, now = Date.now(), key = english) => ({
  key,
  english,
  rememberLevel: 0,
  rememberTimes: 0,
  startRememberingAt: now,
  lastRememberingAt: now,
  isInTheWordBook: false,
  rememberCounter: 0,
  notRememberCounter: 0,
  retryAfter: 0,
});

const computeCurrentScore = (words) => {
  let levelSum = 0;
  let inBook = 0;
  for (const word of Object.values(words)) {
    levelSum += word.rememberLevel;
    if (word.isInTheWordBook) inBook += 1;
  }
  return (levelSum + inBook) * 0.1;
};

const computeTodayScore = (scores) =>
  scores.length >= 2 ? scores[0].score - scores[1].score : (scores[0]?.score ?? 0);

const advanceRememberLevel = (record) => {
  const elapsed = Date.now() - record.startRememberingAt;
  for (
    let level = record.rememberLevel + 1;
    level < FORGET_TIME_POINTS.length && elapsed > FORGET_TIME_POINTS[level];
    level += 1
  ) {
    record.rememberLevel = level;
  }
};

const addToWordBook = (record) => {
  record.isInTheWordBook = true;
  record.startRememberingAt = Date.now();
  record.rememberLevel = 0;
  record.retryAfter = 0;
};

const isBookFinished = () =>
  state.wordOrder.length > 0 &&
  state.wordOrder.every(
    (word) => state.words[word]?.rememberLevel === ACHIEVEMENT_LEVEL,
  );

const examPassed = (bookId) =>
  Boolean(state.examRecords[String(bookId)]?.passed);

/* ---------- 分数 ---------- */

const initScoresForBook = async (bookId, currentScore) => {
  const today = dateKey();
  const all = await storeGetAll('scores');
  let records = all
    .filter((record) => record.bookId === bookId)
    .sort((left, right) => left.date.localeCompare(right.date));

  if (records.length === 0) {
    records.push({
      id: scoreId(bookId, previousDateKey()),
      bookId,
      date: previousDateKey(),
      score: 0,
    });
  }

  const todayRecord = records.find((record) => record.date === today);
  const toSave = [];

  if (todayRecord) {
    todayRecord.score = currentScore;
    toSave.push(todayRecord);
  } else {
    const latest = records[records.length - 1];
    latest.score = currentScore;
    const newToday = {
      id: scoreId(bookId, today),
      bookId,
      date: today,
      score: currentScore,
    };
    records.push(newToday);
    toSave.push(latest, newToday);
  }

  await storeBulkPut('scores', toSave);
  const scores = [...records].sort((left, right) => right.date.localeCompare(left.date));
  return { scores, todayScore: computeTodayScore(scores) };
};

const refreshScores = async () => {
  const book = state.currentBook;
  if (!book) return;
  const currentScore = computeCurrentScore(state.words);
  const { scores, todayScore } = await initScoresForBook(book.id, currentScore);
  state.scores = scores;
  state.todayScore = todayScore;
  state.currentScore = currentScore;
  state.completedRatio = book.count > 0 ? (currentScore / book.count) * 100 : 0;
};

const updateTodayScore = async () => {
  const book = state.currentBook;
  if (!book) return;
  const currentScore = computeCurrentScore(state.words);
  const today = dateKey();
  const id = scoreId(book.id, today);
  const all = await storeGetAll('scores');
  const existing = all.find((record) => record.id === id);
  if (!existing) {
    await refreshScores();
    return;
  }
  existing.score = currentScore;
  await storePut('scores', existing);
  const scores = all
    .filter((record) => record.bookId === book.id)
    .sort((left, right) => right.date.localeCompare(left.date));
  state.scores = scores;
  state.todayScore = computeTodayScore(scores);
  state.currentScore = currentScore;
  state.completedRatio = book.count > 0 ? (currentScore / book.count) * 100 : 0;
};

/* ---------- 队列 ---------- */

const resetReviewState = () => {
  state.currentWord = state.queue[0] ?? null;
  state.reviewMode = 'ask';
  state.inputResult = null;
  state.markKnown = false;
  state.entry = null;
  state.entryWord = null;
  state.entryLoading = false;
  state.lastAutoPlayed = null;
  maybeAutoPlay();
};

const ensureQueue = async () => {
  if (!state.currentBook) return;
  await shuffleWasmReady;
  const queue = [...state.queue];
  const queued = new Set(queue);
  const now = Date.now();

  if (queue.length < MIN_QUEUE_WORD_COUNT) {
    const allWords = state.wordOrder
      .map((word) => state.words[word])
      .filter(Boolean);

    if (!settings.limitRetryRounds) {
      // Original Jsbdc queue algorithm: due reviews first; otherwise new
      // words. A missed word was reinserted at position 2 by forgetWord.
      const reviewWords = allWords
        .filter(
          (word) =>
            word.isInTheWordBook &&
            word.rememberLevel <= ACHIEVEMENT_LEVEL &&
            now - word.startRememberingAt > FORGET_TIME_POINTS[word.rememberLevel + 1] &&
            !queued.has(word.english),
        )
        .sort((left, right) => left.rememberLevel - right.rememberLevel);
      if (reviewWords.length > 0) {
        for (const word of reviewWords.slice(0, MIN_QUEUE_WORD_COUNT)) {
          queue.push(word.english);
          queued.add(word.english);
        }
      } else {
        const newWords = allWords.filter(
          (word) => !word.isInTheWordBook && !queued.has(word.english),
        );
        const ordered = settings.orderType === 1 ? shuffle(newWords) : newWords;
        for (const word of ordered.slice(0, MIN_QUEUE_WORD_COUNT)) {
          queue.push(word.english);
          queued.add(word.english);
        }
      }
    } else {
      const retryReady = (word) => (word.retryAfter || 0) <= now;
      const retryBlocked = (word) => (word.retryAfter || 0) > now;

      const reviewWords = allWords
        .filter(
          (word) =>
            word.isInTheWordBook &&
            word.rememberLevel <= ACHIEVEMENT_LEVEL &&
            now - word.startRememberingAt > FORGET_TIME_POINTS[word.rememberLevel + 1] &&
            !queued.has(word.english) &&
            retryReady(word),
        )
        .sort((left, right) => left.rememberLevel - right.rememberLevel);

      const retryWords = allWords
        .filter(
          (word) =>
            !word.isInTheWordBook &&
            retryBlocked(word) &&
            retryReady(word) &&
            !queued.has(word.english),
        )
        .sort((left, right) => left.retryAfter - right.retryAfter);

      const newWords = allWords.filter(
        (word) =>
          !word.isInTheWordBook &&
          !retryBlocked(word) &&
          !queued.has(word.english),
      );

      const addWord = (word) => {
        if (queued.has(word.english)) return;
        queue.push(word.english);
        queued.add(word.english);
      };
      const take = (words, resetLoop = false) => {
        for (const word of words) {
          if (queue.length >= MIN_QUEUE_WORD_COUNT) break;
          if (queued.has(word.english)) continue;
          if (resetLoop) state.retryRounds.delete(word.english);
          addWord(word);
        }
      };

      take(reviewWords);
      // A word that has waited out the cooldown is no longer in a tight
      // three-word loop, so its consecutive-round count starts over.
      take(retryWords, true);
      if (queue.length < MIN_QUEUE_WORD_COUNT) {
        take(settings.orderType === 1 ? shuffle(newWords) : newWords, true);
      }
      // Not enough other words: ignore the pause and refill. Otherwise a
      // small book can leave the queue empty after a capped word.
      if (queue.length < MIN_QUEUE_WORD_COUNT) {
        const blocked = allWords
          .filter((word) => !queued.has(word.english) && retryBlocked(word))
          .sort((left, right) => left.retryAfter - right.retryAfter);
        for (const word of blocked) {
          if (queue.length >= MIN_QUEUE_WORD_COUNT) break;
          if (queued.has(word.english)) continue;
          addWord(word);
        }
      }
    }
  }

  state.queue = queue;
  persistQueue(state.currentBook.id, queue);
  resetReviewState();
  if (!state.currentBook.failedBook) {
    void preloadGroups(state.queue, currentLanguage());
  }
};

const resetQueue = async () => {
  if (!state.currentBook) return;
  state.queue = [];
  state.retryRounds = new Map();
  await ensureQueue();
};

/* ---------- 记单词操作 ---------- */

const rememberWord = async () => {
  if (state.busy) return;
  const word = state.currentWord;
  if (!word) return;
  state.busy = true;
  render();
  try {
    const record = { ...state.words[word] };
    const rest = state.queue.slice(1);

    if (record.isInTheWordBook) {
      advanceRememberLevel(record);
    } else {
      record.rememberTimes += 1;
      if (record.rememberTimes < NEW_WORD_REMEMBER_TIMES) {
        insertAt(rest, record.rememberTimes + 2, record.english);
      } else {
        addToWordBook(record);
        state.retryRounds.delete(record.english);
      }
    }

    record.rememberCounter += 1;
    record.lastRememberingAt = Date.now();
    record.retryAfter = 0;
    // A correct recall breaks the missed-word loop, so give the word a fresh
    // 10-round budget if it is missed again later in this session.
    state.retryRounds.delete(record.english);
    await storePut('userWords', record);

    state.words = { ...state.words, [record.english]: record };
    state.queue = rest;
    state.details = null;
    await ensureQueue();
    await updateTodayScore();
  } catch (error) {
    showToast(error instanceof Error ? error.message : t('loading.saveFailed'), 'error');
  } finally {
    state.busy = false;
    render();
    setTimeout(maybePromptExam, 60);
  }
};

const forgetWord = async () => {
  if (state.busy) return;
  const word = state.currentWord;
  if (!word) return;
  state.busy = true;
  render();
  try {
    const record = { ...state.words[word] };
    const rest = state.queue.slice(1);

    record.rememberTimes = 0;
    record.rememberLevel = 0;
    record.isInTheWordBook = false;
    record.notRememberCounter += 1;
    record.lastRememberingAt = Date.now();
    record.retryAfter = 0;
    let repeat = true;
    if (settings.limitRetryRounds) {
      const rounds = (state.retryRounds.get(record.english) || 0) + 1;
      state.retryRounds.set(record.english, rounds);
      if (rounds >= RETRY_ROUND_LIMIT) {
        // Stop the tight three-word loop after ten consecutive rounds: skip
        // this reinsertion and let the word return after a break.
        repeat = false;
        record.retryAfter = Date.now() + RETRY_COOLDOWN;
      }
    }
    if (repeat) {
      insertAt(rest, 2, record.english);
    }

    if (failedWordsModeAllows('practice')) {
      void persistFailedWord(record.english, {
        source: 'practice',
        bookId: state.currentBook?.id ?? null,
        language: currentLanguage(record.english),
        entry:
          state.bookEntries?.get(record.english) ??
          (state.entryWord === record.english ? state.entry : null),
      });
    }

    await storePut('userWords', record);

    state.words = { ...state.words, [record.english]: record };
    state.queue = rest;
    state.details = null;
    await ensureQueue();
    await updateTodayScore();
  } catch (error) {
    showToast(error instanceof Error ? error.message : t('loading.saveFailed'), 'error');
  } finally {
    state.busy = false;
    render();
    setTimeout(maybePromptExam, 60);
  }
};

const completeRememberWord = async () => {
  if (state.busy) return;
  const word = state.currentWord;
  if (!word) return;
  state.busy = true;
  render();
  try {
    const record = { ...state.words[word] };
    const rest = state.queue.slice(1);
    record.retryAfter = 0;
    state.retryRounds.delete(record.english);

    if (record.rememberLevel !== ACHIEVEMENT_LEVEL) {
      saveKnownBackup(recordKey(record), record);
    }

    if (!record.isInTheWordBook) {
      record.isInTheWordBook = true;
      record.startRememberingAt = Date.now();
    }
    record.rememberLevel = ACHIEVEMENT_LEVEL;
    record.rememberCounter += 1;
    record.lastRememberingAt = Date.now();

    await storePut('userWords', record);

    state.words = { ...state.words, [record.english]: record };
    state.queue = rest;
    state.details = null;
    await ensureQueue();
    await updateTodayScore();
  } catch (error) {
    showToast(error instanceof Error ? error.message : t('loading.saveFailed'), 'error');
  } finally {
    state.busy = false;
    render();
    setTimeout(maybePromptExam, 60);
  }
};

const restoreKnownWord = async (word) => {
  if (!word || state.busy) return;
  const current = state.words[word];
  const backupKey = recordKey(current);
  const backup = readKnownBackups()[backupKey];
  if (!backup) return;
  if (current?.rememberLevel !== ACHIEVEMENT_LEVEL) {
    removeKnownBackup(backupKey);
    render();
    return;
  }
  const confirmed = await confirmDialog({
    title: t('preview.restoreKnown'),
    message: t('preview.restoreKnownMessage'),
    confirmText: t('preview.restoreKnownConfirm'),
    danger: true,
  });
  if (!confirmed) return;
  state.busy = true;
  try {
    const record = { ...backup, key: backupKey, english: word };
    await storePut('userWords', record);
    state.words = { ...state.words, [word]: record };
    removeKnownBackup(backupKey);
    state.details = null;
    await updateTodayScore();
    await ensureQueue();
    showToast(t('preview.restoreKnownSuccess'), 'success');
  } catch (error) {
    showToast(error instanceof Error ? error.message : t('loading.saveFailed'), 'error');
  } finally {
    state.busy = false;
    render();
  }
};


const clearRecords = async () => {
  if (state.busy) return;
  state.busy = true;
  render();
  try {
    const all = await storeGetAll('userWords');
    const updated = all.map((record) => ({
      ...record,
      isInTheWordBook: false,
      rememberLevel: 0,
      rememberTimes: 0,
      retryAfter: 0,
    }));
    await storeBulkPut('userWords', updated);
    writeKnownBackups({});
    writeFailedWords({});
    clearExamRecords();
    state.examRecords = {};
    state.details = null;
    const book = state.currentBook;
    if (book) {
      localStorage.removeItem(queueKey(book.id));
      state.queue = [];
      await loadBook(book.id, { keepView: true });
    } else {
      state.queue = [];
      state.currentWord = null;
    }
    showToast(t('loading.clearSuccess'), 'success');
  } catch (error) {
    showToast(error instanceof Error ? error.message : t('loading.clearFailed'), 'error');
  } finally {
    state.busy = false;
    render();
  }
};

/* ---------- 词书 ---------- */

const loadBook = async (bookId, options = {}) => {
  const book = state.books.find((item) => item.id === bookId);
  if (!book) {
    settings.userBookId = 0;
    saveSettings();
    state.currentBook = null;
    if (!options.keepView) state.view = 'select-book';
    state.ready = true;
    render();
    return;
  }

  state.busy = true;
  state.ready = false;
  state.loadMessage = t('loading.book', { name: bookName(book) });
  render();

  try {
    const failedRecords = book.failedBook ? failedWordRecords() : null;
    const relation = book.failedBook
      ? failedRecords.map((record) => record.word)
      : await loadRelation(bookId);
    const bookEntries = book.failedBook
      ? failedRecords
          .filter((record) => record.entry)
          .map((record) => [record.word, record.entry])
      : book.dictionary
        ? await fetchJson(`data/dictionary/${book.dictionary}.json`)
        : null;
    const keys = relation.map((word) => scopedRecordKey(bookId, word));
    const existing = await storeBulkGet('userWords', keys);
    const now = Date.now();
    const words = {};
    relation.forEach((word, index) => {
      words[word] = existing[index] ?? createRecord(word, now, keys[index]);
    });

    const currentScore = computeCurrentScore(words);
    const { scores, todayScore } = await initScoresForBook(bookId, currentScore);
    const queue = readQueue(bookId).filter((word) => Boolean(words[word]));

    state.currentBook = book.failedBook ? { ...book, count: relation.length } : book;
    state.bookEntries = book.failedBook
      ? new Map(bookEntries)
      : bookEntries
        ? new Map(bookEntries.map((entry) => [entry.e, entry]))
        : null;
    state.wordLanguages = book.failedBook
      ? new Map(
          failedRecords.map((record) => [
            record.word,
            record.language || 'en',
          ]),
        )
      : null;
    state.words = words;
    state.wordOrder = relation;
    state.retryRounds = new Map();
    state.achievementPage = 1;
    state.queue = queue;
    state.currentWord = queue[0] ?? null;
    state.scores = scores;
    state.todayScore = todayScore;
    state.currentScore = currentScore;
    state.completedRatio =
      state.currentBook.count > 0 ? (currentScore / state.currentBook.count) * 100 : 0;
    state.reviewMode = 'ask';
    state.inputResult = null;
    state.markKnown = false;
    state.entry = null;
    state.entryWord = null;
    state.entryLoading = false;
    state.lastAutoPlayed = null;
    state.promptShown = false;
    state.busy = false;
    state.ready = true;
    await ensureQueue();
    render();
    maybeAutoPlay();
    setTimeout(maybePromptExam, 120);
  } catch (error) {
    state.busy = false;
    state.ready = true;
    throw error;
  }
};

const selectBook = async (bookId) => {
  settings.userBookId = bookId;
  saveSettings();
  localStorage.removeItem(queueKey(bookId));
  state.details = null;
  state.exam = {
    phase: 'idle',
    bookId: null,
    words: [],
    index: 0,
    revealed: false,
    inputResult: null,
    results: {},
    busy: false,
  };
  await loadBook(bookId);
  go('review');
};

const loadBookDetails = async () => {
  if (state.detailsLoading) return;
  state.detailsLoading = true;
  render();
  try {
    const allRecords = await storeGetAll('userWords');
    const recordMap = new Map(
      allRecords.filter(Boolean).map((record) => [recordKey(record), record]),
    );
    const relations = await Promise.all(
      state.books.map(async (book) => {
        try {
          if (book.failedBook) return failedWordList();
          return await loadRelation(book.id);
        } catch {
          return [];
        }
      }),
    );
    const currentId = Number(settings.userBookId) || 0;
    state.details = state.books.map((book, index) => {
      let learningCount = 0;
      let learnedCount = 0;
      for (const word of relations[index]) {
        const record = recordMap.get(scopedRecordKey(book.id, word));
        if (!record) continue;
        if (record.isInTheWordBook && record.rememberLevel !== ACHIEVEMENT_LEVEL) {
          learningCount += 1;
        }
        if (record.rememberLevel === ACHIEVEMENT_LEVEL) learnedCount += 1;
      }
      return {
        ...book,
        count: book.failedBook ? relations[index].length : book.count,
        learningCount,
        learnedCount,
        isCurrent: currentId === book.id,
      };
    });
  } catch {
    state.details = [];
    showToast(t('book.loadFailed'), 'error');
  } finally {
    state.detailsLoading = false;
    render();
  }
};

/* ---------- 测验 ---------- */

const formatExamTime = (durationMs) => {
  const totalSeconds = Math.max(0, Math.floor(durationMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
};

const updateExamTimer = () => {
  if (state.exam.phase !== 'running') {
    stopExamTimer();
    return;
  }
  const startedAt = state.exam.startedAt || Date.now();
  const limitMs = state.exam.timeLimitMs || 0;
  const remainingMs = Math.max(0, startedAt + limitMs - Date.now());
  const element = document.querySelector('[data-role="exam-timer"]');
  if (element) {
    element.textContent = formatExamTime(Math.ceil(remainingMs / 1000) * 1000);
  }
  if (remainingMs <= 0 && !state.exam.timeoutHandled) {
    state.exam = { ...state.exam, timeoutHandled: true };
    void handleExamTimeout();
  }
};

const handleExamTimeout = async () => {
  const exam = state.exam;
  if (exam.phase !== 'running' || exam.busy) return;
  showToast(t('exam.timeUp'), 'error');
  await finishExam(exam.results, true);
};

const stopExamTimer = () => {
  if (!examTimer) return;
  clearInterval(examTimer);
  examTimer = null;
};

const startExamTimer = () => {
  stopExamTimer();
  updateExamTimer();
  examTimer = setInterval(updateExamTimer, 1000);
};

const startExam = (bookId) => {
  if (!state.currentBook || state.currentBook.id !== bookId) return false;
  if (!state.wordOrder.length) return false;
  const words = shuffle(state.wordOrder).slice(
    0,
    Math.min(examWordCount(state.wordOrder.length), state.wordOrder.length),
  );
  if (!words.length) return false;
  state.exam = {
    phase: 'running',
    bookId,
    words,
    index: 0,
    revealed: false,
    inputResult: null,
    results: {},
    busy: false,
    startedAt: Date.now(),
    durationMs: 0,
    timeLimitMs: examTimeLimitMs(words.length),
    timeoutHandled: false,
    timedOut: false,
    dontKnow: false,
    failedAdded: [],
  };
  state.entry = null;
  state.entryWord = null;
  state.entryLoading = false;
  state.lastAutoPlayed = null;
  render();
  startExamTimer();
  $('#view')?.scrollTo({ top: 0, behavior: 'auto' });
  return true;
};

const openExam = (bookId) => {
  if (!state.currentBook || state.currentBook.id !== bookId) return false;
  if (!startExam(bookId)) {
    showToast(t('exam.noWords'), 'error');
    return false;
  }
  go('exam');
  return true;
};

let failedWordsQueue = Promise.resolve();

const failedEntryFor = async (word, language) => {
  if (state.bookEntries?.has(word)) return state.bookEntries.get(word);
  if (state.entryWord === word && state.entry) return state.entry;
  try {
    return await getEntry(word, language);
  } catch {
    return null;
  }
};

const addFailedWordToBook = async (word, context) => {
  if (!failedWordsModeAllows(context.source)) return;
  const { bookId, language, entry: snapshot } = context;
  const entry = snapshot ?? (await failedEntryFor(word, language));
  const stored = readFailedWords();
  const key = failedWordStorageKey(bookId, word);
  const existing = stored[key];
  stored[key] = {
    word,
    bookId,
    language,
    entry,
    failedAt: Date.now(),
    count: (existing?.count || 0) + 1,
  };
  writeFailedWords(stored);
  state.details = null;
};

const persistFailedWord = (word, context) => {
  failedWordsQueue = failedWordsQueue
    .catch(() => {})
    .then(() => addFailedWordToBook(word, context))
    .catch((error) => {
      showToast(
        error instanceof Error ? error.message : t('loading.saveFailed'),
        'error',
      );
    });
  return failedWordsQueue;
};

const markExamWordFailed = (word) => {
  const exam = state.exam;
  if (!word || exam.phase !== 'running') return;
  if (!Array.isArray(exam.failedAdded)) exam.failedAdded = [];
  if (exam.failedAdded.includes(word)) return;
  exam.failedAdded.push(word);
  void persistFailedWord(word, {
    source: 'exam',
    bookId: state.currentBook?.id ?? null,
    language: currentLanguage(word),
    entry:
      state.bookEntries?.get(word) ??
      (state.entryWord === word ? state.entry : null),
  });
};

const finishExam = async (results, timedOut = false) => {
  const exam = state.exam;
  if (exam.phase !== 'running') return;
  stopExamTimer();
  const durationMs = timedOut
    ? exam.timeLimitMs || 0
    : Math.min(
        Date.now() - (exam.startedAt || Date.now()),
        exam.timeLimitMs || Number.POSITIVE_INFINITY,
      );
  state.exam = {
    ...exam,
    results,
    phase: 'finished',
    busy: true,
    durationMs,
    timedOut,
    timeoutHandled: true,
  };
  render();

  await failedWordsQueue;

  const passedCount = exam.words.filter((item) => results[item] === true).length;
  const record = {
    bookId: exam.bookId,
    passed: !timedOut && passedCount === exam.words.length,
    date: Date.now(),
    total: exam.words.length,
    passedCount,
    timedOut,
  };
  state.examRecords = { ...state.examRecords, [String(exam.bookId)]: record };
  writeExamRecord(record);
  state.exam = { ...state.exam, busy: false };
  render();
  $('#view')?.scrollTo({ top: 0, behavior: 'auto' });
};

const examAnswer = async (passed) => {
  const exam = state.exam;
  if (exam.phase !== 'running' || exam.busy) return;
  const word = exam.words[exam.index];
  if (!word) return;
  const results = { ...exam.results, [word]: passed };

  if (exam.index + 1 < exam.words.length) {
    state.exam = {
      ...exam,
      results,
      index: exam.index + 1,
      revealed: false,
      inputResult: null,
      dontKnow: false,
    };
    state.entry = null;
    state.entryWord = null;
    state.entryLoading = false;
    state.lastAutoPlayed = null;
    render();
    $('#view')?.scrollTo({ top: 0, behavior: 'auto' });
    return;
  }

  await finishExam(results, false);
};

const retakeExam = () => {
  const bookId = state.exam.bookId ?? state.currentBook?.id;
  if (!bookId) return;
  state.exam = {
    phase: 'idle',
    bookId: null,
    words: [],
    index: 0,
    revealed: false,
    inputResult: null,
    results: {},
    busy: false,
  };
  startExam(bookId);
};

const quitExam = async () => {
  if (state.exam.phase === 'running') {
    const confirmed = await confirmDialog({
      title: t('exam.quitTitle'),
      message: t('exam.quitMessage'),
      confirmText: t('exam.quit'),
      danger: true,
    });
    if (!confirmed) return;
  }
  stopExamTimer();
  state.exam = {
    phase: 'idle',
    bookId: null,
    words: [],
    index: 0,
    revealed: false,
    inputResult: null,
    results: {},
    busy: false,
    startedAt: 0,
    durationMs: 0,
  };
  state.entry = null;
  state.entryWord = null;
  state.entryLoading = false;
  go('review');
};

const maybePromptExam = async () => {
  const book = state.currentBook;
  if (!book) return;
  const finished = isBookFinished();
  if (!finished) {
    state.promptShown = false;
    return;
  }
  if (examPassed(book.id) || state.promptShown) return;
  if (state.view === 'exam' || state.exam.phase !== 'idle') return;
  state.promptShown = true;
  const confirmed = await confirmDialog({
    title: t('exam.finishedTitle'),
    message: t('exam.finishedText'),
    confirmText: t('exam.start'),
    cancelText: t('exam.backToReview'),
  });
  if (confirmed) openExam(book.id);
};

/* ---------- 自动发音 ---------- */

const maybeAutoPlay = () => {
  if (isInputBook(state.currentBook?.id)) return;
  const word = state.currentWord;
  if (!word || !settings.autoPlayVoice || state.lastAutoPlayed === word) return;
  state.lastAutoPlayed = word;
  clearTimeout(state.autoPlayTimer);
  state.autoPlayTimer = setTimeout(() => {
    speakWord(word, currentLanguage(word), { silent: true });
  }, 180);
};

/* ---------- 词条加载 ---------- */

const ensureEntry = async (word, language, force = false) => {
  if (!word) {
    state.entry = null;
    state.entryWord = null;
    state.entryLoading = false;
    return;
  }
  if (!force && state.entryWord === word && (state.entry || state.entryLoading)) {
    return;
  }
  state.entryWord = word;
  state.entryLoading = true;
  state.entry = null;
  render();
  try {
    const entry =
      state.bookEntries?.get(word) ?? (await getEntry(word, language));
    if (state.entryWord === word) {
      state.entry = entry;
      state.entryLoading = false;
      render();
    }
  } catch {
    if (state.entryWord === word) {
      state.entry = null;
      state.entryLoading = false;
      render();
    }
  }
};

/* ---------- 提示 / 对话框 / 菜单 ---------- */

const showToast = (message, tone = 'default') => {
  const id = ++toastId;
  state.toast = { id, message, tone };
  renderToast();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    if (state.toast?.id === id) {
      state.toast = null;
      renderToast();
    }
  }, 2600);
};

const confirmDialog = (options) => {
  if (confirmResolver) {
    const previous = confirmResolver;
    confirmResolver = null;
    previous(false);
  }
  state.confirm = { ...options };
  return new Promise((resolve) => {
    confirmResolver = resolve;
    renderOverlays();
  });
};

const closeConfirm = (value) => {
  const resolver = confirmResolver;
  confirmResolver = null;
  state.confirm = null;
  renderOverlays();
  if (resolver) resolver(value);
};

const openMenu = () => {
  state.menuOpen = true;
  renderOverlays();
};

const closeMenu = () => {
  state.menuOpen = false;
  renderOverlays();
};

/* ---------- 视图辅助 ---------- */

const pageHeader = (title, subtitle = '', back = true, backAction = 'back') => `
  <header class="page-header">
    ${
      back
        ? `<button type="button" class="icon-button page-header__back" data-action="${backAction}" aria-label="${esc(
            t('common.back'),
          )}"><span class="back-glyph">‹</span></button>`
        : ''
    }
    <div class="page-header__text">
      <h1 class="page-header__title">${esc(title)}</h1>
      ${subtitle ? `<p class="page-header__subtitle">${esc(subtitle)}</p>` : ''}
    </div>
    <button type="button" class="icon-button page-header__menu" data-action="menu" aria-label="${esc(
      t('common.menu'),
    )}"><span class="burger-glyph" aria-hidden="true">☰</span></button>
  </header>
`;

const renderLoading = () => `
  <div class="page">
    <div class="inline-loading inline-loading--page" role="status">
      <span class="loading-spinner loading-spinner--small"></span>
      ${esc(state.loadMessage || t('loading.records'))}
    </div>
  </div>
`;

const renderError = () => `
  <div class="page">
    <div class="view-error">
      <p>${esc(state.error)}</p>
      <button type="button" class="button button--primary" data-action="retry">${esc(
        t('common.retry'),
      )}</button>
    </div>
  </div>
`;

const ttsButton = (text, language, label) => `
  <button type="button" class="tts-button" data-action="speak" data-text="${esc(
    text,
  )}" data-lang="${esc(language)}" aria-label="${esc(label)}" title="${esc(
    label,
  )}" ${
    speechSupported() ||
    (settings.pronunciationEngine === 'youdao' && canUseYoudao(language) && audioSupported())
      ? ''
      : 'disabled'
  }>🔊</button>
`;

const detailSection = (label, content) => `
  <section class="detail-section">
    <div class="detail-section__label"><span class="detail-section__bar"></span><span>${esc(
      label,
    )}</span></div>
    <div class="detail-section__content">${content}</div>
  </section>
`;

const pairList = (
  pairs,
  language,
  readable = false,
  label = t('word.readSynonyms'),
) => `
  <div class="pair-list">
    ${(pairs || [])
      .map(
        ([text, meaning]) => `
      <div class="pair ${readable ? 'pair--readable' : ''}">
        <div class="pair__body">
          <p class="pair__english" dir="auto">${esc(text)}</p>
          ${meaning ? `<p class="pair__chinese">${esc(meaning)}</p>` : ''}
        </div>
        ${readable ? ttsButton(text, language, label) : ''}
      </div>`,
      )
      .join('')}
  </div>
`;

const languageWordClass = (language) => {
  if (language === 'ja') return 'review-word--ja';
  if (language === 'ar') return 'review-word--ar';
  if (language === 'ru') return 'review-word--ru';
  return '';
};

const textDirection = (language) => (language === 'ar' ? 'rtl' : 'ltr');

const cjkCharCount = (value) =>
  (String(value).match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff66-\uff9f]/gu) || [])
    .length;

const meaningSpeech = (text, language) => {
  const raw = String(text || '').trim();
  if (!raw) return null;
  if (language !== 'en') return { text: raw, language: 'zh' };
  const lines = raw
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const english = lines.filter((line) => {
    const compact = line.replace(/\s+/g, '');
    return compact && /[A-Za-z]{2}/.test(line) && cjkCharCount(line) / compact.length < 0.05;
  });
  return english.length
    ? { text: english.join(' '), language: 'en' }
    : { text: raw, language: 'zh' };
};

const renderDetails = (entry, loading, language) => {
  if (loading) {
    return `
      <div class="detail-skeleton" aria-hidden="true">
        <span class="skeleton skeleton--short"></span>
        <span class="skeleton"></span>
        <span class="skeleton skeleton--medium"></span>
      </div>`;
  }
  if (!entry) return `<p class="detail-empty">${esc(t('word.empty'))}</p>`;

  const sections = [];
  if (entry.sm) {
    sections.push(
      detailSection(
        language === 'ja' || language === 'ar' ? t('word.reading') : t('word.phonetic'),
        `<p class="detail-soundmark">${esc(entry.sm)}</p>`,
      ),
    );
  }
  if (entry.pyt || entry.py) {
    sections.push(
      detailSection(
        t('word.pinyin'),
        `<p class="detail-soundmark">${esc(entry.pyt || entry.py)}</p>`,
      ),
    );
  }
  if (entry.ex) {
    sections.push(
      detailSection(
        t('word.exampleChar'),
        `<p class="detail-soundmark">${esc(entry.ex)}</p>`,
      ),
    );
  }
  if (entry.c) {
    const speech = meaningSpeech(entry.c, language);
    sections.push(
      detailSection(
        t('word.meaning'),
        `<div class="detail-meaning">
          <p class="detail-chinese">${esc(entry.c)}</p>
          ${
            speech
              ? ttsButton(speech.text, speech.language, t('word.readMeaning'))
              : ''
          }
        </div>`,
      ),
    );
  }
  if (Array.isArray(entry.ans) && entry.ans.length) {
    sections.push(
      detailSection(
        t('word.inputCode'),
        `<p class="detail-input-code">${esc(entry.ans.join(' / '))}</p>`,
      ),
    );
  }
  if (entry.note) {
    sections.push(
      detailSection(
        t('word.keyMapping'),
        `<p class="detail-key-mapping">${esc(entry.note)}</p>`,
      ),
    );
  }
  if (settings.showSynonym && entry.syns?.length) {
    sections.push(
      detailSection(
        t('word.synonym'),
        pairList(entry.syns, language, true, t('word.readSynonyms')),
      ),
    );
  }
  if (settings.showWordGroup && entry.wg?.length) {
    sections.push(
      detailSection(
        language === 'ja' || language === 'ar' ? t('word.related') : t('word.phrase'),
        pairList(
          entry.wg,
          language,
          true,
          language === 'ja' || language === 'ar'
            ? t('word.readRelated')
            : t('word.readPhrase'),
        ),
      ),
    );
  }
  const sentence = entry.sents?.[0];
  const sentenceTitle = entry.st;
  if (settings.showSentence && sentence) {
    sections.push(
      detailSection(
        t('word.example'),
        `<div class="pair example-sentence">
          <div class="pair__body">
            ${
              sentenceTitle?.[0]
                ? `<p class="example-title" dir="auto">${esc(sentenceTitle[0])}</p>`
                : ''
            }
            ${
              sentenceTitle?.[1]
                ? `<p class="example-title example-title--zh">${esc(sentenceTitle[1])}</p>`
                : ''
            }
            <p class="pair__english" dir="auto">${esc(sentence[0])}</p>
            ${sentence[1] ? `<p class="pair__chinese">${esc(sentence[1])}</p>` : ''}
          </div>
          ${ttsButton(sentence[0], language, t('word.readExample'))}
        </div>`,
      ),
    );
  }

  const detailsClass =
    language === 'ja'
      ? 'word-details--ja'
      : language === 'ar'
        ? 'word-details--ar'
        : language === 'ru'
          ? 'word-details--ru'
          : '';
  return `<div class="word-details ${detailsClass}">${sections.join('')}</div>`;
};

/* ---------- 视图：复习 ---------- */

const reviewStatus = (record) => {
  if (!record) return '';
  if (record.isInTheWordBook && record.rememberLevel === ACHIEVEMENT_LEVEL) {
    return t('review.status.mature');
  }
  return record.isInTheWordBook ? t('review.status.learning') : t('review.status.new');
};

const reviewLevel = (record) => {
  if (!record) return '';
  return record.isInTheWordBook
    ? `${record.rememberLevel + 1} / ${ACHIEVEMENT_LEVEL + 1}`
    : `${record.rememberTimes + 1} / ${NEW_WORD_REMEMBER_TIMES}`;
};

const renderExamEmpty = (passed) => `
  <div class="review-scroll">
    <div class="empty-state">
      <img src="${asset('assets/achievement.webp')}" alt="" class="empty-state__image empty-state__image--small" />
      <h2 class="empty-state__title">${
        passed ? t('exam.resultPassedBadge') : t('exam.finishedTitle')
      }</h2>
      <p class="empty-state__text">${
        passed ? t('exam.resultPassedText') : t('exam.finishedText')
      }</p>
      ${
        passed
          ? ''
          : `<button type="button" class="button button--primary exam-empty__button" data-action="open-exam">${esc(
              t('exam.startExam'),
            )}</button>`
      }
    </div>
  </div>
`;

const renderEmpty = () => `
  <div class="review-scroll">
    <div class="empty-state">
      <img src="${asset('assets/congratulation.webp')}" alt="" class="empty-state__image" />
      <h2 class="empty-state__title">${esc(t('empty.title'))}</h2>
      <p class="empty-state__text">${esc(t('empty.text'))}</p>
    </div>
  </div>
`;

const renderFailedBookEmpty = () => `
  <div class="review-scroll">
    <div class="empty-state">
      <img src="${asset('assets/book-library.webp')}" alt="" class="empty-state__image empty-state__image--small" />
      <h2 class="empty-state__title">${esc(t('failedBook.emptyTitle'))}</h2>
      <p class="empty-state__text">${esc(t('failedBook.emptyText'))}</p>
    </div>
  </div>
`;

const currentBookProgress = () => {
  let learning = 0;
  let learned = 0;
  for (const word of state.wordOrder) {
    const record = state.words[word];
    if (!record) continue;
    if (record.rememberLevel === ACHIEVEMENT_LEVEL) {
      learned += 1;
    } else if (record.isInTheWordBook) {
      learning += 1;
    }
  }
  const total = state.wordOrder.length || state.currentBook?.count || 0;
  return { learning, learned, total, done: learning + learned };
};

const renderReview = () => {
  const book = state.currentBook;
  if (!book) return renderSelectBook();
  const record = state.currentWord ? state.words[state.currentWord] : null;
  const language = record ? currentLanguage(record.english) : book.language ?? 'en';
  const finished = isBookFinished();
  const passed = examPassed(book.id);
  const banner = finished && !passed && state.queue.length > 0;
  const progress = currentBookProgress();
  const progressPercent =
    progress.total > 0 ? Math.min(100, (progress.done / progress.total) * 100) : 0;
  const inputMode = isInputBook(book.id) && state.reviewMode === 'ask';

  let body = '';
  if (record) {
    body = `
      <div class="review-scroll">
        <div class="review-scroll__inner">
          <div class="word-row">
            <h1 class="review-word ${languageWordClass(language)}" dir="${textDirection(
              language,
            )}">${esc(record.english)}</h1>
            ${
              inputMode
                ? ''
                : `<button type="button" class="speaker-button" data-action="play-word" aria-label="${esc(
                    t('review.play'),
                  )}" ${canPronounce(language) ? '' : 'disabled'}>
                    <span class="speaker-button__glyph" aria-hidden="true">${
                      canPronounce(language) ? '🔊' : '🔇'
                    }</span>
                  </button>`
            }
          </div>
          ${
            state.reviewMode === 'ask'
              ? inputMode
                ? renderInputPractice(book.id, record.english, { busy: state.busy })
                : `<div class="review-prompt">
                    <p class="review-prompt__title">${esc(t('review.promptTitle'))}</p>
                    <p class="review-prompt__hint">${esc(t('review.promptHint'))}</p>
                  </div>`
              : renderDetails(state.entry, state.entryLoading, language)
          }
        </div>
      </div>
      <div class="review-actions${inputMode ? ' review-actions--empty' : ''}">
        ${
          state.reviewMode === 'ask'
            ? inputMode
              ? ''
              : `<button type="button" class="review-choice" data-action="dont-know" ${
                  state.busy ? 'disabled' : ''
                }>
                <img src="${asset('assets/nav-no.webp')}" alt="" />
                <span>${esc(t('review.dontKnow'))}</span>
              </button>
              <button type="button" class="review-choice review-choice--accent" data-action="know" ${
                state.busy ? 'disabled' : ''
              }>
                <img src="${asset('assets/nav-yes.webp')}" alt="" />
                <span>${esc(t('review.know'))}</span>
              </button>`
            : state.reviewMode === 'next'
              ? `${
                  state.inputResult === 'correct'
                    ? `<button type="button" class="review-known-row" data-action="mark-known" ${
                        state.busy ? 'disabled' : ''
                      }>
                      <span class="review-known-row__body">
                        <span class="review-known-row__title">${esc(t('review.addKnown'))}</span>
                        <span class="review-known-row__hint">${esc(t('review.markKnownHint'))}</span>
                      </span>
                    </button>`
                    : ''
                }<button type="button" class="review-choice review-choice--wide" data-action="${
                  state.inputResult ? 'input-next' : 'next'
                }" ${
                  state.busy ? 'disabled' : ''
                }>
                  <img src="${asset('assets/nav-next.webp')}" alt="" />
                  <span>${esc(t('review.next'))}</span>
                </button>`
              : `<button type="button" class="review-known-row" data-action="mark-known" ${
                  state.busy ? 'disabled' : ''
                }>
                  <span class="review-known-row__body">
                    <span class="review-known-row__title">${esc(t('review.addKnown'))}</span>
                    <span class="review-known-row__hint">${esc(t('review.markKnownHint'))}</span>
                  </span>
                </button>
                <button type="button" class="review-choice" data-action="wrong" ${
                  state.busy ? 'disabled' : ''
                }>
                  <img src="${asset('assets/nav-incorrect.webp')}" alt="" />
                  <span>${esc(t('review.wrong'))}</span>
                </button>
                <button type="button" class="review-choice review-choice--accent" data-action="right" ${
                  state.busy ? 'disabled' : ''
                }>
                  <img src="${asset('assets/nav-right.webp')}" alt="" />
                  <span>${esc(t('review.right'))}</span>
                </button>`
        }
      </div>
    `;
  } else if (finished) {
    body = renderExamEmpty(passed);
  } else {
    body = book.failedBook ? renderFailedBookEmpty() : renderEmpty();
  }

  return `
    <div class="review-page">
      <header class="review-header">
        <div class="review-header__main">
          <p class="review-header__book">${esc(bookName(book))}</p>
          <div class="review-header__tools">
            <span class="review-header__queue">${esc(
              t('review.queue', { count: state.queue.length }),
            )}</span>
            <button type="button" class="icon-button review-header__menu" data-action="menu" aria-label="${esc(
              t('common.menu'),
            )}"><span class="burger-glyph" aria-hidden="true">☰</span></button>
          </div>
        </div>
        <div class="review-progress">
          <div class="review-progress__stats">
            ${
              record
                ? `<span class="pill ${
                    record.isInTheWordBook && record.rememberLevel === ACHIEVEMENT_LEVEL
                      ? 'pill--success'
                      : ''
                  }">${esc(reviewStatus(record))}</span>
                  <span class="review-header__level">${esc(reviewLevel(record))}</span>`
                : ''
            }
            <span class="review-progress__stat">
              <span class="review-progress__dot review-progress__dot--learning"></span>
              ${esc(t('review.progressLearning', { count: formatCount(progress.learning) }))}
            </span>
            <span class="review-progress__stat">
              <span class="review-progress__dot review-progress__dot--learned"></span>
              ${esc(t('review.progressLearned', { count: formatCount(progress.learned) }))}
            </span>
            <span class="review-progress__total">${esc(
              t('review.progressTotal', { count: formatCount(progress.total) }),
            )}</span>
          </div>
          <div class="review-progress__track" role="progressbar" aria-valuemin="0" aria-valuemax="${progress.total}" aria-valuenow="${progress.done}">
            <span class="review-progress__fill" style="width:${progressPercent.toFixed(2)}%"></span>
          </div>
        </div>
      </header>
      ${
        banner
          ? `<div class="exam-banner">
              <div class="exam-banner__body">
                <p class="exam-banner__title">${esc(t('exam.finishedTitle'))}</p>
                <p class="exam-banner__text">${esc(t('exam.finishedText'))}</p>
              </div>
              <button type="button" class="button button--primary" data-action="open-exam">${esc(
                t('exam.start'),
              )}</button>
            </div>`
          : ''
      }
      ${body}
    </div>
  `;
};

/* ---------- 视图：选书 ---------- */

const renderBookSkeleton = () => `
  <div class="book-list">
    ${Array.from(
      { length: 6 },
      () => `
      <div class="book-card book-card--skeleton">
        <span class="skeleton skeleton--avatar"></span>
        <div class="book-card__body">
          <span class="skeleton skeleton--medium"></span>
          <span class="skeleton skeleton--short"></span>
        </div>
      </div>`,
    ).join('')}
  </div>
`;

const renderSelectBook = () => {
  const details = state.details;
  const showSkeleton = !details || (state.detailsLoading && !details.length);
  return `
    ${pageHeader(t('book.title'), t('book.subtitle'), Boolean(state.currentBook))}
    <div class="page">
      ${
        showSkeleton
          ? renderBookSkeleton()
          : `<div class="book-list">
              ${details
                .map(
                  (book) => `
                <button type="button" class="book-card ${
                  book.isCurrent ? 'is-current' : ''
                }" data-action="select-book" data-id="${book.id}" ${
                  book.isCurrent ? 'disabled' : ''
                }>
                  <img class="book-card__icon" src="${asset(
                    book.isCurrent ? 'assets/voice-check.webp' : 'assets/book-library.webp',
                  )}" alt="" />
                  <span class="book-card__body">
                    <span class="book-card__title-row">
                      <span class="book-card__title">${esc(bookName(book))}</span>
                      ${
                        book.isCurrent
                          ? `<span class="badge">${esc(t('book.current'))}</span>`
                          : ''
                      }
                    </span>
                    <span class="book-card__meta">${esc(
                      t('book.meta', {
                        count: formatCount(book.count),
                        learning: formatCount(book.learningCount),
                        learned: formatCount(book.learnedCount),
                      }),
                    )}</span>
                  </span>
                </button>`,
                )
                .join('')}
            </div>`
      }
      ${
        state.detailsLoading
          ? `<div class="inline-loading" role="status"><span class="loading-spinner loading-spinner--small"></span>${esc(
              t('common.loading'),
            )}</div>`
          : ''
      }
    </div>
  `;
};

/* ---------- 视图：单词预览 ---------- */

const renderWordPreview = () => {
  const book = state.currentBook;
  const word = state.previewWord;
  const record = word ? state.words[word] : null;
  if (!book || !record) return renderAchievement();
  const language = currentLanguage(record.english);
  const knownBackup =
    record.rememberLevel === ACHIEVEMENT_LEVEL
      ? readKnownBackups()[recordKey(record)]
      : null;
  const list = state.previewList;
  const index =
    state.previewIndex >= 0 ? state.previewIndex : list.indexOf(record.english);
  const hasNav = list.length > 1 && index >= 0;
  return `
    <div class="review-page">
      <header class="review-header">
        <div class="review-header__main">
          <div class="review-header__tools">
            <button type="button" class="icon-button page-header__back" data-action="back" aria-label="${esc(
              t('common.back'),
            )}"><span class="back-glyph">‹</span></button>
            <p class="review-header__book">${esc(bookName(book))}</p>
          </div>
          <div class="review-header__tools">
            <span class="review-header__queue">${esc(t('preview.title'))}</span>
            <button type="button" class="icon-button review-header__menu" data-action="menu" aria-label="${esc(
              t('common.menu'),
            )}"><span class="burger-glyph" aria-hidden="true">☰</span></button>
          </div>
        </div>
      </header>
      <div class="review-scroll">
        <div class="review-scroll__inner">
          <div class="word-row">
            <h1 class="review-word ${languageWordClass(language)}" dir="${textDirection(
              language,
            )}">${esc(record.english)}</h1>
            <button type="button" class="speaker-button" data-action="play-word" aria-label="${esc(
              t('review.play'),
            )}" ${canPronounce(language) ? '' : 'disabled'}>
              <span class="speaker-button__glyph" aria-hidden="true">${
                canPronounce(language) ? '🔊' : '🔇'
              }</span>
            </button>
          </div>
          ${renderDetails(state.entry, state.entryLoading, language)}
        </div>
      </div>
      <div class="review-actions preview-actions">
        ${
          knownBackup
            ? `<button type="button" class="button button--ghost button--block" data-action="restore-known" data-word="${esc(
                record.english,
              )}" ${state.busy ? 'disabled' : ''}>${esc(
                t('preview.restoreKnown'),
              )}</button>`
            : ''
        }
        ${
          hasNav
            ? `<div class="preview-nav">
                <button type="button" class="button button--ghost" data-action="preview-prev" ${
                  index <= 0 ? 'disabled' : ''
                }>‹ ${esc(t('preview.prev'))}</button>
                <label class="pager__jump preview-nav__jump">
                  <input
                    class="pager__input preview-nav__input"
                    type="number"
                    inputmode="numeric"
                    min="1"
                    max="${list.length}"
                    value="${index + 1}"
                    data-role="preview-index-input"
                    aria-label="${esc(t('preview.jump'))}"
                  />
                  <span class="pager__total">/ ${formatCount(list.length)}</span>
                </label>
                <button type="button" class="button button--ghost" data-action="preview-next" ${
                  index >= list.length - 1 ? 'disabled' : ''
                }>${esc(t('preview.next'))} ›</button>
              </div>`
            : ''
        }
      </div>
    </div>
  `;
};

const previewGoto = (index) => {
  const word = state.previewList[index];
  if (!word || !state.words[word]) return false;
  state.previewIndex = index;
  state.previewWord = word;
  state.achievementPage = Math.floor(index / 100) + 1;
  render();
  $('#view')?.scrollTo({ top: 0, behavior: 'auto' });
  void ensureEntry(word, currentLanguage(word));
  if (settings.autoPlayVoice) {
    speakWord(word, currentLanguage(word));
  }
  return true;
};

/* ---------- 视图：成绩 ---------- */

const renderScore = () => {
  const book = state.currentBook;
  if (!book) return renderSelectBook();
  const today = dateKey();
  const record = state.examRecords[String(book.id)];
  const estimate = record
    ? Math.round((record.passedCount / record.total) * book.count)
    : 0;

  return `
    ${pageHeader(t('score.title'), bookName(book))}
    <div class="page">
      <section class="score-hero">
        <p class="score-hero__label">${esc(t('score.heroLabel'))}</p>
        <p class="score-hero__value">${state.currentScore.toFixed(1)}</p>
        <p class="score-hero__meta">${esc(
          t('score.bookMeta', { name: bookName(book), count: formatCount(book.count) }),
        )}</p>
      </section>
      <div class="score-grid">
        <div class="score-card">
          <span class="score-card__label">${esc(t('score.today'))}</span>
          <span class="score-card__value">${state.todayScore.toFixed(1)}</span>
        </div>
        <div class="score-card">
          <span class="score-card__label">${esc(t('score.current'))}</span>
          <span class="score-card__value">${state.currentScore.toFixed(1)}</span>
        </div>
        <div class="score-card">
          <span class="score-card__label">${esc(t('score.completion'))}</span>
          <span class="score-card__value">${state.completedRatio.toFixed(1)}%</span>
        </div>
      </div>

      <section class="exam-entry card">
        <div class="exam-entry__body">
          <div class="exam-entry__heading">
            <span aria-hidden="true">✓</span>
            <h2 class="card__title">${esc(t('exam.entryTitle'))}</h2>
          </div>
          <p class="card__text">${esc(
            t('exam.entryText', { count: formatCount(examWordCount(book.count)) }),
          )}</p>
          ${
            record
              ? `<div class="exam-entry__result">
                  <span class="pill ${record.passed ? 'pill--success' : ''}">${esc(
                    record.passed ? t('exam.resultPassedBadge') : t('exam.resultFailedBadge'),
                  )}</span>
                  <span>${esc(
                    t('exam.lastResult', {
                      passed: record.passedCount,
                      total: record.total,
                    }),
                  )}</span>
                  <span>${esc(
                    t('exam.estimate', { count: formatCount(estimate) }),
                  )}</span>
                </div>`
              : ''
          }
        </div>
        <button type="button" class="button button--primary exam-entry__button" data-action="go" data-view="exam">${esc(
          t('exam.start'),
        )}</button>
      </section>

      <section class="score-history">
        <h2 class="section-title">${esc(t('score.history'))}</h2>
        <div class="score-history__head"><span>${esc(t('score.date'))}</span><span>${esc(
          t('score.score'),
        )}</span></div>
        ${
          state.scores.length === 0
            ? `<p class="muted-text">${esc(t('score.empty'))}</p>`
            : `<div class="score-history__list">
                ${state.scores
                  .map(
                    (item) => `
                  <div class="score-history__row ${
                    item.date === today ? 'is-today' : ''
                  }"><span>${esc(item.date)}</span><span>${item.score.toFixed(3)}</span></div>`,
                  )
                  .join('')}
              </div>`
        }
      </section>
    </div>
  `;
};

/* ---------- 视图：学习成果 ---------- */

const achievementWords = () => {
  const now = Date.now();
  const all = Object.values(state.words);
  const allWords = state.wordOrder
    .map((word) => state.words[word])
    .filter(Boolean);
  const reviewWords = all
    .filter(
      (word) =>
        word.isInTheWordBook &&
        word.rememberLevel <= ACHIEVEMENT_LEVEL &&
        now - word.startRememberingAt > FORGET_TIME_POINTS[word.rememberLevel + 1],
    )
    .sort((left, right) => left.rememberLevel - right.rememberLevel);
  const learnedWords = all.filter(
    (word) => word.rememberLevel === ACHIEVEMENT_LEVEL,
  );
  const learningWords = all
    .filter(
      (word) => word.isInTheWordBook && word.rememberLevel !== ACHIEVEMENT_LEVEL,
    )
    .sort((left, right) => right.rememberLevel - left.rememberLevel);
  const tabs = [
    { label: t('achievement.tab.review'), words: reviewWords },
    { label: t('achievement.tab.learned'), words: learnedWords },
    { label: t('achievement.tab.learning'), words: learningWords },
    { label: t('achievement.tab.all'), words: allWords },
  ];
  const active = tabs[state.achievementTab] ?? tabs[0];
  const query = state.achievementQuery.trim().toLowerCase();
  const searching = query.length > 0;
  const listWords = searching
    ? allWords.filter((word) => word.english.toLowerCase().includes(query))
    : active.words;
  return { tabs, active, allWords, listWords, searching };
};

const renderAchievement = () => {
  const book = state.currentBook;
  if (!book) return renderSelectBook();
  const { tabs, listWords, searching } = achievementWords();
  const pageSize = 100;
  const totalPages = Math.max(1, Math.ceil(listWords.length / pageSize));
  const page = Math.min(Math.max(1, state.achievementPage || 1), totalPages);
  const pageStart = (page - 1) * pageSize;
  const shown = listWords.slice(pageStart, pageStart + pageSize);
  const knownBackups = readKnownBackups();

  return `
    ${pageHeader(t('achievement.title'), bookName(book))}
    <div class="page">
      <div class="progress-search">
        <span class="progress-search__icon" aria-hidden="true">⌕</span>
        <input
          type="search"
          class="progress-search__input"
          data-role="progress-search"
          value="${esc(state.achievementQuery)}"
          placeholder="${esc(t('achievement.search'))}"
          aria-label="${esc(t('achievement.search'))}"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
        />
        ${
          state.achievementQuery
            ? `<button type="button" class="progress-search__clear" data-action="clear-progress-search" aria-label="${esc(
                t('achievement.clearSearch'),
              )}">×</button>`
            : ''
        }
      </div>
      <div class="segmented segmented--progress" role="tablist" aria-label="${esc(t('achievement.tabs'))}" style="margin-bottom:16px">
        ${tabs
          .map(
            (tab, index) => `
          <button type="button" class="segmented__item ${
            state.achievementTab === index ? 'is-active' : ''
          }" role="tab" aria-selected="${state.achievementTab === index}" data-action="achievement-tab" data-tab="${index}">${esc(
            tab.label,
          )}</button>`,
          )
          .join('')}
      </div>
      <div class="word-list">
        ${
          totalPages > 1
            ? `<nav class="pager" data-pages="${totalPages}" aria-label="${esc(
                t('achievement.pagination'),
              )}">
                <button type="button" class="pager__button" data-action="achievement-page" data-page="prev" ${
                  page <= 1 ? 'disabled' : ''
                }>${esc(t('achievement.pagePrev'))}</button>
                <label class="pager__jump">
                  <input
                    class="pager__input"
                    type="number"
                    inputmode="numeric"
                    min="1"
                    max="${totalPages}"
                    value="${page}"
                    data-role="achievement-page-input"
                    aria-label="${esc(t('achievement.pageJump'))}"
                  />
                  <span class="pager__total">/ ${formatCount(totalPages)}</span>
                </label>
                <button type="button" class="pager__button" data-action="achievement-page" data-page="next" ${
                  page >= totalPages ? 'disabled' : ''
                }>${esc(t('achievement.pageNext'))}</button>
              </nav>`
            : ''
        }
        <div class="word-list__head"><span>${esc(
          t('achievement.total', { count: formatCount(listWords.length) }),
        )}</span><span>${esc(t('achievement.level'))}</span></div>
        ${
          shown.length === 0
            ? `<p class="muted-text">${esc(
                searching ? t('achievement.searchEmpty') : t('achievement.empty'),
              )}</p>`
            : `<div class="word-list__rows">
                ${shown
                  .map(
                    (word) => `
                  <div class="word-list__row">
                    <button type="button" class="word-list__main word-list__row--button" data-action="preview-word" data-word="${esc(
                      word.english,
                    )}">
                      <span class="word-list__english">${esc(word.english)}</span>
                      <span class="word-list__level">${word.rememberLevel}</span>
                    </button>
                    ${
                      knownBackups[recordKey(word)] && word.rememberLevel === ACHIEVEMENT_LEVEL
                        ? `<button type="button" class="word-list__restore" data-action="restore-known" data-word="${esc(
                            word.english,
                          )}" aria-label="${esc(
                            t('preview.restoreKnown'),
                          )}" title="${esc(t('preview.restoreKnown'))}">↺</button>`
                        : ''
                    }
                  </div>`,
                  )
                  .join('')}
              </div>`
        }
      </div>
      ${
        shown.length > 12
          ? `<div class="scroll-jump">
              <button type="button" class="scroll-jump__button" data-action="scroll-top" aria-label="${esc(
                t('achievement.scrollTop'),
              )}" title="${esc(t('achievement.scrollTop'))}">↑</button>
              <button type="button" class="scroll-jump__button" data-action="scroll-bottom" aria-label="${esc(
                t('achievement.scrollBottom'),
              )}" title="${esc(t('achievement.scrollBottom'))}">↓</button>
            </div>`
          : ''
      }
    </div>
  `;
};

/* ---------- 视图：测验 ---------- */

const renderExam = () => {
  const book = state.currentBook;
  if (!book) return renderSelectBook();
  const exam = state.exam;
  const introCount = Math.min(
    examWordCount(state.wordOrder.length),
    state.wordOrder.length,
  );

  if (exam.phase === 'running') {
    const word = exam.words[exam.index];
    const language = currentLanguage(word);
    const passedCount = exam.words.reduce(
      (count, item) => count + (exam.results[item] ? 1 : 0),
      0,
    );
    const remainingMs = Math.max(
      0,
      (exam.startedAt || Date.now()) + (exam.timeLimitMs || 0) - Date.now(),
    );
    const inputExam = isInputBook(book.id);
    const inputAsking = inputExam && !exam.revealed;
    return `
      <div class="review-page exam-running">
        ${pageHeader(t('exam.title'), bookName(book), true, 'exam-back')}
        <div class="review-scroll">
          <div class="review-scroll__inner">
            <div class="exam-progress">
              <span>${esc(
                t('exam.progress', { current: exam.index + 1, total: exam.words.length }),
              )}</span>
              <span><span class="exam-timer" data-role="exam-timer" title="${esc(
                t('exam.timeLeftTitle'),
              )}" aria-label="${esc(t('exam.timeLeftTitle'))}">${esc(
                formatExamTime(Math.ceil(remainingMs / 1000) * 1000),
              )}</span> · ${esc(t('exam.knownCount', { count: passedCount }))}</span>
            </div>
            <div class="exam-progress__track"><span class="exam-progress__fill" style="width:${
              (exam.index / exam.words.length) * 100
            }%"></span></div>
            <div class="exam-word-card">
              <div class="word-row">
                <h1 class="review-word exam-word ${languageWordClass(language)}" dir="${textDirection(
                  language,
                )}">${esc(word)}</h1>
                ${
                  !exam.revealed
                    ? ''
                    : `<button type="button" class="speaker-button" data-action="play-word" aria-label="${esc(
                        t('review.play'),
                      )}" ${canPronounce(language) ? '' : 'disabled'}>
                        <span class="speaker-button__glyph" aria-hidden="true">${
                          canPronounce(language) ? '🔊' : '🔇'
                        }</span>
                      </button>`
                }
              </div>
              ${
                inputAsking
                  ? renderInputPractice(book.id, word, { exam: true, busy: exam.busy })
                  : exam.revealed
                    ? renderDetails(state.entry, state.entryLoading, language)
                    : `<div class="review-prompt">
                        <p class="review-prompt__title">${esc(t('exam.promptTitle'))}</p>
                        <p class="review-prompt__hint">${esc(t('exam.promptHint'))}</p>
                      </div>`
              }
            </div>
          </div>
        </div>
        <div class="review-actions exam-actions${inputAsking ? ' review-actions--empty' : ''}">
          ${
            inputAsking
              ? ''
              : !exam.revealed
                ? `<button type="button" class="review-choice" data-action="exam-dont-know" ${
                    exam.busy ? 'disabled' : ''
                  }><img src="${asset('assets/nav-no.webp')}" alt="" /><span>${esc(
                    t('exam.dontKnow'),
                  )}</span></button>
                  <button type="button" class="review-choice review-choice--accent" data-action="exam-know" ${
                    exam.busy ? 'disabled' : ''
                  }><img src="${asset('assets/nav-yes.webp')}" alt="" /><span>${esc(
                    t('exam.know'),
                  )}</span></button>`
                : typeof exam.inputResult === 'boolean'
                  ? `<button type="button" class="review-choice review-choice--wide" data-action="exam-input-next" ${
                      exam.busy ? 'disabled' : ''
                    }>
                      <img src="${asset('assets/nav-next.webp')}" alt="" />
                      <span>${esc(t('review.next'))}</span>
                    </button>`
                  : exam.dontKnow
                  ? `<button type="button" class="review-choice review-choice--wide" data-action="exam-next" ${
                      exam.busy ? 'disabled' : ''
                    }>
                      <img src="${asset('assets/nav-next.webp')}" alt="" />
                      <span>${esc(t('review.next'))}</span>
                    </button>`
                  : `<button type="button" class="review-choice" data-action="exam-wrong" ${
                      exam.busy ? 'disabled' : ''
                    }><img src="${asset('assets/nav-incorrect.webp')}" alt="" /><span>${esc(
                      t('exam.wrong'),
                    )}</span></button>
                    <button type="button" class="review-choice review-choice--accent" data-action="exam-right" ${
                      exam.busy ? 'disabled' : ''
                    }><img src="${asset('assets/nav-right.webp')}" alt="" /><span>${esc(
                      t('exam.right'),
                    )}</span></button>`
          }
        </div>
      </div>
    `;
  }

  if (exam.phase === 'finished') {
    const total = exam.words.length;
    const failedWords = exam.words.filter((word) => exam.results[word] === false);
    const unansweredWords = exam.words.filter(
      (word) => exam.results[word] === undefined,
    );
    const passedCount = exam.words.filter(
      (word) => exam.results[word] === true,
    ).length;
    const passed =
      !exam.timedOut &&
      total > 0 &&
      failedWords.length === 0 &&
      unansweredWords.length === 0;
    const learnedCount = state.wordOrder.reduce(
      (count, word) =>
        count + (state.words[word]?.rememberLevel === ACHIEVEMENT_LEVEL ? 1 : 0),
      0,
    );
    const bookLearned = state.wordOrder.length > 0 && learnedCount === state.wordOrder.length;
    const bookComplete = passed && bookLearned;
    const remaining = state.wordOrder.length - learnedCount;
    const estimate = total > 0 ? Math.round((passedCount / total) * book.count) : 0;

    return `
      ${pageHeader(t('exam.title'), bookName(book), true, 'exam-back')}
      <div class="page exam-page">
        <div class="exam-result">
          <span class="pill ${passed ? 'pill--success' : ''}">${esc(
            passed
              ? bookComplete
                ? t('exam.resultPassedBadge')
                : t('exam.resultSampleBadge')
              : t('exam.resultFailedBadge'),
          )}</span>
          <h2 class="exam-result__title ${passed ? 'is-passed' : 'is-failed'}">${esc(
            passed
              ? bookComplete
                ? t('exam.resultTitlePassed')
                : t('exam.resultTitleSamplePassed')
              : t('exam.resultTitleFailed'),
          )}</h2>
          <div class="exam-result__score">
            <span class="exam-result__value">${passedCount}</span>
            <span class="exam-result__divider">/</span>
            <span class="exam-result__total">${total}</span>
          </div>
          <p class="exam-result__estimate">${esc(
            t('exam.resultEstimate', { count: formatCount(estimate) }),
          )}</p>
          <p class="exam-result__hint">${esc(
            t('exam.resultEstimateHint', { count: formatCount(book.count) }),
          )}</p>
          <p class="exam-result__hint">${esc(
            t('exam.timeUsedOfLimit', {
              used: formatExamTime(exam.durationMs || 0),
              limit: formatExamTime(exam.timeLimitMs || 0),
            }),
          )}</p>
          ${
            unansweredWords.length
              ? `<p class="exam-result__hint">${esc(
                  t('exam.unansweredCount', {
                    count: formatCount(unansweredWords.length),
                  }),
                )}</p>`
              : ''
          }
          <p class="exam-result__text">${esc(
            exam.timedOut
              ? t('exam.resultTimedOutText', {
                  count: formatCount(unansweredWords.length),
                })
              : passed
                ? bookComplete
                  ? t('exam.resultPassedText')
                  : t('exam.resultSamplePassedText', { count: remaining })
                : t('exam.resultFailedText', { count: failedWords.length }),
          )}</p>
          ${
            failedWords.length
              ? `<div class="exam-failed">
                  <p class="exam-failed__title">${esc(t('exam.failedWords'))}</p>
                  <div class="exam-failed__list">${failedWords
                    .map(
                      (word) =>
                        `<span class="exam-failed__word">${esc(word)}</span>`,
                    )
                    .join('')}</div>
                </div>`
              : ''
          }
          <div class="exam-result__actions">
            <button type="button" class="button button--ghost" data-action="exam-back">${esc(
              t('exam.backToReview'),
            )}</button>
            <button type="button" class="button button--primary" data-action="exam-retake">${esc(
              t('exam.retake'),
            )}</button>
          </div>
        </div>
      </div>
    `;
  }

  const record = state.examRecords[String(book.id)];
  return `
    ${pageHeader(t('exam.title'), bookName(book), true, 'exam-back')}
    <div class="page exam-page">
      <div class="exam-intro">
        <div class="exam-intro__icon" aria-hidden="true">✓</div>
        <h2 class="exam-intro__title">${esc(t('exam.introTitle'))}</h2>
        <p class="exam-intro__text">${esc(
          t('exam.introText', {
            count: formatCount(introCount),
            time: formatExamTime(examTimeLimitMs(introCount)),
          }),
        )}</p>
        <p class="note exam-intro__note">${esc(t('exam.introNote'))}</p>
        ${
          record
            ? `<div class="exam-last">
                <span class="pill ${record.passed ? 'pill--success' : ''}">${esc(
                  record.passed
                    ? t('exam.resultPassedBadge')
                    : t('exam.resultFailedBadge'),
                )}</span>
                <span class="exam-last__text">${esc(
                  t('exam.lastResult', {
                    passed: record.passedCount,
                    total: record.total,
                  }),
                )}</span>
                <span class="exam-last__text">${esc(
                  t('exam.estimate', {
                    count: formatCount(
                      Math.round((record.passedCount / record.total) * book.count),
                    ),
                  }),
                )}</span>
              </div>`
            : ''
        }
        <button type="button" class="button button--primary button--block exam-intro__start" data-action="exam-start">${esc(
          t('exam.startExam'),
        )}</button>
      </div>
    </div>
  `;
};

/* ---------- 视图：设置 ---------- */

const toggleRow = (title, desc, key) => `
  <div class="setting-row">
    <div>
      <h3 class="setting-row__title">${esc(title)}</h3>
      <p class="setting-row__desc">${esc(desc)}</p>
    </div>
    <button type="button" class="toggle ${settings[key] ? 'is-on' : ''}" role="switch" aria-checked="${
      settings[key] ? 'true' : 'false'
    }" aria-label="${esc(title)}" data-action="toggle" data-key="${esc(key)}"><span class="toggle__thumb"></span></button>
  </div>
`;

const segmented = (key, value, options) => `
  <div class="segmented">
    ${options
      .map(
        (option) => `
      <button type="button" class="segmented__item ${
        String(option.value) === String(value) ? 'is-active' : ''
      }" data-action="segment" data-key="${esc(key)}" data-value="${esc(option.value)}">${esc(
        option.label,
      )}</button>`,
      )
      .join('')}
  </div>
`;

const linkRow = (title, desc, view) => `
  <button type="button" class="setting-row setting-row--button" data-action="go" data-view="${esc(
    view,
  )}">
    <div>
      <h3 class="setting-row__title">${esc(title)}</h3>
      <p class="setting-row__desc">${esc(desc)}</p>
    </div>
    <span class="muted-icon" style="font-size:22px">›</span>
  </button>
`;

const renderOption = () => `
  ${pageHeader(t('settings.title'))}
  <div class="page">
    <section class="settings-section">
      <h2 class="section-title">${esc(t('settings.learning'))}</h2>
      ${toggleRow(t('settings.autoPlay'), t('settings.autoPlayDesc'), 'autoPlayVoice')}
      ${toggleRow(t('settings.markKnownConfirm'), t('settings.markKnownConfirmDesc'), 'confirmMarkKnown')}
      ${toggleRow(t('settings.vibrateOnFail'), t('settings.vibrateOnFailDesc'), 'vibrateOnFail')}
      ${toggleRow(t('settings.limitRetryRounds'), t('settings.limitRetryRoundsDesc'), 'limitRetryRounds')}
      <div class="setting-row setting-row--stack">
        <div>
          <h3 class="setting-row__title">${esc(t('settings.failedWordsMode'))}</h3>
          <p class="setting-row__desc">${esc(t('settings.failedWordsModeDesc'))}</p>
        </div>
        <div class="segmented segmented--failed-words" role="radiogroup" aria-label="${esc(
          t('settings.failedWordsMode'),
        )}">
          ${[
            ['off', t('settings.failedWordsModeOff')],
            ['exam', t('settings.failedWordsModeExam')],
            ['all', t('settings.failedWordsModeAll')],
          ]
            .map(
              ([mode, label]) => `
            <button type="button" class="segmented__item ${
              settings.failedWordsMode === mode ? 'is-active' : ''
            }" role="radio" aria-checked="${
              settings.failedWordsMode === mode
            }" data-action="failed-words-mode" data-mode="${mode}">${esc(label)}</button>`,
            )
            .join('')}
        </div>
      </div>
      <div class="setting-row setting-row--stack">
        <div>
          <h3 class="setting-row__title">${esc(t('settings.order'))}</h3>
          <p class="setting-row__desc">${esc(t('settings.orderDesc'))}</p>
        </div>
        ${segmented('orderType', settings.orderType, [
          { value: 1, label: t('settings.random') },
          { value: 0, label: t('settings.sequential') },
        ])}
      </div>
    </section>

    <section class="settings-section">
      <h2 class="section-title">${esc(t('settings.display'))}</h2>
      ${toggleRow(t('settings.synonym'), t('settings.synonymDesc'), 'showSynonym')}
      ${toggleRow(t('settings.wordGroup'), t('settings.wordGroupDesc'), 'showWordGroup')}
      ${toggleRow(t('settings.sentence'), t('settings.sentenceDesc'), 'showSentence')}
    </section>

    <section class="settings-section">
      <h2 class="section-title">${esc(t('settings.language'))}</h2>
      <div class="setting-row setting-row--stack">
        <p class="setting-row__desc">${esc(t('settings.languageDesc'))}</p>
        ${segmented('language', settings.language, [
          { value: 'zh', label: '中文' },
          { value: 'en', label: 'English' },
        ])}
      </div>
      <div class="setting-row">
        <div>
          <h3 class="setting-row__title">${esc(t('settings.learnerLanguage'))}</h3>
          <p class="setting-row__desc">${esc(t('settings.learnerLanguageDesc'))}</p>
        </div>
        <span class="setting-row__value">${esc(t('learnerLanguage.zh'))}</span>
      </div>
    </section>

    <section class="settings-section">
      <h2 class="section-title">${esc(t('settings.appearance'))}</h2>
      <div class="setting-row setting-row--stack">
        <div>
          <h3 class="setting-row__title">${esc(t('settings.scaling'))}</h3>
          <p class="setting-row__desc">${esc(t('settings.scalingDesc'))}</p>
        </div>
        <div class="segmented" role="radiogroup" aria-label="${esc(t('settings.scaling'))}">
          ${[100, 110, 125, 150]
            .map(
              (value) => `
            <button type="button" class="segmented__item ${
              settings.uiScale === value && !settings.disableScaling ? 'is-active' : ''
            }" role="radio" aria-checked="${
              settings.uiScale === value && !settings.disableScaling
            }" data-action="segment" data-key="uiScale" data-value="${value}">${value}%</button>`,
            )
            .join('')}
        </div>
      </div>
      ${toggleRow(
        t('settings.disableScaling'),
        t('settings.disableScalingDesc'),
        'disableScaling',
      )}
      <div class="setting-row setting-row--stack">
        <p class="setting-row__desc">${esc(t('settings.themeDesc'))}</p>
        ${segmented('theme', settings.theme, [
          { value: 'system', label: t('settings.theme.system') },
          { value: 'light', label: t('settings.theme.light') },
          { value: 'dark', label: t('settings.theme.dark') },
        ])}
      </div>
    </section>

    <section class="settings-section">
      <h2 class="section-title">${esc(t('settings.pronunciation'))}</h2>
      ${linkRow(t('voice.title'), t('settings.pronunciationDesc'), 'voice')}
    </section>

    <section class="settings-section">
      <h2 class="section-title">${esc(t('settings.data'))}</h2>
      ${linkRow(t('settings.profile'), t('settings.profileDesc'), 'profile')}
      <button type="button" class="button button--danger button--block" data-action="clear-records" ${
        state.busy ? 'disabled' : ''
      }>${esc(t('settings.clear'))}</button>
    </section>

    <p class="version-text">${esc(
      t('app.version', { version: APP_VERSION }),
    )}</p>
  </div>
`;

/* ---------- 视图：发音 ---------- */


const renderAudioPackSection = () => {
  const book = state.currentBook;
  if (!book) return '';
  const language = book.language ?? 'en';
  if (language === 'ar') {
    return `
      <section class="settings-section">
        <h2 class="section-title">${esc(t('voice.packTitle'))}</h2>
        <div class="card">
          <p class="card__title">${esc(bookName(book))}</p>
          <p class="card__text">${esc(t('voice.packArabic'))}</p>
        </div>
      </section>
    `;
  }
  const pack = state.audioPack;
  const words = new Set(state.wordOrder).size;
  const estimate = words * (language === 'ja' ? 24000 : 12000);
  const manifest = pack.pack;
  const running = pack.running;
  const done = running ? pack.done : (manifest?.done ?? 0);
  const failed = running ? pack.failed : (manifest?.failed ?? 0);
  const total = running ? pack.total : (manifest?.total ?? words);
  const processed = done + failed;
  const percent = total > 0 ? Math.min(100, Math.round((processed / total) * 100)) : 0;

  return `
    <section class="settings-section">
      <h2 class="section-title">${esc(t('voice.packTitle'))}</h2>
      <div class="card">
        <p class="card__title">${esc(bookName(book))}</p>
        <p class="card__text">${esc(t('voice.packDesc'))}</p>
        <p class="muted-text">${esc(
          speechSupported() ? t('voice.packWebtts') : t('voice.packNoWebtts'),
        )}</p>
        ${
          pack.loading
            ? `<div class="inline-loading" role="status"><span class="loading-spinner loading-spinner--small"></span>${esc(
                t('common.loading'),
              )}</div>`
            : `<div class="diag-list" style="margin-top:10px">
                <div class="diag-row"><span>${esc(
                  t('voice.packWords'),
                )}</span><span>${formatCount(words)}</span></div>
                <div class="diag-row"><span>${esc(
                  t('voice.packEstimated'),
                )}</span><span>${formatBytes(estimate)}</span></div>
                <div class="diag-row"><span>${esc(
                  t('voice.packStorage'),
                )}</span><span>${formatBytes(pack.usage)} / ${formatBytes(
                  pack.quota,
                )}</span></div>
                ${
                  manifest
                    ? `<div class="diag-row"><span>${esc(
                        t('voice.packProgressLabel'),
                      )}</span><span>${formatCount(done)} / ${formatCount(
                        total,
                      )}${failed ? ` · ${formatCount(failed)}` : ''}</span></div>`
                    : ''
                }
              </div>
              ${
                running
                  ? `<div class="exam-progress__track" style="margin-top:12px"><span class="exam-progress__fill" style="width:${percent}%"></span></div>`
                  : ''
              }
              <p class="muted-text">${esc(t('voice.packDedupe'))}</p>
              <p class="muted-text">${esc(t('voice.packText'))}</p>
              ${
                !pack.supported
                  ? `<p class="warning-text">${esc(t('voice.packUnsupported'))}</p>`
                  : `<div class="voice-test-actions">
                      ${
                        running
                          ? `<button type="button" class="button button--ghost" data-action="pack-cancel">${esc(
                              t('voice.packCancel'),
                            )}</button>`
                          : `<button type="button" class="button button--primary" data-action="pack-download">${esc(
                              manifest && done + failed < total
                                ? t('voice.packContinue')
                                : manifest && failed > 0
                                  ? t('voice.packRetry')
                                  : t('voice.packDownload'),
                            )}</button>`
                      }
                      ${
                        manifest && !running
                          ? `<button type="button" class="button button--ghost" data-action="pack-delete">${esc(
                              t('voice.packDelete'),
                            )}</button>`
                          : ''
                      }
                      ${
                        !running
                          ? `<button type="button" class="button button--ghost" data-action="pack-clear">${esc(
                              t('voice.packClear'),
                            )}</button>`
                          : ''
                      }
                    </div>
                    <p class="muted-text">${esc(t('voice.packProxy'))}</p>`
              }`
        }
      </div>
    </section>
  `;
};

const renderVoice = () => {
  const voices = [...state.voices].sort((left, right) => {
    const leftEnglish = left.lang.toLowerCase().startsWith('en') ? 0 : 1;
    const rightEnglish = right.lang.toLowerCase().startsWith('en') ? 0 : 1;
    if (leftEnglish !== rightEnglish) return leftEnglish - rightEnglish;
    return left.lang.localeCompare(right.lang) || left.name.localeCompare(right.name);
  });
  const selectedVoice = voices.find(
    (voice) => voice.voiceURI === settings.webttsVoiceUri,
  );
  const isYoudao = settings.pronunciationEngine === 'youdao';
  const currentLang = state.currentBook?.language ?? 'en';
  const webTtsActive = !isYoudao || !canUseYoudao(currentLang);
  const activeEngine = webTtsActive ? 'webtts' : 'youdao';

  return `
    ${pageHeader(t('voice.title'), t('voice.subtitle'))}
    <div class="page">
      <section class="settings-section">
        <h2 class="section-title">${esc(t('voice.source'))}</h2>
        <div class="voice-presets">
          <button type="button" class="chip ${!isYoudao ? 'is-active' : ''}" data-action="set-engine" data-value="webtts">${esc(
            t('voice.webtts'),
          )}</button>
          <button type="button" class="chip ${isYoudao ? 'is-active' : ''}" data-action="set-engine" data-value="youdao">${esc(
            t('voice.youdao'),
          )}</button>
        </div>
        <p class="muted-text">${esc(t('voice.sourceHint'))}</p>
        <div class="card" style="margin-top:10px">
          <p class="card__title">${esc(
            isYoudao ? t('voice.youdao') : t('voice.webtts'),
          )}</p>
          <p class="card__text">${esc(
            isYoudao ? t('voice.networkText') : t('voice.webttsText'),
          )}</p>
          <div class="voice-test-actions">
            <button type="button" class="button button--primary" data-action="test-voice">${esc(
              t('voice.test'),
            )}</button>
            <button type="button" class="button button--ghost" data-action="test-voice-ja">${esc(
              t('voice.testJa'),
            )}</button>
            <button type="button" class="button button--ghost" data-action="test-voice-ru">${esc(
              t('voice.testRu'),
            )}</button>
            <button type="button" class="button button--ghost" data-action="test-voice-ar">${esc(
              t('voice.testAr'),
            )}</button>
            <button type="button" class="button button--ghost" data-action="stop-voice">${esc(
              t('voice.stop'),
            )}</button>
          </div>
        </div>
      </section>

      <section class="settings-section">
        <h2 class="section-title">${esc(t('voice.type'))}</h2>
        <div class="voice-presets">
          <button type="button" class="chip ${
            settings.pronunciationType === 'us' ? 'is-active' : ''
          }" data-action="set-accent" data-value="us">${esc(t('voice.us'))}</button>
          <button type="button" class="chip ${
            settings.pronunciationType === 'uk' ? 'is-active' : ''
          }" data-action="set-accent" data-value="uk">${esc(t('voice.uk'))}</button>
        </div>
        <p class="muted-text">${esc(t('voice.typeHint'))}</p>
      </section>

      ${
        webTtsActive
          ? `<section class="settings-section">
              <h2 class="section-title">${esc(t('voice.voice'))}</h2>
              <p class="muted-text">${esc(t('voice.voiceHint'))}</p>
              <div class="voice-list">
                <button type="button" class="voice-item ${
                  settings.webttsVoiceUri ? '' : 'is-selected'
                }" data-action="set-voice" data-value="">
                  <span class="voice-item__body">
                    <span class="voice-item__name">${esc(t('voice.autoVoice'))}</span>
                    <span class="voice-item__lang">${esc(t('voice.autoVoiceHint'))}</span>
                  </span>
                  ${
                    settings.webttsVoiceUri
                      ? ''
                      : '<span class="voice-item__check" aria-hidden="true">✓</span>'
                  }
                </button>
                ${voices
                  .map(
                    (voice) => `
                  <button type="button" class="voice-item ${
                    settings.webttsVoiceUri === voice.voiceURI ? 'is-selected' : ''
                  }" data-action="set-voice" data-value="${esc(voice.voiceURI)}">
                    <span class="voice-item__body">
                      <span class="voice-item__name">${esc(voice.name)}</span>
                      <span class="voice-item__lang">${esc(voice.lang)}</span>
                    </span>
                    ${
                      settings.webttsVoiceUri === voice.voiceURI
                        ? '<span class="voice-item__check" aria-hidden="true">✓</span>'
                        : ''
                    }
                  </button>`,
                  )
                  .join('')}
              </div>
              ${voices.length === 0 ? `<p class="muted-text">${esc(t('voice.noVoices'))}</p>` : ''}
            </section>`
          : ''
      }

      ${renderAudioPackSection()}

      <section class="settings-section">
        <h2 class="section-title">${esc(t('voice.diag'))}</h2>
        <div class="diag-list">
          <div class="diag-row"><span>${esc(t('voice.engine'))}</span><span>${
            activeEngine === 'youdao' ? t('voice.youdao') : t('voice.webtts')
          }</span></div>
          <div class="diag-row"><span>${esc(t('voice.supported'))}</span><span class="${
            audioSupported() ? 'diag-ok' : 'diag-error'
          }">${audioSupported() ? t('voice.supported') : t('voice.unsupported')}</span></div>
          <div class="diag-row"><span>${esc(t('voice.current'))}</span><span>${esc(
            speechLang(currentLang, settings.pronunciationType),
          )}</span></div>
          <div class="diag-row"><span>${esc(t('voice.selectedVoice'))}</span><span>${esc(
            selectedVoice
              ? `${selectedVoice.name} (${selectedVoice.lang})`
              : t('voice.autoVoice'),
          )}</span></div>
        </div>
      </section>

      <p class="note">
        <strong>${esc(t('voice.japaneseTitle'))}</strong>${esc(t('voice.japaneseNote'))}
      </p>
      <p class="note">
        <strong>${esc(t('voice.russianTitle'))}</strong>${esc(t('voice.russianNote'))}
      </p>
      <p class="note">
        <strong>${esc(t('voice.romanceTitle'))}</strong>${esc(t('voice.romanceNote'))}
      </p>
      <p class="note">
        <strong>${esc(t('voice.arabicTitle'))}</strong>${esc(t('voice.arabicNote'))}
      </p>
      <p class="note">
        <strong>${esc(t('voice.noSoundTitle'))}</strong>${esc(t('voice.noSoundText'))}
      </p>
      ${!isYoudao ? `<p class="note"><strong>${esc(t('voice.offlineTitle'))}</strong>${esc(t('voice.webttsNoteText'))}</p>` : ''}
    </div>
  `;
};

/* ---------- 视图：个人资料 ---------- */

const renderProfile = () => {
  const book = state.currentBook;
  const all = Object.values(state.words);
  const learning = all.filter(
    (word) => word.isInTheWordBook && word.rememberLevel !== ACHIEVEMENT_LEVEL,
  ).length;
  const learned = all.filter(
    (word) => word.rememberLevel === ACHIEVEMENT_LEVEL,
  ).length;

  return `
    ${pageHeader(t('profile.title'), t('profile.subtitle'))}
    <div class="page">
      <section class="card">
        <div class="card__row">
          <div>
            <p class="card__title">${esc(
              book ? bookName(book) : t('profile.noBook'),
            )}</p>
            <p class="card__text">${esc(t('profile.currentBook'))}</p>
          </div>
          <span class="muted-icon" aria-hidden="true" style="font-size:26px">◉</span>
        </div>
      </section>

      <div class="score-grid">
        <div class="score-card"><span class="score-card__label">${esc(
          t('profile.learning'),
        )}</span><span class="score-card__value">${formatCount(learning)}</span></div>
        <div class="score-card"><span class="score-card__label">${esc(
          t('profile.learned'),
        )}</span><span class="score-card__value">${formatCount(learned)}</span></div>
        <div class="score-card"><span class="score-card__label">${esc(
          t('profile.scores'),
        )}</span><span class="score-card__value">${formatCount(state.scores.length)}</span></div>
      </div>

      <section class="settings-section">
        <div class="setting-row setting-row--stack">
          <div>
            <h3 class="setting-row__title">${esc(t('profile.export'))}</h3>
            <p class="setting-row__desc">${esc(t('profile.exportHint'))}</p>
          </div>
          <button type="button" class="button button--primary button--block" data-action="export">${esc(
            t('profile.export'),
          )}</button>
        </div>
        <div class="setting-row setting-row--stack">
          <div>
            <h3 class="setting-row__title">${esc(t('profile.import'))}</h3>
            <p class="setting-row__desc">${esc(t('profile.importHint'))}</p>
          </div>
          <label class="button button--ghost button--block" for="importFile">${esc(
            t('profile.import'),
          )}</label>
        </div>
      </section>
      <input id="importFile" type="file" accept="application/json,.json" hidden data-role="import-file" />
      <p class="note">${esc(t('profile.note'))}</p>
    </div>
  `;
};

/* ---------- 视图：关于 ---------- */

const isInstalled = () =>
  matchMedia('(display-mode: standalone)').matches ||
  window.navigator.standalone === true;

const renderAbout = () => `
  ${pageHeader(t('about.title'))}
  <div class="page">
    <div class="about-hero">
      <div class="about-logo"><img src="${asset('assets/Background.webp')}" alt="" /></div>
      <h2 class="about-title">${esc(t('app.title'))}</h2>
      <p class="about-version">${esc(t('app.version', { version: APP_VERSION }))}</p>
    </div>
    <p class="about-lead">${esc(t('about.lead'))}</p>
    <p class="about-text">${esc(t('about.text'))}</p>
    <div class="about-facts">
      <div class="about-fact"><span class="about-fact__value">${
        state.books.length || 33
      }</span><span class="about-fact__label">${esc(t('about.books'))}</span></div>
      <div class="about-fact"><span class="about-fact__value">54,013</span><span class="about-fact__label">${esc(
        t('about.entries'),
      )}</span></div>
      <div class="about-fact"><span class="about-fact__value">${esc(
        t('about.offline'),
      )}</span><span class="about-fact__label">${esc(t('about.pwa'))}</span></div>
    </div>
    <div class="about-actions">
      <button type="button" class="button button--primary" data-action="feedback">✉ ${esc(
        t('about.feedback'),
      )}</button>
      ${
        state.installPrompt && !isInstalled()
          ? `<button type="button" class="button button--ghost" data-action="install">＋ ${esc(
              t('about.install'),
            )}</button>`
          : ''
      }
      ${
        isInstalled()
          ? `<span class="badge">${esc(t('common.installed'))}</span>`
          : ''
      }
      <a class="button button--ghost" href="https://github.com/trcrsired/jsbdc" target="_blank" rel="noreferrer">↗ ${esc(
        t('about.github'),
      )}</a>
    </div>
    <p class="about-footnote">${esc(t('about.footnote'))}</p>
    <p class="about-footnote about-license"><a href="https://github.com/trcrsired/jsbdc/blob/main/LICENSE" target="_blank" rel="noreferrer">${esc(
      t('about.license'),
    )}</a></p>
  </div>
`;

/* ---------- 主渲染 ---------- */

const renderView = () => {
  switch (state.view) {
    case 'review':
      return renderReview();
    case 'select-book':
      return renderSelectBook();
    case 'score':
      return renderScore();
    case 'achievement':
      return renderAchievement();
    case 'exam':
      return renderExam();
    case 'voice':
      return renderVoice();
    case 'option':
      return renderOption();
    case 'profile':
      return renderProfile();
    case 'about':
      return renderAbout();
    case 'preview':
      return renderWordPreview();
    default:
      return renderSelectBook();
  }
};

const renderOverlays = () => {
  const overlayRoot = $('#overlayRoot');
  if (!overlayRoot) return;
  let html = '';
  if (state.menuOpen) {
    html += `
      <div class="overlay overlay--sheet" data-action="menu-overlay">
        <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(t('menu.title'))}">
          <div class="sheet__handle"></div>
          <div class="sheet__header">
            <span class="sheet__title">${esc(t('menu.title'))}</span>
            <button type="button" class="icon-button" data-action="close-menu" aria-label="${esc(
              t('common.cancel'),
            )}">×</button>
          </div>
          <div class="sheet__body">
            <div class="menu-list">
              <button type="button" class="menu-item" data-action="go" data-view="achievement"><img class="menu-item__image" src="${asset(
                'assets/achievement.webp',
              )}" alt="" /><span>${esc(t('nav.achievement'))}</span></button>
              <button type="button" class="menu-item" data-action="go" data-view="score"><img class="menu-item__image" src="${asset(
                'assets/score.webp',
              )}" alt="" /><span>${esc(t('nav.score'))}</span></button>
              <button type="button" class="menu-item" data-action="go" data-view="select-book"><img class="menu-item__image" src="${asset(
                'assets/selectbook.webp',
              )}" alt="" /><span>${esc(t('nav.books'))}</span></button>
              <div class="menu-separator" role="separator"></div>
              <button type="button" class="menu-item" data-action="go" data-view="voice"><span class="menu-item__glyph">♪</span><span>${esc(
                t('menu.voice'),
              )}</span></button>
              <button type="button" class="menu-item" data-action="go" data-view="exam"><span class="menu-item__glyph">✓</span><span>${esc(
                t('exam.menu'),
              )}</span></button>
              <button type="button" class="menu-item" data-action="go" data-view="option"><span class="menu-item__glyph">⚙</span><span>${esc(
                t('menu.settings'),
              )}</span></button>
              <button type="button" class="menu-item" data-action="go" data-view="profile"><span class="menu-item__glyph">◉</span><span>${esc(
                t('menu.profile'),
              )}</span></button>
              <button type="button" class="menu-item" data-action="feedback"><span class="menu-item__glyph">✉</span><span>${esc(
                t('menu.feedback'),
              )}</span></button>
              <button type="button" class="menu-item" data-action="rate"><span class="menu-item__glyph">★</span><span>${esc(
                t('menu.rate'),
              )}</span></button>
              <button type="button" class="menu-item" data-action="go" data-view="about"><span class="menu-item__glyph">i</span><span>${esc(
                t('menu.about'),
              )}</span></button>
            </div>
          </div>
        </div>
      </div>`;
  }
  if (state.importing) {
    html += `
      <div class="overlay">
        <div class="dialog" role="dialog" aria-modal="true">
          <div class="inline-loading" role="status">
            <span class="loading-spinner loading-spinner--small"></span>
            ${esc(t('profile.importing'))}
          </div>
        </div>
      </div>`;
  }
  if (state.confirm) {
    const confirm = state.confirm;
    html += `
      <div class="overlay" data-action="confirm-overlay">
        <div class="dialog" role="dialog" aria-modal="true" aria-label="${esc(
          confirm.title,
        )}">
          <h2 class="dialog__title">${esc(confirm.title)}</h2>
          <p class="dialog__message">${esc(confirm.message)}</p>
          <div class="dialog__actions">
            <button type="button" class="button button--ghost" data-action="confirm-no">${esc(
              confirm.cancelText ?? t('common.cancel'),
            )}</button>
            <button type="button" class="button ${
              confirm.danger ? 'button--danger' : 'button--primary'
            }" data-action="confirm-yes">${esc(
              confirm.confirmText ?? t('common.confirm'),
            )}</button>
          </div>
        </div>
      </div>`;
  }
  overlayRoot.innerHTML = html;
};

const renderToast = () => {
  const root = $('#toastRoot');
  if (!root) return;
  if (!state.toast) {
    root.innerHTML = '';
    return;
  }
  const tone = state.toast.tone === 'success' || state.toast.tone === 'error' ? ` toast--${state.toast.tone}` : '';
  root.innerHTML = `<div class="toast${tone}" role="status">${esc(state.toast.message)}</div>`;
};

const focusKanaInput = () => {
  if (!isInputBook(state.currentBook?.id) || state.menuOpen || state.confirm) return;
  const active =
    state.view === 'review'
      ? state.reviewMode === 'ask'
      : state.view === 'exam'
        ? state.exam.phase === 'running' && !state.exam.revealed
        : false;
  if (!active) return;
  const input = document.querySelector('[data-role="kana-input"]');
  if (input instanceof HTMLInputElement && document.activeElement !== input) {
    input.focus({ preventScroll: true });
    input.select();
  }
};

const render = () => {
  const view = $('#view');
  if (!view) return;

  if (state.error) {
    view.innerHTML = renderError();
    renderOverlays();
    return;
  }
  if (!state.ready) {
    view.innerHTML = renderLoading();
    renderOverlays();
    return;
  }

  if (
    !state.currentBook &&
    ['review', 'score', 'achievement', 'exam'].includes(state.view)
  ) {
    state.view = 'select-book';
  }

  document.documentElement.lang = settings.language === 'zh' ? 'zh-CN' : 'en';
  view.innerHTML = renderView();
  renderOverlays();
  focusKanaInput();
  updateExamTimer();
};

/* ---------- 导航 ---------- */

const initialView = () => (settings.userBookId ? 'review' : 'select-book');

const afterViewEnter = (view) => {
  if (view === 'select-book') {
    if (!state.details) void loadBookDetails();
  } else if (view === 'voice') {
    state.audioPack = { ...state.audioPack, loading: true };
    refreshVoices();
    void refreshAudioPackInfo();
  } else if (view === 'score') {
    void refreshScores().then(render);
  } else if (view === 'preview') {
    void ensureEntry(state.previewWord, currentLanguage(state.previewWord));
  } else if (view === 'exam' && state.exam.phase === 'idle' && state.currentBook) {
    // 显示测验介绍
  }
};

const go = (view) => {
  let target = view;
  if (!VIEWS.has(target)) target = 'select-book';
  if (
    !state.currentBook &&
    ['review', 'score', 'achievement', 'exam', 'preview'].includes(target)
  ) {
    target = 'select-book';
  }
  state.view = target;
  state.menuOpen = false;
  if (target !== 'preview') state.previewReturnScroll = null;
  navigationDepth += 1;
  history.pushState({ view: target, depth: navigationDepth }, '', APP_BASE.pathname);
  render();
  $('#view')?.scrollTo({ top: 0, behavior: 'auto' });
  afterViewEnter(target);
};

const goBack = () => {
  if (navigationDepth > 0) {
    navigationDepth -= 1;
    history.back();
  } else {
    go(state.currentBook ? 'review' : 'select-book');
  }
};

window.addEventListener('popstate', (event) => {
  const view = event.state?.view;
  navigationDepth = Number(event.state?.depth) || 0;
  state.view = VIEWS.has(view) ? view : state.currentBook ? 'review' : 'select-book';
  state.menuOpen = false;
  const restoreScroll =
    state.view === 'achievement' ? state.previewReturnScroll : null;
  state.previewReturnScroll = null;
  render();
  const scrollView = $('#view');
  if (scrollView) {
    scrollView.scrollTo({ top: 0, behavior: 'auto' });
    if (restoreScroll !== null) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          scrollView.scrollTo({ top: restoreScroll, behavior: 'auto' });
        });
      });
    }
  }
  afterViewEnter(state.view);
});

/* ---------- 发音列表 ---------- */

const refreshVoices = () => {
  if (!speechSupported()) return;
  state.voices = window.speechSynthesis.getVoices();
  if (state.view === 'voice') render();
};

/* ---------- 导入 / 导出 ---------- */

const exportProgress = async () => {
  try {
    const [userWords, scores] = await Promise.all([
      storeGetAll('userWords'),
      storeGetAll('scores'),
    ]);
    const payload = {
      app: 'jsbdc',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: { ...settings },
      userWords,
      scores,
      queues: readQueues(),
      exams: readExamRecords(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `jsbdc-progress-${dateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
    showToast(t('profile.exported'), 'success');
  } catch (error) {
    showToast(
      t('profile.exportFailed', {
        message: error instanceof Error ? error.message : String(error),
      }),
      'error',
    );
  }
};

const importNumber = (value, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const normalizeImportedWord = (value) => {
  if (!value || typeof value.english !== 'string' || !value.english.trim()) return null;
  const english = value.english.trim();
  const key =
    typeof value.key === 'string' && value.key.trim() ? value.key.trim() : english;
  const level = Math.max(
    0,
    Math.min(ACHIEVEMENT_LEVEL, Math.floor(importNumber(value.rememberLevel, 0))),
  );
  const inBook =
    typeof value.isInTheWordBook === 'boolean' ? value.isInTheWordBook : level > 0;
  return {
    key,
    english,
    rememberLevel: level,
    rememberTimes: Math.max(0, Math.floor(importNumber(value.rememberTimes, 0))),
    startRememberingAt: importNumber(value.startRememberingAt, Date.now()),
    lastRememberingAt: importNumber(value.lastRememberingAt, Date.now()),
    isInTheWordBook: inBook,
    rememberCounter: Math.max(0, Math.floor(importNumber(value.rememberCounter, 0))),
    notRememberCounter: Math.max(0, Math.floor(importNumber(value.notRememberCounter, 0))),
    retryAfter: Math.max(0, importNumber(value.retryAfter, 0)),
  };
};

const normalizeImportedScore = (value) => {
  if (!value || typeof value.date !== 'string' || !value.date) return null;
  const bookId = Math.floor(importNumber(value.bookId, 0));
  const date = value.date;
  return {
    id: typeof value.id === 'string' && value.id ? value.id : `${bookId}:${date}`,
    bookId,
    date,
    score: importNumber(value.score, 0),
  };
};

const putInChunks = async (store, values, size = 800) => {
  for (let index = 0; index < values.length; index += size) {
    await storeBulkPut(store, values.slice(index, index + size));
  }
};

const idleExam = () => ({
  phase: 'idle',
  bookId: null,
  words: [],
  index: 0,
  revealed: false,
  inputResult: null,
  results: {},
  busy: false,
});

const reloadAfterImport = async () => {
  applyTheme();
  applyUiScale();
  document.documentElement.lang = settings.language === 'zh' ? 'zh-CN' : 'en';
  state.examRecords = readExamRecords();
  state.exam = idleExam();
  state.promptShown = false;
  state.details = null;
  state.entry = null;
  state.entryWord = null;
  state.entryLoading = false;

  const bookId = Number(settings.userBookId) || 0;
  const book = state.books.find((item) => item.id === bookId);

  if (!book) {
    state.currentBook = null;
    state.words = {};
    state.wordOrder = [];
    state.queue = [];
    state.currentWord = null;
    state.scores = [];
    state.todayScore = 0;
    state.currentScore = 0;
    state.completedRatio = 0;
    state.ready = true;
    state.busy = false;
    state.view = 'select-book';
    render();
    history.replaceState({ view: state.view, depth: 0 }, '', APP_BASE.pathname);
    navigationDepth = 0;
    void loadBookDetails();
    return true;
  }

  state.view = 'review';
  state.ready = false;
  state.loadMessage = t('loading.book', { name: bookName(book) });
  state.busy = false;
  render();

  try {
    if (state.currentBook?.id === book.id && state.wordOrder.length > 0) {
      // 同一本书：复用已加载的词表，只重新读取学习记录，避免二次网络请求。
      const relation = state.wordOrder;
      const keys = relation.map((word) => scopedRecordKey(book.id, word));
      const existing = await storeBulkGet('userWords', keys);
      const now = Date.now();
      const words = {};
      relation.forEach((word, index) => {
        words[word] = existing[index] ?? createRecord(word, now, keys[index]);
      });
      state.currentBook = book;
      state.words = words;
      const currentScore = computeCurrentScore(words);
      const { scores, todayScore } = await initScoresForBook(book.id, currentScore);
      state.scores = scores;
      state.todayScore = todayScore;
      state.currentScore = currentScore;
      state.completedRatio =
        book.count > 0 ? (currentScore / book.count) * 100 : 0;
      state.queue = readQueue(book.id).filter((word) => Boolean(words[word]));
      state.reviewMode = 'ask';
      state.inputResult = null;
      state.markKnown = false;
      state.entry = null;
      state.entryWord = null;
      state.entryLoading = false;
      state.lastAutoPlayed = null;
      state.ready = true;
      state.busy = false;
      await ensureQueue();
      render();
      maybeAutoPlay();
      setTimeout(maybePromptExam, 120);
    } else {
      await loadBook(book.id);
      state.view = 'review';
      state.ready = true;
      state.busy = false;
      render();
    }
  } catch (error) {
    state.ready = true;
    state.busy = false;
    state.view = 'select-book';
    state.currentBook = null;
    state.words = {};
    state.wordOrder = [];
    state.queue = [];
    state.currentWord = null;
    state.scores = [];
    state.todayScore = 0;
    state.currentScore = 0;
    state.completedRatio = 0;
    render();
    showToast(
      error instanceof Error ? error.message : t('book.loadFailed'),
      'error',
    );
    history.replaceState({ view: state.view, depth: 0 }, '', APP_BASE.pathname);
    navigationDepth = 0;
    return false;
  }

  history.replaceState({ view: state.view, depth: 0 }, '', APP_BASE.pathname);
  navigationDepth = 0;
  render();
  return true;
};


const mergeWordRecord = (current, imported) => {
  if (!current) return imported;
  if (!imported) return current;
  const preferImported =
    imported.rememberLevel > current.rememberLevel ||
    (imported.rememberLevel === current.rememberLevel &&
      (imported.rememberTimes > current.rememberTimes ||
        (imported.rememberTimes === current.rememberTimes &&
          imported.lastRememberingAt > current.lastRememberingAt)));
  const base = preferImported ? imported : current;
  return {
    ...base,
    key: base.key || base.english,
    english: base.english,
    rememberLevel: Math.max(current.rememberLevel, imported.rememberLevel),
    rememberTimes: Math.max(current.rememberTimes, imported.rememberTimes),
    startRememberingAt: base.startRememberingAt,
    lastRememberingAt: Math.max(
      current.lastRememberingAt,
      imported.lastRememberingAt,
    ),
    isInTheWordBook: current.isInTheWordBook || imported.isInTheWordBook,
    rememberCounter: Math.max(current.rememberCounter, imported.rememberCounter),
    notRememberCounter: Math.max(
      current.notRememberCounter,
      imported.notRememberCounter,
    ),
    retryAfter: Math.max(current.retryAfter || 0, imported.retryAfter || 0),
  };
};

const mergeWordCollections = (current, imported) => {
  const map = new Map();
  for (const record of current) {
    if (record) map.set(recordKey(record), record);
  }
  for (const record of imported) {
    if (!record) continue;
    const key = recordKey(record);
    map.set(key, mergeWordRecord(map.get(key), record));
  }
  return [...map.values()];
};

const mergeScoreCollections = (current, imported) => {
  const map = new Map();
  for (const record of [...current, ...imported]) {
    if (!record) continue;
    const existing = map.get(record.id);
    if (!existing || record.score > existing.score) map.set(record.id, record);
  }
  return [...map.values()];
};

const mergeQueues = (current, imported) => {
  const keys = new Set([...Object.keys(current), ...Object.keys(imported)]);
  for (const key of keys) {
    const currentQueue = Array.isArray(current[key]) ? current[key] : [];
    const importedQueue = Array.isArray(imported[key]) ? imported[key] : [];
    const merged = [...new Set([...currentQueue, ...importedQueue])];
    try {
      localStorage.setItem(queueKey(key), JSON.stringify(merged));
    } catch {
      // ignore quota errors
    }
  }
};

const mergeExamRecord = (current, imported) => {
  if (!current) return imported;
  if (!imported) return current;
  return {
    ...current,
    passed: Boolean(current.passed || imported.passed),
    date: Math.max(current.date || 0, imported.date || 0),
    total: Math.max(current.total || 0, imported.total || 0),
    passedCount: Math.max(current.passedCount || 0, imported.passedCount || 0),
  };
};

const handleImportFile = async (file) => {
  if (!file) return;
  const input = document.getElementById('importFile');
  try {
    const raw = JSON.parse(await file.text());
    if (raw?.app !== 'jsbdc' || !Array.isArray(raw.userWords) || !Array.isArray(raw.scores)) {
      throw new Error(t('profile.invalid'));
    }

    const userWords = raw.userWords.map(normalizeImportedWord).filter(Boolean);
    const scores = raw.scores.map(normalizeImportedScore).filter(Boolean);
    if (raw.userWords.length > 0 && userWords.length === 0) {
      throw new Error(t('profile.invalid'));
    }

    const confirmed = await confirmDialog({
      title: t('profile.importTitle'),
      message: t('profile.importMessage', {
        words: userWords.length,
        scores: scores.length,
      }),
      confirmText: t('profile.importConfirm'),
    });
    if (!confirmed) return;

    state.importing = true;
    renderOverlays();
    try {
      const currentWords = (await storeGetAll('userWords'))
        .map(normalizeImportedWord)
        .filter(Boolean);
      const currentScores = (await storeGetAll('scores'))
        .map(normalizeImportedScore)
        .filter(Boolean);
      const mergedWords = mergeWordCollections(currentWords, userWords);
      const mergedScores = mergeScoreCollections(currentScores, scores);

      // Upsert the merged records without deleting existing progress.
      await putInChunks('userWords', mergedWords);
      await putInChunks('scores', mergedScores);

      mergeQueues(readQueues(), raw.queues ?? {});

      const currentExams = readExamRecords();
      for (const record of Object.values(raw.exams ?? {})) {
        if (!record || typeof record.bookId !== 'number') continue;
        const merged = mergeExamRecord(
          currentExams[String(record.bookId)],
          record,
        );
        writeExamRecord(merged);
      }
      state.examRecords = readExamRecords();

      // Progress is merged; keep this device's settings. Only adopt the
      // imported book if this device has no book selected yet.
      if (
        settings.userBookId === 0 &&
        typeof raw.settings?.userBookId === 'number'
      ) {
        settings.userBookId = raw.settings.userBookId;
        saveSettings();
      }
    } finally {
      state.importing = false;
      renderOverlays();
    }

    const loaded = await reloadAfterImport();
    if (loaded) showToast(t('profile.imported'), 'success');
  } catch (error) {
    state.importing = false;
    renderOverlays();
    showToast(
      t('profile.failed', {
        message: error instanceof Error ? error.message : String(error),
      }),
      'error',
    );
  } finally {
    if (input) input.value = '';
  }
};

/* ---------- 安装 / 更新 ---------- */

const installApp = async () => {
  if (!state.installPrompt) return;
  state.installPrompt.prompt();
  try {
    await state.installPrompt.userChoice;
  } catch {
    // ignore
  }
  state.installPrompt = null;
  render();
};

const registerServiceWorker = async () => {
  if (!('serviceWorker' in navigator)) return;
  try {
    await navigator.serviceWorker.register(url('sw.js'), {
      scope: APP_BASE.pathname,
    });
  } catch (error) {
    console.warn('Service worker registration failed', error);
  }
};

/* ---------- 动作处理 ---------- */

const chooseBook = async (bookId) => {
  const book = state.books.find((item) => item.id === bookId);
  if (!book || state.currentBook?.id === bookId) return;
  const confirmed = await confirmDialog({
    title: t('book.selectTitle'),
    message: t('book.selectMessage', { name: bookName(book) }),
    confirmText: t('book.start'),
  });
  if (!confirmed) return;
  try {
    await selectBook(bookId);
  } catch (error) {
    showToast(
      error instanceof Error ? error.message : t('book.switchFailed'),
      'error',
    );
  }
};

const handleMarkKnown = async () => {
  if (!state.currentWord || state.busy) return;
  if (settings.confirmMarkKnown) {
    const confirmed = await confirmDialog({
      title: t('review.addKnown'),
      message: t('review.addKnownMessage'),
      confirmText: t('review.addKnown'),
    });
    if (!confirmed) {
      state.markKnown = false;
      render();
      return;
    }
  }
  state.markKnown = true;
  render();
  await completeRememberWord();
  state.markKnown = false;
  showToast(t('review.addKnownSuccess'), 'success');
};

const handleKanaSubmit = async () => {
  if (state.busy) return;
  const book = state.currentBook;
  const word = state.currentWord;
  if (!book || !word) return;
  const expected = inputAnswer(book.id, word);
  const input = document.querySelector('[data-role="kana-input"]');
  if (!expected || !(input instanceof HTMLInputElement)) return;
  const answer = normalizeInputAnswer(book.id, input.value);
  if (!answer) {
    input.focus();
    return;
  }
  speakInputAnswer(book.id, word);
  const prefix = Number(book.id) === 41 ? 'kana' : 'input';
  const correct = expected.check(answer);
  if (correct) {
    showToast(t(`${prefix}.correct`), 'success');
  } else {
    vibratePenalty();
    showToast(t(`${prefix}.wrong`, { answer: expected.expected }), 'error');
  }
  state.inputResult = correct ? 'correct' : 'wrong';
  state.reviewMode = 'next';
  void ensureEntry(word, currentLanguage(word));
  render();
  $('#view')?.scrollTo({ top: 0, behavior: 'auto' });
};

const handleExamKanaSubmit = async () => {
  if (state.busy || state.exam.phase !== 'running' || state.exam.busy) return;
  const book = state.currentBook;
  const word = state.exam.words[state.exam.index];
  if (!book || !word) return;
  const expected = inputAnswer(book.id, word);
  const input = document.querySelector('[data-role="kana-input"]');
  if (!expected || !(input instanceof HTMLInputElement)) return;
  const answer = normalizeInputAnswer(book.id, input.value);
  if (!answer) {
    input.focus();
    return;
  }
  speakInputAnswer(book.id, word);
  const prefix = Number(book.id) === 41 ? 'kana' : 'input';
  const correct = expected.check(answer);
  if (correct) {
    showToast(t(`${prefix}.correct`), 'success');
  } else {
    vibratePenalty();
    markExamWordFailed(word);
    showToast(t(`${prefix}.wrong`, { answer: expected.expected }), 'error');
  }
  state.exam = { ...state.exam, revealed: true, inputResult: correct };
  void ensureEntry(word, currentLanguage(word));
  render();
  $('#view')?.scrollTo({ top: 0, behavior: 'auto' });
};

const handleAction = (action, element, event) => {
  switch (action) {
    case 'back':
      goBack();
      break;
    case 'go':
      go(element.dataset.view);
      break;
    case 'menu':
      openMenu();
      break;
    case 'close-menu':
      closeMenu();
      break;
    case 'menu-overlay':
      if (event.target === element) closeMenu();
      break;
    case 'confirm-overlay':
      if (event.target === element) closeConfirm(false);
      break;
    case 'confirm-yes':
      closeConfirm(true);
      break;
    case 'confirm-no':
      closeConfirm(false);
      break;
    case 'retry':
      void init();
      break;
    case 'select-book':
      void chooseBook(Number(element.dataset.id));
      break;
    case 'preview-word': {
      const word = element.dataset.word;
      if (word && state.words[word]) {
        state.previewReturnScroll = $('#view')?.scrollTop ?? 0;
        const list = achievementWords().listWords.map((item) => item.english);
        state.previewList = list;
        state.previewIndex = list.indexOf(word);
        if (state.previewIndex >= 0) {
          state.achievementPage = Math.floor(state.previewIndex / 100) + 1;
        }
        state.previewWord = word;
        go('preview');
        if (settings.autoPlayVoice) {
          speakWord(word, currentLanguage(word));
        }
      }
      break;
    }
    case 'preview-prev':
    case 'preview-next': {
      if (state.view !== 'preview') break;
      const delta = element.dataset.action === 'preview-next' ? 1 : -1;
      previewGoto(state.previewIndex + delta);
      break;
    }
    case 'know':
      state.reviewMode = 'judge';
      void ensureEntry(state.currentWord, currentLanguage(state.currentWord));
      render();
      break;
    case 'dont-know':
      vibratePenalty();
      state.reviewMode = 'next';
      void ensureEntry(state.currentWord, currentLanguage(state.currentWord));
      render();
      break;
    case 'next':
      void forgetWord();
      break;
    case 'input-next': {
      const correct = state.inputResult === 'correct';
      state.inputResult = null;
      if (correct) {
        void rememberWord();
      } else {
        void forgetWord();
      }
      break;
    }
    case 'wrong':
      vibratePenalty();
      void forgetWord();
      break;
    case 'right':
      void rememberWord();
      break;
    case 'mark-known':
      void handleMarkKnown();
      break;
    case 'restore-known':
      void restoreKnownWord(element.dataset.word);
      break;
    case 'play-word': {
      let word = state.currentWord;
      if (state.view === 'preview') {
        word = state.previewWord;
      } else if (state.view === 'exam' && state.exam?.phase === 'running') {
        word = state.exam.words[state.exam.index] ?? word;
      }
      speakWord(word, currentLanguage(word));
      break;
    }
    case 'speak':
      speakText(element.dataset.text, element.dataset.lang || 'en');
      break;
    case 'open-exam':
      if (state.currentBook) openExam(state.currentBook.id);
      break;
    case 'exam-start':
      if (state.currentBook) {
        if (!startExam(state.currentBook.id)) showToast(t('exam.noWords'), 'error');
      }
      break;
    case 'exam-know':
      state.exam = { ...state.exam, revealed: true, dontKnow: false };
      void ensureEntry(state.exam.words[state.exam.index], currentLanguage(state.exam.words[state.exam.index]));
      render();
      $('#view')?.scrollTo({ top: 0, behavior: 'auto' });
      if (settings.autoPlayVoice) {
        speakWord(state.exam.words[state.exam.index], currentLanguage(state.exam.words[state.exam.index]));
      }
      break;
    case 'exam-dont-know':
      vibratePenalty();
      state.exam = { ...state.exam, revealed: true, dontKnow: true };
      void ensureEntry(state.exam.words[state.exam.index], currentLanguage(state.exam.words[state.exam.index]));
      markExamWordFailed(state.exam.words[state.exam.index]);
      render();
      $('#view')?.scrollTo({ top: 0, behavior: 'auto' });
      if (settings.autoPlayVoice) {
        speakWord(state.exam.words[state.exam.index], currentLanguage(state.exam.words[state.exam.index]));
      }
      break;
    case 'exam-next':
      markExamWordFailed(state.exam.words[state.exam.index]);
      void examAnswer(false);
      break;
    case 'exam-input-next':
      void examAnswer(state.exam.inputResult === true);
      break;
    case 'exam-wrong':
      vibratePenalty();
      markExamWordFailed(state.exam.words[state.exam.index]);
      void examAnswer(false);
      break;
    case 'exam-right':
      void examAnswer(true);
      break;
    case 'exam-retake':
      retakeExam();
      break;
    case 'exam-back':
      void quitExam();
      break;
    case 'achievement-tab':
      state.achievementTab = Number(element.dataset.tab) || 0;
      state.achievementQuery = '';
      state.achievementPage = 1;
      render();
      break;
    case 'achievement-page': {
      const totalPages = Number(element.closest('.pager')?.dataset.pages) || 1;
      const current = Number(state.achievementPage) || 1;
      const mode = element.dataset.page;
      let nextPage = current;
      if (mode === 'first') nextPage = 1;
      else if (mode === 'last') nextPage = totalPages;
      else if (mode === 'prev') nextPage = current - 1;
      else if (mode === 'next') nextPage = current + 1;
      state.achievementPage = Math.min(Math.max(1, nextPage), totalPages);
      render();
      $('#view')?.scrollTo({ top: 0, behavior: 'auto' });
      break;
    }
    case 'failed-words-mode':
      settings.failedWordsMode = ['off', 'exam', 'all'].includes(
        element.dataset.mode,
      )
        ? element.dataset.mode
        : 'exam';
      saveSettings();
      render();
      break;
    case 'clear-progress-search':
      state.achievementQuery = '';
      state.achievementPage = 1;
      render();
      document.querySelector('[data-role="progress-search"]')?.focus();
      break;
    case 'scroll-top':
      $('#view')?.scrollTo({
        top: 0,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      });
      break;
    case 'scroll-bottom': {
      const view = $('#view');
      if (view) {
        view.scrollTo({
          top: view.scrollHeight,
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth',
        });
      }
      break;
    }
    case 'toggle': {
      const key = element.dataset.key;
      if (!key) break;
      settings[key] = !settings[key];
      saveSettings();
      if (key === 'disableScaling') applyUiScale();
      render();
      break;
    }
    case 'segment': {
      const key = element.dataset.key;
      const value = element.dataset.value;
      if (!key) break;
      if (key === 'uiScale') {
        settings.uiScale = [100, 110, 125, 150].includes(Number(value))
          ? Number(value)
          : 100;
        settings.disableScaling = false;
        saveSettings();
        applyUiScale();
        render();
        break;
      }
      if (key === 'orderType') {
        settings.orderType = Number(value) === 0 ? 0 : 1;
        saveSettings();
        void resetQueue().then(render);
        break;
      }
      settings[key] = value;
      saveSettings();
      if (key === 'theme') applyTheme();
      if (key === 'language') {
        document.documentElement.lang = settings.language === 'zh' ? 'zh-CN' : 'en';
      }
      render();
      break;
    }
    case 'set-engine':
      settings.pronunciationEngine = element.dataset.value === 'youdao' ? 'youdao' : 'webtts';
      saveSettings();
      render();
      break;
    case 'set-accent':
      settings.pronunciationType = element.dataset.value === 'uk' ? 'uk' : 'us';
      saveSettings();
      render();
      break;
    case 'set-voice':
      settings.webttsVoiceUri = element.dataset.value || '';
      saveSettings();
      render();
      break;
    case 'test-voice':
      speakWord('ability', 'en', { engine: settings.pronunciationEngine });
      break;
    case 'test-voice-ja':
      speakWord('こんにちは', 'ja', { engine: settings.pronunciationEngine });
      break;
    case 'test-voice-ru':
      speakWord('привет', 'ru', { engine: settings.pronunciationEngine });
      break;
    case 'test-voice-ar':
      speakWord('مرحبا', 'ar', { engine: 'webtts' });
      break;
    case 'pack-download':
      void startAudioPackDownload();
      break;
    case 'pack-cancel':
      state.audioPack.cancel = true;
      render();
      break;
    case 'pack-delete':
      void deleteAudioPack();
      break;
    case 'pack-clear':
      void clearAudioPacks();
      break;
    case 'stop-voice':
      stopSpeak();
      break;
    case 'clear-records':
      void (async () => {
        const confirmed = await confirmDialog({
          title: t('settings.clearTitle'),
          message: t('settings.clearMessage'),
          confirmText: t('settings.clearConfirm'),
          danger: true,
        });
        if (confirmed) await clearRecords();
      })();
      break;
    case 'export':
      void exportProgress();
      break;
    case 'install':
      void installApp();
      break;
    case 'feedback': {
      const subject = encodeURIComponent(
        t('app.feedbackSubject', { title: t('app.title'), version: APP_VERSION }),
      );
      location.href = `mailto:${FEEDBACK_EMAIL}?subject=${subject}`;
      break;
    }
    case 'rate':
      showToast(t('menu.thanks'), 'success');
      break;
    default:
      break;
  }
};

document.addEventListener('click', (event) => {
  const element = event.target.closest('[data-action]');
  if (!element) return;
  if (element.disabled) return;
  handleAction(element.dataset.action, element, event);
});

document.addEventListener('submit', (event) => {
  const target = event.target;
  if (
    !(target instanceof HTMLFormElement) ||
    target.dataset.role !== 'kana-form'
  ) {
    return;
  }
  event.preventDefault();
  if (target.dataset.mode === 'exam') {
    void handleExamKanaSubmit();
  } else {
    void handleKanaSubmit();
  }
});

document.addEventListener('change', (event) => {
  const target = event.target;
  if (target instanceof HTMLInputElement && target.dataset.role === 'import-file') {
    const file = target.files?.[0];
    if (file) void handleImportFile(file);
    return;
  }
  if (
    target instanceof HTMLInputElement &&
    target.dataset.role === 'achievement-page-input'
  ) {
    const totalPages = Number(target.closest('.pager')?.dataset.pages) || 1;
    const page = Number(target.value);
    state.achievementPage = Number.isFinite(page)
      ? Math.min(Math.max(1, Math.round(page)), totalPages)
      : 1;
    render();
    $('#view')?.scrollTo({ top: 0, behavior: 'auto' });
    return;
  }
  if (
    target instanceof HTMLInputElement &&
    target.dataset.role === 'preview-index-input' &&
    state.view === 'preview'
  ) {
    const total = state.previewList.length;
    const value = Number(target.value);
    if (!Number.isFinite(value) || total === 0) {
      render();
      return;
    }
    const index = Math.min(Math.max(1, Math.round(value)), total) - 1;
    if (!previewGoto(index)) render();
  }
});

document.addEventListener('input', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || target.dataset.role !== 'progress-search') {
    return;
  }
  state.achievementQuery = target.value;
  state.achievementPage = 1;
  const caret = target.selectionStart ?? target.value.length;
  render();
  const next = document.querySelector('[data-role="progress-search"]');
  if (next instanceof HTMLInputElement) {
    next.focus();
    next.setSelectionRange(caret, caret);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (state.confirm) {
    closeConfirm(false);
  } else if (state.menuOpen) {
    closeMenu();
  }
});

/* ---------- 初始化 ---------- */

const init = async () => {
  state.ready = false;
  state.error = null;
  state.loadMessage = t('loading.books');
  state.view = initialView();
  applyTheme();
  applyUiScale();
  saveSettings();
  render();

  try {
    state.books = await loadBooks();
    if (settings.userBookId) {
      const book = state.books.find((item) => item.id === Number(settings.userBookId));
      if (book) {
        await loadBook(book.id);
      } else {
        settings.userBookId = 0;
        saveSettings();
      }
    }
    if (!state.currentBook) {
      state.ready = true;
      if (['review', 'score', 'achievement', 'exam'].includes(state.view)) {
        state.view = 'select-book';
      }
      render();
    }
    render();
    if (state.view === 'select-book') void loadBookDetails();
    history.replaceState({ view: state.view, depth: 0 }, '', APP_BASE.pathname);
    navigationDepth = 0;
    refreshVoices();
    if (speechSupported()) {
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    }
    void registerServiceWorker();
    setTimeout(maybePromptExam, 200);
  } catch (error) {
    state.error = error instanceof Error ? error.message : t('loading.initFailed');
    state.ready = true;
    render();
  }
};

matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (settings.theme === 'system') applyTheme();
});

const preventPageZoom = () => {
  const block = (event) => event.preventDefault();
  document.addEventListener('gesturestart', block, { passive: false });
  document.addEventListener('gesturechange', block, { passive: false });
  document.addEventListener('gestureend', block, { passive: false });
  document.addEventListener(
    'touchmove',
    (event) => {
      if (event.touches.length > 1) event.preventDefault();
    },
    { passive: false },
  );
};

preventPageZoom();

const reportUnexpectedError = (reason) => {
  console.error('Unexpected error', reason);
  try {
    showToast(reason instanceof Error ? reason.message : String(reason), 'error');
  } catch {
    // ignore
  }
};

window.addEventListener('error', (event) => {
  reportUnexpectedError(event.error ?? event.message);
});

window.addEventListener('unhandledrejection', (event) => {
  reportUnexpectedError(event.reason);
});

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  state.installPrompt = event;
  if (state.view === 'about') render();
});

window.addEventListener('pagehide', () => {
  if (state.currentBook) persistQueue(state.currentBook.id, state.queue);
});

window.addEventListener('DOMContentLoaded', () => {
  void init();
});
