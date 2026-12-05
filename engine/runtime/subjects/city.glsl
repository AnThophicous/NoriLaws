bool hitBox(vec3 ro,vec3 rd,vec3 lo,vec3 hi,out float t,out vec3 n){
  vec3 inv=1./rd; vec3 t0=(lo-ro)*inv, t1=(hi-ro)*inv;
  vec3 tmin=min(t0,t1), tmax=max(t0,t1);
  float tn=max(max(tmin.x,tmin.y),tmin.z), tf=min(min(tmax.x,tmax.y),tmax.z);
  if(tn>tf||tf<0.) return false;
  t=tn;
  n=-sign(rd)*step(tmin.yzx,tmin.xyz)*step(tmin.zxy,tmin.xyz);
  return t>0.;
}
vec4 subject(vec2 p){
  vec3 ro=vec3(0.,.4,0.);
  float tilt=.62;
  vec3 fw=normalize(vec3(0.,sin(tilt),cos(tilt)));
  vec3 rt=vec3(1.,0.,0.); vec3 up=cross(fw,rt);
  vec3 rd=normalize(fw+rt*p.x*1.5+up*p.y*1.5);
  vec3 L=normalize(vec3(-.6,.7,.4));
  float best=1e9; vec3 bn=vec3(0.); vec3 hp=vec3(0.); float bid=0.;
  for(int i=0;i<12;i++){
    float fi=float(i); float side=mod(fi,2.)<.5?-1.:1.;
    float z0=2.5+floor(fi/2.)*3.4+h11(fi+uSeed)*1.2;
    float wd=1.4+h11(fi*3.1+uSeed)*1.4;
    float ex=2.2+h11(fi*1.7+uSeed)*.5;
    float H=10.+h11(fi*5.3+uSeed)*18.;
    float dz=2.4+h11(fi*7.7+uSeed)*1.4;
    vec3 lo=vec3(side<0.?-ex-wd:ex,-1.,z0), hi=vec3(side<0.?-ex:ex+wd,H,z0+dz);
    float t; vec3 n;
    if(hitBox(ro,rd,lo,hi,t,n)&&t<best){ best=t; bn=n; hp=ro+rd*t; bid=fi; }
  }
  vec3 col;
  if(best>1e8){
    float s=sat(rd.y*1.1);
    col=ramp(.5+.48*pow(1.-s,1.5));
    vec3 sd=normalize(vec3(-.3,.9,.7));
    col+=ramp(1.)*pow(sat(dot(rd,sd)),40.)*.7;
  } else {
    float face=abs(bn.x)>.5?1.:0.;
    vec2 uv=face>.5?vec2(hp.z,hp.y):vec2(hp.x,hp.y);
    vec2 cs=vec2(.62,.8);
    vec2 g=uv/cs; vec2 f=fract(g); vec2 id=floor(g);
    float win=smoothstep(.14,.2,f.x)*smoothstep(.86,.8,f.x)*smoothstep(.12,.18,f.y)*smoothstep(.9,.84,f.y);
    float lit=step(.84,h21(id+bid*9.1+uSeed));
    float shade=sat(dot(bn,L)*.5+.5);
    float wall=.1+.3*shade+.03*h21(id*3.1);
    vec3 wc=ramp(wall);
    vec3 glass=ramp(.06+.16*sat(rd.y+.3)+.1*h21(id));
    glass+=ramp(.95)*lit*.55;
    col=mix(wc,glass,win);
    float mull=smoothstep(.0,.05,f.x)*smoothstep(0.,.05,f.y);
    col*=.88+.12*mull;
    float fog=1.-exp(-best*.07);
    col=mix(col,ramp(.55+.2*sat(rd.y)),fog*.85);
  }
  return vec4(col,1.);
}
