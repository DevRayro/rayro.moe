/* =========================================================
   RaYrO.MoE ~ le registre des easter eggs
   Partagé par toutes les pages (accueil, zone secrète, 404).
   Les œufs trouvés sont gardés dans le localStorage du visiteur.

      /\_/\      t'es en train de lire eggs.js ?
     ( o.o )     respect le fouineur...
      > ^ <      mais les indices sont dans la zone secrète nya~
   ========================================================= */
(() => {
  'use strict';

  const KEY = 'rayro-eggs';
  const EGGS = [
    ['konami', 'Le Konami code', 'un vieux code de jeu vidéo : ↑ ↑ ↓ ↓ ...'],
    ['console', 'Fouiner dans la console', 'F12, onglet Console'],
    ['hack', 'Pirater la NASA', 'une commande de h4x0r dans la console'],
    ['nya', 'Taper « nya »', 'le cri des catgirls, au clavier'],
    ['baka', 'Taper « baka »', 'une insulte de tsundere'],
    ['kawaii', 'Taper « kawaii »', '« mignon » en japonais'],
    ['senpai', 'Se faire remarquer par senpai', 'notice me...'],
    ['uwu', 'Le mode uwu', "owo what's this ?"],
    ['source', 'Lire le code source', 'Ctrl+U (ou Cmd+Option+U sur Mac)'],
    ['css', 'Lire la feuille de style', 'il y a des commentaires dans le CSS'],
    ['inspect', "Fouiller l'inspecteur", 'un élément caché dans la page'],
    ['storage', 'Fouiller le localStorage', 'outils de dev, onglet Application'],
    ['compteur', 'Casser le compteur', 'clique clique clique clique'],
    ['mascotte', 'Énerver la mascotte', "elle n'aime pas qu'on la touche"],
    ['new', 'Faire tomber le NEW !!!', 'il est mal accroché'],
    ['selection', 'Trouver le texte invisible', 'Ctrl+A'],
    ['clicdroit', 'Essayer de voler une image', 'le clic interdit'],
    ['onglet', 'Abandonner la mascotte', "change d'onglet puis reviens"],
    ['nightcore', 'Le mode nightcore', 'le titre du site adore les triples clics'],
    ['print', 'Imprimer un site web (pourquoi ???)', 'Ctrl+P'],
    ['zone', 'La zone secrète', 'les robots savent des choses'],
    ['404', 'Se perdre', "une page qui n'existe pas"],
  ];

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || '[]');
      return new Set(Array.isArray(data) ? data.filter((id) => EGGS.some((e) => e[0] === id)) : []);
    } catch {
      return new Set();
    }
  }
  let found = load();
  const listeners = [];

  /* ---- Notification façon MSN Messenger (en bas à gauche) ---- */
  let toastBox = null;
  const queue = [];
  let showing = false;

  function ensureBox() {
    if (toastBox) return toastBox;
    toastBox = document.createElement('div');
    toastBox.className = 'msn-toasts';
    toastBox.setAttribute('role', 'status');
    toastBox.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastBox);
    return toastBox;
  }

  function nextToast() {
    if (showing || !queue.length) return;
    showing = true;
    const { title, text } = queue.shift();
    const box = ensureBox();
    const toast = document.createElement('div');
    toast.className = 'msn-toast';
    const head = document.createElement('p');
    head.className = 'msn-toast-head';
    head.textContent = 'RaYrO Messenger';
    const body = document.createElement('p');
    body.className = 'msn-toast-body';
    const strong = document.createElement('b');
    strong.textContent = title;
    body.append(strong, document.createElement('br'), text);
    toast.append(head, body);
    box.appendChild(toast);
    setTimeout(() => {
      toast.remove();
      showing = false;
      nextToast();
    }, 4200);
  }

  function toast(title, text) {
    queue.push({ title, text });
    nextToast();
  }

  function find(id) {
    const egg = EGGS.find((e) => e[0] === id);
    if (!egg || found.has(id)) return false;
    found = load(); // un autre onglet a peut-être trouvé des œufs entre-temps
    if (found.has(id)) return false;
    found.add(id);
    try {
      localStorage.setItem(KEY, JSON.stringify([...found]));
    } catch {
      /* stockage bloqué : l'œuf compte quand même pour cette visite */
    }
    const n = found.size;
    toast('★ EaStEr EgG tRoUvÉ !!! ★', `« ${egg[1]} » (${n}/${EGGS.length})`);
    listeners.forEach((fn) => fn(id, n, EGGS.length));
    if (n === EGGS.length) {
      toast('♛ OtAkU cErTiFiÉ(e) ♛', 'Tu as TOUT trouvé !!! Respect total nya~ (=^･ω･^=)');
    }
    return true;
  }

  window.RayroEggs = {
    list: EGGS.map(([id, label, hint]) => ({ id, label, hint })),
    total: EGGS.length,
    find,
    has: (id) => load().has(id),
    count: () => load().size,
    onFound: (fn) => listeners.push(fn),
    toast,
  };
})();
