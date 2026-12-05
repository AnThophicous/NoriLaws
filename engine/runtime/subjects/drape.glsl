float hgt(vec2 p){
  vec2 q=R(.42+.35*sin(uSeed))*p+vec2(uSeed*1.7,uSeed*.9);
  float sw=(fbm3(vec2(q.x*.7,q.y*.28)+3.)-.5)*4.2;
  float a=sin(q.x*5.2+sw+q.y*.7);
  float b=sin(q.x*11.4+sw*1.6+(fbm3(vec2(q.x*1.2,q.y*.45)+8.)-.5)*5.);
  float c=sin(q.x*2.3+q.y*1.4+(fbm3(q*.5+1.)-.5)*3.);
  float amp=.5+.5*fbm3(vec2(q.x*.6,q.y*.3)+11.);
  return a*.58*amp+b*.17+c*.3;
}
vec4 subject(vec2 p){
  float e=.003;
  float h=hgt(p);
  float hx=hgt(p+vec2(e,0.))-h, hy=hgt(p+vec2(0.,e))-h;
  vec3 n=normalize(vec3(-hx/e*.16,-hy/e*.16,1.));
  vec3 L=L3();
  float d=dot(n,L);
  float diff=smoothstep(-.2,.8,d);
  vec3 H=normalize(L+vec3(0,0,1));
  float sp=pow(max(dot(n,H),0.),70.);
  float sheen=pow(max(dot(n,H),0.),7.)*.3;
  float ao=smoothstep(-1.1,.5,h);
  float t=.025+.58*diff*diff*(.3+.7*ao)+.12*pow(1.-n.z,1.5);
  vec3 col=ramp(t)+ramp(.95)*(sp*.8+sheen*diff);
  return vec4(col,1.);
}
