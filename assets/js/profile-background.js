(() => {
  const mount = document.querySelector('.cover-art');
  const canvas = mount?.querySelector('.profile-canvas');
  if (!mount || !canvas) return;

  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;

  const vertex = `
    attribute vec2 position;
    varying vec2 uv;
    void main() { uv = position * 0.5 + 0.5; gl_Position = vec4(position, 0.0, 1.0); }
  `;
  const fragment = `
    precision highp float;
    varying vec2 uv;
    uniform vec2 resolution;
    uniform float time;
    uniform float motion;
    uniform float lightMode;

    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
    }
    void main() {
      vec2 p = (uv - 0.5) * vec2(resolution.x / resolution.y, 1.0);
      float t = time * motion;
      vec2 warp = vec2(noise(p * 2.0 + vec2(t * 0.08, 2.1)), noise(p * 2.2 + vec2(-1.7, t * 0.07))) - 0.5;
      vec2 q = p + warp * 0.48;
      float field = sin(q.x * 4.2 + sin(q.y * 5.2 + t * 0.17) * 1.5) + cos(q.y * 5.0 - q.x * 1.6 + t * 0.13);
      field += (noise(q * 3.2 + t * 0.025) - 0.5) * 1.3;
      float a = smoothstep(-0.2, 1.55, field);
      float b = smoothstep(-1.0, 0.9, sin(q.x * 3.1 - q.y * 4.5 + t * 0.11) + warp.x * 1.8);
      vec3 ink = mix(vec3(0.93, 0.95, 0.98), vec3(0.018, 0.035, 0.059), 1.0 - lightMode);
      vec3 glacier = mix(vec3(0.48, 0.68, 0.88), vec3(0.20, 0.39, 0.57), 1.0 - lightMode);
      vec3 teal = mix(vec3(0.72, 0.82, 0.91), vec3(0.10, 0.33, 0.35), 1.0 - lightMode);
      vec3 ember = mix(vec3(0.84, 0.89, 0.94), vec3(0.67, 0.25, 0.13), 1.0 - lightMode);
      vec3 color = mix(ink, glacier, smoothstep(0.14, 0.92, a) * 0.88);
      color = mix(color, teal, smoothstep(0.45, 0.96, b) * smoothstep(0.0, 0.8, 1.0 - a) * 0.74);
      float warm = smoothstep(0.65, 1.0, noise(q * 1.7 + vec2(4.0, -2.0)) + sin(q.y * 4.0 + t * 0.08) * 0.16);
      color = mix(color, ember, warm * 0.52);
      float contour = 1.0 - smoothstep(0.015, 0.04, abs(fract((field + 2.0) * 1.35) - 0.5));
      color += mix(vec3(0.18, 0.34, 0.52), vec3(0.44, 0.65, 0.79), 1.0 - lightMode) * contour * 0.075;
      float grain = hash(gl_FragCoord.xy + fract(time * 17.0)) - 0.5;
      color += grain * 0.045;
      gl_FragColor = vec4(color, 1.0);
    }
  `;

  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
    return shader;
  };
  const vs = compile(gl.VERTEX_SHADER, vertex);
  const fs = compile(gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) return;
  const program = gl.createProgram();
  gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const resolution = gl.getUniformLocation(program, 'resolution');
  const time = gl.getUniformLocation(program, 'time');
  const motion = gl.getUniformLocation(program, 'motion');
  const lightMode = gl.getUniformLocation(program, 'lightMode');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = true;
  let started = performance.now();

  const draw = (now) => {
    if (!visible) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.max(1, Math.round(mount.clientWidth * dpr));
    const height = Math.max(1, Math.round(mount.clientHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; gl.viewport(0, 0, width, height); }
    gl.uniform2f(resolution, width, height);
    gl.uniform1f(time, (now - started) / 1000);
    gl.uniform1f(motion, reduceMotion.matches ? 0.0 : 1.0);
    gl.uniform1f(lightMode, document.body.classList.contains('dark-mode') ? 0.0 : 1.0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!reduceMotion.matches) requestAnimationFrame(draw);
  };
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) requestAnimationFrame(draw); }).observe(mount);
  new MutationObserver(() => requestAnimationFrame(draw)).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', () => { if (!reduceMotion.matches) requestAnimationFrame(draw); else requestAnimationFrame(draw); });
  requestAnimationFrame(draw);
})();
