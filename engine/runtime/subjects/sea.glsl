vec4 subject(vec2 p){
  float hz=.06;
  vec2 sun=vec2(.1+.5*cos(radians(uLight)),hz+.11);
  vec3 col;
  if(p.y>=hz){
    float t=(p.y-hz)/.75;
    col=ramp(.3+.55*exp(-t*2.8)+.03*vn(p*vec2(4.,9.)+uSeed));
    float d=length((p-sun)*vec2(1.,1.2));
    col+=ramp(1.)*(exp(-d*d*50.)*.9+exp(-d*2.6)*.16);
    float cl=smoothstep(.55,.8,fbm(vec2(p.x*2.2,p.y*7.)+uSeed))*exp(-t*3.)*.18;
    col=mix(col,ramp(.82),cl);
    return vec4(col,1.);
  }
  float dz=hz-p.y;
  float z=1./(dz+.012);
  vec2 w=vec2(p.x*z*1.1,z*1.7);
  float e=.03;
  float h=fbm3(w*vec2(.9,1.8)+uSeed)+.4*fbm3(w*vec2(2.4,5.)+uSeed*2.);
  float hx=fbm3((w+vec2(e,0.))*vec2(.9,1.8)+uSeed)+.4*fbm3((w+vec2(e,0.))*vec2(2.4,5.)+uSeed*2.)-h;
  float hy=fbm3((w+vec2(0.,e))*vec2(.9,1.8)+uSeed)+.4*fbm3((w+vec2(0.,e))*vec2(2.4,5.)+uSeed*2.)-h;
  vec3 n=normalize(vec3(-hx/e*.12,1.,-hy/e*.12*1.));
  float fres=pow(1.-sat(n.y*(.35+dz*1.4)),3.);
  vec3 deep=ramp(.05+.12*dz+.05*h);
  vec3 refl=ramp(.46+.38*exp(-dz*2.));
  col=mix(deep,refl,sat(.12+fres*.9));
  float dx=(p.x-sun.x);
  float path=exp(-pow(dx/(.035+dz*.5),2.))*exp(-dz*1.4);
  float glit=pow(sat(.5+.5*(hx*8.+hy*3.)),5.);
  col+=ramp(1.)*path*(.15+glit*1.5);
  float fog=exp(-dz*18.);
  col=mix(col,ramp(.62),fog*.7);
  return vec4(col,1.);
}
