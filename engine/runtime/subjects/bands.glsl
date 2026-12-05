vec4 subject(vec2 p){
  float y=p.y;
  vec3 lab=rampLab(0.);
  float tot=6.;
  for(int i=0;i<6;i++){
    float fi=float(i);
    float base=-.42+fi*.17+.03*h11(fi+uSeed);
    float edge=base+.055*sin(p.x*(1.3+fi*.35)+fi*1.9+uSeed)+.03*(fbm3(vec2(p.x*1.6+fi*4.,uSeed))-.5);
    float m=smoothstep(.006,-.006,y-edge);
    float inner=smoothstep(-.4,.5,(edge-y));
    vec3 c=rampLab(.12+.78*(1.-fi/5.)+.09*inner);
    lab=mix(lab,c,1.-m);
  }
  lab.x*=.9+.14*smoothstep(1.2,.1,length(p));
  return vec4(lab2lin(lab),1.);
}
