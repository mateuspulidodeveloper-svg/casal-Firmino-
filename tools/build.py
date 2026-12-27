"""Monta o Casal Firmino.

Gera em dist/:
  casal-firmino.html          app completo (abre no navegador para testar)
  CasalFirmino_onCreate.java  código para colar no bloco "add source directly" (onCreate) do Sketchware
  CasalFirmino.swb            backup do projeto para restaurar no Sketchware Pro

O .swb é um zip; os arquivos project, data/file, data/view, data/resource, data/library e data/logic
vão criptografados (AES-128-CBC, chave e IV "sketchwaresecure"), como o Sketchware grava.
Uso: python3 tools/build.py
"""
import base64, io, json, os, re, subprocess, sys, zipfile

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
APP = os.path.join(RAIZ, "app")
SW = os.path.join(RAIZ, "sketchware")
DIST = os.path.join(RAIZ, "dist")
CHAVE = b"sketchwaresecure"


def ler(*p):
    with open(os.path.join(*p), encoding="utf-8") as f:
        return f.read()


ARQS = {}  # fotos servidas como arquivo: caminho relativo -> bytes (assets no APK, pasta ao lado do HTML na web)


def arq_foto(sub, nome, dados):
    """guarda a foto para virar arquivo (cf/<sub>/<nome>.webp) e devolve o endereço relativo usado pelo app"""
    rel = "cf/%s/%s.webp" % (sub, nome)
    ARQS[rel] = dados
    return rel


def arq_radio():
    rel = "cf/radio.png"
    ARQS[rel] = open(os.path.join(APP, "parts", "radio_logo.png"), "rb").read()
    return rel


def fotos_peixes(pasta_nome="peixes_fotos", var="CFPeixes"):
    """fotos padronizadas (app/peixes_fotos ou app/iscas_fotos, *.webp) e créditos, embutidas no app"""
    import base64, glob
    pasta = os.path.join(APP, pasta_nome)
    fotos = {}
    for f in sorted(glob.glob(os.path.join(pasta, "*.webp"))):
        nome = os.path.basename(f)[:-5]
        fotos[nome] = arq_foto("p" if var == "CFPeixes" else "i", nome, open(f, "rb").read())
    cred = {}
    cp = os.path.join(pasta, "creditos.json")
    if os.path.exists(cp):
        for k, v in json.load(open(cp, encoding="utf-8")).items():
            if k in fotos:
                cred[k] = {"autor": v.get("autor", "")[:80], "licenca": v.get("licenca", ""), "pagina": v.get("pagina", ""), "especie": v.get("especie", "")}
                if v.get("legenda"):
                    cred[k]["legenda"] = v["legenda"]
                    cred[k]["arquivo"] = v.get("arquivo", "").replace("File:", "")
    return "<script>window." + var + "Fotos=" + json.dumps(fotos) + ";window." + var + "Creditos=" + json.dumps(cred, ensure_ascii=False) + ";</script>\n"


def fotos_var():
    """fotos extras de cada espécie (app/peixes_fotos/var/<id>_<n>.webp): variações sorteadas nas figurinhas"""
    import base64, glob
    pasta = os.path.join(APP, "peixes_fotos", "var")
    cp = os.path.join(pasta, "creditos.json")
    cred = json.load(open(cp, encoding="utf-8")) if os.path.exists(cp) else {}
    fotos, creds = {}, {}
    for f in sorted(glob.glob(os.path.join(pasta, "*.webp"))):
        k = os.path.basename(f)[:-5]
        pid, n = k.rsplit("_", 1)
        v = cred.get(k, {})
        dif = int(v.get("dif") or (3 if v.get("rara") else 1))
        it = {"src": arq_foto("v", k, open(f, "rb").read()), "rara": dif >= 3, "dif": dif}
        if v.get("tipo"): it["sci"] = v["tipo"]
        if v.get("tipoNome"): it["tn"] = v["tipoNome"]
        fotos.setdefault(pid, []).append((int(n), it))
        creds[k] = {"autor": v.get("autor", "")[:80], "licenca": v.get("licenca", ""), "pagina": v.get("pagina", ""), "fonte": v.get("fonte", "Wikimedia Commons")}
    fotos = {p: [x[1] for x in sorted(l, key=lambda y: y[0])] for p, l in fotos.items()}
    return "<script>window.CFPeixesFotosVar=" + json.dumps(fotos) + ";window.CFPeixesCreditosVar=" + json.dumps(creds, ensure_ascii=False) + ";</script>\n"


