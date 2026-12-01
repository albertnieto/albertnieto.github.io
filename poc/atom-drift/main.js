const THREE = window.THREE;

const canvas = document.createElement('canvas');
canvas.id = 'atom-canvas';
canvas.setAttribute('aria-hidden', 'true');
document.body.prepend(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.setScissorTest(true);
renderer.autoClear = false;

const panels = [...document.querySelectorAll('.world')];
const colors = ['#70f4e3', '#d2a4ff', '#93efff', '#fff2d6', '#9cafff', '#ff76b1', '#fff0a2'];
const bgVertex = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
const bgFragment = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uAspect;
  uniform float uMode;
  uniform vec2 uParticle;
  uniform vec2 uMouse;
  float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float noise(vec2 p){
    vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
    return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x),f.y);
  }
  float fbm(vec2 p){
    float v=0.0, a=.5;
    for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+vec2(17.1,9.2); a*=.5; }
    return v;
  }
  void main(){
    vec2 uv=vUv;
    vec2 p=(uv-.5)*vec2(uAspect,1.0);
    vec2 atom=(uParticle-.5)*vec2(uAspect,1.0);
    float t=uTime;
    vec3 col=vec3(.012,.025,.045);
    float glow=exp(-length(p-atom)*2.1);
    if(uMode<.5){
      vec2 q=p*2.2+(uMouse-.5)*.12;
      float warp=fbm(q+vec2(t*.10,-t*.07));
      float flow=sin(q.x*2.0+sin(q.y*2.2+t*.28+warp*2.0)+t*.34);
      float caustic=pow(max(0.0,sin(q.x*8.0+sin(q.y*5.0+t*.3)+warp*5.0)),13.0);
      col=mix(vec3(.015,.055,.09),vec3(.02,.42,.45),smoothstep(-.45,.8,flow)*.72);
      col=mix(col,vec3(.28,.92,.79),caustic*.46);
      col+=vec3(.02,.26,.34)*pow(max(0.0,1.0-abs(flow)),8.0);
    } else if(uMode<1.5){
      vec2 q=p*2.4+(uMouse-.5)*.09;
      q.x+=.22*sin(q.y*1.6+t*.22);
      float clouds=fbm(q+vec2(-t*.10,t*.16));
      float wisps=fbm(q*1.7+vec2(t*.13,-t*.09));
      float density=smoothstep(.35,.8,clouds*.72+wisps*.34);
      col=mix(vec3(.018,.014,.042),vec3(.30,.11,.44),density*.8);
      col+=vec3(.28,.12,.43)*pow(density,2.4)*.7;
      col+=vec3(.22,.32,.49)*pow(max(0.0,clouds-.57),2.0)*.62;
    } else if(uMode<2.5){
      float ribbon=0.0;
      for(int i=0;i<5;i++){
        float fi=float(i);
        float y=.46*sin(p.x*(1.9+fi*.27)+t*(.53+fi*.08)+fi*1.5)+.18*cos(p.x*3.4-t*.36+fi);
        float d=abs(p.y-y);
        ribbon+=exp(-d*(24.0+fi*4.0))*(.55/(1.0+fi*.26));
      }
      float beam=exp(-abs(p.x+.68*sin(t*.2))*5.0)*.17;
      col=vec3(.012,.018,.048)+vec3(.1,.45,.83)*ribbon*.68+vec3(.28,.88,1.0)*pow(ribbon,3.0)*1.8;
      col+=vec3(.65,.12,.72)*beam;
    } else if(uMode<3.5){
      float floorLine=exp(-abs(p.y+.92)*14.0);
      float ray=exp(-pow((p.y-p.x*.30-.28),2.0)*5.0)*smoothstep(-1.3,.7,p.x)*.7;
      float shadow=exp(-((p.x-atom.x-.36)*(p.x-atom.x-.36)*5.0+(p.y-atom.y+.2)*(p.y-atom.y+.2)*24.0));
      col=vec3(.014,.025,.046)+vec3(.12,.2,.29)*floorLine*.55;
      col+=vec3(.9,.68,.38)*ray*.22;
      col*=1.0-shadow*.66;
      col+=vec3(.12,.15,.2)*shadow*.22;
    } else if(uMode<4.5){
      vec2 d=p-atom;
      float r=length(d)+.001;
      float bend=1.0/(r+.16);
      vec2 warped=p+d*(.04*bend);
      float gridX=1.0-smoothstep(.025,.075,abs(fract(warped.x*5.0)-.5));
      float gridY=1.0-smoothstep(.025,.075,abs(fract(warped.y*5.0)-.5));
      float grid=(gridX+gridY)*.18/(1.0+r*.55);
      float ring=pow(max(0.0,cos(r*18.0-t*.8)),16.0)*exp(-r*.8);
      col=vec3(.008,.015,.04)+vec3(.17,.24,.68)*grid+vec3(.29,.44,.98)*ring*.38;
      col+=vec3(.14,.28,.8)*exp(-r*1.5)*.24;
    } else if(uMode<5.5){
      vec2 q=p*2.5;
      q+=vec2(fbm(q+vec2(t*.12,0.0)),fbm(q+vec2(0.0,-t*.1)))*.95;
      float ink=fbm(q*1.6+vec2(-t*.12,t*.09));
      float vein=pow(max(0.0,sin((q.x+q.y*1.2+ink*2.0)*4.0)),9.0);
      vec3 a=vec3(.035,.008,.035), b=vec3(.6,.025,.22), c=vec3(1.0,.38,.28);
      col=mix(a,b,smoothstep(.38,.72,ink));
      col=mix(col,c,vein*.5*smoothstep(.38,.78,ink));
      col+=vec3(.14,.025,.12)*glow;
    } else {
      vec2 q=p*4.2;
      vec2 cell=floor(q), f=fract(q);
      float nearest=2.0, edge=2.0, id=0.0;
      for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
        vec2 g=vec2(float(x),float(y));
        vec2 o=vec2(hash(cell+g),hash(cell+g+23.4));
        vec2 r=g+o*.76-f;
        float d=dot(r,r);
        if(d<nearest){edge=nearest;nearest=d;id=hash(cell+g);}
        else if(d<edge){edge=d;}
      }
      float seam=smoothstep(.025,.12,edge-nearest);
      vec3 facet=mix(vec3(.035,.18,.36),vec3(.34,.12,.43),id);
      facet=mix(facet,vec3(.44,.34,.12),hash(cell+8.1)*.48);
      float refraction=.62+.38*cos(q.x*1.6-q.y*1.1+t*.18+id*6.28);
      float beam=pow(max(0.0,sin(p.x*8.0+p.y*4.0+t*.35)),22.0);
      col=facet*refraction*(.16+.68*seam)+vec3(.08,.23,.42)*(1.0-seam)*.75+vec3(.7,.84,.83)*beam*.38;
    }
    float vignette=1.0-smoothstep(.32,1.08,length(p)*.65)*.55;
    col*=vignette;
    gl_FragColor=vec4(col,1.0);
  }
