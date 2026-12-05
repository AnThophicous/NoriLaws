float Hs(vec2 q){
  float s=sin((q.y*2.2+q.x*.7+fbm(q*1.1)*3.1)*PI);
  return fbm(q*2.4)*.55+s*.08+fbm3(q*9.)*.1;
}
vec4 subject(vec2 p){
  vec2 q=p*1.5+vec2(uSeed*1.3,uSeed*.7);
  q+=(vec2(fbm3(q*.9+2.),fbm3(q*.9+6.))-.5)*1.1;
  float e=.004;
  float h=Hs(q);
  float hx=Hs(q+vec2(e,0.))-h, hy=Hs(q+vec2(0.,e))-h;
  vec3 n=normalize(vec3(-hx/e*.045,-hy/e*.045,1.));
  vec3 L=L3();
  float d=sat(dot(n,L)*.6+.45);
  float s=sin((q.y*2.2+q.x*.7+fbm(q*1.1)*3.1)*PI);
  float vein=pow(1.-abs(s),9.)*smoothstep(.3,.7,fbm(q*1.7+4.));
  vec3 H=normalize(L+vec3(0,0,1));
  float sp=pow(max(dot(n,H),0.),30.);
  float t=.05+.5*d*d+.3*h+.18*vein;
  vec3 col=ramp(t)+ramp(1.)*sp*.18+ramp(.9)*vein*.1;
  return vec4(col,1.);
}
