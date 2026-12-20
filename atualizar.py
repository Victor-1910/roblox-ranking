import json, uuid, datetime, re
import urllib.request, urllib.parse


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def tentar(url, padrao):
    try:
        return get(url)
    except Exception as e:
        print("Falhou:", url[:80], e)
        return padrao


q = urllib.parse.urlencode({
    "sessionId": str(uuid.uuid4()),
    "device": "computer",
    "country": "all",
    "sortId": "top-playing-now",
})
d = get("https://apis.roblox.com/explore-api/v1/get-sort-content?" + q)
ids = []
for g in d.get("games", []):
    u = g.get("universeId")
    if u and str(u) not in ids:
        ids.append(str(u))
ids = ids[:50]
if not ids:
    raise SystemExit("Sem jogos: " + str(d)[:300])

lista = ",".join(ids)
det = get("https://games.roblox.com/v1/games?universeIds=" + lista)["data"]
votos = tentar("https://games.roblox.com/v1/games/votes?universeIds=" + lista, {"data": []})["data"]
icones = tentar(
    "https://thumbnails.roblox.com/v1/games/icons?universeIds=" + lista
    + "&returnPolicy=PlaceHolder&size=256x256&format=Png&isCircular=false",
    {"data": []},
)["data"]
caps = tentar(
    "https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=" + lista
    + "&countPerUniverse=3&defaults=true&size=768x432&format=Png&isCircular=false",
    {"data": []},
)["data"]

v_por_id = {str(v["id"]): v for v in votos}
i_por_id = {str(i["targetId"]): i.get("imageUrl") for i in icones}
c_por_id = {
    str(c["universeId"]): [t["imageUrl"] for t in c.get("thumbnails", []) if t.get("imageUrl")]
    for c in caps
}


def slug(nome):
    limpo = re.sub(r"[^\w\s'!.:&-]", "", nome)
    limpo = re.sub(r"\s+", " ", limpo).strip()
    return re.sub(r"[^a-z0-9]+", "-", limpo.lower()).strip("-") or "jogo", limpo


jogos = []
usados = set()
for x in det:
    uid = str(x["id"])
    s, limpo = slug(x["name"])
    if s in usados:
        s = s + "-" + uid[-4:]
    usados.add(s)
    v = v_por_id.get(uid, {})
    up, down = v.get("upVotes", 0), v.get("downVotes", 0)
    jogos.append({
        "id": uid,
        "slug": s,
        "nome": limpo or x["name"],
        "descricao": (x.get("description") or "")[:600],
        "jogadores": x.get("playing", 0),
        "visitas": x.get("visits", 0),
        "favoritos": x.get("favoritedCount", 0),
        "genero": x.get("genre", ""),
        "aprovacao": round(100 * up / (up + down)) if (up + down) else None,
        "icone": i_por_id.get(uid),
        "capturas": c_por_id.get(uid, []),
        "link": "https://www.roblox.com/games/%s" % x["rootPlaceId"],
    })
jogos.sort(key=lambda j: -j["jogadores"])

agora = datetime.datetime.now(datetime.timezone.utc).strftime("%d/%m/%Y %H:%M UTC")
with open("data.json", "w", encoding="utf-8") as f:
    json.dump({"atualizado": agora, "jogos": jogos}, f, ensure_ascii=False)
print("OK:", len(jogos), "jogos")
