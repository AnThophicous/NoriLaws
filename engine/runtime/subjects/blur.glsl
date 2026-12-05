vec4 subject(vec2 p){
  vec2 sd=vec2(uSeed*2.3,uSeed*.7);
  vec3 lab=rampLab(.03);
  float asp=1.;
  for(int i=0;i<5;i++){
    float fi=float(i);
    vec2 c=(h22(vec2(fi+3.,uSeed))-.5)*vec2(1.5,.9)+vec2(0.,.0);
    c+=.04*vec2(sin(uTime*.3+fi),cos(uTime*.25+fi*2.));
    float r=.28+.34*h11(fi*5.1+uSeed);
    float g=exp(-dot(p-c,p-c)/(r*r));
    float tc=.28+.7*h11(fi*9.3+uSeed*1.7);
    lab=mix(lab,rampLab(tc),g*(.55+.4*h11(fi+uSeed)));
  }
  vec2 hc=(h22(vec2(11.,uSeed))-.5)*vec2(1.0,.5);
  float hot=exp(-dot(p-hc,p-hc)/.05);
  lab=mix(lab,rampLab(.97),hot*.55);
  lab.x*=.85+.2*smoothstep(1.3,.1,length(p));
  return vec4(lab2lin(lab),1.);
}
