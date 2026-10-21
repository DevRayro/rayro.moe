/* =========================================================
   RaYrO.MoE ~ fun.js : les easter eggs (chuuut)

        /\_/\
       ( ^.^ )   si tu lis ce fichier, tu triches un peu...
        > ♥ <    mais bon, un vrai otaku lit toujours le code source
                 → tape  oeufs()  dans la console pour voir ta progression
   ========================================================= */
(() => {
  'use strict';

  const R = window.Rayro;
  const E = window.RayroEggs;
  if (!R || !E) return;
  const { Sound, alert98 } = R;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const rm = R.reduceMotion;
  const img = (name) => new URL(`assets/catgirls/${name}`, document.baseURI).href;
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const inField = (el) => Boolean(el && el.closest && el.closest('input, textarea, select, [contenteditable="true"]'));

  /* =======================================================
     ASCII ART (fait main nya~)
     ======================================================= */
  const ART = {
    face: String.raw`
          /\                /\
         /  \   ________   /  \
        / /\ \.'        './ /\ \
       / /  \/            \/  \ \
      | |   /  .~~.  .~~.  \   | |
      | |  |  /    \/    \  |  | |
       \ \ | |  __      __  | | / /
        \ \| | /  \    /  \ | |/ /
         \ | || () |  | () || | /
          \|  \ \__/  \__/ /  |/
           |    ~~   w   ~~   |
           |  ///        ///  |
            \     \_/\_/     /
             '.            .'
               '~.______.~'
                 ~ nya ~`,
    chibi: String.raw`
           /\      /\
          /  \____/  \
         |  ~~    ~~  |
         | (o)    (o) |     nya~ ?
          \    w     /
       ____'.______.'____
      /  ^   |    |   ^  \
     (  ( )  | <3 |  ( )  )
      \_/    |____|    \_/
            /  /\  \     ~~,
           /__/  \__\       )
           (__)  (__)    __/`,
    msn: String.raw`
   ________________________________
  |  RaYrO Messenger           _ x |
  |________________________________|
  |                                |
  |  xX-RaYrO-Xx dit :             |
  |  WIZZ !!! (=^･ω･^=)            |
  |________________________________|`,
    kaomoji: '(=^･ω･^=)  ヽ(・∀・)ﾉ  (✿◠‿◠)  (≧◡≦) ♥  ฅ^•ﻌ•^ฅ  (｡◕‿◕｡)  (╯°□°)╯︵ ┻━┻  ┬─┬ノ( º _ ºノ)',
  };

  /* =======================================================
     PETITS EFFETS RÉUTILISABLES
     ======================================================= */
  let alive = 0;
  const MAX_ALIVE = 90;

  function spawn(el, ms) {
    if (alive >= MAX_ALIVE) return;
    alive++;
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
    setTimeout(() => {
      el.remove();
      alive--;
    }, ms);
  }

  // Gros texte WordArt au milieu de l'écran
  function banner(text) {
    const box = document.createElement('div');
    box.className = 'egg-banner';
    const span = document.createElement('span');
    span.className = 'wordart';
    span.dataset.text = text;
    span.textContent = text;
    box.appendChild(span);
    spawn(box, 2400);
  }

  // Pluie d'images ou de caractères
  function rain(items, count = 20, { duration = 6000, size = [60, 140] } = {}) {
    if (rm) count = Math.min(count, 4);
    for (let i = 0; i < count; i++) {
      const item = pick(items);
      let el;
      if (item.endsWith('.png') || item.endsWith('.jpg') || item.endsWith('.gif')) {
        el = document.createElement('img');
        el.src = img(item);
        el.alt = '';
        el.className = 'egg-fall';
        el.style.width = `${size[0] + Math.random() * (size[1] - size[0])}px`;
      } else {
        el = document.createElement('span');
        el.className = 'egg-fall egg-fall-char';
        el.textContent = item;
        el.style.color = `hsl(${Math.floor(Math.random() * 360)} 100% 65%)`;
        el.style.fontSize = `${16 + Math.random() * 22}px`;
      }
      const dur = 2200 + Math.random() * 2600;
      const delay = Math.random() * Math.max(0, duration - dur);
      el.style.setProperty('--x', `${Math.random() * 96}vw`);
      el.style.setProperty('--rot', `${(Math.random() - 0.5) * 900}deg`);
      el.style.setProperty('--dur', `${dur}ms`);
      el.style.setProperty('--delay', `${delay}ms`);
      spawn(el, dur + delay + 100);
    }
  }

  // Cœurs qui montent depuis le bas
  function hearts(count = 26) {
    if (rm) count = 5;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'egg-rise';
      el.textContent = pick(['♥', '♥', '❤', '♡']);
      el.style.color = pick(['#ff2e93', '#ff5cb8', '#e8003d', '#ff99cc']);
      el.style.fontSize = `${18 + Math.random() * 30}px`;
      el.style.setProperty('--x', `${Math.random() * 96}vw`);
      el.style.setProperty('--delay', `${Math.random() * 1500}ms`);
      el.style.setProperty('--sway', `${(Math.random() - 0.5) * 120}px`);
      spawn(el, 4200);
    }
  }

  // Explosion d'étoiles à un point donné
  function burst(x, y, count = 28) {
    if (rm) count = 6;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'egg-spark';
      el.textContent = pick(['✦', '★', '✧', '✩', '♥']);
      el.style.color = `hsl(${Math.floor(Math.random() * 360)} 100% 65%)`;
      const angle = Math.random() * Math.PI * 2;
      const dist = 80 + Math.random() * 220;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      el.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      spawn(el, 1100);
    }
  }

  // Une catgirl passe la tête par le bas de l'écran
  function peek(text = 'nya ?') {
    const box = document.createElement('div');
    box.className = 'egg-peek';
    box.style.left = `${5 + Math.random() * 70}vw`;
    const face = document.createElement('img');
    face.src = img('neko-wikipe-tan-face.png');
    face.alt = '';
    const bubble = document.createElement('span');
    bubble.className = 'egg-peek-bubble';
    bubble.textContent = text;
    box.append(bubble, face);
    spawn(box, 2900);
  }

  function pulseClass(el, cls, ms) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
  }

  /* =======================================================
     LES EASTER EGGS
     ======================================================= */
  const page = () => $('.page');
  let nightcoreOn = false;
  let otaku = false;

  // ↑ ↑ ↓ ↓ ← → ← → B A
  function otakuMode() {
    if (otaku) return;
    otaku = true;
    E.find('konami');
    Sound.unlock();
    const wasPlaying = Sound.music.playing;
    Sound.music.setNightcore(true);
    if (!wasPlaying) Sound.music.start();
    Sound.sfx.tada();
    document.documentElement.classList.add('otaku-mode');
    banner('MoDe OtAkU aCtIvÉ !!!');
    rain(['neko-wikipe-tan.png', 'black-cat.png', 'white-bunny.png', 'wikitsune.png', 'neko-wikipe-tan-face.png', 'osx-tan.gif', 'os-tan-95.png'], 26, { duration: 8000, size: [70, 150] });
    rain(['✿', '❀', '♥', '★', 'nya', 'kawaii', 'desu'], 40, { duration: 8000 });
    R.setTitle('(◕‿◕✿) OTAKU MODE (◕‿◕✿)');
    R.say('KYAAA~ MODE OTAKU !!! (≧◡≦)', 9000);
    setTimeout(() => {
      document.documentElement.classList.remove('otaku-mode');
      Sound.music.setNightcore(nightcoreOn);
      if (!wasPlaying) Sound.music.stop();
      R.setTitle(null);
      otaku = false;
    }, 10000);
  }

  // La reine des tsundere : Tohsaka Rin (fan art maison, voir _tools/generate-tohsaka.mjs)
  function tsundere() {
    E.find('baka');
    Sound.sfx.boing();
    const hmph = {
      src: new URL('assets/tohsaka-hmph.svg', document.baseURI).href,
      alt: 'Tohsaka Rin, les bras croisés, qui boude en regardant ailleurs',
    };
    const panic = {
      src: new URL('assets/tohsaka-panic.svg', document.baseURI).href,
      alt: 'Tohsaka Rin, toute rouge de gêne',
    };
    alert98('Tohsaka.exe', "B-b-baka !!! C'est pas comme si j'étais contente que tu sois sur mon site hein !!! Hmph. >///<", {
      image: hmph,
      sound: false,
      buttons: [
        { label: 'Gomen ne...' },
        {
          label: "T'es mignonne quand tu boudes",
          onClick: () => setTimeout(() => {
            Sound.sfx.boing();
            alert98('Tohsaka.exe', 'N-N-NANI ?!? ... ... ... urusai urusai urusai !!! BAKA. >//////<', { image: panic, sound: false });
          }, 200),
        },
      ],
    });
  }

  function kawaii() {
    E.find('kawaii');
    Sound.sfx.sparkle();
    banner('KaWaIi DeSu NeE !!!');
    const w = window.innerWidth;
    const h = window.innerHeight;
    burst(w / 2, h / 2, 34);
    setTimeout(() => burst(w * 0.25, h * 0.35), 250);
    setTimeout(() => burst(w * 0.75, h * 0.6), 450);
  }

  function senpai() {
    E.find('senpai');
    Sound.sfx.sparkle();
    setTimeout(() => Sound.sfx.meow(), 300);
    banner("SeNpAi T'a ReMaRqUé(e) !!! ♥");
    hearts(30);
    R.say('kyaaa~ senpai nous a remarqué(e)s >///<', 6000);
  }

  // owo what's this ? (r/l -> w, "na" -> "nya", et des uwu partout)
  const uwuOriginals = new Map();
  function uwuify(text) {
    return text
      .replace(/[rl]/g, 'w')
      .replace(/[RL]/g, 'W')
      .replace(/n([aeiouéè])/g, 'ny$1')
      .replace(/N([aeiouAEIOU])/g, 'Ny$1')
      .replace(/!+/g, (m) => `${m} uwu`);
  }
  function toggleUwu() {
    const root = $('#site');
    if (!root) return false;
    if (uwuOriginals.size) {
      uwuOriginals.forEach((original, node) => {
        if (node.isConnected) node.nodeValue = original;
      });
      uwuOriginals.clear();
      R.say('ok ok, fini le uwu...', 4000);
      return false;
    }
    E.find('uwu');
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => (node.nodeValue.trim() && !node.parentElement.closest('script, style, textarea, input, pre')
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT),
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      uwuOriginals.set(node, node.nodeValue);
      node.nodeValue = uwuify(node.nodeValue);
    });
    Sound.sfx.meow();
    R.say("owo what's this ?? (tape uwu encore pour arrêter)", 6000);
    return true;
  }

  function sourceReward() {
    E.find('source');
    Sound.sfx.tada();
    alert98('source.txt - Bloc-notes', 'Tu as lu le code source !!! Un vrai fouineur. Voici ta récompense :', {
      icon: 'info',
      pre: ART.face.replace(/^\n/, ''),
      sound: false,
    });
  }

  function barrelRoll() {
    E.find('css');
    Sound.sfx.whoosh();
    pulseClass(page(), 'egg-roll', 1400);
    R.say('do a barrel roll !!! (tu as lu le CSS toi hein)', 5000);
  }

  function pocky() {
    E.find('storage');
    Sound.sfx.sparkle();
    hearts(14);
    alert98('Pocky.exe', 'Un pocky ?? Pour moi ??? Arigatou !!! ♥ (toi tu as fouillé le localStorage, hein)', {
      image: { src: img('hatena-tan.png'), alt: 'Hatena-tan, une anime girl surprise' },
      sound: false,
    });
  }

  function wizz() {
    Sound.unlock();
    Sound.sfx.wizz();
    pulseClass(page() || document.body, 'egg-wizz', 700);
    R.say('WIZZ !!!', 3000);
  }

  function nyaPeek() {
    E.find('nya');
    Sound.sfx.meow();
    peek(pick(['nya ?', 'nya~ ♥', 'nyaaa', 'tu m\'as appelée ?']));
  }

  /* ---- Clavier : Konami code + mots secrets ---- */
  const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
  const WORDS = {
    nya: nyaPeek,
    baka: tsundere,
    kawaii,
    senpai,
    uwu: toggleUwu,
    onigiri: sourceReward,
    mochi: barrelRoll,
    pocky,
    wizz,
  };
  let konamiPos = 0;
  let typed = '';

  document.addEventListener('keydown', (e) => {
    if (!R.entered || e.ctrlKey || e.metaKey || e.altKey || inField(e.target)) return;
    const key = e.key.toLowerCase();

    if (key === KONAMI[konamiPos]) {
      konamiPos++;
      if (konamiPos === KONAMI.length) {
        konamiPos = 0;
        otakuMode();
        return;
      }
    } else {
      konamiPos = key === KONAMI[0] ? 1 : 0;
    }

    if (key.length !== 1 || !/[a-z]/.test(key)) return;
    typed = (typed + key).slice(-12);
    const word = Object.keys(WORDS).find((w) => typed.endsWith(w));
    if (word) {
      typed = '';
      Sound.unlock();
      WORDS[word]();
    }
  });

  /* ---- Le compteur fragile ---- */
  function setupCounter() {
    const counter = $('#counter');
    if (!counter) return;
    let clicks = 0;
    let resetTimer = 0;
    let busy = false;
    const setDigits = (str) => {
      [...counter.children].forEach((span, i) => {
        span.textContent = str[i] || '0';
      });
    };
    counter.addEventListener('click', () => {
      if (busy) return;
      clicks++;
      Sound.sfx.blip();
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => { clicks = 0; }, 3000);
      if (clicks === 5) R.say('arrête de cliquer sur le compteur, il est fragile !!!', 4000);
      if (clicks < 10) return;
      clicks = 0;
      busy = true;
      const original = String(counter.dataset.value || '13371').padStart(6, '0');
      const spin = setInterval(() => setDigits(String(Math.floor(Math.random() * 1e6)).padStart(6, '0')), 60);
      Sound.sfx.drumroll(1.2);
      setTimeout(() => {
        clearInterval(spin);
        setDigits('999999');
        E.find('compteur');
        alert98('Compteur.exe', 'ERREUR FATALE 0x000CAT : trop de visiteurs !!! Le compteur a explosé >_< (merci de ne plus cliquer dessus)', {
          icon: 'error',
          buttons: [{ label: 'Pardon...', onClick: () => setDigits(original) }],
        });
        setTimeout(() => {
          setDigits(original);
          busy = false;
        }, 4000);
      }, 1300);
    });
  }

  /* ---- La mascotte n'aime pas qu'on la tripote ---- */
  function setupMascot() {
    const mascot = $('#mascot');
    const btn = $('#mascot-btn');
    if (!mascot || !btn) return;
    const reactions = ['nya ?', 'hé !!!', 'arrête...', 'je vais me fâcher !!!', 'ARRÊTE DE ME TOUCHER >:('];
    let count = 0;
    let idle = 0;
    let away = false;
    btn.addEventListener('click', () => {
      if (away) return;
      Sound.unlock();
      Sound.sfx.meow();
      R.say(reactions[Math.min(count, reactions.length - 1)], 3000);
      count++;
      clearTimeout(idle);
      idle = setTimeout(() => { count = 0; }, 4000);
      if (count < reactions.length) return;
      count = 0;
      away = true;
      E.find('mascotte');
      setTimeout(() => {
        Sound.sfx.whoosh();
        mascot.classList.add('egg-runaway');
      }, 600);
      setTimeout(() => {
        mascot.classList.remove('egg-runaway');
        R.say('...bon ok je reviens. Mais touche plus !!! >_<', 5000);
        away = false;
      }, 8000);
    });
  }

  /* ---- Le NEW !!! mal accroché ---- */
  function setupNewBadge() {
    const badge = $('#new-badge');
    if (!badge) return;
    badge.addEventListener('click', () => {
      if (badge.classList.contains('egg-fallen')) {
        R.say('il est tombé, laisse-le tranquille lol', 3000);
        return;
      }
      Sound.sfx.boing();
      badge.classList.add('egg-fallen');
      E.find('new');
      R.say('oups, le NEW est tombé lol', 4000);
    });
  }

  /* ---- Nightcore : triple-clic sur le titre ---- */
  function setupNightcore() {
    const title = $('.site-title');
    if (!title) return;
    title.addEventListener('click', (e) => {
      if (e.detail !== 3) return;
      Sound.unlock();
      nightcoreOn = !nightcoreOn;
      Sound.music.setNightcore(nightcoreOn);
      if (nightcoreOn && !Sound.music.playing) Sound.music.start();
      pulseClass(title, 'egg-spin', 1200);
      Sound.sfx.sparkle();
      banner(nightcoreOn ? 'NiGhTcOrE MoDe !!!' : '...mode normal');
      E.find('nightcore');
    });
  }

  /* ---- Texte invisible (Ctrl+A) ---- */
  function setupSelection() {
    const hidden = $('#texte-invisible');
    if (!hidden) return;
    let timer = 0;
    document.addEventListener('selectionchange', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed && sel.containsNode(hidden, true)) E.find('selection');
      }, 300);
    });
  }

  /* ---- La cachette (inspecteur d'éléments) ---- */
  function setupCachette() {
    const cachette = $('#cachette');
    if (!cachette) return;
    const observer = new MutationObserver(() => {
      if (cachette.hidden) return;
      E.find('inspect');
      Sound.sfx.tada();
      if (!cachette.querySelector('.cachette-close')) {
        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'cachette-close';
        close.setAttribute('aria-label', 'Refermer la cachette');
        close.textContent = '×';
        close.addEventListener('click', () => { cachette.hidden = true; });
        cachette.appendChild(close);
      }
    });
    observer.observe(cachette, { attributes: true, attributeFilter: ['hidden'] });
  }

  /* ---- Changer d'onglet ---- */
  function setupTabs() {
    let leftAt = 0;
    document.addEventListener('visibilitychange', () => {
      if (!R.entered) return;
      if (document.hidden) {
        leftAt = Date.now();
        R.setTitle('(╥﹏╥) reviens stp...');
        return;
      }
      if (!leftAt) return;
      const long = Date.now() - leftAt > 1000;
      leftAt = 0;
      if (!long) {
        R.setTitle(null);
        return;
      }
      R.setTitle("(=^･ω･^=) t'es revenu(e) !!!");
      setTimeout(() => R.setTitle(null), 3000);
      R.say("t'es revenu(e) !!! je croyais que tu m'avais abandonnée ;_;", 5000);
      E.find('onglet');
    });
  }

  /* ---- Impression ---- */
  window.addEventListener('beforeprint', () => E.find('print'));

  /* ---- Un petit mot dans le localStorage ---- */
  try {
    localStorage.setItem('rayro-psst', "Bien vu le fouineur du localStorage !!! Tape le mot « pocky » sur le site (pas dans un champ texte) nya~");
  } catch {
    /* stockage bloqué */
  }

  /* =======================================================
     LA CONSOLE (F12)
     ======================================================= */
  const CSS = {
    title: 'font: 900 30px Impact, "Arial Black", sans-serif; color: #ff5cb8; text-shadow: 2px 2px 0 #3d0030, 4px 4px 0 #00e5ff; padding: 4px 0;',
    art: 'font: 12px/1.15 Menlo, Consolas, monospace; color: #ff7ac6;',
    text: 'font: 14px "Comic Sans MS", "Comic Sans", cursive; color: #ffe14d; background: #2b0057; padding: 3px 8px; border-radius: 4px;',
    cmd: 'font: bold 13px Menlo, Consolas, monospace; color: #00c27a;',
    hack: 'font: bold 13px Menlo, Consolas, monospace; color: #00ff66; background: #000; padding: 1px 6px;',
    dim: 'font: 12px Menlo, Consolas, monospace; color: #999;',
  };
  const log = (...args) => console.log(...args);
  const consoleUsed = () => E.find('console');

  const COMMANDS = {
    aide: 'cette liste',
    nya: 'une catgirl en ASCII (et en vrai)',
    uwu: 'active/désactive le mode uwu',
    wizz: 'le wizz de MSN',
    hack: 'pirater la NASA (lol)',
    oeufs: 'ta progression dans la chasse aux easter eggs',
  };

  const api = {
    aide() {
      consoleUsed();
      log('%c~ CoMmAnDeS sEcRèTeS ~', CSS.text);
      Object.entries(COMMANDS).forEach(([name, desc]) => log(`%c  ${name}()%c  ${desc}`, CSS.cmd, CSS.dim));
      log('%c(et il y a d\'autres secrets ailleurs que dans la console... nya~)', CSS.dim);
      return '(=^･ω･^=)';
    },
    nya() {
      consoleUsed();
      log(`%c${pick([ART.face, ART.chibi])}`, CSS.art);
      if (R.entered) {
        Sound.sfx.meow();
        peek('nya~ (depuis la console !)');
      }
      return 'nya~ ♥';
    },
    uwu() {
      consoleUsed();
      if (!R.entered) return 'entre sur le site d\'abord (clique au milieu du cœur) uwu';
      return toggleUwu() ? 'mode uwu activé owo' : 'mode uwu désactivé';
    },
    wizz() {
      consoleUsed();
      log(`%c${ART.msn}`, CSS.art);
      wizz();
      return 'BZZZZ';
    },
    hack() {
      consoleUsed();
      const steps = [
        '[*] Connexion à nasa.gov via MSN Messenger...',
        '[*] Contournement du pare-feu avec Nero Burning ROM...',
        '[*] Téléchargement de la RAM... ████████░░ 80%',
        '[*] Téléchargement de la RAM... ██████████ 100%',
        '[*] Injection de catgirls dans le mainframe...',
        '[✓] ACCÈS AUTORISÉ. Tu es maintenant le président de la NASA.',
      ];
      steps.forEach((s, i) => setTimeout(() => log(`%c${s}`, CSS.hack), 450 * (i + 1)));
      setTimeout(() => {
        log("%c(lol non, c'est juste un site de catgirls)", CSS.dim);
        E.find('hack');
        pulseClass(document.documentElement, 'egg-hacked', 2500);
        alert98('NASA.exe', 'H4CK3D BY RAYRO !!! Tu as piraté la NASA (non). La police du web arrive (non plus) nya~', { icon: 'warn' });
      }, 450 * (steps.length + 1));
      return 'piratage en cours...';
    },
    oeufs() {
      consoleUsed();
      const rows = {};
      E.list.forEach((egg, i) => {
        const ok = E.has(egg.id);
        rows[i + 1] = { 'œuf': ok ? egg.label : '???', 'trouvé': ok ? '✓' : '✗', 'indice': ok ? '' : egg.hint };
      });
      console.table(rows);
      return `${E.count()}/${E.total} œufs trouvés`;
    },
  };
  Object.entries(api).forEach(([name, fn]) => {
    Object.defineProperty(window, name, { value: fn, configurable: true, writable: true });
  });

  // Le message d'accueil de la console
  log('%c~*~ RaYrO.MoE ~*~', CSS.title);
  log(`%c${ART.face}`, CSS.art);
  log("%cKiKoO lE fOuInEuR !!! Tu fouilles dans la console ??? (=^･ω･^=)", CSS.text);
  log('%cTape %caide()%c pour voir les commandes secrètes nya~', CSS.dim, CSS.cmd, CSS.dim);
  log(`%c${ART.kaomoji}`, CSS.dim);

  /* ---- Branchement des œufs qui ont besoin du site ---- */
  R.onEnter(() => {
    setupCounter();
    setupMascot();
    setupNewBadge();
    setupNightcore();
    setupSelection();
    setupCachette();
    setupTabs();
  });
})();
