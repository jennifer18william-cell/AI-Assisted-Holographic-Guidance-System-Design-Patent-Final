import * as THREE from 'three';
import { ParsedNiftiVolume } from './niftiParser';

export interface DynamicHologramMeshResult {
  tumorGroup: THREE.Group;
  edemaGroup: THREE.Group;
  centroidMesh: THREE.Mesh;
  boundingBoxHelper: THREE.Box3Helper;
  centroid: THREE.Vector3;
  voxelCount: number;
}

/**
 * Reconstructs a real 3D volumetric tumor & edema geometry in Three.js directly
 * from parsed NIfTI segmentation voxel data (e.g. BraTS label map).
 *
 * Coordinates are mapped to hover above the patient's head on the operating table
 * (around Y = 1.82, Z = -0.88, matching the surgical suite geometry).
 */
export function reconstructTumorFromSegmentation(
  segVolume: ParsedNiftiVolume,
  downsampleStep = 2
): DynamicHologramMeshResult | null {
  const xDim = segVolume.dims[0];
  const yDim = segVolume.dims[1];
  const zDim = segVolume.dims[2];

  const pixDims = segVolume.pixDims; // [dx, dy, dz] mm

  const corePositions: number[] = [];
  const edemaPositions: number[] = [];

  let sumX = 0;
  let sumY = 0;
  let sumZ = 0;
  let totalCount = 0;

  // Scan through slices to extract labeled voxels
  for (let z = 0; z < zDim; z += downsampleStep) {
    const rawSlice = segVolume.getRawSliceIntensity('axial', z);
    for (let y = 0; y < yDim; y += downsampleStep) {
      const rowOffset = y * xDim;
      for (let x = 0; x < xDim; x += downsampleStep) {
        const label = Math.round(rawSlice[rowOffset + x]);
        if (label === 0) continue;

        totalCount++;
        sumX += x;
        sumY += y;
        sumZ += z;

        // Convert voxel (x,y,z) into millimeters centered at (0,0,0)
        // Scale to 3D Three.js world scale (roughly 0.002 to fit in head volume)
        const scaleFactor = 0.0018;
        const vx = (x - xDim / 2) * pixDims[0] * scaleFactor;
        const vy = (y - yDim / 2) * pixDims[1] * scaleFactor;
        const vz = (z - zDim / 2) * pixDims[2] * scaleFactor;

        if (label === 4 || label === 1 || label === 3) {
          // Enhancing Core / Necrotic Core
          corePositions.push(vx, vy, vz);
        } else if (label === 2) {
          // Edema
          edemaPositions.push(vx, vy, vz);
        }
      }
    }
  }

  if (totalCount === 0) {
    return null;
  }

  const meanX = (sumX / totalCount - xDim / 2) * pixDims[0] * 0.0018;
  const meanY = (sumY / totalCount - yDim / 2) * pixDims[1] * 0.0018;
  const meanZ = (sumZ / totalCount - zDim / 2) * pixDims[2] * 0.0018;
  const centroid = new THREE.Vector3(meanX, meanY, meanZ);

  // 1. Core Tumor Mesh (Coral/Hot-Pink Glowing Voxels)
  const tumorGroup = new THREE.Group();
  tumorGroup.name = 'RealSegmentedTumorCore';

  if (corePositions.length > 0) {
    const coreGeom = new THREE.BufferGeometry();
    coreGeom.setAttribute('position', new THREE.Float32BufferAttribute(corePositions, 3));
    const coreMat = new THREE.PointsMaterial({
      color: 0xff2a6d,
      size: 0.009,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
    });
    const corePoints = new THREE.Points(coreGeom, coreMat);
    tumorGroup.add(corePoints);

    // Glowing core center sphere
    const sphereGeom = new THREE.SphereGeometry(0.024, 16, 16);
    const sphereMat = new THREE.MeshStandardMaterial({
      color: 0xff2a6d,
      emissive: 0xff0055,
      emissiveIntensity: 1.4,
      roughness: 0.2,
      transparent: true,
      opacity: 0.85,
    });
    const coreSphere = new THREE.Mesh(sphereGeom, sphereMat);
    coreSphere.position.copy(centroid);
    tumorGroup.add(coreSphere);
  }

  // 2. Edema Margin (Amber/Orange Voxels)
  const edemaGroup = new THREE.Group();
  edemaGroup.name = 'RealSegmentedEdemaMargin';

  if (edemaPositions.length > 0) {
    const edemaGeom = new THREE.BufferGeometry();
    edemaGeom.setAttribute('position', new THREE.Float32BufferAttribute(edemaPositions, 3));
    const edemaMat = new THREE.PointsMaterial({
      color: 0xf97316,
      size: 0.008,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });
    const edemaPoints = new THREE.Points(edemaGeom, edemaMat);
    edemaGroup.add(edemaPoints);
  }

  // 3. Centroid Target Reticle
  const centroidGeom = new THREE.OctahedronGeometry(0.012);
  const centroidMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.2,
    wireframe: true,
  });
  const centroidMesh = new THREE.Mesh(centroidGeom, centroidMat);
  centroidMesh.position.copy(centroid);

  // 4. Bounding Box
  const box = new THREE.Box3();
  if (corePositions.length > 0) {
    box.setFromBufferAttribute(
      (tumorGroup.children[0] as THREE.Points).geometry.attributes.position as THREE.BufferAttribute
    );
  } else {
    box.setFromCenterAndSize(centroid, new THREE.Vector3(0.05, 0.05, 0.05));
  }
  const boundingBoxHelper = new THREE.Box3Helper(box, new THREE.Color(0x10b981));

  return {
    tumorGroup,
    edemaGroup,
    centroidMesh,
    boundingBoxHelper,
    centroid,
    voxelCount: totalCount,
  };
}
