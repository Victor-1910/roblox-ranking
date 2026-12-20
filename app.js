const $ = s => document.querySelector(s);
const app = $('#app'), modal = $('#modal');
const e = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const img = u => /^https:\/\/[a-z0-9.-]+\.rbxcdn\.com\//.test(u || '') ? u : '';
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const n = x => Number(x || 0).toLocaleString('pt-BR');
let D = { jogos: [], atualizado: '' }, T = {}, C = {}, tab = 'top';

const SIN = {
  zombie: 'zumbi zumbis zombi zombis zombie zombies',
  horror: 'terror horror medo miedo susto assustador',
  anime: 'anime naruto manga',
  obby: 'obby parkour',
  tycoon: 'tycoon negocio fabrica',
  simulator: 'simulador simulator simulation simulacion',
  racing: 'corrida carro carros racing carrera coche course',
  fighting: 'luta briga pelea lucha fight fighting combat combate',
  rpg: 'rpg aventura aventure adventure',
  survival: 'sobrevivencia survival supervivencia',
  shooter: 'tiro shooter fps guerra',
  roleplay: 'roleplay rp vida casa',
  fishing: 'pesca pescar fish fishing peixe',
  pet: 'pet pets mascote mascota',
  'tower defense': 'defesa torre td'
};
const CH = [['🧟 Zumbi', 'zombie'], ['👻 Terror', 'horror'], ['🎌 Anime', 'anime'], ['🏃 Obby', 'obby'], ['🏭 Tycoon', 'tycoon'], ['🧪 Simulador', 'simulator'], ['🏎️ Corrida', 'racing'], ['🥊 Luta', 'fighting'], ['⚔️ RPG', 'rpg'], ['🔫 Tiro', 'shooter'], ['🎣 Pesca', 'fishing'], ['🐾 Pets', 'pet']];

const card = (j, i) => '<button class="card" data-s="' + e(j.slug) + '">'
  + (i != null ? '<div class="rk">' + (i + 1) + '</div>' : '')
  + (img(j.icone) ? '<img src="' + e(img(j.icone)) + '" alt="" loading="lazy">' : '<div class="rk">🎮</div>')
  + '<div class="info"><div class="nm">' + e(j.nome) + '</div>'
  + '<div class="mt"><span class="dot">●</span> ' + n(j.jogadores) + ' jogando · 👍 ' + (j.aprovacao == null ? '-' : j.aprovacao + '%') + '</div></div></button>';

const busca = q => {
  q = norm(q);
  if (!q) return D.jogos.slice(0, 40);
  const tk = [q];
  for (const k in SIN) if (k === q || SIN[k].split(' ').includes(q)) tk.push(k);
  return D.jogos.filter(j => {
    const t = norm(j.nome + ' ' + (j.descricao || '') + ' ' + (j.genero || '') + ' ' + (j.tags || []).join(' '));
    return tk.some(x => t.includes(x));
  });
};

const V = {
  top() {
    app.innerHTML = '<h1>🔥 Top 10 do Roblox</h1><p class="sub">Atualizado: ' + e(D.atualizado) + '. Toque num jogo pra ver dicas, truques e códigos.</p>'
      + D.jogos.slice(0, 10).map((j, i) => card(j, i)).join('');
  },
  jogos() {
    app.innerHTML = '<h1>🔎 Buscar jogos</h1><p class="sub">' + n(D.jogos.length) + ' jogos no catálogo. Digite em português, inglês ou espanhol: zumbi, terror, anime...</p>'
      + '<input id="q" placeholder="Ex.: zumbi, horror, carrera" autocomplete="off">'
      + '<div class="chips">' + CH.map(c => '<button class="chip" data-k="' + c[1] + '">' + c[0] + '</button>').join('') + '</div><div id="r"></div>';
    const q = $('#q'), go = () => {
      const r = busca(q.value).slice(0, 40);
      $('#r').innerHTML = r.length ? r.map(j => card(j)).join('') : '<p class="sub">Nenhum jogo achado. Tente outra palavra.</p>';
    };
    q.addEventListener('input', go);
    go();
  },
  roblox() {
    app.innerHTML = '<h1>🧱 Tudo sobre o Roblox</h1>'
      + '<p class="sub">O Roblox é uma plataforma gratuita onde milhões de pessoas criam e jogam jogos feitos por outros jogadores.</p>'
      + '<h2>💻 Como criar um jogo no PC</h2><ol>'
      + '<li>Baixe o Roblox Studio, que é grátis, no site oficial de criadores.</li>'
      + '<li>Entre com a sua conta Roblox.</li>'
      + '<li>Escolha um modelo pronto, como o Baseplate.</li>'
      + '<li>Monte o mapa e programe com scripts em Luau.</li>'
      + '<li>Toque em Play pra testar e publique em File, Publish to Roblox.</li></ol>'
      + '<h2>📱 E no celular?</h2><p class="sub">Até onde sei, o Roblox Studio roda só em computador (Windows e Mac). No celular você joga e testa jogos, mas a criação é feita no PC.</p>'
      + '<h2>📰 Novidades e aprendizado (oficial)</h2>'
      + '<a class="lnk" href="https://create.roblox.com/" target="_blank" rel="noopener noreferrer">🛠️ Central de Criadores</a>'
      + '<a class="lnk" href="https://create.roblox.com/docs" target="_blank" rel="noopener noreferrer">📚 Documentação e tutoriais</a>'
      + '<a class="lnk" href="https://devforum.roblox.com/" target="_blank" rel="noopener noreferrer">💬 Fórum de desenvolvedores</a>'
      + '<a class="lnk" href="https://corp.roblox.com/newsroom" target="_blank" rel="noopener noreferrer">📢 Notícias da empresa</a>';
  }
};

