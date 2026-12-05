float sdOpen(vec2 q,float w,float ys){
  float rect=max(abs(q.x)-w,max(q.y-ys,-q.y-2.));
  float circ=length(q-vec2(0.,ys))-w;
  return min(rect,circ);
}
vec4 subject(vec2 p){
  vec3 L=L3();
  float w=.19, ys=.06;
  float fy=-.27;
  vec2 ld=normalize(vec2(L.x,.4));
  float d1=sdOpen(p,w,ys);
  vec3 col;
  float plaster=fbm(p*vec2(5.,5.)+uSeed)*.5+fbm3(p*22.)*.3;
  float wallc=.38+.2*sat(dot(p,vec2(ld.x,.6))*.8+.5)+.07*plaster;
  vec3 wall=ramp(wallc);
  vec3 skyc;
  {
    float t=sat((p.y-fy)/(ys+w-fy));
    skyc=ramp(.55+.4*pow(1.-t,1.6));
    vec2 sun=vec2(0.,fy+.12);
    float ds=length(p-sun);
    skyc+=ramp(1.)*(exp(-ds*ds*90.)*.9+exp(-ds*3.)*.15);
  }
  if(p.y<fy){
    float ft=sat((fy-p.y)/.7);
    vec3 fl=ramp(.1+.18*(1.-ft)+.04*fbm3(p*vec2(8.,22.)));
    float sy=fy-p.y;
    vec2 qf=vec2(p.x/(1.+sy*1.7)-ld.x*sy*.35,ys*.4-sy*.8+.1);
    float lit=smoothstep(.01,-.02,sdOpen(vec2(qf.x*1.15,fy+.25+sy*.6),w*.92,ys+.2));
    float soft=smoothstep(0.,.14,sy);
    fl=mix(fl,ramp(.62+.2*(1.-ft)),lit*soft*.85);
    float edge=smoothstep(0.,.03,sy);
    fl*=.7+.3*edge;
    col=fl;
  } else {
    float m=smoothstep(.003,-.003,d1);
    float d2=sdOpen(p-ld*.06,w,ys);
    float reveal=sat(smoothstep(-.004,.004,d2)*smoothstep(.004,-.004,d1));
    vec3 inner=ramp(.18+.1*plaster);
    vec3 sk=mix(skyc,inner,reveal*.95);
    float ao=smoothstep(.0,.1,-d1);
    wall*=.9+.1*smoothstep(fy+.14,fy,p.y)*0.;
    float contact=smoothstep(fy+.06,fy,p.y);
    wall=mix(wall,wall*.55,contact*.7);
    col=mix(wall,sk,m);
  }
  return vec4(col,1.);
}
