// SimulAI light demo – satış görüşmesi raporu (Vercel Serverless, Node 18+)
// Satış adımları (puan ve nitel seviye), mesaj bazlı geri bildirim, itiraz karşılama ve bilgi doğruluğu üretir.
// Müşterinin gizli ikna seviyesi etiketlerden okunur ve rapora veri olarak verilir.

const { PERSONAS, STEPS, SCENARIO, VEHICLE_FACTS, BROCHURE, BROCHURE_KEYS, BROCHURE_MARK } = require('../lib/pool');
const { readPlan, readTags, readState, stripTags } = require('./chat');

const REPORT_PROMPT = `Sen deneyimli bir otomotiv satış koçusun. Sana bir deneme satış görüşmesinin metni verilecek: "Müşteri" yapay zekânın oynadığı müşteri, "Danışman" ise Honda satış danışmanı olarak pratik yapan kişi. Görüşme sesli yapılmış olabilir; metin konuşmadan çevrilmiştir (yazım ve noktalama hataları olabilir).

Müşterinin her yanıtının yanında, o yanıtın ardından müşterinin gizli ikna seviyesi (0–3) ve masadaki itiraz kodu verilir. Bu seviye, danışmanın o ana kadarki mesajlarının müşteriyi nasıl etkilediğinin ölçüsüdür; yorumlarını buna bağla (ör. "Bu mesajdan sonra müşterinin seviyesi 1'den 2'ye çıktı çünkü...").

KURALLAR
- Yalnızca danışmanın gerçekten söylediklerine dayan. Söylemediği bir şeyi söylemiş gibi yazma, yeni olay ya da rakam uydurma.
- Raporu kısa tut: reason, better, note, effect, improve alanlarının her biri en fazla bir ya da iki kısa cümle; yanıt uzadığında kesilir.
- Geri bildirimi danışmana "sen" diliyle, Türkçe, kısa ve somut yaz. Genel laflar ("daha iyi olabilir") yerine neyin neden işe yaradığını ya da neyin eksik kaldığını, danışmanın kendi sözünden kısa bir alıntıyla söyle.
- "Daha güçlü ifade" örneklerini danışmanın kendi cümlesini baz alarak, doğal konuşma dilinde ve araç bilgi kartındaki doğru bilgilerle yaz; kartta olmayan rakam kullanma.
- Satış tekniği isimleri yazma; ne yapılması gerektiğini sade cümlelerle anlat.
- Veri yetersizse ilgili alanda "Yeterli veri yok" yaz ve skoru 1 ver.
- Bilgi doğruluğunda danışmanın bilgi kartıyla çelişen, abartılı ya da kanıtsız her iddiasını işaretle; dürüstçe "bilmiyorum, öğrenip yazılı veririm" demeyi olumlu say.
- Müşteri görüşmeyi kabul, düşüneceğim ya da ret ile kapattıysa bunu özet olarak kullan.
- Transkriptte "(Danışman HR-V broşürünün ... bölümünü müşteriye gösterdi)" satırı, danışmanın sanal broşürü açıp müşteriye gösterdiğini belirtir; hemen ardından müşteri o bölümden bir soru sorar. Danışmanın bu soruya cevabını da "answers" ve "facts" için değerlendir. Broşürü hiç göstermediyse bunu "Ürün sunumu" adımında bir fırsat kaçırma olarak (zorunlu saymadan) belirt.
- "Kapanış ve deneme sürüşü" adımını şuna göre puanla: danışman konuşulanları özetledi mi, müşteriyi somut bir deneme sürüşüne (gün/saat) davet etti mi, onay aldı mı? Yalnızca fiyat ya da teklif önermek bu adımı tamamlamaz.
- "İhtiyaç analizi" adımında danışmanın kaç kişi, nasıl bir araç, yılda kaç km, uzun yol sıklığı, ne taşıdığı, bütçe gibi soruları sorup sormadığına bak; sormadığı gizli bilgileri adım gerekçesinde kısaca say.

PUANLAMA (steps.score, 1–5 tam sayı)
1 = yapılmadı ya da zarar verdi; 2 = zayıf; 3 = kısmen yapıldı; 4 = iyi; 5 = çok iyi, müşteriyi gerçekten ileri taşıdı.
level değeri skora uyumlu olsun: 5 ve 4 → "Güçlü", 3 → "Gelişiyor", 2 ve 1 → "Geliştirilmeli"; veri yoksa "Yeterli veri yok".

GÖREV (submit_report aracıyla gönder)
0. dimensions: tam olarak şu dört boyut için, bu sırayla ve adlarını aynen kullanarak birer kayıt (name, score 1–5, level, reason, better):
   - "Satış teknikleri": beş adımın genel uygulanışı (karşılama, ihtiyaç analizi, sunum, itiraz, kapanış ve deneme sürüşü). Puanı adım puanlarının ortalamasına yakın ver.
   - "Ürün bilgisi ve detaya hakimiyet": HR-V e:HEV ve gerektiğinde rakip hakkında verdiği bilgilerin doğruluğu, derinliği, rakamları doğru kullanması, broşürdeki bilgiyi doğru yorumlaması; bilmediğinde dürüst davranması. Hiç ürün bilgisi vermediyse skor 1–2 ve "Yeterli veri yok" olmasın, bilgi vermemesi zayıflıktır.
   - "Doğru ürünü doğru konumlandırma": müşterinin ihtiyaç analizinde öğrendiği bilgiyi (kullanım, yolculuk, bagaj, bütçe, öncelik) HR-V e:HEV ve uygun donanımla eşleştirdi mi, özelliği faydaya bağladı mı, uygun donanım (Elegance, Advance, Style+) ya da farklı bir araç gerekiyorsa dürüstçe söyledi mi.
   - "İkna kabiliyeti": müşterinin ikna seviyesi seyrine, itirazların karşılanmasına, güven oluşturmasına ve deneme sürüşüne ikna etmesine bak.
   reason: 1–2 cümle, danışmanın sözünden kısa alıntıyla. better: bu boyutta bir sonraki seferde neyi nasıl daha iyi yapması gerektiği, 1–2 cümle, somut ve emir kipinde (genel laf yok).
1. steps: adım listesindeki her adım için bir kayıt (name, score, level, reason: 1–2 cümle, danışmanın sözünden alıntıyla; better: bu adımda neyi daha iyi yapmalıydı, 1 cümle somut; adım zaten çok iyiyse "Bu adımı aynı şekilde sürdür" yaz).
2. answers: danışmanın önemli mesajları için kayıt (en fazla 6 tane; müşteri itirazı olan ya da seviyeyi değiştiren mesajları seç).
   - customer: müşterinin o andaki sözü ya da itirazı (kısa)
   - excerpt: danışmanın cevabından kısa bir alıntı (en fazla bir cümle)
   - effect: müşterinin ikna seviyesine etkisi (ör. "1 → 2", "değişmedi", "2 → 1")
   - good: neyi iyi yaptı (1–2 cümle, somut; yoksa "Belirgin bir güçlü yan yok")
   - improve: neyi geliştirmeli (1–2 cümle, somut)
   - stronger: aynı noktada daha güçlü bir cevap örneği (1–3 cümle)
3. objections: müşterinin ortaya koyduğu her itiraz için (topic, status: "Karşılandı", "Kısmen" ya da "Karşılanmadı", note: 1 cümle).
4. facts: danışmanın söylediği doğrulanabilir 2–4 bilgi iddiası (claim, verdict: "Doğru", "Abartılı" ya da "Yanlış / kanıtsız", note: kısa gerekçe). Hiç iddia yoksa boş dizi.
5. strengths: 2–3 somut güçlü yan (her biri 1 cümle)
6. improvements: 2–3 somut geliştirme alanı (her biri 1 cümle)
7. nextSteps: bir sonraki provada uygulayacağı 3 somut adım, bu görüşmedeki sözlerine özel; her biri 1 cümle, emir kipinde.
8. summary: görüşmenin 2 cümlelik özeti ve sonucu.`;

