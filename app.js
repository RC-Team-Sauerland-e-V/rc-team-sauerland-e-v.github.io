/* =========================================================
   RC Team Sauerland e.V.
   Buggy-Animationen, Termin-Countdown, Galerie, Anfahrt
   ========================================================= */
(() => {
  'use strict';

  // Wird im <head> gesetzt: Systemeinstellung oder eigene Wahl über den Footer-Schalter
  const reduceMotion = document.documentElement.classList.contains('reduce-motion');
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const FZ = window.RCTS_FAHRZEUGE || {};
  const MONATE = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
  const WOCHENTAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

  /* ---------- Buggy-Grafik (eigene Zeichnung, Seitenansicht) ---------- */
  // Lackierungen angelehnt an die echten Modelle im Verein
  //   body = Karosserie, stripe = unterer Streifen, accent = Schwung-Dekor, accent2 = zweites Dekor,
  //   rim = Felgen, wing = Flügel, wingAccent = Flügel-Grafik, glass = Fenster
  const LIVERY = {
    club:   { body: '#eeebe2', stripe: '#80d040', accent: '#80d040', accent2: '#0c0c0c', rim: '#80d040', wing: '#80d040', wingAccent: '#0c0c0c', glass: '#132228' },
    // XRAY XB8E'26: silbergrau/graphit, cyan-blaue Grafik, schwarzer Flügel mit Blau, weiße Felgen
    xray:   { body: '#aeb6bd', stripe: '#1b1d20', accent: '#1fa3e0', accent2: '#2b2f35', rim: '#f1f1f1', wing: '#1b1d20', wingAccent: '#1fa3e0', glass: '#1b1d20' },
    // SWORKz S35-5e: weiß mit Rot und Schwarz, schwarzer Flügel, weiße Felgen
    sworkz: { body: '#f4f4f2', stripe: '#141414', accent: '#d8262c', accent2: '#141414', rim: '#f2f2f2', wing: '#141414', wingAccent: '#d8262c', glass: '#141414' },
    // Kyosho Inferno MP10e: weiß/blau mit Rot, schwarzer Flügel, weiße Felgen
    kyosho: { body: '#f2f2f2', stripe: '#1d4fbf', accent: '#2a62d8', accent2: '#d8263a', rim: '#f2f2f2', wing: '#141414', wingAccent: '#eeeeee', glass: '#1b2a4a' },
    // ARRMA TYPHON 6S TLR Tuned: rot unten, blau oben, weißer Schwung, schwarze Felgen
    arrma:  { body: '#d3262e', stripe: '#151515', accent: '#ffffff', accent2: '#1f3fae', rim: '#1a1a1a', wing: '#151515', wingAccent: '#ffffff', glass: '#141a2e' },
  };

  function wheelSVG(x, y) {
    let pins = '';
    for (let i = 0; i < 14; i++) pins += `<rect x="-3.6" y="-37.5" width="7.2" height="9" rx="1.6" transform="rotate(${(i * 360 / 14).toFixed(2)})"/>`;
    let holes = '';
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      holes += `<circle cx="${(Math.cos(a) * 11).toFixed(2)}" cy="${(Math.sin(a) * 11).toFixed(2)}" r="3.4"/>`;
    }
    return `<g transform="translate(${x} ${y})"><g class="buggy__wheel">
      <g fill="#1c1c1c">${pins}</g>
      <circle r="31" fill="#1c1c1c" stroke="#3c3c3c" stroke-width="1.5"/>
      <circle r="24" fill="#2a2a2a"/>
      <circle r="18.5" fill="var(--rim)"/>
      <g fill="rgba(0,0,0,.55)">${holes}</g>
      <circle r="5" fill="#d9d9d9"/>
    </g></g>`;
  }

  function buggySVG(kind, label) {
    const l = LIVERY[kind] || LIVERY.club;
    const a11y = label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"';
    return `<svg class="buggy" viewBox="0 0 320 150" ${a11y} focusable="false"
      style="--body:${l.body};--stripe:${l.stripe};--rim:${l.rim};--wing:${l.wing};--accent:${l.accent};--accent2:${l.accent2};--wingAccent:${l.wingAccent};--glass:${l.glass}">
      <rect x="58" y="111" width="214" height="6" rx="3" fill="#80868c"/>
      <g stroke="#2e2e2e" stroke-width="6" stroke-linecap="round">
        <line x1="104" y1="114" x2="86" y2="111"/><line x1="228" y1="114" x2="250" y2="111"/>
      </g>
      <g class="buggy__body">
        <g stroke="#3a3a3a" stroke-width="3.5" stroke-linecap="round">
          <line x1="70" y1="74" x2="58" y2="26"/><line x1="88" y1="70" x2="80" y2="28"/>
        </g>
        <g stroke="#d9a520" stroke-width="7" stroke-dasharray="2.4 1.6">
          <line x1="100" y1="62" x2="90" y2="102"/><line x1="226" y1="64" x2="240" y2="102"/>
        </g>
        <path d="M54 104 L58 90 Q66 80 98 77 L130 72 Q146 52 176 50 Q204 50 220 66 L252 73 Q284 80 304 93 Q309 99 300 104 Z" fill="var(--body)"/>
        <path d="M72 80 L60 66 L84 64 L104 76 Z" fill="var(--body)"/>
        <path d="M62 94 L300 98 L299 103 L59 100 Z" fill="var(--stripe)"/>
        <!-- Dekor wie bei den echten Karosserien: großer Schwung + zweite Farbe -->
        <path d="M66 90 Q120 74 196 72 Q246 72 292 90 L290 94 Q236 82 192 84 Q130 86 64 96 Z" fill="var(--accent)"/>
        <path d="M100 80 Q140 66 186 64 L214 66 Q176 70 140 78 Q118 84 98 88 Z" fill="var(--accent2)"/>
        <path d="M222 72 L262 78 L286 88 L268 88 L236 80 Z" fill="var(--accent2)" opacity=".85"/>
        <path d="M150 68 Q154 58 176 55 Q198 54 210 67 Z" fill="var(--glass)"/>
        <path d="M158 64 Q162 59 176 58 L170 63 Z" fill="#ffffff" opacity=".35"/>
        <circle cx="172" cy="85" r="9.5" fill="#fff" stroke="#000" stroke-width="1.5"/>
        <text x="172" y="89.4" text-anchor="middle" font-family="Archivo, Arial, sans-serif" font-size="13" font-weight="800" font-style="italic" fill="#000">8</text>
        <path d="M18 15 L100 23 L100 31 L20 24 Z" fill="var(--wing)" stroke="#7d848c" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M34 19 Q60 18 92 25 L92 28 Q62 22 36 22 Z" fill="var(--wingAccent)"/>
        <path d="M12 5 L30 7 L31 38 L13 34 Z" fill="var(--wing)" stroke="#7d848c" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M15 14 L28 15 L28.5 26 L15.5 24 Z" fill="var(--wingAccent)" opacity=".9"/>
        <path d="M288 101 L315 97 L316 104 L290 108 Z" fill="#2e2e2e"/>
      </g>
      ${wheelSVG(86, 111)}${wheelSVG(250, 111)}
    </svg>`;
  }

  /* ---------- Datum ---------- */
  const parseDay = (iso) => { const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
  const heute = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const terminStart = (t) => {
    const d = parseDay(t.datum);
    if (t.zeit && /^\d{1,2}:\d{2}$/.test(t.zeit)) { const [h, m] = t.zeit.split(':').map(Number); d.setHours(h, m); }
    return d;
  };
  const kommendeTermine = () => (window.RCTS_TERMINE || [])
    .filter((t) => t.datum && parseDay(t.datum) >= heute())
    .sort((a, b) => (a.datum + (a.zeit || '')).localeCompare(b.datum + (b.zeit || '')));
  const fmtTermin = (t) => {
    const d = parseDay(t.datum);
    return `${WOCHENTAGE[d.getDay()]}, ${d.getDate()}. ${MONATE[d.getMonth()]} ${d.getFullYear()}${t.zeit ? `, ${t.zeit} Uhr` : ''}`;
  };

  /* ---------- Staubwolke ---------- */
  function puff(container, x, dx, bottom) {
    const p = document.createElement('span');
    p.className = 'puff';
    p.style.left = `${x}px`;
    if (bottom != null) p.style.bottom = `${bottom}px`;
    p.style.setProperty('--dx', `${dx}px`);
    container.appendChild(p);
    p.addEventListener('animationend', () => p.remove());
  }

  /* =========================================================
     HERO: Startampel, Konvoi über die Schanze, danach fahren
     immer wieder Buggys auf der hinteren Spur vorbei
     ========================================================= */
  const lane = $('#hero-lane');
  const mainCar = $('#hero-car');
  const board = $('.board');

  // Eine Fahrt über die Strecke. park: am Ende stehen bleiben, sonst rechts raus.
  function fahrt(car, { park = false, dauer = 2000, hinten = false } = {}) {
    return new Promise((resolve) => {
      const W = lane.clientWidth;
      const cw = car.offsetWidth;
      const ramp = $('.lane__ramp', lane);
      const rampStart = ramp.offsetLeft;
      const lip = ramp.offsetLeft + ramp.offsetWidth;
      const rampH = hinten ? ramp.offsetHeight * 0.7 : ramp.offsetHeight;
      const land = lip + W * (hinten ? 0.15 : 0.19);
      const x0 = -cw - 60;
      const x1 = park ? W * 0.62 - cw / 2 : W + 80;
      const jumpH = Math.max(30, cw * 0.32);
      const radPx = cw * 37.5 / 320;
      const ease = park ? (t) => 1 - Math.pow(1 - t, 2.4) : (t) => t;
      const wheels = $$('.buggy__wheel', car);
      const puffBottom = hinten ? 28 : null;
      let start = null; let lastX = x0; let ang = 0; let landed = false; let lastPuff = 0; let rotS = 0; let yS = 0;
      car.style.visibility = 'visible';

      const frame = (now) => {
        if (start == null) start = now;
        const t = Math.min(1, (now - start) / dauer);
        const x = x0 + (x1 - x0) * ease(t);
        const cx = x + cw / 2;
        let y = 0; let rot = 0; let amBoden = true;
        if (cx >= rampStart && cx < lip) {
          const p = (cx - rampStart) / (lip - rampStart);
          y = -rampH * p; rot = -9 * p;
        } else if (cx >= lip && cx < land) {
          const p = (cx - lip) / (land - lip);
          y = -rampH * (1 - p) - jumpH * 4 * p * (1 - p);
          rot = -9 + 15 * p;
          amBoden = false;
        } else if (cx >= land) {
          if (!landed) {
            landed = true;
            car.classList.add('land');
            setTimeout(() => car.classList.remove('land'), 560);
            for (let k = 0; k < 6; k++) puff(lane, x + cw * (0.15 + Math.random() * 0.7), (Math.random() - 0.5) * 70, puffBottom);
          }
          rot = 6 * Math.max(0, 1 - (cx - land) / 60);
        }
        const dx = x - lastX; lastX = x;
        ang += (dx / radPx) * 57.2958;
        wheels.forEach((w) => { w.style.transform = `rotate(${ang.toFixed(1)}deg)`; });
        // Neigung und Höhe leicht gefedert, damit Absprung und Landung fließen
        rotS += (rot - rotS) * 0.28;
        yS += (y - yS) * (amBoden ? 0.55 : 0.9);
        car.style.transform = `translate3d(${x.toFixed(2)}px, ${yS.toFixed(2)}px, 0) rotate(${rotS.toFixed(2)}deg)`;
        car.classList.toggle('fast', dx > 5);
        if (amBoden && dx > 1 && now - lastPuff > 55) {
          lastPuff = now;
          puff(lane, x + cw * 0.24, -20 - Math.random() * 30, puffBottom);
        }
        if (t < 1) requestAnimationFrame(frame);
        else {
          car.classList.remove('fast');
          if (park) { car.style.transform = ''; car.classList.add('parked'); }
          resolve();
        }
      };
      requestAnimationFrame(frame);
    });
  }

  // Echtes Foto (freigestellt) wenn vorhanden, sonst gezeichneter Buggy
  const autoHTML = (kind, label) => (FZ[kind] && FZ[kind].fahrbild
    ? `<img class="hero-foto" src="${esc(FZ[kind].fahrbild)}" alt="${esc(label || '')}" draggable="false">`
    : buggySVG(kind, label));

  function neuesAuto(kind, hinten) {
    const el = document.createElement('div');
    el.className = `hero-car${hinten ? ' hero-car--hinten' : ''}`;
    el.innerHTML = autoHTML(kind);
    lane.appendChild(el);
    return el;
  }

  async function startampel() {
    const lights = $$('.board__lights i');
    board.classList.remove('go');
    for (const l of lights) { l.classList.add('on'); await sleep(170); }
    await sleep(420);
    lights.forEach((l) => l.classList.remove('on'));
    board.classList.add('go');
  }

  let laneSichtbar = true;
  async function heroIntro() {
    // Vorne parkt bei jedem Besuch eine andere Marke, die anderen fahren im Konvoi
    const konvoi = Object.keys(FZ);
    mainCar.innerHTML = buggySVG('club', 'Buggy in Vereinsfarben');
    if (reduceMotion) { mainCar.classList.add('parked'); board.classList.add('go'); return; }

    // erst starten, wenn die Strecke im Bild ist (auf dem Handy liegt sie weiter unten)
    await new Promise((resolve) => {
      const io = new IntersectionObserver((entries) => {
        laneSichtbar = entries.some((e) => e.isIntersecting);
        if (laneSichtbar) resolve();
      }, { threshold: 0.4 });
      io.observe(lane);
    });

    await startampel();
    // Konvoi: alle Marken springen nacheinander über die Schanze …
    konvoi.forEach((k, i) => {
      setTimeout(() => { const c = neuesAuto(k, true); fahrt(c, { dauer: 1900 + i * 90, hinten: true }).then(() => c.remove()); }, i * 320);
    });
    // … und das Vereinsauto parkt vorne
    await sleep(300);
    await fahrt(mainCar, { park: true, dauer: 2200 });
    vorbeifahrten();
  }

  // Ab und zu rauscht ein Buggy auf der hinteren Spur vorbei
  function vorbeifahrten() {
    const marken = Object.keys(FZ).concat('club');
    const naechste = () => setTimeout(async () => {
      if (laneSichtbar && document.visibilityState === 'visible') {
        const kind = marken[Math.floor(Math.random() * marken.length)];
        const c = neuesAuto(kind, true);
        await fahrt(c, { dauer: 1500 + Math.random() * 900, hinten: true });
        c.remove();
      }
      naechste();
    }, 6000 + Math.random() * 6000);
    naechste();
  }

  // Klick auf das Vereinsauto: Wheelie mit Staub
  function initWheelie() {
    mainCar.addEventListener('click', () => {
      if (!mainCar.classList.contains('parked') || mainCar.classList.contains('hop')) return;
      mainCar.classList.add('hop');
      const r = mainCar.getBoundingClientRect(); const lr = lane.getBoundingClientRect();
      for (let k = 0; k < 8; k++) puff(lane, r.left - lr.left + r.width * (0.1 + Math.random() * 0.4), -40 - Math.random() * 40);
      setTimeout(() => mainCar.classList.remove('hop'), 750);
    });
  }

  /* ---------- Tafel: nächster Termin mit Countdown ---------- */
  // Training: jeden Samstag ab 10 Uhr (bis ca. 17 Uhr gilt „läuft“)
  const TRAINING_TAG = 6; const TRAINING_START = 10; const TRAINING_ENDE = 17;
  function naechstesTraining(jetzt = new Date()) {
    const d = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate(), TRAINING_START, 0, 0);
    let tage = (TRAINING_TAG - jetzt.getDay() + 7) % 7;
    if (tage === 0 && jetzt.getHours() >= TRAINING_ENDE) tage = 7;
    d.setDate(d.getDate() + tage);
    return d;
  }

  function initBoard() {
    const tick = () => {
      const start = naechstesTraining();
      const diff = start - new Date();
      $('#board-datum').textContent = `${WOCHENTAGE[start.getDay()]}, ${start.getDate()}. ${MONATE[start.getMonth()]} ${start.getFullYear()}`;
      if (diff <= 0) {
        $('#cd-tage').textContent = 'Heute';
        $('#cd-tage-label').textContent = '';
        $('#cd-uhr').textContent = 'läuft!';
      } else {
        const s = Math.floor(diff / 1000);
        const tage = Math.floor(s / 86400);
        const hh = String(Math.floor((s % 86400) / 3600)).padStart(2, '0');
        const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
        const ss = String(s % 60).padStart(2, '0');
        $('#cd-tage').textContent = tage;
        $('#cd-tage-label').textContent = tage === 1 ? 'Tag' : 'Tage';
        $('#cd-uhr').textContent = `${hh}:${mm}:${ss}`;
      }
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Mini-Buggy fährt beim Scrollen mit ---------- */
  function initProgress() {
    const car = $('#progress-car');
    car.innerHTML = buggySVG('club');
    const wheels = $$('.buggy__wheel', car);
    let lastY = window.scrollY; let ang = 0; let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      car.style.setProperty('--p', p.toFixed(4));
      ang += (window.scrollY - lastY) * 0.9;
      lastY = window.scrollY;
      wheels.forEach((w) => { w.style.transform = `rotate(${ang.toFixed(1)}deg)`; });
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- Buggy-Karten ---------- */
  function buildFahrzeuge() {
    $('#cars').innerHTML = Object.keys(FZ).map((k) => {
      const f = FZ[k];
      const art = f.bild
        ? `<figure class="car__art car__art--photo${f.bildFit === 'contain' ? ' is-light' : ''}">
             <img src="${esc(f.bild)}" alt="${esc(`${f.name} ${f.modell}`)}" loading="lazy"
               style="--fit:${f.bildFit === 'contain' ? 'contain' : 'cover'};--pos:${esc(f.bildPos || 'center')}">
             ${f.bildQuelle ? `<figcaption>${esc(f.bildQuelle)}</figcaption>` : ''}
           </figure>`
        : `<div class="car__art">${buggySVG(k, `${f.name} ${f.modell}`)}</div>`;
      return `<article class="car${f.bild ? ' car--photo' : ''}" data-marke="${esc(k)}" style="--c:${esc(f.farbe || '#888')}">
        ${art}
        <h3 class="car__brand">${esc(f.name)}</h3>
        <p class="car__model">${esc(f.modell)}</p>
        <p class="car__desc">${esc(f.beschreibung || '')}</p>
        <ul class="chips">${(f.chips || []).map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      </article>`;
    }).join('');

    // Hover: Räder drehen, kleine Staubwolke
    $$('.car').forEach((card) => {
      card.addEventListener('mouseenter', () => {
        card.classList.add('is-driving');
        if (reduceMotion) return;
        const art = $('.car__art', card);
        const r = art.getBoundingClientRect(); const cr = card.getBoundingClientRect();
        for (let k = 0; k < 4; k++) puff(card, r.left - cr.left + r.width * 0.2, -30 - Math.random() * 30, cr.bottom - r.bottom + 6);
      });
      card.addEventListener('mouseleave', () => card.classList.remove('is-driving'));
    });
  }

  /* ---------- Einblenden beim Scrollen ---------- */
  function initReveal() {
    const zaehlen = (el) => {
      const ziel = Number(el.dataset.count);
      if (reduceMotion) { el.textContent = ziel.toLocaleString('de-DE'); return; }
      const t0 = performance.now(); const dauer = 1400;
      const step = (now) => {
        const t = Math.min(1, (now - t0) / dauer);
        el.textContent = Math.round(ziel * (1 - Math.pow(1 - t, 3))).toLocaleString('de-DE');
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const reinfahren = (card) => {
      if (reduceMotion) return;
      card.classList.add('is-driving');
      setTimeout(() => card.classList.remove('is-driving'), 1000);
    };

    // Weggeschnittene Elemente (clip-path) meldet der Browser nie als sichtbar –
    // die prüfen wir selbst anhand ihrer Position beim Scrollen.
    let versteckt = $$('.spur, .gallery li');
    const pruefen = () => {
      versteckt = versteckt.filter((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.88) { el.classList.add('in'); return false; }
        return true;
      });
      if (!versteckt.length) window.removeEventListener('scroll', pruefen);
    };
    window.addEventListener('scroll', pruefen, { passive: true });
    window.addEventListener('resize', pruefen);
    pruefen();

    const ziele = $$('.streak, .car, .zahlen b[data-count], .luftbild');
    if (!('IntersectionObserver' in window)) { ziele.forEach((el) => el.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('in');
      if (el.matches('[data-count]')) zaehlen(el);
      if (el.matches('.car')) reinfahren(el);
      io.unobserve(el);
    }), { threshold: 0.25 });
    ziele.forEach((el) => io.observe(el));
  }

  /* =========================================================
     Weiche Effekte: Einblenden, Parallax, 3D-Kippen, Lichtschein
     ========================================================= */
  function initSmooth() {
    if (reduceMotion) return;

    // 1) Weich reingleiten (mit leichtem Versatz nacheinander)
    const gruppen = [
      '.hero__intro > *', '.board', '.section-head > p', '.section-text', '.times', '.panel',
      '.zahlen > div', '.preise li', '.anfahrt__info', '.map', '.chips li',
    ];
    const els = $$(gruppen.join(','));
    els.forEach((el) => {
      const geschwister = Array.from(el.parentElement.children).filter((c) => els.includes(c));
      el.style.setProperty('--d', `${Math.min(geschwister.indexOf(el), 6) * 90}ms`);
      el.classList.add('glide');
    });
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('in');
      io.unobserve(el);
      // nach dem Reingleiten übernimmt das gefederte Kippen
      setTimeout(() => el.classList.add('fertig'), 1500 + (parseInt(el.style.getPropertyValue('--d'), 10) || 0));
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => io.observe(el));

    const lerp = (a, b, f) => a + (b - a) * f;
    const feinMaus = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // 2) Weiches Scrollen mit Nachlauf (nur Mausrad am PC; Touch, Tastatur und Scrollbalken bleiben normal)
    if (feinMaus) {
      let ziel = window.scrollY; let aktuell = window.scrollY; let laeuft = false;
      const maxY = () => document.documentElement.scrollHeight - window.innerHeight;
      const schritt = () => {
        aktuell = lerp(aktuell, ziel, 0.11);
        if (Math.abs(ziel - aktuell) < 0.5) { aktuell = ziel; laeuft = false; }
        window.scrollTo({ top: aktuell, behavior: 'instant' });
        if (laeuft) requestAnimationFrame(schritt);
      };
      window.addEventListener('wheel', (e) => {
        if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        if (document.querySelector('dialog[open]') || e.target.closest('iframe, .map, input, textarea')) return;
        e.preventDefault();
        if (!laeuft) { aktuell = window.scrollY; ziel = aktuell; }
        const faktor = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1;
        ziel = Math.max(0, Math.min(maxY(), ziel + e.deltaY * faktor));
        if (!laeuft) { laeuft = true; requestAnimationFrame(schritt); }
      }, { passive: false });
      // Sprungmarken, Tastatur, Scrollbalken: Ziel nachziehen, damit nichts zurückspringt
      window.addEventListener('scroll', () => { if (!laeuft) { ziel = window.scrollY; aktuell = ziel; } }, { passive: true });
    }

    // 3) Parallax im Kopfbereich (gefedert) + schlankere Kopfzeile
    const bg = $('.hero__bg');
    const intro = $('.hero__intro');
    const header = $('.site-header');
    let py = window.scrollY;
    const parallax = () => {
      const y = window.scrollY;
      py = lerp(py, y, 0.14);
      if (py < window.innerHeight * 1.3) {
        bg.style.translate = `0 ${(py * 0.35).toFixed(2)}px`;   // translate statt transform: Ken-Burns-Zoom läuft weiter
        intro.style.transform = `translate3d(0, ${(py * 0.12).toFixed(2)}px, 0)`;
        intro.style.opacity = String(Math.max(0.25, 1 - py / 900));
      }
      header.classList.toggle('kompakt', y > 60);
      requestAnimationFrame(parallax);
    };
    requestAnimationFrame(parallax);

    // 4) 3D-Kippen + grüner Lichtschein, gefedert (nur mit Maus)
    if (!feinMaus) return;
    $$('.car, .zahlen > div, .preise li, .panel, .board, .gallery__item').forEach((el) => {
      el.classList.add('tilt');
      const stark = el.matches('.board, .panel') ? 3 : 7;
      const s = { rx: 0, ry: 0, mx: 50, my: 50, zrx: 0, zry: 0, zmx: 50, zmy: 50, an: false };
      const tick = () => {
        s.rx = lerp(s.rx, s.zrx, 0.12); s.ry = lerp(s.ry, s.zry, 0.12);
        s.mx = lerp(s.mx, s.zmx, 0.2); s.my = lerp(s.my, s.zmy, 0.2);
        el.style.setProperty('--rx', `${s.rx.toFixed(3)}deg`);
        el.style.setProperty('--ry', `${s.ry.toFixed(3)}deg`);
        el.style.setProperty('--mx', `${s.mx.toFixed(2)}%`);
        el.style.setProperty('--my', `${s.my.toFixed(2)}%`);
        const ruhig = Math.abs(s.rx - s.zrx) < 0.01 && Math.abs(s.ry - s.zry) < 0.01;
        if (s.an || !ruhig) requestAnimationFrame(tick); else s.laeuft = false;
      };
      const start = () => { if (!s.laeuft) { s.laeuft = true; requestAnimationFrame(tick); } };
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width; const pyy = (e.clientY - r.top) / r.height;
        s.zmx = px * 100; s.zmy = pyy * 100;
        s.zrx = (0.5 - pyy) * stark; s.zry = (px - 0.5) * stark;
        s.an = true; el.classList.add('tilt--aktiv'); start();
      });
      el.addEventListener('pointerleave', () => {
        s.an = false; s.zrx = 0; s.zry = 0; el.classList.remove('tilt--aktiv'); start();
      });
    });
  }

  /* ---------- Galerie mit Großansicht ---------- */
  function initGalerie() {
    const list = $('#gallery');
    const items = (window.RCTS_GALERIE || []).filter((it) => it.bild);
    list.innerHTML = items.map((it, i) =>
      `<li style="--i:${i % 4}"><button class="gallery__item" type="button" data-idx="${i}" aria-label="${esc(it.text || 'Bild')} groß anzeigen"><img src="${esc(it.bild)}" alt="${esc(it.text || '')}" loading="lazy"><span>${esc(it.text || '')}</span></button></li>`
    ).join('');

    const dlg = $('#lightbox');
    let cur = 0;
    const show = (i) => {
      cur = (i + items.length) % items.length;
      const img = $('img', dlg);
      img.src = items[cur].bild;
      img.alt = items[cur].text || '';
      $('figcaption', dlg).textContent = items[cur].text || '';
      $$('.lightbox__nav', dlg).forEach((b) => { b.hidden = items.length < 2; });
    };
    list.addEventListener('click', (e) => {
      const b = e.target.closest('.gallery__item');
      if (!b) return;
      show(Number(b.dataset.idx));
      dlg.showModal();
    });
    $('.lightbox__close', dlg).addEventListener('click', () => dlg.close());
    $('.lightbox__nav--prev', dlg).addEventListener('click', () => show(cur - 1));
    $('.lightbox__nav--next', dlg).addEventListener('click', () => show(cur + 1));
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }

  /* ---------- Termine ---------- */
  function initTermine() {
    const kommend = kommendeTermine();
    $('#termine-leer').hidden = kommend.length > 0;
    $('#termine-liste').hidden = kommend.length === 0;
    $('#termine-liste').innerHTML = kommend.map((t, i) => {
      const d = parseDay(t.datum);
      const infoText = [t.zeit ? `${t.zeit} Uhr` : '', t.info || ''].filter(Boolean).join(', ');
      const info = infoText ? `<p${t.entwurf ? ' class="ph" title="Platzhalter – bitte ausfüllen"' : ''}>${esc(infoText)}</p>` : '';
      return `<li${i === 0 ? ' class="next"' : ''} style="--i:${i}">
        <time datetime="${esc(t.datum)}"><b>${d.getDate()}</b>${MONATE[d.getMonth()]} ${d.getFullYear()}</time>
        <div><h3>${esc(t.titel)}</h3>${info}</div>
      </li>`;
    }).join('');
  }

  /* ---------- Anfahrt mit Google Maps (lädt erst nach Klick) ---------- */
  function initAnfahrt() {
    const box = $('#anfahrt');
    const ziel = box.dataset.ziel;
    const link = $('#route-link');
    const map = $('#map');
    link.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ziel)}`;
    const zeigeKarte = (start) => {
      const src = start
        ? `https://maps.google.com/maps?saddr=${encodeURIComponent(start)}&daddr=${encodeURIComponent(ziel)}&output=embed`
        : `https://maps.google.com/maps?q=${encodeURIComponent(ziel)}&z=15&output=embed`;
      let frame = $('iframe', map);
      if (!frame) {
        frame = document.createElement('iframe');
        frame.title = 'Google Maps: Anfahrt zur Strecke';
        frame.referrerPolicy = 'no-referrer-when-downgrade';
        map.appendChild(frame);
      }
      frame.src = src;
      $('#map-consent').hidden = true;
    };
    $('#map-load').addEventListener('click', () => zeigeKarte(''));
    $('#route-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const start = $('#route-start').value.trim();
      zeigeKarte(start);
      link.href = start
        ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(start)}&destination=${encodeURIComponent(ziel)}`
        : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ziel)}`;
    });
  }

  /* ---------- Kleinkram ---------- */
  function initUI() {
    $('#jahr').textContent = String(new Date().getFullYear());
    const toggle = $('.nav-toggle');
    const nav = $('#nav');
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
    // Animationen an/aus – wird im Browser gemerkt, Seite startet neu
    const mt = $('#motion-toggle');
    mt.textContent = reduceMotion ? 'Animationen einschalten' : 'Animationen ausschalten';
    mt.addEventListener('click', () => {
      try { localStorage.setItem('rcts-motion', reduceMotion ? 'on' : 'off'); } catch (e) { /* privat-Modus */ }
      window.location.reload();
    });
  }

  initUI();
  initBoard();
  buildFahrzeuge();
  initGalerie();
  initAnfahrt();
  initProgress();
  initReveal();
  initSmooth();
  initWheelie();
  heroIntro();
})();
