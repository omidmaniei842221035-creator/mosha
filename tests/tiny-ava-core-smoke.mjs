import assert from 'node:assert/strict';
import {
  TINY_AVA_ASSETS,
  TINY_AVA_MODEL_ID,
  TINY_AVA_TOTAL_BYTES,
  TINY_AVA_VERSION,
  TINY_AVA_VOICES,
  analyzePersianDeliveryProsody,
  analyzePersianDeliverySequence,
  analyzePersianSpeechText,
  applyPersianPronunciationLexicon,
  formatPersianSpeechTagMarkup,
  parsePersianSpeechTagMarkup,
  resolvePersianSpeechTagControls,
  byteT5Encode,
  expandPersianNumbers,
  parsePersianPronunciationLexicon,
  normalizeTinyAvaText,
  phonemizeTinyAvaSentence,
  segmentPersianDeliveryText,
  stripSpeechMarkupTags,
  splitTinyAvaSentences,
  segmentTinyAvaText,
  tinyAvaPhonemeIdsFromRepr1
} from '../speech-vendor/tiny-ava/core.mjs';

assert.equal(TINY_AVA_MODEL_ID, 'tiny-ava-v2');
assert.equal(TINY_AVA_VERSION, 'v2.0.0');
assert.equal(TINY_AVA_ASSETS.reduce((sum, asset) => sum + asset.bytes, 0), TINY_AVA_TOTAL_BYTES);
assert.equal(TINY_AVA_TOTAL_BYTES, 44_799_403);
assert.deepEqual(Object.keys(TINY_AVA_VOICES), ['parisa', 'mana']);
assert.equal(TINY_AVA_VOICES.parisa.modelIndex, 0);
assert.equal(TINY_AVA_VOICES.mana.modelIndex, 2);

assert.equal(
  normalizeTinyAvaText('كِتابِ ۱۲٬۳۵۰٬۰۰۰ تومان، ساعت ۱۰:۳۰ و ۸۵٪'),
  'کِتابِ دوازده میلیون و سیصد و پنجاه هزار تومان, ساعت ده و سی دقیقه و هشتاد و پنج درصد'
);
assert.equal(normalizeTinyAvaText('بارانِ ریزی'), 'بارانِ ریزی'); // Preserve user-supplied diacritics.
assert.equal(
  stripSpeechMarkupTags('x < y > z؛ <prosody rate="slow">آرام</prosody>').replace(/\s+/gu, ' ').trim(),
  'x < y > z؛ آرام',
  'SSML is removed while ordinary less-than comparisons are preserved'
);
assert.equal(stripSpeechMarkupTags('متن <unfinished').trim(), 'متن');
assert.equal(expandPersianNumbers('۱۲٬۳۵۰٬۰۰۰'), 'دوازده میلیون و سیصد و پنجاه هزار');
assert.equal(expandPersianNumbers('1.05'), 'یک ممیز صفر پنج');
assert.equal(expandPersianNumbers('10:30'), 'ده و سی دقیقه');
assert.equal(expandPersianNumbers('85%'), 'هشتاد و پنج درصد');
assert.equal(expandPersianNumbers('۸۵٪'), 'هشتاد و پنج درصد');
assert.equal(expandPersianNumbers('3-5'), 'سه تا پنج');
assert.equal(expandPersianNumbers('2026-11-26'), 'دو هزار و بیست و شش، یازده، بیست و شش');
assert.equal(expandPersianNumbers('A12B'), 'A12B');
const lexicon = parsePersianPronunciationLexicon('# واژه‌های محلی\nكاظمی = کاظِمی\nبانک شهر → بانْکِ شهر\nبانک شهر => بانکِ شهر');
assert.equal(lexicon.length, 2, 'duplicate entries use the last saved pronunciation');
assert.equal(lexicon[0].source, 'بانک شهر', 'longer phrases are tried before single words');
assert.equal(lexicon[0].spoken, 'بانکِ شهر');
assert.equal(applyPersianPronunciationLexicon('بانک شهر، آقای كاظمی و بانک‌شهر [[آه]]', lexicon), 'بانکِ شهر، آقای کاظِمی و بانک‌شهر [[آه]]');
assert.equal(applyPersianPronunciationLexicon('کاظمی [[آه]] کاظمی', lexicon), 'کاظِمی [[آه]] کاظِمی', 'lexicon never rewrites cue markup and resumes after it');
assert.equal(applyPersianPronunciationLexicon('[[تأکید:کاظمی]]', lexicon), '[[تأکید:کاظِمی]]', 'lexicon pronunciation is applied within a marked emphasis phrase');
assert.equal(applyPersianPronunciationLexicon('سطر یک\n\nکاظمی', lexicon), 'سطر یک\n\nکاظِمی', 'paragraph breaks remain available to the prosody segmenter');
assert.equal(applyPersianPronunciationLexicon('بانک شهری', lexicon), 'بانک شهری', 'lexicon matches whole words/phrases only');

