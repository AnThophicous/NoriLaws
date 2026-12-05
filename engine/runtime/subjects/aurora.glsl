vec4 subject(vec2 p){
  vec3 col=ramp(.0+.07*smoothstep(-.5,.6,p.y));
  vec2 sg=floor(p*vec2(300.,300.)+uSeed);
  float st=step(.9972,h21(sg))*h21(sg+3.3);
  col+=ramp(.95)*st*.9*smoothstep(-.3,.1,p.y);
  vec3 acc=vec3(0.);
  for(int i=0;i<4;i++){
    float fi=float(i);
    float y0=.12+fi*.045-.06*fi;
    float wave=sin(p.x*(1.6+fi*.5)+uSeed+fi*1.7)*.13+(fbm3(vec2(p.x*1.4+fi*3.,uSeed+fi))-.5)*.26;
    float dy=(p.y-(y0+wave));
    float prof=exp(-pow(dy/.2,2.))*(.35+.65*smoothstep(-.3,.15,dy))*smoothstep(-.35,.02,dy+.3);
    float rays=.4+.6*pow(.5+.5*sin(p.x*70.+fbm3(vec2(p.x*4.,dy*1.2+fi))*9.+fi*5.),1.6);
    float top=smoothstep(.42,-.05,dy);
    acc+=ramp(.42+.17*fi+.4*smoothstep(.2,-.15,dy))*prof*rays*top*.55;
  }
  col+=acc*1.25;
  float m=-.31+.07*fbm(vec2(p.x*2.4+uSeed,1.7))+.03*sin(p.x*7.);
  float mt=smoothstep(.003,-.003,p.y-m);
  col=mix(col,ramp(.0)*.55+acc*0.02,mt);
  col=1.-exp(-col*1.2);
  return vec4(col*1.08,1.);
}
