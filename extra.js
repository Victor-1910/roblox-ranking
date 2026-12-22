(function () {
  var D = { jogos: [], noticias: [] }, by = {};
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
    var js = D.jogos, n = js.length;
    var sobem = js.filter(function (j) { return j.variacao >= 15; }).length;
    var novos = js.filter(function (j) { return j.novo; }).length;
    var s = mk('div', 'stat');
    [[fmt(n), 'jogos monitorados'], [fmt(sobem), 'em alta agora'], [fmt(novos), 'novos']].forEach(function (p) {
      var d = mk('div'); d.appendChild(mk('b', null, p[0])); d.appendChild(document.createTextNode(p[1])); s.appendChild(d);
    });
    hero.after(s);
  }

  function news() {
    var l = app.querySelector('.lnk');
    if (!l || app.querySelector('.news') || !D.noticias || !D.noticias.length) return;
    var box = mk('div', 'news');
    box.appendChild(mk('h2', null, '📰 Últimos anúncios do Roblox'));
    D.noticias.forEach(function (n) {
      if (String(n.l).indexOf('https://devforum.roblox.com/') !== 0) return;
      var a = mk('a', null, n.t);
      a.href = n.l; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.appendChild(mk('small', null, n.d + ' · Fórum de desenvolvedores (em inglês)'));
      box.appendChild(a);
    });
    app.insertBefore(box, l.previousElementSibling || l);
  }

  function run() { badges(); stats(); news(); }

  fetch('data.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    D = d;
    D.jogos.forEach(function (j) { by[j.slug] = j; });
    new MutationObserver(run).observe(app, { childList: true });
    run();
  }).catch(function () { });
})();
