// A ray-sphere intersection gives us the visible hemisphere and its normal.
// Light, terrain and atmospheric scattering all move with the same camera.
const vertex = `
attribute vec2 position;
void main(){ gl_Position=vec4(position,0.,1.); }
`;
const fragment = `
precision highp float;
uniform vec2 resolution;
uniform vec2 center;
uniform float radius;
uniform float sun;
uniform float spin;
uniform sampler2D noiseField;

float noise(vec2 p){
  return texture2D(noiseField,p).r;
}
float terrain(vec2 p){
  float mass=0., strength=.53;
  for(int i=0;i<6;i++){
    mass+=noise(p)*strength;
    p=mat2(1.68,1.15,-1.15,1.68)*p;
    strength*=.51;
  }
  return mass;
}
void main() {
  vec2 screen=vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y);
  vec2 p=(screen-center)/radius;
  float r=length(p);
  vec2 light=vec2(sin(sun),-cos(sun));
  float incidence=dot(p/max(r,.001),light);
  float daylight=pow(max(0.,.5+.5*incidence),6.);
  float rim=(r-1.)*radius;
  float scale=clamp(radius*.001,.3,1.5);
  vec2 flare=(p-light)*radius/scale;
  float distanceToSun=length(flare);
  vec3 ember=vec3(1.,.25,.035);
  vec3 yellow=vec3(1.,.63,.22);
  vec3 color=vec3(0.0);
  if(r>1.){
    color+=ember*daylight*(.38*exp(-rim/(68.*scale))+.68*exp(-rim/(14.*scale)));
    color+=yellow*(.1+.9*daylight)*exp(-rim/(2.4*scale));
  }else{
    vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));
    vec2 uv=vec2(atan(n.x,n.z)+spin,asin(n.y))*.041;
    float ground=terrain(uv);
    float fissure=noise(uv*31.);
    float detail=noise(uv*112.);
    float ridges=abs(ground-.47);
    float valley=1.-smoothstep(.001,.11,ridges);
    float broken=noise(uv*12.)*.29+fissure*.3+detail*.41;
    vec3 rock=mix(vec3(.035,.037,.047),vec3(.22,.133,.073),ground);
    float scatter=exp(-n.z*6.);
    float lightOnSurface=pow(max(0.,dot(n,normalize(vec3(light,-1.55)))),2.);
    float shade=.1+daylight*(lightOnSurface*6.+scatter);
    color+=rock*(.2+broken*1.55+ground)*shade;
    color+=vec3(.025,.018,.018)*(.12+ground)*broken;
    float lights=pow(max(0.,valley*broken),4.)*3.8;
    color+=vec3(1.,.37,.08)*lights*(.28+daylight*.95);
    color+=ember*scatter*daylight*(1.25+.64*broken);
    color+=yellow*(.11+1.45*daylight)*exp(rim/(3.4*scale));
  }
  // Anamorphic streak and a soft, warm penumbra at the point of sunrise.
  color+=vec3(1.,.33,.055)*.46*exp(-distanceToSun/120.);
  color+=vec3(1.,.58,.15)*2.5*exp(-distanceToSun/27.);
  color+=vec3(1.,.9,.59)*3.1*exp(-distanceToSun/8.);
  color+=vec3(1.,.45,.14)*exp(-abs(flare.y)*.72-abs(flare.x)/155.)*.87;
  float alpha=r<=1.?1.:clamp(max(max(color.r,color.g),color.b),0.,1.);
  gl_FragColor=vec4(color,alpha);
}
`;

export function planetRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const mesh = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  let seed = 1771;
  const values = Uint8Array.from(
    { length: 512 * 512 },
    () => (seed = (seed * 16807) % 2147483647) % 256,
  );
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 512, 512, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, values);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const [resolution, center, radius, sun, spin] = ["resolution", "center", "radius", "sun", "spin"].map(
    (name) => gl.getUniformLocation(program, name),
  );
  return {
    draw(x: number, y: number, r: number, angle: number, turn: number) {
      const k = canvas.width / canvas.clientWidth;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolution, canvas.width, canvas.height);
      gl.uniform2f(center, k * x, k * y);
      gl.uniform1f(radius, k * r);
      gl.uniform1f(sun, angle);
      gl.uniform1f(spin, turn);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(mesh);
      gl.deleteProgram(program);
    },
  };
}