assert.deepEqual(
  splitTinyAvaSentences('سلام. آیا ساعت ۱۰:۳۰ آماده‌ای؟'),
  ['سلام.', 'آیا ساعت ده و سی دقیقه آماده‌ای?']
);
const deliveryChunks = segmentPersianDeliveryText('سلام. نام کاظمی، مبلغ ۱۲٬۳۵۰٬۰۰۰ تومان ثبت شد؟\n\nجزئیات بعدی.', 180);
assert.deepEqual(deliveryChunks.map(chunk => chunk.text), [
  'سلام.', 'نام کاظمی، مبلغ ۱۲٬۳۵۰٬۰۰۰ تومان ثبت شد؟', 'جزئیات بعدی.'
], 'sentence chunking keeps names, numbers, punctuation, and wording unchanged');
assert.equal(deliveryChunks[1].pauseAfterMs, 610, 'blank paragraphs create a longer boundary pause');
assert.equal(deliveryChunks[2].paragraphBreakBefore, true, 'paragraph boundaries stay explicit for independent tag context');
assert.ok(segmentPersianDeliveryText('واژه '.repeat(100), 48).every(chunk => chunk.text.length <= 48));
assert.deepEqual(
  segmentPersianDeliveryText('سلام. بعدی! پرسش؟ پایان…').map(chunk => chunk.pauseAfterMs),
  [180, 210, 250, 360],
  'shared sentence chunks carry punctuation-aware pauses for browser voices as well as neural engines'
);
const longSentence = `با سلام و احترام، خواهشمند است درخواست شما را برای پیگیری پرونده با دقت بررسی کنید ${'و نتیجه را از همین مسیر اعلام فرمایید '.repeat(8)}.`;
const longSentenceChunks = segmentPersianDeliveryText(longSentence, 64);
assert.ok(longSentenceChunks.length > 1);
assert.equal(new Set(longSentenceChunks.map(chunk => chunk.sentenceGroupId)).size, 1);
assert.equal(new Set(analyzePersianDeliverySequence(longSentenceChunks).map(profile => profile.register)).size, 1,
  'a sentence split for model limits is still analyzed as one contextual sentence');
const timedSegments = segmentTinyAvaText('سلام، حال شما چطور است؟');
assert.deepEqual(timedSegments.map(segment => segment.text), ['سلام, حال شما چطور است?']);
assert.equal(timedSegments[0].pauseAfterMs, 390);
assert.equal(timedSegments[0].tags.find(tag => tag.type === 'intent')?.value, 'question');
const questionControls = resolvePersianSpeechTagControls(timedSegments[0].tags);
assert.ok(questionControls.pitchShiftOffset > 0.02 && questionControls.pitchRangeScale > 1.08,
  'question tags resolve into the pitch/range controls consumed by the voice engine');
