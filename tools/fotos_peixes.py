"""Só aceita fotos sem direito autoral (domínio público ou CC0).
Baixa uma foto de cada espécie da biblioteca (Wikimedia Commons), recorta o peixe (tira o fundo)
e salva em app/peixes_fotos/<id>.webp + creditos.json (autor, licença, endereço da foto).

Uso:  python3 tools/fotos_peixes.py            (baixa o que falta)
      python3 tools/fotos_peixes.py robalo pampo (refaz só essas espécies)
      python3 tools/fotos_peixes.py --iscas tatui corrupto  (fotos das iscas, em app/iscas_fotos)
Precisa de: pip install rembg onnxruntime pillow  (e acesso a commons.wikimedia.org / upload.wikimedia.org)
"""
import io, json, os, re, sys, time, urllib.parse, urllib.request
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ISCAS = "--iscas" in sys.argv
if ISCAS:
    sys.argv.remove("--iscas")
SAIDA = os.path.join(RAIZ, "app", "iscas_fotos" if ISCAS else "peixes_fotos")
UA = "CasalFirminoApp/2.4 (app pessoal de pesca; uso com credito do autor)"

# arquivo escolhido à mão no Commons para cada espécie (foto do peixe inteiro, de lado)
ARQUIVOS = {}
ARQ_JSON = os.path.join(SAIDA, "escolhas.json")


def get(url, tent=8):
    url = url.replace("https://thumb.wikimedia.org/", "https://upload.wikimedia.org/").split("?utm_")[0]
    for i in range(tent):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 429 or e.code >= 500:
                time.sleep(4 * (i + 1)); continue
            raise
    raise RuntimeError("falhou: " + url)


def api(params):
    q = urllib.parse.urlencode(dict(params, format="json"))
    return json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))


def info_arquivo(titulo):
    j = api({"action": "query", "titles": titulo, "prop": "imageinfo", "iiprop": "url|extmetadata|size", "iiurlwidth": 960})
    pg = list(j["query"]["pages"].values())[0]
    if "imageinfo" not in pg:
        return None
    ii = pg["imageinfo"][0]
    m = ii.get("extmetadata", {})
    txt = lambda k: re.sub(r"<[^>]+>", "", str(m.get(k, {}).get("value", ""))).strip()
    return {"arquivo": titulo, "url": ii.get("thumburl") or ii["url"], "pagina": ii.get("descriptionurl", ""),
            "autor": txt("Artist") or "Desconhecido", "licenca": txt("LicenseShortName") or "", "w": ii.get("width"), "h": ii.get("height")}


def candidatos(sci, n=12):
    """procura fotos no Commons pelo nome científico"""
    j = api({"action": "query", "list": "search", "srnamespace": 6, "srsearch": sci + " filetype:bitmap", "srlimit": n})
    return [x["title"] for x in j["query"]["search"]]


_sessao = None
LARG, ALT = 560, 280   # quadro padrão de todas as fotos (2:1), peixe com a cabeça para a esquerda


