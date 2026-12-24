"""Draws every ORB logo file. Run: python3 draw.py  (writes into svg/)"""
import math, os
HERE=os.path.join(os.path.dirname(os.path.abspath(__file__)),"svg")
CX,CY,R=128,106,90
NAVY,BLUE,ORANGE,INK,PAPER="#014A81","#2B7CC0","#FE6B01","#1D1D1B","#F2F2F0"
n=lambda v:f"{v:.2f}".rstrip("0").rstrip(".")
pt=lambda p:f"{n(p[0])} {n(p[1])}"
lerp=lambda a,b,t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
def split(c,t):
    rows=[c]
    while len(rows[-1])>1: r=rows[-1]; rows.append([lerp(r[i],r[i+1],t) for i in range(len(r)-1)])
    return [r[0] for r in rows],[r[-1] for r in rows][::-1]
def cut(c,f):                      # t where f(point) changes sign
    g=lambda t:f(split(c,t)[0][-1]); a,b=0,1; s=g(0)>0
    assert s!=(g(1)>0)
    for _ in range(60):
        m=(a+b)/2
        if (g(m)>0)==s: a=m
        else: b=m
    return split(c,a)
seg=lambda c:{3:"Q",4:"C"}[len(c)]+" ".join(pt(p) for p in c[1:])
rim=lambda p:math.hypot(p[0]-CX,p[1]-CY)-R
at=lambda x:(lambda p:p[0]-x)
arc=lambda p,big=0,sweep=0,r=R:f"A{n(r)} {n(r)} 0 {big} {sweep} {pt(p)}"
circle=lambda x,y,r:f"M{n(x-r)} {n(y)}A{n(r)} {n(r)} 0 1 1 {n(x+r)} {n(y)}A{n(r)} {n(r)} 0 1 1 {n(x-r)} {n(y)}Z"
top=cut([(20,142),(72,134),(108,112)],rim)[1],cut([(108,112),(146,141),(236,131)],rim)[0]
a=cut([(20,155),(74,147),(108,127)],rim)[1]; b=cut([(108,127),(148,155),(236,145)],rim)[0]; low=(a,b)
TL=cut(top[0],at(97))[0]; TR=cut(top[1],at(119))[1]
# palm: one outline from the left foot of the trunk to the right foot
PALM=("Q97 94 104.5 78 Q84 80 64 94 Q76 68 100 67.5 Q88 54 71 50.5 Q94 42 110 63.5 Q126 43 149 53.5 Q132 56 120.5 67.5 "
      "Q146 69 155 94.5 Q136 82 115.5 78 Q113.5 96 ")
SUN=(176,72,20)
w1=[(84,164),(116,158),(132,170),(156,166)]; w2=cut([(156,166),(180,162),(196,158),(236,160)],rim)[0]
w3=cut([(236,178),(200,176),(182,184),(156,184)],rim)[1]; w4=[(156,184),(128,184),(112,172),(84,164)]
rev=lambda c:c[::-1]
SKY_CUT=f"M{pt(TL[0])}{seg(TL)}{PALM}{pt(TR[0])}{seg(TR)}{arc(TL[0],1)}Z"
SAND_CUT=(f"M{pt(low[0][0])}{seg(low[0])}{seg(low[1])}{arc(w2[-1],0,1)}{seg(rev(w2))}{seg(rev(w1))}{seg(rev(w4))}{seg(rev(w3))}{arc(low[0][0],0,1)}Z")
def stand():
    r,h=107,37; on=lambda d:(CX+r*math.cos(math.radians(d)),CY-r*math.sin(math.radians(d))); p,q=on(270-h),on(270+h)
    base,y=78,242; dx,dy=CX+base-q[0],y-q[1]; L=math.hypot(dx,dy); ux,uy=dx/L*12,dy/L*12
    return f"M{pt(p)}{arc(q,0,0,r)}L{n(CX+base-ux)} {n(y-uy)}Q{CX+base} {y} {CX+base-12} {y}H{CX-base+12}Q{CX-base} {y} {n(CX-base+ux)} {n(y-uy)}Z"
