/* Pinned tiny-ava v2 assets plus Persian text/phoneme helpers. No runtime downloads happen here. */
export const TINY_AVA_MODEL_ID = 'tiny-ava-v2';
export const TINY_AVA_VERSION = 'v2.0.0';
export const TINY_AVA_TOTAL_BYTES = 44799403;

export const TINY_AVA_ASSETS = Object.freeze([
  Object.freeze({
    id: 'tts',
    label: 'مدل گفتار tiny-ava',
    url: 'https://huggingface.co/mehdi-hf/tiny-ava/resolve/d1064f5a0b57a04b6d540588e0824e6ce259a7ab/onnx/tiny-ava-v2.onnx',
    bytes: 36034045,
    sha256: 'ee49d4f51882cd7acbcd28ce7ace570e47897018d03db410b6b883bcc818bed2'
  }),
  Object.freeze({
    id: 'g2pEncoder',
    label: 'واج‌شناس فارسی · بخش یک',
    url: 'https://huggingface.co/spaces/mehdi-hf/tiny-ava-demo/resolve/27c0e1c7bef79ead8761dad4caaa9313371adde6/assets/g2p/g2p_encoder.onnx',
    bytes: 3459754,
    sha256: 'aa22db88525e657f1c1d44ba55ebb1e7e08d8693dcc6a5a22a5c053b518a600f'
  }),
  Object.freeze({
    id: 'g2pDecoder',
    label: 'واج‌شناس فارسی · بخش دو',
    url: 'https://huggingface.co/spaces/mehdi-hf/tiny-ava-demo/resolve/27c0e1c7bef79ead8761dad4caaa9313371adde6/assets/g2p/g2p_decoder.onnx',
    bytes: 5305604,
    sha256: '8d6635098a78d9c3c6af4fb0d01f7b6a5f3d4396fc10b0e61959b384c237a4bc'
  })
]);

export const TINY_AVA_VOICES = Object.freeze({
  parisa: Object.freeze({ title: 'پریسا · صدای زنانه', modelIndex: 0 }),
  mana: Object.freeze({ title: 'مانا · صدای مردانهٔ استودیویی', modelIndex: 2 })
});

const LOCAL_SPEECH_STYLE_PRESETS = Object.freeze({
  auto: Object.freeze({ speed: 1, pitchShift: 0, pitchRange: 1, pauseScale: 1 }),
  conversational: Object.freeze({ speed: 1.06, pitchShift: 0.05, pitchRange: 1.22, pauseScale: 0.9 }),
  'semi-formal': Object.freeze({ speed: 0.98, pitchShift: -0.01, pitchRange: 0.96, pauseScale: 1.14 }),
  formal: Object.freeze({ speed: 0.9, pitchShift: -0.04, pitchRange: 0.78, pauseScale: 1.32 }),
  calm: Object.freeze({ speed: 0.88, pitchShift: -0.045, pitchRange: 0.78, pauseScale: 1.38 }),
  supportive: Object.freeze({ speed: 0.93, pitchShift: 0.025, pitchRange: 1.15, pauseScale: 1.25 }),
  happy: Object.freeze({ speed: 1.08, pitchShift: 0.06, pitchRange: 1.28, pauseScale: 0.88 }),
  sad: Object.freeze({ speed: 0.84, pitchShift: -0.07, pitchRange: 0.74, pauseScale: 1.42 }),
  angry: Object.freeze({ speed: 1.1, pitchShift: 0.045, pitchRange: 1.3, pauseScale: 0.84 }),
  excited: Object.freeze({ speed: 1.14, pitchShift: 0.085, pitchRange: 1.35, pauseScale: 0.78 }),
  storytelling: Object.freeze({ speed: 0.92, pitchShift: 0, pitchRange: 1.18, pauseScale: 1.28 }),
  lively: Object.freeze({ speed: 1.1, pitchShift: 0.04, pitchRange: 1.27, pauseScale: 0.86 })
});

/** Map one local delivery style to each offline engine's real speed/pitch/pause controls. */
export function resolveLocalSpeechDelivery(style = 'auto', {
  rate = 1, pitch = 1, expressiveness = 1.05, pauseScale = 1
} = {}) {
  const styleName = Object.prototype.hasOwnProperty.call(LOCAL_SPEECH_STYLE_PRESETS, style) ? style : 'auto';
  const preset = LOCAL_SPEECH_STYLE_PRESETS[styleName];
  const clamp = (value, minimum, maximum, fallback) => {
    const number = Number(value);
    return Math.max(minimum, Math.min(maximum, Number.isFinite(number) ? number : fallback));
  };
  const expression = clamp(expressiveness, 0.7, 1.4, 1.05);
  const pitchShift = clamp(Math.log(Math.max(0.5, clamp(pitch, 0.8, 1.2, 1))) + preset.pitchShift * expression, -0.25, 0.25, 0);
  return Object.freeze({
    style: styleName,
    speed: clamp(clamp(rate, 0.75, 1.25, 1) * preset.speed, 0.7, 1.4, 1),
    pitchShift,
    pitch: clamp(Math.exp(pitchShift), 0.8, 1.2, 1),
    pitchRange: clamp(preset.pitchRange * expression, 0.7, 1.4, 1.05),
    pauseScale: clamp(preset.pauseScale * clamp(pauseScale, 0.6, 1.8, 1), 0.6, 1.8, 1),
    autoTextProsody: true
  });
}

const SYMBOLS = Object.freeze([
  '<pad>', '<bos>', '<eos>', '<sp>', '<unk>',
  ',', '.', '?', '!', ';', ':', '"', "'", '(', ')', '—', '…',
  'p', 'b', 't', 'd', 'k', 'ɡ', 'f', 'v', 'θ', 'ð', 's', 'z', 'ʃ', 'ʒ', 'h',
  'm', 'n', 'ŋ', 'l', 'ɹ', 'j', 'w', 'tʃ', 'dʒ', 'ɾ', 'ʔ', 'q', 'x', 'r',
  'ə', 'ɐ', 'ɚ', 'ᵻ', 'ɪ', 'i', 'iː', 'ɛ', 'æ', 'ʌ', 'ɑː', 'ɔ', 'ɔː', 'ʊ', 'uː', 'ɜː',
  'eɪ', 'aɪ', 'ɔɪ', 'oʊ', 'aʊ', 'iə', 'oː',
  'ɑːɹ', 'ɔːɹ', 'oːɹ', 'ɪɹ', 'ɛɹ', 'ʊɹ', 'aɪɚ', 'aɪə', 'əl', 'n̩',
  'a', 'e', 'o', 'u', 'ɑ'
]);

const SYMBOL_TO_ID = Object.freeze(Object.fromEntries(SYMBOLS.map((symbol, index) => [symbol, index])));
const PHONE_SET = new Set(SYMBOLS.slice(17));
const VOWELS = new Set(SYMBOLS.slice(46));
const PUNCTUATION = new Set([',', '.', '?', '!', ';', ':', '"', "'", '(', ')', '—', '…']);
const REPR1_TO_IPA = Object.freeze({
  a: 'a', A: 'ɑ', e: 'e', o: 'o', i: 'i', u: 'u',
  p: 'p', b: 'b', t: 't', d: 'd', k: 'k', g: 'ɡ', q: 'q', '?': 'ʔ',
  f: 'f', v: 'v', s: 's', z: 'z', S: 'ʃ', Z: 'ʒ', ';': 'ʒ', x: 'x', h: 'h',
  C: 'tʃ', j: 'dʒ', m: 'm', n: 'n', l: 'l', r: 'r', y: 'j'
});
const CHAR_MAP = Object.freeze({
  '\u064a': '\u06cc', '\u0649': '\u06cc', '\u0643': '\u06a9', '\u0629': '\u0647',
  '\u06c0': '\u0647', '\u0623': '\u0627', '\u0625': '\u0627', '\u0671': '\u0627',
  '\u0640': '', '\u200b': '', '\u200d': '', '\ufeff': '', '\u00a0': ' ',
  '،': ',', '؟': '?', '؛': ';', '«': '"', '»': '"',
  '‘': "'", '’': "'", '“': '"', '”': '"', '–': '—', '―': '—',
  '٪': '%', '٫': '.', '٬': ','
});

