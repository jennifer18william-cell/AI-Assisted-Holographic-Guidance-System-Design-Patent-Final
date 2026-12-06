import * as THREE from 'three';
import { ComponentId } from '../types';
import { createBrainTumorMonitorTexture } from './hologramTexture';

export interface SurgeonConsoleComponents {
  consoleGroup: THREE.Group;
  surgeonGroup: THREE.Group;
  chairGroup: THREE.Group;
  masterLeftGrip: THREE.Group;
  masterRightGrip: THREE.Group;
  surgeonLeftHand: THREE.Group;
  surgeonRightHand: THREE.Group;
  endoscopeMonitor: THREE.Mesh;
}

/**
 * Builds the complete remote Master Surgeon Console and Realistic Seated Surgeon.
 * Modeled with high precision after state-of-the-art robotic surgery master consoles
 * (matching the provided reference console with ergonomic chair, orange contour accents,
 * dual master tool manipulators with finger interfaces, foot pedals, stereoscopic 3D viewer,
 * and high-resolution laparoscopic surgical monitor).
 */
export function buildSurgeonConsoleWithSurgeon(
  tagClickable: (mesh: THREE.Mesh, id: ComponentId, name: string) => void
): SurgeonConsoleComponents {
  const consoleGroup = new THREE.Group();
  consoleGroup.name = 'SurgeonConsoleAssembly';

  // Console is positioned at X=4.0m, Z=3.0m from origin (patient table center)
  // giving exactly sqrt(4^2 + 3^2) = 5.0 meters distance across the operating room.
  consoleGroup.position.set(4.0, 0, 3.0);
  consoleGroup.rotation.y = -Math.PI * 0.7;
  consoleGroup.userData = {
    componentId: 'surgeon-console' as ComponentId,
    componentName: 'Ergonomic Master Surgeon Console & Teleoperation Station',
    homePosition: new THREE.Vector3(4.0, 0, 3.0),
    explodedOffset: new THREE.Vector3(1.1, 0, 0.8),
  };

  // =========================================================================
  // MATERIALS SPECIFICATION
  // =========================================================================
  const matClinicWhite = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.2,
    metalness: 0.08,
  });

  const matDarkGraphite = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.32,
    metalness: 0.55,
  });

  const matChassisGrey = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.4,
    metalness: 0.3,
  });

  const matBrushedAluminum = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.2,
    metalness: 0.85,
  });

  const matPolishedChrome = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.08,
    metalness: 0.95,
  });

  // Signature ergonomic chair orange/amber contour accent from reference image
  const matChairOrangeAccent = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.15,
    roughness: 0.35,
    metalness: 0.05,
  });

  const matChairCushion = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.7,
    metalness: 0.05,
  });

  const matArmrestPad = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.85,
    metalness: 0.05,
  });

  // Clinical Attire Materials: Royal Blue / Medical Indigo Scrubs
  const matScrubBlue = new THREE.MeshStandardMaterial({
    color: 0x224a96,
    roughness: 0.82,
    metalness: 0.02,
  });

  const matScrubCollar = new THREE.MeshStandardMaterial({
    color: 0x1a3875,
    roughness: 0.85,
    metalness: 0.02,
  });

  const matSurgicalCap = new THREE.MeshStandardMaterial({
    color: 0x224a96,
    roughness: 0.8,
    metalness: 0.02,
  });

  const matSkin = new THREE.MeshStandardMaterial({
    color: 0xdeb896,
    roughness: 0.62,
    metalness: 0.0,
  });

  const matSurgicalMask = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.75,
    metalness: 0.02,
  });

  const matSurgicalClogs = new THREE.MeshStandardMaterial({
    color: 0x1e2433,
    roughness: 0.45,
    metalness: 0.1,
  });

  // Medical display oculars & LED accents
  const matCyanAccent = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.8,
    roughness: 0.2,
  });

  const matGreenLed = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x059669,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });

  const matPedalBlue = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.4,
    metalness: 0.1,
  });

  const matPedalYellow = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.4,
    metalness: 0.1,
  });

  // =========================================================================
  // 1. CONSOLE BASE PLATFORM & ENCLOSURE
  // =========================================================================
  const platformGroup = new THREE.Group();
  platformGroup.name = 'ConsoleBasePlatform';

  // Heavy stable low-profile base floor plate
  const basePlateGeom = new THREE.BoxGeometry(1.2, 0.08, 1.9);
  const basePlate = new THREE.Mesh(basePlateGeom, matClinicWhite);
  basePlate.position.set(0, 0.04, 0.45);
  tagClickable(basePlate, 'surgeon-console', 'Master Console Base Platform');
  platformGroup.add(basePlate);

  // Central anti-fatigue runner mat with ergonomic texture
  const runnerMatGeom = new THREE.BoxGeometry(0.85, 0.02, 1.7);
  const runnerMat = new THREE.Mesh(runnerMatGeom, matDarkGraphite);
  runnerMat.position.set(0, 0.081, 0.45);
  platformGroup.add(runnerMat);

  // Perimeter bevel chamfers
  const rimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 1.9), matDarkGraphite);
  rimLeft.position.set(-0.6, 0.045, 0.45);
  const rimRight = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 1.9), matDarkGraphite);
  rimRight.position.set(0.6, 0.045, 0.45);
  platformGroup.add(rimLeft, rimRight);

  // Front Tower Core housing electronics & optical linkage
  const towerGeom = new THREE.BoxGeometry(1.08, 1.15, 0.55);
  const towerMesh = new THREE.Mesh(towerGeom, matClinicWhite);
  towerMesh.position.set(0, 0.65, -0.22);
  tagClickable(towerMesh, 'surgeon-console', 'Console Main Structural Chassis');
  platformGroup.add(towerMesh);

  // Sleek side styling fairings
  const fairingL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 0.7), matDarkGraphite);
  fairingL.position.set(-0.55, 0.6, -0.15);
  const fairingR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 0.7), matDarkGraphite);
  fairingR.position.set(0.55, 0.6, -0.15);
  platformGroup.add(fairingL, fairingR);

  // Optical data umbilical conduit connecting remote console (5m) to patient operating suite
  const matCable = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7, metalness: 0.3 });
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.06, -0.45),
    new THREE.Vector3(-0.12, 0.025, -1.1),
    new THREE.Vector3(-0.22, 0.02, -2.0),
  ]);
  const cableTube = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 20, 0.025, 10, false), matCable);
  platformGroup.add(cableTube);

  consoleGroup.add(platformGroup);

  // =========================================================================
  // 2. ERGONOMIC FOOT PEDAL ARRAY (5-SWITCH MEDICAL TRAY)
  // =========================================================================
  const pedalGroup = new THREE.Group();
  pedalGroup.name = 'FootPedalTray';
  pedalGroup.position.set(0, 0.09, 0.32);

  // Angled pedal base tray
  const pedalBaseGeom = new THREE.BoxGeometry(0.72, 0.04, 0.34);
  const pedalBase = new THREE.Mesh(pedalBaseGeom, matDarkGraphite);
  pedalBase.rotation.x = -Math.PI / 16;
  tagClickable(pedalBase, 'surgeon-console', 'Multi-Function Surgical Foot Switch Array');
  pedalGroup.add(pedalBase);

  // Individual Foot Switches:
  // 1. Cut Pedal (Yellow - Monopolar Cutting)
  const pedalCut = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.035, 0.16), matPedalYellow);
  pedalCut.position.set(-0.24, 0.03, 0);
  pedalCut.rotation.x = -Math.PI / 14;
  tagClickable(pedalCut, 'surgeon-console', 'Foot Pedal 1: Yellow Monopolar Cut');
  pedalGroup.add(pedalCut);

  // 2. Coagulation / Energy Pedal (Blue - Bipolar Sealing)
  const pedalCoag = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.035, 0.16), matPedalBlue);
  pedalCoag.position.set(-0.12, 0.03, 0);
  pedalCoag.rotation.x = -Math.PI / 14;
  tagClickable(pedalCoag, 'surgeon-console', 'Foot Pedal 2: Blue Bipolar Coagulation');
  pedalGroup.add(pedalCoag);

  // 3. Master Clutch Pedal (Center - Decouples Master Arms)
  const pedalClutch = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.18), matBrushedAluminum);
  pedalClutch.position.set(0, 0.035, 0);
  pedalClutch.rotation.x = -Math.PI / 14;
  tagClickable(pedalClutch, 'surgeon-console', 'Foot Pedal 3: Center Master Motion Clutch');
  pedalGroup.add(pedalClutch);

  // 4. Camera Navigation Pedal (Teal/Cyan - Endoscope Control)
  const pedalCam = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.035, 0.16), matCyanAccent);
  pedalCam.position.set(0.12, 0.03, 0);
  pedalCam.rotation.x = -Math.PI / 14;
  tagClickable(pedalCam, 'surgeon-console', 'Foot Pedal 4: Endoscopic Camera Navigation');
  pedalGroup.add(pedalCam);

  // 5. Arm Swap Pedal (Auxiliary Tool Switch)
  const pedalSwap = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.035, 0.16), matChassisGrey);
  pedalSwap.position.set(0.24, 0.03, 0);
  pedalSwap.rotation.x = -Math.PI / 14;
  tagClickable(pedalSwap, 'surgeon-console', 'Foot Pedal 5: Auxiliary Tool Arm Swap');
  pedalGroup.add(pedalSwap);

  consoleGroup.add(pedalGroup);

  // =========================================================================
  // 3. ERGONOMIC FOREARM REST SHELF & HAND CONTROLLERS (MTM)
  // =========================================================================
  const deskGroup = new THREE.Group();
  deskGroup.name = 'ForearmRestAndControllers';
  deskGroup.position.set(0, 0.92, 0.26);

  // Broad curved forearm rest plate
  const shelfGeom = new THREE.BoxGeometry(0.86, 0.04, 0.32);
  const shelf = new THREE.Mesh(shelfGeom, matClinicWhite);
  tagClickable(shelf, 'surgeon-console', 'Ergonomic Forearm Rest Structure');
  deskGroup.add(shelf);

  // Charcoal high-density memory-foam pads for surgeon's left & right forearms
  const padL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.26), matArmrestPad);
  padL.position.set(-0.25, 0.026, 0.01);
  const padR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.26), matArmrestPad);
  padR.position.set(0.25, 0.026, 0.01);
  tagClickable(padL, 'surgeon-console', 'Padded Forearm Rest (Left)');
  tagClickable(padR, 'surgeon-console', 'Padded Forearm Rest (Right)');
  deskGroup.add(padL, padR);

  // Center master manipulator linkage tunnel
  const centerTunnel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.26), matDarkGraphite);
  centerTunnel.position.set(0, 0.02, 0.01);
  deskGroup.add(centerTunnel);

  // Dual Master Tool Manipulators (MTM - 7-DOF kinematic linkages)
  const masterLeftGrip = new THREE.Group();
  masterLeftGrip.name = 'MasterControllerLeft';
  masterLeftGrip.position.set(-0.18, 0.11, -0.06);

  const masterRightGrip = new THREE.Group();
  masterRightGrip.name = 'MasterControllerRight';
  masterRightGrip.position.set(0.18, 0.11, -0.06);

  // Helper to build articulated master controller with finger-control interface rings
  const buildMasterController = (side: 'left' | 'right') => {
    const group = new THREE.Group();

    // Multi-axis counterbalanced gimbal arm from console well
    const linkBase = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 16), matPolishedChrome);
    linkBase.rotation.x = Math.PI / 4;
    group.add(linkBase);

    // Gimbal sphere joint
    const gimbalSphere = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 16), matDarkGraphite);
    gimbalSphere.position.set(0, 0.04, 0.03);
    group.add(gimbalSphere);

    // Main ergonomic hand grip body
    const gripBody = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.09, 16), matBrushedAluminum);
    gripBody.position.set(0, 0.08, 0.05);
    gripBody.rotation.x = -Math.PI / 6;
    tagClickable(gripBody, 'surgeon-console', `Master Hand Controller (${side === 'left' ? 'Left' : 'Right'})`);
    group.add(gripBody);

    // Dual finger-control interface rings (thumb and index finger clutch rings)
    const ringGeom = new THREE.TorusGeometry(0.016, 0.004, 8, 20);
    // Thumb ring
    const ringThumb = new THREE.Mesh(ringGeom, matCyanAccent);
    ringThumb.position.set(side === 'left' ? 0.018 : -0.018, 0.09, 0.06);
    ringThumb.rotation.y = side === 'left' ? Math.PI / 4 : -Math.PI / 4;
    group.add(ringThumb);

    // Index finger pinch ring
    const ringIndex = new THREE.Mesh(ringGeom, matCyanAccent);
    ringIndex.position.set(side === 'left' ? -0.016 : 0.016, 0.11, 0.05);
    ringIndex.rotation.y = side === 'left' ? -Math.PI / 6 : Math.PI / 6;
    group.add(ringIndex);

    return group;
  };

  masterLeftGrip.add(buildMasterController('left'));
  masterRightGrip.add(buildMasterController('right'));
  deskGroup.add(masterLeftGrip, masterRightGrip);

  // Twin angled auxiliary medical touchscreens on console wings
  const touchPanelL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.02), matDarkGraphite);
  touchPanelL.position.set(-0.46, 0.18, -0.12);
  touchPanelL.rotation.set(-Math.PI / 8, Math.PI / 5, 0);
  tagClickable(touchPanelL, 'surgeon-console', 'Touchscreen 1: Motion Scaling & Arm Status');
  deskGroup.add(touchPanelL);

  const touchGlassL = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.16), matCyanAccent);
  touchGlassL.position.set(-0.455, 0.182, -0.108);
  touchGlassL.rotation.set(-Math.PI / 8, Math.PI / 5, 0);
  deskGroup.add(touchGlassL);

  const touchPanelR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.02), matDarkGraphite);
  touchPanelR.position.set(0.46, 0.18, -0.12);
  touchPanelR.rotation.set(-Math.PI / 8, -Math.PI / 5, 0);
  tagClickable(touchPanelR, 'surgeon-console', 'Touchscreen 2: AI Holographic Pathway Control');
  deskGroup.add(touchPanelR);

  const touchGlassR = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.16), matCyanAccent);
  touchGlassR.position.set(0.455, 0.182, -0.108);
  touchGlassR.rotation.set(-Math.PI / 8, -Math.PI / 5, 0);
  deskGroup.add(touchGlassR);

  consoleGroup.add(deskGroup);

  // =========================================================================
  // 4. 3D STEREOSCOPIC OPTICAL VIEWING SYSTEM (EYEPIECE HOOD)
  // =========================================================================
  const viewerGroup = new THREE.Group();
  viewerGroup.name = 'StereoscopicViewerHood';
  viewerGroup.position.set(0, 1.44, 0.04);
  viewerGroup.rotation.x = -Math.PI / 10; // angled comfortably towards surgeon's face

  // Heavy ergonomic optical visor chassis
  const visorGeom = new THREE.BoxGeometry(0.68, 0.32, 0.44);
  const visorMesh = new THREE.Mesh(visorGeom, matDarkGraphite);
  tagClickable(visorMesh, 'surgeon-console', '3D Stereoscopic High-Resolution Eyepiece Visor');
  viewerGroup.add(visorMesh);

  // White enamel accent top housing
  const visorTop = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.06, 0.42), matClinicWhite);
  visorTop.position.set(0, 0.17, 0);
  viewerGroup.add(visorTop);

  // Soft silicone forehead rest / light-shield gasket
  const gasketGeom = new THREE.BoxGeometry(0.52, 0.22, 0.06);
  const gasketMesh = new THREE.Mesh(gasketGeom, matArmrestPad);
  gasketMesh.position.set(0, -0.01, 0.22);
  tagClickable(gasketMesh, 'surgeon-console', 'Silicone Face Cushion & Optical Light Shield');
  viewerGroup.add(gasketMesh);

  // Dual high-resolution optical display oculars
  const ocularGeom = new THREE.CylinderGeometry(0.048, 0.048, 0.04, 24);
  ocularGeom.rotateX(Math.PI / 2);

  const ocularL = new THREE.Mesh(ocularGeom, matCyanAccent);
  ocularL.position.set(-0.11, -0.01, 0.225);
  const ocularR = new THREE.Mesh(ocularGeom, matCyanAccent);
  ocularR.position.set(0.11, -0.01, 0.225);
  tagClickable(ocularL, 'surgeon-console', 'Left 4K Stereoscopic Ocular Lens');
  tagClickable(ocularR, 'surgeon-console', 'Right 4K Stereoscopic Ocular Lens');
  viewerGroup.add(ocularL, ocularR);

  // Optical head-detection safety sensor indicator
  const headSensorLed = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 12), matGreenLed);
  headSensorLed.position.set(0, 0.12, 0.225);
  viewerGroup.add(headSensorLed);

  consoleGroup.add(viewerGroup);

  // =========================================================================
  // 5. HIGH-RESOLUTION SURGICAL VISUALIZATION MONITOR (TOP RIGHT ARM)
  // (Directly modeled from the reference screenshot!)
  // =========================================================================
  const monitorGroup = new THREE.Group();
  monitorGroup.name = 'HighResolutionSurgicalMonitor';
  monitorGroup.position.set(0.38, 1.36, -0.06);

  // Articulated chrome support arm rising from the console frame
  const armSegment1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 16), matPolishedChrome);
  armSegment1.position.set(0, 0.14, 0);
  armSegment1.rotation.z = -Math.PI / 12;
  monitorGroup.add(armSegment1);

  const armElbow = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 16), matDarkGraphite);
  armElbow.position.set(0.04, 0.28, 0);
  monitorGroup.add(armElbow);

  const armSegment2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 16), matPolishedChrome);
  armSegment2.position.set(0.02, 0.38, 0.04);
  armSegment2.rotation.x = Math.PI / 8;
  monitorGroup.add(armSegment2);

  // Monitor Display Assembly
  const monitorWidth = 0.58;
  const monitorHeight = 0.38;
  const monitorDepth = 0.035;

  const monitorEnclosure = new THREE.Group();
  monitorEnclosure.position.set(0.02, 0.48, 0.08);
  monitorEnclosure.rotation.set(-Math.PI / 16, -Math.PI / 6, 0); // angled clearly toward surgeon and camera

  // Dark slim-bezel monitor casing
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(monitorWidth, monitorHeight, monitorDepth),
    matDarkGraphite
  );
  tagClickable(bezel, 'surgeon-console', '3D Holographic Brain Tumor Navigation Monitor');
  monitorEnclosure.add(bezel);

  // Glowing status LED on bezel corner
  const monLed = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 12), matGreenLed);
  monLed.position.set(-monitorWidth / 2 + 0.02, -monitorHeight / 2 + 0.02, monitorDepth / 2 + 0.002);
  monitorEnclosure.add(monLed);

  // 3D Holographic Brain Tumor Navigation Video Texture Screen
  const monitorTexture = createBrainTumorMonitorTexture();
  const screenMat = new THREE.MeshBasicMaterial({
    map: monitorTexture,
  });

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(monitorWidth - 0.02, monitorHeight - 0.02),
    screenMat
  );
  screenMesh.position.set(0, 0, monitorDepth / 2 + 0.002);
  tagClickable(screenMesh, 'surgeon-console', '3D Holographic Brain Tumor Guidance Stream');
  monitorEnclosure.add(screenMesh);

  monitorGroup.add(monitorEnclosure);
  consoleGroup.add(monitorGroup);

  // =========================================================================
  // 6. ADJUSTABLE ERGONOMIC MEDICAL CHAIR
  // (With signature orange/amber contour rim and tubular safety frame arch!)
  // =========================================================================
  const chairGroup = new THREE.Group();
  chairGroup.name = 'ErgonomicSurgeonChair';
  chairGroup.position.set(0, 0, 0.76); // Seated distance facing the console

  // Heavy steel floor disc anchor
  const chairBaseGeom = new THREE.CylinderGeometry(0.24, 0.28, 0.05, 32);
  const chairBase = new THREE.Mesh(chairBaseGeom, matDarkGraphite);
  chairBase.position.set(0, 0.07, 0);
  chairGroup.add(chairBase);

  // Sleek chrome hydraulic telescoping pedestal
  const chairColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.05, 0.44, 24),
    matPolishedChrome
  );
  chairColumn.position.set(0, 0.28, 0);
  tagClickable(chairColumn, 'surgeon-console', 'Hydraulic Height-Adjustable Chair Pedestal');
  chairGroup.add(chairColumn);

  // Height adjustment handle
  const heightLever = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 12), matBrushedAluminum);
  heightLever.position.set(0.14, 0.46, 0);
  heightLever.rotation.z = Math.PI / 3;
  chairGroup.add(heightLever);

  // Contoured Seat Cushion with signature orange contour piping
  const seatPanGroup = new THREE.Group();
  seatPanGroup.position.set(0, 0.50, 0);

  // Outer orange accent shell (visible along perimeter edge)
  const seatOrangeRim = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.08, 0.50),
    matChairOrangeAccent
  );
  seatPanGroup.add(seatOrangeRim);

  // Inner dark slate contoured cushion
  const seatCushion = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.09, 0.46),
    matChairCushion
  );
  seatCushion.position.set(0, 0.01, 0);
  tagClickable(seatCushion, 'surgeon-console', 'Ergonomic Memory-Foam Seat Cushion');
  seatPanGroup.add(seatCushion);

  chairGroup.add(seatPanGroup);

  // High-Back Lumbar Backrest with two-tone grey & bold orange contour stripe
  const backrestGroup = new THREE.Group();
  backrestGroup.position.set(0, 0.86, 0.22);
  backrestGroup.rotation.x = Math.PI / 24; // slight ergonomic recline

  // Spine mounting bracket in brushed metal
  const spineBracket = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.42, 0.04),
    matBrushedAluminum
  );
  spineBracket.position.set(0, -0.06, 0.04);
  backrestGroup.add(spineBracket);

  // Outer bold orange contour outline shell (matching reference photo!)
  const backOrangeRim = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.62, 0.05),
    matChairOrangeAccent
  );
  tagClickable(backOrangeRim, 'surgeon-console', 'Ergonomic Lumbar Support Backrest (Orange Rim)');
  backrestGroup.add(backOrangeRim);

  // Inner contoured slate grey backrest cushion
  const backInnerCushion = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.56, 0.06),
    matChairCushion
  );
  backInnerCushion.position.set(0, 0, -0.01);
  tagClickable(backInnerCushion, 'surgeon-console', 'Anatomical Lumbar Spine Support');
  backrestGroup.add(backInnerCushion);

  // Lateral lumbar contour wings
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 0.06), matChairOrangeAccent);
  wingL.position.set(-0.23, -0.04, -0.02);
  wingL.rotation.y = Math.PI / 10;
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 0.06), matChairOrangeAccent);
  wingR.position.set(0.23, -0.04, -0.02);
  wingR.rotation.y = -Math.PI / 10;
  backrestGroup.add(wingL, wingR);

  chairGroup.add(backrestGroup);

  // Rear Tubular Aluminum Safety Frame Arch
  // (Distinctive feature clearly seen arching behind the chair in the reference photo!)
  const archGroup = new THREE.Group();
  archGroup.name = 'ChairRearSafetyArch';
  archGroup.position.set(0, 0.08, 0.48);

  const archRadius = 0.022;
  // Left upright strut
  const archStrutL = new THREE.Mesh(
    new THREE.CylinderGeometry(archRadius, archRadius, 0.88, 16),
    matBrushedAluminum
  );
  archStrutL.position.set(-0.44, 0.44, -0.08);
  archStrutL.rotation.x = -Math.PI / 14;
  archGroup.add(archStrutL);

  // Right upright strut
  const archStrutR = new THREE.Mesh(
    new THREE.CylinderGeometry(archRadius, archRadius, 0.88, 16),
    matBrushedAluminum
  );
  archStrutR.position.set(0.44, 0.44, -0.08);
  archStrutR.rotation.x = -Math.PI / 14;
  archGroup.add(archStrutR);

  // Top horizontal crossbar
  const archBar = new THREE.Mesh(
    new THREE.CylinderGeometry(archRadius, archRadius, 0.90, 16),
    matBrushedAluminum
  );
  archBar.position.set(0, 0.86, -0.18);
  archBar.rotation.z = Math.PI / 2;
  tagClickable(archBar, 'surgeon-console', 'Rear Safety Rail & Perimeter Frame Arch');
  archGroup.add(archBar);

  chairGroup.add(archGroup);
  consoleGroup.add(chairGroup);

  // =========================================================================
  // 7. REALISTIC SEATED SURGEON (IN BLUE/PURPLE SCRUBS & SURGICAL CAP)
  // =========================================================================
  const surgeonGroup = new THREE.Group();
  surgeonGroup.name = 'SurgeonOperatorModel';
  surgeonGroup.position.set(0, 0, 0.74); // Aligned with the chair seating position

  // -------------------------------------------------------------
  // A. LOWER BODY: HIPS, LEGS & MEDICAL SURGICAL CLOGS
  // -------------------------------------------------------------
  // Pelvis / Hips in scrub trousers
  const hips = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.32), matScrubBlue);
  hips.position.set(0, 0.58, 0.02);
  tagClickable(hips, 'surgeon-console', 'Surgeon - Pelvis & Scrub Trousers');
  surgeonGroup.add(hips);

  // Left Thigh (horizontal along chair cushion extending forward toward console)
  const leftThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.36, 16), matScrubBlue);
  leftThigh.position.set(-0.13, 0.56, -0.16);
  leftThigh.rotation.x = Math.PI / 2 + 0.05;
  tagClickable(leftThigh, 'surgeon-console', 'Surgeon - Left Thigh (Seated Posture)');
  surgeonGroup.add(leftThigh);

  // Right Thigh
  const rightThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.36, 16), matScrubBlue);
  rightThigh.position.set(0.13, 0.56, -0.16);
  rightThigh.rotation.x = Math.PI / 2 + 0.05;
  tagClickable(rightThigh, 'surgeon-console', 'Surgeon - Right Thigh (Seated Posture)');
  surgeonGroup.add(rightThigh);

  // Left Knee & Shin extending downward toward foot pedals
  const leftShin = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.38, 16), matScrubBlue);
  leftShin.position.set(-0.13, 0.34, -0.36);
  leftShin.rotation.x = -Math.PI / 18;
  tagClickable(leftShin, 'surgeon-console', 'Surgeon - Left Leg / Calf');
  surgeonGroup.add(leftShin);

  // Right Knee & Shin
  const rightShin = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.38, 16), matScrubBlue);
  rightShin.position.set(0.13, 0.34, -0.36);
  rightShin.rotation.x = -Math.PI / 18;
  tagClickable(rightShin, 'surgeon-console', 'Surgeon - Right Leg / Calf');
  surgeonGroup.add(rightShin);

  // Medical Surgical Clogs (Dark Navy/Slate medical footwear resting above foot pedals)
  const buildClog = (side: 'left' | 'right') => {
    const clogGroup = new THREE.Group();
    // Sole
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.035, 0.22), matDarkGraphite);
    sole.position.set(0, 0.02, 0);
    clogGroup.add(sole);

    // Molded shoe upper
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.16, 16), matSurgicalClogs);
    upper.position.set(0, 0.06, -0.02);
    upper.rotation.x = Math.PI / 2;
    upper.scale.set(1.0, 1.2, 0.7);
    clogGroup.add(upper);

    // Heel strap
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 8, 16), matDarkGraphite);
    strap.position.set(0, 0.06, 0.06);
    strap.rotation.y = Math.PI / 2;
    clogGroup.add(strap);

    tagClickable(upper, 'surgeon-console', `Surgeon - Surgical Clog (${side === 'left' ? 'Left' : 'Right'})`);
    return clogGroup;
  };

  const leftClog = buildClog('left');
  leftClog.position.set(-0.13, 0.10, -0.42);
  leftClog.rotation.x = -Math.PI / 14;
  surgeonGroup.add(leftClog);

  const rightClog = buildClog('right');
  rightClog.position.set(0.13, 0.10, -0.42);
  rightClog.rotation.x = -Math.PI / 14;
  surgeonGroup.add(rightClog);

  // -------------------------------------------------------------
  // B. UPPER BODY: TORSO & SCRUB TOP
  // -------------------------------------------------------------
  const torsoGroup = new THREE.Group();
  torsoGroup.name = 'SurgeonTorso';
  torsoGroup.position.set(0, 0.68, 0);

  // Lumbar and thoracic torso with realistic forward-learning ergonomic angle (~12°)
  const torsoGeom = new THREE.BoxGeometry(0.38, 0.44, 0.24);
  const torsoMesh = new THREE.Mesh(torsoGeom, matScrubBlue);
  torsoMesh.position.set(0, 0.22, -0.06);
  torsoMesh.rotation.x = -Math.PI / 16;
  tagClickable(torsoMesh, 'surgeon-console', 'Surgeon - Royal Blue Surgical Scrub Top');
  torsoGroup.add(torsoMesh);

  // V-Neck collar trim band
  const collarV = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.02), matScrubCollar);
  collarV.position.set(0, 0.42, -0.19);
  collarV.rotation.x = -Math.PI / 16;
  torsoGroup.add(collarV);

  // Scrub short sleeves
  const sleeveL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.14, 16), matScrubBlue);
  sleeveL.position.set(-0.22, 0.36, -0.07);
  sleeveL.rotation.z = Math.PI / 8;
  torsoGroup.add(sleeveL);

  const sleeveR = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.14, 16), matScrubBlue);
  sleeveR.position.set(0.22, 0.36, -0.07);
  sleeveR.rotation.z = -Math.PI / 8;
  torsoGroup.add(sleeveR);

  // -------------------------------------------------------------
  // C. ARMS & HANDS (ACTIVELY HOLDING MASTER CONTROLLERS)
  // -------------------------------------------------------------
  // Left Upper Arm (Bicep/tricep)
  const leftBicep = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.044, 0.26, 16), matSkin);
  leftBicep.position.set(-0.22, 0.22, -0.14);
  leftBicep.rotation.x = -Math.PI / 6;
  leftBicep.rotation.z = Math.PI / 16;
  tagClickable(leftBicep, 'surgeon-console', 'Surgeon - Left Arm');
  torsoGroup.add(leftBicep);

  // Right Upper Arm
  const rightBicep = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.044, 0.26, 16), matSkin);
  rightBicep.position.set(0.22, 0.22, -0.14);
  rightBicep.rotation.x = -Math.PI / 6;
  rightBicep.rotation.z = -Math.PI / 16;
  tagClickable(rightBicep, 'surgeon-console', 'Surgeon - Right Arm');
  torsoGroup.add(rightBicep);

  // Left Forearm (resting comfortably on the padded armrest tray)
  const leftForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.28, 16), matSkin);
  leftForearm.position.set(-0.20, 0.24, -0.34);
  leftForearm.rotation.x = Math.PI / 2.3;
  leftForearm.rotation.y = -Math.PI / 14;
  tagClickable(leftForearm, 'surgeon-console', 'Surgeon - Left Forearm (Armrest Support)');
  torsoGroup.add(leftForearm);

  // Right Forearm
  const rightForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.28, 16), matSkin);
  rightForearm.position.set(0.20, 0.24, -0.34);
  rightForearm.rotation.x = Math.PI / 2.3;
  rightForearm.rotation.y = Math.PI / 14;
  tagClickable(rightForearm, 'surgeon-console', 'Surgeon - Right Forearm (Armrest Support)');
  torsoGroup.add(rightForearm);

  // Surgeon Hands actively gripping the dual master controllers
  const surgeonLeftHand = new THREE.Group();
  surgeonLeftHand.name = 'SurgeonLeftHand';
  surgeonLeftHand.position.set(-0.18, 0.35, -0.50);

  const surgeonRightHand = new THREE.Group();
  surgeonRightHand.name = 'SurgeonRightHand';
  surgeonRightHand.position.set(0.18, 0.35, -0.50);

  // Helper to build realistic human hand with thumb and curled grip fingers
  const buildSurgeonHand = (side: 'left' | 'right') => {
    const hand = new THREE.Group();

    // Palm / Metacarpus
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.032, 0.07), matSkin);
    palm.rotation.x = -Math.PI / 8;
    tagClickable(palm, 'surgeon-console', `Surgeon - Active Hand (${side === 'left' ? 'Left' : 'Right'})`);
    hand.add(palm);

    // Thumb in pinch grip posture
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.010, 0.045, 12), matSkin);
    thumb.position.set(side === 'left' ? 0.028 : -0.028, 0.015, -0.02);
    thumb.rotation.set(-Math.PI / 4, side === 'left' ? -Math.PI / 4 : Math.PI / 4, 0);
    hand.add(thumb);

    // Curled fingers (Index, Middle, Ring, Pinky) holding the master tool manipulator
    const fingerOffsets = [-0.022, -0.007, 0.008, 0.022];
    fingerOffsets.forEach((xOffset) => {
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.008, 0.048, 12), matSkin);
      finger.position.set(xOffset, -0.012, -0.038);
      finger.rotation.x = Math.PI / 3;
      hand.add(finger);
    });

    return hand;
  };

  surgeonLeftHand.add(buildSurgeonHand('left'));
  surgeonRightHand.add(buildSurgeonHand('right'));
  torsoGroup.add(surgeonLeftHand, surgeonRightHand);

  // -------------------------------------------------------------
  // D. HEAD, FACE, SURGICAL MASK & SURGICAL CAP
  // (Immersed directly into the 3D stereoscopic eyepiece hood!)
  // -------------------------------------------------------------
  const headGroup = new THREE.Group();
  headGroup.name = 'SurgeonHead';
  headGroup.position.set(0, 0.52, -0.22);
  headGroup.rotation.x = -Math.PI / 10; // Angled precisely toward the optical eyepieces

  // Anatomical Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.12, 16), matSkin);
  neck.position.set(0, -0.02, 0.04);
  neck.rotation.x = Math.PI / 16;
  headGroup.add(neck);

  // Cranium / Head
  const headGeom = new THREE.SphereGeometry(0.105, 20, 20);
  headGeom.scale(0.92, 1.15, 1.05);
  const headMesh = new THREE.Mesh(headGeom, matSkin);
  headMesh.position.set(0, 0.12, 0);
  tagClickable(headMesh, 'surgeon-console', 'Surgeon - Lead Robotic Operator (Seated)');
  headGroup.add(headMesh);

  // Nose profile
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.042, 12), matSkin);
  nose.position.set(0, 0.11, -0.105);
  nose.rotation.x = -Math.PI / 2.3;
  headGroup.add(nose);

  // Clinical Surgical Face Mask (Sky Blue)
  const mask = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.075, 0.06), matSurgicalMask);
  mask.position.set(0, 0.08, -0.085);
  mask.rotation.x = -Math.PI / 18;
  tagClickable(mask, 'surgeon-console', 'Surgeon - Clinical Surgical Mask');
  headGroup.add(mask);

  // Ears
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 12), matSkin);
  earL.position.set(-0.10, 0.11, 0.01);
  earL.scale.set(0.4, 1.2, 0.8);
  const earR = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 12), matSkin);
  earR.position.set(0.10, 0.11, 0.01);
  earR.scale.set(0.4, 1.2, 0.8);
  headGroup.add(earL, earR);

  // Professional Surgical Scrub Cap (Royal Blue / Medical Purple matching scrubs)
  const capGeom = new THREE.SphereGeometry(0.112, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.62);
  capGeom.scale(0.96, 1.18, 1.08);
  const capMesh = new THREE.Mesh(capGeom, matSurgicalCap);
  capMesh.position.set(0, 0.125, 0);
  tagClickable(capMesh, 'surgeon-console', 'Surgeon - Royal Blue Surgical Cap');
  headGroup.add(capMesh);

  // Cap forehead band / rolled brim
  const capBand = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.014, 12, 32), matSurgicalCap);
  capBand.position.set(0, 0.14, 0);
  capBand.rotation.x = Math.PI / 2 + 0.12;
  headGroup.add(capBand);

  // Rear cap knot / tie pleat detail
  const capTie = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.03), matSurgicalCap);
  capTie.position.set(0, 0.10, 0.11);
  headGroup.add(capTie);

  torsoGroup.add(headGroup);
  surgeonGroup.add(torsoGroup);
  consoleGroup.add(surgeonGroup);

  return {
    consoleGroup,
    surgeonGroup,
    chairGroup,
    masterLeftGrip,
    masterRightGrip,
    surgeonLeftHand,
    surgeonRightHand,
    endoscopeMonitor: screenMesh,
  };
}
