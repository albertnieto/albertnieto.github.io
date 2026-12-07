(() => {
  const mount = document.querySelector('.cover-art');
  const canvas = mount?.querySelector('.profile-canvas');
  if (!mount || !canvas) return;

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
    uniform float u_hover;
    uniform float u_time;
    uniform float u_mode;
    uniform vec4 u_impulses[4];
    varying vec2 v_uv;

    float segmentDistance(vec2 p, vec2 a, vec2 b, out float along) {
      vec2 ab = b - a;
      along = clamp(dot(p - a, ab) / max(dot(ab, ab), 0.00001), 0.0, 1.0);
      return length(p - (a + ab * along));
    }

    vec2 neuron(float layer, float index, float count, float aspect) {
      return vec2((layer - 1.0) * aspect * 0.34, (index - (count - 1.0) * 0.5) * 0.19);
    }

    vec2 circuitPoint(int track, int point, float aspect) {
      float lane = float(track) - 5.5;
      float side = mod(float(track), 2.0) * 2.0 - 1.0;
      float y0 = lane * 0.065;
      float y1 = y0 + side * 0.105;
      float y2 = y0 - side * 0.04;
      float x1 = -aspect * 0.22 + (mod(float(track), 3.0) - 1.0) * 0.075;
      float x2 = aspect * 0.22 + (mod(float(track + 1), 3.0) - 1.0) * 0.075;
      if (point == 0) return vec2(-aspect * 0.52, y0);
      if (point == 1) return vec2(x1, y0);
      if (point == 2) return vec2(x1, y1);
      if (point == 3) return vec2(x2, y1);
      if (point == 4) return vec2(x2, y2);
      return vec2(aspect * 0.52, y2);
    }

    vec4 quantumWaves(float aspect) {
      vec3 ray = normalize(vec3((gl_FragCoord.xy * 2.0 - u_resolution) / u_resolution.y, -1.0));
      vec2 hoverDelta = (v_uv - u_pointer) * vec2(aspect, 1.0);
      float hoverField = exp(-dot(hoverDelta, hoverDelta) * 18.0) * u_hover;
      vec3 warp = vec3(-hoverDelta.y, hoverDelta.x, 0.0) * hoverField * 0.15;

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
          warp.xy += radial * force * 0.82;
          warp.z += force * 0.3;
        }
      }

      vec4 light = vec4(0.0);
      float z = 0.0;
      float d = 0.0;
      float s = 0.0;
      for (float i = 0.0; i < 80.0; i += 1.0) {
        vec3 p = z * ray;
        vec3 a = normalize(cos(vec3(1.0, 2.0, 0.0) + u_time - d * 8.0));
        p += warp;
        a += vec3(warp.y, -warp.x, warp.z) * 0.8;
        p.z += 5.0;
        a = a * dot(a, p) - cross(a, p);
        d = 1.0;
        for (int j = 0; j < 8; j++) {
          d += 1.0;
          a += sin(a * d + u_time).yzx / d;
        }
        d = 0.1 * abs(length(p) - 3.0) + 0.04 * abs(s = a.y);
        z += d;
        light += (cos(s + vec4(0.0, 1.0, 2.0, 0.0)) + 1.0) / max(d, 0.001) * z;
      }
      vec3 waves = 2.0 / (1.0 + exp(-2.0 * light.rgb / 30000.0)) - 1.0;
      return vec4(clamp(waves, 0.0, 1.0), 1.0);
    }

    vec4 neuralField(float aspect) {
      vec2 p = (v_uv - 0.5) * vec2(aspect, 1.0);
      vec2 pointer = (u_pointer - 0.5) * vec2(aspect, 1.0);
      float hoverActivation = u_hover * exp(-dot(p - pointer, p - pointer) * 30.0);
      vec3 color = vec3(0.003, 0.006, 0.018);

      for (int layer = 0; layer < 2; layer++) {
        float leftLayer = float(layer);
        float leftCount = layer == 0 ? 3.0 : 4.0;
        float rightCount = layer == 0 ? 4.0 : 3.0;
        for (int i = 0; i < 4; i++) {
          if (float(i) < leftCount) {
            vec2 a = neuron(leftLayer, float(i), leftCount, aspect);
            for (int j = 0; j < 4; j++) {
              if (float(j) < rightCount) {
                vec2 b = neuron(leftLayer + 1.0, float(j), rightCount, aspect);
                vec2 ab = b - a;
                float along;
                float distanceToEdge = segmentDistance(p, a, b, along);
                float edge = exp(-distanceToEdge * 74.0);
                float edgeCore = exp(-distanceToEdge * 190.0);
                float edgeNumber = float(layer * 16 + i * 4 + j);
                float idleSignal = exp(-abs(along - fract(u_time * 0.12 + edgeNumber * 0.071)) * 38.0);
                float clickedSignal = 0.0;
                float hoveredSignal = 0.0;
                for (int k = 0; k < 4; k++) {
                  vec4 impulse = u_impulses[k];
                  float age = u_time - impulse.z;
                  if (age >= 0.0 && age < 3.2) {
                    vec2 clickPoint = (impulse.xy - 0.5) * vec2(aspect, 1.0);
                    float clickAlong;
                    float clickDistance = segmentDistance(clickPoint, a, b, clickAlong);
                    float target = clamp(clickAlong + age * 0.46, 0.0, 1.0);
                    clickedSignal += exp(-abs(along - target) * 48.0) * exp(-clickDistance * 5.0) * exp(-age * 0.65) * impulse.w;
                  }
                }
                float pointerAlong;
                float pointerDistance = segmentDistance(pointer, a, b, pointerAlong);
                hoveredSignal = exp(-abs(along - pointerAlong) * 42.0) * exp(-pointerDistance * 11.0) * hoverActivation;
                float connection = 0.035 + idleSignal * 0.11 + clickedSignal * 0.8 + hoveredSignal * 0.26;
                float tint = fract(edgeNumber * 0.163);
                vec3 synapse = mix(vec3(0.12, 0.68, 0.96), vec3(0.76, 0.31, 1.0), tint);
                color += synapse * edge * connection + synapse * edgeCore * 0.14;
              }
            }
          }
        }
      }

      for (int layer = 0; layer < 3; layer++) {
        float layerValue = float(layer);
        float count = layer == 1 ? 4.0 : 3.0;
        for (int i = 0; i < 4; i++) {
          if (float(i) < count) {
            vec2 n = neuron(layerValue, float(i), count, aspect);
            vec2 delta = p - n;
            float diamond = abs(delta.x) + abs(delta.y);
            float nodeCore = exp(-diamond * 105.0);
            float nodeHalo = exp(-diamond * 20.0);
            float activation = 0.0;
            for (int k = 0; k < 4; k++) {
              vec4 impulse = u_impulses[k];
              float age = u_time - impulse.z;
              if (age >= 0.0 && age < 3.2) {
                vec2 clickPoint = (impulse.xy - 0.5) * vec2(aspect, 1.0);
                activation += exp(-length(clickPoint - n) * 8.0) * exp(-age * 0.7) * impulse.w;
              }
            }
            vec3 nodeColor = layer == 1 ? vec3(0.9, 0.45, 1.0) : vec3(0.42, 0.88, 1.0);
            color += nodeColor * (nodeCore * (0.72 + activation * 0.8) + nodeHalo * (0.08 + hoverActivation * 0.1));
          }
        }
      }
      return vec4(clamp(color, 0.0, 1.0), 1.0);
    }

    vec4 circuitField(float aspect) {
      vec2 p = (v_uv - 0.5) * vec2(aspect, 1.0);
      vec2 pointer = (u_pointer - 0.5) * vec2(aspect, 1.0);
      vec3 color = vec3(0.002, 0.009, 0.018);
      float boardGrid = max(0.0, 1.0 - min(abs(fract(p.x * 17.0) - 0.5), abs(fract(p.y * 45.0) - 0.5)) * 80.0);
      color += vec3(0.006, 0.026, 0.035) * boardGrid;

      for (int track = 0; track < 12; track++) {
        for (int segment = 0; segment < 5; segment++) {
          vec2 a = circuitPoint(track, segment, aspect);
          vec2 b = circuitPoint(track, segment + 1, aspect);
          vec2 ab = b - a;
          float along;
          float distanceToTrace = segmentDistance(p, a, b, along);
          float trace = exp(-distanceToTrace * 82.0);
          float traceCore = exp(-distanceToTrace * 210.0);
          float pathPhase = float(track) * 0.107 + float(segment) * 0.19;
          float idleData = exp(-abs(along - fract(u_time * 0.15 + pathPhase)) * 48.0);
          float clickedData = 0.0;
          for (int k = 0; k < 4; k++) {
            vec4 impulse = u_impulses[k];
            float age = u_time - impulse.z;
            if (age >= 0.0 && age < 3.2) {
              vec2 clickPoint = (impulse.xy - 0.5) * vec2(aspect, 1.0);
              float clickAlong;
              float clickDistance = segmentDistance(clickPoint, a, b, clickAlong);
              float dataPosition = clamp(clickAlong + age * 0.56, 0.0, 1.0);
              clickedData += exp(-abs(along - dataPosition) * 52.0) * exp(-clickDistance * 6.0) * exp(-age * 0.62) * impulse.w;
            }
          }
          float pointerAlong;
          float pointerDistance = segmentDistance(pointer, a, b, pointerAlong);
          float hoverData = exp(-abs(along - pointerAlong) * 44.0) * exp(-pointerDistance * 13.0) * u_hover;
          float energy = 0.035 + idleData * 0.16 + clickedData * 1.1 + hoverData * 0.3;
          float hue = mod(float(track), 4.0);
          vec3 traceColor = hue < 1.0 ? vec3(0.14, 0.78, 0.92) : (hue < 2.0 ? vec3(0.18, 0.48, 1.0) : (hue < 3.0 ? vec3(0.21, 0.92, 0.75) : vec3(1.0, 0.62, 0.25)));
          color += traceColor * (trace * energy + traceCore * 0.17);
        }

        for (int point = 1; point < 5; point++) {
          vec2 via = circuitPoint(track, point, aspect);
          float pad = max(abs(p.x - via.x), abs(p.y - via.y));
          float padLight = exp(-pad * 105.0);
          color += vec3(0.12, 0.64, 0.8) * padLight * 0.24;
        }
      }
      return vec4(clamp(color, 0.0, 1.0), 1.0);
    }

    void main() {
      float aspect = u_resolution.x / u_resolution.y;
      if (u_mode < 0.5) gl_FragColor = quantumWaves(aspect);
      else if (u_mode < 1.5) gl_FragColor = neuralField(aspect);
      else gl_FragColor = circuitField(aspect);
    }
  `;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Profile shader compile error:', gl.getShaderInfoLog(shader));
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
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error('Profile shader link error:', gl.getProgramInfoLog(program));
    return;
  }

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  gl.useProgram(program);
  const position = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const resolutionLocation = gl.getUniformLocation(program, 'u_resolution');
  const pointerLocation = gl.getUniformLocation(program, 'u_pointer');
  const hoverLocation = gl.getUniformLocation(program, 'u_hover');
  const timeLocation = gl.getUniformLocation(program, 'u_time');
  const modeLocation = gl.getUniformLocation(program, 'u_mode');
  const impulsesLocation = gl.getUniformLocation(program, 'u_impulses[0]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const modeButtons = [...mount.querySelectorAll('[data-shader]')];
  const sourceLink = document.querySelector('.cover-source');
  const modeValues = { quantum: 0, 'machine-learning': 1, 'computer-science': 2 };
  const impulseData = new Float32Array(16);
  const impulses = Array.from({ length: 4 }, () => ({ x: 0.5, y: 0.5, time: -100.0, strength: 0.0 }));
  let nextImpulse = 0;
  let mode = 'quantum';
  let visible = false;
  let frame = 0;
  let timeOrigin = performance.now();
  let pointerX = 0.5;
  let pointerY = 0.5;
  let targetPointerX = 0.5;
  let targetPointerY = 0.5;
  let hover = 0.0;
  let targetHover = 0.0;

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
    pointerX += (targetPointerX - pointerX) * 0.11;
    pointerY += (targetPointerY - pointerY) * 0.11;
    hover += (targetHover - hover) * 0.14;
    gl.uniform1f(timeLocation, time);
    gl.uniform2f(pointerLocation, pointerX, pointerY);
    gl.uniform1f(hoverLocation, hover);
    gl.uniform1f(modeLocation, modeValues[mode]);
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

  mount.addEventListener('pointermove', (event) => {
    const rect = mount.getBoundingClientRect();
    targetPointerX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    targetPointerY = 1.0 - Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    targetHover = 1.0;
    if (reducedMotion.matches && visible) draw(performance.now());
  }, { passive: true });
  mount.addEventListener('pointerleave', () => {
    targetPointerX = 0.5;
    targetPointerY = 0.5;
    targetHover = 0.0;
  }, { passive: true });

  mount.addEventListener('click', (event) => {
    if (event.target.closest('button, a')) return;
    const rect = mount.getBoundingClientRect();
    const now = performance.now();
    impulses[nextImpulse] = {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: 1.0 - Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
      time: reducedMotion.matches ? 0.0 : (now - timeOrigin) * 0.001,
      strength: 1.0
    };
    nextImpulse = (nextImpulse + 1) % impulses.length;
    if (reducedMotion.matches && visible) draw(now);
  });

  modeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const nextMode = button.dataset.shader;
      if (!Object.hasOwn(modeValues, nextMode)) return;
      mode = nextMode;
      impulses.forEach((impulse) => { impulse.time = -100.0; impulse.strength = 0.0; });
      modeButtons.forEach((item) => {
        const selected = item === button;
        item.classList.toggle('is-active', selected);
        item.setAttribute('aria-pressed', String(selected));
      });
      if (sourceLink) sourceLink.hidden = nextMode !== 'quantum';
      if (reducedMotion.matches && visible) draw(performance.now());
    });
  });

  reducedMotion.addEventListener?.('change', () => {
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    timeOrigin = performance.now();
    start();
  });
  mount.prepend(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else if (frame) { cancelAnimationFrame(frame); frame = 0; }
  });
  visibility.observe(mount);
  new ResizeObserver(() => { if (visible) draw(performance.now()); }).observe(mount);
})();
