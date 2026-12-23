import * as THREE from 'three';

export interface FlowerRig {
  root: THREE.Group;
  stemGroup: THREE.Group;
  headGroup: THREE.Group;
  faceGroup: THREE.Group;
  petalsOuter: { pivot: THREE.Group; baseAngle: number }[];
  petalsInner: { pivot: THREE.Group; baseAngle: number }[];
  petalOuterMat: THREE.MeshPhysicalMaterial;
  petalInnerMat: THREE.MeshPhysicalMaterial;
  centerMat: THREE.MeshStandardMaterial;
  leftLeafPivot: THREE.Group;
  rightLeafPivot: THREE.Group;
  leftEye: THREE.Group;
  rightEye: THREE.Group;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  mouthPivot: THREE.Group;
  sunglassesGroup: THREE.Group;
  umbrellaGroup: THREE.Group;
  scarfGroup: THREE.Group;
  beanieGroup: THREE.Group;
  sunHatGroup: THREE.Group;
  snowCapGroup: THREE.Group;
  pollenGroup: THREE.Group;
  pollenParticles: { mesh: THREE.Mesh; baseAngle: number; radius: number; height: number; speed: number; phase: number }[];
  hitProxy: THREE.Mesh;
  dispose: () => void;
}

export function duneHeightAt(x: number, z: number): number {
  const wave =
    Math.sin(x * 0.085 + 0.5) * 1.15 +
    Math.cos(z * 0.1 + x * 0.045) * 0.85 +
    Math.sin(x * 0.21 - z * 0.14) * 0.28;
  // Gentle flat mound plateau around the flower placement area
  const distFlower = Math.hypot(x - 0, z - 0);
  const flatBlend = THREE.MathUtils.smoothstep(distFlower, 2.2, 8.5);
  const distantRise = THREE.MathUtils.clamp((-z - 8) * 0.08, 0, 3.6);
  return (wave * flatBlend) + distantRise * 0.55;
}

export function createSandTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#e7caa0';
    ctx.fillRect(0, 0, 512, 512);

    // Wind-blown sand ripples
    for (let y = 0; y < 512; y += 3) {
      const ripple = Math.sin(y * 0.095) * 0.5 + 0.5;
      const alpha = 0.04 + ripple * 0.09;
      ctx.fillStyle = ripple > 0.5 ? `rgba(255, 244, 218, ${alpha})` : `rgba(176, 134, 82, ${alpha})`;
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 32) {
        const wy = y + Math.sin(x * 0.025 + y * 0.03) * 3.5;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.lineTo(512, y + 4);
      ctx.lineTo(0, y + 4);
      ctx.closePath();
      ctx.fill();
    }

    // Fine mineral sand grains & tiny quartz highlights
    for (let i = 0; i < 6500; i++) {
      const gx = Math.random() * 512;
      const gy = Math.random() * 512;
      const bright = Math.random();
      if (bright > 0.85) {
        ctx.fillStyle = 'rgba(255, 250, 232, 0.35)';
      } else if (bright < 0.25) {
        ctx.fillStyle = 'rgba(155, 114, 66, 0.22)';
      } else {
        ctx.fillStyle = 'rgba(218, 178, 128, 0.25)';
      }
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 122);
    grad.addColorStop(0, 'rgba(65, 42, 18, 0.52)');
    grad.addColorStop(0.55, 'rgba(65, 42, 18, 0.2)');
    grad.addColorStop(1, 'rgba(65, 42, 18, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPetalGeometry(length: number, width: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width * 0.65, length * 0.25, width * 0.72, length * 0.78, 0, length);
  shape.bezierCurveTo(-width * 0.72, length * 0.78, -width * 0.65, length * 0.25, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 4,
    curveSegments: 16,
  });
  // Center Z slightly so pivot sits cleanly at petal base
  geo.translate(0, 0, -0.07);
  geo.computeVertexNormals();
  return geo;
}

function createLeafGeometry(length: number, width: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width * 0.62, length * 0.28, width * 0.56, length * 0.74, 0, length);
  shape.bezierCurveTo(-width * 0.56, length * 0.74, -width * 0.62, length * 0.28, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.04,
    bevelSegments: 3,
    curveSegments: 14,
  });
  geo.translate(0, 0, -0.05);
  geo.computeVertexNormals();
  return geo;
}

