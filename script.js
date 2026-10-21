/* =========================================================
   RaYrO.MoE ~ script "DHTML" (comme en 2003 mais en mieux)
   Tous les sons sont synthétisés en direct (Web Audio), aucun fichier audio.

        ∧＿∧
       （｡･ω･｡)つ━☆・*。     tu lis mon JavaScript ???
       ⊂　　 ノ 　　　・゜+.    ouvre plutôt la console (F12)
        しーＪ　　　°。+ *´¨)   et tape  aide()   nya~
                    .· ´¸.·*´¨) ¸.·*¨)
                     (¸.·´ (¸.·'* ☆
   ========================================================= */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =======================================================
     SONS : petits SFX + musique "MIDI" en boucle
     ======================================================= */
  const Sound = (() => {
    let ctx = null;
    let master, sfxBus, musicBus, noiseBuf;
    let sfxEnabled = true;

    function init() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
      sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.35;
      sfxBus.connect(master);
      musicBus = ctx.createGain();
      musicBus.gain.value = 0.12;
      musicBus.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      return true;
    }

    // À appeler pendant un geste utilisateur (clic, touche) pour autoriser le son
    function unlock() {
      if (init() && ctx.state === 'suspended') ctx.resume();
    }

    const running = () => ctx && ctx.state === 'running';
    const canSfx = () => sfxEnabled && running();
    const now = () => ctx.currentTime;

    function tone({ type = 'square', f = 440, f2 = 0, at = now(), d = 0.1, v = 0.4, bus = sfxBus, attack = 0.005 }) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, at);
      if (f2) osc.frequency.exponentialRampToValueAtTime(f2, at + d);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(v, at + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + d);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(at);
      osc.stop(at + d + 0.05);
    }

    function noise({ at = now(), d = 0.2, v = 0.4, type = 'bandpass', f = 1000, f2 = 0, q = 1, bus = sfxBus, attack = 0.005 }) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.Q.value = q;
      filter.frequency.setValueAtTime(f, at);
      if (f2) filter.frequency.exponentialRampToValueAtTime(f2, at + d);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(v, at + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + d);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      src.start(at, Math.random() * Math.max(0, 1.9 - d));
      src.stop(at + d + 0.05);
    }

    const sfx = {
      blip() {
        if (canSfx()) tone({ f: 1200, f2: 1800, d: 0.05, v: 0.1 });
      },
      pop() {
        if (!canSfx()) return;
        tone({ f: 400, f2: 1400, d: 0.09, v: 0.35 });
        tone({ type: 'triangle', f: 1400, f2: 2200, at: now() + 0.06, d: 0.08, v: 0.25 });
      },
      error() {
        if (!canSfx()) return;
        const t = now();
        tone({ type: 'triangle', f: 659, at: t, d: 0.16, v: 0.4 });
        tone({ type: 'triangle', f: 440, at: t + 0.13, d: 0.3, v: 0.4 });
      },
      // Roulement de tambour qui monte + cymbale à la fin
      drumroll(dur = 1.3) {
        if (!canSfx()) return;
        const t = now();
        for (let x = 0; x < dur; x += 0.042) {
          noise({ at: t + x, d: 0.05, v: 0.06 + 0.3 * (x / dur), f: 1800, q: 0.8 });
        }
        noise({ at: t + dur, d: 1.3, v: 0.35, type: 'highpass', f: 4500, attack: 0.002 });
        tone({ type: 'sine', f: 120, f2: 40, at: t + dur, d: 0.4, v: 0.7 });
      },
      // Bruit de verre (le cœur qui se brise)
      glass() {
        if (!canSfx()) return;
        const t = now();
        noise({ at: t, d: 0.35, v: 0.55, type: 'highpass', f: 2500, attack: 0.002 });
        for (let i = 0; i < 16; i++) {
          tone({ type: 'sine', f: 2200 + Math.random() * 4500, at: t + Math.random() * 0.45, d: 0.08 + Math.random() * 0.12, v: 0.12 + Math.random() * 0.15 });
        }
      },
      whoosh() {
        if (canSfx()) noise({ d: 0.8, v: 0.5, f: 300, f2: 3500, q: 1.8, attack: 0.35 });
      },
      tada() {
        if (!canSfx()) return;
        const t = now();
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => tone({ type: 'square', f, at: t + i * 0.09, d: 0.12, v: 0.18 }));
        notes.forEach((f) => tone({ type: 'triangle', f, at: t + 0.4, d: 1.1, v: 0.2, attack: 0.01 }));
      },
      applause(dur = 2.2) {
        if (!canSfx()) return;
        const t = now();
        for (let i = 0; i < 260; i++) {
          const x = Math.random() * dur;
          const env = Math.sin((Math.PI * x) / dur);
          noise({ at: t + x, d: 0.012 + Math.random() * 0.012, v: 0.03 + 0.28 * env * Math.random(), f: 1200 + Math.random() * 2200, q: 1.5, attack: 0.002 });
        }
      },
      // Le "Wizz" de MSN : bzzz bzzz
      wizz() {
        if (!canSfx()) return;
        const t = now();
        for (let i = 0; i < 10; i++) tone({ type: 'sawtooth', f: i % 2 ? 140 : 110, at: t + i * 0.05, d: 0.05, v: 0.3 });
        tone({ type: 'square', f: 880, f2: 1760, at: t + 0.55, d: 0.12, v: 0.2 });
      },
      boing() {
        if (!canSfx()) return;
        const t = now();
        tone({ type: 'sine', f: 180, f2: 620, at: t, d: 0.25, v: 0.5 });
        tone({ type: 'sine', f: 620, f2: 160, at: t + 0.22, d: 0.3, v: 0.4 });
      },
      sparkle() {
        if (!canSfx()) return;
        const t = now();
        [1568, 1976, 2349, 2637, 3136, 3951].forEach((f, i) => tone({ type: 'sine', f, at: t + i * 0.06, d: 0.25, v: 0.15 }));
      },
      // "Miaou" synthétique
      meow() {
        if (!canSfx()) return;
        const t = now();
        const d = 0.55;
        const base = 520 + Math.random() * 160;
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(base, t);
        osc.frequency.linearRampToValueAtTime(base * 1.6, t + 0.18);
        osc.frequency.linearRampToValueAtTime(base * 0.9, t + d);
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 3;
        filter.frequency.setValueAtTime(900, t);
        filter.frequency.linearRampToValueAtTime(2200, t + 0.18);
        filter.frequency.linearRampToValueAtTime(800, t + d);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.6, t + 0.05);
        gain.gain.setValueAtTime(0.6, t + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(sfxBus);
        osc.start(t);
        osc.stop(t + d + 0.05);
      },
    };

    /* ---- Musique : petite boucle chiptune originale (Do - Lam - Fa - Sol) ---- */
    const STEP = 60 / 132 / 2; // croches à 132 bpm
    const MELODY = [
      76, 79, 84, 79, 76, 79, 81, 79,
      76, 72, 76, 81, 79, 76, 72, 74,
      77, 81, 84, 81, 77, 81, 84, 86,
      83, 79, 74, 79, 83, 86, 83, 79,
    ];
    const ROOTS = [48, 45, 41, 43];
    const midi = (n) => 440 * 2 ** ((n - 69) / 12);
    let step = 0;
    let nextTime = 0;
    let timer = null;
    const listeners = new Set();

    // Mode "nightcore" (easter egg) : plus vite et plus aigu
    let speed = 1;
    let shift = 0;

    function scheduleStep(i, t) {
      const st = STEP / speed;
      const bar = Math.floor(i / 8);
      const s = i % 8;
      const note = MELODY[i] + shift;
      tone({ type: 'square', f: midi(note), at: t, d: st * 0.9, v: 0.22, bus: musicBus });
      if (s % 2 === 0) tone({ type: 'square', f: midi(note + 12), at: t + st * 0.5, d: st * 0.4, v: 0.05, bus: musicBus });
      tone({ type: 'triangle', f: midi(ROOTS[bar] + shift + (s % 2 ? 12 : 0)), at: t, d: st * 0.85, v: 0.5, bus: musicBus });
      if (s === 0 || s === 4) tone({ type: 'sine', f: 150, f2: 45, at: t, d: 0.18, v: 0.9, bus: musicBus });
      if (s === 2 || s === 6) noise({ at: t, d: 0.12, v: 0.35, f: 1800, q: 0.7, bus: musicBus });
      noise({ at: t + st * 0.5, d: 0.03, v: 0.12, type: 'highpass', f: 7000, bus: musicBus });
    }

    function tick() {
      if (!running()) return;
      // Si l'onglet a été mis en pause, on ne rattrape pas les notes perdues
      if (nextTime < ctx.currentTime - 0.05) nextTime = ctx.currentTime + 0.05;
      while (nextTime < ctx.currentTime + 0.2) {
        scheduleStep(step, nextTime);
        nextTime += STEP / speed;
        step = (step + 1) % MELODY.length;
      }
    }

    const music = {
      start() {
        if (!init()) return;
        unlock();
        if (!timer) {
          nextTime = ctx.currentTime + 0.08;
          timer = setInterval(tick, 40);
          tick();
        }
        listeners.forEach((fn) => fn(true));
      },
      stop() {
        clearInterval(timer);
        timer = null;
        listeners.forEach((fn) => fn(false));
      },
      get playing() {
        return Boolean(timer);
      },
      onChange(fn) {
        listeners.add(fn);
      },
      setNightcore(on) {
        speed = on ? 1.45 : 1;
        shift = on ? 5 : 0;
      },
      get nightcore() {
        return speed !== 1;
      },
    };

    // Pause du son quand l'onglet est caché
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend();
      else ctx.resume();
    });

    return {
      unlock,
      sfx,
      music,
      get sfxEnabled() {
        return sfxEnabled;
      },
      set sfxEnabled(value) {
        sfxEnabled = Boolean(value);
      },
    };
  })();

  /* =======================================================
     TRAÎNÉE D'ÉTOILES DERRIÈRE LE CURSEUR
     ======================================================= */
  function startCursorTrail() {
    if (reduceMotion || !window.matchMedia('(pointer: fine)').matches) return;
    const CHARS = ['✦', '★', '✧', '♥', '✩', '✦'];
    const SIZE = 36;
    const pool = [];
    const particles = new Array(SIZE).fill(null);
    for (let i = 0; i < SIZE; i++) {
      const el = document.createElement('span');
      el.className = 'trail';
      el.setAttribute('aria-hidden', 'true');
      el.style.opacity = '0';
      document.body.appendChild(el);
      pool.push(el);
    }
    let index = 0;
    let last = 0;
    let raf = 0;

    function loop(t) {
      let alive = 0;
      particles.forEach((p, i) => {
        if (!p) return;
        const age = (t - p.born) / p.life;
        if (age >= 1) {
          p.el.style.opacity = '0';
          particles[i] = null;
          return;
        }
        alive++;
        p.vy += 0.06;
        p.x += p.vx;
        p.y += p.vy;
        p.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${age * 200}deg) scale(${1 - age * 0.6})`;
        p.el.style.opacity = String(1 - age);
      });
      raf = alive ? requestAnimationFrame(loop) : 0;
    }

    window.addEventListener('pointermove', (e) => {
      const t = performance.now();
      if (t - last < 28) return;
      last = t;
      index = (index + 1) % SIZE;
      const el = pool[index];
      el.textContent = CHARS[Math.floor(Math.random() * CHARS.length)];
      el.style.color = `hsl(${Math.floor(Math.random() * 360)} 100% 62%)`;
      el.style.fontSize = `${10 + Math.random() * 10}px`;
      particles[index] = {
        el,
        x: e.clientX,
        y: e.clientY,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -Math.random() * 1.2,
        born: t,
        life: 650 + Math.random() * 400,
      };
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
  }

  /* =======================================================
     BOÎTES DE DIALOGUE "WINDOWS 98"
     ======================================================= */
  const dialog = $('#dialog');
  const ICONS = { warn: '⚠', info: 'i', error: '✕', star: '★' };

  // image : { src, alt } affichée à la place de l'icône ; pre : texte ASCII art
  function alert98(title, message, { icon = 'warn', buttons = [{ label: 'OK' }], image = null, pre = '', sound = true } = {}) {
    if (!dialog || typeof dialog.showModal !== 'function') {
      window.alert(message);
      return;
    }
    $('#dialog-title').textContent = title;
    $('#dialog-msg').textContent = message;
    const iconEl = $('#dialog-icon');
    iconEl.className = `win98-icon ${icon}`;
    iconEl.textContent = ICONS[icon] || ICONS.warn;
    iconEl.hidden = Boolean(image);
    const imgEl = $('#dialog-img');
    imgEl.hidden = !image;
    if (image) {
      imgEl.src = image.src;
      imgEl.alt = image.alt || '';
    } else {
      imgEl.removeAttribute('src');
    }
    const preEl = $('#dialog-pre');
    preEl.hidden = !pre;
    preEl.textContent = pre;
    const actions = $('#dialog-actions');
    actions.replaceChildren();
    buttons.forEach((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn98';
      btn.textContent = b.label;
      btn.addEventListener('click', () => {
        dialog.close();
        if (b.onClick) b.onClick();
      });
      actions.appendChild(btn);
    });
    if (dialog.open) dialog.close();
    dialog.showModal();
    if (sound) Sound.sfx.error();
    const first = actions.querySelector('button');
    if (first) first.focus();
  }
  dialog?.querySelector('.win98-x')?.addEventListener('click', () => dialog.close());

  /* =======================================================
     INTRO : clic au milieu du cœur -> animation PowerPoint
     ======================================================= */
  const intro = $('#intro');
  const site = $('#site');
  let entered = false;
  let siteStarted = false;

  function buildChecker() {
    const checker = $('#checker');
    if (!checker) return;
    const cols = 8;
    const rows = 6;
    const frag = document.createDocumentFragment();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = document.createElement('i');
        if ((r + c) % 2) cell.className = 'alt';
        cell.style.setProperty('--d', `${Math.floor(Math.random() * 12) * 70}ms`);
        frag.appendChild(cell);
      }
    }
    checker.appendChild(frag);
  }

  function flash() {
    intro.classList.add('is-flash');
    setTimeout(() => intro.classList.remove('is-flash'), 110);
  }

  async function playIntro() {
    if (entered) return;
    entered = true;
    Sound.unlock();
    intro.classList.add('is-started');
    Sound.sfx.pop();

    if (!reduceMotion) {
      // 1. Roulement de tambour, l'image tremble et clignote, le WordArt arrive en tournant
      Sound.sfx.drumroll(1.3);
      intro.classList.add('is-shaking', 'is-wordart');
      await sleep(250);
      flash();
      await sleep(500);
      flash();
      await sleep(550);
      intro.classList.remove('is-shaking');
    }

    // 2. Le cœur se fissure
    Sound.sfx.glass();
    intro.classList.add('is-crack');
    await sleep(reduceMotion ? 120 : 380);

    // 3. Les deux moitiés s'ouvrent comme des portes, le damier disparaît
    site.hidden = false;
    intro.classList.add('is-open');
    Sound.sfx.whoosh();
    await sleep(reduceMotion ? 150 : 650);
    intro.classList.add('is-reveal');
    await sleep(reduceMotion ? 100 : 1150);

    finishIntro({ fanfare: true });
  }

  function finishIntro({ fanfare = false, music = true } = {}) {
    entered = true;
    intro?.remove();
    document.documentElement.classList.remove('intro-active');
    site.hidden = false;
    startSite();
    if (fanfare) {
      Sound.sfx.tada();
      setTimeout(() => Sound.sfx.applause(), 350);
    }
    if (music) setTimeout(() => Sound.music.start(), fanfare ? 1600 : 200);
    const target = hashTarget() || $('#accueil');
    target?.focus({ preventScroll: false });
  }

  // Section visée par l'ancre de l'URL (ex. rayro.moe/#livre-dor), sans planter sur une ancre bizarre
  function hashTarget() {
    if (location.hash.length < 2) return null;
    let id = location.hash.slice(1);
    try {
      id = decodeURIComponent(id);
    } catch {
      return null;
    }
    const el = document.getElementById(id);
    return el && site.contains(el) ? el : null;
  }

  function setupIntro() {
    if (!intro) return;
    buildChecker();

    $('#heart-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      playIntro();
    });

    $('#skip-intro').addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      Sound.unlock();
      history.replaceState(null, '', '#accueil');
      finishIntro({ music: true });
    });

    // Clic à côté du cœur : son d'erreur et texte qui tremble
    const hint = $('#intro-hint');
    const hintText = hint.querySelector('.glitter');
    const original = hintText.textContent;
    let wrongTimer = 0;
    intro.addEventListener('click', () => {
      if (entered) return;
      Sound.unlock();
      Sound.sfx.error();
      hintText.textContent = 'NoN !!! Au MiLiEu Du ♥ >_<';
      hint.classList.remove('is-wrong');
      void hint.offsetWidth; // relance l'animation
      hint.classList.add('is-wrong');
      clearTimeout(wrongTimer);
      wrongTimer = setTimeout(() => {
        hintText.textContent = original;
        hint.classList.remove('is-wrong');
      }, 1500);
    });

    // Lien direct vers une section (ex. rayro.moe/#livre-dor) : pas d'intro
    if (hashTarget()) finishIntro({ music: false });
  }

  /* =======================================================
     LE SITE
     ======================================================= */
  function rainbowify(el) {
    const text = el.textContent;
    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = text;
    const deco = document.createElement('span');
    deco.setAttribute('aria-hidden', 'true');
    [...text].forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'rl';
      span.style.setProperty('--i', i);
      span.textContent = ch;
      deco.appendChild(span);
    });
    el.replaceChildren(sr, deco);
  }

  function setupCounter() {
    let visits = 1;
    try {
      visits = Number(localStorage.getItem('rayro-visites') || 0) + 1;
      localStorage.setItem('rayro-visites', String(visits));
    } catch {
      /* stockage indisponible : tant pis */
    }
    const value = 13370 + visits;
    const counter = $('#counter');
    counter.setAttribute('aria-label', `Visiteur numéro ${value}`);
    counter.dataset.value = String(value);
    counter.replaceChildren(...[...String(value).padStart(6, '0')].map((digit) => {
      const span = document.createElement('span');
      span.setAttribute('aria-hidden', 'true');
      span.textContent = digit;
      return span;
    }));
  }

  /* ---- Livre d'or (enregistré dans le navigateur du visiteur) ---- */
  const GB_KEY = 'rayro-livredor';
  const GB_SEED = [
    { name: 'xX_SaKuRa_Xx', msg: 'trOp bi1 tOn site !!! passe sur le mien stp ^^', date: '14/02/2004' },
    { name: 'neko_lover_93', msg: "j'adore les catgirls !!! nya nya nya", date: '03/01/2004' },
    { name: 'kikoo_du_59', msg: '1er !!! lol', date: '25/12/2003' },
    { name: 'Webmaster_Kevin', msg: "Joli design, tu as utilisé FrontPage ? Moi j'ai Dreamweaver 4", date: '22/10/2003' },
  ];

  function loadGuestbook() {
    try {
      const data = JSON.parse(localStorage.getItem(GB_KEY) || '[]');
      return Array.isArray(data)
        ? data.filter((e) => e && typeof e.name === 'string' && typeof e.msg === 'string' && typeof e.date === 'string')
        : [];
    } catch {
      return [];
    }
  }

  function renderGuestbook() {
    const list = $('#guestbook');
    list.replaceChildren();
    [...loadGuestbook(), ...GB_SEED].forEach((entry) => {
      const li = document.createElement('li');
      const head = document.createElement('p');
      head.className = 'gb-head';
      const name = document.createElement('b');
      name.textContent = entry.name.slice(0, 30);
      const date = document.createElement('span');
      date.className = 'gb-date';
      date.textContent = ` le ${entry.date.slice(0, 20)}`;
      head.append('✉ ', name, date);
      const msg = document.createElement('p');
      msg.textContent = entry.msg.slice(0, 300);
      li.append(head, msg);
      list.appendChild(li);
    });
  }

  function setupGuestbook() {
    renderGuestbook();
    $('#guestbook-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const name = form.elements.name.value.trim().slice(0, 30);
      const msg = form.elements.msg.value.trim().slice(0, 300);
      if (!name || !msg) {
        alert98('Erreur', 'Tu dois mettre un pseudo ET un message !!! >_<', { icon: 'error' });
        return;
      }
      const entries = loadGuestbook();
      entries.unshift({ name, msg, date: new Date().toLocaleDateString('fr-FR') });
      try {
        localStorage.setItem(GB_KEY, JSON.stringify(entries.slice(0, 30)));
      } catch {
        /* stockage plein ou bloqué */
      }
      renderGuestbook();
      form.reset();
      Sound.sfx.tada();
      alert98("Livre d'or", "Message envoyé !!! Merci ♥ (il est enregistré seulement sur ton ordi lol)", { icon: 'info' });
    });
  }

  function setupMusicPlayer() {
    const btn = $('#music-toggle');
    const sfxBtn = $('#sfx-toggle');
    const player = $('.player');
    const sync = (playing) => {
      btn.textContent = playing ? '■ Stop' : '▶ Play';
      btn.setAttribute('aria-pressed', String(playing));
      player.classList.toggle('is-playing', playing);
    };
    Sound.music.onChange(sync);
    sync(Sound.music.playing);
    btn.addEventListener('click', () => {
      Sound.unlock();
      if (Sound.music.playing) Sound.music.stop();
      else Sound.music.start();
    });
    sfxBtn.addEventListener('click', () => {
      Sound.unlock();
      Sound.sfxEnabled = !Sound.sfxEnabled;
      sfxBtn.textContent = Sound.sfxEnabled ? '🔊 Sons : ON' : '🔇 Sons : OFF';
      sfxBtn.setAttribute('aria-pressed', String(Sound.sfxEnabled));
      Sound.sfx.pop();
    });
  }

  function setupNekos() {
    $$('.neko-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        Sound.unlock();
        Sound.sfx.meow();
        const bubble = document.createElement('span');
        bubble.className = 'nya-bubble';
        bubble.setAttribute('aria-hidden', 'true');
        bubble.textContent = btn.dataset.nya || 'nya~';
        btn.appendChild(bubble);
        setTimeout(() => bubble.remove(), 1600);
      });
    });
  }

  function setupMascot() {
    const mascot = $('#mascot');
    const bubble = $('#mascot-bubble');
    const phrases = [
      'nya~ ♥',
      "Signe mon livre d'or !!!",
      "T'as vu ? Le site est optimisé pour 800x600 lol",
      'Fais pas de clic droit stp >_<',
      'Ce site a été codé dans le Bloc-notes !!!',
      'Ajoute-moi sur MSN ^^',
      '*ronronne*',
      'Monte le son pour la musik MIDI !!!',
      "Clique sur les nekos, elles adorent les câlins",
      "Il paraît qu'il y a plein de secrets cachés ici... nya~",
      'Les vrais fouineurs ouvrent la console (=^･ω･^=)',
    ];
    let i = 0;
    let pausedUntil = 0;
    const show = (text) => {
      bubble.textContent = text;
      bubble.classList.remove('is-new');
      void bubble.offsetWidth;
      bubble.classList.add('is-new');
    };
    const timer = setInterval(() => {
      if (Date.now() < pausedUntil) return;
      i = (i + 1) % phrases.length;
      show(phrases[i]);
    }, 6000);
    // Utilisé par les easter eggs pour faire parler la mascotte
    mascotSay = (text, ms = 5000) => {
      if (!mascot.isConnected) return;
      pausedUntil = Date.now() + ms;
      show(text);
    };
    $('#mascot-close').addEventListener('click', () => {
      clearInterval(timer);
      Sound.sfx.pop();
      mascot.remove();
    });
  }
  let mascotSay = () => {};

  function setupFunnyAlerts() {
    const messages = {
      webring: ['NeKo WeBrInG', "Erreur 404 : ce webring est mort en 2004 :'(", 'error'],
      favoris: ['Favoris', 'Appuie sur Ctrl+D (ou Cmd+D sur Mac) pour ajouter rayro.moe à tes favoris !!! ★', 'info'],
    };
    $$('[data-alert]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const [title, msg, icon] = messages[link.dataset.alert];
        alert98(title, msg, { icon });
      });
    });

    $('#poll').addEventListener('submit', (e) => {
      e.preventDefault();
      alert98('Sondage', "Merci d'avoir voté !!! Résultats : 100% les catgirls (le sondage est truqué lol)", { icon: 'info' });
    });

    // Le grand classique : "le clic droit est désactivé"
    site.addEventListener('contextmenu', (e) => {
      if (e.target.closest('input, textarea')) return;
      e.preventDefault();
      alert98('Erreur', 'Le clic droit est désactivé !!! Ne vole pas mes images >:( © RaYrO 2003', { icon: 'error' });
      window.RayroEggs?.find('clicdroit');
    });

    // Popup "1 000 000ème visiteur", une fois par session
    let seen = false;
    try {
      seen = sessionStorage.getItem('rayro-popup') === '1';
    } catch {
      /* rien */
    }
    if (seen) return;
    const showPopup = () => {
      const typing = document.activeElement && document.activeElement.matches('input, textarea');
      if (typing || dialog.open) {
        setTimeout(showPopup, 5000);
        return;
      }
      try {
        sessionStorage.setItem('rayro-popup', '1');
      } catch {
        /* rien */
      }
      alert98('Félicitations.exe', 'FéLiCiTaTiOnS !!! Tu es le 1 000 000ème visiteur de rayro.moe !!! Clique sur OK pour gagner une catgirl GRATUITE !!!', {
        icon: 'star',
        buttons: [
          {
            label: 'OK !!!',
            onClick: () => setTimeout(() => alert98('Félicitations.exe', "lol c'était une blague nya~ (mais tu peux garder la mascotte)", { icon: 'info' }), 250),
          },
          { label: 'Annuler' },
        ],
      });
    };
    setTimeout(showPopup, 9000);
  }

  function setupHoverSounds() {
    $$('.menu a, .btn98, .cool-links a, .footer a, .webring a').forEach((el) => {
      el.addEventListener('pointerenter', () => Sound.sfx.blip());
    });
    $$('.menu a').forEach((el) => el.addEventListener('click', () => Sound.sfx.pop()));
  }

  // Titre de l'onglet qui défile ; un easter egg peut imposer un autre titre
  let titleOverride = null;
  function setTitle(text) {
    titleOverride = text;
    if (text) document.title = text;
  }
  function startTitleScroller() {
    const text = ' ~*~ BiEnVeNuE sUr RaYrO.MoE ~*~ nYa~ ♥ ';
    if (reduceMotion) return;
    let i = 0;
    setInterval(() => {
      if (titleOverride) return;
      document.title = text.slice(i) + text.slice(0, i);
      i = (i + 1) % text.length;
    }, 250);
  }

  function startSite() {
    if (siteStarted) return;
    siteStarted = true;
    $$('.rainbow-letters').forEach(rainbowify);
    setupCounter();
    setupGuestbook();
    setupMusicPlayer();
    setupNekos();
    setupMascot();
    setupFunnyAlerts();
    setupHoverSounds();
    startTitleScroller();
    if (reduceMotion) $$('marquee').forEach((m) => m.stop && m.stop());
    enterListeners.splice(0).forEach((fn) => fn());
  }
  const enterListeners = [];

  // Petite API utilisée par fun.js (les easter eggs)
  window.Rayro = {
    Sound,
    alert98,
    reduceMotion,
    setTitle,
    say: (text, ms) => mascotSay(text, ms),
    get entered() {
      return siteStarted;
    },
    onEnter(fn) {
      if (siteStarted) fn();
      else enterListeners.push(fn);
    },
  };

  /* ---- Démarrage ---- */
  startCursorTrail();
  // Débloque le son au premier geste (utile si on arrive sans passer par l'intro)
  document.addEventListener('pointerdown', () => Sound.unlock(), { once: true });
  document.addEventListener('keydown', () => Sound.unlock(), { once: true });
  setupIntro();
})();
