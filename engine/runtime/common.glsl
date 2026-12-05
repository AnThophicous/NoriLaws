#version 300 es
precision highp float;
precision highp int;
uniform vec2 uRes;
uniform float uSeed;
uniform float uTime;
uniform float uZoom;
uniform float uLight;
uniform vec2 uPan;
uniform vec3 uPal[5];
uniform float uGrain;
uniform float uPad;
uniform float uRad;
out vec4 oC;
#define PI 3.14159265359
#define TAU 6.28318530718
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 h22(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
const mat2 M2=mat2(1.6,1.2,-1.2,1.6);
float fbm3(vec2 p){ float a=.5,s=0.; for(int i=0;i<3;i++){ s+=a*vn(p); p=M2*p; a*=.5; } return s*1.1429; }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=M2*p; a*=.5; } return s*1.0323; }
mat2 R(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float sat(float x){ return clamp(x,0.,1.); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
vec3 lab2lin(vec3 c){
  float l=c.x+.3963377774*c.y+.2158037573*c.z, m=c.x-.1055613458*c.y-.0638541728*c.z, s=c.x-.0894841775*c.y-1.291485548*c.z;
  l=l*l*l; m=m*m*m; s=s*s*s;
  return vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s);
}
vec3 rampLab(float t){ t=clamp(t,0.,1.)*4.; int i=int(min(floor(t),3.)); return mix(uPal[i],uPal[i+1],t-float(i)); }
vec3 ramp(float t){ return max(lab2lin(rampLab(t)),0.); }
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
vec3 L3(){ float a=radians(uLight); return normalize(vec3(cos(a),sin(a),.62)); }
vec3 toSRGB(vec3 c){ c=max(c,0.); return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); }
vec4 finish(vec3 lin,float a,vec2 fc,float grain){
  lin=max(lin,0.);
  lin=mix(lin,.84+.16*tanh((lin-.84)/.16),step(.84,lin));
  vec3 s=toSRGB(lin);
  float n=h21(fc+uSeed*13.7)+h21(fc*1.37+7.1+uSeed)-1.;
  float g=h21(fc*.73+19.3+uSeed*2.)-.5;
  float l=dot(s,vec3(.299,.587,.114));
  s+=n/255.+g*grain*(.35+.65*(1.-abs(l*2.-1.)));
  return vec4(s*a,a);
}
