/* NoriLaws · the only shader host you need. Zero dependencies, classic script, works from file://
 *
 *   const field = NoriGL.mount(canvas, BODY, { uniforms: { uInk: '#0b0b0d', uAmt: .5, uImg: imageOrCanvas }, live: false });
 *   field.set({ uAmt: .8 });   field.rate(60);   field.destroy();
 *
 * BODY must define:  vec4 shade(vec2 uv, vec2 p)
 *   uv  0..1, origin bottom-left            p  centred, divided by height (circles stay circles)
 *   return LINEAR light rgb + alpha. Hex uniforms arrive already linear; textures are sRGB, wrap them in lin().
 *   The host converts the result to sRGB and dithers the last bit, so gradients never band.
 *
 * What the host does for you, because agents forget it:
 *   static by default · pauses off-screen and in hidden tabs · honours prefers-reduced-motion ·
 *   caps resolution and fps · survives resize and context loss · colours can be plain CSS hex ·
 *   measures itself: on a weak GPU it lowers resolution, and if that is not enough it freezes on a composed frame
 *   (a frozen field still redraws when you call set(), and tries moving again twice, after 5 s and 15 s).
 *   floor (default .36) is the lowest resolution scale you accept: fine detail (grain, points, hairlines) needs sharp pixels more than it needs to move.
 */
