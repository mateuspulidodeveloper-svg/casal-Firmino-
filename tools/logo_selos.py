import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "logo_opcoes.py")).read().split("todos = [")[0])
import math
CX = CY = 256
def interior_mar(r, cor1="#1d8e9e", cor2="#126b7c", y=330, uid="in"):
    return (f'<clipPath id="c{uid}"><circle cx="256" cy="256" r="{r}"/></clipPath><g clip-path="url(#c{uid})">'
            f'<path d="M40 {y} C120 {y-20} 170 {y-20} 230 {y} S340 {y+20} 400 {y} S470 {y-20} 480 {y} V480 H40Z" fill="{cor1}" opacity=".6"/>'
            f'<path d="M40 {y+30} C130 {y+10} 180 {y+10} 250 {y+30} S360 {y+50} 430 {y+30} V480 H40Z" fill="{cor2}"/></g>')
def peixe_em(x, y, rot, L, H, fill="url(#gOuro)", **k):
    return f'<g transform="translate({x} {y}) rotate({rot})">{peixe(L, H, fill, **k)}</g>'
def anzol_linha(x=256, ate=200, cor="#e8f6f4", de=0):
    return (f'<path d="M{x} {de} V{ate}" stroke="{cor}" stroke-width="4" opacity=".85"/>'
            f'<path d="M{x} {ate-2} V{ate+22} q0 18 -14 18 q-11 0 -12 -10" fill="none" stroke="{cor}" stroke-width="6" stroke-linecap="round"/>')
def arcos(topo, base, rt, rb, st=40, sb=24, ct="url(#gOuroV)", cb="#9fd8ce", lst=.12, lsb=.2):
    s = f'<g fill="{ct}">{texto_arco("CF_Cinzel", topo, st, CX, CY, rt, -90, ls=lst)}</g>' if topo else ""
    if base: s += f'<g fill="{cb}">{texto_arco("CF_Cinzel", base, sb, CX, CY, rb, 90, ls=lsb, dentro=True)}</g>'
    return s
def estrelas(r, ang=(180, 0), cor="#f4c757"):
    out = ""
    for a in ang:
        x, y = CX + r * math.cos(math.radians(a)), CY + r * math.sin(math.radians(a))
        out += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="6" fill="{cor}"/>'
    return out

def c1():  # original
    return open(D + "logo_c.svg").read()
def c2():  # fisgado: o anzol desce pelo selo até a boca do peixe
    anel = '<circle cx="256" cy="256" r="226" fill="none" stroke="url(#gOuro)" stroke-width="7"/><circle cx="256" cy="256" r="166" fill="#0a3a4a" stroke="url(#gOuro)" stroke-width="4"/>'
    p = peixe_em(266, 282, -6, 230, 124)
    return svg2(fundo() + anel + interior_mar(164, y=350, uid="2") + p + anzol_linha(152, 262, de=122) + arcos("CASAL FIRMINO", "PESCA · UBATUBA", 182, 208) + estrelas(196))
def c3():  # nome grande no centro
    anel = '<circle cx="256" cy="256" r="232" fill="#0a3a4a" stroke="url(#gOuro)" stroke-width="8"/><circle cx="256" cy="256" r="196" fill="none" stroke="url(#gOuro)" stroke-width="2.5" opacity=".7"/>'
    firm, _ = texto("CF_Playfair", "Firmino", 104, 256, 300)
    casal, _ = texto("CF_Cinzel", "CASAL", 34, 256, 206, ls=.42)
    p = peixe_em(256, 140, 0, 130, 70, barbatana=False)
    return svg2(fundo() + anel + interior_mar(194, y=372, uid="3") + p + f'<path d="{casal}" fill="#9fd8ce"/><path d="{firm}" fill="#03141a" opacity=".5" transform="translate(3 4)"/><path d="{firm}" fill="url(#gOuroV)"/>' + arcos("", "UBATUBA · SP", 0, 214, sb=22) )
def c4():  # claro
    anel = '<rect width="512" height="512" fill="url(#gCreme)"/><circle cx="256" cy="256" r="226" fill="none" stroke="#1f7f73" stroke-width="7"/><circle cx="256" cy="256" r="166" fill="#1f7f73"/>'
    p = peixe_em(256, 250, -10, 236, 120)
    return svg2(anel + interior_mar(164, "#5fd8c3", "#14685d", 340, "4") + p + arcos("CASAL FIRMINO", "PESCA · UBATUBA", 182, 208, ct="#14685d", cb="#b8862f") + estrelas(196, cor="#b8862f"))
def c5():  # pôr do sol dentro do selo
    ceu = ('<clipPath id="c5"><circle cx="256" cy="256" r="166"/></clipPath><g clip-path="url(#c5)">'
           '<rect x="80" y="80" width="352" height="352" fill="url(#gCeu)"/><circle cx="256" cy="310" r="80" fill="#ffd27a"/>'
           '<rect x="80" y="320" width="352" height="120" fill="#0f5465"/><rect x="186" y="336" width="140" height="6" rx="3" fill="#ffd27a" opacity=".7"/><rect x="216" y="354" width="80" height="6" rx="3" fill="#ffd27a" opacity=".5"/></g>')
    anel = '<circle cx="256" cy="256" r="226" fill="none" stroke="url(#gOuro)" stroke-width="7"/><circle cx="256" cy="256" r="166" fill="none" stroke="url(#gOuro)" stroke-width="5"/>'
    p = peixe_em(262, 246, -28, 180, 88, fill="#0b2730", olho=False, linha_branq=False)
    return svg2(fundo() + ceu + anel + p + arcos("CASAL FIRMINO", "PESCA · UBATUBA", 182, 208) + estrelas(196))