const ONES = Object.freeze(['صفر', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه']);
const TEENS = Object.freeze(['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده']);
const TENS = Object.freeze(['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود']);
const HUNDREDS = Object.freeze(['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد']);
const SCALES = Object.freeze(['', 'هزار', 'میلیون', 'میلیارد', 'تریلیون', 'کوادریلیون']);

function normalizeDigits(value) {
  return String(value).replace(/[۰-۹٠-٩]/gu, digit => {
    const code = digit.codePointAt(0);
    const zero = code >= 0x06f0 && code <= 0x06f9 ? 0x06f0 : 0x0660;
    return String(code - zero);
  });
}

function underThousand(number) {
  const value = Math.trunc(number);
  if (value <= 0 || value >= 1000) return value === 0 ? '' : String(value);
  const parts = [];
  let remainder = value;
  if (remainder >= 100) {
    parts.push(HUNDREDS[Math.floor(remainder / 100)]);
    remainder %= 100;
  }
  if (remainder >= 20) {
    parts.push(TENS[Math.floor(remainder / 10)]);
    remainder %= 10;
  } else if (remainder >= 10) {
    parts.push(TEENS[remainder - 10]);
    remainder = 0;
  }
  if (remainder > 0) parts.push(ONES[remainder]);
  return parts.join(' و ');
}

function integerToPersianWords(value) {
  let number;
  try { number = BigInt(value); }
  catch (_) { return String(value); }
  if (number === 0n) return ONES[0];
  if (number < 0n) return `منفی ${integerToPersianWords(-number)}`;

  const groups = [];
  let scale = 0;
  while (number > 0n && scale < SCALES.length) {
    const group = Number(number % 1000n);
    if (group) {
      const groupWords = underThousand(group);
      const scaleName = SCALES[scale];
      const valueWords = scale === 1 && group === 1 ? '' : groupWords;
      groups.unshift([valueWords, scaleName].filter(Boolean).join(' '));
    }
    number /= 1000n;
    scale++;
  }
  if (number > 0n) return String(value);
  return groups.join(' و ');
}

function numberToPersianWords(rawValue) {
  const raw = String(rawValue).trim();
  const negative = raw.startsWith('-');
  const unsigned = raw.replace(/^[+-]/u, '');
  let decimalAt = Math.max(unsigned.lastIndexOf('.'), unsigned.lastIndexOf(','));
  const hasDecimal = decimalAt >= 0 && (
    unsigned[decimalAt] === '.' || !/^\d{1,3}(?:,\d{3})+$/u.test(unsigned)
  );
  let integerPart = hasDecimal ? unsigned.slice(0, decimalAt) : unsigned;
  let fractionPart = hasDecimal ? unsigned.slice(decimalAt + 1) : '';
  integerPart = integerPart.replace(/[,.]/gu, '');
  fractionPart = fractionPart.replace(/[,.]/gu, '');
  const integerWords = integerToPersianWords(integerPart || '0');
  if (!hasDecimal || !fractionPart) return `${negative ? 'منفی ' : ''}${integerWords}`;
  const decimalWords = Array.from(fractionPart, digit => ONES[Number(digit)]).join(' ');
  return `${negative ? 'منفی ' : ''}${integerWords} ممیز ${decimalWords}`;
}

const NUMBER_PATTERN = String.raw`(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d+|\d+,\d+|\d+)`;

export function expandPersianNumbers(value) {
  let text = normalizeDigits(String(value || '')).replace(/٬/gu, ',').replace(/٫/gu, '.').replace(/٪/gu, '%');
  const replaceNumber = raw => numberToPersianWords(raw);
  const boundaryStart = String.raw`(?<![\p{L}\p{N}])`;
  const boundaryEnd = String.raw`(?![\p{L}\p{N}])`;

  text = text.replace(new RegExp(String.raw`${boundaryStart}(\d{3,4})[-/](\d{1,2})[-/](\d{1,2})${boundaryEnd}`, 'gu'), (_match, year, month, day) =>
    `${integerToPersianWords(year)}، ${integerToPersianWords(month)}، ${integerToPersianWords(day)}`);
  text = text.replace(new RegExp(String.raw`${boundaryStart}(${NUMBER_PATTERN}):(\d{2})${boundaryEnd}`, 'gu'), (_match, hour, minute) => {
    const minuteValue = Number(minute);
    const minuteWords = minuteValue === 0 ? '' : ` و ${integerToPersianWords(String(minuteValue))} دقیقه`;
    return `${replaceNumber(hour)}${minuteWords}`;
  });
  text = text.replace(new RegExp(String.raw`${boundaryStart}(\d+)[-–](\d+)${boundaryEnd}`, 'gu'), (_match, first, last) =>
    `${integerToPersianWords(first)} تا ${integerToPersianWords(last)}`);
  text = text.replace(/(\d)\/(?=\d)/gu, '$1، ');
  text = text.replace(new RegExp(String.raw`${boundaryStart}([+-]?${NUMBER_PATTERN})[\t ]*%(?![\p{L}\p{N}])`, 'gu'), (_match, raw) => `${replaceNumber(raw)} درصد`);
  text = text.replace(new RegExp(String.raw`${boundaryStart}([+-]?${NUMBER_PATTERN})${boundaryEnd}`, 'gu'), (_match, raw) => replaceNumber(raw));
  return text;
}

const TINY_AVA_SPEECH_MARKUP_NAMES = new Set([
  'speak', 'voice', 'prosody', 'break', 'emphasis', 'phoneme', 'say-as', 'sub', 'lang',
  'p', 's', 'mark', 'audio', 'desc', 'lexicon', 'metadata', 'emotion', 'tone', 'style',
  'speed', 'rate', 'pitch', 'volume', 'pause', 'breath', 'stretch', 'amazon:effect',
  'amazon:emotion', 'mstts:express-as'
]);

/** Remove speech/SSML tags without mistaking ordinary comparisons such as `x < y` for markup. */
export function stripSpeechMarkupTags(value) {
  const source = String(value || '');
  const stripped = source.replace(/<\/?([\p{L}][\p{L}\p{N}_.:-]*)(?:\s+[^<>]*)?\s*\/?>/gu, (tag, rawName) => {
    const name = String(rawName || '').toLocaleLowerCase();
    const hasAttributes = /\s+[^<>]*=/u.test(tag);
    const isSelfClosing = /\/\s*>$/u.test(tag);
    if (TINY_AVA_SPEECH_MARKUP_NAMES.has(name) || name.length > 1 || hasAttributes || isSelfClosing || /^<\//u.test(tag)) return ' ';
    return tag;
  });
  return stripped.replace(/<\/?([\p{L}][\p{L}\p{N}_.:-]*)(?:\s+[^<>]*)?$/gu, (tag, rawName) => {
    const name = String(rawName || '').toLocaleLowerCase();
    return TINY_AVA_SPEECH_MARKUP_NAMES.has(name) || name.length > 1 ? ' ' : tag;
  });
}

export function normalizeTinyAvaText(value) {
  let text = String(value || '').normalize('NFC');
  let mapped = '';
  for (const character of text) mapped += Object.prototype.hasOwnProperty.call(CHAR_MAP, character) ? CHAR_MAP[character] : character;
  // Keep ZWNJ and Arabic vowel marks: both can help the Persian G2P model disambiguate pronunciation.
  mapped = mapped
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, '')
    .replace(/[\t\f\v]+/gu, ' ')
    .replace(/\r\n?/gu, '\n')
    .replace(/\.{3,}/gu, '…')
    .replace(/-{2,}|\s-\s/gu, '—')
    .replace(/\u200c+/gu, '\u200c')
    .replace(/\s+\u200c|\u200c\s+/gu, ' ');
  return expandPersianNumbers(mapped).replace(/\s+/gu, ' ').trim();
}

function normalizePronunciationText(value) {
  return String(value || '').normalize('NFC')
    .replace(/[يى]/gu, 'ی')
    .replace(/ك/gu, 'ک')
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, '')
    .replace(/\s+/gu, ' ')
    .trim();
}

function normalizePronunciationInput(value) {
  return String(value || '').normalize('NFC')
    .replace(/[يى]/gu, 'ی')
    .replace(/ك/gu, 'ک')
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, '')
    .replace(/\r\n?/gu, '\n')
    .replace(/[\t\f\v ]+/gu, ' ')
    .replace(/ *\n */gu, '\n')
    .trim();
}

function normalizeProsodyWord(value) {
  return normalizePronunciationText(value)
    .replace(/\p{M}/gu, '')
    .replace(/\u200c/gu, '')
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
    .toLocaleLowerCase();
}

function prosodyWordTokens(value) {
  return String(value || '').split(/\s+/u)
    .map(raw => ({ raw, key: normalizeProsodyWord(raw) }))
    .filter(token => token.key);
}

function containsProsodyWordSequence(words, phrase) {
  const target = prosodyWordTokens(phrase).map(token => token.key);
  if (!target.length || target.length > words.length) return false;
  for (let index = 0; index <= words.length - target.length; index++) {
    if (target.every((word, offset) => words[index + offset].key === word)) return true;
  }
  return false;
}

const TINY_AVA_NUMBER_WORDS = new Set([
  'صفر', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه', 'ده', 'یازده', 'دوازده',
  'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده', 'بیست', 'سی', 'چهل', 'پنجاه',
  'شصت', 'هفتاد', 'هشتاد', 'نود', 'صد', 'یکصد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد',
  'هفتصد', 'هشتصد', 'نهصد', 'هزار', 'میلیون', 'میلیارد', 'تریلیون', 'کوادریلیون', 'منفی', 'ممیز',
  'اول', 'دوم', 'سوم', 'چهارم', 'پنجم', 'نیم'
].map(normalizeProsodyWord));
const TINY_AVA_PRIORITY_WORDS = new Set([
  'مهم', 'توجه', 'نکته', 'نتیجه', 'جمع‌بندی', 'خلاصه', 'ضروری', 'حتماً', 'پیشنهاد', 'توصیه',
  'مبلغ', 'هزینه', 'تاریخ', 'ساعت', 'شماره', 'تأیید', 'سررسید', 'تومان', 'ریال', 'درصد', 'دلار', 'یورو', 'به‌ویژه', 'اصل', 'اصلی'
].map(normalizeProsodyWord));
const TINY_AVA_NAME_TITLES = new Set(['آقای', 'خانم', 'جناب', 'سرکار', 'دکتر', 'مهندس', 'استاد', 'پروفسور'].map(normalizeProsodyWord));
const TINY_AVA_EMPATHY_WORDS = new Set(['متأسفم', 'متاسفم', 'تسلیت', 'دشواری', 'سختی', 'همدردی', 'درکتان', 'می‌فهمم', 'کنارتان'].map(normalizeProsodyWord));
const TINY_AVA_WARM_WORDS = new Set(['ممنون', 'ممنونم', 'ممنونید', 'متشکرم', 'متشکریم', 'سپاس', 'سپاسگزارم', 'مرسی', 'خوشحال', 'خوشحالم', 'خوشحالیم', 'خوش‌آمدید'].map(normalizeProsodyWord));
const TINY_AVA_FORMAL_WORDS = new Set(['لطفاً', 'لطفا', 'خواهشمندم', 'خواهشمند', 'احتراماً', 'احتراما', 'جناب', 'سرکار', 'بدین‌وسیله', 'استحضار', 'رسماً', 'رسمی'].map(normalizeProsodyWord));
const TINY_AVA_SURPRISE_WORDS = new Set(['عجب', 'حیرت', 'باورنکردنی', 'شگفت‌انگیز'].map(normalizeProsodyWord));
const TINY_AVA_ENTHUSIASM_WORDS = new Set(['تبریک', 'آفرین', 'مبارک', 'عالی', 'فوق‌العاده', 'موفقیت', 'درخشان'].map(normalizeProsodyWord));
const TINY_AVA_CONCERN_WORDS = new Set(['نگران', 'نگرانی', 'متأسفانه', 'متاسفانه', 'مشکل', 'خطر', 'فوری', 'بحران', 'آسیب', 'ضرر'].map(normalizeProsodyWord));
const TINY_AVA_ASSERTIVE_WORDS = new Set(['مهم', 'توجه', 'ضروری', 'حتماً', 'حتما', 'باید', 'اکیداً', 'اکیدا', 'الزامی', 'قطعاً', 'قطعا', 'تأکید'].map(normalizeProsodyWord));
const TINY_AVA_PERSUASIVE_WORDS = new Set(['پیشنهاد', 'توصیه', 'مناسب', 'مزیت', 'فایده', 'انتخاب'].map(normalizeProsodyWord));
const TINY_AVA_THOUGHTFUL_WORDS = new Set(['شاید', 'احتمالاً', 'احتمالا', 'بیایید', 'به‌نظر', 'فکر'].map(normalizeProsodyWord));
const TINY_AVA_SERIOUS_WORDS = new Set(['بحران', 'خطرناک', 'فاجعه', 'حادثه', 'هشدار', 'اخطار', 'حساس'].map(normalizeProsodyWord));
const TINY_AVA_CONVERSATIONAL_WORDS = new Set(['سلام', 'خب', 'باشه', 'راستش', 'خوش‌آمدید'].map(normalizeProsodyWord));
const TINY_AVA_REASSURANCE_PHRASES = Object.freeze([
  'نگران نباشید', 'نگران نباش', 'جای نگرانی نیست', 'خاطرتان جمع', 'با خیال راحت',
  'اطمینان می‌دهم', 'کنارتان هستیم', 'حتماً پیگیری می‌کنم'
]);
const TINY_AVA_EMPATHY_PHRASES = Object.freeze([
  'تسلیت می‌گویم', 'با شما همدردی می‌کنم', 'درکتان می‌کنم', 'درکت می‌کنم',
  'می‌فهمم چه قدر سخت', 'می‌دانم شرایط سختی', 'کنارتان هستم'
]);
const TINY_AVA_WARM_PHRASES = Object.freeze(['دوست عزیز', 'کاربر عزیز', 'ممنون از شما', 'روز خوبی داشته باشید', 'خوشحال می‌شوم']);
const TINY_AVA_NEGATED_POSITIVE_PHRASES = Object.freeze([
  'خبر خوبی نیست', 'خبر خوبی نبود', 'موفق نشدیم', 'خوشحال نیستم', 'خوشحال نیستیم', 'خوشحال نبودم',
  'عالی نیست', 'فوق‌العاده نیست', 'باورنکردنی نیست'
]);
const TINY_AVA_PERSUASIVE_PHRASES = Object.freeze(['پیشنهاد می‌کنم', 'بهتر است', 'اگر مایلید', 'می‌تواند کمک کند']);
const TINY_AVA_THOUGHTFUL_PHRASES = Object.freeze(['اجازه بدهید بررسی کنم', 'بیایید بررسی کنیم', 'به نظر می‌رسد', 'فکر می‌کنم']);
const TINY_AVA_SURPRISE_PHRASES = Object.freeze(['چه جالب', 'چه عالی', 'باورکردنی نیست']);
const TINY_AVA_ENTHUSIASM_PHRASES = Object.freeze(['چه خبر خوبی', 'خبر خوبی', 'تبریک می‌گویم', 'تبریک می‌گم', 'موفق شدیم']);
const TINY_AVA_TONE_PROFILES = Object.freeze({
  neutral: Object.freeze({ speedScale: 1, pitchShiftOffset: 0, pitchRangeScale: 1, intensityScale: 1, pauseScale: 1 }),
  empathetic: Object.freeze({ speedScale: 0.94, pitchShiftOffset: -0.02, pitchRangeScale: 0.9, intensityScale: 0.95, pauseScale: 1.18 }),
  reassuring: Object.freeze({ speedScale: 0.96, pitchShiftOffset: 0.008, pitchRangeScale: 1.04, intensityScale: 1, pauseScale: 1.16 }),
  formal: Object.freeze({ speedScale: 0.95, pitchShiftOffset: -0.015, pitchRangeScale: 0.86, intensityScale: 0.97, pauseScale: 1.2 }),
  surprised: Object.freeze({ speedScale: 1.035, pitchShiftOffset: 0.032, pitchRangeScale: 1.22, intensityScale: 1.025, pauseScale: 1.04 }),
  enthusiastic: Object.freeze({ speedScale: 1.04, pitchShiftOffset: 0.035, pitchRangeScale: 1.24, intensityScale: 1.035, pauseScale: 0.92 }),
  serious: Object.freeze({ speedScale: 0.94, pitchShiftOffset: -0.018, pitchRangeScale: 0.88, intensityScale: 0.97, pauseScale: 1.18 }),
  assertive: Object.freeze({ speedScale: 0.96, pitchShiftOffset: 0.014, pitchRangeScale: 1.14, intensityScale: 1.03, pauseScale: 1.12 }),
  persuasive: Object.freeze({ speedScale: 0.97, pitchShiftOffset: 0.012, pitchRangeScale: 1.12, intensityScale: 1.01, pauseScale: 1.1 }),
  thoughtful: Object.freeze({ speedScale: 0.94, pitchShiftOffset: -0.012, pitchRangeScale: 0.9, intensityScale: 0.97, pauseScale: 1.16 }),
  warm: Object.freeze({ speedScale: 1.025, pitchShiftOffset: 0.02, pitchRangeScale: 1.14, intensityScale: 1.025, pauseScale: 1.05 }),
  conversational: Object.freeze({ speedScale: 1.04, pitchShiftOffset: 0.018, pitchRangeScale: 1.15, intensityScale: 1.02, pauseScale: 0.94 })
});
/** Find conservative word/phrase emphasis targets from text only; never classifies a speaker's emotional state. */
function tinyAvaEmphasisWordIndexes(value, manualPhrases = []) {
  const normalized = normalizeTinyAvaText(value);
  const words = prosodyWordTokens(normalized);
  const emphasis = new Set();
  for (let index = 0; index < words.length; index++) {
    const key = words[index].key;
    if (TINY_AVA_NUMBER_WORDS.has(key) || TINY_AVA_PRIORITY_WORDS.has(key)) emphasis.add(index);
    if (!TINY_AVA_NAME_TITLES.has(key)) continue;
    let nameIndex = index + 1;
    while (nameIndex < words.length && TINY_AVA_NAME_TITLES.has(words[nameIndex].key)) nameIndex++;
    for (let offset = 0; offset < 2 && nameIndex + offset < words.length; offset++) {
      if (/[.!?؟؛;،,]$/u.test(words[nameIndex + offset - 1]?.raw || words[index].raw)) break;
      emphasis.add(nameIndex + offset);
    }
  }
  for (const phrase of manualPhrases) {
    const target = prosodyWordTokens(normalizeTinyAvaText(phrase)).map(token => token.key);
    if (!target.length || target.length > words.length) continue;
    for (let index = 0; index <= words.length - target.length; index++) {
      if (target.every((word, offset) => words[index + offset].key === word)) {
        for (let offset = 0; offset < target.length; offset++) emphasis.add(index + offset);
      }
    }
  }
  return Array.from(emphasis).sort((left, right) => left - right);
}

