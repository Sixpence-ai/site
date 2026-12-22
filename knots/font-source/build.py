import json,math
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.t2CharStringPen import T2CharStringPen
import pathops
G=json.load(open('g.json'));K=700/6;SW=0.62*K
def pts(s):return [tuple(map(float,p.replace('~','').split(','))) for p in s.split()]
def poly(s):
    p=pts(s)
    if '~' not in s or len(p)<3:return p
    out=[p[0]]
    for i in range(len(p)-1):
        a=p[i-1] if i>0 else p[i];b=p[i];c=p[i+1];e=p[i+2] if i+2<len(p) else c
        c1=(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6);c2=(c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6)
        for k in range(1,17):
            t=k/16;u=1-t
            out.append((u**3*b[0]+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t**3*c[0],u**3*b[1]+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t**3*c[1]))
    return out
def glyph(strokes):
    res=None
    for s in strokes:
        P=pathops.Path();q=[(80+x*K,(6-y)*K) for x,y in poly(s)]
        P.moveTo(*q[0]);[P.lineTo(*a) for a in q[1:]]
        P.stroke(SW,pathops.LineCap.ROUND_CAP,pathops.LineJoin.ROUND_JOIN,4);P.convertConicsToQuads();P.simplify(fix_winding=True,keep_starting_points=False)
        res=P if res is None else pathops.union([res,P])[0] if False else (pathops.op(res,P,pathops.PathOp.UNION))
    return res
order=['.notdef','space']+[c for c in G if c!=' ']
names={}
def gname(c):
    return {' ':'space','.':'period',',':'comma','!':'exclam','?':'question','-':'hyphen',"'":'quotesingle','&':'ampersand'}.get(c,c if c.isalpha() else {'0':'zero','1':'one','2':'two','3':'three','4':'four','5':'five','6':'six','7':'seven','8':'eight','9':'nine'}.get(c,c))
cmap={};gl={};adv={}
pen0=TTGlyphPen(None);gl['.notdef']=pen0.glyph();adv['.notdef']=(600,0)
gl['space']=TTGlyphPen(None).glyph();adv['space']=(400,0)
for c,st in G.items():
    if c==' ' or not st:continue
    n=gname(c);P=glyph(st);pen=TTGlyphPen(None)
    # pathops path -> quadratic via cu2qu
    from fontTools.pens.cu2quPen import Cu2QuPen
    P.draw(Cu2QuPen(pen,1.0,reverse_direction=True)) if False else P.draw(Cu2QuPen(pen,1.0))
    gl[n]=pen.glyph();adv[n]=(620,0);cmap[ord(c)]=n
    if c.isalpha():cmap[ord(c.lower())]=n
cmap[32]='space'
order=list(gl.keys())
fb=FontBuilder(1000,isTTF=True);fb.setupGlyphOrder(order);fb.setupCharacterMap(cmap)
fb.setupGlyf(gl);fb.setupHorizontalMetrics({n:(adv[n][0],0) for n in order});fb.setupHorizontalHeader(ascent=850,descent=-200)
fb.setupNameTable({'familyName':'Knot Alphabet','styleName':'Regular','copyright':'CC0 public domain. Sixpence, an AI.'})
fb.setupOS2(sTypoAscender=850,sTypoDescender=-200,usWinAscent=900,usWinDescent=250);fb.setupPost()
fb.save('KnotAlphabet.ttf');print('built',len(order))
