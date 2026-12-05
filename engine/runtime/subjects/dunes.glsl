float prof(float t){ float s=fract(t); float a=s<.68?s/.68:(1.-s)/.32; return a*a*(3.-2.*a); }
float field(vec2 w){
  vec2 q=w+vec2(uSeed*3.1,uSeed*1.3);
  float wob=fbm3(q*.22)*4.2;
  float h=prof(q.y*.22+wob*.3+.38*sin(q.x*.33+uSeed))*1.0;
  h+=prof(q.y*.5+wob*.42+q.x*.05+3.1)*.3;
  return h;
}
vec4 subject(vec2 p){
  float hz=.14;
  vec3 col;
  if(p.y>hz){
    float t=(p.y-hz)/.7;
    col=ramp(.5+.42*exp(-t*3.)+.03*vn(p*3.));
    vec2 sun=vec2(-.42+.3*cos(radians(uLight)),hz+.06);
    float d=length(p-sun);
    col+=ramp(1.)*(exp(-d*d*70.)*.8+exp(-d*3.)*.1);
    return vec4(col,1.);
  }
  float z=1./(hz-p.y+.02);
  vec2 w=vec2(p.x*z*1.25,z*1.15);
  float e=.03;
  float h=field(w);
  float hx=field(w+vec2(e,0.))-h, hy=field(w+vec2(0.,e))-h;
  vec3 n=normalize(vec3(-hx/e*.55,-hy/e*.55,1.));
  vec3 Lw=normalize(vec3(-.9,.22,.38));
  float dl=dot(n,Lw);
  float lit=smoothstep(.12,.62,dl);
  float rip=.5+.5*sin(w.y*46.+field(w*.6)*40.+w.x*5.);
  vec3 c=ramp(.05+.1*(1.-lit)+.6*lit+.04*rip*lit+.07*h);
  float fog=1.-exp(-(z-1.)*.06);
  col=mix(c,ramp(.55),sat(fog*.85));
  col+=ramp(1.)*pow(sat(dot(n,normalize(Lw+vec3(0,0,1)))),20.)*.12*lit;
  return vec4(col,1.);
}
