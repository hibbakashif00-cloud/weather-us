import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ThemeMode, WeatherMood } from '../types/weather';
import { buildWeatherFlower } from './flowerBuilder';

interface FlowerMascot3DProps {
  mood: WeatherMood;
  tempC: number;
  theme: ThemeMode;
  className?: string;
}

interface FlowerState {
  petalOuter: string;
  petalInner: string;
  petalCurl: number;
  flowerTiltX: number;
  swayAmp: number;
  swaySpeed: number;
  leftLeafZ: number;
  rightLeafZ: number;
  sleepiness: number;
  sunglasses: boolean;
  sunHat: boolean;
  scarf: boolean;
  beanie: boolean;
  umbrella: boolean;
  snowCap: boolean;
  rain: number;
  snow: number;
  stormShake: number;
  pollenOpacity: number;
  mouthSmile: number;
}

function getFlowerState(mood: WeatherMood, tempC: number): FlowerState {
  const isCold = tempC <= 16;
  const isVeryCold = tempC <= 10;
  const isHot = tempC >= 30;
  const isWarm = tempC >= 25;

  switch (mood) {
    case 'clear-day':
      return {
        petalOuter: '#ff6d8d',
        petalInner: '#ffa0b5',
        petalCurl: 0.05,
        flowerTiltX: -0.05,
        swayAmp: 0.08,
        swaySpeed: 1.6,
        leftLeafZ: 0.14,
        rightLeafZ: -0.14,
        sleepiness: 0,
        sunglasses: !isVeryCold,
        sunHat: isHot,
        scarf: isCold,
        beanie: isVeryCold,
        umbrella: false,
        snowCap: false,
        rain: 0,
        snow: 0,
        stormShake: 0,
        pollenOpacity: 0.9,
        mouthSmile: 1.0,
      };
    case 'clear-night':
      return {
        petalOuter: '#c084fc',
        petalInner: '#e9d5ff',
        petalCurl: 0.52,
        flowerTiltX: 0.12,
        swayAmp: 0.035,
        swaySpeed: 0.85,
        leftLeafZ: -0.18,
        rightLeafZ: 0.18,
        sleepiness: 0.92,
        sunglasses: false,
        sunHat: false,
        scarf: isCold,
        beanie: isVeryCold,
        umbrella: false,
        snowCap: false,
        rain: 0,
        snow: 0,
        stormShake: 0,
        pollenOpacity: 0.95,
        mouthSmile: 0.4,
      };
    case 'partly-cloudy':
      return {
        petalOuter: '#ff7e96',
        petalInner: '#ffb3c1',
        petalCurl: 0.14,
        flowerTiltX: -0.02,
        swayAmp: 0.09,
        swaySpeed: 1.75,
        leftLeafZ: 0.08,
        rightLeafZ: -0.08,
        sleepiness: 0,
        sunglasses: isWarm,
        sunHat: isHot,
        scarf: isCold,
        beanie: isVeryCold,
        umbrella: false,
        snowCap: false,
        rain: 0,
        snow: 0,
        stormShake: 0,
        pollenOpacity: 0.55,
        mouthSmile: 0.85,
      };
    case 'cloudy':
      return {
        petalOuter: '#f47292',
        petalInner: '#f9a8c0',
        petalCurl: 0.25,
        flowerTiltX: -0.08,
        swayAmp: 0.06,
        swaySpeed: 1.25,
        leftLeafZ: -0.06,
        rightLeafZ: 0.06,
        sleepiness: 0.1,
        sunglasses: false,
        sunHat: false,
        scarf: isCold,
        beanie: isVeryCold,
        umbrella: false,
        snowCap: false,
        rain: 0,
        snow: 0,
        stormShake: 0,
        pollenOpacity: 0.2,
        mouthSmile: 0.35,
      };
    case 'rain':
      return {
        petalOuter: '#f472b6',
        petalInner: '#fbcfe8',
        petalCurl: 0.34,
        flowerTiltX: 0.06,
        swayAmp: 0.11,
        swaySpeed: 2.3,
        leftLeafZ: -0.1,
        rightLeafZ: 0.22,
        sleepiness: 0,
        sunglasses: false,
        sunHat: false,
        scarf: isCold,
        beanie: false,
        umbrella: true,
        snowCap: false,
        rain: 1,
        snow: 0,
        stormShake: 0,
        pollenOpacity: 0,
        mouthSmile: 0.45,
      };
    case 'storm':
      return {
        petalOuter: '#e879a9',
        petalInner: '#f5b8d4',
        petalCurl: 0.58,
        flowerTiltX: 0.12,
        swayAmp: 0.18,
        swaySpeed: 5.2,
        leftLeafZ: -0.26,
        rightLeafZ: 0.3,
        sleepiness: 0.16,
        sunglasses: false,
        sunHat: false,
        scarf: isCold,
        beanie: false,
        umbrella: true,
        snowCap: false,
        rain: 1,
        snow: 0,
        stormShake: 1,
        pollenOpacity: 0,
        mouthSmile: -0.9,
      };
    case 'snow':
      return {
        petalOuter: '#fb7185',
        petalInner: '#fecdd3',
        petalCurl: 0.36,
        flowerTiltX: 0.04,
        swayAmp: 0.05,
        swaySpeed: 1.8,
        leftLeafZ: -0.2,
        rightLeafZ: 0.2,
        sleepiness: 0.04,
        sunglasses: false,
        sunHat: false,
        scarf: true,
        beanie: true,
        umbrella: false,
        snowCap: true,
        rain: 0,
        snow: 1,
        stormShake: 0,
        pollenOpacity: 0,
        mouthSmile: 0.7,
      };
    case 'fog':
      return {
        petalOuter: '#f48fb1',
        petalInner: '#f8bbd0',
        petalCurl: 0.32,
        flowerTiltX: 0.06,
        swayAmp: 0.045,
        swaySpeed: 1.0,
        leftLeafZ: -0.1,
        rightLeafZ: 0.1,
        sleepiness: 0.3,
        sunglasses: false,
        sunHat: false,
        scarf: isCold,
        beanie: isVeryCold,
        umbrella: false,
        snowCap: false,
        rain: 0,
        snow: 0,
        stormShake: 0,
        pollenOpacity: 0.45,
        mouthSmile: 0.45,
      };
  }
}

