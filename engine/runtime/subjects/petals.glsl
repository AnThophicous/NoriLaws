vec4 subject(vec2 p){
  p*=1.55;
  float r=length(p), a=atan(p.y,p.x);
  vec3 col=ramp(.02+.2*exp(-r*r*1.2));
  for(int k=0;k<9;k++){
    float fk=float(k)/8.;
    float n=7.+floor(h11(float(k)+uSeed)*3.);
    float Rk=mix(.78,.14,pow(fk,.9));
    float rot=fk*2.39996+h11(float(k)*2.3+uSeed)*6.2832;
    float aa=a+rot;
    float sec=TAU/n;
    float u=mod(aa,sec)/sec;
    float lobe=sin(u*PI);
    float tip=pow(max(lobe,0.),.5+.35*fk);
    float pr=Rk*tip*(1.-.1*abs(u-.5));
    float edge=smoothstep(pr,pr-.012,r)*step(.02,r);
    float ao=smoothstep(pr+.1,pr,r)*(1.-edge);
    col*=1.-.55*ao*(1.-fk*.3);
    if(edge>0.){
      float t=r/max(pr,1e-3);
      float vein=.5+.5*cos((u-.5)*TAU*2.2);
      float base=.1+.34*smoothstep(.05,.9,t)+.14*vein*(1.-t*.4);
      float rim=smoothstep(.82,1.,t)*(.25+.2*lobe);
      float side=.12*sin(u*TAU)*sign(cos(radians(uLight)));
      vec3 pc=ramp(sat(base+rim+side+.2*(1.-fk)*.5+.08*fk));
      col=mix(col,pc,edge);
    }
  }
  float cen=exp(-pow(r/.07,2.));
  col=mix(col,ramp(.9),cen*.8);
  for(int i=0;i<18;i++){
    float fi=float(i); float ang=fi*2.39996; float rr=.05+.03*sqrt(fi);
    vec2 sp=vec2(cos(ang),sin(ang))*rr*1.5;
    col+=ramp(1.)*exp(-dot(p-sp,p-sp)/.00014)*.9;
  }
  return vec4(col,1.);
}
