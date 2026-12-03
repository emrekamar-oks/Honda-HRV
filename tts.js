// Bulut seslendirme (Vercel Serverless, Node 18+)
// Deniz'in sesi her cihazda aynı olsun diye metni sunucuda sese çevirir.
//
// GET  /api/tts?action=config                 → { provider, eleven, google }
// GET  /api/tts?action=voices&provider=…      → { voices: [{ id, name, info }] }
// POST /api/tts { text, provider?, voice?, model?, lexicon?, prev?, next? } → audio/mpeg
// POST /api/tts { action: 'preview', text }   → { text } (sözlük uygulanmış metin)
//
// Ortam değişkenleri:
//   TTS_PROVIDER   elevenlabs | google   (boşsa uygulama tarayıcı sesini kullanır)
//   TTS_VOICE      ElevenLabs voice_id ya da Google ses adı (örn. tr-TR-Chirp3-HD-…)
//   TTS_VOICE_F / TTS_VOICE_M   kadın ve erkek müşteri için ayrı ses (boşsa TTS_VOICE kullanılır)
//   TTS_MODEL      ElevenLabs model_id (varsayılan eleven_multilingual_v2)
//   TTS_LEXICON    auto | 1 | 0  (auto: Google'da açık, ElevenLabs'te kapalı)
//   ELEVENLABS_API_KEY, GOOGLE_TTS_API_KEY

const { applyLexicon } = require('../lib/lexicon');

const MAX_CHARS = 2500;
const PROVIDERS = ['elevenlabs', 'google'];
const ELEVEN_BASE = () => process.env.ELEVENLABS_BASE_URL || 'https://api.elevenlabs.io';
const GOOGLE_BASE = () => process.env.GOOGLE_TTS_BASE_URL || 'https://texttospeech.googleapis.com';

function httpErr(status, message) { const e = new Error(message); e.status = status; return e; }
async function errText(r) {
  const t = await r.text().catch(() => '');
  try { const j = JSON.parse(t); return (j.detail && (j.detail.message || j.detail)) || (j.error && (j.error.message || j.error)) || t; }
  catch { return t.slice(0, 300); }
}
function sendJson(res, status, obj) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(obj));
}
function useLexicon(provider, flag) {
  if (typeof flag === 'boolean') return flag;
  const env = (process.env.TTS_LEXICON || 'auto').toLowerCase();
  if (env === '1' || env === 'true') return true;
  if (env === '0' || env === 'false') return false;
  return provider === 'google';
}

// ---------- ElevenLabs ----------
async function elevenSpeak({ text, voice, model, prev, next }) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw httpErr(500, 'Sunucuda ELEVENLABS_API_KEY tanımlı değil');
  if (!voice) throw httpErr(400, 'ElevenLabs için ses kimliği (voice) gerekli');
  const model_id = model || 'eleven_multilingual_v2';
  const body = { text, model_id, voice_settings: { stability: 0.5, similarity_boost: 0.75 } };
  if (/(flash|turbo)_v2_5/.test(model_id)) body.language_code = 'tr';
  if (prev) body.previous_text = prev.slice(-500);
  if (next) body.next_text = next.slice(0, 500);
  const url = ELEVEN_BASE() + '/v1/text-to-speech/' + encodeURIComponent(voice) + '?output_format=mp3_44100_128';
  const opts = b => ({ method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' }, body: JSON.stringify(b) });
  let r = await fetch(url, opts(body));
  if (r.status === 400 || r.status === 422) {
    // Bazı modeller ek alanları (dil, önceki/sonraki metin) desteklemiyor: yalın istekle tekrar dene.
    console.error('ElevenLabs ilk istek reddedildi, yalın istekle deneniyor:', await errText(r));
    r = await fetch(url, opts({ text, model_id }));
  }
  if (!r.ok) throw httpErr(502, 'ElevenLabs: ' + (await errText(r)));
  return Buffer.from(await r.arrayBuffer());
}
async function elevenVoices() {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw httpErr(500, 'Sunucuda ELEVENLABS_API_KEY tanımlı değil');
  const r = await fetch(ELEVEN_BASE() + '/v1/voices', { headers: { 'xi-api-key': key } });
  if (!r.ok) throw httpErr(502, 'ElevenLabs: ' + (await errText(r)));
  const data = await r.json();
  return (data.voices || []).map(v => {
    const l = v.labels || {};
    const info = [l.language, l.accent, l.gender, l.age, v.category].filter(Boolean).join(' · ');
    return { id: v.voice_id, name: v.name, info, turkish: /turk|türk|\btr\b/i.test(JSON.stringify(l) + ' ' + v.name) };
  }).sort((a, b) => (b.turkish - a.turkish) || a.name.localeCompare(b.name));
}

// ---------- Google Cloud TTS ----------
function googleTier(name) {
  if (/Chirp3-HD/i.test(name)) return 'Chirp 3 HD';
  if (/Chirp-HD/i.test(name)) return 'Chirp HD';
  if (/Neural2/i.test(name)) return 'Neural2';
  if (/Wavenet/i.test(name)) return 'WaveNet';
  if (/Standard/i.test(name)) return 'Standard';
  return '';
}
async function googleSpeak({ text, voice }) {
  const key = process.env.GOOGLE_TTS_API_KEY;
  if (!key) throw httpErr(500, 'Sunucuda GOOGLE_TTS_API_KEY tanımlı değil');
  const v = { languageCode: 'tr-TR' };
  if (voice) v.name = voice;
  const r = await fetch(GOOGLE_BASE() + '/v1/text:synthesize?key=' + encodeURIComponent(key), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ input: { text }, voice: v, audioConfig: { audioEncoding: 'MP3' } })
  });
  if (!r.ok) throw httpErr(502, 'Google: ' + (await errText(r)));
  const data = await r.json();
  if (!data.audioContent) throw httpErr(502, 'Google: boş ses');
  return Buffer.from(data.audioContent, 'base64');
}
async function googleVoices() {
  const key = process.env.GOOGLE_TTS_API_KEY;
  if (!key) throw httpErr(500, 'Sunucuda GOOGLE_TTS_API_KEY tanımlı değil');
  const r = await fetch(GOOGLE_BASE() + '/v1/voices?languageCode=tr-TR&key=' + encodeURIComponent(key));
  if (!r.ok) throw httpErr(502, 'Google: ' + (await errText(r)));
  const data = await r.json();
  const order = ['Chirp 3 HD', 'Chirp HD', 'Neural2', 'WaveNet', 'Standard', ''];
  return (data.voices || [])
    .filter(v => (v.languageCodes || []).some(c => /^tr/i.test(c)))
    .map(v => { const tier = googleTier(v.name); return { id: v.name, name: v.name, tier, info: [tier, v.ssmlGender && v.ssmlGender.toLowerCase()].filter(Boolean).join(' · ') }; })
    .sort((a, b) => order.indexOf(a.tier) - order.indexOf(b.tier) || a.name.localeCompare(b.name));
}

