# SimulAI · Honda Satış Provası – Kurulum (yaklaşık 15 dakika)

Yapay zekâ müşteriyi oynar, kullanıcı Honda satış danışmanıdır. İki müşteri profili var: **Sevim Hanım** (Toyota'ya gönül vermiş) ve **Kerem Bey** (tam elektrik isteyen, teknik). Görüşme sonunda satış adımları puanı, itiraz karşılama ve bilgi doğruluğu raporu çıkar.

## Gerekenler
1. **Anthropic API anahtarı** (console.anthropic.com → API Keys). Harcama limiti koymanızı öneririm.
2. **Vercel hesabı**. Bu klasörü yeni, **ayrı bir GitHub deposuna** yükleyin (Private) ve Vercel'de **Add New → Project** ile bağlayın. Mülakat provası projesine dokunmaz.
3. **Google Cloud** (ses için): Text-to-Speech ve Speech-to-Text API'leri.

## Vercel ortam değişkenleri (Deploy'dan önce)
| Değişken | Değer |
|---|---|
| `ANTHROPIC_API_KEY` | API anahtarı |
| `ACCESS_CODE` | demo erişim kodu (zorunlu; ses servisi açık kalmasın) |
| `MODEL_TURN` | müşteri konuşma turları için hızlı model, ör. `claude-haiku-5-5` |
| `MODEL` | rapor için kaliteli model; boşsa `claude-sonnet-5-5` |
| `TTS_PROVIDER` | `google` |
| `GOOGLE_TTS_API_KEY` | Google anahtarı |
| `TTS_VOICE_F` | Sevim Hanım'ın sesi (kadın Türkçe ses) |
| `TTS_VOICE_M` | Kerem Bey'in sesi (erkek Türkçe ses) |
| `STT_PROVIDER` | `google` (**iPhone mikrofonu için gerekli**) |
| `GOOGLE_STT_API_KEY` | boşsa `GOOGLE_TTS_API_KEY` kullanılır; anahtara Speech-to-Text API'yi de ekleyin |

Sesleri seçmek için deploy sonrası `/ses-test.html` sayfasını açın, erişim kodunu girin, **Sesleri yükle** ile kadın ve erkek bir sesi dinleyip adını `TTS_VOICE_F` / `TTS_VOICE_M` olarak girin. Boş bırakırsanız ikisi de `TTS_VOICE` ile konuşur.

## iPhone mikrofonu (önceki sorunun çözümü korunmuştur)
- iPhone'da tarayıcının kendi ses tanıması ikinci basışta yazı döndürmüyor; bu yüzden iPhone/iPad'de ses kaydedilip `api/stt.js` ile Google'da yazıya çevrilir. **`STT_PROVIDER=google` tanımlı olmalı**, aksi halde iPhone'da yalnızca yazarak devam edilir.
- Her mikrofon basışında mikrofon akışı bırakılır ve yenisi açılır; ses dosyası oturumu mikrofondan önce serbest bırakılır.
- Test: iPhone Safari'de görüşmeye başlayın → mikrofona basıp konuşun → tekrar basın ("Yazıya çevriliyor…") → müşteri cevabını dinleyin → mikrofona **ikinci kez** basıp tekrar deneyin. Bunu en az 3 tur üst üste deneyin.
- `STT_MODE`: varsayılan `ios` (yalnızca iPhone/iPad bulut tanıma); Android'de sorun olursa `mobile`.

## Kullanım
- Bilgisayarda Chrome, iPhone'da Safari. İlk açılışta erişim kodu ve mikrofon izni.
- Adresin sonuna `?debug=1` eklenirse sağ üstte ölçüm paneli açılır (ilk kelime süresi, müşterinin gizli ikna seviyesi dahil).

## Nasıl çalışır
- **Gizli ikna seviyesi (0–3):** Müşteri her yanıtında kendi seviyesini etiketle işaretler (ekranda görünmez). Sunucu en fazla +1 yükselmeye izin verir. 3'e çıkıp danışman somut adım (deneme sürüşü, teklif) önerirse müşteri kabul eder; 12 danışman mesajında olmazsa ya da danışman bitirirse "düşüneceğim" ile kapanır; çok kötü giden görüşmede ret olabilir.
- **Rapor:** 5 satış adımı (1–5 puan, nitel seviye), genel puan (0–100), itiraz karşılama, mesaj mesaj geri bildirim, bilgi doğruluğu, müşterinin ikna seyri.

## Dosyalar
- `lib/pool.js`: personalar, itirazlar, gizli bilgiler, araç bilgi kartı (HR-V / Corolla Cross), satış adımları. **Persona metni ve bilgi kartını buradan düzenleyin.**
- `api/chat.js`: müşteri prompt'u ve ikna mekaniği · `api/report.js`: rapor · `api/tts.js`, `api/stt.js`, `lib/lexicon.js`: ses
- `public/index.html` (uygulama), `public/avatar.js` (Sevim ve Kerem avatarları), `public/ses-test.html`

## Bilgi kartı hakkında
Araç bilgileri Honda ve Toyota Türkiye broşür özetlerinden ve basın haberlerinden (Temmuz–Eylül 2026) derlendi; fiyatlar yaklaşıktır. Demo öncesi `lib/pool.js` içindeki `VEHICLE_FACTS` bölümünü bayi fiyat listesiyle ve resmi broşürle teyit edin; özellikle Honda SENSING'in Türkiye donanımı ve Toyota batarya garantisi kartta bilinçli olarak yoktur.

## Demo sonrası
Vercel'de projeyi silin veya `ACCESS_CODE`'u değiştirin; Anthropic ve Google anahtarlarını iptal edin.


## Sanal broşür ve 5 adımlı satış

- Görüşme sırasında "📖 HR-V Broşürü" düğmesiyle sanal broşür açılır (Genel bakış, Teknik, Donanımlar, Güvenlik, Fiyat). "Müşteriye göster" denince müşteri o bölümden bir soru sorar; her bölüm bir kez gösterilebilir. Gösterme turunda ikna seviyesi değişmez, görüşme kapanmaz.
- Broşür içeriği iki yerde durur: `lib/pool.js` içinde `BROCHURE` (müşterinin soru soracağı kopya) ve `public/index.html` içinde `BRO` (ekranda görünen kopya). Birini değiştirirsen ötekini de değiştir.
- Adımlar: karşılama, ihtiyaç analizi, ürün sunumu, itiraz karşılama, kapanış ve deneme sürüşü. Müşteri yalnızca deneme sürüşü önerilirse kabul eder; yalnızca fiyat ya da teklif önerilirse "arabayı hiç sürmedim" der.
- Fiyat bölümü tahmini aralıktır; bayi listesiyle güncelle.

## Rapor: dört boyut

Görüşme bitince rapor dört boyutta puan (1-5) ve "neyi daha iyi yapmalıydın" notu verir: Satış teknikleri (beş adımın ortalaması, sunucuda hesaplanır), Ürün bilgisi ve detaya hakimiyet, Doğru ürünü doğru konumlandırma, İkna kabiliyeti. Genel puan (0-100) bu dört puanın ortalamasıdır. Her satış adımının altında da "Daha iyi yapmak için" notu vardır. Ölçütler `api/report.js` içindeki REPORT_PROMPT'ta durur.

## Logo ve bayi görseli

- Logo: Honda'nın resmi logosunu kendi dosyan olarak `public/images/honda-logo.png` adıyla koyarsan başlangıç ekranında görünür; dosya yoksa alan boş kalır.
- Arka plan: `public/images/bayi.jpg` varsa o kullanılır (örneğin kendi bayinin fotoğrafı). Yoksa `bayi.svg` içindeki genel, markasız showroom çizimi görünür.
