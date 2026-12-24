"""Fotos extras de cada espécie (variações para as figurinhas), no mesmo padrão das principais:
peixe recortado, de lado, cabeça para a esquerda, no quadro 2:1.

Uso:
  python3 tools/fotos_variacoes.py candidatos [pid ...]   -> baixa e recorta candidatas em /tmp ou --pasta, para revisar
  python3 tools/fotos_variacoes.py aplicar escolhas.json  -> copia as escolhidas para app/peixes_fotos/var/ com os créditos

Só entram fotos com licença livre que permite uso com crédito (CC0, domínio público, CC BY, CC BY-SA).
Precisa de: pip install rembg onnxruntime opencv-python-headless pillow numpy
"""
import io, json, os, re, sys, time, shutil
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
import fotos_peixes as FP
_get0 = FP.get
def _get_devagar(url, tent=8):
    """devagar e com pausa longa quando o Commons pede (429): respeita o limite do site"""
    for k in range(6):
        time.sleep(5)
        try:
            return _get0(url, 3)
        except Exception as e:
            if "falhou" not in str(e) and "429" not in str(e):
                raise
            print("  Commons pediu pausa, esperando 5 min…", flush=True)
            time.sleep(300)
    raise RuntimeError("falhou: " + url)
FP.get = _get_devagar

RAIZ = FP.RAIZ
PASTA_VAR = os.path.join(RAIZ, "app", "peixes_fotos", "var")
LIC_OK = re.compile(r"^(CC0|Public domain|PD|CC BY(-SA)? \d(\.\d)?( [a-z]{2,})?|CC BY(-SA)?)", re.I)
RUIM = re.compile(r"map|distribution|range|drawing|illustration|plate|skeleton|otolith|egg|larva|juvenile|scale|head|mouth|teeth|x-ray|radiograph|gill|market|dish|food|cooked|fillet|stamp|logo|museum|specimen jar|aquarium sign|\.svg|\.gif|\.tif", re.I)


def perfil(alpha, n=80):
    """altura do corpo e posição da borda de cima ao longo do peixe, normalizadas"""
    a = alpha > 100
    xs = np.nonzero(a.sum(axis=0) > 0)[0]
    if len(xs) < 20:
        return None
    a = a[:, xs[0]:xs[-1] + 1]
    ys = np.nonzero(a.sum(axis=1) > 0)[0]
    a = a[ys[0]:ys[-1] + 1, :]
    H, W = a.shape
    alt, topo, base = [], [], []
    for k in range(n):
        c = a[:, min(W - 1, int(k * W / n))]
        idx = np.nonzero(c)[0]
        alt.append(len(idx) / float(H)); topo.append(idx[0] / float(H) if len(idx) else 1.0); base.append(idx[-1] / float(H) if len(idx) else 0.0)
    return np.array(alt + topo + base)


def cabeca_esquerda(alpha, ref=None):
    """compara com a foto principal da espécie (cabeça para a esquerda): fica o lado que combina mais"""
    if ref is None:
        return True
    p, r = perfil(alpha), perfil(np.array(ref.getchannel("A")))
    if p is None or r is None:
        return True
    n = len(p) // 3
    pf = np.concatenate([p[:n][::-1], p[n:2 * n][::-1], p[2 * n:][::-1]])
    return np.abs(p - r).mean() <= np.abs(pf - r).mean()


def medidas(quadro):
    a = np.array(quadro.getchannel("A")) > 100
    ys, xs = np.nonzero(a)
    if len(xs) < 100:
        return None
    bw, bh = xs.max() - xs.min() + 1, ys.max() - ys.min() + 1
    import cv2
    n, _, st, _ = cv2.connectedComponentsWithStats(a.astype(np.uint8))
    areas = sorted(st[1:, cv2.CC_STAT_AREA], reverse=True) if n > 1 else [0]
    rgb = np.array(quadro.convert("RGB")).astype(float)[a]
    sat = float((rgb.max(axis=1) - rgb.min(axis=1)).mean())
    return {"cor": round(sat, 1), "enchimento": round(a.sum() / float(bw * bh), 3), "aspecto": round(bw / float(bh), 2), "pedacos": int(sum(1 for x in areas if x > 0.03 * a.sum())), "area": int(a.sum())}


def da_categoria(nome, n=50):
    """arquivos da categoria da espécie no Commons (e das subcategorias diretas)"""
    out, cats = [], ["Category:" + nome]
    try:
        j = FP.api({"action": "query", "list": "categorymembers", "cmtitle": cats[0], "cmtype": "subcat", "cmlimit": 20})
        cats += [x["title"] for x in j.get("query", {}).get("categorymembers", []) if not RUIM.search(x["title"])][:2]
    except Exception as e:
        print("  subcat falhou", nome, e)
    for c in cats:
        try:
            j = FP.api({"action": "query", "list": "categorymembers", "cmtitle": c, "cmtype": "file", "cmlimit": n})
            out += [x["title"] for x in j.get("query", {}).get("categorymembers", [])]
        except Exception as e:
            print("  categoria falhou", c, e)
        time.sleep(0.4)
    return out