(() => {
  const CHUNK = /* glsl */ `
  #define PI 3.14159265359
  uniform vec2 uRes; uniform float uTime; uniform vec2 uPtr;
  float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float noise(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*f*(f*(f*6.-15.)+10.);
    return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
  float fbm(vec2 p){ float a=.5,s=0.; mat2 m=mat2(.8,.6,-.6,.8); for(int i=0;i<5;i++){ s+=a*noise(p); p=m*p*2.02; a*=.5; } return s; }
  mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
  vec3 lin(vec3 c){ return mix(c/12.92, pow((c+.055)/1.055, vec3(2.4)), step(.04045, c)); }
  vec3 srgb(vec3 c){ c=clamp(c,0.,1.); return mix(c*12.92, 1.055*pow(c, vec3(1./2.4))-.055, step(.0031308, c)); }
  float luma(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
  vec3 toLab(vec3 c){ vec3 l=pow(max(mat3(.4122214708,.2119034982,.0883024619,.5363325363,.6806995451,.2817188376,.0514459929,.1073969566,.6299787005)*c,0.), vec3(1./3.));
    return mat3(.2104542553,1.9779984951,.0259040371,.793617785,-2.428592205,.7827717662,-.0040720468,.4505937099,-.808675766)*l; }
  vec3 fromLab(vec3 c){ vec3 l=mat3(1.,1.,1.,.3963377774,-.1055613458,-.0894841775,.2158037573,-.0638541728,-1.291485548)*c; l=l*l*l;
    return mat3(4.0767416621,-1.2684380046,-.0041960863,-3.3077115913,2.6097574011,-.7034186147,.2309699292,-.3413193965,1.707614701)*l; }
  /* mix two LINEAR colours in OKLab: no grey mud in the middle */
  vec3 mixLab(vec3 a, vec3 b, float t){ return max(fromLab(mix(toLab(a),toLab(b),clamp(t,0.,1.))),0.); }
  float bayer2(vec2 a){ a=floor(a); return fract(a.x/2.+a.y*a.y*.75); }
  float bayer4(vec2 a){ return bayer2(.5*a)*.25+bayer2(a); }
  float bayer8(vec2 a){ return bayer4(.5*a)*.25+bayer2(a); }
  float grain(vec2 px){ return hash(px+17.*fract(uTime*.37))-.5; }
  `;
  const VERT = `#version 300 es
  void main(){ vec2 v=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(v*2.-1.,0.,1.); }`;
  const frag = (body, decl) => `#version 300 es
  precision highp float; precision highp sampler2D; out vec4 outColor;
  ${CHUNK}
  ${decl}
  ${body}
  void main(){ vec2 f=gl_FragCoord.xy; vec4 c=shade(f/uRes, (f-.5*uRes)/uRes.y);
    vec3 s=srgb(c.rgb)+(hash(f)-.5)/255.; outColor=vec4(s*c.a, c.a); }`;

  const isTex = (v) => v && typeof v === 'object' && !Array.isArray(v);
  const isHex = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
  const hex = (v) => [1, 3, 5].map((i) => { const c = parseInt(v.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });  /* sRGB hex -> linear */

  function mount(canvas, body, opt = {}) {
    const { uniforms = {}, live = false, time = 8, floor = .36, dpr = Math.min(devicePixelRatio || 1, 1.5), maxPixels = 1.6e6, width, height } = opt;
    let fps = opt.fps ?? 30;  /* rate(n) changes it: high while the person scrolls, low when the scene only breathes */
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: !live, powerPreference: 'low-power' });
    if (!gl) { canvas.dataset.nogl = ''; return { set() {}, draw() {}, rate() {}, destroy() {}, ok: false }; }  /* CSS background is the fallback */
    const vals = { ...uniforms }; let prog, loc = {}, tex = {}, raf = 0, on = !document.hidden, seen = true, t0 = performance.now(), ptr = [.5, .5], quality = 1, gaps = [], last = 0, warm = 0, frozen = false, tries = 0, retry = 0;
    const decl = Object.entries(vals).map(([k, v]) => `uniform ${isTex(v) ? 'sampler2D' : isHex(v) ? 'vec3' : Array.isArray(v) ? 'vec' + v.length : 'float'} ${k};`).join('\n');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    function build() {
      const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
      prog = gl.createProgram(); gl.attachShader(prog, mk(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, frag(body, decl)));
      gl.linkProgram(prog); gl.useProgram(prog); gl.bindVertexArray(gl.createVertexArray()); loc = {}; tex = {};
      for (const k of ['uRes', 'uTime', 'uPtr', ...Object.keys(vals)]) loc[k] = gl.getUniformLocation(prog, k);
      Object.keys(vals).forEach((k) => push(k, vals[k]));
    }
    function push(k, v) {
      if (!loc[k]) return; gl.useProgram(prog);
      if (isTex(v)) {
        const unit = tex[k]?.unit ?? Object.keys(tex).length, t = tex[k]?.t ?? gl.createTexture(); tex[k] = { unit, t };
        gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.MIRRORED_REPEAT);
        gl.uniform1i(loc[k], unit);
      } else if (isHex(v)) gl.uniform3fv(loc[k], hex(v));
      else if (Array.isArray(v)) gl['uniform' + v.length + 'fv'](loc[k], v);
      else gl.uniform1f(loc[k], v);
    }
    function size() {
      const w = width || canvas.clientWidth || 1, h = height || canvas.clientHeight || 1, k = quality * Math.min(dpr, Math.sqrt(maxPixels / (w * h)));
      const W = Math.max(1, Math.round(w * (width ? 1 : k))), H = Math.max(1, Math.round(h * (height ? 1 : k)));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    }
    function draw(t = time + (moving() ? (performance.now() - t0) / 1000 : 0)) {
      if (gl.isContextLost()) return; size(); gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(prog);
      gl.uniform2f(loc.uRes, canvas.width, canvas.height); gl.uniform1f(loc.uTime, t); gl.uniform2f(loc.uPtr, ...ptr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    const moving = () => live && on && seen && !frozen && !still.matches;
    /* a frozen field still redraws on set(), so a story keeps following the scroll. A cold browser can look slow for
       a few seconds, so the freeze is tried again twice (after 5 s and 15 s) before it becomes final. */
    function freeze() { frozen = true; canvas.dataset.frozen = '';
      if (tries < 2) retry = setTimeout(() => { frozen = false; delete canvas.dataset.frozen; gaps = []; last = warm = 0; wake(); }, [5000, 15000][tries++]); }
    const loop = (now) => {
      const gap = now - last; if (gap < 1000 / fps - 4) { raf = requestAnimationFrame(loop); return; }
      /* judge the GPU on the median of five frames: one hitch (a font, a GC, a tab switch) is not a slow GPU */
      if (last && ++warm > 2) { gaps.push(gap); if (gaps.length > 5) gaps.shift();
        if (gaps.length === 5 && [...gaps].sort((a, b) => a - b)[2] > 1000 / fps + 22) { if (quality * .72 >= floor) quality *= .72; else freeze(); gaps = []; } }
      last = now; draw(); raf = moving() ? requestAnimationFrame(loop) : 0; if (!raf) last = warm = 0; };
    const wake = () => { if (!raf) raf = requestAnimationFrame(moving() ? loop : () => { raf = 0; draw(); }); };
    const ro = new ResizeObserver(wake), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = warm = 0; if (seen) wake(); });
    const vis = () => { on = !document.hidden; last = warm = 0; if (on) wake(); };   /* a pause is not slowness: restart the meter */
    const move = (e) => { const r = canvas.getBoundingClientRect(); ptr = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; if (opt.pointer && !moving()) wake(); };
    const lost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; }, back = () => { build(); wake(); };
    build(); draw();
    if (!opt.once) { ro.observe(canvas); io.observe(canvas); document.addEventListener('visibilitychange', vis); still.addEventListener('change', wake);
      canvas.addEventListener('webglcontextlost', lost); canvas.addEventListener('webglcontextrestored', back); if (opt.pointer) addEventListener('pointermove', move, { passive: true }); wake(); }
    return { ok: true, gl, draw, rate(n) { if (n !== fps) { fps = n; gaps = []; last = warm = 0; } wake(); }, set(o) { Object.entries(o).forEach(([k, v]) => push(k, vals[k] = v)); wake(); },
      destroy() { cancelAnimationFrame(raf); clearTimeout(retry); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis); still.removeEventListener('change', wake);
        removeEventListener('pointermove', move); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
  }

  /* ---------------------------------------------------------------------------------------------------------------
   * Procedural photographs. Stand-ins so every example runs with no third-party image. In a real project you replace
   * them with the client's photograph, render or illustration: the treatment stays, the subject changes.
   * ------------------------------------------------------------------------------------------------------------- */
  const SUBJECTS = {
    petal: /* glsl */ `
    vec2 leaf(vec2 p, float a, float len, float wid, float bend, float seed){
      p=rot(a)*p; float u=p.y/len; p.x+=bend*u*u*len; float k=clamp(u,0.,1.);
      float w=wid*pow(max(0.,sin(PI*pow(k,.72))),.72)+.0006; float v=clamp(p.x/w,-1.,1.);
      float al=smoothstep(.006,-.004,abs(p.x)-w)*step(0.,u)*step(u,1.);
      float vein=.5+.5*sin(v*15.+3.*noise(p*9.+seed)); float curl=smoothstep(.62,1.,u);
      float l=.05+.95*pow(clamp(.42+.46*v*sin(a*.5+1.)+.5*(u-.28),0.,1.),1.5); l*=mix(.5,1.,1.-v*v*.85);
      l+=.06*vein*(1.-u)+.3*curl*(1.-abs(v)); l*=.15+.85*smoothstep(0.,.42,u); return vec2(l,al); }
    vec4 shade(vec2 uv, vec2 p){ p*=1.06; p.y+=.50; vec3 col=vec3(.004); float shadow=1.;
      for(int i=0;i<13;i++){ float f=float(i), r=f<5.?0.:f<9.?1.:2.; float n=r<.5?5.:r<1.5?4.:4.; float j=r<.5?f:r<1.5?f-5.:f-9.;
        float a=mix(-1.45,1.45,(j+.5)/n)+.14*sin(f*7.3); if(r>.5) a*=r>1.5?.52:.8;
        vec2 q=leaf(p, a, (r<.5?1.02:r<1.5?.86:.6)*(1.+.1*sin(f*3.1)), (r<.5?.165:r<1.5?.15:.12), .20*sin(f*2.7), f);
        vec2 s=leaf(p-vec2(.02,-.025), a, (r<.5?1.02:r<1.5?.86:.6)*(1.+.1*sin(f*3.1)), (r<.5?.175:r<1.5?.16:.13), .20*sin(f*2.7), f);
        col=mix(col, col*.42, s.y*.75); col=mix(col, vec3(q.x*(.72+.14*r)), q.y); }
      for(int i=0;i<7;i++){ float f=float(i)-3.; vec2 q=rot(f*.16)*p; float l=.34+.05*sin(f*5.); float d=abs(q.x+.05*q.y*f*.2)-.006;
        col=mix(col,vec3(.8),smoothstep(.004,-.002,d)*step(0.,q.y)*step(q.y,l)); col=mix(col,vec3(1.1),smoothstep(.02,.012,length(q-vec2(0,l)))); }
      return vec4(col,1.); }`,
    drape: /* glsl */ `
    float cloth(vec2 p){ float w=noise(p*vec2(.85,.42)+3.), v=noise(p*vec2(1.9,.5)+9.); p.x+=.42*w+.10*v; float a=p.x*5.2+1.5*w;
      float f=.62*sin(a)+.20*sin(a*2.07+2.2*v)+.07*sin(a*4.3+3.*w); return f; }
    vec4 shade(vec2 uv, vec2 p){ p=rot(.15)*p*1.25+vec2(.35,.0); vec2 e=vec2(.006,0.); float h=cloth(p);
      vec3 n=normalize(vec3((cloth(p-e.xy)-cloth(p+e.xy))*15.,(cloth(p-e.yx)-cloth(p+e.yx))*15.,1.)); vec3 l=normalize(vec3(-.66,.34,.60));
      float d=max(dot(n,l),0.), s=pow(max(dot(reflect(-l,n),vec3(0,0,1)),0.),18.), ao=smoothstep(-.95,.75,h), rim=pow(1.-n.z,3.);
      float v=.006+.78*d*d*ao+.30*s*ao+.05*rim; v*=mix(.18,1.15,smoothstep(.0,1.05,.25*uv.x+.85*uv.y)); return vec4(vec3(v),1.); }`,
    dune: /* glsl */ `
    float ridge(float x, float s){ return .55*noise(vec2(x*1.1+s,s))+.30*noise(vec2(x*2.6+s*3.,s))+.04*noise(vec2(x*9.,s)); }
    vec4 shade(vec2 uv, vec2 p){ vec3 sky=mixLab(lin(vec3(.93,.80,.68)),lin(vec3(.36,.48,.58)),smoothstep(.36,1.02,uv.y)); vec3 c=sky;
      c+=.35*exp(-18.*length((p-vec2(.36,.14))*vec2(1.,1.2)))*lin(vec3(1.,.86,.66));
      for(int i=0;i<5;i++){ float f=float(i); float b=.50-.105*f; float y=b+(.10+.035*f)*(ridge(p.x*(.8-.06*f),f*4.7)-.42)*2.;
        if(uv.y<y){ float e=.006; float g=(ridge((p.x+e)*(.8-.06*f),f*4.7)-ridge((p.x-e)*(.8-.06*f),f*4.7))/(2.*e); float dep=(y-uv.y);
          float warp=noise(vec2(p.x*1.6+f*3.,dep*7.)); float t=fract(p.x*(.42+.06*f)+f*.37+.20*sin(dep*9.+f*2.)+dep*(.75-.12*f)+.10*warp);
          float sideS=smoothstep(.0,.012+.01*f,t)*(1.-smoothstep(.30,.96,t)); sideS=clamp(sideS+.16*clamp(-g,-1.,1.),0.,1.);
          float rip=.5+.5*sin(dep*(170.-22.*f)+7.*warp+p.x*10.); vec3 lit=lin(vec3(.95,.66,.42)), sh=lin(vec3(.24,.13,.13));
          vec3 s=mixLab(sh,lit,sideS)*(.86+.14*rip*smoothstep(1.,4.,f)); s=mixLab(s,sky,.78-.19*f); c=s; } }
      vec2 q=p-vec2(.02,-.165); float body=length(max(abs(q-vec2(0.,.021))-vec2(.0034,.016),0.))-.0028; float head=length(q-vec2(0.,.0475))-.0052;
      c=mix(c,lin(vec3(.06,.04,.05)),smoothstep(.0016,-.0006,min(body,head)));
      vec2 sh=rot(-1.22)*(q-vec2(0.,.004)); c=mix(c,c*.28,smoothstep(.004,-.001,abs(sh.x)-.0035-.02*max(-sh.y,0.))*step(sh.y,0.)*step(-.19,sh.y)*(1.+4.*sh.y));
      return vec4(c,1.); }`,
    canyon: /* glsl */ `
    vec4 shade(vec2 uv, vec2 p){ p.y-=.10; p.x+=.06; vec3 sky=mixLab(lin(vec3(.86,.83,.76)),lin(vec3(.47,.57,.62)),smoothstep(-.02,.46,p.y)); vec3 c=sky; float best=1e3;
      for(int k=0;k<3;k++){ float W=.50+.10*float(k); float z=W/max(abs(p.x),.004); float side=sign(p.x); float blk=floor(z*.62+float(k)*.37); float H=.9+2.6*hash(vec2(blk,side+float(k)*7.));
        float h=p.y*z; if(h<H && z<best && z<26.){ vec2 g=vec2(z*5.2,h*7.5); vec2 id=floor(g), f=fract(g); float win=step(.16,f.x)*step(f.x,.84)*step(.20,f.y)*step(f.y,.80);
          float lit=step(.93,hash(id+blk)); float sun=side>0.?.18:.95; vec3 wall=lin(mix(vec3(.15,.14,.14),vec3(.44,.37,.31),hash(vec2(blk,9.)))*mix(.55,1.1,sun));
          vec3 glass=mix(lin(vec3(.07,.08,.10)),sky*.55,.35+.5*hash(id*1.7)); vec3 s=mix(wall,glass,win); s+=win*lit*lin(vec3(1.,.72,.38))*.9; s*=.55+.45*smoothstep(-.4,1.6,h);
          c=mixLab(s,sky,1.-exp(-z*.105)); best=z; } }
      if(p.y<0.){ float z=.20/max(-p.y,.002); float gx=p.x*z; if(z<best && abs(gx)<.50){ vec3 road=lin(vec3(.17,.17,.18))*(.75+.4*fbm(vec2(gx*20.,z*5.)));
          road+=.5*smoothstep(.012,.0,abs(abs(gx)-.17))*step(.5,fract(z*1.1)); float zeb=step(.5,fract(gx*13.))*smoothstep(.06,.02,abs(z-1.72)); road=mix(road,lin(vec3(.82)),zeb*.75);
          for(int i=0;i<5;i++){ float f=float(i); float lane=-.34+.17*f; float t=fract(f*.37+.11); float zz=mix(.75,5.5,t); float bx=smoothstep(.052,.03,abs(gx-lane))*smoothstep(.22,.10,abs(z-zz));
            vec3 car=f<1.5?lin(vec3(.93)):f<2.5?lin(vec3(.95,.66,.05)):lin(vec3(.12,.13,.15)); road=mix(road,car,bx*.95);
            road+=(f<2.5?lin(vec3(1.,.25,.12)):lin(vec3(1.,.9,.7)))*.9*smoothstep(.02,.0,abs(abs(gx-lane)-.03))*smoothstep(.95,0.,abs(z-zz-.5)); }
          road*=.8+.5*smoothstep(.5,0.,abs(gx-.2)); c=mixLab(road,sky,1.-exp(-z*.07)); } }
      c*=.86+.14*smoothstep(1.2,.2,length(p)); c=mix(c,c*c*1.5+.02*c,.22); return vec4(c,1.); }`,
  };
  /* subject('petal', 1200, 800) -> a plain canvas you can drawImage, feed to mount() as a texture, or turn into a blob URL */
  function subject(name, w = 1200, h = 800) {
    const c = document.createElement('canvas'); const r = mount(c, SUBJECTS[name], { width: w, height: h, once: true, maxPixels: w * h });
    const out = document.createElement('canvas'); out.width = w; out.height = h; if (r.ok) { out.getContext('2d').drawImage(c, 0, 0); r.destroy(); } return out;
  }
  const url = (name, w, h) => subject(name, w, h).toDataURL('image/jpeg', .9);
  window.NoriGL = { mount, subject, url, CHUNK, SUBJECTS };
})();