def recortar(dados, virar=False, girar=None, agua=0, sat=1.0, niveis=True):
    """recorta o peixe, endireita, vira para a esquerda, acerta cor e encaixa no quadro padrão"""
    global _sessao
    import numpy as np, cv2
    from PIL import ImageEnhance, ImageFilter
    from rembg import remove, new_session
    if _sessao is None:
        _sessao = new_session("isnet-general-use")
    im = Image.open(io.BytesIO(dados)).convert("RGB")
    out = np.array(remove(im, session=_sessao, post_process_mask=True))
    a = out[:, :, 3]
    # só o maior pedaço (o peixe); tira restos do fundo
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 100).astype(np.uint8))
    if n > 1:
        maior = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
        keep = cv2.dilate((lab == maior).astype(np.uint8), np.ones((7, 7), np.uint8))
        a = (a * keep).astype(np.uint8)
    out[:, :, 3] = a
    # endireita pelo eixo principal do corpo
    ys, xs = np.nonzero(a > 100)
    if girar is None and len(xs) > 50:
        cov = np.cov(np.vstack([xs - xs.mean(), ys - ys.mean()]))
        ev, evec = np.linalg.eigh(cov)
        vx, vy = evec[:, 1]
        girar = float(np.degrees(np.arctan2(vy, vx)))
        if girar > 90: girar -= 180
        if girar < -90: girar += 180
        girar = max(-25.0, min(25.0, girar))
    pil = Image.fromarray(out)
    if girar:
        pil = pil.rotate(girar, resample=Image.BICUBIC, expand=True)
    if virar:
        pil = pil.transpose(Image.FLIP_LEFT_RIGHT)
    bb = pil.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox()
    pil = pil.crop(bb)
    # cor: níveis automáticos suaves só dentro do peixe + um pouco de contraste e nitidez
    arr = np.array(pil).astype(float)
    m = arr[:, :, 3] > 120
    if niveis and m.sum() > 100:
        for c in range(3):
            lo, hi = np.percentile(arr[:, :, c][m], [1, 99])
            if hi - lo > 20:
                est = (arr[:, :, c] - lo) * 255.0 / (hi - lo)
                arr[:, :, c] = np.clip(arr[:, :, c] * 0.45 + est * 0.55, 0, 255)
    if agua and m.sum() > 100:
        # foto debaixo d'água: tira o tom azul/verde (balanço de branco pela média do peixe)
        med = np.array([arr[:, :, c][m].mean() for c in range(3)])
        alvo = med.mean()
        for c in range(3):
            arr[:, :, c] = np.clip(arr[:, :, c] * (1 - agua + agua * alvo / max(1, med[c])), 0, 255)
    pil = Image.fromarray(arr.astype(np.uint8))
    rgb = ImageEnhance.Contrast(pil.convert("RGB")).enhance(1.06)
    rgb = ImageEnhance.Color(rgb).enhance(1.06 * sat).filter(ImageFilter.UnsharpMask(radius=1.4, percent=60, threshold=2))
    pil = Image.merge("RGBA", (*rgb.split(), pil.getchannel("A")))
    # encaixa no quadro padrão (margem igual para todos)
    mx, my = LARG * 0.04, ALT * 0.07
    esc = min((LARG - 2 * mx) / pil.width, (ALT - 2 * my) / pil.height)
    pil = pil.resize((max(1, round(pil.width * esc)), max(1, round(pil.height * esc))), Image.LANCZOS)
    quadro = Image.new("RGBA", (LARG, ALT), (0, 0, 0, 0))
    quadro.paste(pil, ((LARG - pil.width) // 2, (ALT - pil.height) // 2), pil)
    return quadro


def main():
    os.makedirs(SAIDA, exist_ok=True)
    escolhas = json.load(open(ARQ_JSON)) if os.path.exists(ARQ_JSON) else {}
    cred_path = os.path.join(SAIDA, "creditos.json")
    creditos = json.load(open(cred_path)) if os.path.exists(cred_path) else {}
    js = open(os.path.join(RAIZ, "app", "parts", "iscas.js" if ISCAS else "peixes.js"), encoding="utf-8").read()
    if not ISCAS:
        js += open(os.path.join(RAIZ, "app", "parts", "peixes_mais.js"), encoding="utf-8").read()
    especies = re.findall(r'\{ id: "([a-z]+)", nome: "([^"]+)", sci: "([^"]+)"', js)
    so = set(sys.argv[1:])
    for pid, nome, sci in especies:
        if so and pid not in so:
            continue
        if not so and pid in creditos and os.path.exists(os.path.join(SAIDA, pid + ".webp")):
            continue
        sci1 = sci.split("/")[0].replace(" spp.", "").replace(" e outros", "").strip()
        titulo = escolhas.get(pid)
        if not titulo:
            c = candidatos(sci1)
            titulo = c[0] if c else None
        if not titulo:
            print("SEM FOTO", pid); continue
        try:
            inf = info_arquivo(titulo)
        except Exception as e:
            print("FALHOU (info)", pid, e); continue
        if not inf:
            print("SEM INFO", pid, titulo); continue
        url = inf["url"].split("?")[0]
        if "/thumb/" in url:
            url = re.sub(r"/\d+px-", "/960px-", url)
        tentativas = [url]
        if "/thumb/" not in url:   # original pequeno: tenta também a miniatura padrão de 500 px
            m = re.match(r"(https://upload.wikimedia.org/wikipedia/commons)/(./../)(.+)$", url)
            if m: tentativas = [m.group(1) + "/thumb/" + m.group(2) + m.group(3) + "/%dpx-" % px + m.group(3) for px in (500, 330)] + [url]
        dados = None
        for u in tentativas:
            try:
                dados = get(u, tent=5); break
            except Exception as e:
                print("  tentativa falhou", pid, e)
        if dados is None:
            print("FALHOU", pid); continue
        if not re.match(r"^(CC0|Public domain|PD.*)$", (inf.get("licenca") or "").strip(), re.I):
            print("PULANDO (só domínio público ou CC0):", pid, inf.get("licenca")); continue
        cfgp = escolhas.get(pid + ":opcoes", {})
        img = recortar(dados, virar=cfgp.get("virar", False), girar=cfgp.get("girar"), agua=cfgp.get("agua", 0),
                       sat=cfgp.get("sat", 1.0), niveis=cfgp.get("niveis", True))
        img.save(os.path.join(SAIDA, pid + ".webp"), "WEBP", quality=78, method=6)
        inf.pop("w", None); inf.pop("h", None)
        if cfgp.get("especie"): inf["especie"] = cfgp["especie"]
        creditos[pid] = inf
        json.dump(creditos, open(cred_path, "w"), ensure_ascii=False, indent=1)
        print("ok", pid, titulo, inf["licenca"])
        time.sleep(1.5)


if __name__ == "__main__":
    main()
