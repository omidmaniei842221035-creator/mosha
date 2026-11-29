import assert from 'node:assert/strict';
import { synthesizePersianSegmentsWav, synthesizePersianWav } from '../speech-vendor/espeak-core.mjs';
import {
  analyzePersianDeliverySequence,
  analyzePersianSpeechText,
  expandPersianNumbers,
  resolveLocalSpeechDelivery,
  segmentPersianDeliveryText
} from '../speech-vendor/tiny-ava/core.mjs';

function waveformsDiffer(left, right) {
  if (left.length !== right.length) return true;
  for (let index = 44; index < left.length; index++) if (left[index] !== right[index]) return true;
  return false;
}

function wavDurationSeconds(wav) {
  const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
  return view.getUint32(40, true) / 2 / view.getUint32(24, true);
}

const wav = new Uint8Array(await synthesizePersianWav('درود. این یک آزمون صدای فارسی آفلاین است.', 1, 1));
assert.equal(String.fromCharCode(...wav.subarray(0, 4)), 'RIFF');
assert.equal(String.fromCharCode(...wav.subarray(8, 12)), 'WAVE');
assert.equal(new DataView(wav.buffer, wav.byteOffset, wav.byteLength).getUint32(24, true), 22050);
assert.ok(wav.length > 10000, `expected non-empty speech WAV, got ${wav.length} bytes`);
assert.ok(wav.subarray(44).some(sample => sample !== 0), 'synthesized audio should not be silent');
const adjustedWav = new Uint8Array(await synthesizePersianWav('درود. این یک آزمون صدای فارسی آفلاین است.', 0.92, 1.08, () => {}, 1.04));
assert.ok(waveformsDiffer(wav, adjustedWav), 'sentence controls should alter the synthesized waveform, not just metadata');
const contextualText = 'متأسفم که چنین شد. نگران نباشید، پیگیری می‌کنم.';
const uniformContextWav = new Uint8Array(await synthesizePersianWav(contextualText, 1, 1));
const contextualWav = new Uint8Array(await synthesizePersianSegmentsWav([
  { text: 'متأسفم که چنین شد.', prosody: { speedScale: 0.96, pitchShiftOffset: -0.01, intensityScale: 0.97, pauseScale: 1.1 } },
  { text: 'نگران نباشید، پیگیری می‌کنم.', prosody: { speedScale: 0.98, pitchShiftOffset: 0, intensityScale: 1, pauseScale: 1.08 } }
], 1, 1, 1));
assert.equal(String.fromCharCode(...contextualWav.subarray(0, 4)), 'RIFF');
assert.ok(contextualWav.length > wav.length * 0.8, 'sentence-level WAV segments should be joined into usable speech');
assert.ok(contextualWav.subarray(44).some(sample => sample !== 0));
assert.ok(waveformsDiffer(contextualWav, uniformContextWav), 'sentence-level delivery changes the output waveform compared with flat whole-text synthesis');

const taggedAnalysis = analyzePersianSpeechText('متأسفم که چنین شد.');
const taggedSentence = taggedAnalysis.segments[0];
const tagDrivenWav = new Uint8Array(await synthesizePersianSegmentsWav([{
  text: taggedSentence.text,
  pauseAfterMs: taggedSentence.pauseAfterMs,
  tags: taggedSentence.tags
}], 1, 1, 1));
const neutralTaggedWav = new Uint8Array(await synthesizePersianSegmentsWav([{
  text: taggedSentence.text,
  pauseAfterMs: taggedSentence.pauseAfterMs,
  tags: []
}], 1, 1, 1));
assert.ok(taggedSentence.tags.some(tag => tag.type === 'emotion' && tag.value === 'empathetic'));
assert.ok(waveformsDiffer(tagDrivenWav, neutralTaggedWav),
  'eSpeak must synthesize a different waveform when it receives the emotion tags from the Persian analyzer');

const auditionText = expandPersianNumbers('درود، روزتان بخیر. درخواست شما ثبت شد و نتیجه را تا ساعت ۱۴:۳۰ اعلام می‌کنیم. آیا مورد دیگری هست؟ سپاس از همراهی‌تان.');
const auditionChunks = segmentPersianDeliveryText(auditionText);
const auditionProfiles = analyzePersianDeliverySequence(auditionChunks);
const directedChunks = auditionChunks.map((chunk, index) => ({ ...chunk, tags: auditionProfiles[index].tags }));
const formal = resolveLocalSpeechDelivery('formal');
const conversational = resolveLocalSpeechDelivery('conversational');
const formalWav = new Uint8Array(await synthesizePersianSegmentsWav(directedChunks, formal.speed, formal.pitch, formal.pauseScale));
const conversationalWav = new Uint8Array(await synthesizePersianSegmentsWav(directedChunks, conversational.speed, conversational.pitch, conversational.pauseScale));
const formalDuration = wavDurationSeconds(formalWav);
const conversationalDuration = wavDurationSeconds(conversationalWav);
assert.ok(waveformsDiffer(formalWav, conversationalWav), 'the same fixed audition must synthesize different samples for explicit styles');
assert.ok(formalDuration > conversationalDuration * 1.1,
  `formal style should have a clearly slower cadence than conversational (${formalDuration.toFixed(2)}s vs ${conversationalDuration.toFixed(2)}s)`);
console.log(`Persian eSpeak NG smoke test passed (${wav.length} bytes single-sentence, ${contextualWav.length} contextual bytes; fixed A/B: formal ${formalDuration.toFixed(2)}s vs conversational ${conversationalDuration.toFixed(2)}s; 22050 Hz).`);