const REPORT_TOOL = {
  name: 'submit_report',
  description: 'Satış görüşmesi geri bildirim raporunu bu araçla, yapılandırılmış biçimde gönder.',
  input_schema: {
    type: 'object',
    properties: {
      summary: { type: 'string' },
      dimensions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string', enum: ['Satış teknikleri', 'Ürün bilgisi ve detaya hakimiyet', 'Doğru ürünü doğru konumlandırma', 'İkna kabiliyeti'] },
            score: { type: 'integer', minimum: 1, maximum: 5 },
            level: { type: 'string', enum: ['Güçlü', 'Gelişiyor', 'Geliştirilmeli'] },
            reason: { type: 'string' },
            better: { type: 'string' }
          },
          required: ['name', 'score', 'level', 'reason', 'better']
        }
      },
      steps: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            score: { type: 'integer', minimum: 1, maximum: 5 },
            level: { type: 'string', enum: ['Güçlü', 'Gelişiyor', 'Geliştirilmeli', 'Yeterli veri yok'] },
            reason: { type: 'string' },
            better: { type: 'string' }
          },
          required: ['name', 'score', 'level', 'reason', 'better']
        }
      },
      answers: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            customer: { type: 'string' },
            excerpt: { type: 'string' },
            effect: { type: 'string' },
            good: { type: 'string' },
            improve: { type: 'string' },
            stronger: { type: 'string' }
          },
          required: ['customer', 'excerpt', 'effect', 'good', 'improve', 'stronger']
        }
      },
      objections: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            topic: { type: 'string' },
            status: { type: 'string', enum: ['Karşılandı', 'Kısmen', 'Karşılanmadı'] },
            note: { type: 'string' }
          },
          required: ['topic', 'status', 'note']
        }
      },
      facts: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            claim: { type: 'string' },
            verdict: { type: 'string', enum: ['Doğru', 'Abartılı', 'Yanlış / kanıtsız'] },
            note: { type: 'string' }
          },
          required: ['claim', 'verdict', 'note']
        }
      },
      strengths: { type: 'array', items: { type: 'string' } },
      improvements: { type: 'array', items: { type: 'string' } },
      nextSteps: { type: 'array', items: { type: 'string' } }
    },
    required: ['summary', 'dimensions', 'steps', 'answers', 'objections', 'facts', 'strengths', 'improvements', 'nextSteps']
  }
};

