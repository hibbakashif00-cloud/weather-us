import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ThemeMode, WeatherMood } from '../types/weather';

interface WeatherScene3DProps {
  mood: WeatherMood;
  theme: ThemeMode;
  windSpeed?: number;
  interactiveBoost?: boolean;
}

interface MoodPalette {
  top: string;
  mid: string;
  horizon: string;
  fog: string;
  fogDensity: number;
  keyColor: string;
  keyIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  cloudColor: string;
  cloudEmissive: string;
  terrainColor: string;
  sunVisible: number;
  moonVisible: number;
  starsVisible: number;
  cloudsOpacity: number;
  cloudsScale: number;
  rainVisible: number;
  snowVisible: number;
  stormActive: number;
}

function getPalette(mood: WeatherMood, theme: ThemeMode): MoodPalette {
  const isDark = theme === 'dark';

  switch (mood) {
    case 'clear-day':
      return isDark
        ? {
            top: '#0c2748',
            mid: '#1b4f7a',
            horizon: '#3e7ca3',
            fog: '#295d82',
            fogDensity: 0.011,
            keyColor: '#ffe0a3',
            keyIntensity: 2.1,
            hemiSky: '#7cc4fa',
            hemiGround: '#1b2b3a',
            hemiIntensity: 1.0,
            cloudColor: '#d9eaf8',
            cloudEmissive: '#1e3a5f',
            terrainColor: '#1d364d',
            sunVisible: 1,
            moonVisible: 0,
            starsVisible: 0.15,
            cloudsOpacity: 0.65,
            cloudsScale: 0.85,
            rainVisible: 0,
            snowVisible: 0,
            stormActive: 0,
          }
        : {
            top: '#1d72c8',
            mid: '#64b5f6',
            horizon: '#dff2ff',
            fog: '#c9e6ff',
            fogDensity: 0.0085,
            keyColor: '#fff1cc',
            keyIntensity: 2.6,
            hemiSky: '#d4ecff',
            hemiGround: '#7da1b8',
            hemiIntensity: 1.35,
            cloudColor: '#ffffff',
            cloudEmissive: '#d8edff',
            terrainColor: '#7eb2c9',
            sunVisible: 1,
            moonVisible: 0,
            starsVisible: 0,
            cloudsOpacity: 0.78,
            cloudsScale: 0.82,
            rainVisible: 0,
            snowVisible: 0,
            stormActive: 0,
          };

    case 'clear-night':
      return isDark
        ? {
            top: '#030816',
            mid: '#0b1834',
            horizon: '#1e3159',
            fog: '#102040',
            fogDensity: 0.011,
            keyColor: '#c4dcff',
            keyIntensity: 1.35,
            hemiSky: '#3b5b92',
            hemiGround: '#090e1c',
            hemiIntensity: 0.75,
            cloudColor: '#3f5278',
            cloudEmissive: '#0c1528',
            terrainColor: '#12203b',
            sunVisible: 0,
            moonVisible: 1,
            starsVisible: 1,
            cloudsOpacity: 0.35,
            cloudsScale: 0.7,
            rainVisible: 0,
            snowVisible: 0,
            stormActive: 0,
          }
        : {
            top: '#16284d',
            mid: '#2d4b7c',
            horizon: '#7896bf',
            fog: '#5e7da8',
            fogDensity: 0.01,
            keyColor: '#dbeafe',
            keyIntensity: 1.6,
            hemiSky: '#93c5fd',
            hemiGround: '#2e415e',
            hemiIntensity: 1.0,
            cloudColor: '#cbd5e1',
            cloudEmissive: '#334155',
            terrainColor: '#39557a',
            sunVisible: 0,
            moonVisible: 1,
            starsVisible: 0.85,
            cloudsOpacity: 0.45,
            cloudsScale: 0.75,
            rainVisible: 0,
            snowVisible: 0,
            stormActive: 0,
          };

    case 'partly-cloudy':
      return isDark
        ? {
            top: '#0e1d36',
            mid: '#203d61',
            horizon: '#426685',
            fog: '#2c4c6b',
            fogDensity: 0.012,
            keyColor: '#ffdfb0',
            keyIntensity: 1.75,
            hemiSky: '#7da1c4',
            hemiGround: '#1a2636',
            hemiIntensity: 0.95,
            cloudColor: '#b7c9dc',
            cloudEmissive: '#1f3047',
            terrainColor: '#1f3347',
            sunVisible: 0.82,
            moonVisible: 0,
            starsVisible: 0.25,
            cloudsOpacity: 0.92,
            cloudsScale: 1.08,
            rainVisible: 0,
            snowVisible: 0,
            stormActive: 0,
          }
        : {
            top: '#3b82be',
            mid: '#87b8e0',
            horizon: '#e8f1f8',
            fog: '#d7e6f2',
            fogDensity: 0.01,
            keyColor: '#fff0c9',
            keyIntensity: 2.25,
            hemiSky: '#dceaf7',
            hemiGround: '#829bb0',
            hemiIntensity: 1.25,
            cloudColor: '#f8fafc',
            cloudEmissive: '#cfdbe8',
            terrainColor: '#8ba9be',
            sunVisible: 0.88,
            moonVisible: 0,
            starsVisible: 0,
            cloudsOpacity: 0.95,
            cloudsScale: 1.05,
            rainVisible: 0,
            snowVisible: 0,
            stormActive: 0,
          };

    case 'cloudy':
      return isDark
        ? {
            top: '#111827',
            mid: '#243042',
            horizon: '#3c4b61',
            fog: '#2c394d',
            fogDensity: 0.016,
            keyColor: '#cbd5e1',
            keyIntensity: 1.15,
            hemiSky: '#64748b',
            hemiGround: '#1e293b',
            hemiIntensity: 0.9,
            cloudColor: '#78889e',
            cloudEmissive: '#1e293b',
            terrainColor: '#232f40',
            sunVisible: 0,
            moonVisible: 0,
            starsVisible: 0,
            cloudsOpacity: 1,
            cloudsScale: 1.24,
            rainVisible: 0,
            snowVisible: 0,
            stormActive: 0,
          }
        : {
            top: '#64748b',
            mid: '#94a3b8',
            horizon: '#e2e8f0',
            fog: '#cbd5e1',
            fogDensity: 0.014,
            keyColor: '#f1f5f9',
            keyIntensity: 1.5,
            hemiSky: '#cbd5e1',
            hemiGround: '#64748b',
            hemiIntensity: 1.25,
            cloudColor: '#e2e8f0',
            cloudEmissive: '#94a3b8',
            terrainColor: '#8395a7',
            sunVisible: 0,
            moonVisible: 0,
            starsVisible: 0,
            cloudsOpacity: 1,
            cloudsScale: 1.22,
            rainVisible: 0,
            snowVisible: 0,
            stormActive: 0,
          };

    case 'rain':
      return isDark
        ? {
            top: '#081221',
            mid: '#14263d',
            horizon: '#243d59',
            fog: '#192f47',
            fogDensity: 0.02,
            keyColor: '#93c5fd',
            keyIntensity: 1.1,
            hemiSky: '#476b8f',
            hemiGround: '#0f172a',
            hemiIntensity: 0.85,
            cloudColor: '#4f6278',
            cloudEmissive: '#122033',
            terrainColor: '#16283b',
            sunVisible: 0,
            moonVisible: 0,
            starsVisible: 0,
            cloudsOpacity: 1,
            cloudsScale: 1.28,
            rainVisible: 1,
            snowVisible: 0,
            stormActive: 0,
          }
        : {
            top: '#3b5775',
            mid: '#64829e',
            horizon: '#b8ccd9',
            fog: '#9cb4c7',
            fogDensity: 0.018,
            keyColor: '#dbeafe',
            keyIntensity: 1.3,
            hemiSky: '#a8c2d6',
            hemiGround: '#4a647a',
            hemiIntensity: 1.1,
            cloudColor: '#9fb0c2',
            cloudEmissive: '#586e85',
            terrainColor: '#617d94',
            sunVisible: 0,
            moonVisible: 0,
            starsVisible: 0,
            cloudsOpacity: 1,
            cloudsScale: 1.25,
            rainVisible: 1,
            snowVisible: 0,
            stormActive: 0,
          };

    case 'storm':
      return isDark
        ? {
            top: '#050812',
            mid: '#131829',
            horizon: '#272f4a',
            fog: '#181e33',
            fogDensity: 0.024,
            keyColor: '#a5b4fc',
            keyIntensity: 0.95,
            hemiSky: '#4338ca',
            hemiGround: '#090d1a',
            hemiIntensity: 0.65,
            cloudColor: '#363f57',
            cloudEmissive: '#0e1324',
            terrainColor: '#121829',
            sunVisible: 0,
            moonVisible: 0,
            starsVisible: 0,
            cloudsOpacity: 1,
            cloudsScale: 1.36,
            rainVisible: 1,
            snowVisible: 0,
            stormActive: 1,
          }
        : {
            top: '#28314a',
            mid: '#47556e',
            horizon: '#8a99b0',
            fog: '#6e7e96',
            fogDensity: 0.021,
            keyColor: '#cbd5e1',
            keyIntensity: 1.1,
            hemiSky: '#94a3b8',
            hemiGround: '#334155',
            hemiIntensity: 0.95,
            cloudColor: '#64728c',
            cloudEmissive: '#2c374d',
            terrainColor: '#485970',
            sunVisible: 0,
            moonVisible: 0,
            starsVisible: 0,
            cloudsOpacity: 1,
            cloudsScale: 1.34,
            rainVisible: 1,
            snowVisible: 0,
            stormActive: 1,
          };

    case 'snow':
      return isDark
        ? {
            top: '#122238',
            mid: '#28405c',
            horizon: '#55718f',
            fog: '#3a5470',
            fogDensity: 0.017,
            keyColor: '#e0f2fe',
            keyIntensity: 1.45,
            hemiSky: '#bae6fd',
            hemiGround: '#293e54',
            hemiIntensity: 1.1,
            cloudColor: '#b8ccde',
            cloudEmissive: '#334b66',
            terrainColor: '#8ba8c2',
            sunVisible: 0.15,
            moonVisible: 0.4,
            starsVisible: 0.25,
            cloudsOpacity: 0.92,
            cloudsScale: 1.18,
            rainVisible: 0,
            snowVisible: 1,
            stormActive: 0,
          }
        : {
            top: '#608eb8',
            mid: '#a8c8e0',
            horizon: '#f0f7fc',
            fog: '#deedf7',
            fogDensity: 0.015,
            keyColor: '#f8fafc',
            keyIntensity: 1.9,
            hemiSky: '#e0f2fe',
            hemiGround: '#94a3b8',
            hemiIntensity: 1.45,
            cloudColor: '#f1f5f9',
            cloudEmissive: '#cbd5e1',
            terrainColor: '#d9eaf5',
            sunVisible: 0.22,
            moonVisible: 0,
            starsVisible: 0,
            cloudsOpacity: 0.92,
            cloudsScale: 1.16,
            rainVisible: 0,
            snowVisible: 1,
            stormActive: 0,
          };

    case 'fog':
      return isDark
        ? {
            top: '#17202b',
            mid: '#2c3947',
            horizon: '#4d5d6e',
            fog: '#3b4a59',
            fogDensity: 0.036,
            keyColor: '#cbd5e1',
            keyIntensity: 1.0,
            hemiSky: '#64748b',
            hemiGround: '#1e293b',
            hemiIntensity: 0.95,
            cloudColor: '#768596',
            cloudEmissive: '#283542',
            terrainColor: '#364554',
            sunVisible: 0.2,
            moonVisible: 0,
            starsVisible: 0,
            cloudsOpacity: 0.88,
            cloudsScale: 1.32,
            rainVisible: 0,
            snowVisible: 0,
            stormActive: 0,
          }
        : {
            top: '#94a3b8',
            mid: '#c1cdd9',
            horizon: '#eef2f6',
            fog: '#dce4ec',
            fogDensity: 0.032,
            keyColor: '#f8fafc',
            keyIntensity: 1.3,
            hemiSky: '#e2e8f0',
            hemiGround: '#94a3b8',
            hemiIntensity: 1.35,
            cloudColor: '#e6edf2',
            cloudEmissive: '#bac6d4',
            terrainColor: '#aebccb',
            sunVisible: 0.28,
            moonVisible: 0,
            starsVisible: 0,
            cloudsOpacity: 0.9,
            cloudsScale: 1.3,
            rainVisible: 0,
            snowVisible: 0,
            stormActive: 0,
          };
  }
}