const TINY_AVA_FORMAL_REGISTER_WORDS = new Set([
  'خواهشمند', 'احتراماً', 'احتراما', 'بدین‌وسیله', 'استحضار', 'می‌باشد', 'می‌گردد', 'می‌نماید',
  'مقتضی', 'پیوست', 'عطف', 'جناب', 'سرکار', 'فرمایید', 'ابلاغ', 'مطابق'
].map(normalizeProsodyWord));
const TINY_AVA_FORMAL_REGISTER_PHRASES = Object.freeze([
  'با سلام و احترام', 'با سلام', 'با احترام', 'خواهشمند است', 'بدین وسیله', 'به استحضار می‌رساند',
  'در صورت صلاحدید', 'اقدام فرمایید', 'مراتب را اعلام', 'می‌باشد', 'می‌گردد'
]);
const TINY_AVA_SEMIFORMAL_REGISTER_WORDS = new Set([
  'لطفاً', 'لطفا', 'ممنونم', 'متشکرم', 'سپاس', 'پیگیری', 'درخواست', 'بفرمایید', 'می‌توانید'
].map(normalizeProsodyWord));
const TINY_AVA_SEMIFORMAL_REGISTER_PHRASES = Object.freeze([
  'اگر امکان دارد', 'در خدمت شما', 'درخواست شما', 'پیگیری می‌کنم', 'به اطلاع می‌رسانم',
  'لطفاً بفرمایید', 'لطفا بفرمایید'
]);
const TINY_AVA_COLLOQUIAL_REGISTER_WORDS = new Set([
  'خب', 'باشه', 'آره', 'راستش', 'مرسی', 'چیه', 'چطوری', 'واسه', 'ببین', 'بگو',
  'می‌خوام', 'میخوام', 'می‌تونم', 'میتونم', 'می‌تونی', 'میتونی', 'می‌شه', 'میشه',
  'نمی‌دونم', 'نمیدونم'
].map(normalizeProsodyWord));
const TINY_AVA_COLLOQUIAL_REGISTER_PHRASES = Object.freeze([
  'دمت گرم', 'چه خبر', 'چی شده', 'اگه بخوای', 'یه جورایی', 'بهت می‌گم'
]);
const TINY_AVA_NEGATION_WORDS = new Set([
  'نه', 'نیست', 'نیستم', 'نیستی', 'نیستیم', 'نیستند', 'نبود', 'نبودم', 'نبودند',
  'نشد', 'نشدیم', 'نشدند', 'نباشد', 'نباشید', 'نبودن', 'هرگز', 'اصلاً', 'اصلا'
].map(normalizeProsodyWord));
const TINY_AVA_NEGATIVE_OUTCOME_PHRASES = Object.freeze([
  'موفق نشدیم', 'موفق نشد', 'به نتیجه نرسید', 'خبر خوبی نیست', 'خبر خوبی نبود',
  'خوشحال نیستم', 'خوشحال نیستیم', 'عالی نیست', 'فوق‌العاده نیست', 'باورنکردنی نیست',
  'امکان پذیر نیست', 'امکان‌پذیر نیست', 'حل نشده است'
]);
const TINY_AVA_REGISTER_PROFILES = Object.freeze({
  neutral: Object.freeze({ speedScale: 1, pitchShiftOffset: 0, pitchRangeScale: 1, intensityScale: 1, pauseScale: 1 }),
  formal: Object.freeze({ speedScale: 0.94, pitchShiftOffset: -0.012, pitchRangeScale: 0.86, intensityScale: 0.97, pauseScale: 1.22 }),
  'semi-formal': Object.freeze({ speedScale: 0.93, pitchShiftOffset: -0.01, pitchRangeScale: 0.9, intensityScale: 1, pauseScale: 1.18 }),
  conversational: Object.freeze({ speedScale: 1.045, pitchShiftOffset: 0.018, pitchRangeScale: 1.15, intensityScale: 1.02, pauseScale: 0.92 })
});
const TINY_AVA_INTENT_PROFILES = Object.freeze({
  question: Object.freeze({ speedScale: 0.98, pitchShiftOffset: 0.045, pitchRangeScale: 1.25, intensityScale: 1, pauseScale: 1.15 }),
  answer: Object.freeze({ speedScale: 0.99, pitchShiftOffset: 0.006, pitchRangeScale: 0.96, intensityScale: 0.99, pauseScale: 1.08 }),
  reassurance: Object.freeze({ speedScale: 0.98, pitchShiftOffset: 0.008, pitchRangeScale: 1.04, intensityScale: 1, pauseScale: 1.12 }),
  empathy: Object.freeze({ speedScale: 0.97, pitchShiftOffset: -0.012, pitchRangeScale: 0.94, intensityScale: 0.98, pauseScale: 1.12 }),
  congratulation: Object.freeze({ speedScale: 1.035, pitchShiftOffset: 0.025, pitchRangeScale: 1.18, intensityScale: 1.025, pauseScale: 0.94 }),
  suggestion: Object.freeze({ speedScale: 0.99, pitchShiftOffset: 0.006, pitchRangeScale: 1.04, intensityScale: 1, pauseScale: 1.06 }),
  request: Object.freeze({ speedScale: 0.96, pitchShiftOffset: 0.006, pitchRangeScale: 0.93, intensityScale: 0.98, pauseScale: 1.16 }),
  warning: Object.freeze({ speedScale: 0.94, pitchShiftOffset: -0.016, pitchRangeScale: 1.08, intensityScale: 0.99, pauseScale: 1.18 }),
  greeting: Object.freeze({ speedScale: 1.035, pitchShiftOffset: 0.03, pitchRangeScale: 1.2, intensityScale: 1.02, pauseScale: 0.92 }),
  summary: Object.freeze({ speedScale: 0.95, pitchShiftOffset: 0, pitchRangeScale: 0.9, intensityScale: 1, pauseScale: 1.2 }),
  continuation: Object.freeze({ speedScale: 1, pitchShiftOffset: 0, pitchRangeScale: 1.02, intensityScale: 1, pauseScale: 1.02 }),
  conversation: Object.freeze({ speedScale: 1.025, pitchShiftOffset: 0.01, pitchRangeScale: 1.08, intensityScale: 1.01, pauseScale: 0.97 })
});

function hasNegationNear(words, index) {
  for (let cursor = Math.max(0, index - 2); cursor <= Math.min(words.length - 1, index + 2); cursor++) {
    if (cursor === index) continue;
    const start = Math.min(cursor, index) + 1;
    const end = Math.max(cursor, index);
    if (words.slice(start, end).some(token => /[.!?؟؛;]/u.test(token.raw))) continue;
    const key = words[cursor].key;
    if (TINY_AVA_NEGATION_WORDS.has(key) || key.startsWith('نمی') || key.startsWith('نخواهد')) return true;
  }
  return false;
}

function countWordHits(words, dictionary) {
  return words.reduce((total, token) => total + (dictionary.has(token.key) ? 1 : 0), 0);
}

function countPhraseHits(words, phrases) {
  return phrases.reduce((total, phrase) => total + (containsProsodyWordSequence(words, phrase) ? 1 : 0), 0);
}

function matchingProsodyPhrase(value, phrases) {
  const words = prosodyWordTokens(normalizeTinyAvaText(value));
  return phrases.find(phrase => containsProsodyWordSequence(words, phrase)) || '';
}

function matchingProsodyWord(value, dictionary, requireUnnegated = false) {
  const words = prosodyWordTokens(normalizeTinyAvaText(value));
  for (let index = 0; index < words.length; index++) {
    if (dictionary.has(words[index].key) && (!requireUnnegated || !hasNegationNear(words, index))) return words[index].raw;
  }
  return '';
}

function emotionEvidenceFor(value, emotion) {
  if (emotion === 'reassuring') return matchingProsodyPhrase(value, TINY_AVA_REASSURANCE_PHRASES);
  if (emotion === 'empathetic') return matchingProsodyPhrase(value, TINY_AVA_EMPATHY_PHRASES) || matchingProsodyWord(value, TINY_AVA_EMPATHY_WORDS);
  if (emotion === 'serious') return matchingProsodyPhrase(value, TINY_AVA_NEGATIVE_OUTCOME_PHRASES) ||
    matchingProsodyWord(value, TINY_AVA_CONCERN_WORDS) || matchingProsodyWord(value, TINY_AVA_SERIOUS_WORDS);
  if (emotion === 'surprised') return matchingProsodyPhrase(value, TINY_AVA_SURPRISE_PHRASES) || matchingProsodyWord(value, TINY_AVA_SURPRISE_WORDS, true);
  if (emotion === 'enthusiastic') return matchingProsodyPhrase(value, TINY_AVA_ENTHUSIASM_PHRASES) || matchingProsodyWord(value, TINY_AVA_ENTHUSIASM_WORDS, true);
  if (emotion === 'thoughtful') return matchingProsodyPhrase(value, TINY_AVA_THOUGHTFUL_PHRASES) || matchingProsodyWord(value, TINY_AVA_THOUGHTFUL_WORDS);
  if (emotion === 'warm') return matchingProsodyPhrase(value, TINY_AVA_WARM_PHRASES) || matchingProsodyWord(value, TINY_AVA_WARM_WORDS, true);
  return '';
}

