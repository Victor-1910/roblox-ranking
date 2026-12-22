(function () {
  var X = { jogos: [], noticias: [] }, by = {}, modo = '';
  var app = document.getElementById('app');
  var mk = function (tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; };
  var fmt = function (v) { return Number(v || 0).toLocaleString('pt-BR'); };

  function badges() {
    app.querySelectorAll('.card[data-s]:not([data-b])').forEach(function (c) {
      c.setAttribute('data-b', '1');
      var j = by[c.getAttribute('data-s')], mt = c.querySelector('.mt');
      if (!j || !mt) return;
      var b = null;
      if (j.novo) b = mk('span', 'bd nw', '🆕 Novo');
      else if (j.variacao >= 15) b = mk('span', 'bd up', '📈 +' + j.variacao + '%');
      else if (j.variacao <= -15) b = mk('span', 'bd dn', '📉 ' + j.variacao + '%');
      if (b) mt.appendChild(b);
    });
  }

  function stats() {
    var hero = app.querySelector('.hero');
    if (!hero || app.querySelector('.stat')) return;
    var js = X.jogos;
    var s = mk('div', 'stat');
    [[fmt(js.length), 'jogos monitorados'], [fmt(js.filter(function (j) { return j.variacao >= 15; }).length), 'em alta agora'], [fmt(js.filter(function (j) { return j.novo; }).length), 'novos']].forEach(function (p) {
      var d = mk('div'); d.appendChild(mk('b', null, p[0])); d.appendChild(document.createTextNode(p[1])); s.appendChild(d);
    });
    hero.after(s);
  }

  function news() {
    var l = app.querySelector('.lnk');
    if (!l || app.querySelector('.news') || !X.noticias || !X.noticias.length) return;
    var box = mk('div', 'news');
    box.appendChild(mk('h2', null, '📰 Últimos anúncios do Roblox'));
    X.noticias.forEach(function (n) {
      if (String(n.l).indexOf('https://devforum.roblox.com/') !== 0) return;
      var a = mk('a', null, n.t);
      a.href = n.l; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.appendChild(mk('small', null, n.d + ' · Fórum de desenvolvedores (em inglês)'));
      box.appendChild(a);
    });
    app.insertBefore(box, l.previousElementSibling || l);
  }

  function lista() {
    var q = document.getElementById('q'), r = document.getElementById('r');
    if (!q || !r || !modo) return;
    var l = busca(q.value).slice();
    if (modo === 'apr') l = l.filter(function (j) { return j.aprovacao != null && j.jogadores > 1000; }).sort(function (a, b) { return b.aprovacao - a.aprovacao; });
    if (modo === 'nov') l = l.filter(function (j) { return j.novo; });
    if (modo === 'alta') l = l.filter(function (j) { return j.variacao >= 15; }).sort(function (a, b) { return b.variacao - a.variacao; });
    r.innerHTML = l.length ? l.slice(0, 40).map(function (j) { return card(j); }).join('') : '<p class="sub">Nada nesse filtro agora. Volte depois da próxima atualização.</p>';
  }

  function ordenar() {
    var q = document.getElementById('q');
    if (!q || document.getElementById('ord')) return;
    var bar = mk('div', 'chips'); bar.id = 'ord';
    [['🔥 Mais jogados', ''], ['👍 Melhor avaliados', 'apr'], ['🆕 Novos', 'nov'], ['📈 Em alta', 'alta']].forEach(function (p) {
      var b = mk('button', 'chip', p[0]); b.setAttribute('data-o', p[1]); bar.appendChild(b);
    });
    q.after(bar);
    bar.addEventListener('click', function (ev) {
      var o = ev.target.getAttribute('data-o');
      if (o === null) return;
      modo = o;
      if (!o) q.dispatchEvent(new Event('input')); else lista();
    });
    q.addEventListener('input', lista);
  }

  function run() { badges(); stats(); news(); ordenar(); }

  fetch('data.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    X = d;
    X.jogos.forEach(function (j) { by[j.slug] = j; });
    new MutationObserver(run).observe(app, { childList: true, subtree: true });
    run();
  }).catch(function () { });
})();
