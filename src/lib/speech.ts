export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakGerman(text: string, onEnd?: () => void): boolean {
  if (!isSpeechSupported()) return false;
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'de-DE';
  utterance.rate = 0.98;
  utterance.pitch = 1;

  const voices = window.speechSynthesis.getVoices();
  const germanVoice =
    voices.find((v) => v.lang.toLowerCase().startsWith('de') && v.localService) ??
    voices.find((v) => v.lang.toLowerCase().startsWith('de'));
  if (germanVoice) {
    utterance.voice = germanVoice;
  }

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.speak(utterance);
  return true;
}
