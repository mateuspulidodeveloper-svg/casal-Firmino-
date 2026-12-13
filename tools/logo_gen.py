# Gera as 3 propostas de logo (A = a usada em app/parts/logo.svg). Precisa das fontes CF_Cinzel.ttf e CF_Playfair.ttf em $CF_FONTES.
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import os
D = os.environ.get("CF_FONTES", ".") + "/"
F = {k: TTFont(D + k + ".ttf") for k in ["CF_Cinzel", "CF_Playfair"]}

def texto(fonte, s, size, x, y, anchor="middle", ls=0.0):
    """texto -> path (x,y = linha de base)"""
    f = F[fonte]; gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f["head"].unitsPerEm; sc = size / upm
    larg = sum(gs[cmap[ord(c)]].width for c in s) * sc + ls * size * (len(s) - 1)
    x0 = x - (larg / 2 if anchor == "middle" else larg if anchor == "end" else 0)
    sp = SVGPathPen(gs); cx = x0
    for c in s:
        g = cmap[ord(c)]
        gs[g].draw(TransformPen(sp, (sc, 0, 0, -sc, cx, y)))
        cx += gs[g].width * sc + ls * size
    return sp.getCommands(), larg

def texto_arco(fonte, s, size, cx, cy, r, centro_ang=-90, ls=0.0, dentro=False):
    """letras ao redor de um círculo (arco de cima, lendo da esquerda p/ direita)"""
    import math
    f = F[fonte]; gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f["head"].unitsPerEm; sc = size / upm
    ws = [gs[cmap[ord(c)]].width * sc for c in s]
    total = sum(ws) + ls * size * (len(s) - 1)
    ang_tot = total / r * 180 / math.pi
    a = centro_ang - ang_tot / 2 if not dentro else centro_ang + ang_tot / 2
    out = []
    for c, w in zip(s, ws):
        da = (w / 2) / r * 180 / math.pi
        am = a + da if not dentro else a - da
        rad = math.radians(am)
        px, py = cx + r * math.cos(rad), cy + r * math.sin(rad)
        rot = am + 90 if not dentro else am - 90
        sp = SVGPathPen(gs)
        gs[cmap[ord(c)]].draw(TransformPen(sp, (sc, 0, 0, -sc, -w / 2, 0)))
        out.append(f'<path transform="translate({px:.1f} {py:.1f}) rotate({rot:.2f})" d="{sp.getCommands()}"/>')
        step = (w + ls * size) / r * 180 / math.pi
        a = a + step if not dentro else a - step
    return "".join(out)

DEFS = '''<linearGradient id="gMar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16708a"/><stop offset=".55" stop-color="#0b3a4a"/><stop offset="1" stop-color="#051c25"/></linearGradient>
<radialGradient id="gLuz" cx=".5" cy=".3" r=".55"><stop offset="0" stop-color="#ffd98a" stop-opacity=".35"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient>
<linearGradient id="gOuro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2c2"/><stop offset=".38" stop-color="#f4c757"/><stop offset=".78" stop-color="#d6962c"/><stop offset="1" stop-color="#ad701d"/></linearGradient>
<linearGradient id="gOuroV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c2"/><stop offset=".45" stop-color="#f4c757"/><stop offset="1" stop-color="#c7862a"/></linearGradient>
<linearGradient id="gAgua" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9ff0e2"/><stop offset=".6" stop-color="#43C5B0"/><stop offset="1" stop-color="#1f8f80"/></linearGradient>
<clipPath id="gClip"><rect width="512" height="512" rx="116"/></clipPath>'''

def fundo():
    return '<rect width="512" height="512" fill="url(#gMar)"/><rect width="512" height="512" fill="url(#gLuz)"/>'
def ondas(y=420, op=1):
    return f'''<g opacity="{op}"><path d="M0 {y} C60 {y-20} 110 {y-20} 170 {y} S280 {y+20} 340 {y} S450 {y-20} 512 {y} V512 H0Z" fill="#1d8e9e" opacity=".5"/>
<path d="M0 {y+28} C70 {y+8} 120 {y+8} 190 {y+28} S300 {y+48} 370 {y+28} S470 {y+8} 512 {y+24} V512 H0Z" fill="#126b7c"/>
<path d="M0 {y+58} C60 {y+44} 120 {y+44} 180 {y+58} S300 {y+74} 360 {y+58} S460 {y+44} 512 {y+56} V512 H0Z" fill="#0b4c5b"/></g>'''