def c6():  # casal de peixes no selo
    anel = '<circle cx="256" cy="256" r="226" fill="none" stroke="url(#gOuro)" stroke-width="7"/><circle cx="256" cy="256" r="166" fill="#0a3a4a" stroke="url(#gOuro)" stroke-width="4"/>'
    p1 = f'<g transform="translate(196 262) rotate(52) scale(-1 1)">{peixe(170, 88, "url(#gOuro)")}</g>'
    p2 = f'<g transform="translate(316 262) rotate(-52)">{peixe(170, 88, "url(#gAgua)")}</g>'
    cor = '<path d="M256 196 c-10 -19 -38 -15 -37 6 c2 16 22 25 37 38 c15 -13 35 -22 37 -38 c1 -21 -27 -25 -37 -6z" fill="#ff8a7a"/>'
    return svg2(fundo() + anel + interior_mar(164, y=372, uid="6") + p1 + p2 + cor + arcos("CASAL FIRMINO", "PESCA · UBATUBA", 182, 208) + estrelas(196))
def c7():  # corda náutica, ocupando o ícone todo
    corda = ('<circle cx="256" cy="256" r="236" fill="none" stroke="#c7862a" stroke-width="22"/>'
             '<circle cx="256" cy="256" r="236" fill="none" stroke="#fff0b8" stroke-width="22" stroke-dasharray="7 11" transform="rotate(4 256 256)" opacity=".85"/>'
             '<circle cx="256" cy="256" r="224" fill="#0a3a4a"/><circle cx="256" cy="256" r="160" fill="none" stroke="url(#gOuro)" stroke-width="3"/>')
    p = peixe_em(256, 246, -10, 224, 116)
    return svg2(fundo() + corda + interior_mar(158, y=340, uid="7") + p + arcos("CASAL FIRMINO", "PESCA · UBATUBA", 178, 200, st=40) + estrelas(190))
def c8():  # timão (roda de leme)
    cabos = "".join(f'<g transform="rotate({a} 256 256)"><rect x="248" y="10" width="16" height="44" rx="8" fill="url(#gOuro)"/></g>' for a in range(0, 360, 45))
    anel = (cabos + '<circle cx="256" cy="256" r="206" fill="#0a3a4a" stroke="url(#gOuro)" stroke-width="16"/>'
            '<circle cx="256" cy="256" r="146" fill="none" stroke="url(#gOuro)" stroke-width="3"/>')
    p = peixe_em(256, 250, -10, 210, 108)
    return svg2(fundo() + anel + interior_mar(144, y=330, uid="8") + p + arcos("CASAL FIRMINO", "UBATUBA", 166, 186, st=34, sb=20))
def c9():  # minimalista: anel grosso, peixe grande, sem texto (só no centro "CF")
    anel = '<circle cx="256" cy="256" r="210" fill="#0a3a4a" stroke="url(#gOuro)" stroke-width="16"/>'
    p = peixe_em(256, 250, -10, 330, 176)
    cf, _ = texto("CF_Playfair", "CF", 60, 268, 272)
    return svg2(fundo() + anel + interior_mar(202, y=380, uid="9") + p + f'<path d="{cf}" fill="#3b2405" transform="rotate(-10 256 256)"/>' )
def c10():  # selo com nome no peixe (A dentro do selo)
    anel = '<circle cx="256" cy="256" r="226" fill="none" stroke="url(#gOuro)" stroke-width="7"/><circle cx="256" cy="256" r="178" fill="#0a3a4a" stroke="url(#gOuro)" stroke-width="4"/>'
    L, H = 300, 166
    firm, _ = texto("CF_Playfair", "Firmino", 54, 14, 22)
    p = f'<g transform="translate(262 262) rotate(-8)">{peixe(L, H, "url(#gOuro)")}<path d="{firm}" fill="#2b1c05"/></g>'
    return svg2(fundo() + anel + interior_mar(176, y=360, uid="10") + p + arcos("CASAL", "PESCA · UBATUBA", 194, 212, st=40, lst=.5) + estrelas(202))

todos = [("C1", "Selo original", c1()), ("C2", "Selo fisgado (anzol)", c2()), ("C3", "Nome grande no centro", c3()),
         ("C4", "Selo claro", c4()), ("C5", "Pôr do sol no selo", c5()), ("C6", "Casal de peixes no selo", c6()),
         ("C7", "Corda náutica", c7()), ("C8", "Timão (leme)", c8()), ("C9", "Minimalista CF", c9()), ("C10", "Selo + nome no peixe", c10())]
import json; json.dump(todos, open(D + "todos.json", "w")); print(len(todos))
