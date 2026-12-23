"""Baixa as fotos dos lugares de Ubatuba (praias, ilhas, fozes de rio e cidade) do Wikimedia Commons,
só com licenças livres (CC0, domínio público, CC BY, CC BY-SA), e salva em app/lugares_fotos/<id>.webp
+ creditos.json (autor, licença, página da foto). O app mostra o crédito em cima de cada foto.

As fotos são escolhidas à mão em app/lugares_fotos/escolhas.json: { "id": { "arquivo": "File:...", "legenda": "..." } }
Uso:  python3 tools/fotos_lugares.py           (baixa o que falta)
      python3 tools/fotos_lugares.py itagua    (refaz só essas)
"""
import io, json, os, re, sys, time, urllib.parse, urllib.request
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SAIDA = os.path.join(RAIZ, "app", "lugares_fotos")
UA = "CasalFirminoApp/5.1 (app de pesca; fotos com credito do autor)"
LIVRE = re.compile(r"^(CC0|Public domain|PD.*|CC BY(-SA)? ?[0-9.]*.*)$", re.I)
LARG, ALT = 720, 405  # 16:9, leve para embutir no app


def get(url, bruto=False):
    url = url.replace("https://thumb.wikimedia.org/", "https://upload.wikimedia.org/").split("?utm_")[0]
    for i in range(30):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                d = r.read()
                return d if bruto else json.loads(d)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503):
                raise
            time.sleep(2 + i)
    raise RuntimeError("muitas tentativas: " + url)


def info(arquivo):
    q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": arquivo, "prop": "imageinfo", "iiprop": "url|size|extmetadata", "iiurlwidth": 960})
    p = list(get("https://commons.wikimedia.org/w/api.php?" + q)["query"]["pages"].values())[0]
    ii = p["imageinfo"][0]
    m = ii.get("extmetadata", {})
    lic = m.get("LicenseShortName", {}).get("value", "").strip()
    autor = re.sub(r"<[^>]+>", "", m.get("Artist", {}).get("value", "")).strip()
    autor = re.sub(r"\s+", " ", autor)
    return {"thumb": ii.get("thumburl") or ii["url"], "pagina": ii["descriptionurl"], "licenca": lic, "autor": autor}


def recorta(d, foco):
    im = Image.open(io.BytesIO(d)).convert("RGB")
    w, h = im.size
    alvo = LARG / ALT
    if w / h > alvo:
        nw = int(h * alvo); x = int((w - nw) * foco[0]); im = im.crop((x, 0, x + nw, h))
    else:
        nh = int(w / alvo); y = int((h - nh) * foco[1]); im = im.crop((0, y, w, y + nh))
    return im.resize((LARG, ALT), Image.LANCZOS)


def main():
    esc = json.load(open(os.path.join(SAIDA, "escolhas.json"), encoding="utf-8"))
    cp = os.path.join(SAIDA, "creditos.json")
    cred = json.load(open(cp, encoding="utf-8")) if os.path.exists(cp) else {}
    so = sys.argv[1:]
    for k, e in esc.items():
        dest = os.path.join(SAIDA, k + ".webp")
        if so and k not in so:
            continue
        if not so and os.path.exists(dest) and k in cred:
            continue
        try:
            i = info(e["arquivo"])
        except Exception as er:
            print("FALHOU", k, er); continue
        if not LIVRE.match(i["licenca"]):
            print("PULANDO (licença não livre):", k, i["licenca"]); continue
        try:
            im = recorta(get(i["thumb"], True), e.get("foco", [0.5, 0.5]))
        except Exception as er:
            print("FALHOU", k, er); continue
        im.save(dest, "WEBP", quality=int(e.get("q", 62)), method=6)
        cred[k] = {"arquivo": e["arquivo"], "pagina": i["pagina"], "autor": i["autor"][:80] or "autor no Wikimedia Commons", "licenca": i["licenca"], "legenda": e["legenda"]}
        print(k, os.path.getsize(dest) // 1024, "KB", i["licenca"], "|", i["autor"][:40], flush=True)
        json.dump(cred, open(cp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
