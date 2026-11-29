/*
 * Small, dependency-injected coordinator for one local voice reply.
 * Keeping this boundary pure makes success, failure and cancellation paths
 * testable without a browser microphone, GPU or speech engine.
 */
export async function completeLocalVoiceTurn({
  text,
  sendMessage,
  isActive = () => true,
  onReply = () => {},
  onStage = () => {},
  speak = async () => ({ success: false, message: 'Local speech output is unavailable.' })
} = {}) {
  const transcript = String(text || '').trim();
  if (!transcript) return { status: 'empty', text: transcript };
  if (!isActive()) return { status: 'cancelled', stage: 'before-model', text: transcript };

  onStage('generating');
  let rawReply;
  try {
    if (typeof sendMessage !== 'function') throw new Error('Local chat is unavailable.');
    rawReply = await sendMessage(transcript);
  } catch (error) {
    return { status: 'error', stage: 'model', text: transcript, error };
  }

  if (rawReply === null || !isActive()) return { status: 'cancelled', stage: 'model', text: transcript };
  const reply = typeof rawReply === 'string' ? rawReply.trim() : '';
  if (!reply) {
    return {
      status: 'error',
      stage: 'model',
      text: transcript,
      error: new Error('The local chat did not produce a complete reply.')
    };
  }

  onReply(reply);
  if (!isActive()) return { status: 'cancelled', stage: 'before-speech', text: transcript, reply };
  onStage('speaking');
  try {
    const speech = await speak(reply);
    if (speech && speech.cancelled) return { status: 'cancelled', stage: 'speech', text: transcript, reply, speech };
    if (!speech || speech.success !== true) return { status: 'speech-error', text: transcript, reply, speech };
    return { status: 'success', text: transcript, reply, speech };
  } catch (error) {
    return { status: 'error', stage: 'speech', text: transcript, reply, error };
  }
}
