// Mülakat raporu – cevap bazlı nitel geri bildirim (Vercel Serverless, Node 18+)
// Puan yok: yalnızca güçlü/geliştirilecek yönler ve daha güçlü ifade örnekleri üretir.
// Oturum planına (senaryo + yetkinlik) göre ölçütleri kullanır.

const { COMPETENCIES, SCENARIOS, planQuestions } = require('../lib/pool');
const { readPlan, unresolvedTopics, stripTags } = require('./chat');

const REPORT_PROMPT = `Sen deneyimli bir İK mülakat koçusun. Sana bir deneme mülakatının metni verilecek: Deniz İK uzmanı, Aday ise daha önce mülakat deneyimi olmayan biri. Mülakat sesli yapılmış olabilir; metin konuşmadan çevrilmiştir.

KURALLAR
- Puan verme. Sayı, yüzde ya da not kullanma (yalnızca daha güçlü ifade örneklerinde [X%], [süre] gibi yer tutucu kullanabilirsin).
- Yalnızca adayın gerçekten söylediklerine dayan. Yeni başarı, rakam ya da olay uydurma.
- Geri bildirimi sandviç yöntemiyle ver: önce iyi yanı, sonra geliştirilecek yanı, en sonda ideal yapıyı ve örneği. Geri bildirimi adaya "sen" diliyle, Türkçe ve somut yaz. Genel laflar ("daha iyi olabilir") yerine neyin neden işe yaradığını ya da neyin eksik kaldığını söyle.
- Veri yetersizse ilgili alanda "Yeterli veri yok" yaz.
- "STAR" ya da benzeri teknik adları yazma; ne yapması gerektiğini sade cümlelerle anlat (durumu kısaca, kendi aksiyonunu, nasıl fark yarattığını, sonucu ve ne öğrendiğini).
- Kısa, genel ya da kaçamak bir cevabı güçlü yan gibi sunma.

GÖREV
1. answers: Deniz'in her sorusu ve adayın o soruya cevabı için bir kayıt. Adayın cevabı çok kısaysa yine kaydet, geri bildirimde bunu belirt.
   - question: Deniz'in sorusu (kısa, kendi sözleriyle)
   - excerpt: adayın cevabından, kendi sözleriyle kısa bir alıntı (en fazla bir cümle)
   - good: bu cevapta neyi iyi yaptığı (1–2 cümle, somut)
   - improve: neyi geliştirmesi gerektiği (1–2 cümle, somut; varsa plandaki kritik hatalardan birini adayın cevabına bağlayarak söyle)
   - ideal: bu tür bir soruya ideal cevabın yapısı (1–2 cümle)
   - stronger: aynı olayı daha güçlü anlatmanın bir örneği (1–3 cümle; adayın anlattığına dayan)
2. competencies: plan bölümünde verilen yetkinlik adlarının her biri için nitel seviye ve kısa gerekçe. level değeri şunlardan biri olmalı: "Güçlü", "Gelişiyor", "Geliştirilmeli", "Yeterli veri yok".
3. strengths: 2–3 somut güçlü yan (her biri 1 cümle)
4. improvements: 2–3 somut geliştirme alanı (her biri 1 cümle)
5. nextSteps: bir sonraki provada uygulayacağı 3 somut adım; bu mülakattaki cevaplarına özel (ör. "Staj sorusunda hangi raporu hazırladığını ve kaç kişiye sunduğunu anlatan bir örnek hazırla."). Her biri 1 cümle, emir kipinde.`;

const REPORT_TOOL = {
  name: 'submit_report',
  description: 'Mülakat geri bildirim raporunu bu araçla, yapılandırılmış biçimde gönder.',
  input_schema: {
    type: 'object',
    properties: {
      answers: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            question: { type: 'string' },
            excerpt: { type: 'string' },
            good: { type: 'string' },
            improve: { type: 'string' },
            ideal: { type: 'string' },
            stronger: { type: 'string' }
          },
          required: ['question', 'excerpt', 'good', 'improve', 'ideal', 'stronger']
        }
      },
      competencies: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            level: { type: 'string', enum: ['Güçlü', 'Gelişiyor', 'Geliştirilmeli', 'Yeterli veri yok'] },
            reason: { type: 'string' }
          },
          required: ['name', 'level', 'reason']
        }
      },
      strengths: { type: 'array', items: { type: 'string' } },
      improvements: { type: 'array', items: { type: 'string' } },
      nextSteps: { type: 'array', items: { type: 'string' } }
    },
    required: ['answers', 'competencies', 'strengths', 'improvements', 'nextSteps']
  }
};

const MAX_CHARS = 2000;  // tek mesajda en fazla karakter
const MAX_TURNS = 80;    // rapor için en fazla mesaj

