float dens(vec2 p){
  vec2 q=p*vec2(.9,1.3)+vec2(uSeed*2.3,uSeed*1.1);
  q+=(vec2(fbm3(q*.6+2.),fbm3(q*.6+8.))-.5)*.9;
  float b=fbm(q*1.25);
  float big=fbm3(q*.33+11.);
  return b*.78+big*.62-.42-(p.y+.05)*.3;
}
vec4 subject(vec2 p){
  float d=dens(p);
  float cov=smoothstep(.1,.36,d);
  vec2 l=normalize(L3().xy)*.05;
  float d2=dens(p+l);
  float shade=sat((d-d2)*6.+.5);
  vec3 sky=ramp(.2+.22*smoothstep(-.5,.6,p.y));
  float core=smoothstep(.1,.6,d);
  vec3 cl=ramp(mix(.46,.98,sat(shade*.6+core*.5)));
  return vec4(mix(sky,cl,cov),1.);
}
