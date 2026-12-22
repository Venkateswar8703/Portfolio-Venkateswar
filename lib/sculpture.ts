// Each sample has the same index across surfaces so it can travel between them.
const tau = Math.PI * 2;
const { sin, cos, pow, PI } = Math;
export const forms = ["Trefoil knot", "Orbital shell", "Infinity loop"];

function center(t: number, shape: number) {
  if (shape === 2) return [2.65 * sin(t), 1.54 * sin(t * 2), 1.2 * cos(t)];
  const r = 2.03 + 0.96 * cos(3 * t);
  return [r * cos(2 * t), r * sin(2 * t), 1.44 * sin(3 * t)];
}

function samples(rows: number, cols: number, shape: number) {
  const out = new Float32Array(rows * cols * 4);
  let seed = 2514;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < cols; i++) {
    const t = (i / cols) * tau;
    const [x, y, z] = center(t, shape);
    const [xx, yy, zz] = center(t + 0.001, shape);
    const l = Math.hypot(xx - x, yy - y, zz - z);
    const dx = (xx - x) / l,
      dy = (yy - y) / l,
      dz = (zz - z) / l;
    const d = Math.hypot(dx, dy);
    for (let j = 0; j < rows; j++) {
      const k = (i * rows + j) * 4;
      const f = j / rows;
      // The outermost samples break away from the mesh like spray.
      const dust = rand() < 0.21 ? pow(rand(), 3) : 0;
      const v = tau * f + 2 * t + 0.42 * sin(3 * t + tau * f * 2);
      const rad =
        (shape === 2 ? 0.89 : 0.77) +
        0.095 * cos(3 * v + 2 * t) +
        0.048 * sin(v * 7 - 5 * t) +
        dust * (1.2 * rand() + 0.18);
      const a = rad * cos(v),
        b = rad * sin(v);
      const noise = 0.012 + dust * 0.86;
      let px = x + (-dy * a - dx * dz * b) / d;
      let py = y + (dx * a - dy * dz * b) / d;
      let pz = z + d * b;
      if (shape === 1) {
        const lat = (f - 0.5) * PI;
        const r = 2.56 + 0.32 * sin(6 * lat + 3 * t) * cos(lat) + 0.15 * sin(14 * lat - 2 * t) + dust;
        px = r * cos(lat) * cos(t);
        py = r * sin(lat);
        pz = r * cos(lat) * sin(t);
      }
      out[k] = px + noise * (rand() - 0.5);
      out[k + 1] = py + noise * (rand() - 0.5);
      out[k + 2] = pz + noise * (rand() - 0.5);
      out[k + 3] = (1 - dust * 0.72) * (0.5 + 0.5 * rand()) * (j % 13 === 0 ? 1.55 : 1);
    }
  }
  return out;
}

const vertex = `
  precision highp float;
  attribute vec4 shape0, shape1, shape2;
  uniform vec3 weights;
  uniform vec2 pointer;
  uniform float time, scale, pixel;
  varying vec4 tint;
  mat2 rot(float a) {
    return mat2(cos(a),sin(a),-sin(a),cos(a));
  }
  void main(){
    vec4 samplePos=shape0*weights.x + shape1*weights.y + shape2*weights.z;
    vec3 p=samplePos.xyz;
    float phase=time*.64;
    float wave=sin(1.8*p.x+2.*p.y-p.z+phase);
    p*=1.+.026*wave;
    p.xy=rot(.34*weights.x-.38*weights.z+.08*sin(phase*.6))*p.xy;
    p.yz=rot(.13+.25*sin(time*.19)+pointer.y)*p.yz;
    p.xz=rot(-.23+.34*sin(time*.16)+pointer.x+weights.y*time*.13)*p.xz;
    float perspective=1./(1.-.047*p.z);
    gl_Position=vec4(p.xy*scale*perspective,0.,1.);
    float depth=smoothstep(-2.35,2.1,p.z);
    float light=.5+.5*sin(samplePos.x*2.-samplePos.y*1.6+samplePos.z*1.2+phase*1.45);
    float shine=pow(light,5.);
    float energy=(.32+.85*depth)*samplePos.w;
    float hue=.5+.5*sin(p.y*.92+p.x*.64+phase*.44);
    vec3 color=mix(vec3(1.,.135,.035),vec3(1.,.6,.14),hue);
    color=mix(color,vec3(.97,.21,.06),smoothstep(.3,3.6,-p.y-.3*p.x)*.93);
    color+=vec3(.4,.56,.62)*shine*depth;
    tint=vec4(color,energy*(.59+.48*shine));
    gl_PointSize=max(1.2,(1.08+samplePos.w*1.05+.6*shine)*pixel*perspective);
  }
`;
const fragment = `
  precision mediump float;
  varying vec4 tint;
  void main(){
    vec2 uv=gl_PointCoord-.5;
    float r=dot(uv,uv)*4.;
    gl_FragColor=vec4(tint.rgb, tint.a*(1.-smoothstep(.04,1.,r)));
  }
`;

