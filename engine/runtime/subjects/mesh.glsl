vec4 subject(vec2 p){
  vec2 sd=vec2(uSeed*3.7,uSeed*1.9);
  p+=(vec2(fbm3(p*1.3+sd),fbm3(p*1.3+sd+9.))-.5)*.34;
  vec3 acc=vec3(0.); float ws=0.;
  for(int i=0;i<7;i++){
    float fi=float(i);
    vec2 c=(h22(vec2(fi*1.7,uSeed))-.5)*vec2(1.7,1.05);
    c+=.05*vec2(sin(uTime*.35+fi*2.1),cos(uTime*.3+fi*1.3));
    float tc=fract(h11(fi*3.13+uSeed*.77)*1.0+fi*.31);
    vec3 col=rampLab(.06+.94*tc);
    vec2 d=(p-c)*vec2(1.,1.15); float dd=dot(d,d);
    float w=1./(dd*dd+.012);
    acc+=col*w; ws+=w;
  }
  vec3 lab=acc/ws;
  float v=smoothstep(1.35,.25,length(p*vec2(.8,1.)));
  lab.x*=.82+.2*v;
  vec3 c=lab2lin(lab);
  float crest=exp(-pow((lab.x-.62)/.06,2.));
  c+=ramp(1.)*crest*.07;
  return vec4(c,1.);
}