def candidatos(pasta, so):
    os.makedirs(pasta, exist_ok=True)
    cred = json.load(open(os.path.join(RAIZ, "app", "peixes_fotos", "creditos.json")))
    js = open(os.path.join(RAIZ, "app", "parts", "peixes.js"), encoding="utf-8").read() + open(os.path.join(RAIZ, "app", "parts", "peixes_mais.js"), encoding="utf-8").read()
    especies = re.findall(r'\{ id: "([a-z]+)", nome: "([^"]+)", sci: "([^"]+)"', js)
    rel_p = os.path.join(pasta, "candidatos.json")
    rel = json.load(open(rel_p)) if os.path.exists(rel_p) else {}
    for pid, nome, sci in especies:
        if so and pid not in so:
            continue
        if pid in rel and not so:
            continue
        usados = {cred.get(pid, {}).get("arquivo", "")}
        rp = os.path.join(RAIZ, "app", "peixes_fotos", pid + ".webp")
        ref = Image.open(rp) if os.path.exists(rp) else None
        nomes = [s.replace(" spp.", "").replace(" e outros", "").strip() for s in sci.split("/")]
        titulos = []
        for nm in nomes[:2]:
            titulos += da_categoria(nm)
        vistos, lista = set(), []
        for t in titulos:
            if t in vistos or t in usados or RUIM.search(t):
                continue
            vistos.add(t)
            try:
                inf = FP.info_arquivo(t)
            except Exception as e:
                print("  info falhou", t, e); continue
            if not inf or not LIC_OK.match(inf["licenca"] or "") or re.search(r"NC|ND", inf["licenca"] or ""):
                continue
            if (inf.get("w") or 0) < 500:
                continue
            url = inf["url"].split("?")[0]
            if "/thumb/" in url:
                url = re.sub(r"/\d+px-", "/960px-", url)
            m0 = re.match(r"(https://upload.wikimedia.org/wikipedia/commons)/(./../)(.+)$", url)
            if m0:
                url = m0.group(1) + "/thumb/" + m0.group(2) + m0.group(3) + "/960px-" + m0.group(3) + (".jpg" if m0.group(3).lower().endswith((".tif", ".tiff")) else "")
            try:
                dados = FP.get(url, tent=4)
                q0 = FP.recortar(dados, virar=False)
                if not cabeca_esquerda(np.array(q0.getchannel("A")), ref):
                    q0 = q0.transpose(Image.FLIP_LEFT_RIGHT)
            except Exception as e:
                print("  recorte falhou", t, e); continue
            m = medidas(q0)
            if not m or m["pedacos"] > 1 or m["aspecto"] < 1.4 or m["enchimento"] < 0.3 or m["cor"] < 14 or m["aspecto"] > 5:
                print("  descartada (forma)", t, m); continue
            k = len(lista) + 1
            arq = "%s_c%d.webp" % (pid, k)
            q0.save(os.path.join(pasta, arq), "WEBP", quality=76, method=6)
            inf.pop("w", None); inf.pop("h", None)
            inf.update({"cand": arq, "medidas": m})
            lista.append(inf)
            print("  ok", pid, k, t, inf["licenca"], m)
            if len(lista) >= 4:
                break
            time.sleep(0.8)
        rel[pid] = lista
        json.dump(rel, open(rel_p, "w"), ensure_ascii=False, indent=1)
        print(pid, len(lista), "candidatas")


def aplicar(pasta, esc_path):
    """escolhas.json: {"robalo": [["robalo_c2.webp", false, true], ["robalo_c4.webp", true]], ...}
    2º valor: foto rara; 3º valor (opcional): espelhar para a cabeça ficar à esquerda"""
    esc = json.load(open(esc_path))
    rel = json.load(open(os.path.join(pasta, "candidatos.json")))
    os.makedirs(PASTA_VAR, exist_ok=True)
    cp = os.path.join(PASTA_VAR, "creditos.json")
    cred = json.load(open(cp)) if os.path.exists(cp) else {}
    for pid, l in esc.items():
        for i, it in enumerate(l):
            arq, rara, virar = (list(it) + [False, False])[:3]
            inf = [x for x in rel.get(pid, []) if x["cand"] == arq]
            if not inf:
                print("não achei", pid, arq); continue
            inf = dict(inf[0])
            nome = "%s_%d.webp" % (pid, i + 1)
            im = Image.open(os.path.join(pasta, arq))
            if virar:
                im = im.transpose(Image.FLIP_LEFT_RIGHT)
            im.save(os.path.join(PASTA_VAR, nome), "WEBP", quality=74, method=6)
            inf.pop("cand", None); inf.pop("medidas", None)
            inf["rara"] = bool(rara)
            inf["url"] = inf.get("url", "").split("?")[0]
            cred[nome[:-5]] = inf
    json.dump(cred, open(cp, "w"), ensure_ascii=False, indent=1)
    print("aplicadas", len(cred))


if __name__ == "__main__":
    pasta = "/tmp/cf_variacoes"
    if "--pasta" in sys.argv:
        i = sys.argv.index("--pasta"); pasta = sys.argv[i + 1]; del sys.argv[i:i + 2]
    if len(sys.argv) > 1 and sys.argv[1] == "aplicar":
        aplicar(pasta, sys.argv[2])
    else:
        candidatos(pasta, set(sys.argv[2:]) if len(sys.argv) > 2 else set())
