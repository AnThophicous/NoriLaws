float sdE(vec2 p,vec2 r){ return (length(p/r)-1.)*min(r.x,r.y); }
float sdCap(vec2 p,vec2 a,vec2 b,float r){ vec2 pa=p-a,ba=b-a; float h=sat(dot(pa,ba)/dot(ba,ba)); return length(pa-ba*h)-r; }
float body(vec2 p){
  vec2 q=p-vec2(.0,.0);
  float tilt=.12*sin(uSeed*1.3);
  vec2 hq=R(tilt)*(q-vec2(.01,.15));
  float head=sdE(hq,vec2(.108,.145));
  float jaw=sdE(hq-vec2(.0,-.065),vec2(.082,.1));
  float d=smin(head,jaw,.05);
  float neck=sdCap(q,vec2(.005,.02),vec2(.0,-.13),.047);
  d=smin(d,neck,.06);
  float sh=sdE(q-vec2(.0,-.29),vec2(.33,.17));
  d=smin(d,sh,.1);
  return d;
}
vec4 subject(vec2 p){
  vec3 L=L3();
  vec2 ld=normalize(L.xy);
  vec2 c=vec2(.0,.0);
  float g=exp(-dot((p-vec2(0.,.12))*vec2(.9,.8),(p-vec2(0.,.12))*vec2(.9,.8))*5.5);
  vec3 col=ramp(.04+.5*g+.04*fbm(p*3.+uSeed)+.04*smoothstep(-.6,.5,p.y));
  float d=body(p);
  float e=.002;
  vec2 gr=normalize(vec2(body(p+vec2(e,0.))-body(p-vec2(e,0.)),body(p+vec2(0.,e))-body(p-vec2(0.,e)))+1e-6);
  float facing=sat(dot(gr,ld)*.5+.5);
  float halo=exp(-max(d,0.)*46.)*pow(facing,2.)*.6;
  col+=ramp(.8)*halo*.45;
  float m=smoothstep(.0015,-.0015,d);
  float inside=-d;
  float rim=exp(-inside/.013)*pow(facing,3.);
  float rim2=exp(-inside/.05)*pow(facing,2.)*.35;
  float key=sat(dot(normalize(vec2(p.x,p.y-.1)+1e-4),ld)*.5+.5);
  vec3 b=ramp(.02+.09*key*smoothstep(-.1,.2,inside));
  b+=ramp(1.)*rim*.95+ramp(.75)*rim2*.4;
  float fall=smoothstep(-.35,-.1,p.y);
  b*=.85+.15*fall;
  col=mix(col,b,m);
  return vec4(col,1.);
}