def peixe(L, H, fill, olho=True, barbatana=True, linha_branq=True):
    """peixe virado para a esquerda, centrado em (0,0)"""
    x0, xt, xe = -L / 2, L * 0.30, L / 2
    corpo = (f"M{x0:.1f} 4 C{x0+L*.10:.1f} {-H*.42:.1f} {x0+L*.34:.1f} {-H*.56:.1f} {x0+L*.56:.1f} {-H*.50:.1f} "
             f"C{xt-L*.06:.1f} {-H*.40:.1f} {xt:.1f} {-H*.16:.1f} {xt+L*.03:.1f} {-H*.06:.1f} "
             f"L{xe:.1f} {-H*.50:.1f} Q{xe-L*.09:.1f} 0 {xe:.1f} {H*.50:.1f} L{xt+L*.03:.1f} {H*.06:.1f} "
             f"C{xt:.1f} {H*.16:.1f} {xt-L*.06:.1f} {H*.40:.1f} {x0+L*.56:.1f} {H*.50:.1f} "
             f"C{x0+L*.34:.1f} {H*.56:.1f} {x0+L*.10:.1f} {H*.42:.1f} {x0:.1f} 4 Z")
    s = ""
    if barbatana:
        s += f'<path d="M{x0+L*.26:.1f} {-H*.48:.1f} Q{x0+L*.42:.1f} {-H*.86:.1f} {x0+L*.66:.1f} {-H*.62:.1f} L{x0+L*.62:.1f} {-H*.44:.1f} Z" fill="{fill}" opacity=".85"/>'
        s += f'<path d="M{x0+L*.40:.1f} {H*.48:.1f} Q{x0+L*.50:.1f} {H*.74:.1f} {x0+L*.62:.1f} {H*.62:.1f} L{x0+L*.60:.1f} {H*.46:.1f} Z" fill="{fill}" opacity=".75"/>'
    s += f'<path d="{corpo}" fill="{fill}"/>'
    if linha_branq:
        s += f'<path d="M{x0+L*.08:.1f} {-H*.22:.1f} C{x0+L*.30:.1f} {-H*.46:.1f} {x0+L*.55:.1f} {-H*.44:.1f} {xt-L*.02:.1f} {-H*.18:.1f}" stroke="#fff8dc" stroke-width="{H*.035:.1f}" fill="none" stroke-linecap="round" opacity=".55"/>'
    if olho:
        s += f'<circle cx="{x0+L*.12:.1f}" cy="{-H*.08:.1f}" r="{H*.075:.1f}" fill="#06222a"/><circle cx="{x0+L*.125:.1f}" cy="{-H*.10:.1f}" r="{H*.026:.1f}" fill="#fff"/>'
    return s

def svg(corpo):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>{DEFS}</defs><g clip-path="url(#gClip)">{corpo}</g></svg>'

# ---------- A: o nome dentro do peixe ----------
def conceito_a():
    L, H = 420, 232
    f = peixe(L, H, "url(#gOuro)")
    casal, _ = texto("CF_Cinzel", "CASAL", 28, -6, -34, ls=0.32)
    firm, w = texto("CF_Playfair", "Firmino", 80, -8, 38)
    guelra = f'<path d="M{-L/2+L*.21:.1f} {-H*.30:.1f} Q{-L/2+L*.27:.1f} 0 {-L/2+L*.21:.1f} {H*.30:.1f}" stroke="#8a5a14" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>'
    linha = ('<path d="M84 0 V268" stroke="#e8f6f4" stroke-width="4" opacity=".85"/>'
             '<path d="M84 266 V292 q0 22 -17 22 q-12 0 -14 -12" fill="none" stroke="#e8f6f4" stroke-width="7" stroke-linecap="round"/>'
             '<path d="M47 306 L52 286 L60 302 Z" fill="#e8f6f4"/>')
    g = (f'<g transform="translate(270 270) rotate(-8)">{f}'
         f'<path d="{casal}" fill="#5a3a0c" opacity=".85"/><path d="{firm}" fill="#2b1c05"/></g>')
    return svg(fundo() + ondas(430) + g + linha)