const excitedSegments = segmentTinyAvaText('چه خبر خوبی!');
assert.ok(excitedSegments[0].tags.some(tag => tag.type === 'emotion' && tag.value === 'enthusiastic'));
const excitedControls = resolvePersianSpeechTagControls(excitedSegments[0].tags);
assert.ok(excitedControls.pitchRangeScale > 1 && excitedControls.speedScale > 1);
const thoughtfulSegments = segmentTinyAvaText('اجازه بدهید بررسی کنم.');
assert.ok(thoughtfulSegments[0].tags.some(tag => tag.type === 'emotion' && tag.value === 'thoughtful'));
assert.match(thoughtfulSegments[0].tags.find(tag => tag.type === 'emotion').evidence.join(' '), /اجازه بدهید بررسی کنم/u);
const thoughtfulControls = resolvePersianSpeechTagControls(thoughtfulSegments[0].tags);
assert.ok(thoughtfulControls.speedScale < 1);
const ellipsisProfile = analyzePersianDeliveryProsody('شاید…');
assert.ok(ellipsisProfile.speedScale < 1, 'ellipsis timing remains available as a low-level sentence cue');
const warmSegments = segmentTinyAvaText('از شما ممنونم.');
assert.ok(warmSegments[0].tags.some(tag => tag.type === 'emotion' && tag.value === 'warm'));
const warmControls = resolvePersianSpeechTagControls(warmSegments[0].tags);
assert.ok(warmControls.pitchRangeScale > 1 && warmControls.pitchShiftOffset > 0);
const gentleSegments = segmentTinyAvaText('متأسفم که چنین شد.');
assert.ok(gentleSegments[0].tags.some(tag => tag.type === 'emotion' && tag.value === 'empathetic'));
const gentleControls = resolvePersianSpeechTagControls(gentleSegments[0].tags);
assert.ok(gentleControls.speedScale < 1 && gentleControls.pitchShiftOffset < 0);
const formalSegments = segmentTinyAvaText('با احترام، لطفاً نامه را بررسی کنید.');
assert.ok(formalSegments[0].tags.some(tag => tag.type === 'register' && tag.value === 'formal'));
const formalControls = resolvePersianSpeechTagControls(formalSegments[0].tags);
assert.ok(formalControls.speedScale < 1 && formalControls.pitchRangeScale < 1);

const directedText = 'متأسفم که چنین شد. نگران نباشید؛ پیگیری می‌کنم.';
const speechPlan = analyzePersianSpeechText(directedText);
assert.equal(speechPlan.originalText, directedText, 'analysis retains the source text without injecting visible markup into it');
assert.equal(speechPlan.mode, 'local-text-rules');
assert.deepEqual(speechPlan.segments.map(segment => segment.text), ['متأسفم که چنین شد.', 'نگران نباشید؛', 'پیگیری می‌کنم.']);
assert.ok(speechPlan.segments[0].tags.some(tag => tag.type === 'emotion' && tag.value === 'empathetic'));
assert.ok(speechPlan.segments[1].tags.some(tag => tag.type === 'emotion' && tag.value === 'reassuring'));
assert.match(speechPlan.segments[0].tags.find(tag => tag.type === 'emotion').evidence.join(' '), /متاسفم/u,
  'emotion tags retain a visible linguistic evidence trace');
assert.match(speechPlan.segments[1].tags.find(tag => tag.type === 'emotion').evidence.join(' '), /نگران نباشید/u,
  'negation-sensitive reassurance tags name the phrase that triggered them');
assert.match(speechPlan.segments[1].tags.find(tag => tag.type === 'intent').evidence.join(' '), /نگران نباشید/u);
assert.match(speechPlan.taggedText, /\[\[emotion:empathetic\]\]/u);
assert.match(speechPlan.taggedText, /\[\[emotion:reassuring\]\]/u);
assert.ok(segmentTinyAvaText(speechPlan.taggedText).every(segment => !/emotion:|register:|intent:/u.test(segment.text)),
  'analysis markup stays control metadata and is never passed to the phonemizer as spoken text');
const markupTags = parsePersianSpeechTagMarkup(formatPersianSpeechTagMarkup(speechPlan.segments[0].tags));
assert.deepEqual(markupTags.map(({ type, value }) => ({ type, value })),
  speechPlan.segments[0].tags.map(({ type, value }) => ({ type, value })),
  'the internal annotation has a round-trip allowlisted tag contract');