`;

const sphereGeo = new THREE.SphereGeometry(1, 32, 24);
const orbitGeo = new THREE.TorusGeometry(.36, .006, 5, 80);
const trailVertex = `attribute vec2 trailUv; varying vec2 vTrailUv; void main(){ vTrailUv=trailUv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
const trailFragment = `uniform vec3 uColor; varying vec2 vTrailUv; void main(){ float edge=1.0-smoothstep(.55,1.0,abs(vTrailUv.y-.5)*2.0); float fade=pow(vTrailUv.x,1.2); gl_FragColor=vec4(uColor,edge*fade*.76); }`;
function createGlowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64,64,1,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.12,'rgba(185,255,248,.8)'); g.addColorStop(.36,'rgba(90,222,255,.25)'); g.addColorStop(1,'rgba(60,130,255,0)');
  ctx.fillStyle=g; ctx.fillRect(0,0,128,128);
  return new THREE.CanvasTexture(c);
}
const glowMap = createGlowTexture();
const makeCamera = () => new THREE.PerspectiveCamera(38, 1, .1, 60);
const worlds = [];
for (let index = 0; index < panels.length; index++) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#070b14');
  const camera = makeCamera();
  camera.position.set(0, 0, 8);
  const accent = new THREE.Color(colors[index]);
  const backdropMaterial = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uAspect: { value: 1 }, uMode: { value: index }, uParticle: { value: new THREE.Vector2(.5,.5) }, uMouse: { value: new THREE.Vector2(.5,.5) } },
    vertexShader: bgVertex, fragmentShader: bgFragment, depthWrite: false,
  });
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(13, 9), backdropMaterial);
  backdrop.position.z = -3.2;
  scene.add(backdrop);

  scene.add(new THREE.AmbientLight('#a9d8ee', 1.2));
  const key = new THREE.PointLight(accent, 38, 14);
  key.position.set(-2.2, 2.4, 3.8);
  scene.add(key);
  const fill = new THREE.PointLight('#d4e6ff', 9, 12);
  fill.position.set(2, -1.2, 2.4);
  scene.add(fill);

  const particle = new THREE.Group();
  scene.add(particle);
  const coreMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', emissive: accent, emissiveIntensity: 1.5, metalness: .12, roughness: .13, clearcoat: 1, clearcoatRoughness: .08 });
  const core = new THREE.Mesh(sphereGeo, coreMat);
  core.scale.setScalar(.155);
  core.castShadow = true;
  particle.add(core);
  const corona = new THREE.Mesh(sphereGeo, new THREE.ShaderMaterial({
    uniforms: { uColor: { value: accent } },
    vertexShader: `varying vec3 vNormal; varying vec3 vView; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); vNormal=normalize(normalMatrix*normal); vView=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; varying vec3 vNormal; varying vec3 vView; void main(){ float f=pow(1.0-max(0.0,dot(normalize(vNormal),normalize(vView))),2.1); gl_FragColor=vec4(uColor,f*.82); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide,
  }));
  corona.scale.setScalar(.27);
  particle.add(corona);
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, color: accent, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.scale.set(.95,.95,1); aura.position.z=-.03; particle.add(aura);
  const rings = [];
  for (let r = 0; r < 2; r++) {
    const ring = new THREE.Mesh(orbitGeo, new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: r ? .28 : .52, blending: THREE.AdditiveBlending, depthWrite: false }));
    ring.rotation.set(r ? 1.1 : .35, r ? .3 : -.45, r*.4);
    particle.add(ring); rings.push(ring);
  }
  const satellites = [];
  for (let s = 0; s < 2; s++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(s ? .026 : .038, 14, 10), new THREE.MeshBasicMaterial({ color: s ? '#ffffff' : accent, blending: THREE.AdditiveBlending }));
    particle.add(dot); satellites.push(dot);
  }
  const trailCount = 72;
  const trailPositions = new Float32Array(trailCount * 2 * 3);
  const trailUvs = new Float32Array(trailCount * 2 * 2);
  const trailIndices = [];
  for(let i=0;i<trailCount;i++){
    trailUvs.set([i/(trailCount-1),0,i/(trailCount-1),1],i*4);
    if(i<trailCount-1){const a=i*2,b=a+1,c=a+2,d=a+3;trailIndices.push(a,c,b,b,c,d);}
  }
  const trailGeometry = new THREE.BufferGeometry();
  trailGeometry.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3).setUsage(THREE.DynamicDrawUsage));
  trailGeometry.setAttribute('trailUv', new THREE.BufferAttribute(trailUvs, 2));
  trailGeometry.setIndex(trailIndices);
  const trail = new THREE.Mesh(trailGeometry, new THREE.ShaderMaterial({ uniforms:{uColor:{value:accent}},vertexShader:trailVertex,fragmentShader:trailFragment,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide }));
  trail.frustumCulled = false;
  scene.add(trail);

  const props = [];
  if (index === 1) {
    for (let i=0;i<10;i++) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map:glowMap, color:i%2?'#b47cff':'#ffb17a', transparent:true, opacity:.15, blending:THREE.AdditiveBlending, depthWrite:false }));
      sprite.scale.set(1.25+i%3*.45,1.6+i%4*.35,1); scene.add(sprite); props.push(sprite);
    }
  }
  if (index === 3) {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(13, 2.05), new THREE.MeshStandardMaterial({ color: '#756e68', emissive: '#171716', roughness: .88, metalness: 0 }));
    ground.position.set(0, -1.58, -.52); scene.add(ground); props.push(ground);
    const shadow = new THREE.Sprite(new THREE.SpriteMaterial({ map:glowMap, color:'#03050b', transparent:true, opacity:.92, depthWrite:false }));
    shadow.scale.set(2.15,.34,1); shadow.position.set(.5,-1.08,-.32); scene.add(shadow); props.push(shadow);
    const planeLine = new THREE.Mesh(new THREE.PlaneGeometry(13,.018), new THREE.MeshBasicMaterial({ color:'#c3a97b', transparent:true, opacity:.6 }));
    planeLine.position.set(0,-.55,-.3); scene.add(planeLine); props.push(planeLine);
  }
  if (index === 4) {
    const starPos = new Float32Array(180*3);
    for (let i=0;i<180;i++){ starPos[i*3]=(Math.random()-.5)*7; starPos[i*3+1]=(Math.random()-.5)*4.5; starPos[i*3+2]=-1.5-Math.random()*2; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(starPos,3));
    const stars = new THREE.Points(geo,new THREE.PointsMaterial({color:'#bbcaff',size:.018,transparent:true,opacity:.8})); scene.add(stars); props.push(stars);
  }
  if (index === 5) {
    for(let i=0;i<18;i++){
      const bubble=new THREE.Mesh(new THREE.SphereGeometry(.025+Math.random()*.045,12,10),new THREE.MeshBasicMaterial({color:i%2?'#ff8fd0':'#91fff1',transparent:true,opacity:.45,blending:THREE.AdditiveBlending}));
      bubble.userData={x:(Math.random()-.5)*5,y:(Math.random()-.5)*3.2,phase:Math.random()*6.28}; scene.add(bubble); props.push(bubble);
    }
  }
  if (index === 6) {
    for(let i=0;i<9;i++){
      const crystal=new THREE.Mesh(new THREE.IcosahedronGeometry(.2+Math.random()*.22,0),new THREE.MeshBasicMaterial({color:i%2?'#87caff':'#f1a7ff',wireframe:true,transparent:true,opacity:.35}));
      crystal.position.set((Math.random()-.5)*4.8,(Math.random()-.5)*2.9,-.35+Math.random()*.45); crystal.userData={phase:Math.random()*6.28}; scene.add(crystal); props.push(crystal);
    }
  }
  worlds.push({ scene,camera,backdropMaterial,particle,core,rings,satellites,trail,trailPositions,trailCount,props,accent,index });
}

const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock=new THREE.Clock();
let frameId;
const pointer={x:.5,y:.5};
const easedPointer={x:.5,y:.5};
window.addEventListener('pointermove',event=>{pointer.x=event.clientX/window.innerWidth;pointer.y=1-event.clientY/window.innerHeight;});
function updateWorld(world,time){
  const phase=world.index*.91;
  const trailPositions=world.trailPositions;
  const x=1.48*Math.sin(time*.42+phase)+.28*Math.sin(time*.91+phase*1.7)+(easedPointer.x-.5)*.34;
  const y=.86*Math.sin(time*.58+phase*1.2)+.18*Math.cos(time*.33+phase)+(easedPointer.y-.5)*.22;
  const z=.24*Math.sin(time*.74+phase);
  world.particle.position.set(x,y,z);
  world.particle.rotation.set(time*.4+phase,time*.7+phase*.6,time*.3);
  world.core.scale.setScalar(.145+.012*Math.sin(time*2.8+phase));
  world.rings.forEach((ring,i)=>{ring.rotation.z+=.003*(i? -1:1);ring.rotation.x+=.0015*(i?1:-1);});
  world.satellites.forEach((dot,i)=>{
    const a=time*(i?-.92:1.28)+phase+i*2.2;
    const r=i?.38:.31;
    dot.position.set(Math.cos(a)*r,Math.sin(a)*r*.55,Math.sin(a*1.3)*.17);
  });
  world.backdropMaterial.uniforms.uTime.value=time;
  world.backdropMaterial.uniforms.uParticle.value.set(.5+x/4.8,.5+y/3.6);
  world.backdropMaterial.uniforms.uMouse.value.set(easedPointer.x,easedPointer.y);
  for(let i=0;i<world.trailCount;i++){
    const at=i/(world.trailCount-1);
    const sample=time-(1-at)*1.4;
    const a=sample*.42+phase;
    const b=sample*.58+phase*1.2;
    const px=1.48*Math.sin(a)+.28*Math.sin(sample*.91+phase*1.7)+(easedPointer.x-.5)*.34;
    const py=.86*Math.sin(b)+.18*Math.cos(sample*.33+phase)+(easedPointer.y-.5)*.22;
    const nextA=(sample+.015)*.42+phase,nextB=(sample+.015)*.58+phase*1.2;
    const nx=1.48*Math.sin(nextA)+.28*Math.sin((sample+.015)*.91+phase*1.7);
    const ny=.86*Math.sin(nextB)+.18*Math.cos((sample+.015)*.33+phase);
    const length=Math.hypot(nx-px,ny-py)||1;
    const perpX=-(ny-py)/length,perpY=(nx-px)/length;
    const width=.006+.066*at;
    const offset=i*6;
    trailPositions[offset]=px+perpX*width;trailPositions[offset+1]=py+perpY*width;trailPositions[offset+2]=.24*Math.sin(sample*.74+phase)-.08;
    trailPositions[offset+3]=px-perpX*width;trailPositions[offset+4]=py-perpY*width;trailPositions[offset+5]=.24*Math.sin(sample*.74+phase)-.08;
  }
  world.trail.geometry.attributes.position.needsUpdate=true;
  world.trail.geometry.setDrawRange(0,(world.trailCount-1)*6);
  world.props.forEach((prop,i)=>{
    if(world.index===1){const a=time*.18+i*2.4;prop.position.set(1.6*Math.sin(a+phase),1.25*Math.cos(a*.73+phase),-1.1+(i%3)*.12);prop.material.opacity=.09+.07*(.5+.5*Math.sin(time*.7+i));}
    if(world.index===3&&i===1){prop.position.set(x+.65,-1.08+Math.max(0,z)*.08,-.32);prop.scale.set(2.15+Math.max(0,z)*.42,.34,1);}
    if(world.index===4&&prop.isPoints)prop.rotation.z=time*.012;
    if(world.index===5&&prop.isMesh){prop.position.y=prop.userData.y+.1*Math.sin(time*.65+prop.userData.phase);prop.position.x=prop.userData.x+.08*Math.sin(time*.37+prop.userData.phase);}
    if(world.index===6&&prop.isMesh){prop.rotation.x=time*.12+prop.userData.phase;prop.rotation.y=-time*.17+prop.userData.phase;prop.position.y+=.0006*Math.sin(time+prop.userData.phase);}
  });
}
function resize(){ renderer.setSize(Math.max(1,innerWidth),Math.max(1,innerHeight),false); }
function draw(){
  if(!reducedMotion)frameId=requestAnimationFrame(draw);
  const time=reducedMotion?0:clock.getElapsedTime();
  easedPointer.x+=(pointer.x-easedPointer.x)*.025;
  easedPointer.y+=(pointer.y-easedPointer.y)*.025;
  for(let i=0;i<worlds.length;i++){
    const rect=panels[i].getBoundingClientRect();
    if(rect.width<=0||rect.height<=0||rect.bottom<0||rect.top>innerHeight)continue;
    const x=Math.round(rect.left),y=Math.round(innerHeight-rect.bottom),w=Math.round(rect.width),h=Math.round(rect.height);
    renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.clear(true,true,true);
    worlds[i].camera.aspect=rect.width/rect.height;worlds[i].camera.updateProjectionMatrix();
    worlds[i].backdropMaterial.uniforms.uAspect.value=rect.width/rect.height;
    updateWorld(worlds[i],time);
    renderer.render(worlds[i].scene,worlds[i].camera);
  }
}
resize();window.addEventListener('resize',()=>{resize();if(reducedMotion)draw();});
window.addEventListener('scroll',()=>{if(!frameId)draw();},{passive:true});
draw();