def fontes():
    """fontes do título (Cinzel e Playfair Display, licença OFL) embutidas para funcionar sem internet"""
    import base64
    out = ""
    for fam, arq, estilo, peso in (("CF Cinzel", "cinzel-600.woff2", "normal", 600), ("CF Playfair", "playfair-italic-700.woff2", "italic", 700)):
        d = base64.b64encode(open(os.path.join(APP, "fonts", arq), "rb").read()).decode()
        out += "@font-face{font-family:'%s';font-style:%s;font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');}\n" % (fam, estilo, peso, d)
    return out


def montar_html():
    html = ler(APP, "casal.html")
    trocas = {
        "/*LEAFLET_CSS*/": ler(APP, "vendor", "leaflet.css"),
        "/*LEAFLET_JS*/": ler(APP, "vendor", "leaflet.js"),
        "/*CF_CSS*/": ler(APP, "parts", "cf.css"),
        "<!--CF_SPLASH-->": splash(),
        "<!--CF_SCREENS-->": ler(APP, "parts", "screens.html"),
        "<!--CF_SHEETS-->": ler(APP, "parts", "sheets.html"),
        "/*CF_EXPOSE*/": ler(APP, "parts", "expose.js"),
        "/*CF_FONTS*/": fontes(),
        "<!--CF_SCRIPT-->": fotos_peixes() + fotos_var() + fotos_peixes("iscas_fotos", "CFIscas") + "<script>\n" + ler(APP, "parts", "peixes.js") + "\n</script>\n<script>\n" + ler(APP, "parts", "peixes_mais.js") + "\n</script>\n<script>\n" + ler(APP, "parts", "iscas.js") + "\n</script>\n<script>\n" + ler(APP, "parts", "personagens.js") + "\n</script>\n<script>\n" + ler(APP, "parts", "qrcode_lib.js") + "\n</script>\n<script>\n" + ler(APP, "parts", "cf.js").replace("/*CF_EXTRAS*/", ler(APP, "parts", "extras.js") + "\n" + ler(APP, "parts", "extras2.js") + "\n" + ler(APP, "parts", "extras3.js") + "\n" + ler(APP, "parts", "memoria.js") + "\n" + ler(APP, "parts", "extras4.js") + "\n" + ler(APP, "parts", "extras5.js") + "\n" + ler(APP, "parts", "extras6.js") + "\n" + ler(APP, "parts", "extras7.js").replace('"__CF_LOGO_SVG__"', json.dumps(svg_limpo("logo.svg"))).replace('"__CF_MP_SVG__"', json.dumps(svg_limpo("mp.svg"))) + "\n" + ler(APP, "parts", "extras8.js").replace("__CF_RADIO_LOGO__", arq_radio()) + "\n" + ler(APP, "parts", "costa.js") + "\n" + ler(APP, "parts", "marvivo.js") + "\n" + ler(APP, "parts", "mapamais.js") + "\n" + ler(APP, "parts", "rios.js") + "\n" + ler(APP, "parts", "agua.js") + "\n" + ler(APP, "parts", "pescamais.js") + "\n" + ler(APP, "parts", "luamapa.js") + "\n" + ler(APP, "parts", "luaespaco.js") + "\n" + ler(APP, "parts", "girar.js") + "\n" + ler(APP, "parts", "ferramentas.js") + "\n" + ler(APP, "parts", "barratempo.js") + "\n" + ler(APP, "parts", "chuvadir.js") + "\n" + ler(APP, "parts", "filtros.js") + "\n" + ler(APP, "parts", "gps.js") + "\n" + ler(APP, "parts", "previsoes.js") + "\n" + ler(APP, "parts", "conquistas.js") + "\n" + ler(APP, "parts", "feriados.js") + "\n" + ler(APP, "parts", "album.js") + "\n" + ler(APP, "parts", "stories.js") + "\n" + ler(APP, "parts", "ofertas.js") + "\n" + ler(APP, "parts", "extras9.js") + "\n" + ler(APP, "parts", "legal.js") + "\n" + ler(APP, "parts", "termos.js") + "\n" + ler(APP, "parts", "ui2.js") + "\n" + ler(APP, "parts", "ubatuba.js").replace('"__CF_BANDEIRA_SVG__"', json.dumps(ler(APP, "parts", "bandeira_ubatuba.svg").strip())) + "\n" + ler(APP, "parts", "caicara.js") + "\n" + ler(APP, "parts", "semana.js") + "\n" + ler(APP, "parts", "ajuda.js") + "\n" + ler(APP, "parts", "telas.js") + "\n" + ler(APP, "parts", "gestos.js")) + "\n</script>",
    }
    for k, v in trocas.items():
        assert html.count(k) == 1, k
        html = html.replace(k, v.replace("</script", "<\\/script") if k == "/*LEAFLET_JS*/" else v)
    return html


