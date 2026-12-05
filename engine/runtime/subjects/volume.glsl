float dn(vec2 p,float z){ return fbm(p*1.5+vec2(z*.9,-z*.6)+uSeed*1.3); }
vec4 subject(vec2 p){
  vec3 acc=vec3(0.); float T=1.;
  vec2 q=p+(vec2(fbm3(p+uSeed),fbm3(p+uSeed+5.))-.5)*.4;
  for(int i=0;i<9;i++){
    float z=float(i)/8.;
    float d=smoothstep(.38,.78,dn(q*(1.+z*.35),z*2.+uTime*.1));
    float lit=sat((dn(q*(1.+z*.35)+vec2(-.05,.05),z*2.)-dn(q*(1.+z*.35),z*2.))*6.+.5);
    vec3 col=ramp(.12+.62*z+.3*lit*d);
    float a=d*.34;
    acc+=T*a*col; T*=1.-a;
  }
  acc+=T*ramp(.02+.1*smoothstep(1.1,0.,length(p)));
  return vec4(acc,1.);
}
