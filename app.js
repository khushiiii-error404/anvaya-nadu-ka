import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  DESTINATIONS,
  MONUMENTS,
  KARNATAKA_DISTRICTS,
  getDestination,
  getMonument,
  getMonumentsForDestination,
  getAllAvailableMonuments
} from './catalog.js';
import { renderHeritageMapView } from './heritage-map.js';
import { renderTimelineView, renderDestinationMiniTimeline } from './timeline.js';
import { renderRoadmapView, renderBudgetView } from './trip-planner.js';
import { renderStoriesView, stopStoriesPlayback } from './stories.js';
import {
  initAccessibilityControls,
  isReduceMotionEnabled,
  getAppSettings,
  setSettingsCategory,
  announceRoute,
  toggleReadAloud,
  stopReadAloud
} from './accessibility.js';
import { fetchJsonWithTimeout } from './api-client.js';

// ============================================================================
// 1. THREE.JS 3D VIEWPORT STATE & ENGINE
// ============================================================================
let scene = null;
let camera = null;
let renderer = null;
let controls = null;
let currentModel = null;
let currentGround = null;
let initialCameraState = null;
let isResetting = false;
let resetStartTime = 0;
const RESET_DURATION = 650;
const resetStartPos = new THREE.Vector3();
const resetStartTarget = new THREE.Vector3();
let animationFrameId = null;
let activeLoadedPath = null;

const canvas = document.getElementById('webgl-canvas');
const viewportContainer = document.getElementById('canvas-viewport');

function createProceduralStudioEnvironment(targetRenderer) {
  const pmrem = new THREE.PMREMGenerator(targetRenderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xf6f1e6);

  const panelGeo = new THREE.PlaneGeometry(12, 12);
  const warmMat = new THREE.MeshBasicMaterial({ color: 0xfff5e4, side: THREE.DoubleSide });
  const coolMat = new THREE.MeshBasicMaterial({ color: 0xe6effa, side: THREE.DoubleSide });
  const groundMat = new THREE.MeshBasicMaterial({ color: 0xd9cbb4, side: THREE.DoubleSide });

  const topPanel = new THREE.Mesh(panelGeo, warmMat);
  topPanel.position.set(0, 8, 0);
  topPanel.rotation.x = Math.PI / 2;
  envScene.add(topPanel);

  const keyPanel = new THREE.Mesh(panelGeo, warmMat);
  keyPanel.position.set(8, 4, 8);
  keyPanel.lookAt(0, 0, 0);
  envScene.add(keyPanel);

  const fillPanel = new THREE.Mesh(panelGeo, coolMat);
  fillPanel.position.set(-8, 3, -6);
  fillPanel.lookAt(0, 0, 0);
  envScene.add(fillPanel);

  const floorPanel = new THREE.Mesh(panelGeo, groundMat);
  floorPanel.position.set(0, -6, 0);
  floorPanel.rotation.x = -Math.PI / 2;
  envScene.add(floorPanel);

  const envRT = pmrem.fromScene(envScene, 0.04);
  panelGeo.dispose();
  warmMat.dispose();
  coolMat.dispose();
  groundMat.dispose();
  pmrem.dispose();
  return envRT.texture;
}

let cachedRealisticGrassTex = null;
let cachedRealisticGrassBump = null;

