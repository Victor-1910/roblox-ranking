import json, uuid, datetime
import urllib.request, urllib.parse

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)

q = urllib.parse.urlencode({
    "sessionId": str(uuid.uuid4()),
    "device": "computer",
    "country": "all",
    "sortId": "top-playing-now",
})
d = get("https://apis.roblox.com/explore-api/v1/get-sort-content?" + q)
ids = [str(g["universeId"]) for g in d.get("games", [])[:20] if g.get("universeId")]
if not ids:
    raise SystemExit("Sem jogos: " + str(d)[:300])

det = get("https://games.roblox.com/v1/games?universeIds=" + ",".join(ids))["data"]
jogos = [
    {
        "nome": x["name"],
        "jogadores": x["playing"],
        "link": "https://www.roblox.com/games/%s" % x["rootPlaceId"],
    }
    for x in det
]
jogos.sort(key=lambda j: -j["jogadores"])

agora = datetime.datetime.now(datetime.timezone.utc).strftime("%d/%m/%Y %H:%M UTC")
with open("data.json", "w", encoding="utf-8") as f:
    json.dump({"atualizado": agora, "jogos": jogos}, f, ensure_ascii=False)
print("OK:", len(jogos), "jogos")
