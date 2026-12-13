import sys
sys.argv = ["x"]
exec(open("/tmp/claude-0/s/505179071426/scratchpad/logo/gen.py").read().split("for n, fn in")[0])
R = "/tmp/claude-0/s/505179071426/scratchpad/ref/"
em = open(R + "emblema.d").read(); orn = open(R + "ornamento.d").read()
OURO = '''<linearGradient id="gOuroE" gradientUnits="userSpaceOnUse" x1="440" y1="300" x2="1180" y2="990"><stop offset="0" stop-color="#fff2c2"/><stop offset=".35" stop-color="#f4c757"/><stop offset=".75" stop-color="#d6962c"/><stop offset="1" stop-color="#b5771f"/></linearGradient>'''
def icone():
    s = 452 / 740; tx = 256 - 810 * s; ty = 262 - 645 * s
    corpo = (fundo() + f'<g transform="translate({tx:.2f} {ty:.2f}) scale({s:.4f})"><path d="{em}" fill="url(#gOuroE)" fill-rule="evenodd"/></g>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">\n<!-- Casal Firmino: peixe saltando, a linha com o anzol e o casal pescando -->\n'
            f'<defs>{DEFS}{OURO}</defs><g clip-path="url(#gClip)">{corpo}</g></svg>')
def completo(fundo_cor="#0a2c37", texto_cor="url(#gOuroT)"):
    W, H = 1200, 1200
    s = 760 / 740; tx = 600 - 810 * s; ty = 150 - 300 * s
    nome, _ = texto("CF_Cinzel", "CASAL FIRMINO", 96, 600, 1000, ls=.02)
    pesc, _ = texto("CF_Cinzel", "PESCARIA", 40, 600, 1122, ls=.42)
    so = 1010 / 1010; otx = 600 - 800 * so; oty = 1048 - 1199 * so
    linhas = '<path d="M250 1048 H950" stroke="#e0aa48" stroke-width="2.5"/><path d="M330 1108 H470 M730 1108 H870" stroke="#e0aa48" stroke-width="2.5"/>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><defs>{OURO}<linearGradient id="gOuroT" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d6962c"/><stop offset=".5" stop-color="#fff0b8"/><stop offset="1" stop-color="#d6962c"/></linearGradient></defs>'
            f'<rect width="{W}" height="{H}" fill="{fundo_cor}"/>'
            f'<g transform="translate({tx:.2f} {ty:.2f}) scale({s:.4f})"><path d="{em}" fill="url(#gOuroE)" fill-rule="evenodd"/></g>'
            f'<path d="{nome}" fill="{texto_cor}"/><g transform="translate({otx:.1f} {oty:.1f})"><path d="{orn}" fill="url(#gOuroT)" fill-rule="evenodd"/></g>{linhas}<path d="{pesc}" fill="{texto_cor}"/></svg>')
open(R + "icone.svg", "w").write(icone() + "\n")
open(R + "completo.svg", "w").write(completo())
print("ok")