function getRealisticGrassTexture() {
  if (cachedRealisticGrassTex) return cachedRealisticGrassTex;
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  // Rich organic base soil/moss
  ctx.fillStyle = '#203614';
  ctx.fillRect(0, 0, size, size);

  // Broad organic turf & clover clusters
  const patchColors = ['#284e18', '#345f20', '#41702a', '#4e8033', '#396525'];
  for (let p = 0; p < 900; p++) {
    const px = Math.random() * size;
    const py = Math.random() * size;
    const pr = 6 + Math.random() * 22;
    ctx.fillStyle = patchColors[Math.floor(Math.random() * patchColors.length)];
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Realistic grass blades in multi-tonal Karnataka coastal hues
  const bladeTones = [
    '#366624', '#44782c', '#528935', '#619c41', '#6fac4a',
    '#4b8032', '#3a6c27', '#5a923b', '#7bb851', '#89c25b'
  ];
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';

  const bladeCount = 16000;
  for (let i = 0; i < bladeCount; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 4 + Math.random() * 8.5;
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.95;
    const curve = (Math.random() - 0.5) * 3.5;

    ctx.strokeStyle = bladeTones[Math.floor(Math.random() * bladeTones.length)];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + curve, y - len * 0.5, x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  // Golden-olive tips & flecks for sunlit realism
  ctx.fillStyle = '#9ecf61';
  for (let h = 0; h < 700; h++) {
    const hx = Math.random() * size;
    const hy = Math.random() * size;
    ctx.fillRect(hx, hy, 1.4, 1.4);
  }

  // Micro earth specks
  ctx.fillStyle = '#423627';
  for (let s = 0; s < 450; s++) {
    const sx = Math.random() * size;
    const sy = Math.random() * size;
    ctx.fillRect(sx, sy, 1.2, 1.2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  cachedRealisticGrassTex = tex;
  return tex;
}

function getRealisticGrassBumpMap() {
  if (cachedRealisticGrassBump) return cachedRealisticGrassBump;
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  ctx.lineWidth = 1.25;
  ctx.lineCap = 'round';

  for (let i = 0; i < 11000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 3 + Math.random() * 7.5;
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.85;
    const lum = Math.floor(125 + Math.random() * 105);
    ctx.strokeStyle = `rgb(${lum}, ${lum}, ${lum})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  cachedRealisticGrassBump = tex;
  return tex;
}

function initThreeEngine() {
  if (renderer || !canvas || !viewportContainer) return;

  const isSoftwareGl = (() => {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return false;
    }
  })();

  scene = new THREE.Scene();

  const width = viewportContainer.clientWidth || 800;
  const height = viewportContainer.clientHeight || 600;

  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);

  renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene.environment = createProceduralStudioEnvironment(renderer);

  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.05;
  controls.screenSpacePanning = true;
  controls.minPolarAngle = 0;
  controls.maxPolarAngle = Math.PI;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 1.2;

  controls.addEventListener('start', () => {
    isResetting = false;
    if (controls.autoRotate) setAutoRotate(false);
  });

  // Lighting matching warm ivory courtyard environment
  const hemiLight = new THREE.HemisphereLight(0xfff7ee, 0xd0c2aa, 1.4);
  hemiLight.position.set(0, 50, 0);
  scene.add(hemiLight);

  const ambientLight = new THREE.AmbientLight(0xfffaf0, 0.6);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffeed6, 2.6);
  keyLight.name = 'keyLight';
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.bias = -0.0003;
  keyLight.shadow.normalBias = 0.02;
  keyLight.shadow.radius = 2;
  scene.add(keyLight);
  scene.add(keyLight.target);

  const fillLight = new THREE.DirectionalLight(0xdbe6f0, 0.9);
  fillLight.name = 'fillLight';
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffebd2, 0.8);
  rimLight.name = 'rimLight';
  scene.add(rimLight);

  window.addEventListener('resize', handleCanvasResize);

  animate();
}

function handleCanvasResize() {
  if (!viewportContainer || !camera || !renderer) return;
  const width = viewportContainer.clientWidth;
  const height = viewportContainer.clientHeight;
  if (width === 0 || height === 0) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

function animate(currentTime = performance.now()) {
  animationFrameId = requestAnimationFrame(animate);

  if (isResetting && initialCameraState) {
    const elapsed = currentTime - resetStartTime;
    const progress = Math.min(elapsed / RESET_DURATION, 1.0);
    const ease = progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress;

    camera.position.lerpVectors(resetStartPos, initialCameraState.position, ease);
    controls.target.lerpVectors(resetStartTarget, initialCameraState.target, ease);

    if (progress >= 1.0) {
      isResetting = false;
      camera.position.copy(initialCameraState.position);
      controls.target.copy(initialCameraState.target);
    }
  }

  controls.update();
  renderer.render(scene, camera);
}

function setAutoRotate(active) {
  if (!controls) return;
  controls.autoRotate = active;
  const btn = document.getElementById('btn-auto-rotate');
  if (btn) {
    if (active) btn.classList.add('active');
    else btn.classList.remove('active');
  }
}

function disposeMaterial(mat) {
  if (!mat) return;
  const textureKeys = [
    'map', 'roughnessMap', 'metalnessMap', 'normalMap', 'bumpMap',
    'aoMap', 'displacementMap', 'emissiveMap', 'lightMap', 'alphaMap', 'envMap'
  ];
  for (const key of textureKeys) {
    if (mat[key] && typeof mat[key].dispose === 'function') {
      mat[key].dispose();
    }
  }
  mat.dispose();
}

function clearCurrentSceneModel() {
  if (currentModel && scene) {
    scene.remove(currentModel);
    currentModel.traverse((child) => {
      if (child.isMesh) {
        if (child.geometry) child.geometry.dispose();
        if (Array.isArray(child.material)) child.material.forEach(disposeMaterial);
        else if (child.material) disposeMaterial(child.material);
      }
    });
    currentModel = null;
  }

  if (currentGround && scene) {
    scene.remove(currentGround);
    if (currentGround.geometry) currentGround.geometry.dispose();
    currentGround = null;
  }

  const existingSea = scene?.getObjectByName('murudeshwarSea');
  if (existingSea && scene) {
    scene.remove(existingSea);
    if (existingSea.geometry) existingSea.geometry.dispose();
    if (existingSea.material) existingSea.material.dispose();
  }

  initialCameraState = null;
  isResetting = false;
  setAutoRotate(false);
  activeLoadedPath = null;
}

function loadModelAsset(modelAssetPath, monumentName, forceReload = false) {
  initThreeEngine();

  if (!forceReload && activeLoadedPath === modelAssetPath) {
    return; // Already loaded
  }

  clearCurrentSceneModel();
  activeLoadedPath = modelAssetPath;

  const loadingOverlay = document.getElementById('viewer-loading-overlay');
  const loadingMsg = document.getElementById('viewer-loading-msg');
  const errorOverlay = document.getElementById('viewer-error-overlay');
  const errorMsg = document.getElementById('viewer-error-msg');

  if (loadingOverlay) loadingOverlay.classList.remove('hidden');
  if (errorOverlay) errorOverlay.classList.add('hidden');
  if (loadingMsg) loadingMsg.textContent = `Loading ${monumentName}...`;

  handleCanvasResize();

  const loader = new GLTFLoader();
  loader.load(
    modelAssetPath,
    (gltf) => {
      if (activeLoadedPath !== modelAssetPath) {
        // Discard if user navigated away during download
        gltf.scene.traverse((c) => {
          if (c.isMesh) {
            if (c.geometry) c.geometry.dispose();
            if (Array.isArray(c.material)) c.material.forEach(disposeMaterial);
            else if (c.material) disposeMaterial(c.material);
          }
        });
        return;
      }

      const model = gltf.scene;
      currentModel = model;

      const isMurudeshwar = modelAssetPath.toLowerCase().includes('murudeshwar') || modelAssetPath.toLowerCase().includes('mrudeshwar') || modelAssetPath.toLowerCase().includes('murudu');

      if (!isMurudeshwar) {
        // Strip exported 3D-editor helper props (Ground planes, Spawn points/markers, default Cubes, Facing arrows)
        // Note: GLTFLoader sanitizes spaces to underscores (e.g. "Spawn Point" -> "Spawn_Point").
        const helperNameRe = /^(ground|floor|plane|cube|box|default[\s_.-]*cube|spawn([\s_.-]*(point|marker))?|facing|grid|helper|camera|light|marker|skybox|backdrop|stage|environment)([\s_.-]*\d+)?$/i;

        const allMeshes = [];
        model.traverse((c) => {
          if (c.isMesh) allMeshes.push(c);
        });

        const helperRoots = new Set();
        const helperMeshes = new Set();

        model.traverse((node) => {
          let hasHelperAncestor = false;
          let cur = node;
          while (cur && cur !== model) {
            if (cur.name && helperNameRe.test(cur.name.trim())) {
              hasHelperAncestor = true;
              break;
            }
            if (cur.isMesh && cur.material) {
              const mats = Array.isArray(cur.material) ? cur.material : [cur.material];
              if (mats.some(m => m && m.name && helperNameRe.test(m.name.trim()))) {
                hasHelperAncestor = true;
                break;
              }
            }
            cur = cur.parent;
          }

          if (hasHelperAncestor) {
            if (node.isMesh) helperMeshes.add(node);
            if (node.name && helperNameRe.test(node.name.trim())) {
              helperRoots.add(node);
            }
            return;
          }

          // Direct check on mesh name / material name
          if (node.isMesh) {
            if (node.name && helperNameRe.test(node.name.trim())) {
              helperMeshes.add(node);
              helperRoots.add(node);
              return;
            }
            if (node.material) {
              const mats = Array.isArray(node.material) ? node.material : [node.material];
              if (mats.some(m => m && m.name && helperNameRe.test(m.name.trim()))) {
                helperMeshes.add(node);
                helperRoots.add(node);
                return;
              }
            }
          }

          // Geometry heuristic for oversized flat ground planes
          if (node.isMesh && node.geometry) {
            node.geometry.computeBoundingBox();
            const gBox = node.geometry.boundingBox;
            if (gBox) {
              const size = new THREE.Vector3();
              gBox.getSize(size);
              if ((size.x > 5 || size.z > 5) && size.y < 0.15) {
                helperMeshes.add(node);
                helperRoots.add(node);
              }
            }
          }
        });

        if (allMeshes.length - helperMeshes.size > 0) {
          helperRoots.forEach((obj) => {
            obj.traverse((c) => {
              if (c.isMesh) {
                if (c.geometry) c.geometry.dispose();
                if (Array.isArray(c.material)) c.material.forEach(disposeMaterial);
                else if (c.material) disposeMaterial(c.material);
              }
            });
            if (obj.parent) {
              obj.parent.remove(obj);
            }
          });
        }
      }

      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (isMurudeshwar) {
            const isHeadland = child.name === 'Part1' || child.name === 'Part0' ||
              child.parent?.name?.toLowerCase().includes('headland') || child.name.toLowerCase().includes('headland');
            if (isHeadland && child.geometry && child.geometry.attributes.position) {
              const pos = child.geometry.attributes.position;
              const norm = child.geometry.attributes.normal;

              // 1. Generate seamless planar top-down UVs scaled for natural grass blade density
              const uvs = new Float32Array(pos.count * 2);
              const uvScale = 0.095; // Repeats naturally every ~10.5 meters across the 168m terrain
              for (let i = 0; i < pos.count; i++) {
                uvs[i * 2] = pos.getX(i) * uvScale;
                uvs[i * 2 + 1] = pos.getZ(i) * uvScale;
              }
              child.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

              // 2. Vertex colors:
              // Upper plateau & knolls (y >= 0.2 and upward-facing normals):
              // Pure neutral tint so the realistic procedural grass texture renders at 100% brilliance!
              // Lower cliff dropoffs and waterline:
              // Smoothly blend into dark rugged coastal laterite & granite stone
              const colors = new Float32Array(pos.count * 3);
              const rockCliff = new THREE.Color(0x6e6050); // Coastal cliff rock
              const rockWet = new THREE.Color(0x483e33);   // Shoreline wet rock
              const pureGrassTint = new THREE.Color(0xffffff);

              for (let i = 0; i < pos.count; i++) {
                const y = pos.getY(i);
                const ny = norm ? norm.getY(i) : 1.0;

                const heightFactor = Math.max(0, Math.min(1, (y - 0.1) / 4.2));
                const slopeFactor = Math.max(0, Math.min(1, (ny - 0.12) / 0.48));
                const grassWeight = Math.max(0, Math.min(1, heightFactor * slopeFactor * 1.4));

                const cliffCol = rockWet.clone().lerp(rockCliff, Math.max(0, Math.min(1, (y + 4.4) / 5.0)));
                const finalCol = cliffCol.lerp(pureGrassTint, grassWeight);

                colors[i * 3] = finalCol.r;
                colors[i * 3 + 1] = finalCol.g;
                colors[i * 3 + 2] = finalCol.b;
              }

              child.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

              // 3. Assign realistic multi-tonal procedural grass texture, bump map and organic roughness
              const grassTexture = getRealisticGrassTexture();
              const grassBump = getRealisticGrassBumpMap();

              const applyGrassyMat = (m) => {
                if (!m) return;
                m.map = grassTexture;
                m.bumpMap = grassBump;
                m.bumpScale = 0.085; // Tactile blade relief under directional sunlight
                m.vertexColors = true;
                m.color.setHex(0xffffff);
                m.roughness = 0.94; // Diffuse organic blade scatter without plastic reflection
                m.metalness = 0.02;
                m.side = THREE.DoubleSide;
                m.needsUpdate = true;
              };

              if (Array.isArray(child.material)) child.material.forEach(applyGrassyMat);
              else applyGrassyMat(child.material);
            }
          }
        }
      });

      scene.add(model);
      model.updateMatrixWorld(true);

      // Center geometry around scene origin (0, 0, 0)
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.x -= center.x;
      model.position.y -= center.y;
      model.position.z -= center.z;
      model.updateMatrixWorld(true);

      const centeredBox = new THREE.Box3().setFromObject(model);
      const sphere = centeredBox.getBoundingSphere(new THREE.Sphere());
      const radius = Math.max(sphere.radius, 0.01);

      // Fit distance
      const fovInRad = (camera.fov * Math.PI) / 180;
      const aspect = (viewportContainer.clientWidth || 800) / (viewportContainer.clientHeight || 600);
      const hFov = 2 * Math.atan(Math.tan(fovInRad / 2) * aspect);
      const effectiveFov = Math.min(fovInRad, hFov);
      const fitDistance = (radius / Math.sin(effectiveFov / 2)) * 0.95;

      // Adjust dynamic light positions based on model scale
      const keyLight = scene.getObjectByName('keyLight');
      const fillLight = scene.getObjectByName('fillLight');
      const rimLight = scene.getObjectByName('rimLight');

      if (keyLight) {
        keyLight.position.set(fitDistance * 0.8, fitDistance * 1.2, fitDistance * 0.8);
        keyLight.target.position.set(0, 0, 0);
        const shadowBound = radius * 1.35;
        keyLight.shadow.camera.left = -shadowBound;
        keyLight.shadow.camera.right = shadowBound;
        keyLight.shadow.camera.top = shadowBound;
        keyLight.shadow.camera.bottom = -shadowBound;
        keyLight.shadow.camera.near = 0.1;
        keyLight.shadow.camera.far = fitDistance * 4;
        keyLight.shadow.camera.updateProjectionMatrix();
      }

      if (fillLight) fillLight.position.set(-fitDistance * 0.8, fitDistance * 0.6, -fitDistance * 0.7);
      if (rimLight) rimLight.position.set(0, fitDistance * 0.8, -fitDistance * 1.0);

      // Shadow receiver ground plane with subtle stone tone
      const groundY = centeredBox.min.y - 0.001;
      const groundGeo = new THREE.PlaneGeometry(radius * 12, radius * 12);
      const groundMat = new THREE.ShadowMaterial({ opacity: 0.28, transparent: true });
      currentGround = new THREE.Mesh(groundGeo, groundMat);
      currentGround.rotation.x = -Math.PI / 2;
      currentGround.position.y = groundY;
      currentGround.receiveShadow = true;
      scene.add(currentGround);

      if (isMurudeshwar) {
        // Coastal Arabian Sea water disk embracing the island peninsula
        const seaGeo = new THREE.CircleGeometry(radius * 1.85, 64);
        const seaMat = new THREE.MeshStandardMaterial({
          color: 0x16698a, // Authentic deep turquoise Arabian Sea water
          roughness: 0.18,
          metalness: 0.15,
          transparent: true,
          opacity: 0.88,
          side: THREE.DoubleSide
        });
        const seaMesh = new THREE.Mesh(seaGeo, seaMat);
        seaMesh.name = 'murudeshwarSea';
        seaMesh.rotation.x = -Math.PI / 2;
        seaMesh.position.y = centeredBox.min.y + (centeredBox.max.y - centeredBox.min.y) * 0.12;
        seaMesh.receiveShadow = true;
        scene.add(seaMesh);
      }

      camera.near = Math.max(0.01, fitDistance / 100);
      camera.far = fitDistance * 100;
      camera.updateProjectionMatrix();

      const viewDir = isMurudeshwar
        ? new THREE.Vector3(0.65, 0.38, 0.95).normalize()
        : new THREE.Vector3(1.0, 0.52, 1.0).normalize();
      const initialPos = viewDir.multiplyScalar(fitDistance);
      camera.position.copy(initialPos);

      const targetY = isMurudeshwar ? radius * 0.08 : 0;
      controls.target.set(0, targetY, 0);
      controls.minDistance = radius * 0.1;
      controls.maxDistance = fitDistance * 6;
      controls.update();

      initialCameraState = {
        position: initialPos.clone(),
        target: new THREE.Vector3(0, targetY, 0)
      };

      if (loadingOverlay) loadingOverlay.classList.add('hidden');
      if (getAppSettings().autoRotate3D && !isReduceMotionEnabled()) {
        setAutoRotate(true);
      }
    },
    (xhr) => {
      if (xhr.lengthComputable && xhr.total > 0 && loadingMsg) {
        const pct = Math.round((xhr.loaded / xhr.total) * 100);
        loadingMsg.textContent = `Loading ${monumentName}... ${pct}%`;
      }
    },
    (err) => {
      console.error('Error loading GLB:', err);
      if (loadingOverlay) loadingOverlay.classList.add('hidden');
      if (errorOverlay) errorOverlay.classList.remove('hidden');
      if (errorMsg) errorMsg.textContent = err?.message || `Unable to load 3D file for ${monumentName}.`;
    }
  );
}

// 3D Viewer Toolbar Event Listeners
const btnResetView = document.getElementById('btn-reset-view');
if (btnResetView) {
  btnResetView.addEventListener('click', () => {
    if (!initialCameraState || !controls) return;
    if (controls.autoRotate) setAutoRotate(false);
    isResetting = true;
    resetStartTime = performance.now();
    resetStartPos.copy(camera.position);
    resetStartTarget.copy(controls.target);
  });
}

const btnAutoRotate = document.getElementById('btn-auto-rotate');
if (btnAutoRotate) {
  btnAutoRotate.addEventListener('click', () => {
    if (!controls) return;
    setAutoRotate(!controls.autoRotate);
  });
}

const btnFullscreen = document.getElementById('btn-fullscreen');
if (btnFullscreen) {
  btnFullscreen.addEventListener('click', () => {
    if (!viewportContainer) return;
    if (!document.fullscreenElement) {
      viewportContainer.requestFullscreen().catch(console.error);
    } else {
      document.exitFullscreen().catch(console.error);
    }
  });
}

const viewerRetryBtn = document.getElementById('viewer-retry-btn');
if (viewerRetryBtn) {
  viewerRetryBtn.addEventListener('click', () => {
    if (activeLoadedPath) {
      loadModelAsset(activeLoadedPath, 'Monument', true);
    }
  });
}

// Keyboard 3D Camera Orbit & Zoom Helper
function orbitThreeCamera(deltaAzimuth, deltaPolar, zoomFactor = 1) {
  if (!camera || !controls) return;
  if (controls.autoRotate) setAutoRotate(false);
  isResetting = false;

  const offset = camera.position.clone().sub(controls.target);
  const spherical = new THREE.Spherical().setFromVector3(offset);

  spherical.theta += deltaAzimuth;
  spherical.phi = Math.max(0.08, Math.min(Math.PI - 0.08, spherical.phi + deltaPolar));
  if (zoomFactor !== 1) {
    const minD = controls.minDistance || 0.2;
    const maxD = controls.maxDistance || 100;
    spherical.radius = Math.max(minD, Math.min(maxD, spherical.radius * zoomFactor));
  }

  offset.setFromSpherical(spherical);
  camera.position.copy(controls.target).add(offset);
  controls.update();
}

// Global Keyboard Shortcuts
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  const monumentActive = views.monument && !views.monument.classList.contains('hidden');

  if (!isTyping && monumentActive && controls && camera) {
    const step = 0.085;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      orbitThreeCamera(step, 0, 1);
      return;
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      orbitThreeCamera(-step, 0, 1);
      return;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      orbitThreeCamera(0, -step, 1);
      return;
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      orbitThreeCamera(0, step, 1);
      return;
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      orbitThreeCamera(0, 0, 0.9);
      return;
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      orbitThreeCamera(0, 0, 1.11);
      return;
    }
  }

  if (e.key === 'r' || e.key === 'R') {
    if (!isTyping && monumentActive && btnResetView) btnResetView.click();
  } else if (e.key === ' ' || e.code === 'Space') {
    if (!isTyping && monumentActive && btnAutoRotate) {
      e.preventDefault();
      btnAutoRotate.click();
    }
  } else if (e.key === 'Escape') {
    const modal = document.getElementById('info-modal');
    if (modal && !modal.classList.contains('hidden')) {
      modal.classList.add('hidden');
    }
  }
});

// ============================================================================
// 2. CLIENT-SIDE ROUTER & VIEW CONTROLLERS
// ============================================================================
const views = {
  home: document.getElementById('view-home'),
  explore: document.getElementById('view-explore'),
  district: document.getElementById('view-district'),
  map: document.getElementById('view-map'),
  world: document.getElementById('view-3d-world'),
  destination: document.getElementById('view-destination'),
  monument: document.getElementById('view-monument'),
  'ai-guide': document.getElementById('view-ai-guide'),
  timeline: document.getElementById('view-timeline'),
  roadmap: document.getElementById('view-roadmap'),
  budget: document.getElementById('view-budget'),
  stories: document.getElementById('view-stories'),
  settings: document.getElementById('view-settings'),
  module: document.getElementById('view-module')
};

const siteHeader = document.getElementById('site-header');

const ROUTE_ANNOUNCEMENTS = {
  home: 'Home — Anvaya Nadu Karnataka Heritage',
  explore: 'Explore Karnataka Destinations',
  district: 'District Heritage Overview and Film',
  map: 'Interactive Karnataka Heritage Map',
  world: 'Virtual 3D World Catalogue',
  destination: 'Destination Details and Accessibility',
  monument: 'Monument 3D Architectural Viewer',
  'ai-guide': 'AI Heritage Guide Chat',
  timeline: 'Historical Timelines',
  roadmap: 'AI Travel Roadmap Planner',
  budget: 'Expedition Budget Planner',
  stories: 'Heritage Stories Audio Narration',
  settings: 'Settings and Accessibility',
  module: 'Platform Module'
};

function switchActiveView(viewName) {
  stopReadAloud();
  if (viewName !== 'stories') {
    stopStoriesPlayback();
  }
  if (viewName !== 'home') {
    stopHeroVideo();
  }
  if (viewName !== 'district') {
    stopDistrictVideo();
  }

  Object.keys(views).forEach((key) => {
    const el = views[key];
    if (!el) return;
    if (key === viewName) {
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  });

  // Dynamic header & viewport-locked view states
  document.body.classList.toggle('is-home-view', viewName === 'home');
  document.body.classList.toggle('is-chat-view', viewName === 'ai-guide');
  document.body.classList.toggle('is-stories-view', viewName === 'stories');
  if (viewName === 'home') {
    if (siteHeader) siteHeader.classList.add('hero-transparent');
  } else {
    if (siteHeader) siteHeader.classList.remove('hero-transparent');
  }

  // Map nested pages to their parent nav item
  const navKey = (viewName === 'destination' || viewName === 'monument')
    ? 'world'
    : (viewName === 'district' ? 'explore' : viewName);

  // Update navigation highlighting (top-level items, dropdown children, mobile links)
  document.querySelectorAll('[data-nav]').forEach((item) => {
    const target = item.getAttribute('data-nav');
    item.classList.toggle('active', target === navKey);
  });

  document.querySelectorAll('.nav-dropdown').forEach((dd) => {
    const group = (dd.getAttribute('data-group') || '').split(',').map((s) => s.trim());
    const isGroupActive = group.includes(viewName) || group.includes(navKey);
    const trigger = dd.querySelector('.nav-dropdown-trigger');
    if (trigger) trigger.classList.toggle('active', isGroupActive);
    dd.classList.remove('open');
    trigger?.setAttribute('aria-expanded', 'false');
  });

  // Close mobile drawer on route change
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  const mobileToggle = document.getElementById('mobile-nav-toggle');
  if (mobileDrawer) mobileDrawer.classList.add('hidden');
  if (mobileToggle) mobileToggle.setAttribute('aria-expanded', 'false');

  announceRoute(ROUTE_ANNOUNCEMENTS[viewName] || 'Page updated');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

// Grouped Dropdown & Mobile Drawer Interactions
function closeAllDropdowns() {
  document.querySelectorAll('.nav-dropdown.open').forEach((dd) => {
    dd.classList.remove('open');
    dd.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
  });
}

document.querySelectorAll('.nav-dropdown-trigger').forEach((trigger) => {
  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const parent = trigger.closest('.nav-dropdown');
    if (!parent) return;
    const willOpen = !parent.classList.contains('open');
    closeAllDropdowns();
    parent.classList.toggle('open', willOpen);
    trigger.setAttribute('aria-expanded', String(willOpen));
  });
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.nav-dropdown')) {
    closeAllDropdowns();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeAllDropdowns();
    const mobileDrawer = document.getElementById('mobile-nav-drawer');
    const mobileToggle = document.getElementById('mobile-nav-toggle');
    if (mobileDrawer && !mobileDrawer.classList.contains('hidden')) {
      mobileDrawer.classList.add('hidden');
      mobileToggle?.setAttribute('aria-expanded', 'false');
    }
  }
});

const mobileNavToggle = document.getElementById('mobile-nav-toggle');
const mobileNavDrawer = document.getElementById('mobile-nav-drawer');
if (mobileNavToggle && mobileNavDrawer) {
  mobileNavToggle.addEventListener('click', () => {
    const isHidden = mobileNavDrawer.classList.toggle('hidden');
    mobileNavToggle.setAttribute('aria-expanded', String(!isHidden));
  });
}

function handleRoute() {
  const hash = window.location.hash || '#/';
  const cleanPath = hash.replace(/^#\/?/, '').replace(/\/$/, '');
  const segments = cleanPath.split('/').filter(Boolean);

  if (segments.length === 0) {
    // #/ -> Home
    renderHomeView();
  } else if (segments[0] === 'explore') {
    // #/explore -> Heritage Destination Index
    renderExploreView();
  } else if (segments[0] === 'district') {
    // #/district/:id -> Dedicated District Explore Page with Karnataka Tourism film
    renderDistrictView(segments[1] || '');
  } else if (segments[0] === '3d-world') {
    if (segments.length === 1) {
      // #/3d-world -> Main 3D World Catalogue
      render3DWorldView();
    } else if (segments.length === 2) {
      // #/3d-world/:destination
      renderDestinationView(segments[1]);
    } else if (segments.length === 3) {
      // #/3d-world/:destination/:monument
      renderMonumentView(segments[1], segments[2]);
    } else {
      render3DWorldView();
    }
  } else if (segments[0] === 'map') {
    // #/map or #/map/:destination
    clearCurrentSceneModel();
    switchActiveView('map');
    void renderHeritageMapView(segments[1] || null);
  } else if (segments[0] === 'ai-guide') {
    // #/ai-guide or #/ai-guide/:site or #/ai-guide/:site/:monument
    renderAIGuideView(segments[1] || null, segments[2] || null);
  } else if (segments[0] === 'timeline') {
    // #/timeline or #/timeline/:destination
    clearCurrentSceneModel();
    switchActiveView('timeline');
    renderTimelineView(segments[1] || null);
  } else if (segments[0] === 'roadmap') {
    // #/roadmap or #/roadmap/:destination or #/roadmap/:destination/senior
    clearCurrentSceneModel();
    switchActiveView('roadmap');
    renderRoadmapView(segments[1] || null, segments[2] === 'senior');
  } else if (segments[0] === 'budget') {
    // #/budget
    clearCurrentSceneModel();
    switchActiveView('budget');
    renderBudgetView();
  } else if (segments[0] === 'stories') {
    // #/stories or #/stories/:idOrSlug
    clearCurrentSceneModel();
    switchActiveView('stories');
    renderStoriesView(segments[1] || null);
  } else if (segments[0] === 'settings') {
    // #/settings or #/settings/:category
    renderSettingsView(segments[1] || 'all');
  } else if (segments[0] === 'modules') {
    if (segments[1] === 'stories') {
      window.location.hash = '#/stories';
      return;
    }
    if (segments[1] === 'roadmap') {
      window.location.hash = '#/roadmap';
      return;
    }
    if (segments[1] === 'budget') {
      window.location.hash = '#/budget';
      return;
    }
    renderModuleView(segments[1] || 'overview');
  } else {
    // Fallback
    renderHomeView();
  }
}

// Staggered Scroll-Reveal Animations (respects prefers-reduced-motion)
let revealObserver = null;
function initScrollReveals(scope = document) {
  const targets = scope.querySelectorAll(
    '.purpose-image-wrap, .purpose-content, .pillar-item, .section-header-row, .dest-card, .tradition-card, .experience-card, .explore-card, .catalogue-card, .module-card, .tl-milestone-card, .tp-day-card'
  );
  if (!targets.length) return;

  const prefersReduced = isReduceMotionEnabled();
  if (prefersReduced || typeof IntersectionObserver === 'undefined') {
    targets.forEach((el) => {
      el.classList.add('reveal-item', 'is-visible');
    });
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );
  }

  targets.forEach((el, idx) => {
    if (el.dataset.revealBound === '1') return;
    el.dataset.revealBound = '1';
    el.classList.add('reveal-item');
    el.style.setProperty('--reveal-delay', `${(idx % 4) * 70}ms`);
    revealObserver.observe(el);
  });
}

// Re-trigger hero entrance cleanly when returning to Home
function replayHeroStagger() {
  const heroItems = document.querySelectorAll('#view-home .hero-stagger');
  heroItems.forEach((el) => {
    el.classList.remove('hero-stagger-play');
    // Force reflow so the animation replays smoothly when revisiting #/
    void el.offsetWidth;
    el.classList.add('hero-stagger-play');
  });
}

// Window Navigation Listeners
window.addEventListener('hashchange', () => {
  handleRoute();
  requestAnimationFrame(() => initScrollReveals());
});
window.addEventListener('DOMContentLoaded', () => {
  initAccessibilityControls();
  handleRoute();
  requestAnimationFrame(() => initScrollReveals());
});

window.addEventListener('anvaya-motion-pref-changed', () => {
  syncHeroVideoPlayback();
  if (isReduceMotionEnabled()) {
    initScrollReveals();
  }
});

// Back Button Navigation Helper
function navigateBack(fallbackRoute = '#/3d-world') {
  if (window.history.length > 1) {
    window.history.back();
  } else {
    window.location.hash = fallbackRoute;
  }
}

// ============================================================================
// 3. VIEW: HOME VIEW (#/)
// ============================================================================
function syncHeroVideoPlayback() {
  const video = document.getElementById('hero-bg-video');
  if (!video) return;

  const isHomeActive = document.body.classList.contains('is-home-view');
  if (!isHomeActive || isReduceMotionEnabled()) {
    video.pause();
    return;
  }

  video.muted = true;
  const playPromise = video.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => {});
  }
}

function stopHeroVideo() {
  const video = document.getElementById('hero-bg-video');
  if (video && !video.paused) {
    video.pause();
  }
}

function renderHomeView() {
  switchActiveView('home');
  if (siteHeader) {
    if (window.scrollY > 48) {
      siteHeader.classList.remove('hero-transparent');
    } else {
      siteHeader.classList.add('hero-transparent');
    }
  }
  replayHeroStagger();
  syncHeroVideoPlayback();
}

// Header scroll behavior for homepage
window.addEventListener('scroll', () => {
  const hash = window.location.hash || '#/';
  if (hash === '#/' || hash === '#' || hash === '') {
    if (window.scrollY > 48) {
      if (siteHeader) siteHeader.classList.remove('hero-transparent');
    } else {
      if (siteHeader) siteHeader.classList.add('hero-transparent');
    }
  }
});

// ============================================================================
// 4. VIEW: HERITAGE DESTINATION INDEX (#/explore) — ALL 31 DISTRICTS
// ============================================================================
let currentExploreDistrict = 'all';
let currentExploreRegion = 'all';
let currentExploreSearch = '';

function getVisibleExploreDistricts() {
  return KARNATAKA_DISTRICTS.filter(
    (dist) => currentExploreRegion === 'all' || dist.region === currentExploreRegion
  );
}

function renderExploreDistrictSelect() {
  const select = document.getElementById('explore-district-select');
  if (!select) return;

  const visibleDistricts = getVisibleExploreDistricts();
  if (currentExploreDistrict !== 'all' && !visibleDistricts.some((d) => d.name === currentExploreDistrict)) {
    currentExploreDistrict = 'all';
  }

  const sortedForDropdown = [...visibleDistricts].sort((a, b) => a.name.localeCompare(b.name));
  select.innerHTML = `
    <option value="all">All Districts (${visibleDistricts.length})</option>
    ${sortedForDropdown.map((dist) => `
      <option value="${escapeHtml(dist.name)}">${escapeHtml(dist.name)}</option>
    `).join('')}
  `;
  select.value = currentExploreDistrict;
}

function renderExploreView() {
  switchActiveView('explore');
  renderExploreDistrictSelect();
  filterAndRenderExploreDestinations();
}

function filterAndRenderExploreDestinations() {
  const grid = document.getElementById('explore-destinations-grid');
  if (!grid) return;

  const q = currentExploreSearch.toLowerCase().trim();
  const isFiltered = Boolean(q || currentExploreRegion !== 'all' || currentExploreDistrict !== 'all');

  const famousSection = document.getElementById('explore-famous-section');
  if (famousSection) {
    famousSection.classList.toggle('hidden', isFiltered);
  }

  const matchedDistricts = getVisibleExploreDistricts().filter((dist) => {
    if (currentExploreDistrict !== 'all' && dist.name !== currentExploreDistrict) return false;
    if (!q) return true;

    return (
      dist.name.toLowerCase().includes(q) ||
      dist.kannadaName.includes(q) ||
      dist.regionName.toLowerCase().includes(q) ||
      dist.traditionName.toLowerCase().includes(q) ||
      dist.tagline.toLowerCase().includes(q)
    );
  });

  const countEl = document.getElementById('explore-districts-count');
  if (countEl) {
    const noun = matchedDistricts.length === 1 ? 'district' : 'districts';
    countEl.textContent = `${matchedDistricts.length} ${noun}`;
  }

  if (matchedDistricts.length === 0) {
    grid.innerHTML = `
      <div class="empty-state-box">
        <h3 class="empty-state-title">No Karnataka Districts Found</h3>
        <p class="empty-state-desc">No districts match your active region, district, or search filter. Try selecting All Regions or clearing your search.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = matchedDistricts.map((dist) => {
    const exploreHref = `#/district/${encodeURIComponent(dist.id)}`;

    return `
      <article class="explore-district-card" aria-label="${escapeHtml(dist.name)} District">
        <div class="explore-district-card-top">
          <div class="explore-district-card-meta">
            <span>${escapeHtml(dist.regionName)}</span>
            <span aria-hidden="true">&middot;</span>
            <span>${escapeHtml(dist.period)}</span>
          </div>
          <h3 class="explore-district-card-title">${escapeHtml(dist.name)}</h3>
          <span class="explore-district-card-kannada">${escapeHtml(dist.kannadaName)}</span>
          <p class="explore-district-card-tagline">${escapeHtml(dist.tagline)}</p>
        </div>
        <div class="explore-district-card-footer">
          <a href="${exploreHref}" class="explore-card-cta">Explore &rarr;</a>
        </div>
      </article>
    `;
  }).join('');
}

// Search and Filter Listeners for Explore
const exploreSearchInput = document.getElementById('explore-search-input');
if (exploreSearchInput) {
  exploreSearchInput.addEventListener('input', (e) => {
    currentExploreSearch = e.target.value;
    filterAndRenderExploreDestinations();
  });
}

document.querySelectorAll('#explore-region-filters .filter-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#explore-region-filters .filter-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentExploreRegion = btn.getAttribute('data-region') || 'all';
    renderExploreDistrictSelect();
    filterAndRenderExploreDestinations();
  });
});

const exploreDistrictSelect = document.getElementById('explore-district-select');
if (exploreDistrictSelect) {
  exploreDistrictSelect.addEventListener('change', (e) => {
    currentExploreDistrict = e.target.value || 'all';
    filterAndRenderExploreDestinations();
  });
}

function stopDistrictVideo() {
  const frame = document.getElementById('dist-view-video-frame');
  if (frame && frame.getAttribute('src')) {
    frame.setAttribute('src', '');
  }
}

function renderDistrictView(districtId) {
  clearCurrentSceneModel();
  const safeId = decodeURIComponent(String(districtId || '')).trim().toLowerCase();
  const dist = KARNATAKA_DISTRICTS.find((d) => d.id === safeId) || KARNATAKA_DISTRICTS[0];

  switchActiveView('district');

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  setText('dist-view-region', `${dist.regionName} · ${dist.period}`);
  setText('dist-view-title', dist.name);
  setText('dist-view-kannada', dist.kannadaName);
  setText('dist-view-tagline', dist.tagline);
  setText('dist-view-meta-region', dist.regionName);
  setText('dist-view-tradition', dist.traditionName);
  setText('dist-view-period', dist.period);

  const highlightsEl = document.getElementById('dist-view-highlights');
  if (highlightsEl) {
    highlightsEl.innerHTML = (dist.highlights || [])
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join('');
  }

  const video = dist.youtubeVideo || {
    id: 'iBImxKOO2sI',
    title: 'Script Your Adventure | Karnataka Tourism',
    channel: 'Karnataka Tourism'
  };
  const frame = document.getElementById('dist-view-video-frame');
  if (frame) {
    frame.setAttribute('title', `${dist.name} — ${video.title}`);
    frame.setAttribute('src', `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?rel=0&modestbranding=1`);
  }
  setText('dist-view-video-title', video.title);
  setText('dist-view-video-credit', `Source: ${video.channel} (Official YouTube Channel)`);
  const ytLink = document.getElementById('dist-view-video-link');
  if (ytLink) {
    ytLink.setAttribute('href', `https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`);
  }

  const curatedDestinations = (dist.destinationSlugs || [])
    .map((slug) => getDestination(slug))
    .filter(Boolean);
  const leadDest = curatedDestinations[0] || null;

  const btn3d = document.getElementById('dist-view-3d-btn');
  if (btn3d) {
    if (leadDest) {
      btn3d.setAttribute('href', `#/3d-world/${encodeURIComponent(leadDest.slug)}`);
      btn3d.classList.remove('hidden');
    } else {
      btn3d.classList.add('hidden');
    }
  }

  const btnMap = document.getElementById('dist-view-map-btn');
  if (btnMap) {
    btnMap.setAttribute('href', leadDest ? `#/map/${encodeURIComponent(leadDest.slug)}` : '#/map');
  }

  const btnPlan = document.getElementById('dist-view-plan-btn');
  if (btnPlan) {
    btnPlan.setAttribute('href', leadDest ? `#/roadmap/${encodeURIComponent(leadDest.slug)}` : '#/roadmap');
  }

  const curatedSection = document.getElementById('dist-view-curated-section');
  const curatedList = document.getElementById('dist-view-curated-list');
  if (curatedSection && curatedList) {
    if (curatedDestinations.length > 0) {
      curatedSection.classList.remove('hidden');
      curatedList.innerHTML = curatedDestinations.map((dest) => `
        <a href="#/3d-world/${encodeURIComponent(dest.slug)}" class="district-curated-item">
          <img src="${escapeHtml(dest.thumbnail)}" alt="${escapeHtml(dest.name)}" class="district-curated-thumb">
          <div class="district-curated-info">
            <strong class="district-curated-name">${escapeHtml(dest.name)}</strong>
            <span class="district-curated-sub">${escapeHtml(dest.period)} &middot; 3D Archive</span>
          </div>
          <span class="district-curated-arrow" aria-hidden="true">&rarr;</span>
        </a>
      `).join('');
    } else {
      curatedSection.classList.add('hidden');
      curatedList.innerHTML = '';
    }
  }
}

// ============================================================================
// 5. VIEW: MAIN 3D HERITAGE WORLD (#/3d-world)
// ============================================================================
let currentWorldCategory = 'all';
let currentWorldSearch = '';

function matchesWorldCategory(monument, categoryKey) {
  if (categoryKey === 'all') return true;
  const cat = String(monument.category || '').toLowerCase();
  if (categoryKey === 'temples') {
    return cat.includes('temple') || cat.includes('dravidian') || cat.includes('shrine');
  }
  if (categoryKey === 'royal') {
    return cat.includes('royal') || cat.includes('palace');
  }
  if (categoryKey === 'monoliths') {
    return cat.includes('monolith');
  }
  if (categoryKey === 'domes') {
    return cat.includes('dome') || cat.includes('mausoleum');
  }
  return true;
}

function render3DWorldView() {
  switchActiveView('world');
  const allPill = document.querySelector('#world-category-filters [data-category="all"]');
  if (allPill) {
    allPill.textContent = `All 3D Models (${getAllAvailableMonuments().length})`;
  }
  filterAndRender3DMonuments();
}

function filterAndRender3DMonuments() {
  const grid = document.getElementById('world-monuments-grid');
  if (!grid) return;

  const q = currentWorldSearch.toLowerCase().trim();

  const filtered = getAllAvailableMonuments().filter((m) => {
    const matchCategory = matchesWorldCategory(m, currentWorldCategory);

    // Search query
    const matchQuery = !q ||
      m.name.toLowerCase().includes(q) ||
      m.kannadaName.includes(q) ||
      m.destinationName.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q);

    return matchCategory && matchQuery;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state-box">
        <h3 class="empty-state-title">No 3D Models Found</h3>
        <p class="empty-state-desc">No 3D monuments matched your current search or category filter.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map((m) => `
    <article class="monument-card">
      <div class="monument-card-media">
        <img src="${m.thumbnail}" alt="${m.name}" class="monument-card-img" loading="lazy">
        <div class="monument-card-badge">
          <span class="badge-available">3D AVAILABLE</span>
        </div>
      </div>
      <div class="monument-card-body">
        <span class="monument-card-dest">${m.destinationName} • ${m.category}</span>
        <h3 class="monument-card-title">${m.name}</h3>
        <p class="monument-card-desc">${m.description}</p>
        <div class="monument-card-footer">
          <span style="font-size: 0.8rem; color: var(--color-muted-grey);">${m.tradition}</span>
          <a href="#/3d-world/${m.destinationSlug}/${m.slug}" class="btn btn-sm btn-terracotta">
            Inspect 3D &rarr;
          </a>
        </div>
      </div>
    </article>
  `).join('');
}

// Search and Filter Listeners for 3D World
const worldSearchInput = document.getElementById('world-search-input');
if (worldSearchInput) {
  worldSearchInput.addEventListener('input', (e) => {
    currentWorldSearch = e.target.value;
    filterAndRender3DMonuments();
  });
}

document.querySelectorAll('#world-category-filters .filter-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#world-category-filters .filter-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentWorldCategory = btn.getAttribute('data-category') || 'all';
    filterAndRender3DMonuments();
  });
});

