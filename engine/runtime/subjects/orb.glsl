vec4 subject(vec2 p){
  vec2 c=vec2(0.,.07); float Rr=.27;
  vec3 L=L3();
  float hor=-.17;
  vec3 bg=ramp(.1+.3*smoothstep(-.6,.7,p.y)+.04*vn(p*4.+uSeed));
  float floorm=smoothstep(hor+.004,hor-.004,p.y);
  vec3 fl=ramp(.06+.22*smoothstep(-.7,hor,p.y)+.03*vn(p*vec2(3.,9.)));
  bg=mix(bg,fl,floorm);
  float g=exp(-pow(length((p-c)*vec2(1.,1.1))/(Rr*2.8),2.));
  bg+=ramp(.7)*g*.16;
  vec2 sdir=-normalize(L.xy+vec2(1e-3));
  vec2 s=p-vec2(c.x+sdir.x*Rr*1.1,hor-Rr*.22);
  float sh=exp(-(pow(s.x/(Rr*1.6),2.)+pow(s.y/(Rr*.3),2.))*1.7);
  float ao=exp(-(pow((p.x-c.x)/(Rr*.85),2.)+pow((p.y-(hor-.015))/(Rr*.12),2.))*2.2);
  bg*=1.-(.7*sh+.5*ao)*floorm;
  vec2 q=(p-c)/Rr; float r2=dot(q,q);
  vec3 col=bg;
  float rr=sqrt(r2);
  float aa=1.6/(uRes.y*Rr)*uZoom;
  float cov=1.-smoothstep(1.-aa,1.+aa,rr);
  if(cov>0.){
    float z=sqrt(max(1.-r2,0.));
    vec3 n=vec3(q,z);
    float d=dot(n,L);
    float wr=sat(d*.55+.5);
    vec3 base=ramp(.14+.6*pow(wr,1.5));
    float fres=pow(1.-z,3.);
    float lit=sat(dot(normalize(n.xy+1e-4),L.xy)*.5+.5);
    base+=ramp(.9)*fres*lit*.35;
    vec3 rf=reflect(-L,n);
    float sp=pow(max(rf.z,0.),70.);
    float sp2=pow(max(rf.z,0.),9.);
    base+=ramp(1.)*(sp*.85+sp2*.1);
    base+=ramp(.4)*sat(-n.y)*.22*(1.-floorm*0.)*(.4+fres);
    col=mix(bg,base,cov);
  }
  return vec4(col,1.);
}
