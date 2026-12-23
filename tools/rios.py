"""Gera app/parts/rios.js: rios de Ubatuba que chegam ao mar.
Fonte: Overture Maps (tema base/water, derivado do OpenStreetMap, licença ODbL).
Precisa de: pip install pyarrow shapely scipy numpy; e da máscara wc.npy feita por tools/costa (ESA WorldCover).
Uso: python3 tools/rios.py CAMINHO/wc.npy
"""
import sys
import pyarrow.dataset as ds, pyarrow.compute as pc, pyarrow.fs as fs, json
s3=fs.S3FileSystem(anonymous=True, region="us-west-2")
d=ds.dataset("overturemaps-us-west-2/release/2026-12-16.0/theme=base/type=water/", filesystem=s3, format="parquet")
f=(pc.field("bbox","xmin")< -44.68)&(pc.field("bbox","xmax")> -45.34)&(pc.field("bbox","ymin")< -23.24)&(pc.field("bbox","ymax")> -23.66)
t=d.to_table(columns=["names","subtype","class","geometry"], filter=f)
print(t.num_rows)
from shapely import wkb
out=[]
for r in t.to_pylist():
    g=wkb.loads(r["geometry"]); nm=(r["names"] or {}).get("primary") if r["names"] else None
    out.append({"nome":nm,"subtype":r["subtype"],"class":r["class"],"geom":g.__geo_interface__})
WATER=out
import json, numpy as np, math
from scipy import ndimage
from shapely.geometry import shape, Point, LineString
from shapely.strtree import STRtree
from shapely.ops import unary_union, linemerge, snap
W=WATER
w=np.load(sys.argv[1]); lab,n=ndimage.label(w)
borda=set(np.unique(np.concatenate([lab[-1,:],lab[:,-1]])))-{0}
tam=ndimage.sum(w,lab,range(1,n+1))
keep=np.zeros(n+1,bool)
for k in range(1,n+1):
    if k in borda or tam[k-1]>2_000_000: keep[k]=True
mar=keep[lab]; mar=ndimage.binary_dilation(mar, iterations=12)  # ~110 m
LA1,LO0,R=-23.20,-45.38,12000
def nomar(lo,la):
    r=int((LA1-la)*R); c=int((lo-LO0)*R)
    return 0<=r<mar.shape[0] and 0<=c<mar.shape[1] and mar[r,c]
L=[]; P=[]
for o in W:
    if o["subtype"] not in("river","stream","canal"): continue
    g=shape(o["geom"])
    if g.geom_type=="LineString": L.append((g,o["nome"]))
    elif g.geom_type=="MultiLineString": L+= [(x,o["nome"]) for x in g.geoms]
    elif g.geom_type in("Polygon","MultiPolygon") and o["subtype"]=="river": P.append((g,o["nome"]))
geoms=[g for g,_ in L]; tree=STRtree([g.buffer(0.00025) for g in geoms])
par=list(range(len(L)))
def f(i):
    while par[i]!=i: par[i]=par[par[i]]; i=par[i]
    return i
for i,g in enumerate(geoms):
    for j in tree.query(g):
        if j!=i and geoms[j].distance(g)<0.00025: par[f(i)]=f(j)