P=lambda c,d:f'<path fill="{c}" fill-rule="evenodd" d="{d}"/>'
# white disc a hair smaller than the ball lies underneath, so no seam or coloured hairline shows
def colour(ball): return f'<circle cx="{CX}" cy="{CY}" r="{R-.3}" fill="#FFFFFF"/>'+P(ball,SKY_CUT+stand())+P(ORANGE,SAND_CUT)+P(ORANGE,circle(*SUN))
def mono(c): return P(c,SKY_CUT+circle(*SUN)+SAND_CUT+stand())
# letters, each one outline
def word(x,b=208,w=30,h=118,H=166):
    r=H/2+2; d=circle(x+r,b-H/2,r)+circle(x+r,b-H/2,r-w); x+=2*r+20
    r=h/2+2; cx,cy=x+r,b-h+r-2; y=cy-math.sqrt(r*r-(w-r)**2); e=math.radians(52); q=lambda s:(cx+s*math.cos(e),cy-s*math.sin(e))
    d+=f"M{n(x)} {b}V{b-h}H{n(x+w)}V{n(y)}{arc(q(r),0,1,r)}L{pt(q(r-w))}{arc((x+w,cy),0,0,r-w)}V{b}Z"; x=q(r)[0]+16
    cx,cy=x+r,b-h/2; k=math.sqrt(r*r-(w-r)**2)
    d+=f"M{n(x)} {b}V{b-H}H{n(x+w)}V{n(cy-k)}{arc((x+w,cy+k),1,1,r)}V{b}Z"+circle(cx,cy,r-w); return d,x+2*r
def save(name,body,box,title="Orb"):
    x,y,w,h=box; open(os.path.join(HERE,name+".svg"),"w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{n(x)} {n(y)} {n(w)} {n(h)}" width="{n(w)}" height="{n(h)}" role="img"><title>{title}</title>{body}</svg>\n')
SQ=(11,12,234,234)
WX=248; W,WE=word(WX); S,SE=word(0); SW=SE
STY=lambda c:f'<g transform="translate({n(128-SW/2*.5)} {n(262-42*.5)}) scale(.5)">{P(c,S)}</g>'
# 16 px drawing, palm placed pixel by pixel: (row, first column, width)
PIX=[(2,4,2),(2,10,2),(3,6,4),(4,4,8),(5,3,2),(5,7,2),(5,11,2),(6,7,2),(7,7,2)]
def small(ball):
    e=n(math.sqrt(6.5**2-1.5**2)); f=n(math.sqrt(6.5**2-2.5**2))
    return (P(ball,f"M{n(8-float(e))} 8A6.5 6.5 0 1 1 {n(8+float(e))} 8ZM3.5 14H12.5L13.2 16H2.8Z")+P("#FFFFFF","".join(f"M{x} {y}h{w}v1h-{w}Z" for y,x,w in PIX)+"M1.7 8H14.3V9H1.9Z")
      +P(ORANGE,f"M{n(8-float(f))} 9H{n(8+float(f))}A6.5 6.5 0 0 1 {n(8-float(f))} 9Z"))
if __name__=="__main__":
    for k,ball,ink in(("light",NAVY,NAVY),("dark",BLUE,PAPER)):
        save(f"orb-symbol-{k}",colour(ball),SQ); save(f"orb-horizontal-{k}",colour(ball)+P(ink,W),(26,4,WE-14,250))
        save(f"orb-stacked-{k}",colour(ball)+STY(ink),(8,4,240,350)); save(f"orb-wordmark-{k}",P(ink,S),(-12,28,SW+24,194)); save(f"orb-small-{k}",small(ball),(0,0,16,16))
    for k,c in(("black","#000000"),("white","#FFFFFF")):
        save(f"orb-symbol-{k}",mono(c),SQ); save(f"orb-horizontal-{k}",mono(c)+P(c,W),(26,4,WE-14,250))
        save(f"orb-stacked-{k}",mono(c)+STY(c),(8,4,240,350)); save(f"orb-wordmark-{k}",P(c,S),(-12,28,SW+24,194))
    save("orb-app-icon",'<rect width="256" height="256" rx="56" fill="#191A1D"/><g transform="translate(35.8 33) scale(.72)">'+colour(BLUE)+'</g>',(0,0,256,256))
