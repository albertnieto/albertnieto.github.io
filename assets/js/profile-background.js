(() => {
  const mount = document.querySelector('.cover-art');
  if (!mount) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'profile-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;

  const vertexSource = `
    attribute vec2 a_position;
    varying vec2 v_uv;
    void main() {
      v_uv = a_position * 0.5 + 0.5;
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
  `;

  const fragmentSource = `
    precision highp float;
    uniform vec2 u_resolution;
    uniform vec2 u_pointer;
    uniform float u_time;
    varying vec2 v_uv;

    void main() {
      vec2 fc = gl_FragCoord.xy;
      vec2 centered = (fc * 2.0 - u_resolution) / u_resolution.y;
      vec3 ray = normalize(vec3(centered, -1.0));
      vec2 pointer = (u_pointer - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0);
      ray.xy += pointer * 0.20;
      ray = normalize(ray);

      vec4 o = vec4(0.0);
      float z = 0.0;
      for (float i = 0.0; i < 80.0; i += 1.0) {
        vec3 p = z * ray;
        vec3 a = normalize(cos(vec3(1.0, 2.0, 0.0) + u_time - z * 8.0));
        p.z += 5.0;
        a = a * dot(a, p) - cross(a, p);
        float d = 1.0;
        for (int j = 0; j < 9; j++) {
          a += sin(a * d + u_time).yzx / d;
          d += 1.0;
        }
        float s = a.y;
        float stepSize = 0.1 * abs(length(p) - 3.0) + 0.04 * abs(s);
        z += stepSize;
        o += (cos(s + vec4(0.0, 1.0, 2.0, 0.0)) + 1.0) / max(stepSize, 0.001) * z;
      }

      vec3 scaledLight = o.rgb / 3000.0;
      vec3 glow = (1.0 - exp(-2.0 * scaledLight)) / (1.0 + exp(-2.0 * scaledLight));
      vec3 phosphor = vec3(glow.r * 0.48 + glow.g * 0.12, glow.g * 0.82 + glow.b * 0.14, glow.b * 0.92 + glow.r * 0.18);
      vec3 color = vec3(0.012, 0.024, 0.043) + phosphor * vec3(0.14, 0.42, 0.72);
      gl_FragColor = vec4(color, 1.0);
    }
  `;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  const vertex = compile(gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertex || !fragment) return;
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  gl.useProgram(program);
  const position = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const resolutionLocation = gl.getUniformLocation(program, 'u_resolution');
  const pointerLocation = gl.getUniformLocation(program, 'u_pointer');
  const timeLocation = gl.getUniformLocation(program, 'u_time');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };
  let visible = false;
  let frame = 0;
  let timeOrigin = performance.now();

  function resize() {
    const rect = mount.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 1);
    const width = Math.max(1, Math.round(rect.width * ratio));
    const height = Math.max(1, Math.round(rect.height * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.uniform2f(resolutionLocation, width, height);
  }

  function draw(now) {
    resize();
    if (reducedMotion.matches) {
      pointer.x = pointer.targetX;
      pointer.y = pointer.targetY;
    } else {
      pointer.x += (pointer.targetX - pointer.x) * 0.08;
      pointer.y += (pointer.targetY - pointer.y) * 0.08;
    }
    gl.uniform2f(pointerLocation, pointer.x, pointer.y);
    gl.uniform1f(timeLocation, reducedMotion.matches ? 0.0 : (now - timeOrigin) * 0.00022);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  function animate(now) {
    if (!visible) { frame = 0; return; }
    draw(now);
    if (!reducedMotion.matches) frame = requestAnimationFrame(animate);
    else frame = 0;
  }

  function start() {
    if (!visible) return;
    if (reducedMotion.matches) draw(performance.now());
    else if (!frame) frame = requestAnimationFrame(animate);
  }

  mount.prepend(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else if (frame) { cancelAnimationFrame(frame); frame = 0; }
  });
  observer.observe(mount);

  mount.addEventListener('pointermove', (event) => {
    const rect = mount.getBoundingClientRect();
    pointer.targetX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    pointer.targetY = 1 - Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    if (reducedMotion.matches && visible) draw(performance.now());
  }, { passive: true });
  mount.addEventListener('pointerleave', () => {
    pointer.targetX = 0.5;
    pointer.targetY = 0.5;
  }, { passive: true });
  reducedMotion.addEventListener?.('change', () => {
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    timeOrigin = performance.now();
    start();
  });
  new ResizeObserver(() => { if (visible) draw(performance.now()); }).observe(mount);
})();
