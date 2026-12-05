vec4 subject(vec2 p){
  vec3 acc=vec3(0.);
  float x=p.x;
  float fx=.35+.3*sin(uSeed);
  for(int i=0;i<30;i++){
    float fi=float(i)/29.;
    float s=fi*6.283+uSeed;
    float spread=.015+pow(abs(x-fx),1.25)*.46;
    float cy=-.16+.22*smoothstep(-1.,1.1,x)+.05*sin(x*2.1+uSeed)-.09*smoothstep(0.,-1.2,x);
    float y=cy+(fi-.5)*spread*(1.+.45*sin(s+x*1.2))+.025*sin(x*5.+s*2.);
    float w=.0035+.02*smoothstep(0.,1.4,abs(x-fx));
    float d=p.y-y;
    float I=exp(-d*d/(w*w))*(.06+.1*h11(float(i)+uSeed))/(1.+w*18.);
    float hue=.45+.5*fi*fi+.1*sin(x*2.+s);
    acc+=ramp(hue)*I*3.4;
  }
  float cy0=-.16+.22*smoothstep(-1.,1.1,x)+.05*sin(x*2.1+uSeed)-.09*smoothstep(0.,-1.2,x);
  acc+=ramp(.62)*exp(-pow((p.y-cy0)/(.1+.12*abs(x-fx)),2.))*.1;
  acc+=ramp(.5)*exp(-pow((p.y-cy0)/.35,2.))*.04;
  vec3 col=ramp(0.)+(1.-exp(-acc*1.9))*1.1;
  return vec4(col,1.);
}
