uniform sampler2D uBack;
uniform vec4 uRect;
uniform float uRib;
uniform vec4 uTint;
uniform float uStr;
vec3 B(vec2 fc,float x){
  vec2 uv=vec2(uRect.x+(x/uRes.x)*uRect.z,uRect.y+(1.-fc.y/uRes.y)*uRect.w);
  return texture(uBack,uv).rgb;
}
void main(){
  vec2 fc=gl_FragCoord.xy;
  float rib=uRib;
  float t=fract(fc.x/rib); float c=t*2.-1.;
  float cx=fc.x-t*rib+rib*.5;
  float lens=c*(1.-.18*c*c);
  vec3 acc=vec3(0.);
  for(int i=0;i<9;i++){
    float k=(float(i)/8.-.5)*.9;
    float xs=cx+(lens+k*.35)*rib*uStr;
    acc.r+=B(fc,xs-rib*.05*uStr*lens).r;
    acc.g+=B(fc,xs).g;
    acc.b+=B(fc,xs+rib*.05*uStr*lens).b;
  }
  acc/=9.;
  vec3 s=acc;
  float edge=smoothstep(.62,1.,abs(c));
  s*=1.-.22*edge;
  float hl=pow(sat(c*.5+.5),5.)*.13;
  s+=hl*vec3(1.,.98,.95)*(.4+.6*smoothstep(.0,1.,fc.y/uRes.y));
  s+=.018*vec3(1.)*(1.-abs(c));
  s=mix(s,uTint.rgb,uTint.a);
  float g=h21(fc+uSeed)-.5;
  s+=g*.012;
  oC=vec4(s,1.);
}
