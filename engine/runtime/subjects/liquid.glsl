float F(vec2 p){
  vec2 q=vec2(fbm3(p+vec2(uSeed,0.)),fbm3(p+vec2(5.2,1.3+uSeed)));
  vec2 r=vec2(fbm3(p+2.6*q+vec2(1.7,9.2)+.1*uTime),fbm3(p+2.6*q+vec2(8.3,2.8)));
  return fbm3(p+2.8*r);
}
vec4 subject(vec2 p){
  vec2 q=p*1.15;
  float e=.02;
  float f=F(q);
  float fx=F(q+vec2(e,0.))-f, fy=F(q+vec2(0.,e))-f;
  vec3 n=normalize(vec3(-fx/e*.3,-fy/e*.3,1.));
  vec3 L=L3();
  float d=sat(dot(n,L)*.5+.5);
  vec3 H=normalize(L+vec3(0,0,1));
  float sp=pow(max(dot(n,H),0.),48.);
  float fr=pow(1.-n.z,1.4);
  float t=.02+.52*d*d+.22*smoothstep(.3,.75,f)+.34*fr;
  vec3 col=ramp(t)+ramp(1.)*sp*.8;
  return vec4(col,1.);
}