function registerEvidenceFor(value, register) {
  if (register === 'formal') return matchingProsodyPhrase(value, TINY_AVA_FORMAL_REGISTER_PHRASES) ||
    matchingProsodyWord(value, TINY_AVA_FORMAL_REGISTER_WORDS);
  if (register === 'semi-formal') return matchingProsodyPhrase(value, TINY_AVA_SEMIFORMAL_REGISTER_PHRASES) ||
    matchingProsodyWord(value, TINY_AVA_SEMIFORMAL_REGISTER_WORDS);
  if (register === 'conversational') return matchingProsodyPhrase(value, TINY_AVA_COLLOQUIAL_REGISTER_PHRASES) ||
    matchingProsodyWord(value, TINY_AVA_COLLOQUIAL_REGISTER_WORDS);
  return '';
}

function classifyPersianRegister(value) {
  const text = normalizeTinyAvaText(value);
  const words = prosodyWordTokens(text);
  const formalEvidence = countWordHits(words, TINY_AVA_FORMAL_REGISTER_WORDS) + countPhraseHits(words, TINY_AVA_FORMAL_REGISTER_PHRASES) * 1.5;
  const semiFormalEvidence = countWordHits(words, TINY_AVA_SEMIFORMAL_REGISTER_WORDS) + countPhraseHits(words, TINY_AVA_SEMIFORMAL_REGISTER_PHRASES) * 1.25;
  const conversationalEvidence = countWordHits(words, TINY_AVA_COLLOQUIAL_REGISTER_WORDS) + countPhraseHits(words, TINY_AVA_COLLOQUIAL_REGISTER_PHRASES) * 1.25;
  const ranked = [
    ['formal', formalEvidence],
    ['semi-formal', semiFormalEvidence],
    ['conversational', conversationalEvidence]
  ].sort((left, right) => right[1] - left[1]);
  const [register, evidence] = ranked[0];
  if (evidence < 0.75 || (ranked[1][1] > 0 && evidence < ranked[1][1] * 1.15)) {
    return { register: 'neutral', confidence: 0, evidence: 0 };
  }
  return {
    register,
    confidence: Math.max(0.48, Math.min(0.94, 0.48 + evidence * 0.11)),
    evidence
  };
}

function contextualTinyAvaProsody(text) {
  const words = prosodyWordTokens(normalizeTinyAvaText(text));
  const hasAny = set => words.some(token => set.has(token.key));
  const hasPhrase = phrase => containsProsodyWordSequence(words, phrase);
  const hasUnnegatedAny = set => words.some((token, index) => set.has(token.key) && !hasNegationNear(words, index));
  const endsWithExclamation = /!+[^\p{L}\p{N}]*$/u.test(String(text || '').trim());
  const negatedPositive = TINY_AVA_NEGATED_POSITIVE_PHRASES.some(hasPhrase) ||
    [...TINY_AVA_WARM_WORDS, ...TINY_AVA_ENTHUSIASM_WORDS, ...TINY_AVA_SURPRISE_WORDS]
      .some(word => words.some((token, index) => token.key === word && hasNegationNear(words, index)));
  const warmCue = !negatedPositive && (hasUnnegatedAny(TINY_AVA_WARM_WORDS) || TINY_AVA_WARM_PHRASES.some(hasPhrase));
  const enthusiasticCue = !negatedPositive && (
    TINY_AVA_ENTHUSIASM_PHRASES.some(hasPhrase) ||
    (hasUnnegatedAny(TINY_AVA_ENTHUSIASM_WORDS) && (endsWithExclamation || warmCue))
  );

  let tone = 'neutral';
  let confidence = 0;
  if (TINY_AVA_REASSURANCE_PHRASES.some(hasPhrase)) {
    tone = 'reassuring'; confidence = 0.9;
  } else if (hasAny(TINY_AVA_EMPATHY_WORDS) || TINY_AVA_EMPATHY_PHRASES.some(hasPhrase)) {
    tone = 'empathetic'; confidence = 0.86;
  } else if (TINY_AVA_NEGATIVE_OUTCOME_PHRASES.some(hasPhrase)) {
    tone = 'serious'; confidence = 0.48;
  } else if (hasAny(TINY_AVA_FORMAL_WORDS) || hasPhrase('با سلام') || hasPhrase('با احترام')) {
    tone = 'formal'; confidence = 0.72;
  } else if (hasAny(TINY_AVA_CONCERN_WORDS) || hasAny(TINY_AVA_SERIOUS_WORDS)) {
    tone = 'serious'; confidence = 0.64;
  } else if (hasUnnegatedAny(TINY_AVA_ASSERTIVE_WORDS)) {
    tone = 'assertive'; confidence = 0.68;
  } else if (TINY_AVA_PERSUASIVE_PHRASES.some(hasPhrase) || hasUnnegatedAny(TINY_AVA_PERSUASIVE_WORDS)) {
    tone = 'persuasive'; confidence = 0.66;
  } else if (TINY_AVA_THOUGHTFUL_PHRASES.some(hasPhrase) || hasAny(TINY_AVA_THOUGHTFUL_WORDS)) {
    tone = 'thoughtful'; confidence = 0.64;
  } else if (!negatedPositive && (TINY_AVA_SURPRISE_PHRASES.some(hasPhrase) || hasUnnegatedAny(TINY_AVA_SURPRISE_WORDS))) {
    tone = 'surprised'; confidence = 0.68;
  } else if (enthusiasticCue) {
    tone = 'enthusiastic'; confidence = 0.72;
  } else if (warmCue) {
    tone = 'warm'; confidence = 0.64;
  } else if (hasAny(TINY_AVA_CONVERSATIONAL_WORDS)) {
    tone = 'conversational'; confidence = 0.52;
  }
  return { tone, confidence, evidence: emotionEvidenceFor(text, tone), ...TINY_AVA_TONE_PROFILES[tone] };
}

function classifyPersianIntent(value, tone, precedingIntent = '') {
  const text = normalizeTinyAvaText(value);
  const words = prosodyWordTokens(text);
  const hasAny = set => words.some(token => set.has(token.key));
  const hasPhrase = phrase => containsProsodyWordSequence(words, phrase);
  const begins = pattern => pattern.test(text.trimStart());
  const persianWordEnd = '(?=$|[\\s،؛,.!?؟])';
  if (/[?؟]\s*[\]})»”’"']*$/u.test(String(value || '').trim()) ||
      begins(new RegExp(`^(?:آیا|چرا|چگونه|چطور|کجا|کی|چه|کدام|چند|مگر|می\\s*توان(?:ید|م)?|میشه|می‌شه)${persianWordEnd}`, 'u'))) {
    return { intent: 'question', confidence: 0.9 };
  }
  if (precedingIntent === 'question' && begins(new RegExp(`^(?:بله|آری|خیر|نه|دقیقاً|درست است|حق با شماست)${persianWordEnd}`, 'u'))) {
    return { intent: 'answer', confidence: 0.76 };
  }
  if (new RegExp(`^(?:سلام|درود|صبح بخیر|عصر بخیر|وقت بخیر|خوش آمدید|خوش‌آمدید|با سلام)${persianWordEnd}`, 'u').test(text.trimStart())) {
    return { intent: 'greeting', confidence: 0.78 };
  }
  if (tone === 'reassuring') return { intent: 'reassurance', confidence: 0.82 };
  if (tone === 'empathetic') return { intent: 'empathy', confidence: 0.78 };
  const negatedPositiveCue = TINY_AVA_NEGATED_POSITIVE_PHRASES.some(hasPhrase) ||
    TINY_AVA_NEGATIVE_OUTCOME_PHRASES.some(hasPhrase) ||
    words.some((token, index) => TINY_AVA_ENTHUSIASM_WORDS.has(token.key) && hasNegationNear(words, index));
  if (!negatedPositiveCue && (TINY_AVA_ENTHUSIASM_PHRASES.some(hasPhrase) || hasAny(TINY_AVA_ENTHUSIASM_WORDS))) {
    return { intent: 'congratulation', confidence: 0.68 };
  }
  if (TINY_AVA_PERSUASIVE_PHRASES.some(hasPhrase) || words.some((token, index) => TINY_AVA_PERSUASIVE_WORDS.has(token.key) && !hasNegationNear(words, index))) {
    return { intent: 'suggestion', confidence: 0.68 };
  }
  if (['خواهشمند است', 'اقدام فرمایید', 'لطفاً بفرمایید', 'لطفا بفرمایید'].some(hasPhrase) ||
      /(?:لطفاً|لطفا|خواهشمند|بفرمایید|فرمایید|درخواست می‌کنم|درخواست دارم|ارسال کنید|بررسی کنید|نگه دارید|توجه کنید)/u.test(text)) {
    return { intent: 'request', confidence: 0.62 };
  }
  if (hasAny(TINY_AVA_CONCERN_WORDS) || TINY_AVA_NEGATIVE_OUTCOME_PHRASES.some(hasPhrase)) {
    return { intent: 'warning', confidence: 0.5 };
  }
  if (begins(/^(?:خلاصه|در نهایت|بنابراین|در نتیجه|جمع‌بندی|پس)(?=$|[\s،؛,.!?؟])/u)) {
    return { intent: 'summary', confidence: 0.7 };
  }
  if (begins(/^(?:اما|ولی|با این حال|از طرفی|همچنین|در ادامه|برای نمونه|مثلاً|مثلا)(?=$|[\s،؛,.!?؟])/u)) {
    return { intent: 'continuation', confidence: 0.55 };
  }
  if (tone === 'conversational') return { intent: 'conversation', confidence: 0.46 };
  return { intent: 'informative', confidence: 0.35 };
}

function intentEvidenceFor(value, intent) {
  const text = normalizeTinyAvaText(value);
  if (intent === 'question') {
    const queryWord = text.match(/(?:آیا|چرا|چگونه|چطور|کجا|کی|چه|کدام|چند|مگر|می\s*توان(?:ید|م)?|میشه|می‌شه)/u)?.[0];
    const lastCharacter = Array.from(String(value || '').trim()).reverse().find(character => !TINY_AVA_CLOSING_PUNCTUATION.has(character));
    return queryWord || (lastCharacter === '?' || lastCharacter === '؟' ? 'نشانهٔ پرسش' : 'ساخت پرسشی جمله');
  }
  if (intent === 'answer') return text.match(/^(?:بله|آری|خیر|نه|دقیقاً|درست است|حق با شماست)/u)?.[0] || '';
  if (intent === 'greeting') return matchingProsodyPhrase(text, ['سلام', 'درود', 'صبح بخیر', 'عصر بخیر', 'وقت بخیر', 'خوش آمدید', 'خوش‌آمدید', 'با سلام']);
  if (intent === 'reassurance') return matchingProsodyPhrase(text, TINY_AVA_REASSURANCE_PHRASES);
  if (intent === 'empathy') return matchingProsodyPhrase(text, TINY_AVA_EMPATHY_PHRASES) || matchingProsodyWord(text, TINY_AVA_EMPATHY_WORDS);
  if (intent === 'congratulation') return matchingProsodyPhrase(text, TINY_AVA_ENTHUSIASM_PHRASES) || matchingProsodyWord(text, TINY_AVA_ENTHUSIASM_WORDS, true);
  if (intent === 'suggestion') return matchingProsodyPhrase(text, TINY_AVA_PERSUASIVE_PHRASES) || matchingProsodyWord(text, TINY_AVA_PERSUASIVE_WORDS, true);
  if (intent === 'request') return text.match(/(?:لطفاً|لطفا|خواهشمند(?: است|م)?|بفرمایید|فرمایید|درخواست می‌کنم|درخواست دارم|ارسال کنید|بررسی کنید|نگه دارید|توجه کنید)/u)?.[0] || '';
  if (intent === 'warning') return matchingProsodyPhrase(text, TINY_AVA_NEGATIVE_OUTCOME_PHRASES) ||
    matchingProsodyWord(text, TINY_AVA_CONCERN_WORDS) || matchingProsodyWord(text, TINY_AVA_SERIOUS_WORDS);
  if (intent === 'summary') return text.match(/^(?:خلاصه|در نهایت|بنابراین|در نتیجه|جمع‌بندی|پس)/u)?.[0] || '';
  if (intent === 'continuation') return text.match(/^(?:اما|ولی|با این حال|از طرفی|همچنین|در ادامه|برای نمونه|مثلاً|مثلا)/u)?.[0] || '';
  if (intent === 'conversation') return matchingProsodyWord(text, TINY_AVA_CONVERSATIONAL_WORDS);
  return '';
}