const _dummy = new THREE.Object3D();
const _targetOuter = new THREE.Color();
const _targetInner = new THREE.Color();
const _targetSand = new THREE.Color();

export function FlowerMascot3D({ mood, tempC, theme, className = '' }: FlowerMascot3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({ mood, tempC, theme });
  const bounceRef = useRef<() => void>(() => {});
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    propsRef.current = { mood, tempC, theme };
  }, [mood, tempC, theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    const w = container.clientWidth || 156;
    const h = container.clientHeight || 160;
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    const onContextRestored = () => setFallback(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 80);
    camera.position.set(0, 3.05, 11.4);
    camera.lookAt(0, 2.55, 0);

    // Balanced warm/cool studio light rig for the mini flower
    const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x8f7454, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5db, 2.25);
    keyLight.position.set(5, 9, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.75);
    rimLight.position.set(-7, 6, -6);
    scene.add(rimLight);

    // Cute compact sculpted mini sand island base
    const sandBaseGeo = new THREE.SphereGeometry(2.35, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.5);
    sandBaseGeo.scale(1.12, 0.28, 0.92);
    const sandBaseMat = new THREE.MeshStandardMaterial({
      color: 0xeed0a2,
      roughness: 0.94,
      metalness: 0.02,
    });
    const sandBase = new THREE.Mesh(sandBaseGeo, sandBaseMat);
    sandBase.position.y = -0.14;
    scene.add(sandBase);

    // Little sand grass blades flanking the flower on the mini sand mound
    const bladeGeo = new THREE.ConeGeometry(0.055, 0.78, 5);
    bladeGeo.translate(0, 0.39, 0);
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x5ea35c, roughness: 0.72 });
    const grassTufts: THREE.Group[] = [];
    [-1.45, 1.4].forEach((gx) => {
      const tg = new THREE.Group();
      tg.position.set(gx, 0.14, -0.35);
      for (let b = 0; b < 3; b++) {
        const bl = new THREE.Mesh(bladeGeo, grassMat);
        bl.rotation.z = (b - 1) * 0.28;
        bl.scale.y = 0.72 + b * 0.16;
        tg.add(bl);
      }
      scene.add(tg);
      grassTufts.push(tg);
    });

    // Our sculpted 3D Flower Mascot (scaled smoothly so umbrella/hats never clip!)
    const flower = buildWeatherFlower();
    flower.root.scale.setScalar(0.84);
    flower.root.position.set(0, 0.42, 0);
    scene.add(flower.root);

    // Mini rain streaks inside the flower frame
    const rainCount = 34;
    const rainGeo = new THREE.CylinderGeometry(0.022, 0.032, 0.68, 4);
    const rainMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const rainMesh = new THREE.InstancedMesh(rainGeo, rainMat, rainCount);
    rainMesh.frustumCulled = false;
    const rainData = Array.from({ length: rainCount }, () => ({
      x: (Math.random() - 0.5) * 4.8,
      y: Math.random() * 6.5,
      z: (Math.random() - 0.5) * 2.2,
      speed: 8 + Math.random() * 4,
    }));
    scene.add(rainMesh);

    // Mini snowflakes inside the flower frame
    const snowCount = 26;
    const snowGeo = new THREE.OctahedronGeometry(0.075, 1);
    const snowMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const snowMesh = new THREE.InstancedMesh(snowGeo, snowMat, snowCount);
    snowMesh.frustumCulled = false;
    const snowData = Array.from({ length: snowCount }, () => ({
      x: (Math.random() - 0.5) * 4.8,
      y: Math.random() * 6.5,
      z: (Math.random() - 0.5) * 2.2,
      speed: 1.0 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
    }));
    scene.add(snowMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth look-at cursor + joyful tap bounce
    let pointerX = 0;
    let pointerY = 0;
    let bouncePos = 0;
    let bounceVel = 0;
    let happyBlink = 0;

    bounceRef.current = () => {
      bounceVel = 8.4;
      happyBlink = 0.28;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      pointerX = THREE.MathUtils.clamp((e.clientX - cx) / Math.max(window.innerWidth * 0.45, 1), -1, 1);
      pointerY = THREE.MathUtils.clamp((e.clientY - cy) / Math.max(window.innerHeight * 0.45, 1), -1, 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const ro = new ResizeObserver(() => {
      const nw = container.clientWidth || 156;
      const nh = container.clientHeight || 160;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    // Smooth transition state
    const init = getFlowerState(propsRef.current.mood, propsRef.current.tempC);
    let curCurl = init.petalCurl;
    let curTiltX = init.flowerTiltX;
    let curLeftLeaf = init.leftLeafZ;
    let curRightLeaf = init.rightLeafZ;
    let curSleep = init.sleepiness;
    let curSmile = init.mouthSmile;
    let curRain = init.rain;
    let curSnow = init.snow;
    let nextBlinkIn = 2.6 + Math.random() * 2.5;
    let blinkAmt = 0;

    let elapsed = 0;
    let lastTime = performance.now();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync && gl.deleteSync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      elapsed += dt * (prefersReducedMotion ? 0.18 : 1);

      const { mood: m, tempC: t, theme: th } = propsRef.current;
      const st = getFlowerState(m, t);
      const damp = 4.2;
      const alpha = 1 - Math.exp(-damp * dt);

      _targetOuter.set(st.petalOuter);
      _targetInner.set(st.petalInner);
      _targetSand.set(
        m === 'snow'
          ? th === 'dark'
            ? '#cbd5e1'
            : '#f1f5f9'
          : m === 'rain' || m === 'storm'
          ? '#a89276'
          : m === 'clear-night'
          ? '#a69fb2'
          : '#f0cfa0'
      );

      flower.petalOuterMat.color.lerp(_targetOuter, alpha);
      flower.petalInnerMat.color.lerp(_targetInner, alpha);
      sandBaseMat.color.lerp(_targetSand, alpha);

      curCurl = THREE.MathUtils.damp(curCurl, st.petalCurl, damp, dt);
      curTiltX = THREE.MathUtils.damp(curTiltX, st.flowerTiltX, damp, dt);
      curLeftLeaf = THREE.MathUtils.damp(curLeftLeaf, st.leftLeafZ, damp, dt);
      curRightLeaf = THREE.MathUtils.damp(curRightLeaf, st.rightLeafZ, damp, dt);
      curSleep = THREE.MathUtils.damp(curSleep, st.sleepiness, damp, dt);
      curSmile = THREE.MathUtils.damp(curSmile, st.mouthSmile, damp, dt);
      curRain = THREE.MathUtils.damp(curRain, st.rain, damp, dt);
      curSnow = THREE.MathUtils.damp(curSnow, st.snow, damp, dt);

      // Dynamic weather & seasonal clothing
      flower.sunglassesGroup.visible = st.sunglasses;
      flower.sunHatGroup.visible = st.sunHat;
      flower.scarfGroup.visible = st.scarf;
      flower.beanieGroup.visible = st.beanie;
      flower.umbrellaGroup.visible = st.umbrella;
      flower.snowCapGroup.visible = st.snowCap;
      flower.pollenGroup.visible = st.pollenOpacity > 0.05;

      // Spring bounce on tap
      const springForce = -140 * bouncePos - 11 * bounceVel;
      bounceVel += springForce * dt;
      bouncePos += bounceVel * dt;
      const sy = THREE.MathUtils.clamp(1 + bouncePos * 0.09, 0.8, 1.28);
      const sxz = 1 - (sy - 1) * 0.45;
      flower.stemGroup.scale.set(sxz, sy, sxz);

      // Natural breeze sway + storm shiver
      const shake = st.stormShake > 0.5 ? Math.sin(elapsed * 26) * 0.025 : 0;
      flower.stemGroup.rotation.z = Math.sin(elapsed * st.swaySpeed) * st.swayAmp + shake;
      flower.stemGroup.rotation.x = Math.cos(elapsed * st.swaySpeed * 0.7) * (st.swayAmp * 0.35);

      // Gentle cursor look-at
      const yaw = THREE.MathUtils.clamp(pointerX * 0.38, -0.45, 0.45);
      const pitch = THREE.MathUtils.clamp(pointerY * 0.14, -0.2, 0.2);
      flower.headGroup.rotation.y = THREE.MathUtils.damp(flower.headGroup.rotation.y, yaw, 5, dt);
      flower.headGroup.rotation.x = THREE.MathUtils.damp(flower.headGroup.rotation.x, curTiltX + pitch, 5, dt);

      // Petal breathing & curl
      const breathe = Math.sin(elapsed * 2.1) * 0.035 + bouncePos * 0.08;
      for (let i = 0; i < flower.petalsOuter.length; i++) {
        flower.petalsOuter[i].pivot.rotation.x = curCurl + breathe + Math.sin(elapsed * 1.6 + i * 0.5) * 0.022;
      }
      for (let i = 0; i < flower.petalsInner.length; i++) {
        flower.petalsInner[i].pivot.rotation.x = curCurl * 0.85 + breathe * 0.8 + Math.cos(elapsed * 1.8 + i * 0.6) * 0.02;
      }

      // Leaf wave
      const lw = Math.sin(elapsed * st.swaySpeed * 1.25) * 0.08;
      flower.leftLeafPivot.rotation.z = curLeftLeaf + lw;
      flower.rightLeafPivot.rotation.z = curRightLeaf - lw;

      grassTufts.forEach((g, idx) => {
        g.rotation.z = Math.sin(elapsed * st.swaySpeed + idx) * (st.swayAmp * 1.35);
      });

      // Blinking & sleepy eyelids
      nextBlinkIn -= dt;
      if (nextBlinkIn <= 0) {
        blinkAmt = 1;
        nextBlinkIn = 2.8 + Math.random() * 3.0;
      }
      blinkAmt = Math.max(0, blinkAmt - dt * 5.2);
      happyBlink = Math.max(0, happyBlink - dt);
      const close = Math.max(curSleep, blinkAmt, happyBlink > 0 ? 0.85 : 0);
      const lidX = THREE.MathUtils.lerp(-Math.PI * 0.64, -0.05, close);
      flower.leftEyelid.rotation.x = lidX;
      flower.rightEyelid.rotation.x = lidX;

      // Mouth expression
      if (curSmile < -0.2) {
        flower.mouthPivot.scale.set(0.62, 0.85, 1);
        flower.mouthPivot.rotation.z = Math.PI;
      } else {
        flower.mouthPivot.scale.set(0.76 + curSmile * 0.36, 0.58 + curSmile * 0.44, 1);
        flower.mouthPivot.rotation.z = 0;
      }

      // Umbrella wind tilt
      if (flower.umbrellaGroup.visible) {
        flower.umbrellaGroup.rotation.z = -0.08 + Math.sin(elapsed * 3.2) * (st.stormShake > 0.5 ? 0.1 : 0.035);
      }

      // Pollen / fireflies
      if (flower.pollenGroup.visible) {
        for (let i = 0; i < flower.pollenParticles.length; i++) {
          const pp = flower.pollenParticles[i];
          const a = pp.baseAngle + elapsed * pp.speed;
          pp.mesh.position.set(
            Math.cos(a) * (pp.radius * 0.78),
            pp.height * 0.85 + Math.sin(elapsed * 1.6 + pp.phase) * 0.25,
            Math.sin(a) * (pp.radius * 0.78)
          );
          pp.mesh.scale.setScalar((0.72 + 0.32 * Math.sin(elapsed * 2.8 + pp.phase)) * st.pollenOpacity);
        }
      }

      // Mini rain streaks
      rainMesh.visible = curRain > 0.05;
      if (rainMesh.visible) {
        rainMat.opacity = curRain * 0.65;
        const slant = st.stormShake > 0.5 ? 0.22 : 0.08;
        for (let i = 0; i < rainCount; i++) {
          const rd = rainData[i];
          rd.y -= rd.speed * dt;
          rd.x += rd.speed * slant * dt;
          if (rd.y < 0.2) {
            rd.y = 6.2;
            rd.x = (Math.random() - 0.5) * 4.8;
          }
          _dummy.position.set(rd.x, rd.y, rd.z);
          _dummy.rotation.set(0, 0, slant);
          _dummy.scale.set(1, 1, 1);
          _dummy.updateMatrix();
          rainMesh.setMatrixAt(i, _dummy.matrix);
        }
        rainMesh.instanceMatrix.needsUpdate = true;
      }

      // Mini snowflakes
      snowMesh.visible = curSnow > 0.05;
      if (snowMesh.visible) {
        snowMat.opacity = curSnow * 0.9;
        for (let i = 0; i < snowCount; i++) {
          const sn = snowData[i];
          sn.y -= sn.speed * dt;
          sn.x += Math.sin(elapsed * 1.2 + sn.phase) * 0.35 * dt;
          if (sn.y < 0.25) {
            sn.y = 6.2;
            sn.x = (Math.random() - 0.5) * 4.8;
          }
          _dummy.position.set(sn.x, sn.y, sn.z);
          _dummy.rotation.set(elapsed + sn.phase, elapsed * 0.7, 0);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          snowMesh.setMatrixAt(i, _dummy.matrix);
        }
        snowMesh.instanceMatrix.needsUpdate = true;
      }

      // Slight vertical framing lift when umbrella is open so canopy never clips top
      const desiredLookY = st.umbrella ? 2.95 : st.sunHat || st.beanie ? 2.65 : 2.38;
      const desiredZ = st.umbrella ? 12.6 : 10.6;
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredZ, 4, dt);
      camera.lookAt(0, desiredLookY, 0);

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      flower.dispose();
      sandBaseGeo.dispose();
      sandBaseMat.dispose();
      bladeGeo.dispose();
      grassMat.dispose();
      rainGeo.dispose();
      rainMat.dispose();
      snowGeo.dispose();
      snowMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl weather-subtle text-3xl select-none ${className}`}
        aria-label="Animated weather flower"
      >
        🌸
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => bounceRef.current()}
      title="Tap the flower"
      aria-label="Interactive 3D weather flower on sand. Click to make it bounce."
      className={`relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-2xl transition-transform active:scale-95 ${className}`}
    >
      <div ref={mountRef} className="w-full h-full pointer-events-none" />
    </button>
  );
}