function abrir(slug) {
  const j = D.jogos.find(x => x.slug === slug);
  if (!j) { modal.hidden = true; return; }
  const k = Object.keys(T).find(x => norm(j.nome).includes(x));
  const tips = k ? T[k] : [];
  const cods = (k && C[k]) || [];
  const auto = j.codigos || [];
  const shots = (j.capturas && j.capturas.length) ? j.capturas : [j.icone];
  const ok = /^https:\/\/www\.roblox\.com\/games\/\d+/.test(j.link) ? j.link : '#';
  modal.innerHTML = '<div class="box"><button class="x" data-c="1">✕</button>'
    + '<h1>' + e(j.nome) + '</h1>'
    + '<p class="sub">' + e(j.genero) + ' · ' + n(j.jogadores) + ' jogando agora · 👍 ' + (j.aprovacao == null ? '-' : j.aprovacao + '%') + ' · ' + n(j.visitas) + ' visitas</p>'
    + '<div class="shots">' + shots.filter(u => img(u)).map(u => '<img src="' + e(img(u)) + '" alt="" loading="lazy">').join('') + '</div>'
    + '<h2>📖 Sobre o jogo</h2><p class="sub">' + e(j.descricao || 'Sem descrição.') + '</p>'
    + '<h2>💡 Dicas</h2>' + (tips.length ? tips.map(t => '<div class="tip">' + e(t) + '</div>').join('') : '<p class="sub">Ainda sem dicas pra este jogo. Em breve.</p>')
    + '<h2>🎁 Códigos</h2>'
    + (cods.length ? cods.map(x => '<div class="tip code"><b>' + e(x.c) + '</b> · ' + e(x.r) + '</div>').join('') : '')
    + (auto.length ? '<p class="sub">Listados pelo próprio jogo (atualizam sozinhos):</p>' + auto.map(c => '<div class="tip code"><b>' + e(c) + '</b></div>').join('') : '')
    + ((cods.length || auto.length) ? '' : '<p class="sub">Nenhum código listado agora.</p>')
    + '<a class="play" href="' + e(ok) + '" target="_blank" rel="noopener noreferrer">▶ JOGAR AGORA</a></div>';
  modal.hidden = false;
  modal.scrollTop = 0;
}

function render() {
  const h = location.hash.slice(1);
  if (h.startsWith('jogo-')) {
    if (!app.innerHTML) V[tab]();
    abrir(h.slice(5).replace(/[^a-z0-9-]/g, ''));
    return;
  }
  modal.hidden = true;
  tab = ['top', 'jogos', 'roblox'].includes(h) ? h : 'top';
  V[tab]();
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.dataset.t === tab));
  window.scrollTo(0, 0);
}

document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-s],[data-k],[data-c]');
  if (!t) return;
  if (t.dataset.s) location.hash = 'jogo-' + t.dataset.s;
  else if (t.dataset.c) location.hash = '#' + tab;
  else if (t.dataset.k) { const q = $('#q'); q.value = t.dataset.k; q.dispatchEvent(new Event('input')); }
});
addEventListener('hashchange', render);

const J = u => fetch(u, { cache: 'no-store' }).then(r => r.json());
Promise.all([J('data.json'), J('dicas.json').catch(() => ({})), J('codes.json').catch(() => ({}))])
  .then(r => { D = r[0]; T = r[1]; C = r[2]; render(); })
  .catch(() => { app.innerHTML = '<p class="sub">Carregando dados... volte em alguns minutos.</p>'; });
