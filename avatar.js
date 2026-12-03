// Müşteri avatarı (varyantlar: f = kadın, m = erkek; seçenek: variant, label): yarı gerçekçi çizim, yüz ifadeleri, göz kırpma, nefes ve sesle senkron ağız.
// DenizAvatar.mount(el, { fit: 'cover', base: 'hafif_gulumseme' }?) → {   setListening(bool): aday konuşurken öne eğilip başını sallar   (base: varsayılan ve geri dönülen ifade)   (cover: alanı doldurur, kenarlar kırpılabilir)
//   setExpression(ad, beklemeMs?)  ad: notr | ilgi | gulumseme | hafif_gulumseme | sasirma | hayal_kirikligi
//   relax(ms)                      ms sonra nötr ifadeye döner
//   setLevel(0..1), setFlap(bool), setWaiting(bool), follow(audioEl, env|fn), stop()
// }
// DenizAvatar.envelope(blob) → Promise<{ step, data[] }>  (ses dosyasından ağız hareketi için ses şiddeti eğrisi)
(function () {
  let n = 0;

  const EXPR = {
    notr:            { brow: 0,   inner: 0,    eyeTop: 10,   eyeBot: 5.5, smile: 0.12, open: 0,    round: 0, tilt: 0,    headY: 0,  gx: 0,  gy: 0,   cheek: 0.25 },
    ilgi:            { brow: 3.5, inner: 1,    eyeTop: 11.5, eyeBot: 5.5, smile: 0.3,  open: 0,    round: 0, tilt: 4,    headY: -1, gx: 0,  gy: 0,   cheek: 0.3 },
    gulumseme:       { brow: 2,   inner: 0,    eyeTop: 7.5,  eyeBot: 3,   smile: 1,    open: 0.3,  round: 0, tilt: 2.5,  headY: 0,  gx: 0,  gy: 0,   cheek: 0.8 },
    sasirma:         { brow: 10,  inner: 3,    eyeTop: 14.5, eyeBot: 7,   smile: 0.05, open: 0.55, round: 1, tilt: 0,    headY: -3, gx: 0,  gy: 0,   cheek: 0.2 },
    hayal_kirikligi: { brow: 0.5, inner: 6,    eyeTop: 7,    eyeBot: 5.5, smile: -0.75, open: 0,   round: 0, tilt: -2.5, headY: 3,  gx: 0,  gy: 2.5, cheek: 0.1 },
    hafif_gulumseme: { brow: 1.5, inner: 2,    eyeTop: 9.8,  eyeBot: 4.6, smile: 0.5,  open: 0,    round: 0, tilt: 1.5,  headY: 0,  gx: 0,  gy: 0,   cheek: 0.5 }
  };
  // Eski "düşünme" ifadesi kaldırıldı; dinlerken ve düşünürken hafif gülümseme kullanılır.
  const ALIASES = { 'nötr': 'notr', 'ilgilenme': 'ilgi', 'gülümseme': 'gulumseme', 'şaşırma': 'sasirma', 'hayal kırıklığı': 'hayal_kirikligi', 'düşünme': 'hafif_gulumseme', dusunme: 'hafif_gulumseme', 'hafif gülümseme': 'hafif_gulumseme' };
  const norm = name => { const k = String(name || '').toLowerCase().trim(); return EXPR[k] ? k : (ALIASES[k] || 'notr'); };

  function svg(id, par, v, label) {
    const male = v === 'm';
    const cloth = male ? ['#4A5668', '#242C38', '#323B49', '#1B222C'] : ['#B05A72', '#6B2F45', '#8E4660', '#53243A'];
    return `
<svg viewBox="0 0 360 480" width="100%" height="100%" preserveAspectRatio="${par}" role="img" aria-label="${label || 'Müşteri'}">
  <defs>
    <radialGradient id="${id}glow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#3CA8CC" stop-opacity=".55"/><stop offset="1" stop-color="#3CA8CC" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}skin" cx="44%" cy="38%" r="70%">
      <stop offset="0" stop-color="#F7D0AE"/><stop offset=".65" stop-color="#ECB892"/><stop offset="1" stop-color="#D49A74"/>
    </radialGradient>
    <linearGradient id="${id}neck" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#B9805F"/><stop offset=".45" stop-color="#DDA581"/><stop offset="1" stop-color="#E6B08B"/>
    </linearGradient>
    <linearGradient id="${id}hair" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#4A2F22"/><stop offset=".5" stop-color="#2E1C14"/><stop offset="1" stop-color="#1E120C"/>
    </linearGradient>
    <linearGradient id="${id}blazer" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${cloth[0]}"/><stop offset="1" stop-color="${cloth[1]}"/>
    </linearGradient>
    <radialGradient id="${id}iris" cx="45%" cy="40%" r="60%">
      <stop offset="0" stop-color="#8A5A36"/><stop offset=".7" stop-color="#5A361F"/><stop offset="1" stop-color="#2E1A0E"/>
    </radialGradient>
    <clipPath id="${id}eL"><path class="dz-eclipL"/></clipPath>
    <clipPath id="${id}eR"><path class="dz-eclipR"/></clipPath>
    <clipPath id="${id}m"><path class="dz-mclip"/></clipPath>
  </defs>

  <ellipse class="dz-glow" cx="180" cy="215" rx="165" ry="185" fill="url(#${id}glow)" opacity=".25"/>

  <g class="dz-body">
    ${male ? '' : `<path d="M112 190 C100 120 140 78 182 78 C226 78 262 116 250 192 C246 238 256 278 268 314 C240 328 214 320 206 302 L154 302 C146 320 120 328 92 314 C104 278 116 238 112 190 Z" fill="url(#${id}hair)"/>`}
    <path d="M20 480 C24 410 52 372 112 356 C132 350 150 344 160 334 L200 334 C210 344 228 350 248 356 C308 372 336 410 340 480 Z" fill="url(#${id}blazer)"/>
    <path d="M150 338 L180 406 L210 338 Z" fill="#F4F6F8"/>
    <path d="M150 338 L169 374 L157 382 L140 347 Z" fill="#DDE4EA"/>
    <path d="M210 338 L191 374 L203 382 L220 347 Z" fill="#DDE4EA"/>
    <path d="M140 347 L180 422 L168 444 L108 364 Z" fill="${cloth[2]}"/>
    <path d="M220 347 L180 422 L192 444 L252 364 Z" fill="${cloth[2]}"/>
    <path d="M60 480 C66 440 78 410 96 392" stroke="${cloth[3]}" stroke-width="2" fill="none" opacity=".5"/>
    <path d="M300 480 C294 440 282 410 264 392" stroke="${cloth[3]}" stroke-width="2" fill="none" opacity=".5"/>
    <path d="M156 268 L156 330 C166 348 194 348 204 330 L204 268 Z" fill="url(#${id}neck)"/>
  </g>

  <g class="dz-head">
    <ellipse cx="111" cy="206" rx="10" ry="17" fill="#DCA27D"/>
    <path d="M108 198 C104 204 106 214 111 218" stroke="#B9805F" stroke-width="2" fill="none" opacity=".6"/>
    <ellipse cx="249" cy="206" rx="10" ry="17" fill="#DCA27D"/>
    <path d="M252 198 C256 204 254 214 249 218" stroke="#B9805F" stroke-width="2" fill="none" opacity=".6"/>
    <path d="M180 112 C226 112 250 148 249 198 C248 238 236 270 214 290 C202 301 191 306 180 306 C169 306 158 301 146 290 C124 270 112 238 111 198 C110 148 134 112 180 112 Z" fill="url(#${id}skin)"/>
    <path d="M214 290 C236 270 248 238 249 198 C246 236 232 266 206 286 Z" fill="#C88A66" opacity=".35"/>

    <path d="M118 182 C140 166 176 158 204 146 C226 154 242 168 246 186 C232 172 214 164 198 162 C172 170 146 176 118 182 Z" fill="#B8805F" opacity=".28"/>
    <path d="M146 290 C124 270 112 238 111 198 C114 236 128 266 154 286 Z" fill="#C88A66" opacity=".25"/>
    <ellipse cx="180" cy="292" rx="16" ry="6" fill="#F8D4B6" opacity=".35"/>
    <ellipse class="dz-cheekL" cx="144" cy="242" rx="16" ry="8" fill="#F08F7E" opacity=".12"/>
    <ellipse class="dz-cheekR" cx="216" cy="242" rx="16" ry="8" fill="#F08F7E" opacity=".12"/>

    <path class="dz-creaseL" stroke="#BC876A" stroke-width="1.6" fill="none" opacity=".55"/>
    <path class="dz-creaseR" stroke="#BC876A" stroke-width="1.6" fill="none" opacity=".55"/>
    <path class="dz-scleraL" fill="#FAF6F2"/>
    <path class="dz-scleraR" fill="#FAF6F2"/>
    <g clip-path="url(#${id}eL)"><g class="dz-irisL">
      <circle r="8.2" fill="url(#${id}iris)"/><circle r="3.7" fill="#120A06"/><circle cx="2.7" cy="-2.7" r="1.9" fill="#fff" opacity=".9"/>
    </g></g>
    <g clip-path="url(#${id}eR)"><g class="dz-irisR">
      <circle r="8.2" fill="url(#${id}iris)"/><circle r="3.7" fill="#120A06"/><circle cx="2.7" cy="-2.7" r="1.9" fill="#fff" opacity=".9"/>
    </g></g>
    <path class="dz-lidL" stroke="#24150D" stroke-width="2.8" stroke-linecap="round" fill="none"/>
    <path class="dz-lidR" stroke="#24150D" stroke-width="2.8" stroke-linecap="round" fill="none"/>
    <path class="dz-lowL" stroke="#B57E64" stroke-width="1.2" fill="none" opacity=".55"/>
    <path class="dz-lowR" stroke="#B57E64" stroke-width="1.2" fill="none" opacity=".55"/>

    <path class="dz-browL" stroke="#3A2418" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path class="dz-browR" stroke="#3A2418" stroke-width="6" stroke-linecap="round" fill="none"/>

    <path d="M175 206 C173 222 169 233 171 239" stroke="#C48868" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>
    <ellipse cx="181" cy="236" rx="7" ry="4.5" fill="#FAD9BD" opacity=".45"/>
    <path d="M167 241 C171 247 177 247 180 245 C183 247 189 247 193 241" stroke="#B0735A" stroke-width="2.2" fill="none" opacity=".7" stroke-linecap="round"/>
    <path d="M180 248 L180 254" stroke="#D49A78" stroke-width="3" opacity=".35" stroke-linecap="round"/>

    <path class="dz-mouth" fill="#5A1A22"/>
    <g clip-path="url(#${id}m)"><path class="dz-teeth" fill="#F6F3EE"/></g>
    <path class="dz-lipU" fill="#B9675F"/>
    <path class="dz-lipL" fill="#C87C72"/>
    <path class="dz-mline" stroke="#7E3B3A" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <ellipse class="dz-lipHi" cx="180" cy="270" rx="7" ry="2" fill="#F2B3A8" opacity=".5"/>

${male ? `<path d="M112 196 C104 128 142 86 182 86 C226 86 258 124 249 196 C246 170 236 150 218 140 C200 150 160 152 138 142 C124 154 116 174 112 196 Z" fill="url(#${id}hair)"/>
    <path d="M114 170 C112 184 112 194 113 204 C108 196 106 182 110 168 Z" fill="url(#${id}hair)"/>
    <path d="M246 170 C248 184 248 194 247 204 C252 196 254 182 250 168 Z" fill="url(#${id}hair)"/>
    <path d="M150 112 C170 100 200 100 222 112" stroke="#6E4B37" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>
    <g fill="none" stroke="#1B2A3A" stroke-width="3"><rect x="126" y="178" width="52" height="40" rx="14" fill="#FFFFFF" fill-opacity=".07"/><rect x="182" y="178" width="52" height="40" rx="14" fill="#FFFFFF" fill-opacity=".07"/><path d="M178 192 Q180 188 182 192"/><path d="M126 190 L112 186"/><path d="M234 190 L248 186"/></g>
    <path d="M160 296 C170 304 190 304 200 296" stroke="#3A2A22" stroke-width="0" fill="none"/>
` : `    <path d="M118 168 C112 206 116 246 130 282 C120 278 108 250 106 214 C104 192 108 176 118 168 Z" fill="url(#${id}hair)"/>
    <path d="M242 168 C248 206 244 246 230 282 C240 278 252 250 254 214 C256 192 252 176 242 168 Z" fill="url(#${id}hair)"/>
    <path d="M114 190 C108 130 144 90 186 90 C228 90 258 124 248 182 C240 160 224 146 204 138 C186 152 156 162 134 170 C126 174 118 182 114 190 Z" fill="url(#${id}hair)"/>
    <path d="M146 116 C166 102 202 100 228 116" stroke="#6E4B37" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>
    <path d="M132 142 C150 126 176 122 198 128" stroke="#6E4B37" stroke-width="1.6" fill="none" opacity=".45" stroke-linecap="round"/>
    <path d="M208 134 C226 140 238 152 244 166" stroke="#5C3D2C" stroke-width="1.6" fill="none" opacity=".5" stroke-linecap="round"/>
`}
  </g>
</svg>`;
  }

  let styled = false;
  function addStyle() {
    if (styled) return; styled = true;
    const s = document.createElement('style');
    s.textContent = `
      .dz-host.dz-wait .dz-glow{animation:dzWait 1.1s ease-in-out infinite}
      @keyframes dzWait{0%,100%{opacity:.2}50%{opacity:.7}}`;
    document.head.appendChild(s);
  }

  function flapVal(t) { return 0.25 + 0.45 * Math.abs(Math.sin(t / 95)) * (0.6 + 0.4 * Math.sin(t / 41)); }
  const f = v => v.toFixed(2);

  // Göz: iç köşe (inner) ve dış köşe (outer) arasında badem şekli; dış köşe biraz yukarıda.
  function eyeShape(side, top, bot) {
    const cy = 198, w = 17;
    const cx = side < 0 ? 152 : 208;
    const xi = cx - side * w, xo = cx + side * w;   // iç ve dış köşe x
    const yi = cy + 0.5, yo = cy - 1.8;
    const c1x = cx - side * w * 0.45, c2x = cx + side * w * 0.5;
    const t = Math.max(0.2, top) * 1.3, b = Math.max(0.2, bot) * 1.25;
    const upper = `M${f(xi)} ${f(yi)} C${f(c1x)} ${f(cy - t)} ${f(c2x)} ${f(cy - t)} ${f(xo)} ${f(yo)}`;
    const lower = `C${f(c2x)} ${f(cy + b)} ${f(c1x)} ${f(cy + b)} ${f(xi)} ${f(yi)} Z`;
    const crease = `M${f(xi + side * 2)} ${f(yi - 6 - top * 0.45)} C${f(c1x)} ${f(cy - t - 7)} ${f(c2x)} ${f(cy - t - 6)} ${f(xo + side * 1)} ${f(yo - 5)}`;
    const low = `M${f(xi + side * 3)} ${f(yi + 1)} C${f(c1x)} ${f(cy + b + 1)} ${f(c2x)} ${f(cy + b + 1)} ${f(xo - side * 2)} ${f(yo + 1.5)}`;
    return { full: upper + ' ' + lower, upper: upper + ` L${f(xo + side * 3.5)} ${f(yo - 2.5)}`, crease, low, cx, cy: cy - top * 0.12 };
  }
  function browPath(side, raise, inner) {
    const xo = side < 0 ? 132 : 228, xi = side < 0 ? 168 : 192, xm = side < 0 ? 148 : 212;
    const yo = 172 - raise * 0.8, yi = 174 - raise - inner, ym = 164 - raise * 1.05 - inner * 0.35;
    const cx = 2 * xm - (xo + xi) / 2, cy = 2 * ym - (yo + yi) / 2;
    return `M${f(xo)} ${f(yo)} Q${f(cx)} ${f(cy)} ${f(xi)} ${f(yi)}`;
  }
  function mouthShapes(s, o, r) {
    const cx = 180, cy = 262;
    const w = 25 + s * 5 - r * 10;
    const cornerY = cy - s * 7;
    const lineY = cy + s * 3;
    const upY = lineY - o * 4 - r * 3;
    const loY = lineY + 1 + o * 18 + r * 7;
    const L = `${f(cx - w)} ${f(cornerY)}`, R = `${f(cx + w)} ${f(cornerY)}`;
    const qU = `${f(cx)} ${f(2 * upY - cornerY)}`, qL = `${f(cx)} ${f(2 * loY - cornerY)}`;
    const opening = `M${L} Q${qU} ${R} Q${qL} ${L} Z`;
    const teethDepth = Math.min(7, o * 12);
    const teeth = `M${L} Q${qU} ${R} Q${f(cx)} ${f(2 * (upY + teethDepth) - cornerY)} ${L} Z`;
    const lipU = `M${L} Q${f(cx - w * 0.75)} ${f(upY - 6)} ${f(cx - w * 0.42)} ${f(upY - 6.5)} Q${f(cx - w * 0.12)} ${f(upY - 7)} ${f(cx)} ${f(upY - 4.6)} ` +
                 `Q${f(cx + w * 0.12)} ${f(upY - 7)} ${f(cx + w * 0.42)} ${f(upY - 6.5)} Q${f(cx + w * 0.75)} ${f(upY - 6)} ${R} Q${qU} ${L} Z`;
    const lipL = `M${L} Q${qL} ${R} Q${f(cx)} ${f(2 * (loY + 9) - cornerY)} ${L} Z`;
    const line = `M${L} Q${qU} ${R}`;
    return { opening, teeth, lipU, lipL, line, loY };
  }

  function mount(host, opts) {
    addStyle();
    const id = 'dz' + (++n);
    host.classList.add('dz-host');
    host.innerHTML = svg(id, opts && opts.fit === 'cover' ? 'xMidYMax slice' : 'xMidYMax meet', opts && opts.variant, opts && opts.label);
    const q = c => host.querySelector('.' + c);
    const E = {
      glow: q('dz-glow'), body: q('dz-body'), head: q('dz-head'),
      cheekL: q('dz-cheekL'), cheekR: q('dz-cheekR'),
      eclipL: q('dz-eclipL'), eclipR: q('dz-eclipR'), scleraL: q('dz-scleraL'), scleraR: q('dz-scleraR'),
      irisL: q('dz-irisL'), irisR: q('dz-irisR'), lidL: q('dz-lidL'), lidR: q('dz-lidR'),
      lowL: q('dz-lowL'), lowR: q('dz-lowR'), creaseL: q('dz-creaseL'), creaseR: q('dz-creaseR'),
      browL: q('dz-browL'), browR: q('dz-browR'),
      mouth: q('dz-mouth'), mclip: q('dz-mclip'), teeth: q('dz-teeth'), lipU: q('dz-lipU'), lipL: q('dz-lipL'), mline: q('dz-mline'), lipHi: q('dz-lipHi')
    };
    const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    const base = norm(opts && opts.base || 'notr');
    const cur = Object.assign({}, EXPR[base]);
    let target = EXPR[base], exprName = base, relaxTimer = 0;
    let level = 0, levelTarget = 0, flap = false, follow = null, waiting = false;
    let nextBlink = performance.now() + 2500, blinkStart = 0;

    // Saniyede ~30 kare: akıcı görünür, işlemciyi yarı yarıya az yorar.
    let lastFrame = 0, frames = 0, fpsT = 0, fps = 0;
    // Dinleme: aday konuşurken baş hafifçe öne eğilir, ara sıra küçük onay sallamaları ve ufak oynamalar olur.
    let listening = false, lean = 0, nextNod = 0, nodStart = 0;
    function render(t) {
      requestAnimationFrame(render);
      if (t - lastFrame < 30) return;
      lastFrame = t; frames++;
      if (t - fpsT >= 1000) { fps = frames * 1000 / (t - fpsT); frames = 0; fpsT = t; }
      for (const k in cur) cur[k] += (target[k] - cur[k]) * 0.18;

      // Göz kırpma
      if (t > nextBlink && !blinkStart) blinkStart = t;
      let blink = 1;
      if (blinkStart) {
        const p = (t - blinkStart) / 150;
        if (p >= 1) { blinkStart = 0; nextBlink = t + 2200 + Math.random() * 3800; }
        else blink = 1 - Math.sin(Math.PI * p) * 0.95;
      }

      const sway = reduced ? 0 : 1;
      lean += ((listening ? 1 : 0) - lean) * 0.08;
      let nod = 0;
      if (listening && !reduced) {
        if (!nextNod) nextNod = t + 900 + Math.random() * 1500;
        if (!nodStart && t > nextNod) nodStart = t;
        if (nodStart) {
          const p = (t - nodStart) / 520;
          if (p >= 1) { nodStart = 0; nextNod = t + 2200 + Math.random() * 2800; }
          else nod = Math.sin(Math.PI * p);
        }
      } else { nextNod = 0; nodStart = 0; }
      const micro = lean * sway * (Math.sin(t / 830) * 0.9 + Math.sin(t / 1370) * 0.5);
      const tilt = cur.tilt + Math.sin(t / 2600) * 0.8 * sway + lean * 3 + micro;
      const headY = cur.headY + Math.sin(t / 1900) * 0.8 * sway + lean * 5 + nod * 4;
      const breathe = Math.sin(t / 1700) * 1.2 * sway;
      const sc = 1 + lean * 0.018;   // öne eğilince yüz biraz yaklaşır
      E.head.setAttribute('transform', `translate(0 ${f(headY + breathe * 0.6)}) rotate(${f(tilt)} 180 300) translate(180 300) scale(${sc.toFixed(4)}) translate(-180 -300)`);
      E.body.setAttribute('transform', `translate(0 ${f(breathe)})`);

      // Gözler
      const top = cur.eyeTop * blink, bot = cur.eyeBot * (blink < 0.6 ? 0.5 : 1);
      const gx = cur.gx + Math.sin(t / 3100) * 0.7 * sway, gy = cur.gy;
      for (const side of [-1, 1]) {
        const e = eyeShape(side, top, bot);
        const S = side < 0 ? 'L' : 'R';
        E['eclip' + S].setAttribute('d', e.full);
        E['sclera' + S].setAttribute('d', e.full);
        E['lid' + S].setAttribute('d', e.upper);
        E['low' + S].setAttribute('d', e.low);
        E['crease' + S].setAttribute('d', e.crease);
        E['iris' + S].setAttribute('transform', `translate(${f(e.cx + gx)} ${f(e.cy + gy)})`);
        E['brow' + S].setAttribute('d', browPath(side, cur.brow, cur.inner));
      }

      // Konuşma seviyesi
      let lt = levelTarget;
      if (follow) {
        const a = follow.el;
        const env = typeof follow.env === 'function' ? follow.env() : follow.env;
        if (!a.paused && !a.ended) {
          if (env && env.data && env.data.length) lt = env.data[Math.min(Math.floor(a.currentTime / env.step), env.data.length - 1)] || 0;
          else lt = flapVal(t);
        } else lt = 0;
      } else if (flap) lt = flapVal(t);
      level += (lt - level) * (lt > level ? 0.75 : 0.4);
      const speaking = level > 0.04;
      const o = Math.max(cur.open * (speaking ? 0.35 : 1), level * 0.85);
      const r = cur.round * (speaking ? 0.3 : 1);
      const s = cur.smile * (speaking ? 0.6 : 1);
      const m = mouthShapes(s, o, r);
      E.mouth.setAttribute('d', m.opening);
      E.mclip.setAttribute('d', m.opening);
      E.teeth.setAttribute('d', m.teeth);
      E.lipU.setAttribute('d', m.lipU);
      E.lipL.setAttribute('d', m.lipL);
      E.mline.setAttribute('d', m.line);
      E.lipHi.setAttribute('cy', f(m.loY + 4.5));

      const cheekY = 242 - cur.smile * 4;
      for (const c of [E.cheekL, E.cheekR]) { c.setAttribute('cy', f(cheekY)); c.setAttribute('opacity', f(0.08 + cur.cheek * 0.35)); }
      if (!waiting) E.glow.setAttribute('opacity', f(0.18 + level * 0.6));
    }
    requestAnimationFrame(render);

    const api = {
      setExpression(name, holdMs) {
        clearTimeout(relaxTimer);
        exprName = norm(name); target = EXPR[exprName];
        if (holdMs) relaxTimer = setTimeout(() => api.setExpression(base), holdMs);
      },
      relax(ms) {
        clearTimeout(relaxTimer);
        if (exprName === base) return;
        relaxTimer = setTimeout(() => api.setExpression(base), ms || 0);
      },
      get expression() { return exprName; },
      get fps() { return fps; },
      setLevel(v) { levelTarget = Math.max(0, Math.min(1, v)); },
      setFlap(b) { flap = !!b; if (!b) levelTarget = 0; },
      setWaiting(b) { waiting = !!b; host.classList.toggle('dz-wait', waiting); },
      setListening(b) { listening = !!b; },
      follow(el, env) { follow = { el, env }; api.setWaiting(false); },
      stop() { follow = null; flap = false; levelTarget = 0; api.setWaiting(false); }
    };
    return api;
  }

  // Ses dosyasını çözüp 30 ms'lik dilimlerde ses şiddeti çıkarır (ses çalarken ağız bu eğriyi izler).
  async function envelope(blob) {
    const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!AC) return null;
    const buf = await blob.arrayBuffer();
    const ctx = new AC(1, 44100, 44100);
    const ab = await new Promise((res, rej) => {
      const p = ctx.decodeAudioData(buf, res, rej);
      if (p && p.then) p.then(res, rej);
    });
    const ch = ab.getChannelData(0);
    const stepSec = 0.03, step = Math.max(1, Math.floor(ab.sampleRate * stepSec));
    const out = [];
    for (let i = 0; i < ch.length; i += step) {
      const e = Math.min(ch.length, i + step);
      let s = 0, c = 0;
      for (let j = i; j < e; j += 4) { s += ch[j] * ch[j]; c++; }
      out.push(Math.sqrt(s / Math.max(1, c)));
    }
    const sorted = out.slice().sort((a, b) => a - b);
    const ref = sorted[Math.floor(sorted.length * 0.95)] || 1;
    return { step: stepSec, data: out.map(v => Math.min(1, v / ref)) };
  }

  window.DenizAvatar = { mount, envelope, expressions: Object.keys(EXPR) };
})();