// ============================================================================
// 6. VIEW: DESTINATION-SPECIFIC PAGE (#/3d-world/:destination)
// ============================================================================
function renderDestinationView(destSlug) {
  const dest = getDestination(destSlug);
  if (!dest) {
    window.location.hash = '#/3d-world';
    return;
  }

  switchActiveView('destination');

  // Breadcrumbs
  const breadcrumbCurrent = document.getElementById('dest-breadcrumb-name');
  if (breadcrumbCurrent) breadcrumbCurrent.textContent = dest.name;

  // Hero fields
  const titleEl = document.getElementById('dest-page-title');
  const kannadaEl = document.getElementById('dest-page-kannada');
  const traditionEl = document.getElementById('dest-page-tradition');
  const descEl = document.getElementById('dest-page-desc');
  const districtEl = document.getElementById('dest-page-district');
  const stoneEl = document.getElementById('dest-page-stone');
  const imgEl = document.getElementById('dest-page-img');

  if (titleEl) titleEl.childNodes[0].nodeValue = `${dest.name} `;
  if (kannadaEl) kannadaEl.textContent = dest.kannadaName;
  if (traditionEl) traditionEl.textContent = `${dest.traditionName} • ${dest.period}`;
  if (descEl) descEl.textContent = dest.description;
  if (districtEl) districtEl.textContent = `${dest.district} District`;
  if (stoneEl) stoneEl.textContent = dest.stone;
  if (imgEl) imgEl.src = dest.thumbnail;

  const askAiBtn = document.getElementById('dest-ask-ai-btn');
  if (askAiBtn) askAiBtn.href = `#/ai-guide/${dest.slug}`;
  const viewMapBtn = document.getElementById('dest-view-map-btn');
  if (viewMapBtn) viewMapBtn.href = `#/map/${dest.slug}`;
  const planTripBtn = document.getElementById('dest-plan-trip-btn');
  if (planTripBtn) planTripBtn.href = `#/roadmap/${dest.slug}`;

  const destListenBtn = document.getElementById('dest-listen-btn');
  if (destListenBtn) {
    const readText = [
      `${dest.name}, ${dest.district} District. ${dest.traditionName}, ${dest.period}.`,
      dest.description
    ].filter(Boolean).join(' ');
    destListenBtn.onclick = () => toggleReadAloud(readText, destListenBtn);
  }

  // Embedded destination historical timeline
  renderDestinationMiniTimeline(dest.slug);

  // Monuments grid for this destination
  const destMonuments = getMonumentsForDestination(destSlug);
  const grid = document.getElementById('dest-monuments-grid');
  if (!grid) return;

  grid.innerHTML = destMonuments.map((m) => {
    const isAvail = m.modelStatus === 'available';

    return `
      <article class="monument-card">
        <div class="monument-card-media">
          <img src="${m.thumbnail}" alt="${m.name}" class="monument-card-img">
          <div class="monument-card-badge">
            <span class="${isAvail ? 'badge-available' : 'badge-coming-soon'}">
              ${isAvail ? '3D AVAILABLE' : 'HISTORICAL ARCHIVE'}
            </span>
          </div>
        </div>
        <div class="monument-card-body">
          <span class="monument-card-dest">${m.category}</span>
          <h3 class="monument-card-title">${m.name}</h3>
          <p class="monument-card-desc">${m.description}</p>
          <div class="monument-card-footer">
            <span style="font-size: 0.8rem; color: var(--color-muted-grey);">${m.period}</span>
            ${isAvail ? `
              <a href="#/3d-world/${m.destinationSlug}/${m.slug}" class="btn btn-sm btn-terracotta">
                Inspect 3D &rarr;
              </a>
            ` : `
              <button class="btn btn-sm btn-stone" data-modal-monument="${m.name}" data-modal-slug="${m.slug}">
                Archival Details
              </button>
            `}
          </div>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('[data-modal-monument]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-modal-monument');
      const slug = btn.getAttribute('data-modal-slug');
      openArchivalModal(name, slug);
    });
  });
}

// ============================================================================
// 7. VIEW: INDIVIDUAL MONUMENT & 3D MODEL PAGE (#/3d-world/:destination/:monument)
// ============================================================================
function renderMonumentView(destSlug, monumentSlug) {
  const dest = getDestination(destSlug);
  const monument = getMonument(destSlug, monumentSlug);

  if (!dest || !monument) {
    window.location.hash = `#/3d-world/${destSlug || ''}`;
    return;
  }

  switchActiveView('monument');

  // Breadcrumbs
  const breadcrumbDest = document.getElementById('monument-breadcrumb-dest');
  const breadcrumbName = document.getElementById('monument-breadcrumb-name');
  if (breadcrumbDest) {
    breadcrumbDest.innerHTML = `<a href="#/3d-world/${dest.slug}">${dest.name}</a>`;
  }
  if (breadcrumbName) {
    breadcrumbName.textContent = monument.name;
  }

  // Back button functionality
  const backBtn = document.getElementById('monument-back-btn');
  if (backBtn) {
    backBtn.onclick = () => navigateBack(`#/3d-world/${dest.slug}`);
  }

  const unavailBackBtn = document.getElementById('unavailable-back-btn');
  if (unavailBackBtn) {
    unavailBackBtn.onclick = () => navigateBack(`#/3d-world/${dest.slug}`);
  }

  // Header metadata
  const titleEl = document.getElementById('monument-page-title');
  const kannadaEl = document.getElementById('monument-page-kannada');
  const categoryEl = document.getElementById('monument-page-category');
  const metaEl = document.getElementById('monument-page-meta');

  if (titleEl) titleEl.childNodes[0].nodeValue = `${monument.name} `;
  if (kannadaEl) kannadaEl.textContent = monument.kannadaName;
  if (categoryEl) categoryEl.textContent = monument.category;
  if (metaEl) metaEl.textContent = `${dest.name} (${dest.district} District) • ${monument.tradition} • ${monument.period}`;

  const monumentAskAiBtn = document.getElementById('monument-ask-ai-btn');
  if (monumentAskAiBtn) monumentAskAiBtn.href = `#/ai-guide/${dest.slug}/${monument.slug}`;

  const monumentListenBtn = document.getElementById('monument-listen-btn');
  if (monumentListenBtn) {
    const pointsText = Array.isArray(monument.points)
      ? monument.points.map((p) => `${p.title}: ${p.text}`).join(' ')
      : '';
    const monReadText = `${monument.name} at ${dest.name}. ${monument.tradition}, ${monument.period}. ${monument.description} ${pointsText}`;
    monumentListenBtn.onclick = () => toggleReadAloud(monReadText, monumentListenBtn);
  }

  const container3D = document.getElementById('monument-3d-container');
  const containerUnavailable = document.getElementById('monument-unavailable-container');

  if (monument.modelStatus === 'available' && monument.modelAssetPath) {
    if (container3D) container3D.classList.remove('hidden');
    if (containerUnavailable) containerUnavailable.classList.add('hidden');

    // Populate anatomical drawer
    const anatomyDesc = document.getElementById('monument-anatomy-desc');
    const anatomyPoints = document.getElementById('monument-anatomy-points');
    if (anatomyDesc) anatomyDesc.textContent = monument.description;
    if (anatomyPoints && monument.points) {
      anatomyPoints.innerHTML = monument.points.map(p => `
        <div class="anatomy-point-card">
          <h5>${p.title}</h5>
          <p>${p.text}</p>
        </div>
      `).join('');
    }

    // Launch Three.js Model
    loadModelAsset(monument.modelAssetPath, monument.name);
  } else {
    // Missing model fallback
    clearCurrentSceneModel();
    if (container3D) container3D.classList.add('hidden');
    if (containerUnavailable) containerUnavailable.classList.remove('hidden');

    const unavailDesc = document.getElementById('monument-unavailable-desc');
    if (unavailDesc) {
      unavailDesc.textContent = `The digital 3D model for ${monument.name} is currently in archival preparation. Once the authentic .glb file is captured, it will be rendered here with full orbit and daylight inspection controls.`;
    }
  }
}

// ============================================================================
// 8. VIEW: FUTURE TEAMMATE MODULE INTEGRATION VIEW (#/modules/:name)
// ============================================================================
function renderModuleView(moduleKey) {
  clearCurrentSceneModel();
  switchActiveView('module');

  const titleEl = document.getElementById('module-integration-title');
  const descEl = document.getElementById('module-integration-desc');

  const moduleMeta = {
    roadmap: {
      title: 'AI Heritage Travel Roadmap',
      desc: 'This module is reserved for our teammate’s upcoming AI travel planning engine, featuring origin routing, day-wise expedition itineraries, photography golden-hour windows, and transit calculations.'
    },
    budget: {
      title: 'Expedition Budget Planning',
      desc: 'This module is reserved for our teammate’s upcoming budget calculator, offering transparent cost estimates, travel tiers (Backpacker to Luxury), and printable bilingual expedition itineraries.'
    },
    overview: {
      title: 'Platform Architecture & Modular Expansion',
      desc: 'The current scope focuses on the core 3D Virtual Heritage Explorer, Heritage Index, Historical Timelines, AI Heritage Guide, and Travel Planner.'
    }
  };

  const meta = moduleMeta[moduleKey] || moduleMeta.overview;
  if (titleEl) titleEl.textContent = meta.title;
  if (descEl) descEl.textContent = meta.desc;
}

// ============================================================================
// 8B. VIEW: SETTINGS & ACCESSIBILITY (#/settings)
// ============================================================================
function renderSettingsView(category = 'all') {
  clearCurrentSceneModel();
  switchActiveView('settings');

  const validTabs = new Set(['all', 'accessibility', 'audio', 'viewer', 'data']);
  setSettingsCategory(validTabs.has(category) ? category : 'all');

  const backBtn = document.getElementById('settings-back-btn');
  if (backBtn) {
    backBtn.onclick = () => navigateBack('#/');
  }
}

// ============================================================================
// 9. ARCHIVAL INFO MODAL
// ============================================================================
const infoModal = document.getElementById('info-modal');
const infoModalTitle = document.getElementById('info-modal-title');
const infoModalText = document.getElementById('info-modal-text');
const infoModalCloseBtn = document.getElementById('info-modal-close-btn');

function openArchivalModal(monumentName, slug) {
  if (!infoModal) return;
  if (infoModalTitle) infoModalTitle.textContent = `${monumentName} — 3D Expansion`;
  if (infoModalText) {
    infoModalText.innerHTML = `
      The architectural 3D model for <strong>${monumentName}</strong> is in archival preparation.<br><br>
      To link an authentic 3D asset for this monument, simply place the corresponding <code>.glb</code> file in the project folder and update its path in <code>catalog.js</code>.
    `;
  }
  infoModal.classList.remove('hidden');
}

if (infoModalCloseBtn) {
  infoModalCloseBtn.addEventListener('click', () => {
    if (infoModal) infoModal.classList.add('hidden');
  });
}

if (infoModal) {
  infoModal.addEventListener('click', (e) => {
    if (e.target === infoModal) {
      infoModal.classList.add('hidden');
    }
  });
}

// ============================================================================
// 10. VIEW: AI HERITAGE GUIDE (#/ai-guide) — GROUNDED RAG Q&A
// ============================================================================
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatSafeAnswerWithCitations(text) {
  const paragraphs = String(text || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) return '';

  return paragraphs.map((p) => {
    const escaped = escapeHtml(p)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
    const withCites = escaped.replace(/\[(S\d+)\]/g, (_, refId) =>
      `<span class="ai-inline-cite">${refId}</span>`
    );
    return `<p class="ai-msg-paragraph">${withCites}</p>`;
  }).join('');
}

const aiGuideState = {
  siteSlug: 'all',
  monumentSlug: null,
  mode: 'balanced',
  messages: [],
  activeSources: [],
  archiveSummary: null,
  isLoading: false,
  initialized: false
};

function getStarterPrompts() {
  const dest = aiGuideState.siteSlug !== 'all' ? getDestination(aiGuideState.siteSlug) : null;
  const monument = dest && aiGuideState.monumentSlug ? getMonument(dest.slug, aiGuideState.monumentSlug) : null;
  const targetName = monument ? monument.name : (dest ? dest.name : 'Hampi’s Stone Chariot');

  return [
    `Why is ${targetName} important?`,
    'Explain this architecture in simple language',
    `Which dynasty built ${monument ? monument.name : (dest ? dest.name : 'Badami and Pattadakal')}?`,
    `What should I see in ${dest ? dest.name : 'Hampi'} if I have only four hours?`
  ];
}

function initAIGuideControls() {
  if (aiGuideState.initialized) return;
  aiGuideState.initialized = true;

  const siteSelect = document.getElementById('ai-guide-site-select');
  if (siteSelect) {
    const mvpSlugs = new Set(['hampi', 'badami', 'pattadakal', 'aihole']);
    const mvpOptions = DESTINATIONS.filter((d) => mvpSlugs.has(d.slug))
      .map((d) => `<option value="${escapeHtml(d.slug)}">${escapeHtml(d.name)} (${escapeHtml(d.kannadaName)})</option>`)
      .join('');
    const otherOptions = DESTINATIONS.filter((d) => !mvpSlugs.has(d.slug))
      .map((d) => `<option value="${escapeHtml(d.slug)}">${escapeHtml(d.name)} (${escapeHtml(d.kannadaName)})</option>`)
      .join('');

    siteSelect.innerHTML = `
      <option value="all">All Karnataka</option>
      ${DESTINATIONS.map((d) => `<option value="${escapeHtml(d.slug)}">${escapeHtml(d.name)}</option>`).join('')}
    `;

    siteSelect.addEventListener('change', (e) => {
      aiGuideState.siteSlug = e.target.value || 'all';
      aiGuideState.monumentSlug = null;
      updateAIGuideContextUI();
      if (aiGuideState.messages.length === 0) {
        renderAIGuideThread();
      }
    });
  }

  const clearMonumentBtn = document.getElementById('ai-guide-monument-clear');
  if (clearMonumentBtn) {
    clearMonumentBtn.addEventListener('click', () => {
      aiGuideState.monumentSlug = null;
      updateAIGuideContextUI();
      if (aiGuideState.messages.length === 0) renderAIGuideThread();
    });
  }

  const clearBtn = document.getElementById('ai-guide-clear-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      aiGuideState.messages = [];
      aiGuideState.activeSources = [];
      hideAIGuideError();
      renderAIGuideThread();
      document.getElementById('ai-guide-input')?.focus();
    });
  }

  const form = document.getElementById('ai-guide-form');
  const input = document.getElementById('ai-guide-input');

  if (input) {
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (form) form.requestSubmit();
      }
    });
  }

  if (form && input) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q || aiGuideState.isLoading) return;
      submitAIGuideQuestion(q);
    });
  }
}

