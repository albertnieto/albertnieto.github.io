(() => {
  const mount = document.querySelector('.cover-art');
  if (!mount || !window.THREE || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 100);
  camera.position.z = 13;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(mount.clientWidth, mount.clientHeight);
  renderer.domElement.className = 'profile-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  mount.prepend(renderer.domElement);

  const vertices = [];
  const count = Math.min(130, Math.round(mount.clientWidth / 6));
  for (let index = 0; index < count; index += 1) {
    vertices.push((Math.random() - 0.5) * 21, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 2);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  const material = new THREE.PointsMaterial({ color: 0xd8fa72, size: 0.035, transparent: true, opacity: 0.7 });
  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  const resize = new ResizeObserver(() => {
    const width = mount.clientWidth;
    const height = mount.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
  resize.observe(mount);

  let frame;
  function animate() {
    particles.rotation.y += 0.00035;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(animate);
  }

  const visibility = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      if (!frame) animate();
    } else if (frame) {
      cancelAnimationFrame(frame);
      frame = undefined;
    }
  });
  visibility.observe(mount);
})();
