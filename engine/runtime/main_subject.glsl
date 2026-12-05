void main(){
  vec2 fc=gl_FragCoord.xy;
  vec2 inner=uRes-2.*uPad; vec2 f=fc-uPad;
  vec2 p=(f-.5*inner)/inner.y;
  p=p/uZoom+uPan;
  vec4 s=subject(p);
  float a=1.;
  if(uPad>0.){ vec2 q=abs(f-.5*inner)-.5*inner+uRad; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-uRad; a=clamp(.5-d,0.,1.); }
  oC=vec4(s.rgb*a,a);
}
