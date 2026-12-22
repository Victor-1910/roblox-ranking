import json, uuid, datetime, re, time
import urllib.request, urllib.parse
import xml.etree.ElementTree as ET

MAX = 1000
TERMOS = ["zombie", "horror", "anime", "obby", "tycoon", "simulator", "racing", "fighting", "rpg",
          "survival", "shooter", "roleplay", "fishing", "pet", "tower defense", "soccer", "basketball",
          "cooking", "building", "sandbox", "escape", "parkour", "clicker", "driving", "police", "school",
          "hospital", "war", "space", "dragon", "pirate", "ninja", "superhero", "dance", "music", "puzzle",
          "story", "mystery", "farm", "city", "battle royale", "hide and seek", "sword", "magic", "fashion",
          "pizza", "airplane", "truck", "gun", "boss", "kingdom", "sports", "football", "tennis", "mining",
          "lumber", "cube", "glitch", "chaos", "speed"]
HOJE = datetime.datetime.now(datetime.timezone.utc)


def get(url, tentativas=3):
    for k in range(tentativas):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except Exception as e:
            if k == tentativas - 1:
                raise
            time.sleep(1.5 * (k + 1))


def tentar(url, padrao):
    try:
        time.sleep(0.25)
        return get(url)
    except Exception as e:
        print("Falhou:", url[:90], e)
        return padrao


def achar_ids(o, acc):
    if isinstance(o, dict):
        u = o.get("universeId")
        if u:
            acc.append(str(u))
        for v in o.values():
            achar_ids(v, acc)
    elif isinstance(o, list):
        for v in o:
            achar_ids(v, acc)
    return acc


# dados da rodada anterior, pra mostrar tendencia e jogos novos
antigo = {}
try:
    with open("data.json", encoding="utf-8") as f:
        antigo = {j["id"]: j for j in json.load(f).get("jogos", [])}
except Exception:
    pass

sid = str(uuid.uuid4())
ordem, tags = [], {}


def add(ids, tag=None):
    for i in ids:
        if i not in tags:
            tags[i] = set()
            ordem.append(i)
        if tag:
            tags[i].add(tag)


def sort_ids(sort_id):
    q = urllib.parse.urlencode({"sessionId": sid, "device": "computer", "country": "all", "sortId": sort_id})
    return achar_ids(tentar("https://apis.roblox.com/explore-api/v1/get-sort-content?" + q, {}), [])


add(sort_ids("top-playing-now"))
if not ordem:
    raise SystemExit("Sem jogos no top")
for s in ["top-trending", "up-and-coming", "top-revisited"]:
    add(sort_ids(s))
for t in TERMOS:
    q = urllib.parse.urlencode({"searchQuery": t, "sessionId": sid, "pageType": "all"})
    add(achar_ids(tentar("https://apis.roblox.com/search-api/omni-search?" + q, {}), [])[:30], t)
ordem = ordem[:MAX]
print("Candidatos:", len(ordem))

det, votos, icones = {}, {}, {}
for k in range(0, len(ordem), 50):
    lote = ",".join(ordem[k:k + 50])
    for x in tentar("https://games.roblox.com/v1/games?universeIds=" + lote, {"data": []})["data"]:
        det[str(x["id"])] = x
    for v in tentar("https://games.roblox.com/v1/games/votes?universeIds=" + lote, {"data": []})["data"]:
        votos[str(v["id"])] = v
    for i in tentar("https://thumbnails.roblox.com/v1/games/icons?universeIds=" + lote
                    + "&returnPolicy=PlaceHolder&size=256x256&format=Png&isCircular=false", {"data": []})["data"]:
        icones[str(i["targetId"])] = i.get("imageUrl")

por_jogadores = sorted(det, key=lambda i: -det[i].get("playing", 0))
caps = {}
for k in range(0, min(100, len(por_jogadores)), 50):
    lote = ",".join(por_jogadores[k:k + 50])
    for c in tentar("https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=" + lote
                    + "&countPerUniverse=3&defaults=true&size=768x432&format=Png&isCircular=false", {"data": []})["data"]:
        caps[str(c["universeId"])] = [t["imageUrl"] for t in c.get("thumbnails", []) if t.get("imageUrl")]