function updateAIGuideContextUI() {
  const siteSelect = document.getElementById('ai-guide-site-select');
  if (siteSelect) siteSelect.value = aiGuideState.siteSlug;

  const dest = aiGuideState.siteSlug !== 'all' ? getDestination(aiGuideState.siteSlug) : null;
  const monument = dest && aiGuideState.monumentSlug ? getMonument(dest.slug, aiGuideState.monumentSlug) : null;

  const chip = document.getElementById('ai-guide-monument-chip');
  const chipText = document.getElementById('ai-guide-monument-chip-text');
  if (chip && chipText) {
    if (monument) {
      chipText.textContent = monument.name;
      chip.classList.remove('hidden');
    } else {
      chip.classList.add('hidden');
    }
  }

  const subtitle = document.getElementById('ai-guide-scope-subtitle');
  if (subtitle) {
    subtitle.textContent = dest ? dest.name : 'All Karnataka';
  }
}

function renderAIGuideView(siteSlug = null, monumentSlug = null) {
  clearCurrentSceneModel();
  initAIGuideControls();
  switchActiveView('ai-guide');

  if (siteSlug && getDestination(siteSlug)) {
    aiGuideState.siteSlug = siteSlug;
    aiGuideState.monumentSlug = monumentSlug && getMonument(siteSlug, monumentSlug) ? monumentSlug : null;
  } else if (siteSlug === null && monumentSlug === null) {
    if (!aiGuideState.siteSlug) aiGuideState.siteSlug = 'all';
  }

  updateAIGuideContextUI();
  renderAIGuideThread();
}