// Plana göre rapor bağlamı: sorulan sorular, değerlendirilecek yetkinlikler ve ölçütler.
function reportContext(plan, topics) {
  const sc = SCENARIOS[plan.scenario];
  const comp = COMPETENCIES[plan.competency];
  const fixed = planQuestions(plan).map((f, i) => `${i + 1}. ${f.question}` + (f.lookingFor ? ` (iyi cevapta aranan: ${f.lookingFor})` : '')).join('\n');
  return `MÜLAKAT PLANI
Senaryo: ${sc.name}
Bu oturumda sorulan sorular:
${fixed}
Ek yetkinlik sorusu: ${comp.name} (${comp.purpose})
Bu yetkinlikte ölçüt: ${comp.lookingFor}
Cevapta aranacak noktalar: ${comp.points.join(' | ')}
STAR yapısı: ${comp.star}
Metrik ve araçlar (yalnızca yer tutucu ile): ${comp.metrics} Araçlar: ${comp.tools}
Kritik hatalar: ${comp.mistakes.join(' | ')}
İdeal cevap yapısı: ${comp.idealStructure}
Uzman ipucu: ${comp.proTip}

competencies bölümünde yalnızca şu üç adı kullan: "${comp.name}", "Kendini ifade", "Analitik düşünme".${topics && topics.length ? `

YETERSİZ KALAN KONULAR (Deniz bu konularda ana soru ve takip sorusuna rağmen yeterli cevap alamadı ve sonraki soruya geçti):
${topics.map((t, i) => `${i + 1}) "${t.question}"`).join('\n')}
Bu konuları answers listesinde tek kayıt olarak topla (ana soru + takip soruları). O kaydın improve alanında neden yeterli bulunmadığını ayrıntılı yaz: eksik kalan parça (durum, görev, kişisel eylem, ölçülebilir sonuç), cevabın neden ikna edici olmadığı (adayın kendi sözlerinden örnekle) ve nasıl tamamlanabileceği. improve alanı bu kayıtlarda 3–4 cümle olabilir.` : ''}`;
}

function parseJson(text) {
  const s = text.indexOf('{');
  const e = text.lastIndexOf('}');
  if (s < 0 || e < 0) return null;
  try { return JSON.parse(text.slice(s, e + 1)); } catch { return null; }
}

async function callModel(base, apiKey, body) {
  const r = await fetch(base + '/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify(body)
  });
  const data = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, data };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Yalnızca POST' });
  }

  const accessCode = process.env.ACCESS_CODE;
  if (accessCode && req.headers['x-access-code'] !== accessCode) {
    return res.status(401).json({ error: 'Erişim kodu hatalı' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Sunucuda ANTHROPIC_API_KEY tanımlı değil' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const messages = Array.isArray(body && body.messages) ? body.messages : [];

  // Sistem işaretlerini ([Mülakat başladı] vb.) transkriptten çıkar; kalan konuşmayı etiketle.
  const lines = messages
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .filter(m => !(m.role === 'user' && m.content.trim().startsWith('[')))
    .slice(-MAX_TURNS)
    .map(m => (m.role === 'assistant' ? 'Deniz: ' : 'Aday: ') + stripTags(m.content).slice(0, MAX_CHARS));

  if (lines.length < 2) return res.status(400).json({ error: 'Rapor için yeterli konuşma yok' });

  const transcript = lines.join('\n');
  const plan = readPlan(messages);

  try {
    const base = process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com';
    const reqBody = {
      model: process.env.MODEL || 'claude-sonnet-5-5',
      max_tokens: 4000,
      thinking: { type: 'disabled' },
      system: [
        { type: 'text', text: REPORT_PROMPT, cache_control: { type: 'ephemeral' } },
        { type: 'text', text: reportContext(plan, unresolvedTopics(messages.filter(m => m && typeof m.content === 'string'))) }
      ],
      tools: [REPORT_TOOL],
      tool_choice: { type: 'tool', name: 'submit_report' },
      messages: [{ role: 'user', content: 'Mülakat metni:\n\n' + transcript + '\n\nRaporu submit_report aracıyla gönder.' }]
    };
    let out = await callModel(base, apiKey, reqBody);
    if (!out.ok && out.status === 400) {
      const msg = JSON.stringify(out.data);
      if (msg.includes('thinking')) delete reqBody.thinking;
      if (msg.includes('tool')) {
        // Araç zorlaması desteklenmiyorsa düz metin JSON'a dön
        delete reqBody.tools; delete reqBody.tool_choice;
        reqBody.messages[0].content += '\n\nYanıtı yalnızca geçerli bir JSON nesnesi olarak ver.';
      }
      out = await callModel(base, apiKey, reqBody);
    }
    if (!out.ok) {
      console.error('Rapor Anthropic hata', out.status, out.data);
      return res.status(502).json({ error: 'Rapor hazırlanamadı', detail: out.data && out.data.error && out.data.error.message });
    }
    const data = out.data;
    if (data.stop_reason === 'max_tokens') console.error('Rapor token sınırında kesildi');
    const toolBlock = (data.content || []).find(b => b.type === 'tool_use' && b.name === 'submit_report');
    const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
    const report = toolBlock ? toolBlock.input : parseJson(text);
    if (!report) {
      console.error('Rapor JSON okunamadı', text.slice(0, 300));
      return res.status(502).json({ error: 'Rapor biçimi okunamadı' });
    }
    return res.status(200).json({ report });
  } catch (e) {
    console.error(e);
    return res.status(502).json({ error: 'Rapor hazırlanamadı' });
  }
};