def svg_limpo(nome):
    """svg em uma linha, sem comentários (para embutir no HTML/JS)"""
    s = ler(APP, "parts", nome)
    s = re.sub(r"<!--.*?-->", "", s, flags=re.S)
    return re.sub(r">\s+<", "><", s).strip()


def splash():
    """tela de abertura: logo do app, nome e o logotipo MP (só CSS: some sozinha mesmo se o JS travar)"""
    logo = svg_limpo("logo.svg").replace('id="', 'id="sp').replace("url(#", "url(#sp")
    mp = svg_limpo("mp.svg").replace('id="', 'id="spm').replace("url(#", "url(#spm").replace("<svg ", "<svg class='mp-logo mp-fixo' ", 1)
    return ('<div id="cfSplash" aria-hidden="true">'
            '<div class="sp-centro"><div class="sp-logo">' + logo + '</div>'
            '<div class="sp-nome"><span class="sp-casal">Casal</span><span class="sp-firmino">Firmino</span></div>'
            '<i class="sp-linha"></i><div class="sp-sub">Maré · Vento · Pesca</div>'
            '<div class="sp-uba">' + ler(APP, "parts", "bandeira_ubatuba.svg").strip() + '<span>Ubatuba · SP</span></div></div>'
            '<div class="sp-carrega"><i></i></div>'
            '<div class="sp-apoio"><small>apoio</small><img alt="" src="data:image/png;base64,' + base64.b64encode(open(os.path.join(APP, "parts", "radio_logo_mini.png"), "rb").read()).decode() + '"><span>Costa Azul FM 103.1</span></div>'
            '<div class="sp-mp"><small>por</small>' + mp + '</div></div>'
            '<script>(function(){var s=document.getElementById("cfSplash");if(window.__semTour||window.__semSplash){s.parentNode.removeChild(s);return;}'
            'setTimeout(function(){if(s.parentNode)s.parentNode.removeChild(s);},4200);})();</script>')


def java_str(s):
    out = []
    for ch in s:
        o = ord(ch)
        if ch == "\\":
            out.append("\\\\")
        elif ch == '"':
            out.append('\\"')
        elif ch == "\n":
            out.append("\\n")
        elif ch == "\r":
            continue
        elif ch == "\t":
            out.append("\\t")
        elif o < 32 or o > 126:
            if o > 0xFFFF:
                o -= 0x10000
                out.append("\\u%04x\\u%04x" % (0xD800 + (o >> 10), 0xDC00 + (o & 0x3FF)))
            else:
                out.append("\\u%04x" % o)
        else:
            out.append(ch)
    return "".join(out)


def montar_java(html):
    linhas = ["final StringBuilder cfHtmlSb = new StringBuilder(%d);" % (len(html) + 16)]
    passo = 1500
    for i in range(0, len(html), passo):
        linhas.append('cfHtmlSb.append("%s");' % java_str(html[i:i + passo]))
    java = ler(RAIZ, "android", "onCreate.java")
    assert java.count("/*__HTML__*/") == 1
    return java.replace("/*__HTML__*/", "\n".join(linhas))


def cifrar(dados):
    p = subprocess.run(["openssl", "enc", "-aes-128-cbc", "-K", CHAVE.hex(), "-iv", CHAVE.hex()],
                       input=dados, capture_output=True, check=True)
    return p.stdout


