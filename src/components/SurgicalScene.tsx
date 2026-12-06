import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import gsap from 'gsap';
import { CameraPreset, ComponentId, HologramLayers, ViewMode } from '../types';
import { buildProceduralSurgicalSuite, RobotAssemblies } from '../utils/proceduralRobot';
import { ParsedNiftiVolume } from '../utils/niftiParser';
import { reconstructTumorFromSegmentation, DynamicHologramMeshResult } from '../utils/hologramVoxelReconstruction';
import { Play, RotateCcw, Sliders } from 'lucide-react';

interface SurgicalSceneProps {
  viewMode: ViewMode;
  cameraPreset: CameraPreset;
  onCameraPresetChange: (preset: CameraPreset) => void;
  autoRotate: boolean;
  hologramActive: boolean;
  activeProjection: 'original' | 'mri';
  onMonitorMountReady?: (el: HTMLElement | null) => void;
  hologramLayers: HologramLayers;
  selectedComponentId: ComponentId | null;
  onSelectComponent: (id: ComponentId | null) => void;
  onGltfLoadStatus: (loaded: boolean, message: string) => void;
  customModelFile: File | null;
  isScanningMri?: boolean;
  mriScanProgress?: number;
  segmentedTumorVolume?: ParsedNiftiVolume | null;
  tumorCentroidCoords?: { xMm: number; yMm: number; zMm: number } | null;
}

interface AssemblyCallout {
  id: string;
  name: string;
  sub: string;
  group: THREE.Group;
  screenX: number;
  screenY: number;
  visible: boolean;
}

const CAMERA_POSITIONS: Record<CameraPreset, { pos: THREE.Vector3; target: THREE.Vector3 }> = {
  default: {
    pos: new THREE.Vector3(3.4, 2.65, 3.2),
    target: new THREE.Vector3(0.0, 2.05, -0.75),
  },
  front: {
    // Symmetrically frames both stations across 10.0m separation (MRI at -10.0m, Operating Table at 0.0m)
    pos: new THREE.Vector3(-5.0, 2.4, 11.2),
    target: new THREE.Vector3(-5.0, 1.4, -0.5),
  },
  side: {
    // Lateral side-angle elevation framing both stations with 10.0m separation depth and no occlusion
    pos: new THREE.Vector3(5.2, 3.8, 5.2),
    target: new THREE.Vector3(-5.0, 1.3, -0.5),
  },
  top: {
    // Overhead architectural plan view framing both stations, CAD dimension line, and floor markings
    pos: new THREE.Vector3(-5.0, 16.5, -0.49),
    target: new THREE.Vector3(-5.0, 0.0, -0.5),
  },
  console: {
    pos: new THREE.Vector3(5.15, 1.82, 4.42),
    target: new THREE.Vector3(4.0, 1.15, 3.0),
  },
  mri: {
    // Close framing of 3.0T MRI Scanner, AI edge unit, technologist workstation, and patient bed
    pos: new THREE.Vector3(-7.8, 2.3, 3.6),
    target: new THREE.Vector3(-10.0, 1.38, 0.0),
  },
};

