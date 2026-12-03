# Mülakat Provası – Kurulum (yaklaşık 15 dakika)

## Gerekenler
1. **Anthropic API anahtarı**: https://console.anthropic.com → API Keys → Create Key. Hesaba kredi yükleyin (birkaç günlük festival için küçük bir tutar genelde yeterli; Console'da harcama limiti koymanızı öneririm).
2. **Vercel hesabı** (ücretsiz): https://vercel.com → GitHub veya e-posta ile kayıt.

## Yayına alma (tarayıcıdan, kod bilgisi gerekmez)
1. Bu klasörü bir GitHub deposuna yükleyin (github.com → New repository → "uploading an existing file" → klasördeki her şeyi sürükleyin). Depoyu **Private** yapın.
2. Vercel → **Add New → Project** → bu depoyu seçin → **Deploy**'a basmadan önce **Environment Variables** bölümüne şunları ekleyin:
   - `ANTHROPIC_API_KEY` = API anahtarınız
   - `ACCESS_CODE` = standta kullanılacak erişim kodu (ör. `festival2026`)
   - (isteğe bağlı) `MODEL` = kapanış geri bildirimi ve cevap cevap rapor için model; boş bırakılırsa `claude-sonnet-5-5`
   - (önerilen) `MODEL_TURN` = mülakat soruları için hızlı model, ör. `claude-haiku-5-5`. Boş bırakılırsa sorular da `MODEL` ile çalışır.
3. **Deploy**. Birkaç dakika sonra `https://<proje-adı>.vercel.app` adresi hazır olur.

Alternatif (terminal): klasörde `npx vercel` → ardından `npx vercel env add ...` ve `npx vercel --prod`.

## Kullanım
- Standta **Chrome** kullanın (sesli giriş Chrome/Edge'de en iyi çalışır; Safari ve Firefox'ta yazarak devam edilir).
- İlk açılışta erişim kodunu girin; tarayıcı kodu hatırlar.
- Mikrofon izni sorulduğunda **İzin ver**.
- Gürültülü ortamda yaka mikrofonu veya kulaklık-mikrofon kullanın.

## Dosyalar
- `public/index.html` (uygulama), `public/avatar.js` (Deniz avatarı), `public/ses-test.html` (ses karşılaştırma sayfası), `public/images/`
- `api/chat.js`, `api/report.js`, `api/tts.js` (bulut seslendirme), `api/stt.js` (bulut ses tanıma)
- `lib/pool.js` (senaryolar ve yetkinlikler), `lib/lexicon.js` (İngilizce kelimeler için telaffuz sözlüğü)
- GitHub'a yüklerken `lib` klasörünü de yükleyin; `api` dosyaları bu klasöre ihtiyaç duyar.

## Deniz'in sesi (bulut seslendirme)
Tarayıcı sesi cihazdan cihaza değişir. Her cihazda aynı ve kaliteli ses için bir bulut servisi bağlanır. Servis bağlanmazsa ya da hata verirse uygulama otomatik olarak tarayıcı sesine döner.

1. Anahtar alın (birini ya da ikisini):
   - **ElevenLabs**: elevenlabs.io → Profil → API Keys → anahtar oluşturun. Türkçe ses için **Voice Library**'de dil filtresini Turkish yapıp beğendiğiniz sesleri **Add to my voices** ile ekleyin (test sayfası yalnızca "My voices" listesini görür).
   - **Google**: console.cloud.google.com → projede faturalandırmayı açın → **Cloud Text-to-Speech API**'yi etkinleştirin → Credentials → **Create API key** → anahtarı yalnızca Text-to-Speech API ile sınırlayın.
2. Vercel → Settings → Environment Variables: `ELEVENLABS_API_KEY` ve/veya `GOOGLE_TTS_API_KEY` ekleyin → Redeploy.
3. `https://<proje-adı>.vercel.app/ses-test.html` sayfasını açın, erişim kodunu girin, **Sesleri yükle** ile sesleri getirip aynı cümleleri karşılaştırın. Her seslendirmeden sonra kartın altında `TTS_VOICE` (ve ElevenLabs için `TTS_MODEL`) değeri yazar.
4. Seçtiğiniz sesi Vercel'e girin ve Redeploy edin:
   - `TTS_PROVIDER` = `elevenlabs` ya da `google`
   - `TTS_VOICE` = test sayfasında yazan değer
   - `TTS_MODEL` = (yalnızca ElevenLabs) test sayfasında yazan değer
   - (isteğe bağlı) `TTS_LEXICON` = `auto` (varsayılan: Google'da sözlük açık, ElevenLabs'te kapalı), `1` ya da `0`
