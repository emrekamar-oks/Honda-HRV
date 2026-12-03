// Mülakat yetkinlik havuzu ve senaryolar (Huru Behavioral Interviews öğrenimleri, pilot kapsamı).
// Liderlik bu pilota dahil değildir (öğrencilere sorulmaz). Sunucu ve arayüz bu dosyayı kullanır.
// Puan yok; sayılar yalnızca yer tutucu ([X%]) olarak kullanılır.

const COMPETENCIES = {
  teamwork: {
    name: 'Takım çalışması',
    purpose: 'Adayın ekip içinde nasıl çalıştığını, çatışmayı nasıl ele aldığını ve ortak hedefe nasıl katkı verdiğini ölçer.',
    sampleQuestions: [
      'Ekipte çözdüğün bir anlaşmazlığı anlatır mısın?',
      'Bir grup çalışmasında ekibin ortak hedefine katkın neydi?'
    ],
    lookingFor: 'Ekip içi etkileşim, çatışma yönetimi ve ortak hedefe katkı. Adayın kendi rolünü ve ekibin sonucunu ayırt edebilmesi.',
    points: [
      'Bir toplantıyı yönetip çatışmayı çözdüğün somut bir örnek ver; bağlamı kısaca kur.',
      'Aktif dinleme ve empatiyle karşı tarafın bakış açısını anladığını göster.',
      'Ekip verimliliğinde ya da iletişimde ölçülebilir bir fark ([X%] gibi) varsa söyle.'
    ],
    star: 'Durum: ekipte ne oldu. Görev: senin rolün neydi. Eylem: sen ne yaptın. Sonuç: ekip ve iş için ne değişti.',
    metrics: 'Ekip verimliliği, iletişim memnuniyeti, proje tamamlama süresi.',
    tools: 'Ortak takip araçları (ör. Trello, Asana), ekip iletişim kanalları (ör. Slack).',
    mistakes: [
      'Bağlamı belirsiz bırakmak; hangi ekip ve hangi anlaşmazlık olduğunu söylememek.',
      'Yalnızca kendi eylemini anlatıp ekibin rolünü yok saymak.',
      'Sonucu kapatmamak; çözümün işe yarayıp yaramadığını söylememek.'
    ],
    idealStructure: 'Önce ekipteki durumu ve anlaşmazlığı kısaca kur, sonra kendi rolünü ve yaptığın tek somut adımı anlat, en sonda ekip için sonucu (varsa ölçülebilir fark) söyle.',
    proTip: '"Bir diyaloğu kolaylaştırdım" gibi ifadelerle proaktif rolünü vurgula; tepki vermek yerine süreci yönettiğini göster.'
  },

  adaptability: {
    name: 'Uyum sağlama',
    purpose: 'Adayın beklenmedik değişikliklere, plan değişikliklerine ve belirsizliğe nasıl uyum sağladığını ölçer.',
    sampleQuestions: [
      'Planlarını hızla değiştirmek zorunda kaldığın bir zamanı anlatır mısın?',
      'Bir işin ortasında gereksinimlerin değiştiği bir durumda ne yaptın?'
    ],
    lookingFor: 'Esneklik, değişim yönetimi ve düşünce süreci. Değişime nasıl baktığını ve yeni koşullara nasıl uyduğunu görmek.',
    points: [
      'Bir değişikliğin (kapsam, süre, öncelik) tam olarak ne olduğunu kısaca kur.',
      'Yeni koşullara uyum için attığın somut adımları ve kullandığın yöntemi anlat.',
      'Sonucu ve kendi öğrenmeni söyle; mümkünse [X%] gibi bir etkiyle destekle.'
    ],
    star: 'Durum: hangi değişiklik oldu. Görev: senin rolün ve ihtiyaç neydi. Eylem: nasıl uyum sağladın. Sonuç: iş ve öğrenme açısından ne oldu.',
    metrics: 'Tamamlanma oranı, süre değişimi, müşteri ya da paydaş memnuniyeti.',
    tools: 'Önceliklendirme ve takip araçları (ör. Trello, Jira), ekip iletişimi (ör. Slack).',
    mistakes: [
      'Somut bir örnek vermemek; genel konuşup "esnek olurum" demek.',
      'Çözülmemiş olumsuz bir örnek anlatıp nasıl toparladığını söylememek.',
      'Gereksiz teknik jargonla anlatıp dinleyiciyi uzaklaştırmak.'
    ],
    idealStructure: 'Önce değişikliği ve bağlamı kur, sonra kendi rolünü ve uyum için yaptığın adımı anlat, en sonda sonucu ve ne öğrendiğini söyle.',
    proTip: 'Değişimi öngörüp önceden hazırlandığın bir örnek bulmaya çalış; öngörü, uyumun gücünü gösterir.'
  },

  conflict: {
    name: 'Çatışma yönetimi',
    purpose: 'Adayın gerilen bir durumu nasıl yatıştırdığını, karşı tarafla nasıl iletişim kurduğunu ve çözümü nasıl kalıcı hale getirdiğini ölçer.',
    sampleQuestions: [
      'Gerilen bir durumu yatıştırmak için en etkili bulduğun yöntemler nelerdir?',
      'Zor bir konuşmada karşı taraf sert tepki verdiğinde ne yaptın?'
    ],
    lookingFor: 'Pratik deneyim, kullanılan teknikler, duygusal zekâ ve sorunu çözme becerisi.',
    points: [
      'Aktif dinleme ile karşı tarafın duygusunu doğrulamayı somut bir örnekle anlat.',
      'Tarafsız bir çözüm yolu (arabuluculuk, ortak hedef) kurduğun bir durumu söyle.',
      'Çözümün kalıcı olup olmadığını takip ederek nasıl kontrol ettiğini belirt.'
    ],
    star: 'Durum: anlaşmazlık neydi. Görev: senin rolün neydi. Eylem: hangi stratejiyi, hangi adımlarla uyguladın. Sonuç: çözüm ve ölçülebilir etki.',
    metrics: 'Çözüm süresi, taraf memnuniyeti, aynı sorunun tekrarlama sıklığı.',
    tools: 'Arabuluculuk ya da iletişim çerçeveleri (ör. Thomas-Kilmann Çatışma Modu Envanteri), ekip iletişim araçları.',
    mistakes: [
      'Kişisel duygulara fazla odaklanıp süreci anlatmamak.',
      'Somut bir örnek vermemek; "genelde konuşurum" demek.',
      'Tek bir tekniğe bağlı kalıp durumun gerektirdiği esnekliği göstermemek.'
    ],
    idealStructure: 'Önce anlaşmazlığın özünü kısaca anlat, sonra kullandığın stratejiyi ve adımlarını göster, en sonda çözümün sonucunu ve takip ettiğini söyle.',
    proTip: 'Çatışma çözüldükten sonra takip yaptığını söylemek, çözümün sürdürülebilir olduğunu gösterir.'
  },

  initiative: {
    name: 'İnisiyatif ve öz motivasyon',
    purpose: 'Adayın kendiliğinden adım atıp atmadığını, fırsat görüp harekete geçip geçmediğini ve hedefe bağlılığını ölçer.',
    sampleQuestions: [
      'Kimse istemeden bir işe öncülük ettiğin bir zamanı anlatır mısın?',
      'Ortada bir eksik ya da fırsat gördüğünde ne yaptın?'
    ],
    lookingFor: 'Fırsatı görme, bağımsız hareket etme ve bunun etkisini gösterme. Adayın kendi katkısını net koyması.',
    points: [
      'Bir eksiği ya da fırsatı nasıl fark ettiğini ve neden harekete geçtiğini anlat.',
      'Adım adım ne yaptığını ve bunu kimseye söylemeden ya da talimat almadan nasıl başlattığını göster.',
      'Sonucu sayılarla anlat ([X%] süre, maliyet ya da verim farkı gibi).'
    ],
    star: 'Durum: hangi eksik ya da fırsat vardı. Görev: senin üstlendiğin sorumluluk neydi. Eylem: kendiliğinden ne yaptın. Sonuç: ölçülebilir etki.',
    metrics: 'Proje tamamlama süresi, maliyet tasarrufu, ekip verimliliği.',
    tools: 'Proje yönetimi (ör. Asana, Trello), ekip iletişimi (ör. Slack).',
    mistakes: [
      'Eylemleri belirsiz anlatmak; "bir şeyler yaptım" demek.',
      'Sonucu ya da etkiyi söylememek.',
      'Bireysel katkıyı ekibin arkasına saklamak.'
    ],
    idealStructure: 'Önce fırsatı ya da eksiği kur, sonra kendi başlattığın adımları anlat, en sonda ölçülebilir sonucu söyle.',
    proTip: 'Başarını sayılarla ifade et; veriye dayalı anlatım daha ikna edici ve akılda kalıcıdır.'
  },

  pressure: {
    name: 'Baskı ve stres yönetimi',
    purpose: 'Adayın yoğun iş yükü ve yüksek baskı altında nasıl çalıştığını, ekibinin stresini nasıl fark ettiğini ölçer.',
    sampleQuestions: [
      'Yoğun bir dönemde iş yükünü nasıl yönetiyorsun?',
      'Ekipte stres belirtilerini nasıl fark edersin ve ne yaparsın?'
    ],
    lookingFor: 'Stres yönetimi yöntemi, önceliklendirme, ekip dinamiklerine etki ve çözüm sonrası takip.',
    points: [
      'Yüksek baskı altında önceliklendirmeyi nasıl yaptığını somut bir örnekle anlat.',
      'Stresi fark etmek için kullandığın yöntemi (birebir görüşme, gözlem, anket) belirt.',
      'Çözüm sonrası takibini ve sonucu (ör. [X%] verim, devir hızı) söyle.'
    ],
    star: 'Durum: hangi baskı ya da yoğunluk vardı. Görev: senin sorumluluğun neydi. Eylem: nasıl önceliklendirdin ve nasıl yönettin. Sonuç: iş ve kişi açısından ne oldu.',
    metrics: 'Devir hızı, ekip bağlılık skoru, iş tamamlama oranı.',
    tools: 'Görev takibi (ör. Trello, Asana), ekip iletişimi (ör. Slack).',
    mistakes: [
      'Somut örnek ve sonuç olmadan teorik konuşmak.',
      'Sorunları aşırı genelleyip ekibe özgü çözüm kurmamak.',
      'Çözümden sonra takip yapmadığını söylemek.'
    ],
    idealStructure: 'Önce baskının kaynağını ve yoğunluğu kur, sonra önceliklendirme ve yönetim adımlarını anlat, en sonda sonucu ve takibini söyle.',
    proTip: 'Stresin konuşulabildiği psikolojik güvenli bir ortam kurmak, stres yönetiminin en güçlü kanıtıdır.'
  },

  problemsolving: {
    name: 'Problem çözme',
    purpose: 'Adayın karmaşık bir sorunu nasıl yapılandırdığını, çözüm yolunu nasıl seçtiğini ve sonucu nasıl ölçtüğünü ölçer.',
    sampleQuestions: [
      'Karmaşık bir problemi nasıl çözdüğünü, izlediğin yaklaşımı anlatır mısın?',
      'Bir sorunun kök nedenini bulmak için ne yaptın?'
    ],
    lookingFor: 'Problemi yapılandırma, karar verme, analitik düşünme ve sonucu ölçme.',
    points: [
      'Problemi ve karmaşıklığını kısaca tanımla; neden zor olduğunu söyle.',
      'Kök neden analizi (ör. 5 Neden) ya da benzeri bir yöntemle sorunu nasıl ayrıştırdığını göster.',
      'Çözümün sonucunu [X%] süre ya da maliyet farkı gibi ölçülebilir bir ifadeyle söyle.'
    ],
    star: 'Durum: problem neydi ve neden karmaşıktı. Görev: senin sorumluluğun neydi. Eylem: hangi analiz ve adımlarla çözdün. Sonuç: ölçülebilir etki ve öğrenilen ders.',
    metrics: 'İşlem süresi, maliyet tasarrufu, hata oranı.',
    tools: 'Analiz ve takip araçları (ör. Excel, Jira, Tableau).',
    mistakes: [
      'Problemi anlatıp çözümü anlatmamak.',
      'Sonucu ölçmemek; "iyi oldu" demekle yetinmek.',
      'Kendi rolünü belirsiz bırakmak.'
    ],
    idealStructure: 'Önce problemi ve karmaşıklığını kur, sonra yaklaşımını ve attığın adımları anlat, en sonda sonucu ve öğrendiğin dersi söyle.',
    proTip: 'Anlatımını şirketin değerleri ve hedefleriyle ilişkilendir; çözümün neden önemli olduğunu göster.'
  },

  // Pilot dışı: liderlik (öğrencilere sorulmaz). Huru öğrenimleri referans olarak doküman içinde tutulur.
  // leadership: { ... }  (bilinçli olarak eklenmedi)
};