export function buildWeatherFlower(): FlowerRig {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const root = new THREE.Group();

  // Sand mound collar grounding the stem right out of the dune
  const moundGeo = trackGeo(new THREE.SphereGeometry(1.18, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52));
  moundGeo.scale(1.22, 0.36, 1.15);
  const moundMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2be8d,
      roughness: 0.94,
      metalness: 0.02,
    })
  );
  const moundMesh = new THREE.Mesh(moundGeo, moundMat);
  moundMesh.position.y = -0.08;
  root.add(moundMesh);

  // Small decorative smooth pebbles resting flush around the base
  const pebbleGeo = trackGeo(new THREE.DodecahedronGeometry(0.18, 1));
  const pebbleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb8a38d, roughness: 0.78, metalness: 0.06 }));
  const pebblePlacements = [
    { x: -0.95, z: 0.45, s: 1.0, ry: 0.5 },
    { x: 0.88, z: 0.52, s: 0.75, ry: 1.2 },
    { x: 0.65, z: -0.78, s: 1.15, ry: 2.1 },
    { x: -0.72, z: -0.68, s: 0.68, ry: 0.9 },
  ];
  pebblePlacements.forEach((pp) => {
    const pMesh = new THREE.Mesh(pebbleGeo, pebbleMat);
    pMesh.position.set(pp.x, 0.05 * pp.s, pp.z);
    pMesh.scale.set(pp.s * 1.2, pp.s * 0.65, pp.s);
    pMesh.rotation.y = pp.ry;
    root.add(pMesh);
  });

  // Soft contact shadow decal directly beneath flower
  const shadowTex = createContactShadowTexture();
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(4.4, 4.4));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.68,
    })
  );
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.y = 0.03;
  root.add(shadowPlane);

  // Swaying stem assembly (pivots at bottom-center flush on sand)
  const stemGroup = new THREE.Group();
  root.add(stemGroup);

  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.08, 1.05, 0.06),
    new THREE.Vector3(0.06, 2.25, 0.04),
    new THREE.Vector3(0, 3.35, 0),
  ]);
  const stemGeo = trackGeo(new THREE.TubeGeometry(stemCurve, 28, 0.2, 16, false));
  const stemMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3f9d59,
      roughness: 0.58,
      metalness: 0.04,
    })
  );
  const stemMesh = new THREE.Mesh(stemGeo, stemMat);
  stemGroup.add(stemMesh);

  // Expressive Leaf Arms
  const leafGeo = trackGeo(createLeafGeometry(1.75, 0.86));
  const leafMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x4fb868,
      roughness: 0.45,
      metalness: 0.04,
      sheen: 0.35,
      sheenColor: new THREE.Color(0x9eeea9),
    })
  );

  const leftLeafPivot = new THREE.Group();
  leftLeafPivot.position.set(-0.08, 1.15, 0.08);
  const leftLeafMesh = new THREE.Mesh(leafGeo, leafMat);
  leftLeafMesh.rotation.set(0.15, 0.25, 1.02);
  leftLeafPivot.add(leftLeafMesh);
  stemGroup.add(leftLeafPivot);

  const rightLeafPivot = new THREE.Group();
  rightLeafPivot.position.set(0.08, 1.48, 0.08);
  const rightLeafMesh = new THREE.Mesh(leafGeo, leafMat);
  rightLeafMesh.rotation.set(0.15, -0.25, -0.98);
  rightLeafPivot.add(rightLeafMesh);
  stemGroup.add(rightLeafPivot);

  // Cozy Knitted Scarf (visible during Snow!)
  const scarfGroup = new THREE.Group();
  scarfGroup.position.set(0.03, 2.28, 0.02);
  const scarfMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9485f,
      roughness: 0.88,
      metalness: 0.0,
    })
  );
  const scarfStripeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.9,
      metalness: 0.0,
    })
  );
  const scarfRingGeo = trackGeo(new THREE.TorusGeometry(0.32, 0.13, 14, 32));
  const scarfRing = new THREE.Mesh(scarfRingGeo, scarfMat);
  scarfRing.rotation.x = Math.PI / 2 + 0.08;
  scarfGroup.add(scarfRing);

  const scarfStripeGeo = trackGeo(new THREE.TorusGeometry(0.33, 0.045, 8, 32));
  const scarfStripe = new THREE.Mesh(scarfStripeGeo, scarfStripeMat);
  scarfStripe.position.y = 0.06;
  scarfStripe.rotation.x = Math.PI / 2 + 0.08;
  scarfGroup.add(scarfStripe);

  const tailGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.92, 0.09));
  const scarfTail = new THREE.Mesh(tailGeo, scarfMat);
  scarfTail.position.set(0.29, -0.36, 0.2);
  scarfTail.rotation.set(-0.18, 0.22, 0.28);
  scarfGroup.add(scarfTail);

  const tailTipGeo = trackGeo(new THREE.BoxGeometry(0.25, 0.14, 0.1));
  const tailTip = new THREE.Mesh(tailTipGeo, scarfStripeMat);
  tailTip.position.set(0.41, -0.76, 0.28);
  tailTip.rotation.set(-0.18, 0.22, 0.28);
  scarfGroup.add(tailTip);

  scarfGroup.visible = false;
  stemGroup.add(scarfGroup);

  // Flower Head Group (pivots at top of stem)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 3.35, 0);
  stemGroup.add(headGroup);

  // Calyx / Green Receptacle behind flower face
  const calyxGeo = trackGeo(new THREE.SphereGeometry(0.88, 24, 16));
  calyxGeo.scale(1.0, 0.92, 0.56);
  const calyxMesh = new THREE.Mesh(calyxGeo, stemMat);
  calyxMesh.position.z = -0.35;
  headGroup.add(calyxMesh);

  // 5 Pointed Sepals around back
  const sepalGeo = trackGeo(createLeafGeometry(0.9, 0.44));
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const sep = new THREE.Mesh(sepalGeo, stemMat);
    sep.position.set(Math.cos(ang) * 0.3, Math.sin(ang) * 0.3, -0.45);
    sep.rotation.z = ang - Math.PI / 2;
    sep.rotation.x = -0.45;
    headGroup.add(sep);
  }

  // Two-layer velvety sculpted petals
  const outerPetalGeo = trackGeo(createPetalGeometry(1.78, 0.92));
  const innerPetalGeo = trackGeo(createPetalGeometry(1.38, 0.78));

  const petalOuterMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xff708d,
      emissive: 0x3b0b18,
      emissiveIntensity: 0.12,
      roughness: 0.42,
      metalness: 0.02,
      sheen: 0.75,
      sheenRoughness: 0.48,
      sheenColor: new THREE.Color(0xffd6e0),
    })
  );
  const petalInnerMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xff9bb0,
      emissive: 0x3d1220,
      emissiveIntensity: 0.12,
      roughness: 0.38,
      metalness: 0.02,
      sheen: 0.65,
      sheenRoughness: 0.42,
      sheenColor: new THREE.Color(0xfff0f3),
    })
  );

  const petalsOuter: { pivot: THREE.Group; baseAngle: number }[] = [];
  const outerCount = 10;
  for (let i = 0; i < outerCount; i++) {
    const angle = (i / outerCount) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(angle) * 0.68, Math.sin(angle) * 0.68, -0.14);
    pivot.rotation.z = angle - Math.PI / 2;

    const pMesh = new THREE.Mesh(outerPetalGeo, petalOuterMat);
    pMesh.rotation.x = 0.08;
    pivot.add(pMesh);
    headGroup.add(pivot);
    petalsOuter.push({ pivot, baseAngle: angle });
  }

  const petalsInner: { pivot: THREE.Group; baseAngle: number }[] = [];
  const innerCount = 8;
  for (let i = 0; i < innerCount; i++) {
    const angle = (i / innerCount) * Math.PI * 2 + Math.PI / innerCount;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(angle) * 0.56, Math.sin(angle) * 0.56, 0.02);
    pivot.rotation.z = angle - Math.PI / 2;

    const pMesh = new THREE.Mesh(innerPetalGeo, petalInnerMat);
    pivot.add(pMesh);
    headGroup.add(pivot);
    petalsInner.push({ pivot, baseAngle: angle });
  }

  // Expressive Golden Center Face Cushion
  const faceGroup = new THREE.Group();
  faceGroup.position.z = 0.12;
  headGroup.add(faceGroup);

  const centerGeo = trackGeo(new THREE.SphereGeometry(0.95, 36, 28));
  centerGeo.scale(1.06, 1.0, 0.44);
  const centerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffd147,
      emissive: 0x804b00,
      emissiveIntensity: 0.18,
      roughness: 0.55,
      metalness: 0.06,
    })
  );
  const centerMesh = new THREE.Mesh(centerGeo, centerMat);
  faceGroup.add(centerMesh);

  // Subtle beaded golden pollen ring framing face cushion
  const beadGeo = trackGeo(new THREE.SphereGeometry(0.065, 10, 10));
  const beadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.48,
      metalness: 0.08,
    })
  );
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const b = new THREE.Mesh(beadGeo, beadMat);
    b.position.set(Math.cos(a) * 0.88, Math.sin(a) * 0.83, 0.16);
    faceGroup.add(b);
  }

  // Glossy Expressive Eyes + Catchlights + Blinking Eyelids
  const eyeBlackMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.08, metalness: 0.25 }));
  const catchMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const eyelidMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffc836, roughness: 0.55 }));

  const eyeBallGeo = trackGeo(new THREE.SphereGeometry(0.145, 20, 20));
  const catchGeo = trackGeo(new THREE.SphereGeometry(0.048, 12, 12));
  const catchSmallGeo = trackGeo(new THREE.SphereGeometry(0.024, 10, 10));
  const eyelidGeo = trackGeo(new THREE.SphereGeometry(0.158, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55));

  const buildEye = (xOffset: number) => {
    const grp = new THREE.Group();
    grp.position.set(xOffset, 0.14, 0.36);
    const ball = new THREE.Mesh(eyeBallGeo, eyeBlackMat);
    ball.scale.set(0.92, 1.12, 0.65);
    grp.add(ball);

    const c1 = new THREE.Mesh(catchGeo, catchMat);
    c1.position.set(0.045, 0.06, 0.088);
    grp.add(c1);

    const c2 = new THREE.Mesh(catchSmallGeo, catchMat);
    c2.position.set(-0.04, -0.05, 0.085);
    grp.add(c2);

    const lid = new THREE.Mesh(eyelidGeo, eyelidMat);
    lid.scale.set(0.98, 1.15, 0.72);
    lid.rotation.x = -Math.PI * 0.62; // open by default
    grp.add(lid);

    return { grp, lid };
  };

  const left = buildEye(-0.33);
  const right = buildEye(0.33);
  faceGroup.add(left.grp);
  faceGroup.add(right.grp);

  // Rosy Blush Cheeks
  const blushGeo = trackGeo(new THREE.SphereGeometry(0.15, 16, 12));
  blushGeo.scale(1.25, 0.68, 0.25);
  const blushMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xff6b8b,
      transparent: true,
      opacity: 0.62,
    })
  );
  const leftBlush = new THREE.Mesh(blushGeo, blushMat);
  leftBlush.position.set(-0.54, -0.1, 0.34);
  const rightBlush = new THREE.Mesh(blushGeo, blushMat);
  rightBlush.position.set(0.54, -0.1, 0.34);
  faceGroup.add(leftBlush);
  faceGroup.add(rightBlush);

  // Cute Smile / Mouth Arc
  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, -0.12, 0.42);
  const smileGeo = trackGeo(new THREE.TorusGeometry(0.17, 0.032, 12, 24, Math.PI));
  const smileMesh = new THREE.Mesh(smileGeo, eyeBlackMat);
  smileMesh.rotation.z = Math.PI;
  mouthPivot.add(smileMesh);
  faceGroup.add(mouthPivot);

  // Cool Sunglasses for Sunny Clear Day! (Inspired by Froggy Weather)
  const sunglassesGroup = new THREE.Group();
  sunglassesGroup.position.set(0, 0.14, 0.46);
  const frameMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.22, metalness: 0.65 }));
  const lensMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.06,
      metalness: 0.85,
      clearcoat: 1.0,
    })
  );
  const lensRimGeo = trackGeo(new THREE.TorusGeometry(0.24, 0.036, 12, 28));
  const lensFillGeo = trackGeo(new THREE.CircleGeometry(0.22, 24));
  const bridgeGeo = trackGeo(new THREE.BoxGeometry(0.2, 0.05, 0.05));

  const leftLensRim = new THREE.Mesh(lensRimGeo, frameMat);
  leftLensRim.position.x = -0.32;
  const leftLens = new THREE.Mesh(lensFillGeo, lensMat);
  leftLens.position.set(-0.32, 0, -0.01);
  const rightLensRim = new THREE.Mesh(lensRimGeo, frameMat);
  rightLensRim.position.x = 0.32;
  const rightLens = new THREE.Mesh(lensFillGeo, lensMat);
  rightLens.position.set(0.32, 0, -0.01);
  const bridge = new THREE.Mesh(bridgeGeo, frameMat);
  bridge.position.y = 0.04;

  // Crisp subtle white reflection stripe on sunglasses
  const glareMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
  const glareGeo = trackGeo(new THREE.PlaneGeometry(0.06, 0.22));
  const glareL = new THREE.Mesh(glareGeo, glareMat);
  glareL.position.set(-0.39, 0.04, 0.01);
  glareL.rotation.z = -0.45;
  const glareR = new THREE.Mesh(glareGeo, glareMat);
  glareR.position.set(0.25, 0.04, 0.01);
  glareR.rotation.z = -0.45;

  sunglassesGroup.add(leftLensRim, leftLens, rightLensRim, rightLens, bridge, glareL, glareR);
  sunglassesGroup.visible = false;
  faceGroup.add(sunglassesGroup);

  // Cute Mini Leaf-Umbrella for Rain & Storm!
  const umbrellaGroup = new THREE.Group();
  umbrellaGroup.position.set(0.92, 0.35, 0.22);
  const umbStickGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.055, 3.05, 10));
  const umbStickMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.65 }));
  const umbStick = new THREE.Mesh(umbStickGeo, umbStickMat);
  umbStick.position.set(-0.18, 0.45, 0);
  umbStick.rotation.z = 0.22;
  umbrellaGroup.add(umbStick);

  const canopyGeo = trackGeo(new THREE.SphereGeometry(2.1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.48));
  const canopyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x14b8a6,
      emissive: 0x0f766e,
      emissiveIntensity: 0.15,
      roughness: 0.32,
      metalness: 0.08,
      clearcoat: 0.55,
      side: THREE.DoubleSide,
    })
  );
  const canopy = new THREE.Mesh(canopyGeo, canopyMat);
  canopy.position.set(-0.56, 1.85, -0.02);
  canopy.rotation.z = 0.22;
  canopy.scale.set(1.08, 0.62, 1.02);
  umbrellaGroup.add(canopy);

  const finialGeo = trackGeo(new THREE.SphereGeometry(0.11, 12, 12));
  const finialMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.35 }));
  const finial = new THREE.Mesh(finialGeo, finialMat);
  finial.position.set(-0.84, 3.12, -0.02);
  umbrellaGroup.add(finial);

  umbrellaGroup.visible = false;
  headGroup.add(umbrellaGroup);

  // Cute Knitted Winter Beanie with Pom-Pom (for cold <= 10°C or Snow)
  const beanieGroup = new THREE.Group();
  beanieGroup.position.set(0, 0.72, 0.08);
  const beanieBodyGeo = trackGeo(new THREE.SphereGeometry(0.95, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56));
  beanieBodyGeo.scale(1.06, 0.88, 0.82);
  const beanieBody = new THREE.Mesh(beanieBodyGeo, scarfMat);
  beanieBody.rotation.x = -0.18;
  beanieGroup.add(beanieBody);

  const beanieCuffGeo = trackGeo(new THREE.TorusGeometry(0.9, 0.16, 12, 32));
  const beanieCuff = new THREE.Mesh(beanieCuffGeo, scarfStripeMat);
  beanieCuff.position.set(0, 0.04, 0.02);
  beanieCuff.scale.set(1.08, 0.78, 1.0);
  beanieCuff.rotation.x = Math.PI / 2 - 0.16;
  beanieGroup.add(beanieCuff);

  const pomGeo = trackGeo(new THREE.SphereGeometry(0.24, 16, 14));
  const pom = new THREE.Mesh(pomGeo, scarfStripeMat);
  pom.position.set(0, 0.96, -0.16);
  beanieGroup.add(pom);
  beanieGroup.visible = false;
  headGroup.add(beanieGroup);

  // Cute Summer Straw Sun-Hat with Coral Ribbon (for hot sunny summer >= 30°C)
  const sunHatGroup = new THREE.Group();
  sunHatGroup.position.set(0, 0.82, 0.05);
  const strawMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4cf82, roughness: 0.82, metalness: 0.02 }));
  const ribbonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.55 }));

  const brimGeo = trackGeo(new THREE.CylinderGeometry(1.55, 1.65, 0.07, 32));
  const brim = new THREE.Mesh(brimGeo, strawMat);
  brim.rotation.x = -0.18;
  sunHatGroup.add(brim);

  const crownGeo = trackGeo(new THREE.CylinderGeometry(0.72, 0.86, 0.62, 24));
  const crown = new THREE.Mesh(crownGeo, strawMat);
  crown.position.set(0, 0.34, -0.06);
  crown.rotation.x = -0.18;
  sunHatGroup.add(crown);

  const ribbonGeo = trackGeo(new THREE.TorusGeometry(0.84, 0.075, 10, 32));
  const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
  ribbon.position.set(0, 0.13, -0.02);
  ribbon.rotation.x = Math.PI / 2 - 0.18;
  sunHatGroup.add(ribbon);
  sunHatGroup.visible = false;
  headGroup.add(sunHatGroup);

  // Soft Snow Cap resting on petals/head during Snow!
  const snowCapGroup = new THREE.Group();
  const snowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, metalness: 0.0 }));
  const capPositions = [
    { x: 0, y: 1.55, z: 0.12, sx: 1.3, sy: 0.42, sz: 0.7 },
    { x: -0.9, y: 1.25, z: 0.05, sx: 0.85, sy: 0.32, sz: 0.55 },
    { x: 0.9, y: 1.25, z: 0.05, sx: 0.85, sy: 0.32, sz: 0.55 },
    { x: -0.4, y: 0.9, z: 0.38, sx: 0.45, sy: 0.2, sz: 0.28 },
  ];
  capPositions.forEach((cp) => {
    const capGeo = trackGeo(new THREE.SphereGeometry(0.45, 16, 12));
    const cap = new THREE.Mesh(capGeo, snowMat);
    cap.position.set(cp.x, cp.y, cp.z);
    cap.scale.set(cp.sx, cp.sy, cp.sz);
    snowCapGroup.add(cap);
  });
  snowCapGroup.visible = false;
  headGroup.add(snowCapGroup);

  // Floating Golden Pollen / Night Firefly Motes around the Flower
  const pollenGroup = new THREE.Group();
  const pollenGeo = trackGeo(new THREE.OctahedronGeometry(0.08, 0));
  const pollenMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffe680,
      transparent: true,
      opacity: 0.85,
    })
  );
  const pollenParticles = Array.from({ length: 14 }, (_, i) => {
    const mesh = new THREE.Mesh(pollenGeo, pollenMat);
    const radius = 2.1 + (i % 4) * 0.65;
    const height = 1.6 + (i % 5) * 0.85;
    const baseAngle = (i / 14) * Math.PI * 2;
    mesh.position.set(Math.cos(baseAngle) * radius, height, Math.sin(baseAngle) * radius);
    pollenGroup.add(mesh);
    return {
      mesh,
      baseAngle,
      radius,
      height,
      speed: 0.32 + (i % 3) * 0.14,
      phase: Math.random() * Math.PI * 2,
    };
  });
  root.add(pollenGroup);

  // Invisible simplified proxy sphere for effortless click/tap interaction
  const proxyGeo = trackGeo(new THREE.SphereGeometry(2.6, 12, 12));
  const proxyMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
  const hitProxy = new THREE.Mesh(proxyGeo, proxyMat);
  hitProxy.position.set(0, 3.0, 0);
  root.add(hitProxy);

  return {
    root,
    stemGroup,
    headGroup,
    faceGroup,
    petalsOuter,
    petalsInner,
    petalOuterMat,
    petalInnerMat,
    centerMat,
    leftLeafPivot,
    rightLeafPivot,
    leftEye: left.grp,
    rightEye: right.grp,
    leftEyelid: left.lid,
    rightEyelid: right.lid,
    mouthPivot,
    sunglassesGroup,
    umbrellaGroup,
    scarfGroup,
    beanieGroup,
    sunHatGroup,
    snowCapGroup,
    pollenGroup,
    pollenParticles,
    hitProxy,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      shadowTex.dispose();
    },
  };
}
