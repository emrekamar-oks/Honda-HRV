// Telaffuz sözlüğü: Türkçe konuşmada sık geçen İngilizce kelimeleri, Türkçe sesin doğru okuyacağı biçimde yazar.
// Yalnızca seslendirilen metne uygulanır; ekranda görünen metin değişmez.
// Kesme işaretli ekler korunur: "part time'da" → "part taym'da".

const LEXICON = [
  [/\bpart[\s-]?time\b/gi, 'part taym'],
  [/\bfull[\s-]?time\b/gi, 'ful taym'],
  [/\blinkedin\b/gi, 'linkdin'],
  [/\bfeedback\b/gi, 'fidbek'],
  [/\bdeadline\b/gi, 'dedlayn'],
  [/\bcase study\b/gi, 'keys stadi'],
  [/\bstart[\s-]?up\b/gi, 'startap'],
  [/\bonline\b/gi, 'onlayn'],
  [/\boffline\b/gi, 'oflayn'],
  [/\bworkshop\b/gi, 'vörkşop'],
  [/\bremote\b/gi, 'rimot'],
  [/\bteamwork\b/gi, 'tim vörk'],
  [/\binternship\b/gi, 'intörnşip'],
  [/\bfreelance\b/gi, 'frilens'],
  [/\bsoft skills?\b/gi, 'soft skils'],
  [/\bhard skills?\b/gi, 'hard skils'],
  [/\binsight\b/gi, 'insayt'],
  [/\bbrand manager\b/gi, 'brend menecır'],
  [/\bproduct manager\b/gi, 'prodakt menecır'],
  [/\bmanager\b/gi, 'menecır'],
  [/\bpowerpoint\b/gi, 'pavır poynt'],
  [/\bexcel\b/gi, 'eksel'],
  [/\bB2B\b/g, 'bi tu bi'],
  [/\bB2C\b/g, 'bi tu si'],
  [/\bKPI\b/g, 'key pi ay'],
];

function applyLexicon(text) {
  let out = String(text || '');
  for (const [re, rep] of LEXICON) out = out.replace(re, rep);
  return out;
}

module.exports = { LEXICON, applyLexicon };
