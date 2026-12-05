vec4 subject(vec2 p){
  vec2 w=vec2(fbm3(p*1.2+uSeed),fbm3(p*1.2+uSeed+4.))-.5;
  vec2 q=p+w*.08;
  float a=radians(uLight-90.);
  vec2 c=vec2(0.,-.05);
  float d=length((q-c)*vec2(.78,1.));
  float t=exp(-d*d*3.2);
  float core=exp(-d*d*16.);
  float halo=exp(-d*1.4)*.25;
  vec3 col=ramp(.02+.62*t+.22*halo/.25*.25+.3*core);
  float ring=exp(-pow((d-.52)/.012,2.))*.1;
  col+=ramp(.9)*ring;
  return vec4(col,1.);
}
