vec4 subject(vec2 p){
  p+=(vec2(fbm3(p*1.6+uSeed),fbm3(p*1.6+uSeed+7.))-.5)*.16;
  vec2 c=vec2(.15,-.1);
  float d=length((p-c)*vec2(.8,1.));
  float n=9.;
  float t=1.-d*1.25;
  float tn=t*n; float k=floor(tn)/n;
  float f=fract(tn); float aw=fwidth(tn)*.8+.001;
  float up=smoothstep(1.-aw,1.,f);
  vec3 lab=mix(rampLab(clamp(k,0.,1.)),rampLab(clamp(k+1./n,0.,1.)),up);
  lab.x+=smoothstep(.06,0.,f)*.025;
  return vec4(lab2lin(lab),1.);
}
