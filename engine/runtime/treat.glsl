uniform sampler2D uTex;
uniform sampler2D uGly;
uniform float uGlyN;
uniform float uHt,uAn,uMo,uMA,uSp,uFr,uCr,uPx,uAs,uSt,uPo,uInk,uNeg;
uniform int uDt;
float ymax(){ return max(lum(ramp(1.)),.05); }
vec4 S4(vec2 fc){ return texture(uTex,fc/uRes); }
vec3 S(vec2 fc){ return texture(uTex,fc/uRes).rgb; }
float bayer(vec2 p,int lv){
  ivec2 q=ivec2(mod(p,8.)); int x=q.x,y=q.y; int xy=x^y; int v=0;
  int n=lv==0?1:(lv==1?2:3);
  for(int i=0;i<3;i++){ if(i<n){ v=(v<<2)|(((xy>>i)&1)<<1)|((y>>i)&1); } }
  float m=lv==0?4.:(lv==1?16.:64.);
  return (float(v)+.5)/m;
}
void main(){
  vec2 fc=gl_FragCoord.xy; vec3 c; float alpha=1.;
  vec2 q=fc;
#ifdef T_PIXEL
  q=(floor(fc/uPx)+.5)*uPx;
#endif
#if defined(T_MOTION)
  vec2 dir=vec2(cos(uMA),sin(uMA));
  vec4 acc=vec4(0.); float jit=(h21(fc+uSeed)-.5)/20.;
  for(int i=0;i<20;i++){
    float t=(float(i)+.5)/20.-.5+jit;
    vec2 o=dir*uMo*t;
    vec4 g=S4(q+o); acc.g+=g.g; acc.a+=g.a;
    acc.r+=S4(q+o*(1.+uFr*.3)).r; acc.b+=S4(q+o*(1.-uFr*.3)).b;
  }
  acc/=20.; alpha=acc.a; c=acc.rgb/max(alpha,1e-3);
#elif defined(T_SPIN)
  vec4 acc=vec4(0.); float jit=(h21(fc)-.5)/20.; vec2 d=q-.5*uRes;
  for(int i=0;i<20;i++){
    float t=(float(i)+.5)/20.-.5+jit; float a=t*radians(uSp);
    vec4 g=S4(.5*uRes+R(a)*d); acc.g+=g.g; acc.a+=g.a;
    acc.r+=S4(.5*uRes+R(a*(1.+uFr*.3))*d).r; acc.b+=S4(.5*uRes+R(a*(1.-uFr*.3))*d).b;
  }
  acc/=20.; alpha=acc.a; c=acc.rgb/max(alpha,1e-3);
#else
  c=S(q);
#endif
#ifdef T_CREST
  { float Lc=sqrt(max(lum(c)/ymax(),0.)); float band=exp(-pow((Lc-uCr)/.075,2.)); c=mix(c,ramp(1.)*1.15,band*.62); }
#endif
#ifdef T_PIXEL
  { float Yb=sqrt(clamp(lum(c)/ymax(),0.,1.)); float hb=h21(floor(fc/uPx)+uSeed); alpha=step(hb*.8+.1,Yb*1.08); }
#endif
#ifdef T_HALFTONE
  {
    mat2 Rm=R(radians(uAn)); vec2 g=Rm*fc/uHt; vec2 id=floor(g); vec2 f=fract(g)-.5;
    vec2 cc=transpose(Rm)*((id+.5)*uHt);
    vec3 sc=(S(cc)*2.+S(cc+vec2(uHt*.3))+S(cc-vec2(uHt*.3))+S(cc+vec2(uHt*.3,-uHt*.3))+S(cc+vec2(-uHt*.3,uHt*.3)))/6.;
    float Y=clamp((lum(sc)/ymax()-.07)/.93,0.,1.); float cov=pow(Y,.62); if(uNeg>.5) cov=1.-cov;
    float r=sqrt(cov/PI); r=mix(r,.74,smoothstep(.72,1.,cov));
    float w=fwidth(length(f))*.9+.001; float m=1.-smoothstep(r-w,r+w,length(f));
    if(uNeg>.5){ c=mix(ramp(1.),ramp(.02),m); } else { c=mix(ramp(0.),ramp(mix(.5,1.,Y)),m); }
  }
#elif defined(T_DITHER)
  {
    float Y=lum(c); int N=int(uInk); float yy[4]; vec3 ik[4];
    for(int i=0;i<4;i++){ if(i<N){ ik[i]=ramp(float(i)/float(N-1)); yy[i]=lum(ik[i]); } else { ik[i]=ik[0]; yy[i]=2.; } }
    float th=uDt==3?h21(fc+uSeed):bayer(fc,uDt);
    int k=0; for(int i=0;i<3;i++){ if(i+1<N && Y>=yy[i+1]) k=i+1; }
    vec3 lo=ik[0],hi=ik[0]; float ylo=yy[0],yhi=yy[0];
    for(int i=0;i<4;i++){ if(i==k){ lo=ik[i]; ylo=yy[i]; } if(i==k+1 && i<N){ hi=ik[i]; yhi=yy[i]; } }
    if(k+1>=N){ c=lo; } else { float f=clamp((Y-ylo)/max(yhi-ylo,1e-4),0.,1.); c=f>th?hi:lo; }
  }
#elif defined(T_ASCII)
  {
    vec2 cell=vec2(uAs*.6,uAs); vec2 id=floor(fc/cell); vec2 f=fract(fc/cell);
    vec3 sc=S((id+.5)*cell); float Yp=pow(clamp(lum(sc)/ymax(),0.,1.),.6);
    float gi=floor(Yp*(uGlyN-.001)); float a=texture(uGly,vec2((gi+clamp(f.x,.04,.96))/uGlyN,1.-clamp(f.y,.04,.96))).r;
    c=mix(ramp(.03),ramp(.55+.45*Yp),a);
  }
#elif defined(T_STRIPS)
  {
    float ry=floor(fc.y/uSt); float rc=(ry+.5)*uSt;
    vec3 sc=(S(vec2(fc.x,rc))+S(vec2(fc.x,rc+uSt*.3))+S(vec2(fc.x,rc-uSt*.3)))/3.;
    float Yp=pow(clamp(lum(sc)/ymax(),0.,1.),.55); float lv=floor(Yp*3.99)/3.;
    c=ramp(.08+.84*lv);
    vec2 cell=vec2(uSt*.6,uSt); vec2 id=floor(vec2(fc.x,fc.y)/cell); vec2 f=fract(fc/cell);
    float gi=floor(h21(id+uSeed)*(uGlyN-.001)); float a=texture(uGly,vec2((gi+clamp(f.x,.04,.96))/uGlyN,1.-clamp(f.y,.04,.96))).r;
    c=mix(c,ramp(clamp(lv<.5?lv+.35:lv-.4,0.,1.)),a*.85*step(.02,Yp));
    float gap=smoothstep(0.,1.2,fract(fc.y/uSt)*uSt); c=mix(ramp(0.),c,gap);
  }
#endif
#ifdef T_POSTER
  { vec3 s=toSRGB(c); s=floor(s*uPo+.5)/uPo; c=pow(s,vec3(2.2)); }
#endif
  oC=finish(c,alpha,fc,uGrain);
}