function showAIGuideError(message) {
  const errEl = document.getElementById('ai-guide-error');
  if (!errEl) return;
  errEl.textContent = message;
  errEl.classList.remove('hidden');
}

function hideAIGuideError() {
  const errEl = document.getElementById('ai-guide-error');
  if (!errEl) return;
  errEl.textContent = '';
  errEl.classList.add('hidden');
}

function setAIGuideLoading(loading) {
  aiGuideState.isLoading = loading;
  const submitBtn = document.getElementById('ai-guide-submit-btn');
  const input = document.getElementById('ai-guide-input');
  if (submitBtn) submitBtn.disabled = loading;
  if (input) input.disabled = loading;
}

function renderAIGuideThread() {
  const thread = document.getElementById('ai-guide-thread');
  if (!thread) return;

  if (aiGuideState.messages.length === 0 && !aiGuideState.isLoading) {
    const prompts = getStarterPrompts();
    const dest = aiGuideState.siteSlug !== 'all' ? getDestination(aiGuideState.siteSlug) : null;
    const monument = dest && aiGuideState.monumentSlug ? getMonument(dest.slug, aiGuideState.monumentSlug) : null;
    const heading = monument
      ? `Ask about ${monument.name}`
      : dest
        ? `Ask about ${dest.name}`
        : 'Ask anything about Karnataka';

    thread.innerHTML = `
      <div class="ai-chat-empty">
        <h2 class="ai-chat-empty-title">${escapeHtml(heading)}</h2>
        <p class="ai-chat-empty-sub">Ask anything — heritage, dynasties, architecture, travel tips, food, or open chat.</p>
        <div class="ai-chat-starters">
          ${prompts.map((p) => `
            <button type="button" class="ai-chat-starter-btn" data-prompt="${escapeHtml(p)}">${escapeHtml(p)}</button>
          `).join('')}
        </div>
      </div>
    `;

    thread.querySelectorAll('.ai-chat-starter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prompt = btn.getAttribute('data-prompt');
        if (prompt && !aiGuideState.isLoading) {
          submitAIGuideQuestion(prompt);
        }
      });
    });
    return;
  }

  const messagesHtml = aiGuideState.messages.map((msg) => {
    if (msg.role === 'user') {
      return `
        <div class="ai-chat-row ai-chat-row-user">
          <div class="ai-chat-user-bubble">${escapeHtml(msg.text)}</div>
        </div>
      `;
    }

    const sources = Array.isArray(msg.sources) ? msg.sources : [];
    const sourcesHtml = sources.length > 0
      ? `
        <details class="ai-chat-sources">
          <summary>${sources.length} source${sources.length === 1 ? '' : 's'}</summary>
          <div class="ai-chat-sources-list">
            ${sources.map((src, i) => `
              <div class="ai-chat-source-item">
                <span class="ai-chat-source-ref">${escapeHtml(src.refId || `S${i + 1}`)}</span>
                <div class="ai-chat-source-body">
                  <strong>${escapeHtml(src.title)}</strong>
                  <span>${escapeHtml(src.siteName)} · ${escapeHtml(src.period || src.dynasty || '')}</span>
                </div>
                ${src.relatedRoute ? `<a href="${escapeHtml(src.relatedRoute)}" class="ai-chat-source-link">Open &rarr;</a>` : ''}
              </div>
            `).join('')}
          </div>
        </details>
      `
      : '';

    const followUpsHtml = Array.isArray(msg.suggestedFollowUps) && msg.suggestedFollowUps.length > 0
      ? `
        <div class="ai-chat-followups">
          ${msg.suggestedFollowUps.map((q) => `
            <button type="button" class="ai-chat-followup-btn" data-prompt="${escapeHtml(q)}">${escapeHtml(q)}</button>
          `).join('')}
        </div>
      `
      : '';

    return `
      <div class="ai-chat-row ai-chat-row-guide">
        <div class="ai-chat-guide-body">
          ${formatSafeAnswerWithCitations(msg.text)}
          <div class="ai-chat-guide-tools">
            <button type="button" class="ai-listen-btn" data-listen-idx="${aiGuideState.messages.indexOf(msg)}" aria-pressed="false">Listen</button>
          </div>
          ${sourcesHtml}
          ${followUpsHtml}
        </div>
      </div>
    `;
  }).join('');

  const loadingHtml = aiGuideState.isLoading
    ? `
      <div class="ai-chat-row ai-chat-row-guide">
        <div class="ai-chat-typing" aria-label="Thinking">
          <span></span><span></span><span></span>
        </div>
      </div>
    `
    : '';

  thread.innerHTML = `<div class="ai-chat-column">${messagesHtml}${loadingHtml}</div>`;

  thread.querySelectorAll('.ai-listen-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-listen-idx'));
      const msg = aiGuideState.messages[idx];
      if (!msg?.text) return;
      const cleanText = String(msg.text).replace(/\[S\d+\]/g, '').trim();
      toggleReadAloud(cleanText, btn);
    });
  });

  thread.querySelectorAll('.ai-chat-followup-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prompt = btn.getAttribute('data-prompt');
      if (prompt && !aiGuideState.isLoading) {
        submitAIGuideQuestion(prompt);
      }
    });
  });

  thread.scrollTop = thread.scrollHeight;
}

