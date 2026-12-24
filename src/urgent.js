// Words that get a fixed reply at once. A starting list in English, not clinically reviewed; it will miss things.
// It matches even after "no": an unneeded warning is better than a missed one.
const URGENT = 'This chat cannot help with urgent problems. Contact your doctor or emergency services now.';

const WORDS = [
  /chest (pain|pressure|tightness)/, /(can ?not|cant|unable to|hard to|difficulty|trouble) breath/, /breathless|short(ness)? of breath/,
  /faint(ed|ing)?\b|passed out|unconscious|not waking/, /seizure|convulsion|fits\b/, /stroke|face droop|slurred/,
  /(severe|heavy) bleeding|bleeding heavily|vomiting blood/, /very confused|sudden confusion/, /overdose/,
  /suicid|kill myself|want to die|end my life/, /emergency|ambulance/
];

const isUrgent = (text) => {
  const plain = text.toLowerCase().replace(/['’]/g, '').replace(/\s+/g, ' ');
  return WORDS.some((word) => word.test(plain));
};

module.exports = { isUrgent, URGENT };