function contextualToneFromNeighbors(currentTone, contextBefore, contextAfter, text) {
  if (currentTone !== 'neutral') return { tone: 'neutral', confidence: 0, evidence: [] };
  const previous = contextBefore ? contextualTinyAvaProsody(contextBefore) : null;
  const next = contextAfter ? contextualTinyAvaProsody(contextAfter) : null;
  const strong = profile => profile && profile.tone !== 'neutral' && profile.confidence >= 0.58;
  if (strong(previous) && strong(next) && previous.tone === next.tone) {
    return {
      tone: previous.tone,
      confidence: Math.min(previous.confidence, next.confidence) * 0.65,
      evidence: [contextBefore, contextAfter].filter(Boolean).map(value => `بافت هم‌لحن: ${String(value).slice(0, 100)}`)
    };
  }
  const continuation = /^(?:و|همچنین|در ادامه|از این رو|بنابراین|پس|اما|ولی|با این حال|این موضوع|چنین|همین طور)(?=$|[\s،؛,.!?؟])/u.test(String(text || '').trimStart());
  if (continuation && strong(previous)) {
    return {
      tone: previous.tone,
      confidence: previous.confidence * 0.45,
      evidence: [`پیوستگی با جملهٔ قبل: ${String(contextBefore).slice(0, 100)}`]
    };
  }
  return { tone: 'neutral', confidence: 0, evidence: [] };
}

function tinyAvaTerminalProsody(text) {
  const value = String(text || '').trimEnd();
  const last = Array.from(value).reverse().find(character => !TINY_AVA_CLOSING_PUNCTUATION.has(character)) || '';
  if (last === '?' || last === '؟') return { speedScale: 0.985, pitchShiftOffset: 0.018, pitchRangeScale: 1.08, intensityScale: 1, pauseScale: 1.04 };
  if (last === '!') return { speedScale: 1.015, pitchShiftOffset: 0.016, pitchRangeScale: 1.08, intensityScale: 1.015, pauseScale: 0.98 };
  if (last === '…') return { speedScale: 0.94, pitchShiftOffset: -0.014, pitchRangeScale: 0.95, intensityScale: 0.985, pauseScale: 1.1 };
  if (last === '.' || last === '؛' || last === ';') return { speedScale: 1, pitchShiftOffset: 0, pitchRangeScale: 1, intensityScale: 1, pauseScale: 1 };
  return { speedScale: 1, pitchShiftOffset: 0, pitchRangeScale: 1, intensityScale: 1, pauseScale: 1 };
}

function tinyAvaSentenceLengthProsody(text) {
  const wordCount = prosodyWordTokens(normalizeTinyAvaText(text)).length;
  if (wordCount >= 24) return { speedScale: 0.98, pitchRangeScale: 0.98, pauseScale: 1.04 };
  if (wordCount > 0 && wordCount <= 4) return { speedScale: 1.01, pitchRangeScale: 1, pauseScale: 0.99 };
  return { speedScale: 1, pitchRangeScale: 1, pauseScale: 1 };
}

const PERSIAN_SPEECH_TAG_VALUES = Object.freeze({
  emotion: new Set(['empathetic', 'reassuring', 'surprised', 'enthusiastic', 'thoughtful', 'serious', 'warm']),
  register: new Set(['formal', 'semi-formal', 'conversational']),
  intent: new Set(['question', 'answer', 'greeting', 'reassurance', 'empathy', 'congratulation', 'suggestion', 'request', 'warning', 'summary', 'continuation', 'conversation'])
});

function normalizeTagEvidence(value) {
  return Array.from(Array.isArray(value) ? value : [value])
    .filter(item => typeof item === 'string' && item.trim())
    .map(item => item.trim().slice(0, 120))
    .slice(0, 2);
}

function createPersianSpeechTags({
  emotion, confidence, emotionEvidence,
  register, registerConfidence, registerEvidence,
  intent, intentConfidence, intentEvidence
}) {
  const tags = [];
  if (PERSIAN_SPEECH_TAG_VALUES.emotion.has(emotion) && confidence >= 0.52) {
    tags.push({ type: 'emotion', value: emotion, confidence: Math.max(0, Math.min(1, confidence)), evidence: normalizeTagEvidence(emotionEvidence) });
  }
  if (PERSIAN_SPEECH_TAG_VALUES.register.has(register) && registerConfidence >= 0.4) {
    tags.push({ type: 'register', value: register, confidence: Math.max(0, Math.min(1, registerConfidence)), evidence: normalizeTagEvidence(registerEvidence) });
  }
  if (PERSIAN_SPEECH_TAG_VALUES.intent.has(intent) && intentConfidence >= 0.48) {
    tags.push({ type: 'intent', value: intent, confidence: Math.max(0, Math.min(1, intentConfidence)), evidence: normalizeTagEvidence(intentEvidence) });
  }
  return tags;
}

const PERSIAN_SPEECH_TAG_THRESHOLDS = Object.freeze({ emotion: 0.52, register: 0.4, intent: 0.48 });
const PERSIAN_SPEECH_TAG_WEIGHTS = Object.freeze({ emotion: 0.8, register: 0.72, intent: 0.7 });

/** Convert the exact allowlisted analysis tags into conservative engine controls. */
export function resolvePersianSpeechTagControls(tags = []) {
  const controls = { speedScale: 1, pitchShiftOffset: 0, pitchRangeScale: 1, intensityScale: 1, pauseScale: 1 };
  const profileByType = {
    emotion: TINY_AVA_TONE_PROFILES,
    register: TINY_AVA_REGISTER_PROFILES,
    intent: TINY_AVA_INTENT_PROFILES
  };
  const strongestByType = new Map();
  for (const tag of Array.from(tags || [])) {
    if (!tag || !PERSIAN_SPEECH_TAG_VALUES[tag.type]?.has(tag.value)) continue;
    const confidence = Number(tag.confidence);
    if (!Number.isFinite(confidence) || confidence < PERSIAN_SPEECH_TAG_THRESHOLDS[tag.type]) continue;
    const boundedConfidence = Math.max(0, Math.min(1, confidence));
    const previous = strongestByType.get(tag.type);
    if (!previous || boundedConfidence > previous.confidence) strongestByType.set(tag.type, { ...tag, confidence: boundedConfidence });
  }
  for (const [type, tag] of strongestByType) {
    const profile = profileByType[type][tag.value];
    if (!profile) continue;
    const weight = Math.min(1, tag.confidence * PERSIAN_SPEECH_TAG_WEIGHTS[type]);
    controls.speedScale *= Math.pow(profile.speedScale, weight);
    controls.pitchShiftOffset += profile.pitchShiftOffset * weight;
    controls.pitchRangeScale *= Math.pow(profile.pitchRangeScale, weight);
    controls.intensityScale *= Math.pow(profile.intensityScale, weight);
    controls.pauseScale *= Math.pow(profile.pauseScale, weight);
  }
  controls.speedScale = Math.max(0.88, Math.min(1.12, controls.speedScale));
  controls.pitchShiftOffset = Math.max(-0.1, Math.min(0.1, controls.pitchShiftOffset));
  controls.pitchRangeScale = Math.max(0.82, Math.min(1.25, controls.pitchRangeScale));
  controls.intensityScale = Math.max(0.92, Math.min(1.08, controls.intensityScale));
  controls.pauseScale = Math.max(0.78, Math.min(1.3, controls.pauseScale));
  return controls;
}

/** Parse only the local director's allowlisted [[type:value]] inline tags. */
export function parsePersianSpeechTagMarkup(value, confidence = 0.72) {
  const tags = [];
  const requestedConfidence = Number(confidence);
  const defaultConfidence = Number.isFinite(requestedConfidence)
    ? Math.max(0, Math.min(1, requestedConfidence))
    : 0.72;
  for (const match of String(value || '').matchAll(/\[\[(emotion|register|intent)\s*:\s*([^\]]+)\]\]/giu)) {
    const type = match[1].toLowerCase();
    const tagValue = match[2].trim().toLowerCase();
    if (PERSIAN_SPEECH_TAG_VALUES[type]?.has(tagValue)) tags.push({ type, value: tagValue, confidence: defaultConfidence });
  }
  return tags;
}

/** Serialize only this director's allowlisted control tags; tags are never spoken as text. */
export function formatPersianSpeechTagMarkup(tags = []) {
  return Array.from(tags || []).filter(tag => tag && PERSIAN_SPEECH_TAG_VALUES[tag.type]?.has(tag.value))
    .map(tag => `[[${tag.type}:${tag.value}]]`).join('');
}

/** Conservative, text-only direction: it describes delivery but never rewrites the spoken words. */
export function analyzePersianDeliveryProsody(value, {
  includeContext = true,
  contextBefore = '',
  contextAfter = '',
  documentRegister = '',
  registerSource = 'local',
  precedingIntent = ''
} = {}) {
  const text = String(value || '');
  const context = includeContext
    ? contextualTinyAvaProsody(text)
    : { tone: 'neutral', confidence: 0, ...TINY_AVA_TONE_PROFILES.neutral };
  const terminal = tinyAvaTerminalProsody(text);
  const length = tinyAvaSentenceLengthProsody(text);
  const localRegister = includeContext ? classifyPersianRegister(text) : { register: 'neutral', confidence: 0, evidence: 0 };
  let register = localRegister.register;
  let registerConfidence = localRegister.confidence;
  let detectedRegisterSource = register === 'neutral' ? 'none' : 'sentence';
  if (includeContext && register === 'neutral' && ['formal', 'semi-formal', 'conversational'].includes(documentRegister)) {
    register = documentRegister;
    registerConfidence = registerSource === 'paragraph' ? 0.46 : 0.36;
    detectedRegisterSource = registerSource;
  }
  const intent = includeContext
    ? classifyPersianIntent(text, context.tone, precedingIntent)
    : { intent: 'informative', confidence: 0 };
  const contextualTone = includeContext
    ? contextualToneFromNeighbors(context.tone, contextBefore, contextAfter, text)
    : { tone: 'neutral', confidence: 0 };
  const emotionSource = context.tone !== 'neutral'
    ? { tone: context.tone, confidence: context.confidence, evidence: context.evidence }
    : contextualTone;
  const emotion = PERSIAN_SPEECH_TAG_VALUES.emotion.has(emotionSource.tone) ? emotionSource.tone : 'neutral';
  let registerEvidence = registerEvidenceFor(text, register);
  if (!registerEvidence && detectedRegisterSource !== 'sentence') {
    const contextualRegisterText = [contextBefore, contextAfter].find(candidate => registerEvidenceFor(candidate, register));
    const phrase = contextualRegisterText ? registerEvidenceFor(contextualRegisterText, register) : '';
    registerEvidence = phrase ? `بافت ${detectedRegisterSource}: ${phrase}` : `سبک غالب در بافت ${detectedRegisterSource}`;
  }
  const emotionEvidence = emotionSource.evidence || emotionEvidenceFor(text, emotion);
  const intentEvidence = intentEvidenceFor(text, intent.intent);
  const tags = createPersianSpeechTags({
    emotion,
    confidence: emotionSource.confidence,
    emotionEvidence,
    register,
    registerConfidence,
    registerEvidence,
    intent: intent.intent,
    intentConfidence: intent.confidence,
    intentEvidence
  });
  const tagControls = resolvePersianSpeechTagControls(tags);
  const combined = {
    speedScale: terminal.speedScale * length.speedScale * tagControls.speedScale,
    pitchShiftOffset: terminal.pitchShiftOffset + tagControls.pitchShiftOffset,
    pitchRangeScale: terminal.pitchRangeScale * length.pitchRangeScale * tagControls.pitchRangeScale,
    intensityScale: terminal.intensityScale * tagControls.intensityScale,
    pauseScale: terminal.pauseScale * length.pauseScale * tagControls.pauseScale
  };
  return {
    tone: context.tone,
    emotion,
    confidence: context.confidence,
    contextualTone: contextualTone.tone,
    contextConfidence: contextualTone.confidence,
    register,
    registerConfidence,
    registerSource: detectedRegisterSource,
    intent: intent.intent,
    intentConfidence: intent.confidence,
    tags,
    tagMarkup: formatPersianSpeechTagMarkup(tags),
    tagControls,
    emphasisWordIndexes: includeContext ? tinyAvaEmphasisWordIndexes(text) : [],
    speedScale: combined.speedScale,
    pitchShiftOffset: combined.pitchShiftOffset,
    pitchRangeScale: combined.pitchRangeScale,
    intensityScale: combined.intensityScale,
    pauseScale: combined.pauseScale
  };
}