async function submitAIGuideQuestion(questionText) {
  hideAIGuideError();

  const input = document.getElementById('ai-guide-input');
  if (input) {
    input.value = '';
    input.style.height = 'auto';
  }

  const historySnapshot = aiGuideState.messages.slice(-8).map((m) => ({
    role: m.role,
    text: m.text
  }));

  aiGuideState.messages.push({ role: 'user', text: questionText });
  setAIGuideLoading(true);
  renderAIGuideThread();

  const dest = aiGuideState.siteSlug !== 'all' ? getDestination(aiGuideState.siteSlug) : null;
  const monument = dest && aiGuideState.monumentSlug ? getMonument(dest.slug, aiGuideState.monumentSlug) : null;

  try {
    const data = await fetchJsonWithTimeout('/api/heritage-guide/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: questionText,
        siteSlug: dest ? dest.slug : null,
        siteLabel: dest ? dest.name : 'All Karnataka',
        monumentSlug: monument ? monument.slug : null,
        monumentLabel: monument ? monument.name : null,
        mode: aiGuideState.mode || 'balanced',
        history: historySnapshot
      })
    });

    const sources = Array.isArray(data.sources) ? data.sources : [];
    aiGuideState.activeSources = sources;
    aiGuideState.messages.push({
      role: 'guide',
      text: data.answer || '',
      mode: data.mode || 'balanced',
      sources,
      suggestedFollowUps: Array.isArray(data.suggestedFollowUps) ? data.suggestedFollowUps : []
    });
  } catch (err) {
    console.error('AI Heritage Guide request failed:', err);
    showAIGuideError(err.message || 'Unable to reach the AI Heritage Guide right now.');
  } finally {
    setAIGuideLoading(false);
    renderAIGuideThread();
    document.getElementById('ai-guide-input')?.focus();
  }
}

// ============================================================================
// 11. EXPOSE GLOBALS FOR AUTOMATED CDP TESTING & VERIFICATION
// ============================================================================
window.DESTINATIONS = DESTINATIONS;
window.KARNATAKA_DISTRICTS = KARNATAKA_DISTRICTS;
window.MONUMENTS = MONUMENTS;
window.getActiveLoadedPath = () => activeLoadedPath;
window.getCurrentModel = () => currentModel;
window.navigateBack = navigateBack;
