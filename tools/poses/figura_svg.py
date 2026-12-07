"""Figura de luces en SVG a partir de una pose (design/instrumento/poses/*.pose.json).

Dibuja el cuerpo como puntos (huesos muestreados cada `step` px), la cabeza como
12 puntos en círculo y la articulación clave aparte, para pegar en Paper.
Colores por token: --color-pantalla-texto (cuerpo), --color-gente (clave),
--color-pantalla-apagado (suelo y silla).

Uso típico (fotograma clave de la sentadilla, 160x170, como en el flujo 3):
    from figura_svg import load, Fig
    L = load('lado_v2'); f = Fig(L, 33, esc=44, ox=..., oy=..., step=6.5, r=1.8, rk=3.7).build()
    f.luz, f.clave  -> atributos `d` de los paths
En pareja, «a la silla» usa el fotograma al 55 % de la bajada (18 en lado_v2) y `silla()`.
"""
import os
import json,math
POSES=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','design','instrumento','poses')+os.sep
def load(n): return json.load(open(POSES+n+'.pose.json'))
def c(x,y,r): return f"M{x-r:.1f} {y:.1f}a{r} {r} 0 1 0 {2*r:.1f} 0a{r} {r} 0 1 0 {-2*r:.1f} 0"
I={'hombro':[11,12],'codo':[13,14],'mun':[15,16],'cad':[23,24],'rod':[25,26],'tob':[27,28],'talon':[29,30],'pie':[31,32]}
class Fig:
    def __init__(s,d,fi,esc,ox,oy,step,r,rk):
        s.F=d['fotogramas'][fi];s.lado=d['vista']=='lado';s.esc=esc;s.ox=ox;s.oy=oy;s.step=step;s.r=r;s.rk=rk
        s.cerca=0 if s.F[11][2]<s.F[12][2] else 1
    def P(s,i): return (s.ox+s.F[i][0]*s.esc, s.oy+s.F[i][1]*s.esc)
    def build(s):
        dots=[]
        def hueso(A,B):
            L=math.hypot(B[0]-A[0],B[1]-A[1]);k=max(1,round(L/s.step))
            for i in range(k+1): dots.append((A[0]+(B[0]-A[0])*i/k,A[1]+(B[1]-A[1])*i/k))
        P=s.P
        for sd in ([s.cerca] if s.lado else [0,1]):
            for a,b in (('hombro','codo'),('codo','mun'),('cad','rod'),('rod','tob'),('tob','pie'),('talon','pie')):
                hueso(P(I[a][sd]),P(I[b][sd]))
        if not s.lado: hueso(P(11),P(12));hueso(P(23),P(24))
        mh=((P(11)[0]+P(12)[0])/2,(P(11)[1]+P(12)[1])/2);mc=((P(23)[0]+P(24)[0])/2,(P(23)[1]+P(24)[1])/2)
        hueso(mh,mc);s.mc=mc
        ce=((P(7)[0]+P(8)[0]+P(0)[0])/3,(P(7)[1]+P(8)[1]+P(0)[1])/3);rr=0.2*s.esc
        for i in range(12):
            a=i*math.pi/6;dots.append((ce[0]+rr*math.cos(a),ce[1]+rr*math.sin(a)))
        out=[]
        for p in dots:
            if all(math.hypot(p[0]-q[0],p[1]-q[1])>s.step*0.5 for q in out): out.append(p)
        s.dots=out
        s.luz=''.join(c(x,y,s.r) for x,y in out)
        ks=[I['rod'][s.cerca]] if s.lado else [25,26]
        s.clave=''.join(c(*P(k),s.rk) for k in ks)
        s.suelo=max(P(i)[1] for i in (29,30,31,32))
        s.bbox=(min(p[0] for p in out),min(p[1] for p in out),max(p[0] for p in out),max(p[1] for p in out))
        return s
def fila(x0,x1,y,step,r):
    out='';n=max(1,round((x1-x0)/step))
    for i in range(n+1): out+=c(x0+(x1-x0)*i/n,y,r)
    return out
def col(x,y0,y1,step,r):
    out='';n=max(1,round((y1-y0)/step))
    for i in range(n+1): out+=c(x,y0+(y1-y0)*i/n,r)
    return out
def silla(fig,esc,step,r,suelo):
    # asiento bajo la cadera (fotograma 55 %), hacia la espalda (x mayor: mira a la izquierda)
    hx,hy=fig.mc;y=hy+0.16*esc
    x0=hx-0.12*esc;x1=hx+0.55*esc
    return fila(x0,x1,y,step,r)+col(x0,y+step,suelo-step*0.6,step,r)+col(x1,y+step,suelo-step*0.6,step,r),(x0,x1,y)
def svg(W,H,paths,name=''):
    s=f'<svg layer-name="{name}" width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" style="position:absolute;left:0;top:0">'
    for d,fill in paths:
        if d: s+=f'<path d="{d}" fill="{fill}"/>'
    return s+'</svg>'