// Her senaryonun sabit soruları (slot 0–3) ve bu senaryoda havuzdan çekilebilecek yetkinlikler.
// Yetkinlik sorusu, ilk üç slottan (0,1,2) birine rastgele yerleşir.
const SCENARIOS = {
  genel: {
    name: 'Genel İK mülakatı (öğrenci / stajyer)',
    intro: 'Staj ve kariyer hedefini konuşacağımız genel bir İK mülakatı.',
    opening: 'Kısa bir hoş geldinden sonra bu genel İK mülakatının amacını nazikçe anlat: amacımız adayı tanımak; hedeflerini ve isteklerini, şimdiye kadar neler yaptığını, staj ve proje deneyimlerini, kariyer amacını konuşacağız. Neye baktığını söyle: kendini ne kadar net ifade ettiği, deneyimlerini somut örneklerle anlatabilmesi, düşünme biçimi ve motivasyonu. Akışı söyle: yaklaşık beş dakika, birkaç soru, gerektiğinde kısa bir takip sorusu, sonunda kısa bir geri bildirim; puan yok, rahat olabilir. En fazla 4 kısa cümle; ardından kendini tanıtmasını iste.',
    // 12 soruluk havuz: her oturumda tanışma + her gruptan 1 soru + analitik soru sorulur (5 konu).
    bank: [
      { key: 'intro', group: 'acilis', label: 'Tanışma', question: 'Kendini kısaca tanıtır mısın? Okuduğun bölümü ve bu alana nasıl geldiğini de anlatır mısın?', lookingFor: 'Hayat hikâyesi değil; bölüm, ilgi alanı, yaptıkları ve bu alanda onu heyecanlandıran şey, 1 dakikayı aşmayan düzenli bir özet.' },
      { key: 'club', group: 'deneyim', label: 'Kulüp / proje', question: 'Okulda ya da dışarıda yer aldığın bir kulüp, proje ya da gönüllü çalışma var mı? Orada senin rolün neydi?', lookingFor: 'Somut bir proje, kendi rolü ve katkısı ("biz" değil "ben"), ortaya çıkan sonuç.' },
      { key: 'internship', group: 'deneyim', label: 'Staj / part-time', question: 'Staj ya da part-time bir iş deneyimin oldu mu? Orada en çok neyi öğrendin?', lookingFor: 'Yaptığı somut işler, öğrendiği beceri ve bunun hedeflediği işe nasıl yansıyacağı.' },
      { key: 'achievement', group: 'deneyim', label: 'En büyük başarı', question: 'Şimdiye kadar en çok gurur duyduğun başarın nedir? Bunu nasıl başardın?', lookingFor: 'Abartısız, mümkünse ölçülebilir bir sonuç; o sonuca götüren kendi adımları.' },
      { key: 'challenge', group: 'deneyim', label: 'Zorluk / hata', question: 'Zorlandığın ya da bir hata yaptığın bir durumu anlatır mısın? Nasıl çözdün, ne öğrendin?', lookingFor: 'Kısa ve gerçek bir durum, sorumluluğu üstlenmesi, attığı adımlar ve çıkardığı ders; suçu başkasına atmaması.' },
      { key: 'strengths', group: 'kisi', label: 'Güçlü yönler', question: 'Seni en iyi anlatan güçlü yönün nedir? Bunu gösteren bir örnek verir misin?', lookingFor: 'İşle ilgili bir güçlü yön ve onu kanıtlayan somut bir örnek; sıfat sıralamaktan kaçınması.' },
      { key: 'development', group: 'kisi', label: 'Gelişim alanı', question: 'Geliştirmek için üzerinde çalıştığın bir yönün var mı? Bunun için neler yapıyorsun?', lookingFor: '"Zayıf yönüm yok" ya da gizli övgü değil; gerçek bir alan, farkındalık ve attığı somut adımlar.' },
      { key: 'motivation', group: 'kisi', label: 'Motivasyon', question: 'Seni en çok ne motive ediyor? Bunu hissettiğin bir anı anlatır mısın?', lookingFor: 'İşle bağlantılı bir motivasyon kaynağı ve onu gösteren bir örnek; "para" ya da genel ifadelerle kalmaması.' },
      { key: 'career', group: 'hedef', label: 'Kariyer hedefi', question: 'Üç beş yıl sonra kendini nerede görüyorsun? Bu hedefe yönelik şimdiye kadar neler yaptın?', lookingFor: 'Gerçekçi ve işle ilgili bir hedef, bu hedef için attığı ya da atacağı somut adımlar.' },
      { key: 'whyrole', group: 'hedef', label: 'Neden bu alan / kurum', question: 'Bu alanda staj ya da iş yapmayı neden istiyorsun? Bir kurumda seni en çok ne çeker?', lookingFor: 'Alanı ve kurumu tanıdığını gösteren nedenler; "işe ihtiyacım var" gibi genel cevaplardan kaçınması.' },
      { key: 'whyyou', group: 'hedef', label: 'Neden sen', question: 'Seni diğer adaylardan ayıran ne olurdu? Neden seni seçmeliyiz?', lookingFor: 'Klişe değil; deneyimleriyle pozisyonun ihtiyacını bağlayan somut bir başarı ya da beceri örneği.' },
      { key: 'analytical', group: 'analitik', label: 'Analitik düşünme', question: 'Şu anda İstanbul\'daki Metrobüs hattında, baştan sona tüm hat boyunca hareket halinde kaç metrobüs olduğunu tahmin etmeni istiyorum. Tam sayıyı bilmen gerekmiyor; nasıl bir mantıkla yaklaşırdın, hangi bilgilere ihtiyacın olurdu?', lookingFor: 'Doğru sayı değil mantık zinciri: gerekli bilgiler (hat uzunluğu, sefer süresi, sefer sıklığı, iki yön), açık varsayımlar ve tutarlı hesap.' }
    ],
    order: ['acilis', 'deneyim', 'kisi', 'hedef', 'analitik'],
    pool: ['teamwork', 'initiative', 'adaptability', 'conflict', 'problemsolving', 'pressure']
  },
  mumessil: {
    name: 'İlaç mümessili (saha satış)',
    intro: 'Saha satış ve hekimle iletişim deneyimini konuşacağımız bir mülakat.',
    opening: 'Kısa bir hoş geldinden sonra mülakatın amacını nazikçe anlat: saha satış deneyimini, müşteriyle iletişimini ve motivasyonunu konuşacağız; somut örneklerine ve düşünme biçimine bakacağız. Yaklaşık beş dakika, sonunda kısa bir geri bildirim. En fazla 3 kısa cümle; ardından kendini tanıtmasını iste.',
    fixed: [
      { key: 'intro', label: 'Tanışma ve saha deneyimi', question: 'Kendini kısaca tanıt; saha ya da müşteriyle çalışma deneyimini anlat.' },
      { key: 'target', label: 'Hedef ve kayıp', question: 'Bir satış hedefini kaçırdığın ya da bir müşterinin ilgisini kaybettiğin bir durumu anlatır mısın?' },
      { key: 'motivation', label: 'Motivasyon', question: 'Neden ilaç mümessilliği? Bu rolde seni motive eden ne?' },
      { key: 'analytical', label: 'Analitik düşünme', question: 'Bir bölgenin satışları düşmeye başladığında ilk olarak hangi verilere bakarsın?' }
    ],
    pool: ['conflict', 'pressure', 'adaptability', 'teamwork']
  },
  pazarlama: {
    name: 'Pazarlama uzmanı',
    intro: 'Pazarlama işleri ve kampanya deneyimini konuşacağımız bir mülakat.',
    opening: 'Kısa bir hoş geldinden sonra mülakatın amacını nazikçe anlat: pazarlama deneyimini, kampanya örneklerini ve kariyer hedefini konuşacağız; somut örneklerine ve analitik bakışına bakacağız. Yaklaşık beş dakika, sonunda kısa bir geri bildirim. En fazla 3 kısa cümle; ardından kendini tanıtmasını iste.',
    fixed: [
      { key: 'intro', label: 'Tanışma ve pazarlama deneyimi', question: 'Kendini kısaca tanıt; pazarlama alanındaki işlerini anlat.' },
      { key: 'campaign', label: 'Kampanya deneyimi', question: 'Üzerinde çalıştığın bir kampanya ya da içerik örneği anlatır mısın?' },
      { key: 'career', label: 'Kariyer hedefi', question: 'Pazarlamada kariyer hedefin nedir?' },
      { key: 'analytical', label: 'Analitik düşünme', question: 'Bir kampanyanın işe yarayıp yaramadığını nasıl anlarsın? Hangi metriklere bakarsın?' }
    ],
    pool: ['problemsolving', 'initiative', 'teamwork', 'adaptability']
  }
};