const tinyDirectedSegments = segmentTinyAvaText(directedText, 180, { speechPlan: speechPlan.segments });
assert.deepEqual(tinyDirectedSegments.map(segment => segment.text), ['متاسفم که چنین شد.', 'نگران نباشید;', 'پیگیری می‌کنم.']);
assert.ok(tinyDirectedSegments[0].tags.some(tag => tag.type === 'emotion' && tag.value === 'empathetic'));
assert.ok(tinyDirectedSegments[1].tags.some(tag => tag.type === 'emotion' && tag.value === 'reassuring'));
assert.ok(tinyDirectedSegments[2].tags.some(tag => tag.type === 'register'), 'split engine sentence groups preserve their own analysis tags');
const breathingText = 'نگران نباشید [[نفس]] پیگیری می‌کنم.';
const breathingPlan = analyzePersianSpeechText(breathingText);
const breathingDirectedSegments = segmentTinyAvaText(breathingText, 180, { speechPlan: breathingPlan.segments });
assert.ok(breathingDirectedSegments.some(segment => segment.type === 'breath'), 'the explicit tag plan does not disable manual breathing cues');
assert.ok(breathingDirectedSegments.filter(segment => segment.type === 'speech').every(segment => segment.tags.some(tag => tag.type === 'emotion' && tag.value === 'reassuring')));
const singleLineBreakText = 'نگران نباشید\nپیگیری را انجام می‌دهم';
const singleLineBreakPlan = analyzePersianSpeechText(singleLineBreakText);
const singleLineBreakSegments = segmentTinyAvaText(singleLineBreakText, 180, { speechPlan: singleLineBreakPlan.segments });
assert.equal(singleLineBreakPlan.segments.length, 1, 'a single newline is spacing, matching tiny-ava segmentation');
assert.equal(singleLineBreakSegments.length, 1);
assert.deepEqual(singleLineBreakSegments[0].tags, singleLineBreakPlan.segments[0].tags);
const authoritativeNeutralPlan = segmentTinyAvaText('نگران نباشید.', 180, {
  speechPlan: [{ sentenceGroupId: 0, tags: [], tagMarkup: '' }]
});
assert.deepEqual(authoritativeNeutralPlan[0].tags, [], 'a supplied plan is authoritative and never triggers fallback text inference');
assert.equal(authoritativeNeutralPlan[0].tone, 'neutral');
assert.deepEqual(resolvePersianSpeechTagControls([{ type: 'emotion', value: 'angry', confidence: 1 }]),
  resolvePersianSpeechTagControls([]), 'unknown tag values cannot manipulate the local voice controls');
const fixedStyleSegments = segmentTinyAvaText('از شما ممنونم.', 180, { autoTextProsody: false });
assert.equal(fixedStyleSegments[0].pitchShiftOffset, 0, 'callers can explicitly disable lexical tone when they need a fixed reading');
assert.deepEqual(fixedStyleSegments[0].tags, []);
assert.equal(fixedStyleSegments[0].tone, 'neutral');
const reassurance = analyzePersianDeliveryProsody('نگران نباشید؛ پیگیری می‌کنم.');
const empathy = analyzePersianDeliveryProsody('متأسفم که چنین دشواری‌ای پیش آمده است.');
const neutralDelivery = analyzePersianDeliveryProsody('پرونده در ساعت ده ثبت شد.');
assert.equal(reassurance.tone, 'reassuring');
assert.equal(empathy.tone, 'empathetic');
assert.equal(neutralDelivery.tone, 'neutral', 'emotion is not inferred without a clear textual cue');
assert.deepEqual(neutralDelivery.tags, [], 'generic administrative text receives no unsupported direction tags');
assert.ok(reassurance.pauseScale > neutralDelivery.pauseScale && reassurance.intensityScale === 1);
assert.ok(empathy.speedScale < neutralDelivery.speedScale && empathy.intensityScale < 1);
const deliverySequence = analyzePersianDeliverySequence(['از شما ممنونم.', 'پرونده در ساعت ده ثبت شد.']);
assert.deepEqual(deliverySequence.map(profile => profile.tone), ['warm', 'neutral']);
assert.equal(deliverySequence[1].pitchShiftOffset, 0, 'neighboring emotion cues do not leak into neutral sentences');
assert.equal(deliverySequence[1].intensityScale, 1, 'neighboring emotion cues do not change neutral sentence intensity');
const formalDirectorSequence = analyzePersianDeliverySequence([
  'با سلام و احترام، خواهشمند است درخواست را بررسی فرمایید.',
  'پرونده در حال بررسی است.',
  'نتیجه را از همین مسیر اعلام می‌کنیم.'
]);
assert.equal(formalDirectorSequence[0].register, 'formal');
assert.equal(formalDirectorSequence[1].register, 'formal', 'neutral sentences inherit a consistent paragraph register softly');
assert.equal(formalDirectorSequence[1].registerSource, 'paragraph');
assert.equal(formalDirectorSequence[1].tone, 'neutral', 'register inheritance does not invent an emotion');
assert.ok(formalDirectorSequence[1].speedScale < 0.985 && formalDirectorSequence[1].pauseScale > 1.06,
  'a detected paragraph register should produce a perceptible but restrained pace and pause difference');