export const SurgicalScene: React.FC<SurgicalSceneProps> = ({
  viewMode,
  cameraPreset,
  onCameraPresetChange,
  autoRotate,
  hologramActive,
  activeProjection,
  onMonitorMountReady,
  hologramLayers,
  selectedComponentId,
  onSelectComponent,
  onGltfLoadStatus,
  customModelFile,
  isScanningMri = false,
  mriScanProgress = 0,
  segmentedTumorVolume = null,
  tumorCentroidCoords = null,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const css3dRendererRef = useRef<CSS3DRenderer | null>(null);
  const css3dObjectRef = useRef<CSS3DObject | null>(null);
  const monitorHostElRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const assembliesRef = useRef<RobotAssemblies | null>(null);
  const gltfGroupRef = useRef<THREE.Group | null>(null);
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());

  // Camera lerp targets
  const targetCamPos = useRef(CAMERA_POSITIONS.default.pos.clone());
  const targetLookAt = useRef(CAMERA_POSITIONS.default.target.clone());
  const isTransitioningCam = useRef(false);

  // GSAP Exploded View Timeline & Dynamic Guide Lines
  const explosionTlRef = useRef<gsap.core.Timeline | null>(null);
  const guideLinesMeshRef = useRef<THREE.LineSegments | null>(null);
  const guideLinesMatRef = useRef<THREE.LineBasicMaterial | null>(null);
  const [explosionProgress, setExplosionProgress] = useState<number>(0);
  const [callouts, setCallouts] = useState<AssemblyCallout[]>([]);
  const isManuallyScrubbing = useRef(false);

  // Initialize scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);
    scene.fog = new THREE.FogExp2(0x020617, 0.018);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 90);
    camera.position.copy(CAMERA_POSITIONS.default.pos);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3b. CSS3D Renderer overlay for projecting live interactive MRI interface onto holoScreenMesh
    const css3dRenderer = new CSS3DRenderer();
    css3dRenderer.setSize(width, height);
    css3dRenderer.domElement.style.position = 'absolute';
    css3dRenderer.domElement.style.top = '0';
    css3dRenderer.domElement.style.left = '0';
    css3dRenderer.domElement.style.width = '100%';
    css3dRenderer.domElement.style.height = '100%';
    css3dRenderer.domElement.style.pointerEvents = 'none';
    css3dRenderer.domElement.style.zIndex = '5';
    container.appendChild(css3dRenderer.domElement);
    css3dRendererRef.current = css3dRenderer;

    // 4. Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 45;
    controls.minDistance = 1.0;
    controls.maxPolarAngle = Math.PI / 2 + 0.02; // prevent dipping under floor
    controls.target.copy(CAMERA_POSITIONS.default.target);
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.2;
    controlsRef.current = controls;

    // 5. Lighting Setup (Professional Medical Studio)
    const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.7);
    scene.add(ambientLight);

    // Key Light from upper front-right
    const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.8);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.bias = -0.0005;
    const d = 4.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    scene.add(keyLight);

    // Cool fill light from left
    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.7);
    fillLight.position.set(-5, 4, -2);
    scene.add(fillLight);

    // Sharp cyan rim light from behind for edge contrast
    const rimLight = new THREE.DirectionalLight(0x06b6d4, 1.0);
    rimLight.position.set(0, 5, -6);
    scene.add(rimLight);

    // Surgical focus spotlight over patient area
    const surgicalSpot = new THREE.SpotLight(0xffffff, 2.5, 8, Math.PI / 6, 0.4, 1.0);
    surgicalSpot.position.set(0, 4.2, 0);
    surgicalSpot.target.position.set(0, 1.3, 0);
    scene.add(surgicalSpot);
    scene.add(surgicalSpot.target);

    // Dedicated key & spot lighting for 3.0T MRI Scanner station at X = -10.0m
    const mriStationLight = new THREE.DirectionalLight(0xe0f2fe, 1.4);
    mriStationLight.position.set(-10, 6, 4);
    scene.add(mriStationLight);

    const mriStationSpot = new THREE.SpotLight(0x00e5ff, 2.0, 12, Math.PI / 4, 0.35);
    mriStationSpot.position.set(-10, 5.2, 0);
    mriStationSpot.target.position.set(-10, 1.38, 0);
    scene.add(mriStationSpot);
    scene.add(mriStationSpot.target);

    // 6. Build and add procedural engineering model
    const assemblies = buildProceduralSurgicalSuite();
    assembliesRef.current = assemblies;
    scene.add(assemblies.rootGroup);

    // 6b. Attach CSS3DObject host onto the existing holoScreenMesh (2.5m x 1.08m -> 1500x648 @ 1/600 scale)
    const monitorHostEl = document.createElement('div');
    monitorHostEl.style.width = '1500px';
    monitorHostEl.style.height = '648px';
    monitorHostEl.style.backgroundColor = '#020617';
    monitorHostEl.style.overflow = 'hidden';
    monitorHostEl.style.borderRadius = '4px';
    monitorHostEl.style.backfaceVisibility = 'hidden';
    monitorHostEl.style.pointerEvents = 'none';
    monitorHostElRef.current = monitorHostEl;

    const css3dObject = new CSS3DObject(monitorHostEl);
    css3dObject.position.set(0, 0, 0.004);
    css3dObject.scale.setScalar(1 / 600);
    css3dObject.visible = false;
    assemblies.holoScreenMesh.add(css3dObject);
    css3dObjectRef.current = css3dObject;
    onMonitorMountReady?.(monitorHostEl);

    // 7. Dynamic Exploded View Guide Lines Setup
    // Pairs of (home position, current position)
    const lineSegmentsCount = 12; // table, holo, console, ai, 4 arms, 4 instruments
    const linePositions = new Float32Array(lineSegmentsCount * 2 * 3);
    const lineGeom = new THREE.BufferGeometry();
    lineGeom.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));

    const lineMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const guideLinesMesh = new THREE.LineSegments(lineGeom, lineMat);
    assemblies.guideLinesGroup.add(guideLinesMesh);
    guideLinesMeshRef.current = guideLinesMesh;
    guideLinesMatRef.current = lineMat;

    // 8. Check and attempt to load GLB model if available
    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      'models/surgical_robot.glb',
      (gltf) => {
        assemblies.rootGroup.visible = false;
        const gltfScene = gltf.scene;
        gltfScene.name = 'LoadedGLB_SurgicalRobot';
        gltfScene.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            (child as THREE.Mesh).userData = {
              componentId: 'robotic-arm',
              componentName: 'GLB Robotic Assembly',
            };
            assemblies.clickableMeshes.push(child as THREE.Mesh);
          }
        });
        const box = new THREE.Box3().setFromObject(gltfScene);
        const size = box.getSize(new THREE.Vector3());
        const maxAxis = Math.max(size.x, size.y, size.z);
        if (maxAxis > 0) {
          const scale = 3.2 / maxAxis;
          gltfScene.scale.setScalar(scale);
        }
        gltfScene.position.set(0, 0, 0);
        scene.add(gltfScene);
        gltfGroupRef.current = gltfScene;
        onGltfLoadStatus(true, 'Loaded models/surgical_robot.glb');
      },
      undefined,
      () => {
        onGltfLoadStatus(false, 'Using Procedural CAED Engineering Model');
      }
    );

    // Resize Handler
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      css3dRenderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Controls update
      controls.update();

      // Camera lerp when preset changes
      if (isTransitioningCam.current && camera) {
        camera.position.lerp(targetCamPos.current, 0.08);
        controls.target.lerp(targetLookAt.current, 0.08);
        if (camera.position.distanceTo(targetCamPos.current) < 0.02) {
          isTransitioningCam.current = false;
        }
      }

      // Procedural animations
      if (assembliesRef.current) {
        const {
          patientTable,
          roboticArms,
          instruments,
          holographicDisplay,
          surgeonConsole,
          aiProcessingUnit,
          hologramScanPlane,
          hologramLayers: layers,
        } = assembliesRef.current;

        // 1. Update dynamic guide line vertices connecting exploded parts back to origins
        if (guideLinesMeshRef.current && guideLinesMatRef.current && guideLinesMatRef.current.opacity > 0.02) {
          const posAttr = guideLinesMeshRef.current.geometry.attributes.position;
          const array = posAttr.array as Float32Array;
          let idx = 0;

          const setPair = (home: THREE.Vector3, current: THREE.Vector3) => {
            array[idx++] = home.x;
            array[idx++] = home.y;
            array[idx++] = home.z;
            array[idx++] = current.x;
            array[idx++] = current.y;
            array[idx++] = current.z;
          };

          // Table
          setPair(new THREE.Vector3(0, 0, 0), patientTable.position);
          // Holographic display
          setPair(new THREE.Vector3(0, 0, 0), holographicDisplay.position);
          // Console
          setPair(new THREE.Vector3(4.0, 0, 3.0), surgeonConsole.position);
          // AI Unit
          setPair(new THREE.Vector3(-1.2, 0, 1.6), aiProcessingUnit.position);

          // Robotic Arms
          roboticArms.forEach((arm) => {
            setPair(new THREE.Vector3(0, 0, 0), arm.position);
          });

          // Instruments (relative to arms)
          instruments.forEach((inst) => {
            const worldHome = new THREE.Vector3();
            inst.parent?.getWorldPosition(worldHome);
            const worldCurrent = new THREE.Vector3();
            inst.getWorldPosition(worldCurrent);
            setPair(worldHome, worldCurrent);
          });

          posAttr.needsUpdate = true;
          assemblies.guideLinesGroup.visible = true;
        } else if (assemblies.guideLinesGroup) {
          assemblies.guideLinesGroup.visible = false;
        }

        // 2. Holographic Scanline oscillation
        if (hologramScanPlane) {
          hologramScanPlane.position.y = Math.sin(elapsedTime * 2.2) * 0.28;
        }

        // 3. Subtle pulsing of target lesion
        if (layers.targetRegion && layers.targetRegion.children[0]) {
          const s = 1.0 + Math.sin(elapsedTime * 3.5) * 0.08;
          layers.targetRegion.children[0].scale.set(s, s, s);
        }

        // 4. Subtle breath motion of patient table when not exploded
        if (viewMode !== 'exploded' && !explosionTlRef.current?.isActive()) {
          patientTable.position.y = Math.sin(elapsedTime * 1.2) * 0.003;
        }

        // 4b. Active robotic operation micro-manipulation by surgeon at console
        if (assembliesRef.current.surgeonDetails && viewMode !== 'exploded') {
          const { masterLeftGrip, masterRightGrip, surgeonLeftHand, surgeonRightHand } =
            assembliesRef.current.surgeonDetails;
          const leftJitter = Math.sin(elapsedTime * 2.2) * 0.0035;
          const rightJitter = Math.cos(elapsedTime * 2.6) * 0.0035;

          masterLeftGrip.position.y = 0.11 + leftJitter;
          masterLeftGrip.rotation.x = leftJitter * 1.5;
          surgeonLeftHand.position.y = 0.35 + leftJitter;

          masterRightGrip.position.y = 0.11 + rightJitter;
          masterRightGrip.rotation.x = rightJitter * 1.5;
          surgeonRightHand.position.y = 0.35 + rightJitter;
        }

        // 4c. Update MRI Scanner bore and optical data bus telemetry pulses
        assembliesRef.current.updateMriAnimation?.(elapsedTime, isScanningMri, mriScanProgress, camera);

        // 4d. Update Hologram Target Marker & Stereotactic Reticle
        assembliesRef.current.updateTargetMarker?.(
          elapsedTime,
          hologramActive && (hologramLayers.targetRegion ?? true)
        );

        // 5. 3D Screen Space Callouts Projection (when exploded)
        if (container && camera) {
          const w = container.clientWidth;
          const h = container.clientHeight;
          const tempVec = new THREE.Vector3();

          const trackedItems = [
            { id: 'table', name: 'OPERATING PLATFORM', sub: 'Hydraulic Pedestal Frame', group: patientTable },
            { id: 'arm1', name: 'ROBOTIC ARM 01', sub: 'EndoWrist Bipolar Forceps', group: roboticArms[0] },
            { id: 'arm2', name: 'ROBOTIC ARM 02', sub: '3D Optical Endoscope', group: roboticArms[1] },
            { id: 'arm3', name: 'ROBOTIC ARM 03', sub: 'Monopolar Curved Scissors', group: roboticArms[2] },
            { id: 'arm4', name: 'ROBOTIC ARM 04', sub: 'Tissue Retractor Assembly', group: roboticArms[3] },
            { id: 'holo', name: 'HOLOGRAPHIC DISPLAY', sub: 'Transparent HUD Waveguide', group: holographicDisplay },
            { id: 'console', name: 'SURGEON CONSOLE', sub: 'Master 3D HMI Station', group: surgeonConsole },
            { id: 'ai', name: 'AI INFERENCE TOWER', sub: 'Neural Motion Processor', group: aiProcessingUnit },
          ];

          const updatedCallouts: AssemblyCallout[] = trackedItems.map((item) => {
            item.group.getWorldPosition(tempVec);
            tempVec.y += 0.3; // slightly above center
            tempVec.project(camera);
            const isBehind = tempVec.z > 1.0;
            const screenX = (tempVec.x * 0.5 + 0.5) * w;
            const screenY = (-(tempVec.y * 0.5) + 0.5) * h;
            return {
              id: item.id,
              name: item.name,
              sub: item.sub,
              group: item.group,
              screenX,
              screenY,
              visible: !isBehind && screenX > 20 && screenX < w - 20 && screenY > 20 && screenY < h - 20,
            };
          });

          setCallouts(updatedCallouts);
        }
      }

      renderer.render(scene, camera);
      css3dRenderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      onMonitorMountReady?.(null);
      if (explosionTlRef.current) {
        explosionTlRef.current.kill();
      }
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      if (container.contains(css3dRenderer.domElement)) {
        container.removeChild(css3dRenderer.domElement);
      }
    };
  }, []);

  // GSAP Choreographed Exploded View Sequence
  useEffect(() => {
    if (!assembliesRef.current) return;
    const assemblies = assembliesRef.current;
    const {
      patientTable,
      roboticArms,
      instruments,
      holographicDisplay,
      surgeonConsole,
      aiProcessingUnit,
    } = assemblies;

    const lineMat = guideLinesMatRef.current;
    const isExploded = viewMode === 'exploded';

    // Kill any active running explosion timeline
    if (explosionTlRef.current) {
      explosionTlRef.current.kill();
    }

    const masterTl = gsap.timeline({
      onUpdate: () => {
        const p = masterTl.progress();
        setExplosionProgress(Math.round(p * 100));
      },
    });

    explosionTlRef.current = masterTl;

    if (isExploded) {
      // -------------------------------------------------------------
      // FORWARD EXPLOSION SEQUENCE (DISPERSAL)
      // Staggered, smooth multi-stage mechanical separation
      // -------------------------------------------------------------

      // 1. Instruments detach forward along cannula guide shafts
      instruments.forEach((inst, i) => {
        const offset = inst.userData.explodedOffset || new THREE.Vector3(0, -0.3, 0);
        masterTl.to(
          inst.position,
          {
            x: offset.x,
            y: offset.y,
            z: offset.z,
            duration: 1.0,
            ease: 'power3.out',
          },
          0.0 + i * 0.05
        );
      });

      // 2. Robotic Arms fan out radially and elevate
      roboticArms.forEach((arm, i) => {
        const offset = arm.userData.explodedOffset || new THREE.Vector3(-0.5, 0.5, 0);
        masterTl.to(
          arm.position,
          {
            x: offset.x,
            y: offset.y,
            z: offset.z,
            duration: 1.35,
            ease: 'power3.out',
          },
          0.12 + i * 0.08
        );
      });

      // 3. Overhead Holographic Display ascends smoothly
      const holoOffset = holographicDisplay.userData.explodedOffset || new THREE.Vector3(0, 1.2, 0);
      masterTl.to(
        holographicDisplay.position,
        {
          x: holoOffset.x,
          y: holoOffset.y,
          z: holoOffset.z,
          duration: 1.25,
          ease: 'power2.out',
        },
        0.2
      );

      // 4. Surgeon Console slides backward and to the right
      const conHome = surgeonConsole.userData.homePosition || new THREE.Vector3(4.0, 0, 3.0);
      const conOffset = surgeonConsole.userData.explodedOffset || new THREE.Vector3(1.1, 0, 0.8);
      masterTl.to(
        surgeonConsole.position,
        {
          x: conHome.x + conOffset.x,
          y: conHome.y + conOffset.y,
          z: conHome.z + conOffset.z,
          duration: 1.4,
          ease: 'power2.out',
        },
        0.22
      );

      // 5. AI Processing Tower glides laterally and back
      const aiHome = aiProcessingUnit.userData.homePosition || new THREE.Vector3(-1.2, 0, 1.6);
      const aiOffset = aiProcessingUnit.userData.explodedOffset || new THREE.Vector3(-0.9, 0, 0.8);
      masterTl.to(
        aiProcessingUnit.position,
        {
          x: aiHome.x + aiOffset.x,
          y: aiHome.y + aiOffset.y,
          z: aiHome.z + aiOffset.z,
          duration: 1.3,
          ease: 'power2.out',
        },
        0.25
      );

      // 6. Patient Operating Table lowers to reveal hydraulic core
      const tableOffset = patientTable.userData.explodedOffset || new THREE.Vector3(0, -0.6, 0);
      masterTl.to(
        patientTable.position,
        {
          x: tableOffset.x,
          y: tableOffset.y,
          z: tableOffset.z,
          duration: 1.15,
          ease: 'power2.out',
        },
        0.3
      );

      // 7. Dynamic Guide Lines fade in gracefully
      if (lineMat) {
        masterTl.to(
          lineMat,
          {
            opacity: 0.75,
            duration: 0.8,
            ease: 'power1.in',
          },
          0.35
        );
      }
    } else {
      // -------------------------------------------------------------
      // REVERSE ASSEMBLY SEQUENCE (RE-CONVERGENCE)
      // Parts return home in harmonized reverse sequence
      // -------------------------------------------------------------

      // 1. Dynamic Guide Lines fade out immediately
      if (lineMat) {
        masterTl.to(
          lineMat,
          {
            opacity: 0.0,
            duration: 0.35,
            ease: 'power1.out',
          },
          0.0
        );
      }

      // 2. Patient Table returns to normal operating level
      masterTl.to(
        patientTable.position,
        {
          x: 0,
          y: 0,
          z: 0,
          duration: 1.0,
          ease: 'power2.inOut',
        },
        0.05
      );

      // 3. AI Unit & Surgeon Console dock back to clinical stations
      const conHome = surgeonConsole.userData.homePosition || new THREE.Vector3(1.9, 0, 0.8);
      masterTl.to(
        surgeonConsole.position,
        {
          x: conHome.x,
          y: conHome.y,
          z: conHome.z,
          duration: 1.15,
          ease: 'power2.inOut',
        },
        0.1
      );

      const aiHome = aiProcessingUnit.userData.homePosition || new THREE.Vector3(-1.2, 0, 1.6);
      masterTl.to(
        aiProcessingUnit.position,
        {
          x: aiHome.x,
          y: aiHome.y,
          z: aiHome.z,
          duration: 1.15,
          ease: 'power2.inOut',
        },
        0.1
      );

      // 4. Overhead Holographic Display descends into field position
      masterTl.to(
        holographicDisplay.position,
        {
          x: 0,
          y: 0,
          z: 0,
          duration: 1.1,
          ease: 'power2.inOut',
        },
        0.12
      );

      // 5. Robotic Arms gather inward to patient docking coordinates
      roboticArms.forEach((arm, i) => {
        masterTl.to(
          arm.position,
          {
            x: 0,
            y: 0,
            z: 0,
            duration: 1.25,
            ease: 'power3.inOut',
          },
          0.15 + (3 - i) * 0.06
        );
      });

      // 6. Instruments re-seat firmly into trocar cannula collars
      instruments.forEach((inst, i) => {
        masterTl.to(
          inst.position,
          {
            x: 0,
            y: 0,
            z: 0,
            duration: 0.9,
            ease: 'power2.inOut',
          },
          0.3 + i * 0.04
        );
      });
    }
  }, [viewMode]);

  // Handle manual scrubbing slider (allows judges to scrub the explosion state)
  const handleScrubExplosion = (val: number) => {
    if (!explosionTlRef.current) return;
    isManuallyScrubbing.current = true;
    explosionTlRef.current.pause();
    explosionTlRef.current.progress(val / 100);
    setExplosionProgress(val);
  };

  const handleReplayExplosion = () => {
    if (!explosionTlRef.current) return;
    explosionTlRef.current.restart();
  };

  // Handle custom model file drop / upload
  useEffect(() => {
    if (!customModelFile || !sceneRef.current || !assembliesRef.current) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const buffer = e.target?.result as ArrayBuffer;
      if (!buffer) return;

      const gltfLoader = new GLTFLoader();
      gltfLoader.parse(
        buffer,
        '',
        (gltf) => {
          if (gltfGroupRef.current) {
            sceneRef.current?.remove(gltfGroupRef.current);
          }
          if (assembliesRef.current) {
            assembliesRef.current.rootGroup.visible = false;
          }

          const gltfScene = gltf.scene;
          gltfScene.name = 'Uploaded_SurgicalRobot';
          gltfScene.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
              (child as THREE.Mesh).userData = {
                componentId: 'robotic-arm',
                componentName: customModelFile.name,
              };
              assembliesRef.current?.clickableMeshes.push(child as THREE.Mesh);
            }
          });

          // Auto-scale
          const box = new THREE.Box3().setFromObject(gltfScene);
          const size = box.getSize(new THREE.Vector3());
          const maxAxis = Math.max(size.x, size.y, size.z);
          if (maxAxis > 0) {
            const scale = 3.2 / maxAxis;
            gltfScene.scale.setScalar(scale);
          }
          gltfScene.position.set(0, 0, 0);

          sceneRef.current?.add(gltfScene);
          gltfGroupRef.current = gltfScene;
          onGltfLoadStatus(true, `Loaded ${customModelFile.name}`);
        },
        (err) => {
          console.error('Error parsing GLB:', err);
          onGltfLoadStatus(false, 'Failed to parse custom GLB file.');
        }
      );
    };
    reader.readAsArrayBuffer(customModelFile);
  }, [customModelFile, onGltfLoadStatus]);

  // Handle auto-rotate toggle
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Handle camera preset changes
  useEffect(() => {
    const config = CAMERA_POSITIONS[cameraPreset];
    if (config) {
      targetCamPos.current.copy(config.pos);
      targetLookAt.current.copy(config.target);
      isTransitioningCam.current = true;
    }
  }, [cameraPreset]);

  // Handle Hologram power (ON/OFF), active projection (original vs MRI), and layer visibility
  useEffect(() => {
    if (!assembliesRef.current) return;
    const {
      holographicGuidanceGroup,
      hologramLayers: layers,
      projectedPointLight,
      projectedSpotLight,
      holoScreenMesh,
      holoEdgeMesh,
      holoOriginalTexture,
    } = assembliesRef.current;

    holographicGuidanceGroup.visible = hologramActive;
    if (projectedPointLight) projectedPointLight.visible = hologramActive;
    if (projectedSpotLight) projectedSpotLight.visible = hologramActive;

    const showOriginal = hologramActive && activeProjection === 'original';
    const showMri = hologramActive && activeProjection === 'mri';

    if (holoEdgeMesh) {
      holoEdgeMesh.visible = hologramActive;
    }

    if (holoScreenMesh) {
      const mat = holoScreenMesh.material as THREE.MeshBasicMaterial;
      if (mat.map !== holoOriginalTexture) {
        mat.map = holoOriginalTexture;
        mat.needsUpdate = true;
      }

      if (!hologramActive) {
        // Entire holographic monitor turns off with no screen content visible
        holoScreenMesh.visible = false;
        mat.opacity = 0;
      } else if (showOriginal) {
        // Original engineering interface restored & illuminated
        holoScreenMesh.visible = true;
        mat.opacity = 0.98;
      } else {
        // MRI projection active on monitor surface; keep original texture preserved underneath
        holoScreenMesh.visible = true;
        mat.opacity = 0;
      }
    }

    if (css3dObjectRef.current) {
      css3dObjectRef.current.visible = showMri;
    }
    if (monitorHostElRef.current) {
      monitorHostElRef.current.style.pointerEvents = showMri ? 'auto' : 'none';
    }

    if (hologramActive) {
      layers.anatomy.visible = hologramLayers.anatomy;
      layers.targetRegion.visible = hologramLayers.targetRegion;
      layers.criticalStructures.visible = hologramLayers.criticalStructures;
      layers.riskZone.visible = hologramLayers.riskZone;
      layers.suggestedPathway.visible = hologramLayers.suggestedPathway;
      if (layers.targetMarker) {
        layers.targetMarker.visible = (hologramLayers.targetMarker ?? true) && (hologramLayers.targetRegion ?? true);
      }
      if (layers.referenceLines) {
        layers.referenceLines.visible = (hologramLayers.referenceLines ?? true);
      }
    }
  }, [hologramActive, activeProjection, hologramLayers]);

  // Reconstruct real 3D tumor geometry in hologram if real segmentation volume is loaded
  const dynamicTumorMeshRef = useRef<DynamicHologramMeshResult | null>(null);

  useEffect(() => {
    if (!assembliesRef.current) return;
    const { hologramLayers: layers } = assembliesRef.current;

    // Remove any previously injected real segmented mesh
    if (dynamicTumorMeshRef.current) {
      layers.targetRegion.remove(dynamicTumorMeshRef.current.tumorGroup);
      layers.targetRegion.remove(dynamicTumorMeshRef.current.centroidMesh);
      layers.targetRegion.remove(dynamicTumorMeshRef.current.boundingBoxHelper);
      layers.riskZone.remove(dynamicTumorMeshRef.current.edemaGroup);
      dynamicTumorMeshRef.current = null;
    }

    if (segmentedTumorVolume && segmentedTumorVolume.isSegmentation) {
      const realMesh = reconstructTumorFromSegmentation(segmentedTumorVolume);
      if (realMesh) {
        // Hide standard procedural core so real data takes over
        layers.targetRegion.children.forEach((c) => (c.visible = false));
        layers.riskZone.children.forEach((c) => (c.visible = false));

        layers.targetRegion.add(realMesh.tumorGroup);
        layers.targetRegion.add(realMesh.centroidMesh);
        layers.targetRegion.add(realMesh.boundingBoxHelper);
        layers.riskZone.add(realMesh.edemaGroup);
        dynamicTumorMeshRef.current = realMesh;
      }
    } else {
      // Restore standard procedural meshes
      layers.targetRegion.children.forEach((c) => (c.visible = true));
      layers.riskZone.children.forEach((c) => (c.visible = true));
    }
  }, [segmentedTumorVolume]);

  // Handle Engineering / CAED View Mode
  useEffect(() => {
    if (!assembliesRef.current) return;
    const { caedAxesGroup } = assembliesRef.current;
    caedAxesGroup.visible = viewMode === 'engineering';
  }, [viewMode]);

  // Handle Highlight on Selection
  useEffect(() => {
    if (!assembliesRef.current) return;
    const { clickableMeshes } = assembliesRef.current;

    clickableMeshes.forEach((mesh) => {
      const isSelected = mesh.userData.componentId === selectedComponentId;
      if (mesh.material && !Array.isArray(mesh.material)) {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat.emissive) {
          if (isSelected) {
            mat.emissive.setHex(0x0284c7);
            mat.emissiveIntensity = 0.8;
          } else {
            // Restore default
            if (mat.color.getHex() === 0x0284c7) {
              mat.emissive.setHex(0x0ea5e9);
              mat.emissiveIntensity = 0.5;
            } else {
              mat.emissive.setHex(0x000000);
              mat.emissiveIntensity = 0.0;
            }
          }
        }
      }
    });
  }, [selectedComponentId]);

  // Mouse interaction for selection and hover
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!containerRef.current || !cameraRef.current || !assembliesRef.current) return;
      if (e.target !== rendererRef.current?.domElement) return;
      if (e.button !== 0) return;

      const rect = containerRef.current.getBoundingClientRect();
      mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
      const intersects = raycasterRef.current.intersectObjects(
        assembliesRef.current.clickableMeshes,
        true
      );

      if (intersects.length > 0) {
        const hit = intersects[0].object as THREE.Mesh;
        if (hit.userData && hit.userData.componentId) {
          onSelectComponent(hit.userData.componentId as ComponentId);
        }
      }
    },
    [onSelectComponent]
  );

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current || !cameraRef.current || !assembliesRef.current) return;
    if (e.target !== rendererRef.current?.domElement) {
      containerRef.current.style.cursor = 'default';
      return;
    }
    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouseRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
    const intersects = raycasterRef.current.intersectObjects(
      assembliesRef.current.clickableMeshes,
      true
    );

    if (intersects.length > 0) {
      containerRef.current.style.cursor = 'pointer';
    } else {
      containerRef.current.style.cursor = 'grab';
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full cursor-grab active:cursor-grabbing select-none overflow-hidden"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
    >
      {/* Viewport orientation HUD */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none flex flex-col gap-1 text-[11px] font-mono text-slate-400 bg-slate-900/60 backdrop-blur-md p-2.5 rounded-lg border border-slate-800/80">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
          <span className="text-slate-200 font-semibold tracking-wider">CAED 3D VIEWPORT</span>
        </div>
        <div>PRESET: <span className="text-cyan-400 uppercase">{cameraPreset}</span></div>
        <div>MODE: <span className="text-cyan-400 uppercase">{viewMode}</span></div>
        <div>HOLOGRAM: <span className={hologramActive ? "text-emerald-400 font-semibold" : "text-slate-500"}>{hologramActive ? 'ACTIVE (IN-SITU)' : 'OFF'}</span></div>
        <div>MONITOR: <span className={hologramActive ? "text-cyan-300 font-semibold" : "text-slate-500"}>{!hologramActive ? 'OFF' : activeProjection === 'mri' ? 'MRI PROJECTION' : 'ORIGINAL HUD'}</span></div>
        {viewMode === 'exploded' && (
          <div className="text-cyan-300 font-semibold pt-1 border-t border-slate-800">
            DISPERSAL: {explosionProgress}% · GSAP CHOREOGRAPHED
          </div>
        )}
      </div>

      {/* Exploded View Fine Scrubbing Controller (appears when Exploded View is active) */}
      {viewMode === 'exploded' && (
        <div className="absolute bottom-4 left-4 z-20 pointer-events-auto bg-slate-950/85 backdrop-blur-md border border-cyan-800/60 p-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs font-mono">
          <div className="flex items-center gap-2 text-cyan-400 font-bold">
            <Sliders className="w-4 h-4" />
            <span>DISPERSAL</span>
          </div>

          <input
            type="range"
            min="0"
            max="100"
            value={explosionProgress}
            onChange={(e) => handleScrubExplosion(Number(e.target.value))}
            className="w-32 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />

          <span className="w-10 text-slate-200 font-bold tabular-nums">
            {explosionProgress}%
          </span>

          <button
            onClick={handleReplayExplosion}
            className="flex items-center gap-1 px-2.5 py-1 bg-cyan-950 hover:bg-cyan-900 border border-cyan-700/60 text-cyan-300 rounded text-[11px] transition-colors"
            title="Replay smooth GSAP sequence"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Replay</span>
          </button>
        </div>
      )}

      {/* 3D Floating Screen-Space Callouts (visible during Exploded View dispersal) */}
      {viewMode === 'exploded' && explosionProgress > 15 && (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
          {callouts.map((callout) => {
            if (!callout.visible) return null;
            return (
              <div
                key={callout.id}
                className="absolute flex items-center gap-1.5 transition-opacity duration-300 transform -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${callout.screenX}px`,
                  top: `${callout.screenY}px`,
                  opacity: Math.min((explosionProgress - 15) / 40, 1),
                }}
              >
                <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#38bdf8] shrink-0" />
                <div className="bg-slate-950/80 backdrop-blur-md border border-cyan-700/60 px-2 py-1 rounded text-[10px] shadow-lg pointer-events-auto cursor-pointer hover:border-cyan-400 transition-colors">
                  <div className="font-mono font-bold text-white tracking-wider whitespace-nowrap">
                    {callout.name}
                  </div>
                  <div className="text-[9px] text-cyan-300/80 font-mono whitespace-nowrap">
                    {callout.sub}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
