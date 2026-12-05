float ridge(float x,float s,float f,float a){
  return a*(fbm3(vec2(x*f+s*7.3,s*2.1))-.5)*2.+a*.3*(vn(vec2(x*f*2.7+s,3.3))-.5);
}
vec4 subject(vec2 p){
  vec2 sun=vec2(.1+.5*cos(radians(uLight)),.17);
  float sd=length(p-sun);
  vec3 col=ramp(.52+.4*exp(-(p.y+.15)*2.4)+.03*vn(p*5.+uSeed));
  col+=ramp(1.)*(exp(-sd*sd*16.)*.5+exp(-sd*2.2)*.12)+ramp(1.)*exp(-sd*sd*900.)*.9;
  vec3 haze=ramp(.64);
  for(int i=0;i<6;i++){
    float fi=float(i); float z=fi/5.;
    float base=mix(.05,-.34,z*.8+z*z*.2);
    float amp=mix(.07,.2,z);
    float f=mix(.8,1.7,z);
    float y=base+ridge(p.x,uSeed+fi*1.3,f,amp);
    float m=smoothstep(.0035,-.0035,p.y-y);
    float below=sat((y-p.y)/mix(.1,.34,z));
    float fogamt=mix(.9,.04,pow(z,.75));
    vec3 lc=ramp(.05+.09*z+.2*(1.-below)+.04*vn(p*vec2(6.,14.)+fi));
    lc=mix(lc,haze,fogamt*(1.-.55*below));
    float crest=smoothstep(.022,0.,y-p.y)*(1.-z*.4);
    lc+=ramp(1.)*crest*.12*smoothstep(.6,0.,abs(p.x-sun.x));
    col=mix(col,lc,m);
  }
  return vec4(col,1.);
}
