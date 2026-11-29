import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { resolveLocalSpeechDelivery } from '../speech-vendor/tiny-ava/core.mjs';
import { completeLocalVoiceTurn } from '../speech-conversation-core.mjs';

const localChat = await readFile(new URL('../local-chat.js', import.meta.url), 'utf8');
const speechTool = await readFile(new URL('../speech-tool.js', import.meta.url), 'utf8');
const serviceWorker = await readFile(new URL('../sw.js', import.meta.url), 'utf8');

function loadSpeechTool(SpeechRecognition) {
  const listeners = new Map();
  const window = {
    SpeechRecognition,
    isSecureContext: true,
    addEventListener(name, callback) { listeners.set(name, callback); }
  };
  const context = {
    window,
    document: { getElementById: () => null },
    navigator: { onLine: true },
    location: { protocol: 'https:' },
    console,
    Intl,
    URL,
    Blob,
    setTimeout,
    clearTimeout
  };
  vm.runInNewContext(speechTool, context, { filename: 'speech-tool.js' });
  return window;
}

test('connects the Local Chat UI to its own RAG-aware voice turn and local TTS workspace', () => {
  assert.match(localChat, /id="lcVoiceChat"/u);
  assert.match(localChat, /openSpeechTool\(\{\s*voiceConversation:\s*true,\s*returnToLocalChat:\s*true\s*\}\)/u);
  assert.match(localChat, /async function sendMessage\(messageOverride\)/u);
  assert.match(localChat, /window\.sendLocalChatMessage = sendMessage/u);
  assert.match(localChat, /const sources = relevantSources\(text\)/u);
  assert.match(localChat, /پاسخ را از نظر سازگاری، دقت، حفظ نام‌ها و اعداد و نبود حدس بازبینی کن/u);
  assert.match(localChat, /window\.stopLocalChatGeneration = stopGeneration/u);
  assert.match(speechTool, /window\.sendLocalChatMessage\(message\)/u);
  assert.match(speechTool, /completeLocalVoiceTurn\(/u);
  assert.match(speechTool, /speakText\(\{\s*automaticTone:\s*true/u);
  assert.match(speechTool, /speechDeliverySettings\(speechCore, options\.automaticTone === true \? 'auto'/u);
  assert.match(speechTool, /startLocalPersianRecognition\(\{[\s\S]*?onFinal\(text\)[\s\S]*?processVoiceConversationTurn\(text\)/u);
  assert.match(speechTool, /if \(text\.length > 8000\)/u);
  assert.doesNotMatch(speechTool, /text\.slice\(0,\s*2400\)/u);
  assert.match(speechTool, /input\.value = reply/u);
  assert.match(speechTool, /continuous = false/u);
});

test('starts one-shot fa-IR recognition only after forcing on-device processing', async () => {
  const instances = [];
  class MockRecognition {
    static async available(options) {
      assert.deepEqual(JSON.parse(JSON.stringify(options)), { langs: ['fa-IR'], processLocally: true });
      return 'available';
    }
    constructor() {
      this.processLocally = false;
      instances.push(this);
    }
    start() { this.started = true; this.onstart?.(); }
    stop() { this.stopped = true; this.onend?.(); }
    abort() { this.aborted = true; this.onend?.(); }
  }

  const api = loadSpeechTool(MockRecognition);
  const events = [];
  let transcript = '';
  const capture = await api.startLocalPersianRecognition({
    onState: (state, message) => events.push([state, message]),
    onInterim: text => events.push(['interim', text]),
    onFinal: text => { transcript = text; }
  });
  assert.equal(instances.length, 2, 'one instance probes support and one starts the turn');
  const recognizer = instances[1];
  assert.equal(recognizer.processLocally, true);
  assert.equal(recognizer.continuous, false);
  assert.equal(recognizer.lang, 'fa-IR');
  assert.equal(recognizer.started, true);

  const result = [{ transcript: 'سلام، لطفاً شرایط را توضیح بده' }];
  result.isFinal = true;
  recognizer.onresult({ resultIndex: 0, results: [result] });
  capture.stop();
  assert.equal(recognizer.stopped, true);
  assert.equal(transcript, 'سلام، لطفاً شرایط را توضیح بده');
  assert.ok(events.some(([state]) => state === 'listening'));
  assert.ok(events.some(([state]) => state === 'interim'));
  assert.equal(instances.length, 2, 'a completed turn must not silently reopen the microphone');
});

test('fails closed when local recognition is unavailable or the browser refuses the local-only flag', async () => {
  let fetchCalls = 0;
  const unsupportedWindow = loadSpeechTool(null);
  await assert.rejects(unsupportedWindow.startLocalPersianRecognition(), /تشخیص گفتار محلی فارسی را پشتیبانی نمی‌کند/u);

  class RefusesLocalRecognition {
    static async available() { return 'available'; }
    constructor() { this.started = false; }
    get processLocally() { return false; }
    set processLocally(_value) { /* Simulate a browser that refuses local-only recognition. */ }
    start() { this.started = true; }
  }
  const context = {
    window: {
      SpeechRecognition: RefusesLocalRecognition,
      isSecureContext: true,
      addEventListener() {}
    },
    document: { getElementById: () => null },
    navigator: { onLine: true },
    location: { protocol: 'https:' },
    console,
    Intl,
    URL,
    Blob,
    fetch: () => { fetchCalls++; throw new Error('unexpected network fallback'); },
    setTimeout,
    clearTimeout
  };
  vm.runInNewContext(speechTool, context, { filename: 'speech-tool.js' });
  await assert.rejects(context.window.startLocalPersianRecognition(), /درخواست پردازش محلی را نپذیرفت/u);
  assert.equal(fetchCalls, 0, 'speech recognition must never fall back to an online service');
});

test('reports recognition errors and cancellation without submitting a transcript', async () => {
  const instances = [];
  class MockRecognition {
    static async available() { return 'available'; }
    constructor() { this.processLocally = false; instances.push(this); }
    start() { this.onstart?.(); }
    abort() { this.aborted = true; this.onend?.(); }
  }

  const api = loadSpeechTool(MockRecognition);
  const errors = [];
  let finalized = '';
  await api.startLocalPersianRecognition({
    onError: message => errors.push(message),
    onFinal: text => { finalized = text; }
  });
  const failedRecognizer = instances[1];
  failedRecognizer.onerror({ error: 'network' });
  failedRecognizer.onend();
  assert.equal(errors.length, 1);
  assert.match(errors[0], /شبکه|اتصال|ناموفق|خطا/u);
  assert.equal(finalized, '', 'failed recognition must not submit a partial transcript');

  const cancelApi = loadSpeechTool(MockRecognition);
  let cancelledFinal = '';
  const cancelEvents = [];
  const capture = await cancelApi.startLocalPersianRecognition({
    onState: state => cancelEvents.push(state),
    onFinal: text => { cancelledFinal = text; }
  });
  const activeRecognizer = instances[3];
  const result = [{ transcript: 'این پیام پس از لغو نباید ارسال شود' }];
  result.isFinal = true;
  activeRecognizer.onresult({ resultIndex: 0, results: [result] });
  capture.abort();
  activeRecognizer.onend();
  assert.equal(activeRecognizer.aborted, true);
  assert.equal(cancelledFinal, '');
  assert.ok(cancelEvents.includes('aborted'));
});

test('runs local reply and speech through success, error, and cancellation outcomes', async () => {
  const events = [];
  const success = await completeLocalVoiceTurn({
    text: 'سلام',
    sendMessage: async text => { events.push(['model', text]); return 'پاسخ فارسی'; },
    onReply: reply => events.push(['reply', reply]),
    onStage: stage => events.push(['stage', stage]),
    speak: async reply => { events.push(['speak', reply]); return { success: true }; }
  });
  assert.equal(success.status, 'success');
  assert.deepEqual(events, [
    ['stage', 'generating'], ['model', 'سلام'], ['reply', 'پاسخ فارسی'],
    ['stage', 'speaking'], ['speak', 'پاسخ فارسی']
  ]);

  let didSpeak = false;
  const modelError = await completeLocalVoiceTurn({
    text: 'سؤال',
    sendMessage: async () => { throw new Error('GPU failed'); },
    speak: async () => { didSpeak = true; return { success: true }; }
  });
  assert.equal(modelError.status, 'error');
  assert.equal(modelError.stage, 'model');
  assert.equal(modelError.error.message, 'GPU failed');
  assert.equal(didSpeak, false, 'failed model output must never be read aloud');

  const modelCancelled = await completeLocalVoiceTurn({
    text: 'لغو مدل',
    sendMessage: async () => null,
    speak: async () => { didSpeak = true; return { success: true }; }
  });
  assert.equal(modelCancelled.status, 'cancelled');
  assert.equal(modelCancelled.stage, 'model');
  assert.equal(didSpeak, false, 'a cancelled generation must not start TTS');

  const speechCancelled = await completeLocalVoiceTurn({
    text: 'لغو خوانش',
    sendMessage: async () => 'پاسخ باقی می‌ماند',
    speak: async () => ({ success: false, cancelled: true })
  });
  assert.equal(speechCancelled.status, 'cancelled');
  assert.equal(speechCancelled.stage, 'speech');
  assert.equal(speechCancelled.reply, 'پاسخ باقی می‌ماند');

  const speechError = await completeLocalVoiceTurn({
    text: 'خطای خوانش',
    sendMessage: async () => 'متن باید همچنان دیده شود',
    speak: async () => ({ success: false, message: 'worker failed' })
  });
  assert.equal(speechError.status, 'speech-error');
  assert.equal(speechError.reply, 'متن باید همچنان دیده شود');
});

test('uses automatic sentence-aware delivery for conversational replies and bumps the offline shell', () => {
  const automatic = resolveLocalSpeechDelivery('auto', { rate: 1, pitch: 1, expressiveness: 1.05, pauseScale: 1 });
  assert.equal(automatic.style, 'auto');
  assert.equal(automatic.autoTextProsody, true);
  assert.match(speechTool, /analyzePersianDeliverySequence\(chunks\)/u);
  assert.match(speechTool, /finishSpeechSession\(session, \{ success: true \}\)/u);
  assert.match(serviceWorker, /shahr-advisor-pc-v53/u);
  assert.ok(serviceWorker.includes("'./speech-tool.js'"));
  assert.ok(serviceWorker.includes("'./speech-conversation-core.mjs'"));
  assert.ok(serviceWorker.includes("'./local-chat.js'"));
  assert.match(speechTool, /id="speechConversationCancelTurn"/u);
  assert.match(speechTool, /id="speechConversationCancelReply"/u);
  assert.match(speechTool, /id="speechConversationStopPlayback"/u);
});
