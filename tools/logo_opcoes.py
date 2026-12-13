import os
import sys; sys.argv=["x"]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "logo_gen.py")).read().split("for n, fn in")[0])
EXTRA = '''<linearGradient id="gCeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3d6b"/><stop offset=".45" stop-color="#e2795a"/><stop offset=".62" stop-color="#ffc46b"/><stop offset=".63" stop-color="#1d6f80"/><stop offset="1" stop-color="#062430"/></linearGradient>
<linearGradient id="gCreme" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf5e8"/><stop offset="1" stop-color="#eadcc0"/></linearGradient>
<linearGradient id="gTeal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5fd8c3"/><stop offset=".5" stop-color="#2a9d8c"/><stop offset="1" stop-color="#14685d"/></linearGradient>
<linearGradient id="gVerm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff7a5c"/><stop offset=".5" stop-color="#e0442e"/><stop offset="1" stop-color="#a82a1c"/></linearGradient>
<linearGradient id="gBranco" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd8da"/></linearGradient>'''
def svg2(c, bg=None): return svg(c).replace("</defs>", EXTRA + "</defs>")

def d_linha():
    L, H = 330, 190
    corpo = peixe(L, H, "none", olho=False, barbatana=False, linha_branq=False)
    import re
    d = re.search(r'd="([^"]+)"', corpo).group(1)
    cf, _ = texto("CF_Playfair", "CF", 78, -24, 26)
    nome, _ = texto("CF_Cinzel", "CASAL FIRMINO", 36, 256, 448, ls=.14)
    g = (f'<g transform="translate(262 236)"><path d="{d}" fill="none" stroke="url(#gOuro)" stroke-width="14" stroke-linejoin="round"/>'
         f'<circle cx="{-L/2+L*.12:.1f}" cy="-14" r="10" fill="url(#gOuro)"/><path d="{cf}" fill="url(#gOuro)"/></g>')
    return svg2(fundo() + g + f'<path d="{nome}" fill="#f4dfa6"/>')

def e_anzol():
    anz = ('<path d="M330 0 V36" stroke="#e8f6f4" stroke-width="4" opacity=".85"/><circle cx="330" cy="54" r="18" fill="none" stroke="url(#gOuro)" stroke-width="11"/>'
           '<path d="M330 72 V320 C330 410 260 430 226 404 C200 384 198 350 202 330" fill="none" stroke="url(#gOuro)" stroke-width="30" stroke-linecap="round"/>'
           '<path d="M187 338 L202 262 L217 336 Z" fill="url(#gOuro)"/>')
    casal, _ = texto("CF_Cinzel", "CASAL", 34, 200, 158, ls=.34)
    firm, _ = texto("CF_Playfair", "Firmino", 112, 256, 262)
    sombra = f'<path d="{firm}" fill="#03141a" opacity=".55" transform="translate(4 5)"/>'
    peixinho = f'<g transform="translate(400 400) rotate(-12)">{peixe(130, 72, "url(#gAgua)", barbatana=False)}</g>'
    return svg2(fundo() + ondas(440, .6) + anz + peixinho + sombra + f'<path d="{firm}" fill="#ffffff"/><path d="{casal}" fill="#9fd8ce"/>')

def f_casal():
    p1 = f'<g transform="translate(176 236) rotate(52) scale(-1 1)">{peixe(240, 120, "url(#gOuro)")}</g>'
    p2 = f'<g transform="translate(336 236) rotate(-52)">{peixe(240, 120, "url(#gAgua)")}</g>'
    cor = '<path d="M256 150 c-14 -26 -52 -20 -50 8 c2 22 30 34 50 52 c20 -18 48 -30 50 -52 c2 -28 -36 -34 -50 -8z" fill="#ff8a7a" opacity=".9"/>'
    nome, _ = texto("CF_Cinzel", "CASAL", 28, 256, 408, ls=.4)
    firm, _ = texto("CF_Playfair", "Firmino", 62, 256, 466)
    return svg2(fundo() + p1 + p2 + cor + f'<path d="{nome}" fill="#9fd8ce"/><path d="{firm}" fill="url(#gOuroV)"/>')