assert.deepEqual(formalDirectorSequence[1].tags.map(tag => tag.type), ['register']);
const paragraphBoundaryChunks = segmentPersianDeliveryText(
  'با سلام و احترام، خواهشمند است درخواست را بررسی فرمایید.\n\nپرونده در حال بررسی است.'
);
const paragraphBoundarySequence = analyzePersianDeliverySequence(paragraphBoundaryChunks);
assert.equal(paragraphBoundarySequence[1].registerSource, 'document', 'a blank paragraph ends sentence-neighbor context');
const auditionChunks = segmentPersianDeliveryText(expandPersianNumbers('درود، روزتان بخیر. درخواست شما ثبت شد و نتیجه را تا ساعت ۱۴:۳۰ اعلام می‌کنیم. آیا مورد دیگری هست؟ سپاس از همراهی‌تان.'));
const auditionProfiles = analyzePersianDeliverySequence(auditionChunks);
assert.ok(auditionProfiles[2].pitchShiftOffset > 0.02 && auditionProfiles[2].pitchRangeScale > 1.08 && auditionProfiles[2].pauseScale > 1.1,
  'the fixed preview question should receive clear, sentence-level intonation and pause cues in automatic mode');
assert.equal(analyzePersianDeliveryProsody('لطفاً درخواست را بررسی می‌کنم.').register, 'semi-formal');
assert.equal(analyzePersianDeliveryProsody('خب، می‌خوام کمکت کنم.').register, 'conversational');
assert.equal(analyzePersianDeliveryProsody('با سلام.').intent, 'greeting');
assert.equal(analyzePersianDeliveryProsody('چرا پرونده دیر شد.').intent, 'question', 'interrogative wording still informs direction without a question mark');
assert.equal(analyzePersianDeliveryProsody('خلاصه، پاسخ آماده است.').intent, 'summary');
assert.equal(analyzePersianDeliveryProsody('پرونده بررسی شد.').tone, 'neutral', 'generic administrative words do not trigger an emotional reading');
const negatedGoodNews = analyzePersianDeliveryProsody('این خبر خوبی نیست.');
assert.equal(negatedGoodNews.tone, 'serious');
assert.equal(negatedGoodNews.intent, 'warning', 'negated praise is never classified as congratulations');
assert.ok(!negatedGoodNews.tags.some(tag => tag.type === 'emotion' && tag.value === 'enthusiastic'));
assert.ok(!negatedGoodNews.tags.some(tag => tag.type === 'intent' && tag.value === 'congratulation'));
const negatedSuggestion = analyzePersianDeliveryProsody('این پیشنهاد مناسب نیست.');
assert.equal(negatedSuggestion.intent, 'informative', 'negated recommendation words do not create a suggestion intent');
assert.ok(!negatedSuggestion.tags.some(tag => tag.type === 'intent' && tag.value === 'suggestion'));
const questionAnswerSequence = analyzePersianDeliverySequence(['آیا پرونده ثبت شده است؟', 'بله، درخواست ثبت شد.']);
assert.deepEqual(questionAnswerSequence.map(profile => profile.intent), ['question', 'answer']);
const surroundingWarmth = analyzePersianDeliverySequence(['از شما ممنونم.', 'پیگیری را امروز انجام می‌دهم.', 'سپاس از همراهی شما.']);
assert.equal(surroundingWarmth[1].tone, 'neutral');
assert.equal(surroundingWarmth[1].contextualTone, 'warm', 'matching neighbor tone informs delivery without relabeling neutral content');
assert.ok(surroundingWarmth[1].contextConfidence > 0);
const emphasizedAmount = segmentTinyAvaText('مبلغ ۱۲٬۳۵۰٬۰۰۰ تومان برای آقای امیری.')[0];
const amountWords = emphasizedAmount.text.split(/\s+/u).map(word => word.replace(/^[^\p{L}\p{N}\u200c]+|[^\p{L}\p{N}\u200c]+$/gu, '')).filter(Boolean);
const highlightedWords = new Set(emphasizedAmount.emphasisWordIndexes.map(index => amountWords[index]));
for (const word of ['مبلغ', 'دوازده', 'میلیون', 'تومان', 'امیری']) assert.ok(highlightedWords.has(word), `expected mild emphasis for ${word}`);
const markedEmphasis = segmentTinyAvaText('این [[تأکید:نام خاص]] را بخوانید.');
assert.equal(markedEmphasis.length, 1, 'inline emphasis stays inside one sentence inference');
assert.equal(markedEmphasis[0].text, 'این نام خاص را بخوانید.');
assert.ok(markedEmphasis[0].emphasisWordIndexes.includes(1) && markedEmphasis[0].emphasisWordIndexes.includes(2));
const lineSegments = segmentTinyAvaText('خط یک\nخط دو\n\nبند سه.');
assert.deepEqual(lineSegments.map(segment => segment.text), ['خط یک خط دو', 'بند سه.']);
assert.deepEqual(lineSegments.map(segment => segment.pauseAfterMs), [610, 330]);
assert.equal(segmentTinyAvaText('[[مکث کوتاه]]سلام.')[0].pauseBeforeMs, 190);
const boundedSegments = segmentTinyAvaText('واژه '.repeat(200), 48);
const unspacedBoundedSegments = segmentTinyAvaText('x'.repeat(500), 48);
assert.ok([...boundedSegments, ...unspacedBoundedSegments].every(segment => segment.type !== 'speech' || segment.text.length <= 48));
const expressiveSegments = segmentTinyAvaText('این [[کشیده:واژه]] است [[آه]] [[نفس]] ادامه دارد.');
assert.ok(expressiveSegments.some(segment => segment.type === 'breath' && segment.durationMs === 230));
assert.ok(expressiveSegments.some(segment => segment.type === 'speech' && segment.text === 'واژه' && segment.speedScale < 0.8));
assert.ok(expressiveSegments.some(segment => segment.type === 'speech' && segment.text === 'آه'));
const strippedUnsupportedMarkup = segmentTinyAvaText('متن <prosody rate="slow">فارسی</prosody> [[mood:angry]] نهایی است.');
assert.deepEqual(strippedUnsupportedMarkup.map(segment => segment.text), ['متن فارسی نهایی است.']);
assert.ok(strippedUnsupportedMarkup.every(segment => !/prosody|mood|angry/u.test(segment.text)), 'unsupported tags/cues are never sent to the phonemizer');
assert.equal(segmentTinyAvaText('متن [[mood:angry')[0].text, 'متن', 'an unfinished cue is not read as literal markup');
const pauseCueSegments = segmentTinyAvaText('پیش از مکث [[مکث بلند]] پس از مکث.');
assert.equal(pauseCueSegments[0].pauseAfterMs, 720);
assert.deepEqual([...byteT5Encode('ا')], [219n, 170n, 1n]);
const phoneResult = tinyAvaPhonemeIdsFromRepr1('salAm hAl-e');
assert.deepEqual(phoneResult.symbols, ['<bos>', 's', 'a', 'l', 'ɑ', 'm', '<sp>', 'h', 'ɑ', 'l', 'e', '<eos>']);
const emphasizedPhoneResult = tinyAvaPhonemeIdsFromRepr1('salAm', { emphasisWordIndexes: [0] });
assert.equal(phoneResult.ids.length, phoneResult.stress.length);
assert.equal(emphasizedPhoneResult.stress[4], 2, 'manual emphasis uses the model stress input instead of splitting audio');
assert.ok(phoneResult.ids.every(Number.isInteger));
const fakeReprTokens = byteT5Encode('mohem');
const fakeOrt = { Tensor: class { constructor(type, data, dims) { this.type = type; this.data = data; this.dims = dims; } } };
const fakeEncoder = { run: async () => ({ encoder_hidden_states: new Float32Array([0]) }) };
const fakeDecoder = { run: async ({ decoder_input_ids }) => {
  const step = decoder_input_ids.data.length - 1;
  const vocabularySize = 300;
  const logits = new Float32Array(decoder_input_ids.data.length * vocabularySize);
  logits[step * vocabularySize + Number(fakeReprTokens[step])] = 1;
  return { logits: { data: logits, dims: [1, decoder_input_ids.data.length, vocabularySize] } };
} };
const emphasizedPersianPhones = await phonemizeTinyAvaSentence('مهم.', fakeEncoder, fakeDecoder, fakeOrt, { emphasisWordIndexes: [0] });
assert.equal(emphasizedPersianPhones.stress[emphasizedPersianPhones.symbols.indexOf('e')], 2, 'word emphasis reaches the Persian G2P-to-phoneme stress path');

console.log('tiny-ava core smoke test passed (pinned metadata, Persian normalization, bounded segments, pauses, emphasis, cues and phoneme IDs).');
