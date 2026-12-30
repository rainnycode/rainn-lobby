#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <algorithm>
#include <functional>
#include <array>
#include <initializer_list>
using namespace std; typedef float F;
struct V{F x,y,z;V(F a=0):x(a),y(a),z(a){}V(F a,F b,F c):x(a),y(b),z(c){}};
V operator+(V a,V b){return V(a.x+b.x,a.y+b.y,a.z+b.z);}V operator-(V a,V b){return V(a.x-b.x,a.y-b.y,a.z-b.z);}V operator*(V a,V b){return V(a.x*b.x,a.y*b.y,a.z*b.z);}V operator*(V a,F b){return V(a.x*b,a.y*b,a.z*b);}
F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}F len(V a){return sqrtf(dot(a,a));}V norm(V a){return a*(1/len(a));}V cross(V a,V b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
F cl(F x,F a=0,F b=1){return x<a?a:x>b?b:x;}F mx(F a,F b,F t){return a+(b-a)*t;}V mx(V a,V b,F t){return a+(b-a)*t;}F ss(F a,F b,F x){F t=cl((x-a)/(b-a));return t*t*(3-2*t);}
F smin(F a,F b,F k){F h=max(k-fabsf(a-b),0.f)/k;return min(a,b)-h*h*k*.25f;}F smax(F a,F b,F k){return -smin(-a,-b,k);}
F sph(V p,V c,F r){return len(p-c)-r;}
F ell(V p,V c,V r){p=p-c;V a(p.x/r.x,p.y/r.y,p.z/r.z),b(a.x/r.x,a.y/r.y,a.z/r.z);F k=len(a),q=len(b);return q<1e-5f?-min(r.x,min(r.y,r.z)):k*(k-1)/q;}
F cap(V p,V a,V b,F ra,F rb){V pa=p-a,ba=b-a;F h=cl(dot(pa,ba)/dot(ba,ba));return len(pa-ba*h)-mx(ra,rb,h);}
V rx(V p,F a){F c=cosf(a),s=sinf(a);return V(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}V ry(V p,F a){F c=cosf(a),s=sinf(a);return V(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}V rz(V p,F a){F c=cosf(a),s=sinf(a);return V(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
F tor(V p,F R,F r,F fy){F q=sqrtf(p.x*p.x+p.z*p.z)-R;return sqrtf(q*q+p.y*p.y*fy)-r;}
F box(V p,V b,F r){V q(fabsf(p.x)-b.x,fabsf(p.y)-b.y,fabsf(p.z)-b.z);return len(V(max(q.x,0.f),max(q.y,0.f),max(q.z,0.f)))+min(max(q.x,max(q.y,q.z)),0.f)-r;}
// espina tallada en planos: seccion de n lados, curva
F spike(V p,V a,V b,V bend,F r,int n,F rot){V ba=b-a;F L2=dot(ba,ba);F h=cl(dot(p-a,ba)/L2,0,1);V c=a+ba*h+bend*(h*(1-h)*4);V d=p-c;V w=norm(ba),u=norm(cross(w,fabsf(w.y)<.9f?V(0,1,0):V(1,0,0))),v=cross(w,u);
 F x=dot(d,u),y=dot(d,v),z=dot(d,w);F an=atan2f(y,x)+rot,s=6.28318f/n;an=an-s*roundf(an/s);F rr=sqrtf(x*x+y*y)*cosf(an);F t=r*(1-powf(h,1.35f))+.004f;return (h<=0?max(rr-t,-z-r*.9f):rr-t+max(z,0.f)*.9f)*.66f;}
struct H{F d;int m;};
void U(H&h,F d,int m){if(d<h.d){h.d=d;h.m=m;}}
int WHO=0;
enum{SK=1,WRAP,GLS,HAIR,TOP,PANT,SHOE,SOLE,BELT,GOLD,LIQ,FLOOR,GLOW,NAIL};
F hand(V p,V c,V dir,V up,F s,int fist){V f=norm(dir),u=norm(up-f*dot(up,f)),r=cross(u,f);V q=p-c;q=V(dot(q,r),dot(q,u),dot(q,f))*(1/s);
 F d=ell(q,V(0,0,.02f),V(.17f,.15f,.16f));
 if(fist){for(int i=0;i<4;i++){F x=-.125f+i*.083f;d=smin(d,cap(q,V(x,.08f,.12f),V(x,-.07f,.15f),.062f,.056f),.035f);}d=smin(d,cap(q,V(-.15f,-.06f,.05f),V(.0f,-.075f,.2f),.06f,.052f),.03f);}
 else{for(int i=0;i<4;i++){F x=-.13f+i*.087f,a=(i-1.5f)*.13f;F L=i==0||i==3?.2f:.27f;V b(x+a*.6f,.03f,.12f+L*.55f),e(x+a*1.1f,-.03f,.12f+L);d=smin(d,cap(q,V(x,0,.08f),b,.058f,.054f),.05f);d=smin(d,cap(q,b,e,.054f,.046f),.02f);}
  d=smin(d,cap(q,V(-.12f,.0f,.0f),V(-.27f,.03f,.14f),.06f,.05f),.06f);}
 return d*s;}
V bez(V a,V b,V c,V d,F t){F u=1-t;return a*(u*u*u)+b*(3*u*u*t)+c*(3*u*t*t)+d*(t*t*t);}
struct Tube{vector<V>p;vector<F>r;};
Tube mk(V a,V b,V c,V d,F r,int n,F p0,F p1){Tube t;for(int i=0;i<=n;i++){F u=(F)i/n;t.p.push_back(bez(a,b,c,d,u));t.r.push_back(r*powf(max(sinf(3.14159f*powf(u,p0)),0.f),p1)+.006f);}return t;}
F tube(const Tube&t,V p,F k){F d=9;for(size_t i=0;i+1<t.p.size();i++)d=min(d,cap(p,t.p[i],t.p[i+1],t.r[i],t.r[i+1]));return d;}
vector<Tube>LQ;vector<array<F,4>>DR;
F ripple(V p,V c,F f,F a){return a*sinf(f*len(p-c));}
H rainn(V p){H h{9,0};
 // cabeza
 V c(0,2.70f,.08f);V q=(p-c)*(1/1.2f);q=rx(q,-.17f);q=ry(q,-.12f);
 F hd=ell(q,V(0,.0f,0),V(.50f,.45f,.47f));hd=smin(hd,ell(q,V(0,-.27f,.13f),V(.27f,.22f,.27f)),.2f);
 F ear=smax(ell(q,V(.5f,-.07f,-.02f),V(.07f,.14f,.11f)),-ell(q,V(.57f,-.07f,.03f),V(.05f,.08f,.06f)),.03f);ear=min(ear,smax(ell(q,V(-.5f,-.07f,-.02f),V(.07f,.14f,.11f)),-ell(q,V(-.57f,-.07f,.03f),V(.05f,.08f,.06f)),.03f));
 hd=smin(hd,ear,.04f);F nose=cap(q,V(0,-.1f,.42f),V(0,-.165f,.475f),.03f,.036f);hd=smin(hd,nose,.09f);
 F mouth=ell(q,V(.02f,-.335f,.40f),V(.075f,.012f,.06f));hd=smax(hd,-mouth,.025f);U(h,hd,SK);
 // lentes envolventes: una sola pieza
 {V g=q-V(0,-.015f,.02f);F s=fabsf(ell(g,V(0,0,0),V(.525f,.47f,.505f)))-.022f;F lim=.115f-.05f*ss(.12f,.55f,fabsf(g.x))-.02f*(1-ss(0,.07f,fabsf(g.x)))*(g.y<0);F y=g.y-.05f*fabsf(g.x);F b=smax(s,fabsf(y)-lim,.03f);b=smax(b,-g.z-.02f,.02f);U(h,b*.85f,GLS);}
 U(h,box(rz(q-V(.545f,-.21f,.03f),.78f),V(.022f,.022f,.022f),.006f),GOLD);U(h,box(rz(q-V(-.545f,-.21f,.03f),.78f),V(.022f,.022f,.022f),.006f),GOLD);
 // panuelo = nube enrollada
 {F w=ell(q,V(0,.27f,-.04f),V(.53f,.37f,.52f));
  w=ell(q,V(0,.20f,-.05f),V(.545f,.385f,.535f));
  {// vueltas de tela en diagonal que se cruzan al frente
   F yy=q.y-.17f,g=9;F k1=yy+.30f*q.x-.10f*q.z,k2=yy-.34f*q.x-.06f*q.z;
   F top=ss(.50f,.30f,yy);auto gr=[&](F k,F w0){F a=fabsf(k)/w0;return a<1?(1-a)*(1-a):0;};
   F f1=max(gr(k1-.02f,.05f),max(gr(k1-.15f,.055f),gr(k1-.29f,.06f)))*ss(.10f,-.06f,k2-.10f-.0f*g);
   F f2=max(gr(k2-.10f,.055f),max(gr(k2-.23f,.055f),gr(k2-.35f,.05f)));
   w+=.034f*max(f1,f2)*top;w-=.022f*ss(.0f,.12f,k2-.10f)*top;}
  {V a=rx(q-V(0,.075f,-.02f),.10f);w=smin(w,tor(a,.455f,.085f,1.f),.05f);}
  w=smin(w,sph(q,V(-.34f,.30f,-.42f),.2f),.06f);w=smin(w,sph(q,V(-.55f,.20f,-.5f),.15f),.06f);w=smin(w,sph(q,V(-.42f,.06f,-.52f),.15f),.05f);w=smin(w,cap(q,V(-.6f,.12f,-.52f),V(-.86f,-.12f,-.5f),.12f,.075f),.08f);w=smin(w,cap(q,V(-.86f,-.12f,-.5f),V(-.93f,-.40f,-.44f),.075f,.03f),.05f);w=smax(w,-(q.y-.045f+.05f*q.z*-1),.05f);
  F tail=smin(cap(q,V(-.6f,.12f,-.52f),V(-.88f,-.12f,-.5f),.12f,.08f),cap(q,V(-.88f,-.12f,-.5f),V(-.95f,-.44f,-.42f),.08f,.03f),.06f);w=smin(w,tail,.08f);U(h,w,WRAP);}
 // rizos tallados
 {static V cs[]={V(-.42f,-.08f,-.26f),V(-.3f,-.2f,-.38f),V(-.1f,-.25f,-.45f),V(.12f,-.25f,-.45f),V(.32f,-.2f,-.36f),V(.44f,-.1f,-.24f),V(-.2f,-.36f,-.36f),V(.05f,-.4f,-.38f),V(.24f,-.35f,-.33f),V(.5f,.0f,-.16f),V(-.5f,.0f,-.16f)};F d=9;int i=0;for(V&k:cs){V e=k+V(k.x*.35f,-.17f,-.07f);d=min(d,spike(q,k,e,V(.05f*((i%2)*2-1),.02f,-.06f),.155f,5,i*.7f));i++;}U(h,d,HAIR);}
 h.d*=1.2f;U(h,cap(p,V(0,2.0f,0),V(0,2.4f,.03f),.15f,.14f),SK);
 // torso
 F t=cap(p,V(0,1.32f,0),V(0,1.88f,.01f),.245f,.285f);t=smin(t,cap(p,V(-.27f,1.95f,0),V(.27f,1.95f,0),.17f,.17f),.14f);
 V eL(-.78f,1.62f,.22f),hL(-.55f,2.02f,.68f),eR(.74f,1.50f,.02f),hR(.98f,1.42f,.62f);
 F s=cap(p,V(-.36f,1.95f,0),eL,.15f,.155f);s=smin(s,cap(p,eL,mx(eL,hL,.8f),.155f,.185f),.08f);F s2=cap(p,V(.36f,1.95f,0),eR,.15f,.155f);s2=smin(s2,cap(p,eR,mx(eR,hR,.8f),.155f,.185f),.08f);
 t=smin(t,min(s,s2),.09f);t=smax(t,-cap(p,mx(eL,hL,.95f),mx(eL,hL,1.4f),.15f,.2f),.03f);t=smax(t,-cap(p,mx(eR,hR,.95f),mx(eR,hR,1.4f),.15f,.2f),.03f);t=smax(t,-ell(p,V(0,2.2f,.08f),V(.19f,.12f,.2f)),.03f);
 t+=.008f*sinf(18*(p.y+.35f*fabsf(p.x)+.2f*p.z))*ss(1.75f,1.4f,p.y);
 {F sl=max(fabsf(p.x)-.012f,fabsf(p.y-1.93f)-.12f);if(p.z>0)t=smax(t,-max(sl,-(t+.02f)),.012f);}U(h,t*.9f,TOP);
 for(int i=0;i<3;i++)U(h,sph(p,V(.045f,2.0f-i*.075f,.285f-i*.002f),.02f),GOLD);
 U(h,hand(p,hL,norm(V(.25f,.55f,.75f)),V(-.2f,.7f,-.6f),1.12f,1),SK);U(h,hand(p,hR,norm(V(.28f,.82f,.50f)),V(0,.5f,-.85f),1.15f,0),SK);
 // reloj y pulsera
 {V w=mx(eR,hR,.84f);V d=norm(hR-eR);V r=p-w;F z=dot(r,d);F rr=len(r-d*z);U(h,sqrtf(powf(max(fabsf(rr-.185f),0.f),2)+powf(max(fabsf(z)-.03f,0.f),2))-.02f,NAIL);w=mx(eL,hL,.84f);d=norm(hL-eL);r=p-w;z=dot(r,d);rr=len(r-d*z);U(h,sqrtf((rr-.187f)*(rr-.187f)+z*z)-.022f,GLOW);}
 // pantalon enorme que cae como agua
 {V kL(-.52f,.80f,.24f),aL(-.72f,.26f,.02f),kR(.50f,.80f,.18f),aR(.80f,.26f,.10f);
  F l=smin(cap(p,V(-.17f,1.22f,0),kL,.27f,.31f),cap(p,kL,aL,.31f,.43f),.12f),r=smin(cap(p,V(.17f,1.22f,0),kR,.27f,.31f),cap(p,kR,aR,.31f,.43f),.12f);
  auto fold=[&](V a,F s){V d=p-a;F an=atan2f(d.x,d.z);return .034f*sinf(an*5+s+3*p.y)*ss(1.05f,.3f,p.y)+.024f*sinf(15*p.y+2.2f*an+s)*ss(.95f,.6f,p.y);};
  l+=fold(aL,0);r+=fold(aR,1.7f);F hem=-(p.y-.17f+.0f);l=smax(l,hem,.06f);r=smax(r,hem,.06f);
  F pn=smin(l,r,.07f);pn=smin(pn,ell(p,V(0,1.24f,0),V(.29f,.17f,.25f)),.1f);
  // el ruedo gotea
  for(int k=0;k<2;k++){V a=k?aR:aL;for(int i=0;i<7;i++){F an=i*.9f+k*.5f;F R=.40f;F L=.05f+.10f*fabsf(sinf(i*2.3f+k));V b=a+V(sinf(an)*R,-.05f,cosf(an)*R);b.y=.22f;V e=b;e.y=.22f-L;pn=smin(pn,cap(p,b,e,.05f,.032f),.07f);}}
  U(h,pn*.82f,PANT);
  for(int k=0;k<2;k++){V a=k?aR:aL;F sg=k?1:-1;V z=ry(p-V(a.x+sg*.05f,0,a.z+.2f),-sg*.5f);F sh=smin(ell(z,V(0,.13f,.2f),V(.2f,.15f,.3f)),ell(z,V(0,.16f,-.1f),V(.18f,.17f,.22f)),.1f);sh=smax(sh,-(z.y-.055f),.02f);U(h,sh,SHOE);F so=max(ell(V(z.x,0,z.z),V(0,0,.08f),V(.225f,.2f,.43f)),fabsf(z.y-.035f)-.03f)-.012f;U(h,so*.8f,SOLE);}}
 {V b=rz(p-V(0,1.375f,0),.03f);F rr=sqrtf(b.x*b.x*.88f+b.z*b.z*1.12f);F d=sqrtf(powf(max(fabsf(rr-.262f)-.012f,0.f),2)+powf(max(fabsf(b.y)-.042f,0.f),2))-.014f;U(h,d*.85f,BELT);V g=b-V(0,0,.268f);F bk=max(box(g,V(.075f,.06f,.012f),.012f),-box(g,V(.042f,.03f,.05f),.006f));U(h,bk,GOLD);}
 return h;}
H jd(V p){H h{9,0};
 V c(0,2.60f,.16f);V q=p-c;q=rx(q,-.16f);q=rz(q,-.06f);
 F hd=ell(q,V(0,0,0),V(.43f,.41f,.42f));F jaw=box(q-V(0,-.24f,.12f),V(.17f,.08f,.13f),.12f);hd=smin(hd,jaw,.14f);hd=smin(hd,cap(q,V(-.2f,.08f,.35f),V(-.03f,.02f,.41f),.06f,.05f),.06f);hd=smin(hd,cap(q,V(.2f,.08f,.35f),V(.03f,.02f,.41f),.06f,.05f),.06f);
 F ear=min(spike(q,V(.38f,-.05f,-.02f),V(.66f,.14f,-.12f),V(0,-.03f,0),.1f,6,0),spike(q,V(-.38f,-.05f,-.02f),V(-.66f,.14f,-.12f),V(0,-.03f,0),.1f,6,0));hd=smin(hd,ear,.05f);hd=smin(hd,cap(q,V(0,-.05f,.4f),V(0,-.115f,.435f),.03f,.036f),.08f);
 F mo=ell(q-V(0,0,0),V(.03f,-.255f,.37f),V(.15f,.045f+.0f,.1f));V qm=q;qm.y-=1.5f*q.x*q.x+.10f*q.x;mo=ell(qm,V(.05f,-.25f,.37f),V(.18f,.062f,.12f));F h0=hd;hd=smax(hd,-mo,.015f);U(h,hd,SK);
 {F gt=.007f*ss(.007f,.0f,fabsf(fmodf(fabsf(q.x-.05f)+.029f,.058f)-.029f))*0+.010f*ss(.008f,0,fabsf(fmodf(q.x+1.f,.056f)-.028f));F tt=max(h0+.028f+gt,mo+.002f);U(h,tt*.8f,NAIL);}
 // ojos: cortes que brillan
 for(int s=-1;s<=1;s+=2){V e=q-V(s*.17f,-.0f,.385f);e=rz(e,s*-.42f);e=ry(e,-s*.4f);F ey=ell(e,V(0,0,0),V(.1f,.042f,.05f));ey=smax(ey,e.y-.018f,.01f);U(h,ey,GLOW);}
 // pelo = humo tallado que se prende
 {F d=ell(q,V(0,.13f,-.07f),V(.44f,.35f,.42f));d=smax(d,q.z*.8f-q.y*.55f-.12f,.03f);
  static F s[][8]={{-.02f,.36f,.18f,.10f,1.02f,.16f,.2f,.1f},{-.22f,.3f,.16f,-.34f,.86f,.22f,.18f,-.08f},{.22f,.3f,.14f,.46f,.78f,.18f,.18f,.1f},{-.33f,.18f,.02f,-.72f,.58f,.0f,.17f,-.1f},{.34f,.18f,-.02f,.76f,.46f,-.06f,.17f,.1f},{0,.34f,-.12f,-.12f,1.12f,-.24f,.22f,-.1f},{.2f,.28f,-.2f,.42f,.92f,-.42f,.2f,.1f},{-.22f,.28f,-.2f,-.52f,.84f,-.38f,.2f,-.1f},{-.36f,.0f,-.16f,-.72f,.12f,-.3f,.14f,-.06f},{.36f,.0f,-.18f,.72f,.06f,-.36f,.14f,.06f},{0,.1f,-.36f,.04f,.3f,-.92f,.22f,0}};
  int i=0;for(auto&k:s){d=min(d,spike(q,V(k[0],k[1],k[2]),V(k[3],k[4],k[5]),V(k[7],.05f,-.04f),k[6],5,i*.6f));i++;}U(h,d,HAIR);}
 U(h,cap(p,V(0,1.95f,.02f),V(0,2.35f,.1f),.24f,.19f),SK);
 // torso ancho
 F t=ell(p,V(0,1.80f,.04f),V(.52f,.37f,.34f));t=smin(t,cap(p,V(0,1.2f,0),V(0,1.55f,.02f),.27f,.29f),.16f);t=smin(t,cap(p,V(-.48f,1.98f,0),V(.48f,1.98f,0),.19f,.19f),.14f);F sk=t+.016f;
 V sL(-.58f,1.98f,0),eL(-1.02f,1.62f,.18f),hL(-.80f,1.38f,.78f),sR(.58f,1.98f,0),eR(1.08f,1.86f,.02f),hR(1.10f,2.36f,.46f);
 F aL=smin(cap(p,sL,eL,.215f,.18f),cap(p,eL,hL,.18f,.225f),.08f),aR=smin(cap(p,sR,eR,.215f,.18f),cap(p,eR,hR,.18f,.225f),.08f);
 // camisa del mono abierta en V y manga rota
 F ve=(p.z>0?fabsf(p.x)*.92f-(p.y-1.45f)*.62f:9);F jk=smax(t,-ve*.8f,.02f);F mL=smax(cap(p,sL,eL,.25f,.225f),dot(p-mx(sL,eL,.62f),norm(eL-sL))+.035f*sinf(9*atan2f(p.z,p.y-1.8f)),.02f),mR=smax(cap(p,sR,eR,.25f,.225f),dot(p-mx(sR,eR,.62f),norm(eR-sR))+.035f*sinf(9*atan2f(p.z,p.y-1.9f)),.02f);jk=smin(jk,min(mL,mR),.07f);
 U(h,jk*.8f,TOP);F pec=smin(sk,ell(p,V(-.16f,1.87f,.27f),V(.19f,.13f,.075f)),.09f);pec=smin(pec,ell(p,V(.16f,1.87f,.27f),V(.19f,.13f,.075f)),.09f);for(int i=0;i<2;i++)for(int s=-1;s<=1;s+=2)pec=smin(pec,ell(p,V(s*.07f,1.66f-i*.11f,.285f-.012f*i),V(.07f,.052f,.03f)),.05f);U(h,pec,SK);
 // solapas
 for(int s=-1;s<=1;s+=2){F d=cap(p,V(s*.03f,1.47f,.30f),V(s*.36f,2.06f,.27f),.035f,.075f);U(h,d,TOP);}
 U(h,min(aL,aR),SK);U(h,hand(p,hL,norm(V(.35f,-.12f,.92f)),V(-.5f,.8f,0),1.75f,1),SK);U(h,hand(p,hR,norm(V(-.1f,.75f,.65f)),V(0,.5f,-.8f),1.75f,1),SK);
 // vendas
 {auto wr=[&](V a,V b){V d=norm(b-a);V r=p-a;F z=dot(r,d),L=len(b-a);F rr=len(r-d*z);F R=mx(.18f,.225f,cl(z/L))+.018f;F f=max(rr-R-.012f*fabsf(sinf(z*34+atan2f(r.x,r.y)*.5f)),max(-(z-L*.38f),z-L*.80f));return f*.8f;};U(h,wr(eL,hL),WRAP);U(h,wr(eR,hR),WRAP);}
 {V kL(-.55f,.78f,.26f),aL(-.82f,.24f,.0f),kR(.55f,.78f,.16f),aR(.86f,.24f,-.02f);
  F l=smin(cap(p,V(-.2f,1.2f,0),kL,.29f,.29f),cap(p,kL,aL,.29f,.27f),.1f),r=smin(cap(p,V(.2f,1.2f,0),kR,.29f,.29f),cap(p,kR,aR,.29f,.27f),.1f);
  l+=.026f*sinf(17*p.y+4*p.x)*ss(1.1f,.5f,p.y);r+=.026f*sinf(17*p.y-4*p.x)*ss(1.1f,.5f,p.y);F pn=smin(l,r,.08f);pn=smin(pn,ell(p,V(0,1.22f,0),V(.33f,.2f,.28f)),.1f);pn=smax(pn,-(p.y-.27f+.02f*sinf(20*p.x)),.04f);U(h,pn*.85f,PANT);
  for(int k=0;k<2;k++){V a=k?aR:aL;F sg=k?1:-1;V z=ry(p-V(a.x+sg*.03f,0,a.z+.14f),-sg*.45f);F sh=smin(ell(z,V(0,.18f,.26f),V(.26f,.2f,.32f)),cap(z,V(0,.18f,-.08f),V(0,.38f,-.1f),.22f,.25f),.1f);sh=smax(sh,-(z.y-.07f),.02f);sh=smax(sh,z.y-.42f,.03f);U(h,sh,SHOE);F so=max(ell(V(z.x,0,z.z),V(0,0,.1f),V(.285f,.2f,.5f)),fabsf(z.y-.045f)-.04f)-.012f;U(h,so*.8f,SOLE);}}
 {F rr=sqrtf(p.x*p.x*.8f+p.z*p.z*1.15f),y=p.y-1.36f;F d=sqrtf(powf(max(fabsf(rr-.285f)-.012f,0.f),2)+powf(max(fabsf(y)-.065f,0.f),2))-.016f;U(h,d*.8f,BELT);V g=p-V(0,1.36f,.305f);F bk=max(box(g,V(.13f,.085f,.015f),.016f),-box(g,V(.085f,.045f,.06f),.006f));U(h,bk,NAIL);}
 return h;}
F ANG=0;
H scene(V p,bool full=true){V b=ry(p,ANG);H h{9,0};F bd=len(p-V(0,1.75f,0))-2.3f;if(bd>.4f)h.d=bd;else h=WHO?jd(b):rainn(b);
 F l=9;for(auto&t:LQ)l=smin(l,tube(t,p,.05f),.12f);for(auto&d:DR)l=smin(l,ell(p,V(d[0],d[1],d[2]),V(d[3],d[3]*1.25f,d[3])),.09f);l+=.012f*sinf(7*p.x+3*p.y)*sinf(6*p.y+4*p.z);U(h,l*.85f,LIQ);
 U(h,p.y,FLOOR);return h;}
V hex(int c){auto g=[](F v){return powf(v/255,2.2f);};return V(g(c>>16&255),g(c>>8&255),g(c&255));}
F hsh(int x,int y){unsigned n=x*374761393u+y*668265263u;n=(n^(n>>13))*1274126177u;return ((n^(n>>16))&65535)/65535.f;}
int main(int ac,char**av){WHO=atoi(av[1]);int W=atoi(av[2]),HH=atoi(av[3]),AA=atoi(av[4]);F rot=ac>6?atof(av[6]):(WHO?.42f:-.42f);ANG=-rot;
 V BG=WHO?hex(0xff4a1c):hex(0x1f6bff),BG2=WHO?hex(0xd81e12):hex(0x0b3fe0),BN=WHO?hex(0xff5a1e):hex(0x2a7bff);
 if(!WHO){LQ.push_back(mk(V(-1.5f,.35f,.6f),V(-2.6f,1.5f,-.3f),V(-1.2f,3.9f,-1.2f),V(1.4f,3.1f,-.9f),.30f,70,1.15f,.8f));LQ.push_back(mk(V(1.65f,2.9f,-.5f),V(2.3f,2.0f,-.2f),V(1.9f,.9f,.5f),V(.9f,.12f,1.0f),.15f,44,.8f,.8f));LQ.push_back(mk(V(-1.75f,2.5f,-.4f),V(-1.9f,3.1f,-.5f),V(-1.5f,3.5f,-.6f),V(-.9f,3.75f,-.7f),.11f,36,.9f,.8f));
  for(auto d:initializer_list<array<F,4>>{{1.75f,3.25f,-.6f,.11f},{1.95f,2.9f,-.5f,.05f},{-2.0f,.75f,.4f,.08f},{-1.55f,1.0f,.7f,.05f},{1.45f,.55f,.9f,.06f},{.4f,3.75f,-.8f,.07f},{-1.05f,1.72f,.0f,.035f}})DR.push_back(d);}
 else{LQ.push_back(mk(V(1.35f,2.2f,.5f),V(2.5f,2.9f,.1f),V(1.6f,4.4f,-.9f),V(-.7f,3.75f,-.9f),.30f,70,.7f,.85f));LQ.push_back(mk(V(-1.1f,1.15f,.8f),V(-2.2f,1.0f,.5f),V(-2.3f,2.3f,-.4f),V(-1.65f,3.2f,-.7f),.22f,50,.65f,.9f));LQ.push_back(mk(V(1.7f,.25f,.3f),V(2.2f,.7f,.1f),V(1.7f,1.2f,-.2f),V(1.95f,1.75f,-.3f),.13f,36,.6f,.9f));
  for(auto d:initializer_list<array<F,4>>{{-1.2f,3.6f,-.7f,.09f},{-1.75f,3.5f,-.6f,.06f},{2.05f,2.1f,-.2f,.07f},{-1.95f,.7f,.4f,.06f},{1.95f,3.6f,-.6f,.05f}})DR.push_back(d);}
 V ro(0,1.55f,9.2f),ta(0,1.78f,0);ro.y=1.15f;V f=norm(ta-ro),r=norm(cross(f,V(0,1,0))),u=cross(r,f);F fov=.255f;
 V L=norm(V(WHO?-.5f:.55f,.85f,.75f)),L2=norm(V(WHO?.9f:-.9f,.15f,-.35f));
 vector<unsigned char>im(W*HH*3);
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<HH;y++)for(int x=0;x<W;x++){V acc;for(int s=0;s<AA*AA;s++){F px=(x+(s%AA+.5f)/AA-.5f*W)/(.5f*HH),py=-(y+(s/AA+.5f)/AA-.5f*HH)/(.5f*HH);V rd=norm(f+r*(px*fov)+u*(py*fov));
  F gr=len(V(px+(WHO?-.25f:.25f),py-.2f,0));V bg=mx(BG,BG2,cl(gr*.62f));V col=bg;F t=5.5f;H h{9,0};bool hit=false;for(int i=0;i<260&&t<16;i++){V p=ro+rd*t;h=scene(p);if(h.d<.0007f){hit=true;break;}t+=h.d*.85f;}
  if(hit){V p=ro+rd*t;V n;{F e=h.m==LIQ?.03f:.0012f;V a(1,-1,-1),b(-1,-1,1),c(-1,1,-1),d(1,1,1);n=norm(a*scene(p+a*e).d+b*scene(p+b*e).d+c*scene(p+c*e).d+d*scene(p+d*e).d);}
   V o=p+n*.006f;auto shd=[&](V l,F k){F q=1,z=.02f;for(int i=0;i<56&&z<3.5f;i++){F d=scene(o+l*z).d;q=min(q,k*d/z);z+=cl(d,.015f,.16f);if(q<.004f)break;}q=cl(q);return q*q*(3-2*q);};
   F sh=shd(L,7),ao=0,sc=1;for(int i=1;i<=6;i++){F z=.045f*i*i*.55f;ao+=(z-scene(p+n*z).d)*sc;sc*=.72f;}ao=cl(1-1.15f*ao);
   V b=ry(p,ANG);V al,em(0);F sp=.25f,gl=40,sss=0;int m=h.m;
   if(m==FLOOR){F fl=ss(16,7,len(p));F q=mx(1,.42f+.58f*sh,fl*.9f)*mx(1,.45f+.55f*ao,fl);col=mx(bg*q,bg,ss(3.2f,6.5f,len(p)));F rf=ss(2.6f,.6f,len(V(p.x,0,p.z)));col=col+BN*(.05f*rf);acc=acc+col;continue;}
   if(WHO==0)switch(m){case SK:al=hex(0xc07a50);sss=.35f;break;case WRAP:al=hex(0xcfd6e2);sss=.3f;sp=.12f;gl=14;break;case GLS:al=hex(0x07080c);sp=1.6f;gl=180;{V q=(b-V(0,2.70f,.08f))*(1/1.2f);q=rx(q,-.17f);q=ry(q,-.12f);F X=q.x+.205f,Y=q.y+.005f;F R=sqrtf(X*X+Y*Y);F w=.0075f;F g=max(1-ss(w,w+.004f,fabsf(R-.058f)),1-ss(w,w+.004f,fabsf(R-.028f)));if((fabsf(X)<w&&fabsf(Y)>.018f&&fabsf(Y)<.082f)||(fabsf(Y)<w&&fabsf(X)>.018f&&fabsf(X)<.082f))g=1;if(q.z>0)em=hex(0xff1f30)*(g*1.7f);}break;
    case HAIR:al=hex(0x17110f);sp=.5f;gl=26;break;case TOP:al=hex(0x9aa3b4);sp=.1f;gl=12;break;case PANT:{F w=ss(.75f,.16f,p.y);al=mx(hex(0x141826),hex(0x1d5cff),w);sp=.14f+1.1f*w;gl=mx(12,110,w);em=hex(0x1a55ff)*(w*w*.35f);}break;case SHOE:al=hex(0x4a2413);sp=.9f;gl=70;break;case SOLE:al=hex(0x1b0f0a);break;case BELT:al=hex(0x0a0a0c);sp=.8f;gl=60;break;case GOLD:al=hex(0xe0a63a);sp=2;gl=60;break;case LIQ:al=hex(0xdcebff);sss=.4f;sp=.9f;gl=90;break;case GLOW:al=hex(0xd01020);break;default:al=hex(0xc9d2dd);sp=1.6f;gl=60;}
   else switch(m){case SK:{al=hex(0xd8141c);sss=.4f;sp=.45f;F k=max(ss(.42f,.06f,len(b-V(-.72f,1.36f,1.05f))),ss(.42f,.06f,len(b-V(1.09f,2.55f,.72f))));al=mx(al,hex(0xff7a10),k);em=mx(hex(0xff3a08),hex(0xffd040),k)*(k*k*1.1f);}break;case WRAP:al=hex(0xe8ddd2);sp=.1f;gl=10;break;case HAIR:{F k=ss(3.05f,3.62f,b.y);al=mx(hex(0x120d12),hex(0xff4a10),k);em=mx(hex(0xff2a08),hex(0xffd24a),ss(3.25f,3.7f,b.y))*(k*1.1f);sp=.08f;gl=14;}break;case TOP:case PANT:al=hex(0x1b1722);sp=.16f;gl=12;break;case SHOE:al=hex(0x201c24);sp=.9f;gl=60;break;case SOLE:al=hex(0xe8ddd2);break;case BELT:al=hex(0x6a2a14);sp=.7f;gl=40;break;case GLOW:al=V(1);em=hex(0xffe9a0)*2.2f;break;case LIQ:{F k=ss(.6f,3.6f,p.y);al=mx(hex(0xffe9cc),hex(0xff8a2a),k*.7f);em=mx(hex(0xffc060),hex(0xff5a14),k)*.28f;sss=.7f;sp=.6f;gl=60;}break;default:al=hex(0xf2ede6);sp=.8f;gl=50;if(b.y>2)em=V(.45f,.42f,.38f);}
   F nl=dot(n,L),df=cl((nl+.28f)/1.28f);df=df*df*mx(.0f,1,max(sh,nl<0?1.f:0.f))*(nl<0?.35f:1);F fr=powf(1-cl(-dot(n,rd)),3.2f);
   F up=.5f+.5f*n.y;V amb=mx(BN*1.05f,mx(BN,V(1),.45f)*.72f,up)*ao;V key(1.75f,1.68f,1.62f);F bk=cl(dot(n,L2));bk=bk*bk*ao;
   V lit=key*df+amb*.50f+BN*(bk*1.5f);
   lit=lit+BN*(sss*.5f*cl(1-nl)*ao);
   col=al*lit+em;V hf=norm(L-rd);F spc=powf(cl(dot(n,hf)),gl)*sp*sh*1.3f;V rl=rd-n*(2*dot(n,rd));F sky=ss(.35f,.8f,rl.y)*.5f+ss(.86f,.93f,dot(rl,norm(V(WHO?.8f:-.8f,.4f,.5f))))*.9f;
   col=col+V(1)*spc+(mx(BN,V(1),.35f)*(fr*.85f*ao))*(m==HAIR||m==PANT||m==TOP?.28f:m==GLS||m==BELT||m==SHOE?.5f:.75f)+V(sky*sp*.10f*(.3f+fr*2)*ao*(m==HAIR?.15f:1.f));
   if(m==GOLD||(WHO==0&&m==NAIL))col=al*(V(.25f)+V(1)*(ss(-.2f,.9f,rl.y)*1.5f)+BN*.5f)*ao+V(1)*spc;}
  acc=acc+col;}
  acc=acc*(1.f/(AA*AA));auto tm=[](F c){c*=.92f;c=c*(2.51f*c*.55f+.35f)/(c*(2.43f*c*.55f+.52f)+.16f);return powf(cl(c),1/2.2f);};F g=(hsh(x,y)-.5f)*.014f;im[(y*W+x)*3]=cl(tm(acc.x)+g)*255;im[(y*W+x)*3+1]=cl(tm(acc.y)+g)*255;im[(y*W+x)*3+2]=cl(tm(acc.z)+g)*255;}
 FILE*o=fopen(av[5],"wb");fprintf(o,"P6 %d %d 255\n",W,HH);fwrite(im.data(),1,im.size(),o);fclose(o);}