type State = { index: number; paused: boolean; x: number; y: number };

export function animateSurface(canvas: HTMLCanvasElement, state: State, force2D = false) {
  const small = window.matchMedia("(max-width: 720px)").matches;
  const gl = force2D
    ? null
    : canvas.getContext("webgl", {
        alpha: true,
        antialias: false,
        depth: false,
        powerPreference: "low-power",
      });
  const fallback = gl ? null : canvas.getContext("2d");
  const rows = gl ? (small ? 96 : 144) : 64;
  const cols = gl ? (small ? 640 : 1040) : 440;
  const clouds = forms.map((_, i) => samples(rows, cols, i));
  const weights = forms.map((_, i) => Number(state.index === i));
  let draw: (time: number, x: number, y: number) => void;
  let dispose = () => {};
  if (gl) {
    const program = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      throw new Error("Particle shader unavailable");
    }
    gl.useProgram(program);
    const buffers = clouds.map((cloud, i) => {
      const buf = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, cloud, gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, "shape" + i);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);
      return buf;
    });
    const uniform = (key: string) => gl.getUniformLocation(program, key);
    const w = uniform("weights"),
      p = uniform("pointer"),
      t = uniform("time"),
      s = uniform("scale"),
      px = uniform("pixel");
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);
    draw = (time, x, y) => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform3fv(w, weights);
      gl.uniform2f(p, x, y);
      gl.uniform1f(t, time);
      gl.uniform1f(s, 0.239 + 0.04 * weights[1]);
      gl.uniform1f(px, Math.max(0.68, canvas.width / (small ? 600 : 900)));
      gl.drawArrays(gl.POINTS, 0, rows * cols);
    };
    dispose = () => {
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(program);
    };
  } else if (fallback) {
    // CPU path for older GPUs and browsers that block WebGL.
    const ctx = fallback;
    draw = (time, x, y) => {
      const size = canvas.width / 2;
      ctx.clearRect(0, 0, size * 2, size * 2);
      ctx.globalCompositeOperation = "lighter";
      const angle = 0.34 * weights[0] - 0.38 * weights[2] + 0.08 * sin(time * 0.4);
      const yaw = x - 0.23 + 0.34 * sin(time * 0.16) + weights[1] * time * 0.13,
        pitch = 0.13 + 0.25 * sin(time * 0.19) + y;
      const [a, b, c] = clouds;
      const at = (i: number) => a[i] * weights[0] + b[i] * weights[1] + c[i] * weights[2];
      const radius = Math.max(1, size / 210);
      for (let i = 0; i < a.length; i += 4) {
        const u = at(i),
          v = at(i + 1),
          z = at(i + 2);
        const q = cos(angle) * u - sin(angle) * v,
          r = sin(angle) * u + cos(angle) * v;
        const yy = r * cos(pitch) - z * sin(pitch),
          zz = r * sin(pitch) + z * cos(pitch);
        const xx = q * cos(yaw) - zz * sin(yaw),
          depth = q * sin(yaw) + zz * cos(yaw);
        const scale =
          (size * (0.239 + 0.04 * weights[1]) * (1 + 0.023 * sin(1.8 * u + 2 * v - z + time * 0.64))) /
          (1 - 0.047 * depth);
        ctx.fillStyle =
          sin(2 * u - 1.6 * v + 1.2 * z + time) > 0.78 ? "#ffe7bb" : yy < -0.5 ? "#ff4c22" : "#ff872a";
        ctx.globalAlpha = Math.min(1, Math.max(0.09, 0.62 + depth * 0.21) * at(i + 3));
        ctx.fillRect(size + xx * scale, size - yy * scale, radius, radius);
      }
    };
  } else return () => {};

  let frame = 0,
    visible = true,
    time = 0,
    last = 0,
    x = 0,
    y = 0;
  function tick(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.08, (now - last) / 1000);
    if (dt < (gl ? 1 / 48 : 1 / 24)) {
      wake();
      return;
    }
    last = now;
    const ease = state.paused ? 1 : 1 - Math.exp(-dt * 5.5);
    for (let i = 0; i < weights.length; i++)
      weights[i] += ((i === state.index ? 1 : 0) - weights[i]) * ease;
    x += (state.x - x) * ease;
    y += (state.y - y) * ease;
    if (!state.paused) time += dt;
    draw(time, x, y);
    if (!state.paused) wake();
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  const resize = new ResizeObserver(() => {
    const size = Math.min(1600, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)));
    if (size && size !== canvas.width) {
      canvas.width = canvas.height = size;
      wake();
    }
  });
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  watch.observe(canvas);
  resize.observe(canvas);
  canvas.addEventListener("redraw", wake);
  document.addEventListener("visibilitychange", wake);
  wake();
  return () => {
    dispose();
    cancelAnimationFrame(frame);
    watch.disconnect();
    resize.disconnect();
    canvas.removeEventListener("redraw", wake);
    document.removeEventListener("visibilitychange", wake);
  };
}