# ---------- B: monograma — peixe em forma de C abraçando um F-anzol ----------
def conceito_b():
    import math
    cx, cy, R, r = 250, 236, 172, 112
    # crescente (C) aberto à direita: de -50° (cima/dir) passando pela esquerda até 50° (baixo/dir)
    a1, a2 = math.radians(-48), math.radians(48)
    def p(rr, a, dx=0): return (cx + dx + rr * math.cos(a), cy + rr * math.sin(a))
    o1, o2 = p(R, a1), p(R, a2)
    i1, i2 = p(r, a1 + .18, -14), p(r, a2 - .18, -14)
    corpo = (f"M{o1[0]:.1f} {o1[1]:.1f} A{R} {R} 0 1 0 {o2[0]:.1f} {o2[1]:.1f} "
             f"L{i2[0]:.1f} {i2[1]:.1f} A{r} {r} 0 1 1 {i1[0]:.1f} {i1[1]:.1f} Z")
    # cabeça arredondada em cima e cauda bifurcada embaixo
    hx, hy = (o1[0] + i1[0]) / 2, (o1[1] + i1[1]) / 2
    cauda = f'<path d="M{o2[0]-14:.1f} {o2[1]-6:.1f} L{o2[0]+52:.1f} {o2[1]+46:.1f} Q{o2[0]+12:.1f} {o2[1]+40:.1f} {i2[0]+20:.1f} {i2[1]+64:.1f} L{i2[0]+6:.1f} {i2[1]-4:.1f} Z" fill="url(#gOuro)"/>'
    cabeca = f'<circle cx="{hx:.1f}" cy="{hy:.1f}" r="{(R - r) / 2 + 6:.1f}" fill="url(#gOuro)"/>'
    olho = f'<circle cx="{hx+4:.1f}" cy="{hy-2:.1f}" r="10" fill="#06222a"/><circle cx="{hx+6:.1f}" cy="{hy-5:.1f}" r="3.4" fill="#fff"/>'
    barb = f'<path d="M{cx-118:.1f} {cy-118:.1f} Q{cx-190:.1f} {cy-150:.1f} {cx-200:.1f} {cy-60:.1f} L{cx-160:.1f} {cy-70:.1f} Z" fill="#d6962c"/>'
    # F com haste de anzol
    fx = cx + 6
    anzol = (f'<path d="M{fx} 0 V84" stroke="#e8f6f4" stroke-width="4" opacity=".85"/>'
             f'<circle cx="{fx}" cy="100" r="15" fill="none" stroke="#e8f6f4" stroke-width="9"/>'
             f'<path d="M{fx} 115 V300 C{fx} 352 {fx-60} 356 {fx-66} 318" fill="none" stroke="#e8f6f4" stroke-width="24" stroke-linecap="round"/>'
             f'<path d="M{fx-80} 324 L{fx-68} 268 L{fx-55} 322 Z" fill="#e8f6f4"/>'
             f'<path d="M{fx} 150 H{fx+82}" stroke="#e8f6f4" stroke-width="24" stroke-linecap="round"/>'
             f'<path d="M{fx} 214 H{fx+58}" stroke="#e8f6f4" stroke-width="24" stroke-linecap="round"/>')
    nome, _ = texto("CF_Cinzel", "CASAL FIRMINO", 34, 256, 470, ls=0.14)
    return svg(fundo() + ondas(452, .55) + barb + f'<path d="{corpo}" fill="url(#gOuro)"/>' + cauda + cabeca + olho + anzol + f'<path d="{nome}" fill="#f4dfa6"/>')

# ---------- C: selo redondo — peixe saltando sobre as ondas com o nome em volta ----------
def conceito_c():
    cx, cy = 256, 256
    anel = (f'<circle cx="{cx}" cy="{cy}" r="226" fill="none" stroke="url(#gOuro)" stroke-width="7"/>'
            f'<circle cx="{cx}" cy="{cy}" r="166" fill="#0a3a4a" stroke="url(#gOuro)" stroke-width="4"/>')
    topo = texto_arco("CF_Cinzel", "CASAL FIRMINO", 40, cx, cy, 182, -90, ls=0.12)
    base = texto_arco("CF_Cinzel", "PESCA · UBATUBA", 24, cx, cy, 208, 90, ls=0.2, dentro=True)
    salto = f'<g transform="translate(256 244) rotate(-24)">{peixe(240, 120, "url(#gOuro)")}</g>'
    arco = '<path d="M150 318 Q160 220 230 196" stroke="#e8f6f4" stroke-width="5" fill="none" stroke-dasharray="2 12" stroke-linecap="round" opacity=".7"/>'
    agua = f'<clipPath id="gIn"><circle cx="{cx}" cy="{cy}" r="164"/></clipPath><g clip-path="url(#gIn)">' + \
           '<path d="M60 330 C120 310 170 310 230 330 S340 350 400 330 S470 310 480 330 V460 H60Z" fill="#1d8e9e" opacity=".6"/>' + \
           '<path d="M60 360 C130 340 180 340 250 360 S360 380 430 360 V460 H60Z" fill="#126b7c"/></g>'
    return svg(fundo() + anel + agua + arco + salto + f'<g fill="url(#gOuroV)">{topo}</g><g fill="#9fd8ce">{base}</g>')

for n, fn in [("a", conceito_a), ("b", conceito_b), ("c", conceito_c)]:
    open(D + "logo_" + n + ".svg", "w").write(fn())
print("ok")