function dominantRegister(profiles) {
  const totals = new Map();
  for (const profile of profiles) {
    if (!profile || !['formal', 'semi-formal', 'conversational'].includes(profile.register)) continue;
    totals.set(profile.register, (totals.get(profile.register) || 0) + Math.max(0.5, Number(profile.evidence) || 0.5));
  }
  const ranked = Array.from(totals.entries()).sort((left, right) => right[1] - left[1]);
  const total = ranked.reduce((sum, entry) => sum + entry[1], 0);
  if (!ranked.length || ranked[0][1] < 1.8 || ranked[0][1] / total < 0.55) return '';
  return ranked[0][0];
}

/** Analyze whole-text/neighbor context and return one tag/prosody record per source sentence group. */
export function analyzePersianDeliverySequence(sentences) {
  const sourceItems = Array.from(sentences || [], rawValue => {
    const item = rawValue && typeof rawValue === 'object' ? rawValue : null;
    return {
      text: String(item ? item.text || '' : rawValue || ''),
      analysisText: item && typeof item.analysisText === 'string' ? item.analysisText : null,
      sentenceGroupId: item && item.sentenceGroupId !== undefined ? item.sentenceGroupId : null,
      paragraphBreakBefore: !!(item && item.paragraphBreakBefore)
    };
  });
  if (!sourceItems.length) return [];
  const items = [];
  const sourceToLogical = [];
  for (const item of sourceItems) {
    const previous = items[items.length - 1];
    const sameSentenceGroup = item.sentenceGroupId !== null && previous &&
      previous.sentenceGroupId === item.sentenceGroupId && !item.paragraphBreakBefore;
    if (sameSentenceGroup) {
      sourceToLogical.push(items.length - 1);
      continue;
    }
    items.push({
      text: item.analysisText === null ? item.text : item.analysisText,
      sentenceGroupId: item.sentenceGroupId,
      paragraphBreakBefore: item.paragraphBreakBefore
    });
    sourceToLogical.push(items.length - 1);
  }

  const paragraphIds = [];
  let paragraphId = 0;
  items.forEach((item, index) => {
    if (index > 0 && item.paragraphBreakBefore) paragraphId++;
    paragraphIds.push(paragraphId);
  });
  const localRegisters = items.map(item => classifyPersianRegister(item.text));
  const documentRegister = dominantRegister(localRegisters);
  const paragraphRegisters = new Map();
  for (const id of new Set(paragraphIds)) {
    const indexes = paragraphIds.map((candidate, index) => candidate === id ? index : -1).filter(index => index >= 0);
    paragraphRegisters.set(id, dominantRegister(indexes.map(index => localRegisters[index])));
  }
  const analyses = items.map((item, index) => {
    const previousIndex = index > 0 && paragraphIds[index - 1] === paragraphIds[index] ? index - 1 : -1;
    const nextIndex = index + 1 < items.length && paragraphIds[index + 1] === paragraphIds[index] ? index + 1 : -1;
    const register = paragraphRegisters.get(paragraphIds[index]) || documentRegister;
    const registerSource = paragraphRegisters.get(paragraphIds[index]) ? 'paragraph' : 'document';
    const preceding = previousIndex >= 0 ? items[previousIndex].text : '';
    const following = nextIndex >= 0 ? items[nextIndex].text : '';
    const previousAnalysis = previousIndex >= 0 ? analyzePersianDeliveryProsody(preceding) : null;
    return analyzePersianDeliveryProsody(item.text, {
      contextBefore: preceding,
      contextAfter: following,
      documentRegister: register,
      registerSource,
      precedingIntent: previousAnalysis ? previousAnalysis.intent : ''
    });
  });

  return sourceToLogical.map(index => analyses[index]);
}