def g_sol():
    sol = '<circle cx="256" cy="300" r="120" fill="#ffd27a" opacity=".95"/><circle cx="256" cy="300" r="160" fill="#ffd27a" opacity=".18"/>'
    mar = '<rect y="322" width="512" height="190" fill="#0f5465"/><path d="M0 322 H512" stroke="#ffe3a3" stroke-width="3" opacity=".8"/>'
    refl = ''.join(f'<rect x="{256-w/2}" y="{336+i*20}" width="{w}" height="6" rx="3" fill="#ffd27a" opacity="{.7-i*.12}"/>' for i, w in enumerate([180, 110, 50]))
    salto = f'<g transform="translate(262 232) rotate(-28)">{peixe(190, 92, "#0b2730", olho=False, linha_branq=False)}</g>'
    gotas = '<circle cx="172" cy="300" r="6" fill="#0b2730"/><circle cx="156" cy="286" r="4" fill="#0b2730"/>'
    firm, _ = texto("CF_Playfair", "Firmino", 70, 256, 470)
    casal, _ = texto("CF_Cinzel", "CASAL", 26, 256, 406, ls=.4)
    return svg2(f'<rect width="512" height="512" fill="url(#gCeu)"/>' + sol + mar + refl + salto + gotas + f'<path d="{casal}" fill="#ffe3a3"/><path d="{firm}" fill="#ffffff"/>')

def h_boia():
    linha = '<path d="M256 0 V92" stroke="#e8f6f4" stroke-width="4" opacity=".85"/><rect x="246" y="88" width="20" height="46" rx="8" fill="#f4c757"/>'
    topo = '<path d="M156 250 C156 176 210 128 256 128 C302 128 356 176 356 250 Z" fill="url(#gVerm)"/>'
    base = '<path d="M156 250 H356 C356 330 306 372 256 372 C206 372 156 330 156 250 Z" fill="url(#gBranco)"/>'
    faixa = '<rect x="150" y="226" width="212" height="48" rx="8" fill="url(#gOuro)"/>'
    cf, _ = texto("CF_Cinzel", "CF", 40, 256, 264, ls=.1)
    brilho = '<path d="M190 200 C196 172 216 154 238 146" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none" opacity=".45"/>'
    agua = '<path d="M0 330 C60 316 110 316 170 330 S280 344 340 330 S450 316 512 330 V512 H0Z" fill="#126b7c" opacity=".92"/>'
    aneis = '<ellipse cx="256" cy="346" rx="150" ry="16" fill="none" stroke="#9fd8ce" stroke-width="3" opacity=".5"/><ellipse cx="256" cy="352" rx="210" ry="24" fill="none" stroke="#9fd8ce" stroke-width="2" opacity=".3"/>'
    nome, _ = texto("CF_Cinzel", "CASAL FIRMINO", 34, 256, 452, ls=.14)
    return svg2(fundo() + linha + topo + base + faixa + brilho + f'<path d="{cf}" fill="#3b2405"/>' + agua + aneis + f'<path d="{nome}" fill="#f4dfa6"/>')

def i_claro():
    L, H = 420, 232
    f = peixe(L, H, "url(#gTeal)")
    casal, _ = texto("CF_Cinzel", "CASAL", 28, -6, -34, ls=.32)
    firm, _ = texto("CF_Playfair", "Firmino", 80, -8, 38)
    linha = ('<path d="M84 0 V268" stroke="#16323b" stroke-width="4" opacity=".7"/>'
             '<path d="M84 266 V292 q0 22 -17 22 q-12 0 -14 -12" fill="none" stroke="#16323b" stroke-width="7" stroke-linecap="round"/>')
    ond = '<path d="M0 440 C60 420 110 420 170 440 S280 460 340 440 S450 420 512 440 V512 H0Z" fill="#2a9d8c" opacity=".35"/><path d="M0 468 C70 450 120 450 190 468 S300 486 370 468 S470 450 512 464 V512 H0Z" fill="#2a9d8c" opacity=".6"/>'
    g = f'<g transform="translate(270 270) rotate(-8)">{f}<path d="{casal}" fill="#e9fbf7" opacity=".9"/><path d="{firm}" fill="#fff6dc"/></g>'
    return svg2('<rect width="512" height="512" fill="url(#gCreme)"/>' + ond + g + linha)


todos = [("A", "Nome no peixe (atual)", open(D+"logo_a.svg").read()), ("B", "Monograma C + anzol F", open(D+"logo_b.svg").read()), ("C", "Selo redondo", open(D+"logo_c.svg").read()),
         ("D", "Peixe em linha com CF", d_linha()), ("E", "Anzol com o nome", e_anzol()), ("F", "Casal de peixes", f_casal()),
         ("G", "Salto no pôr do sol", g_sol()), ("H", "Boia CF", h_boia()), ("I", "Versão clara", i_claro())]
import json; json.dump(todos, open(D+"todos.json","w"))
print(len(todos))
