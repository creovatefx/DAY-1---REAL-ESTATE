import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export class ThreeScene {
  constructor() {
    this.canvas = document.querySelector('#webgl-canvas');
    if (!this.canvas) return;

    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x050505, 0.015);

    this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 6, 22);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    this.initLighting();
    this.createVilla();
    this.setupInteractivity();
    this.setupScrollAnimation();

    window.addEventListener('resize', this.onResize.bind(this));
    this.clock = new THREE.Clock();
    this.tick();
  }

  initLighting() {
    // Warm ambient
    this.scene.add(new THREE.AmbientLight('#fff5e6', 0.4));

    // Golden hour sun
    const sun = new THREE.DirectionalLight('#ffd699', 3);
    sun.position.set(15, 20, 10);
    sun.castShadow = true;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 60;
    sun.shadow.camera.left = -20;
    sun.shadow.camera.right = 20;
    sun.shadow.camera.top = 20;
    sun.shadow.camera.bottom = -20;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);

    // Cool fill
    const fill = new THREE.DirectionalLight('#aaccff', 0.6);
    fill.position.set(-10, 8, -5);
    this.scene.add(fill);

    // Warm point for interior glow
    const interior = new THREE.PointLight('#ffcc77', 1.5, 20, 2);
    interior.position.set(0, 3, 0);
    this.scene.add(interior);
  }

  createVilla() {
    this.villaGroup = new THREE.Group();

    // --- Texture generation ---
    const textureLoader = new THREE.TextureLoader();

    // Procedural concrete texture
    const concreteCanvas = document.createElement('canvas');
    concreteCanvas.width = 512;
    concreteCanvas.height = 512;
    const cctx = concreteCanvas.getContext('2d');
    cctx.fillStyle = '#d8d4ce';
    cctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 15000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const g = Math.floor(180 + Math.random() * 40);
      cctx.fillStyle = `rgba(${g},${g},${g},0.3)`;
      cctx.fillRect(x, y, Math.random() * 3 + 1, Math.random() * 3 + 1);
    }
    const concreteTexture = new THREE.CanvasTexture(concreteCanvas);
    concreteTexture.wrapS = concreteTexture.wrapT = THREE.RepeatWrapping;
    concreteTexture.repeat.set(2, 2);

    // Procedural wood texture
    const woodCanvas = document.createElement('canvas');
    woodCanvas.width = 512;
    woodCanvas.height = 512;
    const wctx = woodCanvas.getContext('2d');
    const woodGrad = wctx.createLinearGradient(0, 0, 0, 512);
    woodGrad.addColorStop(0, '#6b4226');
    woodGrad.addColorStop(0.3, '#8b5a2b');
    woodGrad.addColorStop(0.7, '#7a4e2a');
    woodGrad.addColorStop(1, '#5c3317');
    wctx.fillStyle = woodGrad;
    wctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 200; i++) {
      const y = Math.random() * 512;
      wctx.strokeStyle = `rgba(90,50,30,${Math.random() * 0.15})`;
      wctx.lineWidth = Math.random() * 2;
      wctx.beginPath();
      wctx.moveTo(0, y);
      wctx.bezierCurveTo(128, y + (Math.random() - 0.5) * 10, 384, y + (Math.random() - 0.5) * 10, 512, y + (Math.random() - 0.5) * 5);
      wctx.stroke();
    }
    const woodTexture = new THREE.CanvasTexture(woodCanvas);
    woodTexture.wrapS = woodTexture.wrapT = THREE.RepeatWrapping;

    // Procedural marble floor texture
    const marbleCanvas = document.createElement('canvas');
    marbleCanvas.width = 512;
    marbleCanvas.height = 512;
    const mctx = marbleCanvas.getContext('2d');
    mctx.fillStyle = '#1a1a1a';
    mctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 30; i++) {
      mctx.strokeStyle = `rgba(255,255,255,${Math.random() * 0.04})`;
      mctx.lineWidth = Math.random() * 3;
      mctx.beginPath();
      mctx.moveTo(Math.random() * 512, Math.random() * 512);
      mctx.bezierCurveTo(Math.random() * 512, Math.random() * 512, Math.random() * 512, Math.random() * 512, Math.random() * 512, Math.random() * 512);
      mctx.stroke();
    }
    const marbleTexture = new THREE.CanvasTexture(marbleCanvas);
    marbleTexture.wrapS = marbleTexture.wrapT = THREE.RepeatWrapping;
    marbleTexture.repeat.set(3, 3);

    // Materials
    const concreteMat = new THREE.MeshStandardMaterial({
      map: concreteTexture,
      roughness: 0.85,
      metalness: 0.05,
      color: '#e8e4de'
    });

    const darkConcreteMat = new THREE.MeshStandardMaterial({
      map: marbleTexture,
      roughness: 0.4,
      metalness: 0.3,
      color: '#1a1a1a'
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#aaddff',
      metalness: 0.0,
      roughness: 0.05,
      transmission: 0.92,
      ior: 1.52,
      thickness: 0.3,
      transparent: true,
      opacity: 0.4,
      envMapIntensity: 1.5
    });

    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTexture,
      roughness: 0.55,
      metalness: 0.05,
      color: '#9a6840'
    });

    const poolMat = new THREE.MeshStandardMaterial({
      color: '#2a8ab5',
      roughness: 0.05,
      metalness: 0.9,
      transparent: true,
      opacity: 0.85
    });

    // === GROUND PLATFORM ===
    const platform = new THREE.Mesh(new THREE.BoxGeometry(30, 0.5, 20), darkConcreteMat);
    platform.position.y = -0.25;
    platform.receiveShadow = true;
    this.villaGroup.add(platform);

    // === FIRST FLOOR ===
    // Main floor slab
    const floorSlab = new THREE.Mesh(new THREE.BoxGeometry(22, 0.4, 14), concreteMat);
    floorSlab.position.set(0, 0.2, 0);
    floorSlab.receiveShadow = true;
    this.villaGroup.add(floorSlab);

    // Left wall
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.5, 12), concreteMat);
    leftWall.position.set(-10.8, 2.45, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    this.villaGroup.add(leftWall);

    // Back wall
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(21.6, 4.5, 0.4), concreteMat);
    backWall.position.set(0, 2.45, -5.8);
    backWall.castShadow = true;
    this.villaGroup.add(backWall);

    // Interior divider wall
    const divider = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.5, 6), concreteMat);
    divider.position.set(-3, 2.45, -2.8);
    divider.castShadow = true;
    this.villaGroup.add(divider);

    // Front glass facade (large)
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(15, 4, 0.15), glassMat);
    frontGlass.position.set(3, 2.4, 5.85);
    this.villaGroup.add(frontGlass);

    // Side glass
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.15, 4, 6), glassMat);
    sideGlass.position.set(10.7, 2.4, 2.85);
    this.villaGroup.add(sideGlass);

    // === SECOND FLOOR (Cantilevered) ===
    const upperSlab = new THREE.Mesh(new THREE.BoxGeometry(24, 0.5, 13), concreteMat);
    upperSlab.position.set(1, 4.95, -0.5);
    upperSlab.castShadow = true;
    upperSlab.receiveShadow = true;
    this.villaGroup.add(upperSlab);

    // Upper walls
    const upperBackWall = new THREE.Mesh(new THREE.BoxGeometry(23.6, 3.5, 0.4), concreteMat);
    upperBackWall.position.set(1, 6.95, -6.5);
    upperBackWall.castShadow = true;
    this.villaGroup.add(upperBackWall);

    const upperLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.5, 6), concreteMat);
    upperLeftWall.position.set(-10.8, 6.95, -3.5);
    upperLeftWall.castShadow = true;
    this.villaGroup.add(upperLeftWall);

    // Upper glass facade
    const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(18, 3, 0.15), glassMat);
    upperGlass.position.set(2, 6.7, 5.7);
    this.villaGroup.add(upperGlass);

    // Roof slab
    const roof = new THREE.Mesh(new THREE.BoxGeometry(25, 0.4, 14), concreteMat);
    roof.position.set(1, 8.9, -0.5);
    roof.castShadow = true;
    this.villaGroup.add(roof);

    // === WOODEN ACCENT SLATS ===
    for (let i = 0; i < 8; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.15, 8.5, 0.8), woodMat);
      slat.position.set(-7 + i * 0.6, 4.45, 6.2);
      slat.castShadow = true;
      this.villaGroup.add(slat);
    }

    // === POOL ===
    const poolOuter = new THREE.Mesh(new THREE.BoxGeometry(12, 0.1, 5), darkConcreteMat);
    poolOuter.position.set(2, 0.1, 8);
    this.villaGroup.add(poolOuter);

    const poolWater = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.08, 4.5), poolMat);
    poolWater.position.set(2, 0.15, 8);
    this.villaGroup.add(poolWater);
    this.poolWater = poolWater;

    // === COLUMNS ===
    const columnMat = concreteMat;
    const columnGeo = new THREE.CylinderGeometry(0.2, 0.2, 4.5, 16);
    const colPositions = [[10.5, 2.45, 5.8], [5, 2.45, 5.8], [-0.5, 2.45, 5.8]];
    colPositions.forEach(pos => {
      const col = new THREE.Mesh(columnGeo, columnMat);
      col.position.set(...pos);
      col.castShadow = true;
      this.villaGroup.add(col);
    });

    this.scene.add(this.villaGroup);
  }

  setupInteractivity() {
    // Mouse tracking for interactive rotation
    window.addEventListener('mousemove', (e) => {
      this.mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      this.mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    // Touch support
    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        this.mouse.targetX = (e.touches[0].clientX / window.innerWidth - 0.5) * 2;
        this.mouse.targetY = (e.touches[0].clientY / window.innerHeight - 0.5) * 2;
      }
    });
  }

  setupScrollAnimation() {
    this.lookAtTarget = new THREE.Vector3(0, 3, 0);

    // Smooth camera path driven by scroll
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: "body",
        start: "top top",
        end: "bottom bottom",
        scrub: 2
      }
    });

    // Hero → Properties: orbit to side view
    tl.to(this.camera.position, { x: -15, y: 8, z: 12, duration: 1, ease: "none" }, 0);
    // Properties → Experience: dramatic close-up
    tl.to(this.camera.position, { x: -5, y: 4, z: 10, duration: 1, ease: "none" }, 1);
    // Experience → Why: top-down perspective
    tl.to(this.camera.position, { x: 8, y: 14, z: 8, duration: 1, ease: "none" }, 2);
    // Why → CTA: sweeping orbit back to front
    tl.to(this.camera.position, { x: 0, y: 6, z: 20, duration: 1, ease: "none" }, 3);

    // Fade canvas based on which sections need it visible
    gsap.to(this.canvas, {
      scrollTrigger: {
        trigger: '#experience',
        start: 'top center',
        end: 'bottom center',
        scrub: true,
        onEnter: () => gsap.to(this.canvas, { opacity: 0, duration: 0.5 }),
        onLeaveBack: () => gsap.to(this.canvas, { opacity: 0.3, duration: 0.5 }),
        onLeave: () => gsap.to(this.canvas, { opacity: 0.3, duration: 0.5 }),
        onEnterBack: () => gsap.to(this.canvas, { opacity: 0, duration: 0.5 })
      }
    });
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  tick() {
    const elapsed = this.clock.getElapsedTime();

    // Smooth mouse follow for interactive villa rotation
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.05;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.05;

    if (this.villaGroup) {
      // Interactive rotation based on mouse
      this.villaGroup.rotation.y = this.mouse.x * 0.3;
      // Gentle float
      this.villaGroup.position.y = Math.sin(elapsed * 0.8) * 0.15;
    }

    // Pool water shimmer
    if (this.poolWater) {
      this.poolWater.position.y = 0.15 + Math.sin(elapsed * 2) * 0.02;
    }

    if (this.lookAtTarget) {
      this.camera.lookAt(this.lookAtTarget);
    }

    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.tick.bind(this));
  }
}