function getFallbackGradient(mood: WeatherMood, theme: ThemeMode): string {
  const p = getPalette(mood, theme);
  return `linear-gradient(180deg, ${p.top} 0%, ${p.mid} 55%, ${p.horizon} 100%)`;
}

const _dummy = new THREE.Object3D();
const _targetTop = new THREE.Color();
const _targetMid = new THREE.Color();
const _targetHorizon = new THREE.Color();
const _targetFog = new THREE.Color();
const _targetKey = new THREE.Color();
const _targetHemiSky = new THREE.Color();
const _targetHemiGround = new THREE.Color();
const _targetCloud = new THREE.Color();
const _targetCloudEmissive = new THREE.Color();
const _targetTerrain = new THREE.Color();
const _starColor = new THREE.Color();

export function WeatherScene3D({ mood, theme, windSpeed = 12, interactiveBoost = false }: WeatherScene3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({ mood, theme, windSpeed, interactiveBoost });
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    propsRef.current = { mood, theme, windSpeed, interactiveBoost };
  }, [mood, theme, windSpeed, interactiveBoost]);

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
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => setWebglFailed(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const initialPalette = getPalette(propsRef.current.mood, propsRef.current.theme);
    const fog = new THREE.FogExp2(initialPalette.fog, initialPalette.fogDensity);
    scene.fog = fog;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 240);
    camera.position.set(0, 3.2, 22);

    // 1. Atmospheric Gradient Sky Dome
    const skyGeo = new THREE.SphereGeometry(120, 32, 24);
    const skyUniforms = {
      uTopColor: { value: new THREE.Color(initialPalette.top) },
      uMidColor: { value: new THREE.Color(initialPalette.mid) },
      uHorizonColor: { value: new THREE.Color(initialPalette.horizon) },
      uFlash: { value: 0.0 },
    };
    const skyMat = new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform float uFlash;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y, -0.15, 1.0);
          float t1 = smoothstep(-0.12, 0.35, h);
          float t2 = smoothstep(0.22, 0.92, h);
          vec3 col = mix(uHorizonColor, uMidColor, t1);
          col = mix(col, uTopColor, t2);
          col = mix(col, vec3(0.88, 0.93, 1.0), uFlash * 0.65);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // 2. Lighting Rig
    const hemiLight = new THREE.HemisphereLight(
      initialPalette.hemiSky,
      initialPalette.hemiGround,
      initialPalette.hemiIntensity
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initialPalette.keyColor, initialPalette.keyIntensity);
    keyLight.position.set(16, 18, 12);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.55);
    rimLight.position.set(-14, 10, -16);
    scene.add(rimLight);

    const flashLight = new THREE.PointLight(0xdbeafe, 0, 120, 1.2);
    flashLight.position.set(2, 16, -6);
    scene.add(flashLight);

    // 3. Sun Assembly
    const sunGroup = new THREE.Group();
    sunGroup.position.set(9.5, 8.6, -16);
    const sunCoreGeo = new THREE.SphereGeometry(2.15, 32, 32);
    const sunCoreMat = new THREE.MeshStandardMaterial({
      color: 0xffe48f,
      emissive: 0xffb732,
      emissiveIntensity: 1.55,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: initialPalette.sunVisible,
    });
    sunGroup.add(new THREE.Mesh(sunCoreGeo, sunCoreMat));

    const coronaRing1Geo = new THREE.TorusGeometry(3.05, 0.085, 16, 64);
    const coronaRingMat = new THREE.MeshStandardMaterial({
      color: 0xffefc2,
      emissive: 0xffcb5c,
      emissiveIntensity: 1.2,
      roughness: 0.2,
      metalness: 0.3,
      transparent: true,
      opacity: initialPalette.sunVisible * 0.72,
    });
    const coronaRing1 = new THREE.Mesh(coronaRing1Geo, coronaRingMat);
    sunGroup.add(coronaRing1);

    const coronaRing2Geo = new THREE.TorusGeometry(3.75, 0.045, 12, 64);
    const coronaRing2 = new THREE.Mesh(coronaRing2Geo, coronaRingMat);
    coronaRing2.rotation.x = Math.PI * 0.36;
    coronaRing2.rotation.y = Math.PI * 0.18;
    sunGroup.add(coronaRing2);

    const rayGroup = new THREE.Group();
    const rayGeo = new THREE.ConeGeometry(0.18, 1.35, 6);
    const rayMat = new THREE.MeshStandardMaterial({
      color: 0xffe8a3,
      emissive: 0xffc64b,
      emissiveIntensity: 1.15,
      roughness: 0.35,
      transparent: true,
      opacity: initialPalette.sunVisible * 0.75,
    });
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const fin = new THREE.Mesh(rayGeo, rayMat);
      fin.position.set(Math.cos(angle) * 3.1, Math.sin(angle) * 3.1, 0);
      fin.rotation.z = angle - Math.PI / 2;
      rayGroup.add(fin);
    }
    sunGroup.add(rayGroup);

    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 256;
    glowCanvas.height = 256;
    const gctx = glowCanvas.getContext('2d');
    if (gctx) {
      const grad = gctx.createRadialGradient(128, 128, 18, 128, 128, 128);
      grad.addColorStop(0, 'rgba(255, 240, 180, 0.92)');
      grad.addColorStop(0.35, 'rgba(255, 200, 90, 0.35)');
      grad.addColorStop(1, 'rgba(255, 190, 80, 0.0)');
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 256, 256);
    }
    const sunGlowTex = new THREE.CanvasTexture(glowCanvas);
    sunGlowTex.colorSpace = THREE.SRGBColorSpace;
    const sunGlowMat = new THREE.SpriteMaterial({
      map: sunGlowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: initialPalette.sunVisible * 0.85,
    });
    const sunGlowSprite = new THREE.Sprite(sunGlowMat);
    sunGlowSprite.scale.set(14, 14, 1);
    sunGroup.add(sunGlowSprite);
    scene.add(sunGroup);

    // 4. Crescent Moon Assembly
    const moonGroup = new THREE.Group();
    moonGroup.position.set(9.2, 8.2, -16);
    const crescentShape = new THREE.Shape();
    crescentShape.absarc(0, 0, 2.2, 0.38 * Math.PI, 1.62 * Math.PI, false);
    crescentShape.absarc(0.95, 0.2, 1.85, 1.48 * Math.PI, 0.52 * Math.PI, true);
    const moonGeo = new THREE.ExtrudeGeometry(crescentShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.16,
      bevelSize: 0.12,
      bevelSegments: 5,
      curveSegments: 28,
    });
    moonGeo.center();
    const moonMat = new THREE.MeshStandardMaterial({
      color: 0xeaf2ff,
      emissive: 0x9ec5fe,
      emissiveIntensity: 0.9,
      roughness: 0.32,
      metalness: 0.18,
      transparent: true,
      opacity: initialPalette.moonVisible,
    });
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    moonMesh.rotation.z = -0.22;
    moonGroup.add(moonMesh);

    const moonRingGeo = new THREE.TorusGeometry(3.15, 0.032, 12, 64);
    const moonRingMat = new THREE.MeshStandardMaterial({
      color: 0xcbe2ff,
      emissive: 0x93c5fd,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.3,
      transparent: true,
      opacity: initialPalette.moonVisible * 0.45,
    });
    const moonRing = new THREE.Mesh(moonRingGeo, moonRingMat);
    moonRing.rotation.x = Math.PI * 0.38;
    moonGroup.add(moonRing);

    const moonGlowCanvas = document.createElement('canvas');
    moonGlowCanvas.width = 256;
    moonGlowCanvas.height = 256;
    const mctx = moonGlowCanvas.getContext('2d');
    if (mctx) {
      const grad = mctx.createRadialGradient(128, 128, 14, 128, 128, 128);
      grad.addColorStop(0, 'rgba(205, 228, 255, 0.68)');
      grad.addColorStop(0.4, 'rgba(130, 180, 255, 0.22)');
      grad.addColorStop(1, 'rgba(100, 150, 255, 0.0)');
      mctx.fillStyle = grad;
      mctx.fillRect(0, 0, 256, 256);
    }
    const moonGlowTex = new THREE.CanvasTexture(moonGlowCanvas);
    moonGlowTex.colorSpace = THREE.SRGBColorSpace;
    const moonGlowMat = new THREE.SpriteMaterial({
      map: moonGlowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: initialPalette.moonVisible * 0.78,
    });
    const moonGlowSprite = new THREE.Sprite(moonGlowMat);
    moonGlowSprite.scale.set(13, 13, 1);
    moonGroup.add(moonGlowSprite);
    scene.add(moonGroup);

    // 5. Starfield
    const starCount = 180;
    const starGeo = new THREE.OctahedronGeometry(0.11, 0);
    const starMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: initialPalette.starsVisible,
      depthWrite: false,
    });
    const starsMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
    starsMesh.frustumCulled = false;
    const starData = Array.from({ length: starCount }, () => {
      const theta = Math.random() * Math.PI * 2;
      const radius = 26 + Math.random() * 44;
      return {
        x: Math.cos(theta) * radius,
        y: 3.5 + Math.random() * 34,
        z: -Math.abs(Math.sin(theta) * radius) - 8,
        baseScale: 0.55 + Math.random() * 1.15,
        phase: Math.random() * Math.PI * 2,
        speed: 0.9 + Math.random() * 1.8,
      };
    });
    starData.forEach((sd, i) => {
      _dummy.position.set(sd.x, sd.y, sd.z);
      _dummy.scale.setScalar(sd.baseScale);
      _dummy.updateMatrix();
      starsMesh.setMatrixAt(i, _dummy.matrix);
      _starColor.setHSL(0.58 + Math.random() * 0.08, 0.35, 0.92);
      starsMesh.setColorAt(i, _starColor);
    });
    starsMesh.instanceMatrix.needsUpdate = true;
    if (starsMesh.instanceColor) starsMesh.instanceColor.needsUpdate = true;
    scene.add(starsMesh);

    // 6. Volumetric Clouds
    const cloudMat = new THREE.MeshStandardMaterial({
      color: initialPalette.cloudColor,
      emissive: initialPalette.cloudEmissive,
      emissiveIntensity: 0.42,
      roughness: 0.9,
      metalness: 0.04,
      transparent: true,
      opacity: initialPalette.cloudsOpacity,
    });
    const puffGeo = new THREE.IcosahedronGeometry(1, 2);
    const cloudConfigs = [
      { x: -13, y: 7.5, z: -12, s: 1.35, spd: 0.45 },
      { x: -5, y: 9.2, z: -18, s: 1.65, spd: 0.32 },
      { x: 4, y: 7.1, z: -14, s: 1.15, spd: 0.52 },
      { x: 14, y: 6.2, z: -15, s: 1.3, spd: 0.38 },
      { x: -18, y: 4.5, z: -22, s: 1.75, spd: 0.28 },
      { x: 10, y: 10.1, z: -24, s: 1.85, spd: 0.24 },
      { x: -2, y: 5.4, z: -9, s: 0.92, spd: 0.62 },
      { x: 20, y: 8.6, z: -20, s: 1.48, spd: 0.34 },
      { x: -9, y: 6.0, z: -26, s: 1.9, spd: 0.21 },
    ];
    const clouds = cloudConfigs.map((cfg, idx) => {
      const grp = new THREE.Group();
      const puffCount = 5 + (idx % 3);
      for (let p = 0; p < puffCount; p++) {
        const mesh = new THREE.Mesh(puffGeo, cloudMat);
        mesh.position.set(
          (p - (puffCount - 1) / 2) * 1.18 + (Math.random() - 0.5) * 0.4,
          Math.sin((p / puffCount) * Math.PI) * 0.78 + (Math.random() - 0.5) * 0.2,
          (Math.random() - 0.5) * 0.9
        );
        mesh.scale.set(1.05 + Math.random() * 0.62, 0.72 + Math.random() * 0.4, 0.85 + Math.random() * 0.45);
        grp.add(mesh);
      }
      grp.position.set(cfg.x, cfg.y, cfg.z);
      grp.scale.setScalar(cfg.s);
      scene.add(grp);
      return { group: grp, baseY: cfg.y, speed: cfg.spd, baseScale: cfg.s, phase: Math.random() * Math.PI * 2 };
    });

    // 7. Rain Streaks & Splash Ripples
    const rainCount = 280;
    const rainGeo = new THREE.CylinderGeometry(0.018, 0.026, 1.35, 4);
    const rainMat = new THREE.MeshBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: initialPalette.rainVisible * 0.55,
      depthWrite: false,
    });
    const rainMesh = new THREE.InstancedMesh(rainGeo, rainMat, rainCount);
    rainMesh.frustumCulled = false;
    const rainData = Array.from({ length: rainCount }, () => ({
      x: (Math.random() - 0.5) * 44,
      y: Math.random() * 26 - 6,
      z: -Math.random() * 28 + 6,
      speed: 19 + Math.random() * 9,
    }));
    scene.add(rainMesh);

    const rippleCount = 24;
    const rippleGeo = new THREE.RingGeometry(0.28, 0.36, 20);
    rippleGeo.rotateX(-Math.PI / 2);
    const rippleMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: initialPalette.rainVisible * 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const rippleMesh = new THREE.InstancedMesh(rippleGeo, rippleMat, rippleCount);
    rippleMesh.frustumCulled = false;
    const rippleData = Array.from({ length: rippleCount }, () => ({
      x: (Math.random() - 0.5) * 32,
      z: -Math.random() * 18 + 2,
      life: Math.random(),
    }));
    scene.add(rippleMesh);

    // 8. Snowflakes
    const snowCount = 220;
    const snowGeo = new THREE.OctahedronGeometry(0.095, 1);
    const snowMat = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: initialPalette.snowVisible * 0.85,
      depthWrite: false,
    });
    const snowMesh = new THREE.InstancedMesh(snowGeo, snowMat, snowCount);
    snowMesh.frustumCulled = false;
    const snowData = Array.from({ length: snowCount }, () => ({
      x: (Math.random() - 0.5) * 44,
      y: Math.random() * 26 - 5,
      z: -Math.random() * 24 + 8,
      speed: 1.6 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      scale: 0.65 + Math.random() * 0.9,
    }));
    scene.add(snowMesh);

    // 9. Lightning Bolt
    const boltPositions = new Float32Array(22 * 2 * 3);
    const boltGeo = new THREE.BufferGeometry();
    boltGeo.setAttribute('position', new THREE.BufferAttribute(boltPositions, 3));
    const boltMat = new THREE.LineBasicMaterial({ color: 0xeef2ff, transparent: true, opacity: 0 });
    scene.add(new THREE.LineSegments(boltGeo, boltMat));

    function regenerateBolt() {
      const attr = boltGeo.getAttribute('position') as THREE.BufferAttribute;
      let cx = (Math.random() - 0.5) * 20;
      let cy = 12;
      let cz = -13 - Math.random() * 6;
      let seg = 0;
      for (let i = 0; i < 14 && seg < 22; i++) {
        const nx = cx + (Math.random() - 0.5) * 2.1;
        const ny = cy - (1.0 + Math.random() * 0.7);
        const nz = cz + (Math.random() - 0.5) * 0.8;
        attr.setXYZ(seg * 2, cx, cy, cz);
        attr.setXYZ(seg * 2 + 1, nx, ny, nz);
        seg++;
        if (Math.random() > 0.68 && seg < 22) {
          attr.setXYZ(seg * 2, nx, ny, nz);
          attr.setXYZ(seg * 2 + 1, nx + (Math.random() - 0.5) * 3.0, ny - 1.5, nz);
          seg++;
        }
        cx = nx;
        cy = ny;
        cz = nz;
      }
      while (seg < 22) {
        attr.setXYZ(seg * 2, cx, cy, cz);
        attr.setXYZ(seg * 2 + 1, cx, cy, cz);
        seg++;
      }
      attr.needsUpdate = true;
    }
    regenerateBolt();

    // 10. Distant Subtle Sky Horizon Terrain Ridge (same as original sky-only scene)
    const terrainGeo = new THREE.PlaneGeometry(140, 68, 56, 28);
    terrainGeo.rotateX(-Math.PI / 2);
    const tPos = terrainGeo.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
      const x = tPos.getX(i);
      const z = tPos.getZ(i);
      const wave =
        Math.sin(x * 0.08) * 1.45 +
        Math.cos(z * 0.11 + x * 0.04) * 1.05 +
        Math.sin(x * 0.22 - z * 0.15) * 0.42;
      const distRise = THREE.MathUtils.clamp((-z - 4) * 0.12, 0, 5.2);
      tPos.setY(i, wave + distRise - 6.8);
    }
    terrainGeo.computeVertexNormals();
    const terrainMat = new THREE.MeshStandardMaterial({
      color: initialPalette.terrainColor,
      roughness: 0.92,
      metalness: 0.04,
      flatShading: true,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.z = -18;
    scene.add(terrainMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let targetCamAzimuth = 0;
    let targetCamElevation = 0;
    let curCamAzimuth = 0;
    let curCamElevation = 0;
    let dragBaseAz = 0;
    let dragBaseEl = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = (e.clientX - dragStartX) / Math.max(window.innerWidth, 1);
        const dy = (e.clientY - dragStartY) / Math.max(window.innerHeight, 1);
        targetCamAzimuth = THREE.MathUtils.clamp(dragBaseAz + dx * 0.9, -0.52, 0.52);
        targetCamElevation = THREE.MathUtils.clamp(dragBaseEl + dy * 0.5, -0.22, 0.34);
      } else {
        const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
        const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
        targetCamAzimuth = THREE.MathUtils.clamp(nx * 0.16, -0.22, 0.22);
        targetCamElevation = THREE.MathUtils.clamp(-ny * 0.09, -0.14, 0.18);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input, select, textarea, [data-interactive-ui="true"]')) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragBaseAz = targetCamAzimuth;
      dragBaseEl = targetCamElevation;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let curSun = initialPalette.sunVisible;
    let curMoon = initialPalette.moonVisible;
    let curStars = initialPalette.starsVisible;
    let curCloudsOpacity = initialPalette.cloudsOpacity;
    let curCloudsScale = initialPalette.cloudsScale;
    let curRain = initialPalette.rainVisible;
    let curSnow = initialPalette.snowVisible;
    let stormFlash = 0;
    let nextLightningIn = 3.2;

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
      const motionScale = prefersReducedMotion ? 0.15 : 1;
      elapsed += dt * motionScale;

      const { mood: activeMood, theme: activeTheme, windSpeed: ws, interactiveBoost: boost } = propsRef.current;
      const p = getPalette(activeMood, activeTheme);
      const dampLambda = 3.2;
      const alpha = 1 - Math.exp(-dampLambda * dt);

      _targetTop.set(p.top);
      _targetMid.set(p.mid);
      _targetHorizon.set(p.horizon);
      _targetFog.set(p.fog);
      _targetKey.set(p.keyColor);
      _targetHemiSky.set(p.hemiSky);
      _targetHemiGround.set(p.hemiGround);
      _targetCloud.set(p.cloudColor);
      _targetCloudEmissive.set(p.cloudEmissive);
      _targetTerrain.set(p.terrainColor);

      skyUniforms.uTopColor.value.lerp(_targetTop, alpha);
      skyUniforms.uMidColor.value.lerp(_targetMid, alpha);
      skyUniforms.uHorizonColor.value.lerp(_targetHorizon, alpha);
      fog.color.lerp(_targetFog, alpha);
      fog.density = THREE.MathUtils.damp(fog.density, p.fogDensity, dampLambda, dt);
      keyLight.color.lerp(_targetKey, alpha);
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, p.keyIntensity, dampLambda, dt);
      hemiLight.color.lerp(_targetHemiSky, alpha);
      hemiLight.groundColor.lerp(_targetHemiGround, alpha);
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, p.hemiIntensity, dampLambda, dt);
      cloudMat.color.lerp(_targetCloud, alpha);
      cloudMat.emissive.lerp(_targetCloudEmissive, alpha);
      terrainMat.color.lerp(_targetTerrain, alpha);

      curSun = THREE.MathUtils.damp(curSun, p.sunVisible, dampLambda, dt);
      curMoon = THREE.MathUtils.damp(curMoon, p.moonVisible, dampLambda, dt);
      curStars = THREE.MathUtils.damp(curStars, p.starsVisible, dampLambda, dt);
      curCloudsOpacity = THREE.MathUtils.damp(curCloudsOpacity, p.cloudsOpacity, dampLambda, dt);
      curCloudsScale = THREE.MathUtils.damp(curCloudsScale, p.cloudsScale, dampLambda, dt);
      curRain = THREE.MathUtils.damp(curRain, p.rainVisible, dampLambda, dt);
      curSnow = THREE.MathUtils.damp(curSnow, p.snowVisible, dampLambda, dt);

      sunGroup.visible = curSun > 0.02;
      if (sunGroup.visible) {
        sunCoreMat.opacity = curSun;
        coronaRingMat.opacity = curSun * 0.72;
        rayMat.opacity = curSun * 0.75;
        sunGlowMat.opacity = curSun * 0.85;
        sunGroup.position.y = 8.4 + Math.sin(elapsed * 0.65) * 0.28 + (boost ? -1.4 : 0);
        sunGroup.position.x = boost ? 0.5 : 9.4;
        sunGroup.scale.setScalar(0.8 + curSun * 0.25 + Math.sin(elapsed * 1.1) * 0.025);
        coronaRing1.rotation.z = elapsed * 0.22;
        coronaRing2.rotation.z = -elapsed * 0.16;
        coronaRing2.rotation.x = Math.PI * 0.36 + Math.sin(elapsed * 0.4) * 0.14;
        rayGroup.rotation.z = -elapsed * 0.12;
      }

      moonGroup.visible = curMoon > 0.02;
      if (moonGroup.visible) {
        moonMat.opacity = curMoon;
        moonRingMat.opacity = curMoon * 0.45;
        moonGlowMat.opacity = curMoon * 0.78;
        moonGroup.position.y = 8.1 + Math.sin(elapsed * 0.55) * 0.25 + (boost ? -1.2 : 0);
        moonGroup.position.x = boost ? 0.4 : 9.0;
        moonMesh.rotation.y = Math.sin(elapsed * 0.35) * 0.2;
        moonRing.rotation.z = elapsed * 0.18;
      }

      starsMesh.visible = curStars > 0.02;
      if (starsMesh.visible) {
        starMat.opacity = curStars * 0.9;
        for (let i = 0; i < starCount; i++) {
          const sd = starData[i];
          const twinkle = 0.6 + 0.4 * Math.sin(elapsed * sd.speed + sd.phase);
          _dummy.position.set(sd.x, sd.y, sd.z);
          _dummy.scale.setScalar(sd.baseScale * twinkle);
          _dummy.rotation.set(0, elapsed * 0.3, 0);
          _dummy.updateMatrix();
          starsMesh.setMatrixAt(i, _dummy.matrix);
        }
        starsMesh.instanceMatrix.needsUpdate = true;
      }

      cloudMat.opacity = curCloudsOpacity;
      const windFactor = THREE.MathUtils.clamp((ws ?? 12) / 14, 0.5, 2.8);
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        c.group.position.x += c.speed * windFactor * dt * motionScale;
        if (c.group.position.x > 30) c.group.position.x = -30;
        c.group.position.y = c.baseY + Math.sin(elapsed * 0.5 + c.phase) * 0.32;
        c.group.scale.setScalar(c.baseScale * curCloudsScale);
      }

      rainMesh.visible = curRain > 0.03;
      rippleMesh.visible = curRain > 0.03;
      if (rainMesh.visible) {
        rainMat.opacity = curRain * 0.58;
        const slant = activeMood === 'storm' ? 0.24 : 0.09;
        for (let i = 0; i < rainCount; i++) {
          const rd = rainData[i];
          rd.y -= rd.speed * dt * motionScale;
          rd.x += rd.speed * slant * dt * motionScale;
          if (rd.y < -7) {
            rd.y = 18 + Math.random() * 5;
            rd.x = (Math.random() - 0.5) * 44;
          }
          _dummy.position.set(rd.x, rd.y, rd.z);
          _dummy.rotation.set(0, 0, slant);
          _dummy.scale.set(1, activeMood === 'storm' ? 1.25 : 0.95, 1);
          _dummy.updateMatrix();
          rainMesh.setMatrixAt(i, _dummy.matrix);
        }
        rainMesh.instanceMatrix.needsUpdate = true;

        rippleMat.opacity = curRain * 0.4;
        for (let i = 0; i < rippleCount; i++) {
          const rp = rippleData[i];
          rp.life += dt * (0.9 + (i % 3) * 0.2) * motionScale;
          if (rp.life > 1) {
            rp.life = 0;
            rp.x = (Math.random() - 0.5) * 32;
            rp.z = -Math.random() * 18 + 2;
          }
          _dummy.position.set(rp.x, -4.65, rp.z);
          _dummy.rotation.set(0, 0, 0);
          _dummy.scale.setScalar(0.35 + rp.life * 2.1);
          _dummy.updateMatrix();
          rippleMesh.setMatrixAt(i, _dummy.matrix);
        }
        rippleMesh.instanceMatrix.needsUpdate = true;
      }

      snowMesh.visible = curSnow > 0.03;
      if (snowMesh.visible) {
        snowMat.opacity = curSnow * 0.88;
        for (let i = 0; i < snowCount; i++) {
          const sn = snowData[i];
          sn.y -= sn.speed * dt * motionScale;
          sn.x += Math.sin(elapsed * 0.9 + sn.phase) * 0.65 * dt * motionScale;
          if (sn.y < -6.5) {
            sn.y = 18 + Math.random() * 4;
            sn.x = (Math.random() - 0.5) * 44;
          }
          _dummy.position.set(sn.x, sn.y, sn.z);
          _dummy.rotation.set(elapsed + sn.phase, elapsed * 0.7, 0);
          _dummy.scale.setScalar(sn.scale);
          _dummy.updateMatrix();
          snowMesh.setMatrixAt(i, _dummy.matrix);
        }
        snowMesh.instanceMatrix.needsUpdate = true;
      }

      if (p.stormActive > 0.5 && !prefersReducedMotion) {
        nextLightningIn -= dt;
        if (nextLightningIn <= 0) {
          stormFlash = 1.0;
          regenerateBolt();
          nextLightningIn = 2.6 + Math.random() * 4.5;
        }
      }
      stormFlash = Math.max(0, stormFlash - dt * 3.8);
      skyUniforms.uFlash.value = stormFlash;
      flashLight.intensity = stormFlash * 22;
      boltMat.opacity = stormFlash > 0.15 ? Math.min(1, stormFlash * 1.4) : 0;

      curCamAzimuth = THREE.MathUtils.damp(curCamAzimuth, targetCamAzimuth, 3.8, dt);
      curCamElevation = THREE.MathUtils.damp(curCamElevation, targetCamElevation, 3.8, dt);
      const radius = 22;
      camera.position.x = Math.sin(curCamAzimuth) * radius;
      camera.position.z = Math.cos(curCamAzimuth) * radius;
      camera.position.y = 3.2 + curCamElevation * 6.5;
      camera.lookAt(0, boost ? 3.8 : 2.6, -12);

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
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      skyGeo.dispose();
      skyMat.dispose();
      sunCoreGeo.dispose();
      sunCoreMat.dispose();
      coronaRing1Geo.dispose();
      coronaRing2Geo.dispose();
      coronaRingMat.dispose();
      rayGeo.dispose();
      rayMat.dispose();
      sunGlowTex.dispose();
      sunGlowMat.dispose();
      moonGeo.dispose();
      moonMat.dispose();
      moonRingGeo.dispose();
      moonRingMat.dispose();
      moonGlowTex.dispose();
      moonGlowMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      puffGeo.dispose();
      cloudMat.dispose();
      rainGeo.dispose();
      rainMat.dispose();
      rippleGeo.dispose();
      rippleMat.dispose();
      snowGeo.dispose();
      snowMat.dispose();
      boltGeo.dispose();
      boltMat.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden select-none"
      style={{ background: getFallbackGradient(mood, theme) }}
      aria-hidden="true"
    >
      {!webglFailed && <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />}
      <div
        className={
          theme === 'dark'
            ? 'pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/28 via-slate-950/16 to-slate-950/50'
            : 'pointer-events-none absolute inset-0 bg-gradient-to-b from-sky-950/10 via-white/8 to-slate-900/18'
        }
      />
    </div>
  );
}