5. Sözlüğe kelime eklemek için `lib/lexicon.js` dosyasına satır ekleyin (ör. `[/\bfeedback\b/gi, 'fidbek']`).

Maliyet: bir mülakatta Deniz yaklaşık 4–5 bin karakter konuşur. `ACCESS_CODE` mutlaka tanımlı olsun; aksi halde ses servisi herkese açık kalır. Servis panelinde aylık harcama limiti koymanızı öneririm.

## Hız ölçümü ve test ayarları
- Adresin sonuna `?debug=1` ekleyin (ör. `https://<proje-adı>.vercel.app/?debug=1`). Sağ üstte bir ölçüm paneli açılır: Claude'un ilk kelime süresi, cevabın tamamlanma süresi, sesin başlama süresi, ses parçalarının hazırlanma süresi ve avatarın kare hızı. Her satırda son cevap ve ortalama yazar.
- DevTools → Network'te `chat` satırına tıklayıp **Timing**'e bakınca **Server Timing** bölümünde Claude'un süresi ayrıca görünür (akışlı cevapta `model-ttft` = ilk kelime; akışsızda `model` ve `total`). `tts` satırında `provider` = ses servisinin süresi.
- Vercel → Environment Variables ile karşılaştırma anahtarları (değiştirdikten sonra Redeploy):
  - `STREAM` = `0` → akışlı cevabı kapatır (Deniz cevabın tamamını bekleyip öyle konuşur). Boş bırakınca açık.
  - `EXPRESSIONS` = `1` → Deniz'in yüz ifadesi etiketini açar. Varsayılan kapalı: avatar hep hafif gülümser.
- Akış Vercel'de çalışıyorsa panelde "İlk kelime" süresi "Cevap tamam" süresinden belirgin kısa olur. İkisi hep eşitse Vercel cevabı topluca gönderiyor demektir; uygulama yine çalışır, yalnızca akışın hız kazancı olmaz.

## Telefonda sesli cevap (iPhone)
iPhone'da tarayıcının kendi ses tanıması ilk seferden sonra yazı döndürmeyebiliyor. Bunun için ses kaydedilip Google Speech-to-Text ile yazıya çevrilir (`api/stt.js`).
1. Google Cloud'da (Text-to-Speech ile aynı projede) **Cloud Speech-to-Text API**'yi etkinleştirin.
2. API anahtarı: Text-to-Speech anahtarını yalnızca o API ile sınırladıysanız Credentials → anahtar → API restrictions bölümüne **Cloud Speech-to-Text API**'yi de ekleyin. Ya da ayrı bir anahtar oluşturup `GOOGLE_STT_API_KEY` olarak girin.
3. Vercel → Environment Variables: `STT_PROVIDER` = `google` → Redeploy.
4. (isteğe bağlı) `STT_MODE`: varsayılan `ios` → yalnızca iPhone/iPad bulut ses tanıma kullanır; bilgisayar ve Android'de tarayıcının kendi (ücretsiz) ses tanıması çalışır. `mobile` → Android telefonlar da bulut kullanır. `all` → bilgisayar dahil her cihaz.
Bu yolda konuşma, mikrofon kapatılınca yazıya çevrilir ("Yazıya çevriliyor…") ve cevap kendiliğinden gönderilir. Maliyet: ayda ilk 60 dakika ücretsiz, sonrası dakika başına 0,024 $ (V1 standart, veri kaydı kapalı).

## Soru havuzu
Sorular `lib/pool.js` dosyasında. Genel İK senaryosunda 12 soruluk bir havuz var (`bank`): her mülakatta tanışma, deneyim / kişi / hedef gruplarının her birinden rastgele bir soru ve analitik soru sorulur; buna senaryonun yetkinlik havuzundan bir ek soru eklenir. Her soru en fazla bir takip sorusuyla derinleştirilir. Açılıştaki "mülakatın amacı ve akışı" metni `opening` alanında.

## Promptu değiştirmek
Prompt `api/chat.js` dosyasının başındaki `SYSTEM_PROMPT` içinde. Değiştirip GitHub'a yükleyince Vercel otomatik yeniden yayınlar. Prompt yalnızca sunucuda durur, sayfa kaynağında görünmez.

## Festival sonrası
Vercel'de projeyi silin veya `ACCESS_CODE`'u değiştirin; Anthropic Console'da API anahtarını iptal edin.