const MAX_CHARS = 2000;  // tek mesajda en fazla karakter
const MAX_TURNS = 80;    // rapor için en fazla mesaj

const OUTCOME_TEXT = {
  kabul: 'Müşteri deneme sürüşünü kabul etti',
  dusunecegim: 'Müşteri "düşüneceğim" dedi; karar vermedi',
  ret: 'Müşteri vazgeçti'
};

function brochureKey(text) {
  const t = String(text || '').trim();
  if (!t.startsWith(BROCHURE_MARK)) return '';
  const m = t.slice(BROCHURE_MARK.length).match(/[a-z]+/);
  return m && BROCHURE_KEYS.includes(m[0]) ? m[0] : '';
}

function reportContext(plan, meta) {
  const p = PERSONAS[plan.persona];
  const steps = STEPS.map((s, i) => `${i + 1}. ${s.name}: ${s.what}`).join('\n');
  return `GÖRÜŞME BAĞLAMI
Senaryo: ${SCENARIO.intro}
Müşteri: ${p.name}. ${p.kimlik}
Müşterinin itirazları: ${p.itirazlar.filter(x => x.kod !== 'yok').map(x => `[${x.kod}] ${x.ne}`).join(' | ')}
Müşterinin gizli bilgileri (danışman doğru soruyla ortaya çıkarmalıydı): ${p.gizli.join(' | ')}
Müşteriyi ne yumuşatır: ${p.yumusama}
Müşteriyi ne sertleştirir: ${p.sert}
${p.rubrik}

DEĞERLENDİRİLECEK SATIŞ ADIMLARI (steps listesinde bu adları aynen kullan)
${steps}

Müşterinin ikna seviyesi seyri (her müşteri yanıtından sonra): ${meta.trajectory.join(' → ') || '—'}
Sonuç: ${meta.outcomeText}
Gösterilen broşür bölümleri: ${(meta.brochure || []).join(', ') || 'hiçbiri'}

${VEHICLE_FACTS}`;
}

