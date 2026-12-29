/** El sol: un solo shader a pantalla completa, sin librerías. */

export interface SunState {
  /** Centro, en fracción de la pantalla (0 a 1, y desde abajo). */
  x: number;
  y: number;
  /** Radio, en fracción del lado corto. */
  r: number;
  /** Altura del horizonte, desde abajo. */
  h: number;
  /** 0 = un sol, 1 = el reflejo se multiplica. */
  multi: number;
}

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 res; uniform vec2 c; uniform float r,h,night,multi,t; uniform vec2 m; uniform float stir;
const vec3 AMBER=vec3(1.,.702,.278), ORANGE=vec3(1.,.42,.102), EMBER=vec3(.902,.243,0.);

float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}

vec4 disc(vec2 p, vec2 ce, float ra){
  float px=1.5/min(res.x,res.y);
  float a=1.-smoothstep(-px,px,length(p-ce)-ra);
  float k=clamp((p.y-ce.y+ra)/(2.*ra),0.,1.);
  vec3 col=mix(mix(EMBER,ORANGE,smoothstep(0.,.5,k)),AMBER,smoothstep(.45,1.,k));
  return vec4(col,a);
}

vec4 suns(vec2 p){
  vec4 s=disc(p,c,r);
  for(int i=1;i<=4;i++){
    float f=float(i);
    float on=smoothstep((f-1.)/4.,f/4.,multi);
    if(on<=0.)continue;
    float ra=r*(1.-f*.1)*on;
    vec4 a=disc(p,vec2(c.x-f*r*2.15*on,c.y),ra);
    s=mix(s,a,a.a*(1.-s.a));
  }
  return s;
}

void main(){
  float s=min(res.x,res.y);
  vec2 p=gl_FragCoord.xy/s;
  vec3 bg=vec3(1.-night);
  vec3 col=bg;

  float md=exp(-dot(p-m,p-m)*9.)*stir;

  if(p.y>=h){
    float heat=exp(-(p.y-h)*16.)*.004;
    vec2 q=p; q.x+=sin(p.y*150.-t*3.)*heat;
    vec4 d=suns(q);
    float glow=exp(-max(length(p-c)-r,0.)*3.2)*night*.26;
    col+=ORANGE*glow;
    col=mix(col,d.rgb,d.a);
  }else{
    float dep=h-p.y;
    float wob=sin(dep*62.-t*1.7)*.012+sin(dep*23.+t*1.1)*.02;
    vec2 q=vec2(p.x+wob*(.4+dep*2.6)+md*.14*sin(p.y*46.-t*5.),h+dep);
    vec4 d=suns(q);
    float wave=.5+.5*sin(pow(dep,.62)*74.-t*1.3+sin(p.x*5.+t*.5)*.7);
    float cut=.12+dep*1.05+md*.25;
    float bar=smoothstep(cut-.07,cut+.07,wave);
    float glow=exp(-max(length(vec2(p.x-c.x,(dep+h-c.y)*.6))-r,0.)*3.2)*night*.16;
    col+=ORANGE*glow*(.4+.6*wave);
    col=mix(col,d.rgb,d.a*bar);
  }
  float line=1.-smoothstep(0.,1.2/s,abs(p.y-h));
  col=mix(col,vec3(night),line*.22);
  col+=(hash(gl_FragCoord.xy)-.5)*.012*night;
  gl_FragColor=vec4(col,1.);
}`;

export type Sun = NonNullable<Awaited<ReturnType<typeof createSun>>>;

export async function createSun(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  // Compila en segundo plano: preguntar por el resultado antes de tiempo congelaría la página.
  const par = gl.getExtension('KHR_parallel_shader_compile');
  if (par) {
    for (let i = 0; !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR); i++) {
      if (i > 200 || gl.isContextLost()) return null;
      await new Promise((r) => setTimeout(r, 50));
    }
  }
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = { res: u('res'), c: u('c'), r: u('r'), h: u('h'), night: u('night'), multi: u('multi'), t: u('t'), m: u('m'), stir: u('stir') };

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();

  return {
    resize,
    draw(s: SunState, night: number, time: number, mouse: { x: number; y: number; stir: number }) {
      const w = canvas.width;
      const h = canvas.height;
      const k = Math.min(w, h);
      gl.uniform2f(U.res, w, h);
      gl.uniform2f(U.c, (s.x * w) / k, (s.y * h) / k);
      gl.uniform1f(U.r, s.r);
      gl.uniform1f(U.h, (s.h * h) / k);
      gl.uniform1f(U.night, night);
      gl.uniform1f(U.multi, s.multi);
      gl.uniform1f(U.t, time);
      gl.uniform2f(U.m, (mouse.x * w) / k, (mouse.y * h) / k);
      gl.uniform1f(U.stir, mouse.stir);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