module.exports = async function handler(req, res) {
  const accessCode = process.env.ACCESS_CODE;
  if (accessCode && req.headers['x-access-code'] !== accessCode) return sendJson(res, 401, { error: 'Erişim kodu hatalı' });

  try {
    if (req.method === 'GET') {
      const q = req.query || Object.fromEntries(new URL(req.url, 'http://x').searchParams);
      if (q.action === 'config') {
        const p = (process.env.TTS_PROVIDER || '').toLowerCase();
        return sendJson(res, 200, {
          provider: PROVIDERS.includes(p) ? p : '',
          eleven: !!process.env.ELEVENLABS_API_KEY,
          google: !!process.env.GOOGLE_TTS_API_KEY,
          // Bulut ses tanıma (api/stt.js): STT_PROVIDER=google; STT_MODE=ios (varsayılan) ya da all
          stt: (process.env.STT_PROVIDER || '').toLowerCase() === 'google' ? 'google' : '',
          sttMode: ['all', 'mobile'].includes((process.env.STT_MODE || '').toLowerCase()) ? process.env.STT_MODE.toLowerCase() : 'ios'
        });
      }
      if (q.action === 'voices') {
        if (q.provider === 'elevenlabs') return sendJson(res, 200, { voices: await elevenVoices() });
        if (q.provider === 'google') return sendJson(res, 200, { voices: await googleVoices() });
        return sendJson(res, 400, { error: 'Bilinmeyen servis' });
      }
      return sendJson(res, 400, { error: 'Bilinmeyen istek' });
    }
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return sendJson(res, 405, { error: 'Yalnızca GET/POST' }); }

    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
    body = body || {};
    const raw = typeof body.text === 'string' ? body.text.trim() : '';
    if (!raw) return sendJson(res, 400, { error: 'Metin boş' });
    if (raw.length > MAX_CHARS) return sendJson(res, 400, { error: 'Metin çok uzun (en fazla ' + MAX_CHARS + ' karakter)' });

    const provider = String(body.provider || process.env.TTS_PROVIDER || '').toLowerCase();
    if (!PROVIDERS.includes(provider)) return sendJson(res, 400, { error: 'Seslendirme servisi seçilmemiş (TTS_PROVIDER)' });
    const lex = useLexicon(provider, body.lexicon);
    const text = lex ? applyLexicon(raw) : raw;

    if (body.action === 'preview') return sendJson(res, 200, { text, lexicon: lex });

    // Müşteri cinsiyetine göre ses: TTS_VOICE_F (kadın) ve TTS_VOICE_M (erkek); tanımlı değilse TTS_VOICE.
    const byGender = body.gender === 'm' ? process.env.TTS_VOICE_M : body.gender === 'f' ? process.env.TTS_VOICE_F : '';
    const voice = String(body.voice || byGender || process.env.TTS_VOICE || '');
    const model = String(body.model || process.env.TTS_MODEL || '');
    const prev = typeof body.prev === 'string' ? (lex ? applyLexicon(body.prev) : body.prev) : '';
    const next = typeof body.next === 'string' ? (lex ? applyLexicon(body.next) : body.next) : '';

    const tp = Date.now();
    const audio = provider === 'elevenlabs'
      ? await elevenSpeak({ text, voice, model, prev, next })
      : await googleSpeak({ text, voice });

    res.statusCode = 200;
    res.setHeader('content-type', 'audio/mpeg');
    res.setHeader('cache-control', 'no-store');
    res.setHeader('x-tts-chars', String(text.length));
    res.setHeader('server-timing', `provider;dur=${Date.now() - tp}`);
    return res.end(audio);
  } catch (e) {
    console.error('TTS hata', e.status || '', e.message);
    return sendJson(res, e.status || 502, { error: e.message || 'Seslendirme yapılamadı' });
  }
};
