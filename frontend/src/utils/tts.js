export const speak = (text, lang = 'es-ES') => {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.9;
  speechSynthesis.speak(utterance);
  return utterance;
};

export const pauseSpeech = () => {
  speechSynthesis.pause();
};

export const resumeSpeech = () => {
  speechSynthesis.resume();
};

export const stopSpeech = () => {
  speechSynthesis.cancel();
};