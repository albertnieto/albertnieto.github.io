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
    uniform float u_time;
    uniform vec4 u_impulses[4];
    varying vec2 v_uv;

    void main() {
      vec2 fc = gl_FragCoord.xy;
      float aspect = u_resolution.x / u_resolution.y;
      vec3 clickWarp = vec3(0.0);
      for (int k = 0; k < 4; k++) {
        vec4 impulse = u_impulses[k];
        float age = u_time - impulse.z;
        if (age >= 0.0 && age < 3.2) {
          vec2 delta = (v_uv - impulse.xy) * vec2(aspect, 1.0);
          float distanceToClick = length(delta);
          float waveRadius = age * 0.78;
          float front = exp(-pow((distanceToClick - waveRadius) * 13.0, 2.0)) * exp(-age * 0.72);
          float force = cos(distanceToClick * 32.0 - age * 10.0) * front * impulse.w;
          vec2 radial = delta / max(distanceToClick, 0.0001);
          clickWarp.xy += radial * force * 0.82;
          clickWarp.z += force * 0.3;
        }
      }

      vec4 o = vec4(0.0);
      float z = 0.0;
      float d = 0.0;
      float s = 0.0;
      vec3 ray = normalize(vec3((fc * 2.0 - u_resolution) / u_resolution.y, -1.0));
      for (float i = 0.0; i < 80.0; i += 1.0) {
        vec3 p = z * ray;
        vec3 a = normalize(cos(vec3(1.0, 2.0, 0.0) + u_time - d * 8.0));
        p.xy += clickWarp.xy;
        p.z += clickWarp.z;
        a += vec3(clickWarp.y, -clickWarp.x, clickWarp.z) * 0.8;
        p.z += 5.0;
        a = a * dot(a, p) - cross(a, p);
        d = 1.0;
        for (int j = 0; j < 8; j++) {
          d += 1.0;
          a += sin(a * d + u_time).yzx / d;
        }
        d = 0.1 * abs(length(p) - 3.0) + 0.04 * abs(s = a.y);
        z += d;
        o += (cos(s + vec4(0.0, 1.0, 2.0, 0.0)) + 1.0) / max(d, 0.001) * z;
      }

      vec3 base = 2.0 / (1.0 + exp(-2.0 * o.rgb / 30000.0)) - 1.0;
      gl_FragColor = vec4(clamp(base, 0.0, 1.0), 1.0);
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
  const timeLocation = gl.getUniformLocation(program, 'u_time');
  const impulsesLocation = gl.getUniformLocation(program, 'u_impulses[0]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let frame = 0;
  let timeOrigin = performance.now();
  const impulses = Array.from({ length: 4 }, () => ({ x: 0.5, y: 0.5, time: -100.0, strength: 0.0 }));
  let nextImpulse = 0;

  function resize() {
    const rect = mount.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 0.65, 768 / Math.max(rect.width, 1));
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
    const time = reducedMotion.matches ? 0.0 : (now - timeOrigin) * 0.001;
    gl.uniform1f(timeLocation, time);
    const impulseData = new Float32Array(16);
    impulses.forEach((impulse, index) => {
      const offset = index * 4;
      impulseData[offset] = impulse.x;
      impulseData[offset + 1] = impulse.y;
      impulseData[offset + 2] = impulse.time;
      impulseData[offset + 3] = impulse.strength;
    });
    gl.uniform4fv(impulsesLocation, impulseData);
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

  mount.addEventListener('click', (event) => {
    const rect = mount.getBoundingClientRect();
    const now = performance.now();
    impulses[nextImpulse] = {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: 1 - Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
      time: reducedMotion.matches ? 0.0 : (now - timeOrigin) * 0.001,
      strength: 1.0
    };
    nextImpulse = (nextImpulse + 1) % impulses.length;
    if (reducedMotion.matches && visible) draw(now);
  });
  reducedMotion.addEventListener?.('change', () => {
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    timeOrigin = performance.now();
    start();
  });
  new ResizeObserver(() => { if (visible) draw(performance.now()); }).observe(mount);
})();
