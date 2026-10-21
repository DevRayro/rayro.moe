// Zone secrète : affiche la progression de la chasse aux œufs
(() => {
  'use strict';
  const E = window.RayroEggs;
  if (!E) return;

  function render() {
    const list = document.getElementById('egg-list');
    list.replaceChildren();
    E.list.forEach((egg) => {
      const li = document.createElement('li');
      if (E.has(egg.id)) {
        li.className = 'ok';
        li.textContent = `✓ ${egg.label}`;
      } else {
        li.className = 'ko';
        li.textContent = `??? (indice : ${egg.hint})`;
      }
      list.appendChild(li);
    });
    const n = E.count();
    document.getElementById('egg-count').textContent = `Tu as trouvé ${n} œuf${n > 1 ? 's' : ''} sur ${E.total}${n === E.total ? ' !!! OtAkU cErTiFiÉ(e) ♛' : '.'}`;
    document.getElementById('egg-bar').style.width = `${Math.round((n / E.total) * 100)}%`;
  }

  E.onFound(render);
  E.find('zone');
  render();
})();