const DEFAULT_SCENARIO = 'genel';

// Tohumlu rastgele sayı: aynı oturum her istekte aynı soruları üretir (sunucu durumsuz).
function seeded(seed) {
  let t = seed >>> 0;
  return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}

// Oturumun soru listesi: sabit liste ya da havuzdan (her gruptan bir soru, grup sırasıyla).
function planQuestions(plan) {
  const sc = SCENARIOS[plan.scenario];
  if (!sc.bank) return sc.fixed;
  const rnd = seeded(plan.seed || 1);
  return sc.order.map(g => {
    const items = sc.bank.filter(q => q.group === g);
    return items[Math.floor(rnd() * items.length)];
  });
}

// Oturum planı: { scenario, competency, slot, seed } — istemci rastgele seçer, sunucu doğrular.
function normalizePlan(raw) {
  let p = raw && typeof raw === 'object' ? raw : {};
  const scenario = SCENARIOS[p.scenario] ? p.scenario : DEFAULT_SCENARIO;
  const allowed = SCENARIOS[scenario].pool.filter(k => COMPETENCIES[k]);
  const competency = allowed.includes(p.competency) ? p.competency : allowed[0];
  const slot = Number.isInteger(p.slot) && p.slot >= 0 && p.slot <= 2 ? p.slot : 0;
  const seed = Number.isInteger(p.seed) && p.seed > 0 ? p.seed : 1;
  return { scenario, competency, slot, seed };
}

// Havuzdan rastgele plan üretir (test ve sunucu doğrulaması için).
function randomPlan(scenario) {
  const sc = SCENARIOS[scenario] ? scenario : DEFAULT_SCENARIO;
  const pool = SCENARIOS[sc].pool.filter(k => COMPETENCIES[k]);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  return { scenario: sc, competency: pick(pool), slot: Math.floor(Math.random() * 3), seed: 1 + Math.floor(Math.random() * 1e9) };
}

module.exports = { COMPETENCIES, SCENARIOS, DEFAULT_SCENARIO, normalizePlan, randomPlan, planQuestions };
