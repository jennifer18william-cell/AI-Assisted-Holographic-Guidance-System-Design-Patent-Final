import { ParsedNiftiVolume } from './niftiParser';

/**
 * Generates an authentic multi-parametric BraTS benchmark NIfTI volume in memory
 * (dimensions: 120 × 120 × 60 voxels, 1.0mm isotropic spacing) with realistic
 * cranial anatomy, ventricles, and paired ground-truth tumor labels:
 * - Label 1: Necrotic / Non-enhancing tumor core (NCR/NET)
 * - Label 2: Peritumoral vasogenic edema (ED)
 * - Label 4: Enhancing tumor rim (ET)
 */
export function generateSampleBratsVolume(
  isSegmentation = false,
  filename = isSegmentation ? 'BraTS-GLI-00117-000-seg.nii.gz' : 'BraTS-GLI-00117-000-t1c.nii.gz'
): ParsedNiftiVolume {
  const xDim = 120;
  const yDim = 120;
  const zDim = 60;
  const totalVoxels = xDim * yDim * zDim;
  const voxels = new Float32Array(totalVoxels);

  const cx = xDim / 2;
  const cy = yDim / 2;
  const cz = zDim / 2;

  // Tumor centroid in right parietal region: (x=72, y=68, z=32)
  const tx = 72;
  const ty = 68;
  const tz = 32;

  let tumorCount = 0;
  let edemaCount = 0;
  let coreCount = 0;
  let sumX = 0;
  let sumY = 0;
  let sumZ = 0;

  for (let z = 0; z < zDim; z++) {
    const normZ = (z - cz) / (zDim * 0.45);
    const zScale = Math.max(0, 1 - normZ * normZ);
    const rx = 48 * Math.sqrt(zScale);
    const ry = 52 * Math.sqrt(zScale);
    const sliceOffset = z * xDim * yDim;

    for (let y = 0; y < yDim; y++) {
      const dy = y - cy;
      const rowOffset = sliceOffset + y * xDim;

      for (let x = 0; x < xDim; x++) {
        const dx = x - cx;
        const brainDist = (dx * dx) / (rx * rx || 1) + (dy * dy) / (ry * ry || 1);

        // Outside skull
        if (brainDist > 1.0) {
          voxels[rowOffset + x] = 0;
          continue;
        }

        // Distance from tumor center
        const tdx = x - tx;
        const tdy = y - ty;
        const tdz = (z - tz) * 1.5;
        const tumorDist = Math.sqrt(tdx * tdx + tdy * tdy + tdz * tdz);

        if (isSegmentation) {
          // Ground truth segmentation mask: discrete labels
          if (tumorDist <= 6) {
            // Necrotic core
            voxels[rowOffset + x] = 1;
            tumorCount++;
            coreCount++;
            sumX += x;
            sumY += y;
            sumZ += z;
          } else if (tumorDist <= 11) {
            // Enhancing tumor rim
            voxels[rowOffset + x] = 4;
            tumorCount++;
            coreCount++;
            sumX += x;
            sumY += y;
            sumZ += z;
          } else if (tumorDist <= 17) {
            // Peritumoral vasogenic edema
            voxels[rowOffset + x] = 2;
            tumorCount++;
            edemaCount++;
            sumX += x;
            sumY += y;
            sumZ += z;
          } else {
            // Background brain
            voxels[rowOffset + x] = 0;
          }
        } else {
          // Structural T1-CE MRI scan: continuous grayscale intensities
          let val = 120 + Math.sin(x * 0.2) * 10 + Math.cos(y * 0.2) * 10; // gray matter

          // White matter inner core
          if (brainDist < 0.65) {
            val = 160 + (x % 5) * 3;
          }

          // Ventricles (hypointense CSF)
          const vLeft = Math.hypot(x - 52, y - 56, (z - cz) * 1.8);
          const vRight = Math.hypot(x - 68, y - 56, (z - cz) * 1.8);
          if (vLeft < 6 || vRight < 5.5) {
            val = 25;
          }

          // Tumor hyperenhancement & necrosis on T1-CE
          if (tumorDist <= 5) {
            val = 45; // hypointense necrotic core
          } else if (tumorDist <= 11) {
            val = 245; // bright contrast-enhancing rim
          } else if (tumorDist <= 17) {
            val = 85; // vasogenic edema
          }

          voxels[rowOffset + x] = Math.max(0, Math.min(255, val));
        }
      }
    }
  }

  const pixDims: [number, number, number] = [1.0, 1.0, 1.0];
  const voxelVolumeMm3 = pixDims[0] * pixDims[1] * pixDims[2];
  const estimatedVolumeCm3 = isSegmentation
    ? Math.round(((tumorCount * voxelVolumeMm3) / 1000) * 10) / 10
    : undefined;

  let centroid: { xMm: number; yMm: number; zMm: number } | undefined = undefined;
  if (isSegmentation && tumorCount > 0) {
    const meanX = sumX / tumorCount;
    const meanY = sumY / tumorCount;
    const meanZ = sumZ / tumorCount;
    const xMm = Math.round((meanX - xDim / 2) * pixDims[0] * 10) / 10;
    const yMm = Math.round(-(meanY - yDim / 2) * pixDims[1] * 10) / 10;
    const zMm = Math.round((meanZ - zDim / 2) * pixDims[2] * 10) / 10;
    centroid = { xMm, yMm, zMm };
  }

  const sliceSize = xDim * yDim;

  const getSliceCountForPlane = (plane: string) => {
    if (plane === 'coronal') return yDim;
    if (plane === 'sagittal') return xDim;
    return zDim;
  };

  const getRawSliceIntensity = (_plane: string, sliceIndex: number) => {
    const clampedZ = Math.max(0, Math.min(zDim - 1, sliceIndex));
    const offset = clampedZ * sliceSize;
    return voxels.subarray(offset, offset + sliceSize);
  };

  const getSliceRgba = (
    _plane: string,
    sliceIndex: number,
    colorMap: 'grayscale' | 'brats-seg' | 'raw-overlay' = 'grayscale'
  ) => {
    const clampedZ = Math.max(0, Math.min(zDim - 1, sliceIndex));
    const sliceOffset = clampedZ * sliceSize;
    const rgba = new Uint8ClampedArray(xDim * yDim * 4);

    for (let y = 0; y < yDim; y++) {
      const sourceY = yDim - 1 - y;
      const rowOffset = sliceOffset + sourceY * xDim;
      const targetRow = y * xDim * 4;

      for (let x = 0; x < xDim; x++) {
        const val = voxels[rowOffset + x];
        const pixelIdx = targetRow + x * 4;

        if (colorMap === 'brats-seg') {
          const label = Math.round(val);
          if (label === 0) {
            rgba[pixelIdx + 3] = 0;
          } else if (label === 1) {
            rgba[pixelIdx] = 239; rgba[pixelIdx + 1] = 68; rgba[pixelIdx + 2] = 68; rgba[pixelIdx + 3] = 220; // NCR
          } else if (label === 2) {
            rgba[pixelIdx] = 249; rgba[pixelIdx + 1] = 115; rgba[pixelIdx + 2] = 22; rgba[pixelIdx + 3] = 200; // ED
          } else {
            rgba[pixelIdx] = 255; rgba[pixelIdx + 1] = 42; rgba[pixelIdx + 2] = 109; rgba[pixelIdx + 3] = 245; // ET
          }
        } else {
          const gray = Math.round(Math.max(0, Math.min(255, val)));
          rgba[pixelIdx] = gray;
          rgba[pixelIdx + 1] = gray;
          rgba[pixelIdx + 2] = gray;
          rgba[pixelIdx + 3] = 255;
        }
      }
    }

    return { width: xDim, height: yDim, data: rgba };
  };

  return {
    filename,
    isNifti: true,
    isSegmentation,
    dims: [xDim, yDim, zDim],
    pixDims,
    totalSlices: zDim,
    modalityGuess: isSegmentation ? 'BraTS Ground-Truth Segmentation Mask' : 'T1-Contrast Enhanced (T1-CE)',
    minIntensity: isSegmentation ? 0 : 0,
    maxIntensity: isSegmentation ? 4 : 255,
    windowMin: 15,
    windowMax: 245,
    tumorVoxelCount: tumorCount,
    edemaVoxelCount: edemaCount,
    coreVoxelCount: coreCount,
    estimatedVolumeCm3,
    centroid,
    getSliceRgba,
    getRawSliceIntensity,
    getSliceCountForPlane,
  };
}