def slug(nome):
    limpo = re.sub(r"[^\w\s'!.:&-]", "", nome)
    limpo = re.sub(r"\s+", " ", limpo).strip()
    return re.sub(r"[^a-z0-9]+", "-", limpo.lower()).strip("-") or "jogo", limpo


def codigos(desc):
    achados = []
    linhas = desc.replace("\r", "").split("\n")
    for k, l in enumerate(linhas):
        m = re.match(r"(?i)^\W*(?:active |new |working |free )?codes?\s*[:\-]\s*(\S.{0,120})$", l)
        if m:
            for tk in re.split(r"[,;/|]\s*|\s{2,}", m.group(1)):
                tk = tk.strip()
                if re.fullmatch(r"[A-Za-z0-9_!]{3,30}", tk):
                    achados.append(tk)
            continue
        t = re.sub(r"^[^A-Za-z0-9]+|[^A-Za-z0-9]+$", "", l)
        if not re.fullmatch(r"(?i)(active |new |working |free )?codes?", t):
            continue
        for l2 in linhas[k + 1:k + 11]:
            s = re.sub(r"^[^A-Za-z0-9]+", "", l2).strip()
            m = re.fullmatch(r"([A-Za-z0-9_!]{3,30})(\s*[-:=].{0,30})?", s)
            if not m:
                break
            achados.append(m.group(1))
    return list(dict.fromkeys(achados))[:10]


def noticias():
    try:
        req = urllib.request.Request("https://devforum.roblox.com/c/updates/announcements/36.rss",
                                     headers={"User-Agent": "Mozilla/5.0"})
        raiz = ET.fromstring(urllib.request.urlopen(req, timeout=30).read())
        itens = []
        for it in raiz.iter("item"):
            t = (it.findtext("title") or "").strip()
            l = (it.findtext("link") or "").strip()
            d = (it.findtext("pubDate") or "")[5:16]
            if t and l.startswith("https://devforum.roblox.com/"):
                itens.append({"t": t[:140], "l": l, "d": d})
        return itens[:8]
    except Exception as e:
        print("Noticias falharam:", e)
        return []


jogos, usados = [], set()
for rank, uid in enumerate(por_jogadores):
    x = det[uid]
    s, limpo = slug(x["name"])
    if s in usados:
        s = s + "-" + uid[-4:]
    usados.add(s)
    v = votos.get(uid, {})
    up, down = v.get("upVotes", 0), v.get("downVotes", 0)
    desc = x.get("description") or ""
    jog = x.get("playing", 0)
    a = antigo.get(uid)
    primeiro = (a or {}).get("primeiro") or HOJE.strftime("%Y-%m-%d")
    dias = (HOJE.date() - datetime.date.fromisoformat(primeiro)).days
    variacao = 0
    if a and a.get("jogadores"):
        variacao = round(100 * (jog - a["jogadores"]) / a["jogadores"])
    jogos.append({
        "id": uid,
        "slug": s,
        "nome": limpo or x["name"],
        "descricao": desc[:600 if rank < 100 else 300],
        "jogadores": jog,
        "visitas": x.get("visits", 0),
        "favoritos": x.get("favoritedCount", 0),
        "genero": x.get("genre", ""),
        "aprovacao": round(100 * up / (up + down)) if (up + down) else None,
        "icone": icones.get(uid),
        "capturas": caps.get(uid, []),
        "link": "https://www.roblox.com/games/%s" % x["rootPlaceId"],
        "tags": sorted(tags.get(uid, [])),
        "codigos": codigos(desc),
        "primeiro": primeiro,
        "novo": bool(antigo) and dias < 3,
        "variacao": variacao,
    })

agora = HOJE.strftime("%d/%m/%Y %H:%M UTC")
news = noticias() or []
if not news:
    try:
        with open("data.json", encoding="utf-8") as f:
            news = json.load(f).get("noticias", [])
    except Exception:
        news = []
with open("data.json", "w", encoding="utf-8") as f:
    json.dump({"atualizado": agora, "jogos": jogos, "noticias": news}, f, ensure_ascii=False, separators=(",", ":"))
print("OK:", len(jogos), "jogos,", len(news), "noticias,", sum(1 for j in jogos if j["codigos"]), "com codigos")