/** Match the modest sentence gaps used by the bundled Piper/eSpeak engines. */
function persianSentencePauseMs(value) {
  const punctuation = String(value || '').trimEnd().replace(/["')\]»”’}]+$/u, '').trimEnd().match(/[.!?؟…؛;]+$/u)?.[0] || '';
  let pause = 0;
  for (const mark of punctuation) {
    if (mark === '?' || mark === '؟') pause = Math.max(pause, 250);
    else if (mark === '!') pause = Math.max(pause, 210);
    else if (mark === '…') pause = Math.max(pause, 360);
    else if (mark === '.' || mark === '؛' || mark === ';') pause = Math.max(pause, 180);
  }
  return pause;
}

/** Split unchanged source text for engines that need one inference call per sentence. */
export function segmentPersianDeliveryText(value, maxChars = 260) {
  const limit = Math.max(48, Math.min(8000, Math.trunc(Number(maxChars) || 260)));
  const source = String(value || '').replace(/\r\n?/gu, '\n').trim();
  if (!source) return [];
  const paragraphs = source.split(/\n[ \t]*\n+/u);
  const chunks = [];
  const terminal = new Set(['.', '!', '?', '؟', '…', '؛', ';']);
  const closing = new Set(['"', "'", ')', ']', '}', '»', '”', '’']);
  let nextSentenceGroupId = 0;

  const appendBounded = (value, pauseAfterMs = 0, sentenceGroupId = nextSentenceGroupId++) => {
    const sentence = String(value || '').trim();
    if (!sentence) return;
    const words = sentence.match(/\S+/gu) || [];
    let fragment = '';
    const push = (text, pause) => chunks.push({
      text,
      pauseAfterMs: Math.max(0, Math.min(2600, Math.round(Number(pause) || 0))),
      analysisText: sentence,
      sentenceGroupId
    });
    const flush = pause => {
      if (!fragment) return;
      push(fragment, pause);
      fragment = '';
    };
    for (const word of words) {
      if (fragment && `${fragment} ${word}`.length > limit) flush(30);
      if (!fragment && word.length > limit) {
        const characters = Array.from(word);
        for (let offset = 0; offset < characters.length; offset += limit) {
          const part = characters.slice(offset, offset + limit).join('');
          const finalPart = offset + limit >= characters.length;
          push(part, finalPart ? pauseAfterMs : 30);
        }
        continue;
      }
      fragment = fragment ? `${fragment} ${word}` : word;
    }
    if (fragment) flush(pauseAfterMs);
  };

  let pendingParagraphBoundary = false;
  paragraphs.forEach((paragraph, paragraphIndex) => {
    const firstChunkIndex = chunks.length;
    paragraph.split('\n').forEach(line => {
      let start = 0;
      for (let index = 0; index < line.length; index++) {
        if (!terminal.has(line[index])) continue;
        let end = index + 1;
        while (end < line.length && terminal.has(line[end])) end++;
        while (end < line.length && closing.has(line[end])) end++;
        if (end < line.length && !/\s/u.test(line[end])) continue;
        const sentence = line.slice(start, end);
        appendBounded(sentence, persianSentencePauseMs(sentence));
        while (end < line.length && /\s/u.test(line[end])) end++;
        start = end;
        index = start - 1;
      }
      appendBounded(line.slice(start));
    });
    if (chunks.length > firstChunkIndex) {
      if (pendingParagraphBoundary) chunks[firstChunkIndex].paragraphBreakBefore = true;
      pendingParagraphBoundary = paragraphIndex < paragraphs.length - 1;
      if (pendingParagraphBoundary) {
        const last = chunks[chunks.length - 1];
        last.pauseAfterMs = Math.max(last.pauseAfterMs, 610);
      }
    } else if (paragraphIndex < paragraphs.length - 1) {
      pendingParagraphBoundary = true;
    }
  });
  return chunks;
}

function speechAnalysisSourceText(value) {
  return stripSpeechMarkupTags(String(value || '')
    .replace(/\[\[(?:تأکید|emphasis|کشیده|stretch)\s*:\s*([\s\S]*?)\]\]/giu, '$1')
    .replace(/\[\[(آه|اوه|هوم)\]\]/gu, '$1')
    .replace(/\[\[sigh\]\]/giu, 'آه')
    .replace(/\[\[[\s\S]*?\]\]/gu, ' ')
    .replace(/\[\[[\s\S]*$/gu, ' '));
}

/**
 * Build the local speech-director plan. Original input is retained unchanged;
 * numbers/cues are normalized only in `spokenText`, and allowlisted direction
 * tags are attached to sentence records instead of being sent to phonemizers.
 */
export function analyzePersianSpeechText(value, maxChars = 260) {
  const originalText = String(value || '');
  const cleanedText = speechAnalysisSourceText(originalText);
  const spokenText = expandPersianNumbers(cleanedText);
  const segmentationText = spokenText.replace(/\r\n?/gu, '\n')
    .split(/\n[ \t]*\n+/u)
    .map(paragraph => paragraph.replace(/\n+/gu, ' '))
    .join('\n\n');
  const chunks = segmentPersianDeliveryText(segmentationText, maxChars);
  const profiles = analyzePersianDeliverySequence(chunks);
  const segments = chunks.map((chunk, index) => {
    const prosody = profiles[index] || analyzePersianDeliveryProsody(chunk.analysisText || chunk.text);
    const tags = Array.isArray(prosody.tags) ? prosody.tags : [];
    return {
      text: chunk.text,
      sentenceText: chunk.analysisText || chunk.text,
      pauseAfterMs: chunk.pauseAfterMs,
      paragraphBreakBefore: !!chunk.paragraphBreakBefore,
      sentenceGroupId: chunk.sentenceGroupId,
      tags,
      tagMarkup: formatPersianSpeechTagMarkup(tags),
      prosody
    };
  });
  const seenGroups = new Set();
  let taggedText = '';
  segments.forEach((segment, index) => {
    const groupId = segment.sentenceGroupId === undefined ? `sentence-${index}` : segment.sentenceGroupId;
    const firstInGroup = !seenGroups.has(groupId);
    seenGroups.add(groupId);
    if (index) taggedText += segment.paragraphBreakBefore ? '\n\n' : ' ';
    if (firstInGroup && segment.tagMarkup) taggedText += `${segment.tagMarkup} `;
    taggedText += segment.text;
  });
  return {
    mode: 'local-text-rules',
    originalText,
    spokenText,
    taggedText,
    segments,
    tags: Array.from(new Map(segments.flatMap(segment => segment.tags).map(tag => [`${tag.type}:${tag.value}`, tag])).values())
  };
}

/** Parse local, user-edited `word = preferred pronunciation` entries. This is a pronunciation dictionary, not model fine-tuning. */
export function parsePersianPronunciationLexicon(value, maxEntries = 64) {
  const entries = new Map();
  const limit = Math.max(1, Math.min(128, Math.trunc(Number(maxEntries) || 64)));
  for (const rawLine of String(value || '').split(/\r?\n/u)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const separator = line.match(/^(.*?)\s*(?:=>|→|=)\s*(.+)$/u);
    if (!separator) continue;
    const source = normalizePronunciationText(separator[1]);
    const spoken = normalizePronunciationText(separator[2]);
    if (!source || !spoken || source.length > 80 || spoken.length > 120 || /\[\[|\]\]/u.test(spoken)) continue;
    entries.set(source, spoken);
    if (entries.size >= limit) break;
  }
  return Array.from(entries, ([source, spoken]) => ({ source, spoken }))
    .sort((left, right) => right.source.length - left.source.length);
}

/** Apply user-approved pronunciation substitutions locally, without editing model weights or activating inline cues. */
export function applyPersianPronunciationLexicon(value, entries = []) {
  const text = normalizePronunciationInput(value);
  const safeEntries = Array.from(entries || []).filter(entry => entry && typeof entry.source === 'string' && typeof entry.spoken === 'string')
    .map(entry => ({ source: normalizePronunciationText(entry.source), spoken: normalizePronunciationText(entry.spoken) }))
    .filter(entry => entry.source && entry.spoken && !/[\[\]]/u.test(entry.spoken))
    .sort((left, right) => right.source.length - left.source.length);
  if (!safeEntries.length || !text) return text;

  const escapePattern = value => value.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
  const pattern = safeEntries.map(entry => escapePattern(entry.source).replace(/\s+/gu, '\\s+')).join('|');
  const lookup = new Map(safeEntries.map(entry => [entry.source.toLocaleLowerCase(), entry.spoken]));
  const matcher = new RegExp(`(^|[^\\p{L}\\p{N}\\u200c])(${pattern})(?=$|[^\\p{L}\\p{N}\\u200c])`, 'giu');
  let output = '';
  let cursor = 0;
  const cues = /\[\[[\s\S]*?\]\]/gu;
  let cue;
  const applyEntries = segment => segment.replace(matcher, (_match, boundary, spokenSource) =>
    `${boundary}${lookup.get(normalizePronunciationText(spokenSource).toLocaleLowerCase()) || spokenSource}`);
  while ((cue = cues.exec(text))) {
    const emphasisCue = cue[0].match(/^(\[\[(?:تأکید|emphasis)\s*:\s*)([\s\S]*?)(\]\])$/iu);
    const preservedCue = emphasisCue
      ? `${emphasisCue[1]}${applyEntries(emphasisCue[2])}${emphasisCue[3]}`
      : cue[0];
    output += applyEntries(text.slice(cursor, cue.index)) + preservedCue;
    cursor = cue.index + cue[0].length;
  }
  return output + applyEntries(text.slice(cursor));
}

const TINY_AVA_PAUSE_AFTER_SENTENCE = Object.freeze({
  '.': 330, '!': 365, '?': 390, '؟': 390, '…': 540, ';': 250
});
const TINY_AVA_CLOSING_PUNCTUATION = new Set(['"', "'", ')', ']', '}', '»', '”', '’']);

function tinyAvaSegment(text, pauseAfterMs, options) {
  return {
    type: 'speech',
    text,
    pauseAfterMs: Math.max(0, Math.round(Number(pauseAfterMs) || 0)),
    pauseBeforeMs: 0,
    speedScale: Number(options.speedScale) || 1,
    pitchShiftOffset: Number(options.pitchShiftOffset) || 0,
    pitchRangeScale: Number(options.pitchRangeScale) || 1,
    intensityScale: Number(options.intensityScale) || 1,
    pauseScale: Number(options.pauseScale) || 1,
    tone: typeof options.tone === 'string' ? options.tone : 'neutral',
    emotion: typeof options.emotion === 'string' ? options.emotion : 'neutral',
    register: typeof options.register === 'string' ? options.register : 'neutral',
    intent: typeof options.intent === 'string' ? options.intent : 'informative',
    tags: Array.isArray(options.tags) ? options.tags : [],
    tagMarkup: typeof options.tagMarkup === 'string' ? options.tagMarkup : '',
    emphasisWordIndexes: Array.isArray(options.emphasisWordIndexes) ? options.emphasisWordIndexes : []
  };
}

function appendBoundedTinyAvaSegment(output, rawText, pauseAfterMs, options, maxChars, manualEmphasisPhrases = []) {
  const text = String(rawText || '').trim();
  if (!text) return;
  const append = (part, pause) => {
    const segmentOptions = {
      ...options,
      emphasisWordIndexes: tinyAvaEmphasisWordIndexes(part, manualEmphasisPhrases)
    };
    output.push(tinyAvaSegment(part, pause, segmentOptions));
  };
  if (text.length <= maxChars) {
    append(text, pauseAfterMs);
    return;
  }
  const words = text.match(/\S+/gu) || [];
  let fragment = '';
  const flush = pause => {
    const part = fragment.trim();
    if (!part) return;
    append(part, pause);
    fragment = '';
  };
  for (const word of words) {
    if (fragment && `${fragment} ${word}`.length > maxChars) flush(30);
    if (!fragment && word.length > maxChars) {
      // Extremely long unspaced text is split to keep G2P/ONNX input bounded.
      const characters = Array.from(word);
      for (let offset = 0; offset < characters.length; offset += maxChars) {
        const part = characters.slice(offset, offset + maxChars).join('');
        const finalPart = offset + maxChars >= characters.length;
        append(part, finalPart ? pauseAfterMs : 30);
      }
      continue;
    }
    fragment = fragment ? `${fragment} ${word}` : word;
  }
  if (fragment) append(fragment.trim(), pauseAfterMs);
}

function splitTinyAvaLine(value, options, maxChars, autoTextProsody, manualEmphasisPhrases) {
  const line = normalizeTinyAvaText(value);
  if (!line) return [];
  const sentences = [];
  let buffer = '';
  for (let index = 0; index < line.length; index++) {
    const character = line[index];
    buffer += character;
    if (!Object.prototype.hasOwnProperty.call(TINY_AVA_PAUSE_AFTER_SENTENCE, character)) continue;
    let pauseAfterMs = TINY_AVA_PAUSE_AFTER_SENTENCE[character];
    let next = index + 1;
    while (next < line.length && Object.prototype.hasOwnProperty.call(TINY_AVA_PAUSE_AFTER_SENTENCE, line[next])) {
      buffer += line[next];
      pauseAfterMs = Math.max(pauseAfterMs, TINY_AVA_PAUSE_AFTER_SENTENCE[line[next]]);
      next++;
    }
    while (next < line.length && TINY_AVA_CLOSING_PUNCTUATION.has(line[next])) {
      buffer += line[next];
      next++;
    }
    sentences.push({ text: buffer, pauseAfterMs });
    buffer = '';
    index = next - 1;
  }
  if (buffer.trim()) sentences.push({ text: buffer, pauseAfterMs: 0 });
  if (!sentences.length) return [];
  const hasSpeechPlan = Array.isArray(options.directionGroups) && options.directionGroups.length > 0;
  const profiles = autoTextProsody && !hasSpeechPlan
    ? analyzePersianDeliverySequence(sentences)
    : null;
  const output = [];
  sentences.forEach((sentence, index) => {
    const directionIndex = options.directionState ? options.directionState.index : -1;
    const direction = directionIndex >= 0 ? options.directionGroups[directionIndex] : null;
    const prosody = profiles ? profiles[index] : null;
    const directionTags = direction && Array.isArray(direction.tags) ? direction.tags : null;
    const sentenceTags = directionTags || (prosody && Array.isArray(prosody.tags) ? prosody.tags : []);
    const sentenceOptions = {
      ...options,
      speedScale: Number(options.speedScale) || 1,
      pitchShiftOffset: Number(options.pitchShiftOffset) || 0,
      pitchRangeScale: Number(options.pitchRangeScale) || 1,
      intensityScale: Number(options.intensityScale) || 1,
      pauseScale: Number(options.pauseScale) || 1,
      tone: direction
        ? (sentenceTags.find(tag => tag.type === 'emotion')?.value || 'neutral')
        : prosody ? prosody.tone : 'neutral',
      emotion: sentenceTags.find(tag => tag.type === 'emotion')?.value || 'neutral',
      register: sentenceTags.find(tag => tag.type === 'register')?.value || 'neutral',
      intent: sentenceTags.find(tag => tag.type === 'intent')?.value || 'informative',
      tags: sentenceTags,
      tagMarkup: direction && direction.tagMarkup || formatPersianSpeechTagMarkup(sentenceTags)
    };
    appendBoundedTinyAvaSegment(output, sentence.text, sentence.pauseAfterMs, sentenceOptions, maxChars, manualEmphasisPhrases);
    const sentenceEnd = Array.from(sentence.text.trim()).reverse().find(character => !TINY_AVA_CLOSING_PUNCTUATION.has(character));
    const sentenceHasTerminal = '.!?؟…;'.includes(sentenceEnd || '');
    if (options.directionState && sentenceHasTerminal) options.directionState.index++;
  });
  return output;
}

function splitTinyAvaPlainText(value, options, maxChars, autoTextProsody, manualEmphasisPhrases) {
  const paragraphs = String(value || '').replace(/\r\n?/gu, '\n').split(/\n[ \t]*\n+/u);
  const output = [];
  for (let index = 0; index < paragraphs.length; index++) {
    const paragraph = paragraphs[index].replace(/\n+/gu, ' ');
    const directionIndexBefore = options.directionState ? options.directionState.index : -1;
    const paragraphSegments = splitTinyAvaLine(paragraph, options, maxChars, autoTextProsody, manualEmphasisPhrases);
    if (!paragraphSegments.length) continue;
    const hasFollowingParagraph = paragraphs.slice(index + 1).some(block => block.trim());
    if (hasFollowingParagraph) {
      const last = paragraphSegments[paragraphSegments.length - 1];
      last.pauseAfterMs = Math.max(last.pauseAfterMs, 610);
      if (options.directionState && options.directionState.index === directionIndexBefore) options.directionState.index++;
    }
    output.push(...paragraphSegments);
  }
  return output;
}

/** Parse punctuation timing, conservative text prosody, emphasis, and optional inline cues for local tiny-ava output. */
export function segmentTinyAvaText(value, maxChars = 180, prosodyOptions = {}) {
  const limit = Math.max(48, Math.min(360, Math.trunc(Number(maxChars) || 180)));
  const settings = prosodyOptions && typeof prosodyOptions === 'object' ? prosodyOptions : {};
  const autoTextProsody = settings.autoTextProsody !== false;
  const rawSpeechPlan = Array.isArray(settings.speechPlan)
    ? settings.speechPlan
    : settings.speechPlan && Array.isArray(settings.speechPlan.segments) ? settings.speechPlan.segments : [];
  const directionGroups = [];
  const groupIndexes = new Map();
  rawSpeechPlan.forEach((segment, index) => {
    const groupId = segment && segment.sentenceGroupId !== undefined ? segment.sentenceGroupId : `sentence-${index}`;
    let groupIndex = groupIndexes.get(groupId);
    if (groupIndex === undefined) {
      groupIndex = directionGroups.length;
      groupIndexes.set(groupId, groupIndex);
      directionGroups.push({ tags: Array.isArray(segment && segment.tags) ? segment.tags : [], tagMarkup: segment && segment.tagMarkup || '' });
    }
  });
  const directionOptions = directionGroups.length
    ? { ...settings, directionGroups, directionState: { index: 0 } }
    : settings;
  const manualEmphasisPhrases = [];
  const sourceText = stripSpeechMarkupTags(value)
    .replace(/\[\[(?:تأکید|emphasis)\s*:\s*([\s\S]*?)\]\]/giu, (_cue, phrase) => {
      if (String(phrase || '').trim()) manualEmphasisPhrases.push(String(phrase).trim());
      return phrase;
    })
    .replace(/\[\[([\s\S]*?)\]\]/gu, (marker, rawCue) => {
      const cue = String(rawCue || '').trim().toLowerCase();
      const supported = [
        'مکث کوتاه', 'pause:short', 'مکث', 'pause', 'مکث بلند', 'pause:long',
        'نفس', 'مکث تنفسی', 'breath', 'آه', 'اوه', 'هوم', 'sigh'
      ].includes(cue) || /^(?:کشیده|stretch)\s*:/iu.test(cue);
      return supported ? marker : '';
    })
    .replace(/\[\[(?:(?!\]\])[\s\S])*$/gu, '');
  const output = [];
  let pendingLeadingPause = 0;
  let cursor = 0;
  const appendSpeech = (text, options = {}) => {
    const segments = splitTinyAvaPlainText(text, { ...directionOptions, ...options }, limit, autoTextProsody, manualEmphasisPhrases);
    if (!segments.length) return;
    const previous = output[output.length - 1];
    if (previous && previous.pauseAfterMs === 0) previous.pauseAfterMs = 55;
    if (pendingLeadingPause) {
      segments[0].pauseBeforeMs = pendingLeadingPause;
      pendingLeadingPause = 0;
    }
    output.push(...segments);
  };
  const addPause = milliseconds => {
    const previous = output[output.length - 1];
    const duration = Math.max(0, Math.min(2200, Math.round(Number(milliseconds) || 0)));
    if (previous) previous.pauseAfterMs = Math.min(2600, previous.pauseAfterMs + duration);
    else pendingLeadingPause = Math.min(2600, pendingLeadingPause + duration);
  };

  const markers = /\[\[([\s\S]*?)\]\]/gu;
  let match;
  while ((match = markers.exec(sourceText))) {
    appendSpeech(sourceText.slice(cursor, match.index));
    const cue = String(match[1] || '').trim();
    const normalizedCue = cue.toLowerCase();
    const pauseCues = {
      'مکث کوتاه': 190, 'pause:short': 190, 'مکث': 340, pause: 340,
      'مکث بلند': 720, 'pause:long': 720
    };
    if (Object.prototype.hasOwnProperty.call(pauseCues, normalizedCue)) {
      addPause(pauseCues[normalizedCue]);
    } else if (['نفس', 'مکث تنفسی', 'breath'].includes(normalizedCue)) {
      const previous = output[output.length - 1];
      if (previous && previous.pauseAfterMs < 110) previous.pauseAfterMs = 110;
      output.push({ type: 'breath', durationMs: 230, pauseAfterMs: 155, pauseBeforeMs: pendingLeadingPause });
      pendingLeadingPause = 0;
    } else if (/^(?:کشیده|stretch)\s*:/iu.test(cue)) {
      const phrase = cue.replace(/^(?:کشیده|stretch)\s*:/iu, '').trim();
      appendSpeech(phrase, { speedScale: 0.76, pitchRangeScale: 1.12 });
    } else if (['آه', 'اوه', 'هوم', 'sigh'].includes(normalizedCue)) {
      const interjection = normalizedCue === 'sigh' ? 'آه' : cue;
      appendSpeech(interjection, { speedScale: 0.94, pitchRangeScale: 1.08 });
    } else {
      // Unknown cue markup is metadata for an unsupported engine, never spoken content.
    }
    cursor = markers.lastIndex;
  }
  appendSpeech(sourceText.slice(cursor));
  if (pendingLeadingPause && output.length) output[0].pauseBeforeMs = pendingLeadingPause;
  return output;
}

export function splitTinyAvaSentences(value) {
  const cleaned = normalizeTinyAvaText(value);
  if (!cleaned) return [];
  return cleaned.split(/(?<=[.!؟?…]["')\]»]?)\s+/u).map(sentence => sentence.trim()).filter(sentence => /[\p{L}\p{N}]/u.test(sentence));
}

function ensureSentenceMark(value, fallback = '.') {
  const text = String(value || '').trim();
  if (!text) return text;
  const closers = text.match(/["')\]}»”’]*$/u)?.[0] || '';
  const body = closers ? text.slice(0, -closers.length) : text;
  return '.!؟?…،,;؛:—'.includes(body.slice(-1)) ? text : `${body}${fallback}${closers}`;
}

function splitPunctuation(text) {
  const pieces = [];
  let start = 0;
  for (let index = 0; index < text.length; index++) {
    const character = text[index];
    if (!PUNCTUATION.has(character)) continue;
    const previous = index > 0 ? text[index - 1] : '';
    const next = index + 1 < text.length ? text[index + 1] : '';
    if (character === "'" && /[A-Za-z0-9]/u.test(previous) && /[A-Za-z0-9]/u.test(next)) continue;
    if ('.:,'.includes(character) && /\d/u.test(previous) && /\d/u.test(next)) continue;
    const segment = text.slice(start, index).trim();
    if (segment) pieces.push([false, segment]);
    pieces.push([true, character]);
    start = index + 1;
  }
  const tail = text.slice(start).trim();
  if (tail) pieces.push([false, tail]);
  return pieces;
}

function splitLanguageSpans(text) {
  const hasPersian = /[\u0600-\u06ff]/u.test(text);
  const hasLatin = /[A-Za-z]/u.test(text);
  if (hasPersian && !hasLatin) return [['fa', text]];
  if (hasLatin && !hasPersian) return [['en', text]];
  if (!hasPersian && !hasLatin) return [['fa', text]];
  const spans = [];
  let current = null;
  let buffer = [];
  for (const token of text.split(/\s+/u)) {
    const language = /[\u0600-\u06ff]/u.test(token) ? 'fa' : (/[A-Za-z]/u.test(token) ? 'en' : (current || 'fa'));
    if (current && language !== current) {
      spans.push([current, buffer.join(' ')]);
      buffer = [];
    }
    current = language;
    buffer.push(token);
  }
  if (buffer.length && current) spans.push([current, buffer.join(' ')]);
  return spans;
}

function fallbackEnglishWords(text, emphasisWordIndexes = new Set()) {
  const result = [];
  const letterPhones = { a: 'æ', b: 'b', c: 'k', d: 'd', e: 'ɛ', f: 'f', g: 'ɡ', h: 'h', i: 'ɪ', j: 'dʒ', k: 'k', l: 'l', m: 'm', n: 'n', o: 'ɑː', p: 'p', q: 'k', r: 'ɹ', s: 's', t: 't', u: 'ʌ', v: 'v', w: 'w', x: 'k s', y: 'j', z: 'z' };
  const digraphs = [['tion', ['ʃ', 'ə', 'n']], ['ch', ['tʃ']], ['sh', ['ʃ']], ['th', ['θ']], ['ph', ['f']], ['ng', ['ŋ']], ['ee', ['iː']], ['ea', ['iː']], ['oo', ['uː']]];
  const inputWords = String(text || '').trim().split(/\s+/u).filter(Boolean);
  for (const [wordIndex, inputWord] of inputWords.entries()) {
    for (const wordMatch of inputWord.matchAll(/[A-Za-z]+(?:'[A-Za-z]+)?/gu)) {
      const word = wordMatch[0].toLowerCase();
      const phones = [];
      for (let index = 0; index < word.length;) {
        const rest = word.slice(index);
        const match = digraphs.find(([spelling]) => rest.startsWith(spelling));
        if (match) {
          phones.push(...match[1].map(phone => [phone, 0]));
          index += match[0].length;
          continue;
        }
        const mapped = letterPhones[word[index]];
        if (mapped) phones.push(...mapped.split(' ').map(phone => [phone, 0]));
        index++;
      }
      if (phones.length) {
        for (let index = phones.length - 1; index >= 0; index--) {
          if (VOWELS.has(phones[index][0])) { phones[index][1] = emphasisWordIndexes.has(wordIndex) ? 2 : 1; break; }
        }
        result.push(phones);
      }
    }
  }
  return result;
}

function repr1ToWords(value, emphasisWordIndexes = new Set()) {
  const words = [];
  const inputWords = String(value || '').trim().split(/\s+/u);
  for (const [wordIndex, rawWord] of inputWords.entries()) {
    if (!rawWord) continue;
    const match = rawWord.match(/^(.*?)-(ye|e)$/u);
    let stem = match && match[1] ? match[1].replace(/-/gu, '') : rawWord.replace(/-/gu, '');
    const ezafe = match && match[1] ? match[2] : '';
    if (stem.length >= 2 && stem[0] === '?' && 'aAeoiu'.includes(stem[1])) stem = stem.slice(1);
    const phones = [];
    for (let index = 0; index < stem.length; index++) {
      if (index + 1 < stem.length && stem[index] === 'z' && stem[index + 1] === 'h') {
        phones.push(['ʒ', 0]);
        index++;
        continue;
      }
      const ipa = REPR1_TO_IPA[stem[index]];
      if (ipa) phones.push([ipa, 0]);
    }
    for (let index = phones.length - 1; index >= 0; index--) {
      if (VOWELS.has(phones[index][0])) { phones[index][1] = emphasisWordIndexes.has(wordIndex) ? 2 : 1; break; }
    }
    if (ezafe) {
      for (const character of ezafe) {
        const ipa = REPR1_TO_IPA[character];
        if (ipa) phones.push([ipa, VOWELS.has(ipa) ? 2 : 0]);
      }
    }
    if (phones.length) words.push(phones);
  }
  return words;
}

function ensurePhoneWordsSeparate(symbols, stress, words) {
  for (const word of words) {
    const previous = symbols[symbols.length - 1];
    if (PHONE_SET.has(previous) || previous === '<unk>') {
      symbols.push('<sp>');
      stress.push(0);
    }
    for (const [phone, level] of word) {
      symbols.push(PHONE_SET.has(phone) ? phone : '<unk>');
      stress.push(PHONE_SET.has(phone) ? level : 0);
    }
  }
}


export function byteT5Encode(value) {
  const bytes = new TextEncoder().encode(String(value));
  const output = new BigInt64Array(bytes.length + 1);
  for (let index = 0; index < bytes.length; index++) output[index] = BigInt(bytes[index] + 3);
  output[bytes.length] = 1n;
  return output;
}

async function runPersianG2P(text, encoderSession, decoderSession, ort) {
  const inputIds = byteT5Encode(text);
  const sourceLength = inputIds.length;
  const attention = new BigInt64Array(sourceLength).fill(1n);
  const encoderOutput = await encoderSession.run({
    input_ids: new ort.Tensor('int64', inputIds, [1, sourceLength]),
    attention_mask: new ort.Tensor('int64', attention, [1, sourceLength])
  });
  const decoderIds = [0];
  let ended = false;
  for (let step = 0; step < 256; step++) {
    const decoderOutput = await decoderSession.run({
      decoder_input_ids: new ort.Tensor('int64', BigInt64Array.from(decoderIds.map(BigInt)), [1, decoderIds.length]),
      encoder_hidden_states: encoderOutput.encoder_hidden_states,
      encoder_attention_mask: new ort.Tensor('int64', attention, [1, sourceLength])
    });
    const logits = decoderOutput.logits.data;
    const vocabularySize = decoderOutput.logits.dims[2];
    const offset = (decoderIds.length - 1) * vocabularySize;
    let bestId = 0;
    let bestValue = -Infinity;
    for (let index = 0; index < vocabularySize; index++) {
      if (logits[offset + index] > bestValue) {
        bestValue = logits[offset + index];
        bestId = index;
      }
    }
    if (bestId === 1) { ended = true; break; }
    decoderIds.push(bestId);
  }
  if (!ended) throw new Error('واج‌شناس فارسی به پایان نرسید؛ متن را به جمله‌های کوتاه‌تر تقسیم کنید.');
  const bytes = [];
  for (const id of decoderIds.slice(1)) if (id >= 3 && id <= 258) bytes.push(id - 3);
  return new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(bytes)).trim();
}

export async function phonemizeTinyAvaSentence(sentence, encoderSession, decoderSession, ort, options = {}) {
  const normalized = ensureSentenceMark(normalizeTinyAvaText(sentence), options.continuation ? ',' : '.');
  const symbols = ['<bos>'];
  const stress = [0];
  const emphasisWordIndexes = new Set((Array.isArray(options.emphasisWordIndexes) ? options.emphasisWordIndexes : [])
    .map(Number).filter(index => Number.isSafeInteger(index) && index >= 0));
  let wordIndex = 0;
  const punctuationParts = splitPunctuation(normalized);
  for (const [isPunctuation, value] of punctuationParts) {
    if (isPunctuation) {
      if (symbols[symbols.length - 1] !== value && Object.prototype.hasOwnProperty.call(SYMBOL_TO_ID, value)) {
        symbols.push(value);
        stress.push(0);
      }
      continue;
    }
    for (const [language, span] of splitLanguageSpans(value)) {
      const inputWords = span.trim().split(/\s+/u).filter(Boolean);
      const localEmphasis = new Set(inputWords.map((_word, index) => emphasisWordIndexes.has(wordIndex + index) ? index : -1)
        .filter(index => index >= 0));
      const words = language === 'fa'
        ? repr1ToWords(await runPersianG2P(span, encoderSession, decoderSession, ort), localEmphasis)
        : fallbackEnglishWords(span, localEmphasis);
      ensurePhoneWordsSeparate(symbols, stress, words);
      wordIndex += inputWords.length;
    }
  }
  symbols.push('<eos>');
  stress.push(0);
  if (!symbols.some(symbol => PHONE_SET.has(symbol))) return null;
  if (symbols.length > 512) throw new Error('این جمله برای مدل طولانی است؛ آن را به چند جملهٔ کوتاه‌تر تقسیم کنید.');
  return { symbols, ids: symbols.map(symbol => SYMBOL_TO_ID[symbol]), stress };
}

export function tinyAvaPhonemeIdsFromRepr1(value, options = {}) {
  const emphasisWordIndexes = new Set((Array.isArray(options.emphasisWordIndexes) ? options.emphasisWordIndexes : [])
    .map(Number).filter(index => Number.isSafeInteger(index) && index >= 0));
  const words = repr1ToWords(value, emphasisWordIndexes);
  const symbols = ['<bos>'];
  const stress = [0];
  ensurePhoneWordsSeparate(symbols, stress, words);
  symbols.push('<eos>');
  stress.push(0);
  return { symbols, ids: symbols.map(symbol => SYMBOL_TO_ID[symbol]), stress };
}
