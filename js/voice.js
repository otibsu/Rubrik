// Hanya tawarkan narasi jika perangkat menyediakan suara Indonesia lokal.
export function localVoice(synth) {
  try {
    return synth?.getVoices().find((v) => v.localService && /^(id|in)([-_]|$)/i.test(v.lang));
  } catch {
    return null;
  }
}
let current;
export function stopReading() {
  if (current) {
    current = null;
    window.speechSynthesis?.cancel();
  }
}
export function readStep(text, volume, failed) {
  const synth = window.speechSynthesis,
    voice = localVoice(synth);
  if (!voice || !window.SpeechSynthesisUtterance) return failed();
  stopReading();
  const line = new SpeechSynthesisUtterance(text);
  current = line;
  line.voice = voice;
  line.lang = voice.lang;
  line.volume = volume / 100;
  line.rate = 0.9;
  line.onend = () => {
    if (current === line) current = null;
  };
  line.onerror = () => {
    if (current === line) {
      current = null;
      failed();
    }
  };
  try {
    synth.speak(line);
  } catch {
    current = null;
    failed();
  }
}
