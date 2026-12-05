uniform sampler2D uImg;
uniform float uImgA;
vec3 toLin(vec3 c){ return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); }
vec4 subject(vec2 p){
  float a=uRes.x/uRes.y;
  float hImg=max(1.,a/uImgA);
  vec2 uv=p/vec2(uImgA*hImg,hImg)+.5;
  vec3 c=toLin(texture(uImg,clamp(uv,0.,1.)).rgb);
  return vec4(c,1.);
}