// Etiketli geçmişten sunucu tarafında hesaplanan veriler: seyir, sonuç, son seviye.
function buildMeta(messages) {
  const trajectory = [];
  let sonuc = '';
  for (const m of messages) {
    if (!m || m.role !== 'assistant' || typeof m.content !== 'string') continue;
    const t = readTags(m.content);
    if (t.ikna !== null) trajectory.push(t.ikna);
    if (t.sonuc) sonuc = t.sonuc;
  }
  const st = readState(messages);
  const brochure = [...new Set(messages.filter(m => m && m.role === 'user').map(m => brochureKey(m.content)).filter(Boolean))].map(k => BROCHURE[k].title);
  return { brochure, trajectory, outcome: sonuc || 'dusunecegim', outcomeText: OUTCOME_TEXT[sonuc] || 'Görüşme kapanışsız bitti', level: st.level, turns: st.advisorTurns };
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

  // Sistem işaretlerini ([Görüşme başladı] vb.) transkriptten çıkar. Müşteri satırlarına ikna seviyesi ve itiraz notu eklenir.
  const lines = messages
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .filter(m => !(m.role === 'user' && m.content.trim().startsWith('[') && !brochureKey(m.content)))
    .slice(-MAX_TURNS)
    .map(m => {
      if (m.role === 'user' && brochureKey(m.content)) return `(Danışman HR-V broşürünün "${BROCHURE[brochureKey(m.content)].title}" bölümünü müşteriye gösterdi)`;
      if (m.role === 'user') return 'Danışman: ' + m.content.slice(0, MAX_CHARS);
      const t = readTags(m.content);
      const note = t.ikna !== null ? ` (yanıttan sonra ikna seviyesi ${t.ikna}/3` + (t.itiraz && t.itiraz !== 'yok' ? `, itiraz: ${t.itiraz}` : '') + (t.sonuc ? `, sonuç: ${t.sonuc}` : '') + ')' : '';
      return 'Müşteri' + note + ': ' + stripTags(m.content).slice(0, MAX_CHARS);
    });

  if (lines.length < 3) return res.status(400).json({ error: 'Rapor için yeterli konuşma yok' });

  const transcript = lines.join('\n');
  const plan = readPlan(messages);
  const meta = buildMeta(messages);

  try {
    const base = process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com';
    const reqBody = {
      model: process.env.MODEL || 'claude-sonnet-5-5',
      max_tokens: 8000,
      ...(process.env.THINKING_FIELD ? { thinking: { type: 'disabled' } } : {}), // bu modeller alanı reddediyor; yalnızca THINKING_FIELD tanımlıysa gönderilir
      system: [
        { type: 'text', text: REPORT_PROMPT, cache_control: { type: 'ephemeral' } },
        { type: 'text', text: reportContext(plan, meta) }
      ],
      tools: [REPORT_TOOL],
      tool_choice: { type: 'tool', name: 'submit_report' },
      messages: [{ role: 'user', content: 'Görüşme metni:\n\n' + transcript + '\n\nRaporu submit_report aracıyla gönder.' }]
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
    let data = out.data;
    const pick = d => {
      const tb = (d.content || []).find(b => b.type === 'tool_use' && b.name === 'submit_report');
      const tx = (d.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
      return { report: tb ? tb.input : parseJson(tx), text: tx };
    };
    let { report, text } = pick(data);
    // Rapor token sınırında kesildiyse ya da okunamadıysa: daha kısa yazması ve daha geniş sınırla bir kez daha dene
    if (data.stop_reason === 'max_tokens' || !report || !Array.isArray(report.dimensions) || !Array.isArray(report.steps)) {
      console.error('Rapor eksik/kesildi, kısa biçimle yeniden deneniyor', data.stop_reason);
      reqBody.max_tokens = 12000;
      reqBody.messages[0].content += '\n\nÇOK KISA YAZ: her reason, better, note, effect ve improve alanı en fazla bir cümle (en fazla 20 kelime); answers en fazla 4 kayıt; strengths, improvements ve nextSteps en fazla 3 madde. dimensions ve steps alanlarını mutlaka eksiksiz doldur.';
      const out2 = await callModel(base, apiKey, reqBody);
      if (out2.ok) { data = out2.data; ({ report, text } = pick(data)); }
    }
    if (!report) {
      console.error('Rapor JSON okunamadı', data.stop_reason, text.slice(0, 300));
      return res.status(502).json({ error: 'Rapor biçimi okunamadı', detail: 'Model raporu tamamlayamadı (' + (data.stop_reason || '?') + '). Yeniden dene.' });
    }
    // Puanlar sunucuda hesaplanır, modele bırakılmaz:
    // "Satış teknikleri" = adım puanlarının ortalaması; genel puan = dört boyutun ortalaması (1–5 → 0–100).
    const scored = (report.steps || []).filter(s => Number.isFinite(s.score) && s.level !== 'Yeterli veri yok');
    const techAvg = scored.length ? scored.reduce((a, s) => a + s.score, 0) / scored.length : null;
    const lvl = v => v >= 4 ? 'Güçlü' : v === 3 ? 'Gelişiyor' : 'Geliştirilmeli';
    const dims = Array.isArray(report.dimensions) ? report.dimensions : [];
    if (techAvg !== null) {
      const t = dims.find(d => d && d.name === 'Satış teknikleri');
      const sc = Math.max(1, Math.min(5, Math.round(techAvg)));
      if (t) { t.score = sc; t.level = lvl(sc); }
      else dims.unshift({ name: 'Satış teknikleri', score: sc, level: lvl(sc), reason: '', better: '' });
    }
    report.dimensions = dims;
    const dScored = dims.filter(d => d && Number.isFinite(d.score));
    const overall = dScored.length ? Math.round(dScored.reduce((a, d) => a + d.score, 0) / dScored.length * 20) : (techAvg !== null ? Math.round(techAvg * 20) : null);
    return res.status(200).json({ report, meta: { brochure: meta.brochure, trajectory: meta.trajectory, outcome: meta.outcome, outcomeText: meta.outcomeText, overall, persona: p(plan) } });
  } catch (e) {
    console.error(e);
    return res.status(502).json({ error: 'Rapor hazırlanamadı' });
  }
};

function p(plan) { const x = PERSONAS[plan.persona]; return { id: x.id, name: x.name }; }