comp={}
for i in range(len(L)): comp.setdefault(f(i),[]).append(i)
PR=[("fazenda",-23.361,-44.851),("ubatumirim",-23.336,-44.893),("puruba",-23.357,-44.929),("prumirim",-23.385,-44.964),("itamambuca",-23.403,-45.003),("pereque",-23.418,-45.054),("iperoig",-23.436,-45.069),("itagua",-23.452,-45.064),("enseada",-23.494,-45.108),("lazaro",-23.505,-45.136),("lagoinha",-23.522,-45.196),("maranduba",-23.540,-45.226),("tabatinga",-23.575,-45.284)]
def km(a,b,c,d): return math.hypot((a-c)*111,(b-d)*111*math.cos(math.radians(23.4)))
out=[]
for k,idx in comp.items():
    foz=None; fi=None; comp_len=sum(geoms[i].length for i in idx)*105
    for i in idx:
        cs=list(geoms[i].coords)
        for pt in (cs[-1],cs[0]):
            if nomar(*pt): foz=pt; fi=i; break
        if foz: break
    if not foz: continue
    nomes=sorted({L[i][1] for i in idx if L[i][1]})
    if not nomes: continue   # só rios e riachos com nome
    best=min(PR,key=lambda p:km(foz[1],foz[0],p[1],p[2])); d=km(foz[1],foz[0],best[1],best[2])
    if d>3.4: continue
    if (L[fi][1] or "") in ("Rio Mocooca",):  # deságua na Praia da Mococa, já em Caraguatatuba
        continue
    # trechos com nome + trechos sem nome que fazem a ligação deles até a foz
    viz={i:[j for j in idx if j!=i and geoms[j].distance(geoms[i])<0.00025] for i in idx}
    ant={fi:None}; fila=[fi]
    while fila:
        i=fila.pop(0)
        for j in viz[i]:
            if j not in ant: ant[j]=i; fila.append(j)
    manter=set()
    for i in idx:
        if L[i][1] and i in ant:
            k=i
            while k is not None and k not in manter: manter.add(k); k=ant[k]
    if not manter: continue
    # liga as pontas que ficaram quase encostadas e junta tudo em linhas contínuas
    sel=[geoms[i] for i in manter]
    todos=unary_union(sel)
    ajust=[]
    for g in sel:
        g2=snap(g, unary_union([h for h in sel if h is not g]) if len(sel)>1 else g, 0.0003)
        ajust.append(g2)
    rede=unary_union(ajust)
    junta=linemerge(rede) if rede.geom_type!="LineString" else rede
    partes=[junta] if junta.geom_type=="LineString" else list(junta.geoms)
    comp_len=sum(g.length for g in partes)*105
    linhas=[]
    for g in sorted(partes,key=lambda g:-g.length):
        sg=g.simplify(0.00008); cs=[[round(y,5),round(x,5)] for x,y in sg.coords]
        if Point(foz).distance(Point(g.coords[0]))<0.0003: cs=cs[::-1]
        if len(cs)>=2: linhas.append(cs)
    out.append({"p":best[0],"n":L[fi][1] or (nomes[0] if nomes else ""),"ns":nomes,"foz":[round(foz[1],4),round(foz[0],4)],"km":round(comp_len,1),"l":linhas,"d":round(d,1)})
# polígonos de rio ligados a componentes do mar
polys=[]
for g,nm in P:
    c=g.representative_point()
    if any(nomar(x,y) for x,y in list(g.exterior.coords if g.geom_type=="Polygon" else g.geoms[0].exterior.coords)):
        best=min(PR,key=lambda p:km(c.y,c.x,p[1],p[2]))
        if km(c.y,c.x,best[1],best[2])>3.4: continue
        gg=g.simplify(0.00006); ex=gg.exterior if gg.geom_type=="Polygon" else gg.geoms[0].exterior
        polys.append({"p":best[0],"c":[[round(y,4),round(x,4)] for x,y in ex.coords]})
out.sort(key=lambda o:(o["p"],-o["km"]))
for o in out: print(o["p"],o["n"] or "-",o["km"],"km",o["d"],"km da praia",sum(len(l) for l in o["l"]),"pts")
print("polys",len(polys),sum(len(p["c"]) for p in polys))
for o in out: o.pop("d",None)
js="/* Rios de Ubatuba que chegam ao mar. Dados: Overture Maps (OpenStreetMap, ODbL). Gerado por tools/rios.py */\nvar RIOS_UBA = "+json.dumps({"r":out,"a":polys},separators=(",",":"),ensure_ascii=False)+";\n"
open(__import__("os").path.join(__import__("os").path.dirname(__file__),"..","app","parts","rios.js"),"w").write(js)

