// Bulut ses tanıma (Vercel Serverless, Node 18+)
// iPhone'da tarayıcının kendi ses tanıması ilk seferden sonra sonuç döndürmeyebiliyor.
// Bu yüzden telefon sesi kaydeder (16 kHz, 16 bit, tek kanal ham PCM), burada Google Speech-to-Text ile yazıya çevrilir.
//
// POST /api/stt { audio: base64 PCM (LINEAR16, 16000 Hz, mono) } → { text }
//
// Ortam değişkenleri:
//   STT_PROVIDER   google  (boşsa bulut ses tanıma kapalı; tarayıcı ses tanıması kullanılır)
//   STT_MODE       ios (varsayılan: yalnızca iPhone/iPad) | mobile (iPhone + Android telefonlar) | all (bilgisayar dahil her cihaz)
//   GOOGLE_STT_API_KEY  (yoksa GOOGLE_TTS_API_KEY kullanılır; anahtarda Speech-to-Text API'sine izin olmalı)

const MAX_B64 = 3200000;   // ~60 sn ses (16 kHz × 2 bayt × 60 sn ≈ 1,9 MB → base64 ≈ 2,6 MB)
const GOOGLE_BASE = () => process.env.GOOGLE_STT_BASE_URL || 'https://speech.googleapis.com';
// Türkçe konuşmada sık geçen İngilizce kelimeler: tanıma bunları daha doğru yazar
const PHRASES = ['part time', 'full time', 'LinkedIn', 'feedback', 'deadline', 'case study', 'startup', 'online',
  'Excel', 'PowerPoint', 'KPI', 'staj', 'stajyer', 'mülakat', 'CV', 'STAR', 'workshop', 'remote', 'freelance'];

function sendJson(res, status, obj) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(obj));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return sendJson(res, 405, { error: 'Yalnızca POST' }); }
  const accessCode = process.env.ACCESS_CODE;
  if (accessCode && req.headers['x-access-code'] !== accessCode) return sendJson(res, 401, { error: 'Erişim kodu hatalı' });
  if ((process.env.STT_PROVIDER || '').toLowerCase() !== 'google') return sendJson(res, 400, { error: 'Bulut ses tanıma kapalı (STT_PROVIDER)' });
  const key = process.env.GOOGLE_STT_API_KEY || process.env.GOOGLE_TTS_API_KEY;
  if (!key) return sendJson(res, 500, { error: 'Sunucuda GOOGLE_STT_API_KEY (ya da GOOGLE_TTS_API_KEY) tanımlı değil' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const audio = body && typeof body.audio === 'string' ? body.audio : '';
  if (!audio) return sendJson(res, 400, { error: 'Ses boş' });
  if (audio.length > MAX_B64) return sendJson(res, 400, { error: 'Ses parçası çok uzun (en fazla ~60 sn)' });

  const t0 = Date.now();
  try {
    const r = await fetch(GOOGLE_BASE() + '/v1/speech:recognize?key=' + encodeURIComponent(key), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        config: {
          encoding: 'LINEAR16',
          sampleRateHertz: 16000,
          languageCode: 'tr-TR',
          enableAutomaticPunctuation: true,
          speechContexts: [{ phrases: PHRASES }]
        },
        audio: { content: audio }
      })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = (data.error && data.error.message) || ('HTTP ' + r.status);
      console.error('STT hata', r.status, msg);
      const hint = /not been used|disabled|SERVICE_DISABLED/i.test(msg) ? ' (Google Cloud\'da Speech-to-Text API açık değil)'
        : /API_KEY_SERVICE_BLOCKED|blocked|not authorized/i.test(msg) ? ' (API anahtarında Speech-to-Text API izni yok)' : '';
      return sendJson(res, 502, { error: 'Google: ' + msg + hint });
    }
    const text = (data.results || [])
      .map(x => x.alternatives && x.alternatives[0] ? x.alternatives[0].transcript : '')
      .join(' ').replace(/\s+/g, ' ').trim();
    res.setHeader('server-timing', `provider;dur=${Date.now() - t0}`);
    return sendJson(res, 200, { text });
  } catch (e) {
    console.error('STT hata', e.message);
    return sendJson(res, 502, { error: 'Ses tanıma servisine ulaşılamadı' });
  }
};