def montar_swb(java):
    bloco = {"color": -16729254, "id": "10", "nextBlock": -1, "opCode": "addSourceDirectly",
             "parameters": [java], "spec": "add source directly %s.inputOnly",
             "subStack1": -1, "subStack2": -1, "type": " ", "typeName": ""}
    logic = "@MainActivity.java_onCreate_initializeLogic\n" + json.dumps(bloco, ensure_ascii=False, separators=(",", ":")) + "\n"
    projeto = json.dumps(json.loads(ler(SW, "project.json")), ensure_ascii=False, separators=(",", ":"))
    perms = json.dumps(json.loads(ler(SW, "permission.json")), separators=(",", ":"))
    entradas = [
        ("data/project_config", ler(SW, "project_config").encode(), False),
        ("data/permission", perms.encode(), False),
        ("data/proguard-rules.pro", ler(SW, "proguard-rules.pro").encode(), False),
        ("data/proguard", ler(SW, "proguard").encode(), False),
        ("data/stringfog", ler(SW, "stringfog").encode(), False),
        ("data/file", ler(SW, "file").encode(), True),
        ("data/view", ler(SW, "view").encode(), True),
        ("data/logic", logic.encode("utf-8"), True),
        ("data/resource", ler(SW, "resource").encode(), True),
        ("data/library", ler(SW, "library").encode(), True),
        ("data/custom_blocks", ler(SW, "custom_blocks").encode(), False),
        ("resources/fonts/.nomedia", b"", False),
        ("resources/icons/icon.png", open(os.path.join(SW, "icon.png"), "rb").read(), False),
        ("resources/images/.nomedia", b"", False),
        ("resources/sounds/.nomedia", b"", False),
        ("project", projeto.encode("utf-8"), True),
    ] + arquivos_android() + [("data/files/assets/" + rel, dados, False) for rel, dados in sorted(ARQS.items())] + [
        ("data/Injection/androidmanifest/app_components.txt", ler(RAIZ, "android", "app_components.txt").encode(), False),
    ]
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for nome, dados, cripto in entradas:
            info = zipfile.ZipInfo(nome, date_time=(1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, cifrar(dados) if cripto else dados)
    return buf.getvalue()


def arquivos_android():
    """Todo o código Java e os recursos (layouts, xml dos widgets, imagens) de android/ vão para o .swb."""
    out = []
    for nome in sorted(os.listdir(os.path.join(RAIZ, "android", "java"))):
        if nome.endswith(".java"):
            out.append(("data/files/java/" + nome, open(os.path.join(RAIZ, "android", "java", nome), "rb").read(), False))
    for sub in ("layout", "xml", "drawable"):
        pasta = os.path.join(RAIZ, "android", "res", sub)
        for nome in sorted(os.listdir(pasta)):
            if nome.endswith((".xml", ".png")):
                out.append(("data/files/resource/%s/%s" % (sub, nome), open(os.path.join(pasta, nome), "rb").read(), False))
    return out


def main():
    os.makedirs(DIST, exist_ok=True)
    html = montar_html()
    with open(os.path.join(DIST, "casal-firmino.html"), "w", encoding="utf-8") as f:
        f.write(html)
    # versão web no site (GitHub Pages): docs/app/index.html
    web = os.path.join(os.path.dirname(DIST), "docs", "app")
    os.makedirs(web, exist_ok=True)
    with open(os.path.join(web, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)
    for base in (DIST, web):
        import shutil
        shutil.rmtree(os.path.join(base, "cf"), ignore_errors=True)
        for rel, dados in ARQS.items():
            os.makedirs(os.path.dirname(os.path.join(base, rel)), exist_ok=True)
            with open(os.path.join(base, rel), "wb") as f:
                f.write(dados)
    # página de download (docs/baixar): usa a mesma biblioteca do QR Code do app
    baixar = os.path.join(os.path.dirname(DIST), "docs", "baixar")
    os.makedirs(baixar, exist_ok=True)
    qr = ler(APP, "parts", "qrcode_lib.js")
    with open(os.path.join(baixar, "qr.js"), "w", encoding="utf-8") as f:
        f.write(qr)
    java = montar_java(html)
    with open(os.path.join(DIST, "CasalFirmino_onCreate.java"), "w", encoding="utf-8") as f:
        f.write(java)
    swb = montar_swb(java)
    with open(os.path.join(DIST, "CasalFirmino.swb"), "wb") as f:
        f.write(swb)
    print("html %d bytes, java %d bytes, swb %d bytes, %d fotos em arquivo (%d KB)" % (len(html), len(java), len(swb), len(ARQS), sum(len(v) for v in ARQS.values()) // 1024))
    assert all(k.endswith(".webp") or k.endswith(".png") for k in ARQS)


if __name__ == "__main__":
    main()

# site: página de termos com o mesmo texto do app
subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "termos_site.js")], check=False)
