import * as nifti from 'nifti-reader-js';
import { inflate } from 'pako';
import { MriPlane } from '../types';

export interface ParsedVolumeSlice {
  width: number;
  height: number;
  data: Uint8ClampedArray; // RGBA ready for ImageData
}

export interface ParsedNiftiVolume {
  filename: string;
  isNifti: boolean;
  isSegmentation: boolean;
  dims: [number, number, number]; // [width, height, depth]
  pixDims: [number, number, number]; // [dx, dy, dz] mm
  totalSlices: number;
  modalityGuess: string;
  minIntensity: number;
  maxIntensity: number;
  windowMin: number;
  windowMax: number;
  // Summary stats
  tumorVoxelCount?: number;
  edemaVoxelCount?: number;
  coreVoxelCount?: number;
  estimatedVolumeCm3?: number;
  centroid?: { xMm: number; yMm: number; zMm: number };
  // Function to extract a specific plane slice as RGBA ImageData
  getSliceRgba: (
    plane: MriPlane,
    sliceIndex: number,
    colorMap?: 'grayscale' | 'brats-seg' | 'raw-overlay'
  ) => ParsedVolumeSlice;
  getRawSliceIntensity: (plane: MriPlane, sliceIndex: number) => Float32Array;
  getSliceCountForPlane: (plane: MriPlane) => number;
}

/**
 * Safely decompress gzip if needed using nifti or pako fallback
 */
function safeDecompress(buffer: ArrayBuffer): ArrayBuffer {
  try {
    if (nifti.isCompressed(buffer)) {
      try {
        const decomp = nifti.decompress(buffer);
        if (decomp && decomp.byteLength > 0) {
          return decomp as ArrayBuffer;
        }
      } catch {
        // Fallback to pako
      }
      const inflated = inflate(new Uint8Array(buffer));
      return inflated.buffer;
    }
  } catch (err) {
    console.warn('Decompression warning:', err);
  }
  return buffer;
}

/**
 * Convert raw NIfTI buffer to typed voxel array
 */
function createTypedVoxelArray(
  datatypeCode: number,
  rawImageBuffer: ArrayBuffer
): Float32Array {
  let sourceArray: ArrayLike<number>;

  switch (datatypeCode) {
    case 2: // TYPE_UINT8
      sourceArray = new Uint8Array(rawImageBuffer);
      break;
    case 4: // TYPE_INT16
      sourceArray = new Int16Array(rawImageBuffer);
      break;
    case 8: // TYPE_INT32
      sourceArray = new Int32Array(rawImageBuffer);
      break;
    case 16: // TYPE_FLOAT32
      sourceArray = new Float32Array(rawImageBuffer);
      break;
    case 64: // TYPE_FLOAT64
      sourceArray = new Float64Array(rawImageBuffer);
      break;
    case 256: // TYPE_INT8
      sourceArray = new Int8Array(rawImageBuffer);
      break;
    case 512: // TYPE_UINT16
      sourceArray = new Uint16Array(rawImageBuffer);
      break;
    case 768: // TYPE_UINT32
      sourceArray = new Uint32Array(rawImageBuffer);
      break;
    default:
      sourceArray = new Int16Array(rawImageBuffer);
      break;
  }

  // Normalize into standard Float32Array for uniform slicing & contrast mapping
  const floatArr = new Float32Array(sourceArray.length);
  for (let i = 0; i < sourceArray.length; i++) {
    floatArr[i] = sourceArray[i];
  }
  return floatArr;
}

/**
 * Determines modality or ground truth segmentation based on filename and contents
 */
function detectModalityAndType(filename: string, voxels: Float32Array): {
  isSegmentation: boolean;
  modalityGuess: string;
} {
  const lower = filename.toLowerCase();
  const isSegFilename = lower.includes('seg') || lower.includes('mask') || lower.includes('label');

  // Inspect unique values in sample to detect discrete segmentation labels (e.g. 0, 1, 2, 4)
  const sampleStep = Math.max(1, Math.floor(voxels.length / 8000));
  const uniqueVals = new Set<number>();
  for (let i = 0; i < voxels.length; i += sampleStep) {
    uniqueVals.add(Math.round(voxels[i]));
    if (uniqueVals.size > 20) break;
  }

  const isDiscreteLabels =
    uniqueVals.size <= 10 &&
    Array.from(uniqueVals).every((v) => [0, 1, 2, 3, 4].includes(v));

  const isSegmentation = isSegFilename || isDiscreteLabels;

  let modalityGuess = 'MRI Volume (NIfTI)';
  if (isSegmentation) {
    modalityGuess = 'BraTS Ground-Truth Segmentation Mask';
  } else if (lower.includes('t1c') || lower.includes('t1ce') || lower.includes('t1_ce')) {
    modalityGuess = 'T1-Contrast Enhanced (T1-CE)';
  } else if (lower.includes('t1n') || lower.includes('t1')) {
    modalityGuess = 'T1-Native Non-Enhanced (T1)';
  } else if (lower.includes('t2f') || lower.includes('flair')) {
    modalityGuess = 'T2-FLAIR Infiltration Scan';
  } else if (lower.includes('t2w') || lower.includes('t2')) {
    modalityGuess = 'T2-Weighted Scan';
  }

  return { isSegmentation, modalityGuess };
}

/**
 * Parses NIfTI file buffer (.nii or .nii.gz)
 */
export function parseNiftiFile(
  fileBuffer: ArrayBuffer,
  filename: string
): ParsedNiftiVolume {
  let buffer = safeDecompress(fileBuffer);

  if (!nifti.isNIFTI(buffer)) {
    throw new Error(
      `File "${filename}" is not a recognized NIfTI-1 or NIfTI-2 format.`
    );
  }

  const header = nifti.readHeader(buffer);
  if (!header) {
    throw new Error(`Failed to parse NIfTI header for "${filename}".`);
  }

  const rawImage = nifti.readImage(header, buffer);
  if (!rawImage || rawImage.byteLength === 0) {
    throw new Error(`NIfTI image volume in "${filename}" contains no voxel data.`);
  }

  const xDim = header.dims[1] || 1;
  const yDim = header.dims[2] || 1;
  const zDim = header.dims[3] || 1;

  if (xDim <= 0 || yDim <= 0 || zDim <= 0) {
    throw new Error(
      `Invalid NIfTI volume dimensions: [${xDim}, ${yDim}, ${zDim}].`
    );
  }

  const pixDims: [number, number, number] = [
    header.pixDims[1] > 0 ? header.pixDims[1] : 1.0,
    header.pixDims[2] > 0 ? header.pixDims[2] : 1.0,
    header.pixDims[3] > 0 ? header.pixDims[3] : 1.0,
  ];

  const voxels = createTypedVoxelArray(header.datatypeCode, rawImage);

  // Apply scl_slope and scl_inter if valid
  const slope = header.scl_slope && !isNaN(header.scl_slope) && header.scl_slope !== 0 ? header.scl_slope : 1;
  const inter = header.scl_inter && !isNaN(header.scl_inter) ? header.scl_inter : 0;
  if (slope !== 1 || inter !== 0) {
    for (let i = 0; i < voxels.length; i++) {
      voxels[i] = voxels[i] * slope + inter;
    }
  }

  const { isSegmentation, modalityGuess } = detectModalityAndType(filename, voxels);

  // Contrast percentile calculation (ignoring zero air background)
  let minIntensity = Infinity;
  let maxIntensity = -Infinity;
  const positiveSamples: number[] = [];
  const sampleStride = Math.max(1, Math.floor(voxels.length / 25000));

  for (let i = 0; i < voxels.length; i += sampleStride) {
    const v = voxels[i];
    if (v < minIntensity) minIntensity = v;
    if (v > maxIntensity) maxIntensity = v;
    if (v > 10) positiveSamples.push(v);
  }

  let windowMin = minIntensity;
  let windowMax = maxIntensity;

  if (!isSegmentation && positiveSamples.length > 50) {
    positiveSamples.sort((a, b) => a - b);
    const p1Idx = Math.floor(positiveSamples.length * 0.02);
    const p99Idx = Math.floor(positiveSamples.length * 0.985);
    windowMin = positiveSamples[p1Idx];
    windowMax = positiveSamples[p99Idx];
    if (windowMax <= windowMin) {
      windowMax = maxIntensity > windowMin ? maxIntensity : windowMin + 1;
    }
  }

  // Segmentation ground-truth measurements (if applicable)
  let tumorVoxelCount = 0;
  let edemaVoxelCount = 0;
  let coreVoxelCount = 0;
  let sumX = 0;
  let sumY = 0;
  let sumZ = 0;

  if (isSegmentation) {
    const sliceVoxelSize = xDim * yDim;
    for (let z = 0; z < zDim; z++) {
      const zOffset = z * sliceVoxelSize;
      for (let y = 0; y < yDim; y++) {
        const yOffset = zOffset + y * xDim;
        for (let x = 0; x < xDim; x++) {
          const val = Math.round(voxels[yOffset + x]);
          if (val > 0) {
            tumorVoxelCount++;
            if (val === 2) edemaVoxelCount++;
            if (val === 1 || val === 3 || val === 4) coreVoxelCount++;
            sumX += x;
            sumY += y;
            sumZ += z;
          }
        }
      }
    }
  }

  const voxelVolumeMm3 = pixDims[0] * pixDims[1] * pixDims[2];
  const estimatedVolumeCm3 = isSegmentation
    ? Math.round(((tumorVoxelCount * voxelVolumeMm3) / 1000) * 10) / 10
    : undefined;

  let centroid: { xMm: number; yMm: number; zMm: number } | undefined = undefined;
  if (isSegmentation && tumorVoxelCount > 0) {
    const meanX = sumX / tumorVoxelCount;
    const meanY = sumY / tumorVoxelCount;
    const meanZ = sumZ / tumorVoxelCount;

    // Convert voxel coordinate relative to center into stereotactic mm
    const xMm = Math.round(((meanX - xDim / 2) * pixDims[0]) * 10) / 10;
    const yMm = Math.round((-(meanY - yDim / 2) * pixDims[1]) * 10) / 10;
    const zMm = Math.round(((meanZ - zDim / 2) * pixDims[2]) * 10) / 10;
    centroid = { xMm, yMm, zMm };
  }

  const sliceSize = xDim * yDim;

  const getSliceCountForPlane = (plane: MriPlane): number => {
    switch (plane) {
      case 'axial':
        return zDim;
      case 'coronal':
        return yDim;
      case 'sagittal':
        return xDim;
      default:
        return zDim;
    }
  };

  const getRawSliceIntensity = (plane: MriPlane, sliceIndex: number): Float32Array => {
    if (plane === 'axial') {
      const clampedZ = Math.max(0, Math.min(zDim - 1, sliceIndex));
      const offset = clampedZ * sliceSize;
      return voxels.subarray(offset, offset + sliceSize);
    }
    // For coronal/sagittal, return arbitrary slice buffer
    return new Float32Array(xDim * yDim);
  };

  const getSliceRgba = (
    plane: MriPlane,
    sliceIndex: number,
    colorMap: 'grayscale' | 'brats-seg' | 'raw-overlay' = 'grayscale'
  ): ParsedVolumeSlice => {
    let width = xDim;
    let height = yDim;

    if (plane === 'coronal') {
      width = xDim;
      height = zDim;
    } else if (plane === 'sagittal') {
      width = yDim;
      height = zDim;
    }

    const rgba = new Uint8ClampedArray(width * height * 4);
    const range = windowMax - windowMin || 1;

    if (plane === 'axial') {
      const clampedZ = Math.max(0, Math.min(zDim - 1, sliceIndex));
      const sliceOffset = clampedZ * sliceSize;

      for (let y = 0; y < yDim; y++) {
        // In radiological axial view, anterior is up, so Y is inverted for display
        const sourceY = yDim - 1 - y;
        const rowOffset = sliceOffset + sourceY * xDim;
        const targetRow = y * xDim * 4;

        for (let x = 0; x < xDim; x++) {
          const val = voxels[rowOffset + x];
          const pixelIdx = targetRow + x * 4;

          if (colorMap === 'brats-seg') {
            const label = Math.round(val);
            if (label === 0) {
              // Non-tumor background
              rgba[pixelIdx] = 0;
              rgba[pixelIdx + 1] = 0;
              rgba[pixelIdx + 2] = 0;
              rgba[pixelIdx + 3] = 0;
            } else if (label === 1) {
              // Necrotic / non-enhancing tumor core (NCR/NET) - Red/Crimson
              rgba[pixelIdx] = 239;
              rgba[pixelIdx + 1] = 68;
              rgba[pixelIdx + 2] = 68;
              rgba[pixelIdx + 3] = 220;
            } else if (label === 2) {
              // Edema (ED) - Orange
              rgba[pixelIdx] = 249;
              rgba[pixelIdx + 1] = 115;
              rgba[pixelIdx + 2] = 22;
              rgba[pixelIdx + 3] = 200;
            } else if (label === 4 || label === 3) {
              // Enhancing tumor (ET) - Hot Pink / Coral
              rgba[pixelIdx] = 255;
              rgba[pixelIdx + 1] = 42;
              rgba[pixelIdx + 2] = 109;
              rgba[pixelIdx + 3] = 245;
            } else {
              rgba[pixelIdx] = 16;
              rgba[pixelIdx + 1] = 185;
              rgba[pixelIdx + 2] = 129;
              rgba[pixelIdx + 3] = 180;
            }
          } else {
            // Standard clinical grayscale
            const norm = Math.max(0, Math.min(1, (val - windowMin) / range));
            const gray = Math.round(norm * 255);
            rgba[pixelIdx] = gray;
            rgba[pixelIdx + 1] = gray;
            rgba[pixelIdx + 2] = gray;
            rgba[pixelIdx + 3] = 255;
          }
        }
      }
    } else if (plane === 'coronal') {
      const clampedY = Math.max(0, Math.min(yDim - 1, sliceIndex));
      for (let z = 0; z < zDim; z++) {
        const targetZ = zDim - 1 - z;
        const zOffset = targetZ * sliceSize + clampedY * xDim;
        const targetRow = z * xDim * 4;
        for (let x = 0; x < xDim; x++) {
          const val = voxels[zOffset + x];
          const pixelIdx = targetRow + x * 4;
          if (colorMap === 'brats-seg') {
            const label = Math.round(val);
            if (label === 0) {
              rgba[pixelIdx + 3] = 0;
            } else if (label === 1) {
              rgba[pixelIdx] = 239; rgba[pixelIdx + 1] = 68; rgba[pixelIdx + 2] = 68; rgba[pixelIdx + 3] = 220;
            } else if (label === 2) {
              rgba[pixelIdx] = 249; rgba[pixelIdx + 1] = 115; rgba[pixelIdx + 2] = 22; rgba[pixelIdx + 3] = 200;
            } else {
              rgba[pixelIdx] = 255; rgba[pixelIdx + 1] = 42; rgba[pixelIdx + 2] = 109; rgba[pixelIdx + 3] = 245;
            }
          } else {
            const norm = Math.max(0, Math.min(1, (val - windowMin) / range));
            const gray = Math.round(norm * 255);
            rgba[pixelIdx] = gray;
            rgba[pixelIdx + 1] = gray;
            rgba[pixelIdx + 2] = gray;
            rgba[pixelIdx + 3] = 255;
          }
        }
      }
    } else {
      // Sagittal
      const clampedX = Math.max(0, Math.min(xDim - 1, sliceIndex));
      for (let z = 0; z < zDim; z++) {
        const targetZ = zDim - 1 - z;
        const zOffset = targetZ * sliceSize + clampedX;
        const targetRow = z * yDim * 4;
        for (let y = 0; y < yDim; y++) {
          const val = voxels[zOffset + (yDim - 1 - y) * xDim];
          const pixelIdx = targetRow + y * 4;
          if (colorMap === 'brats-seg') {
            const label = Math.round(val);
            if (label === 0) {
              rgba[pixelIdx + 3] = 0;
            } else if (label === 1) {
              rgba[pixelIdx] = 239; rgba[pixelIdx + 1] = 68; rgba[pixelIdx + 2] = 68; rgba[pixelIdx + 3] = 220;
            } else if (label === 2) {
              rgba[pixelIdx] = 249; rgba[pixelIdx + 1] = 115; rgba[pixelIdx + 2] = 22; rgba[pixelIdx + 3] = 200;
            } else {
              rgba[pixelIdx] = 255; rgba[pixelIdx + 1] = 42; rgba[pixelIdx + 2] = 109; rgba[pixelIdx + 3] = 245;
            }
          } else {
            const norm = Math.max(0, Math.min(1, (val - windowMin) / range));
            const gray = Math.round(norm * 255);
            rgba[pixelIdx] = gray;
            rgba[pixelIdx + 1] = gray;
            rgba[pixelIdx + 2] = gray;
            rgba[pixelIdx + 3] = 255;
          }
        }
      }
    }

    return {
      width,
      height,
      data: rgba,
    };
  };

  return {
    filename,
    isNifti: true,
    isSegmentation,
    dims: [xDim, yDim, zDim],
    pixDims,
    totalSlices: zDim,
    modalityGuess,
    minIntensity,
    maxIntensity,
    windowMin,
    windowMax,
    tumorVoxelCount,
    edemaVoxelCount,
    coreVoxelCount,
    estimatedVolumeCm3,
    centroid,
    getSliceRgba,
    getRawSliceIntensity,
    getSliceCountForPlane,
  };
}

/**
 * Basic DICOM (.dcm) parser for single-frame slices
 */
export function parseDicomFile(
  fileBuffer: ArrayBuffer,
  filename: string
): ParsedNiftiVolume {
  const bytes = new Uint8Array(fileBuffer);

  // Check 128-byte preamble + 'DICM'
  if (bytes.length < 132) {
    throw new Error(`File "${filename}" is too small to be a valid DICOM file.`);
  }

  const magic = String.fromCharCode(bytes[128], bytes[129], bytes[130], bytes[131]);
  if (magic !== 'DICM') {
    throw new Error(
      `File "${filename}" does not have a valid DICOM header (missing 'DICM' prefix at byte 128).`
    );
  }

  // Scan for Rows (0x0028, 0x0010), Columns (0x0028, 0x0011), Bits Allocated (0x0028, 0x0100), and Pixel Data (0x7FE0, 0x0010)
  const view = new DataView(fileBuffer);
  let rows = 0;
  let cols = 0;
  let bitsAllocated = 16;
  let pixelDataOffset = -1;

  let offset = 132;
  const len = bytes.length;

  while (offset < len - 8) {
    const group = view.getUint16(offset, true);
    const element = view.getUint16(offset + 2, true);
    offset += 4;

    let elementLen = 0;
    const vrChar1 = String.fromCharCode(bytes[offset]);
    const vrChar2 = String.fromCharCode(bytes[offset + 1]);
    const isExplicitVR = /^[A-Z]{2}$/.test(vrChar1 + vrChar2);

    if (isExplicitVR) {
      const vr = vrChar1 + vrChar2;
      offset += 2;
      if (['OB', 'OW', 'OF', 'SQ', 'UT', 'UN'].includes(vr)) {
        offset += 2; // reserved
        elementLen = view.getUint32(offset, true);
        offset += 4;
      } else {
        elementLen = view.getUint16(offset, true);
        offset += 2;
      }
    } else {
      elementLen = view.getUint32(offset, true);
      offset += 4;
    }

    if (elementLen === 0xffffffff) {
      break;
    }

    if (group === 0x0028 && element === 0x0010) {
      rows = elementLen === 2 ? view.getUint16(offset, true) : view.getUint32(offset, true);
    } else if (group === 0x0028 && element === 0x0011) {
      cols = elementLen === 2 ? view.getUint16(offset, true) : view.getUint32(offset, true);
    } else if (group === 0x0028 && element === 0x0100) {
      bitsAllocated = view.getUint16(offset, true);
    } else if (group === 0x7fe0 && element === 0x0010) {
      pixelDataOffset = offset;
      break;
    }

    offset += elementLen;
  }

  if (pixelDataOffset === -1 || rows === 0 || cols === 0) {
    throw new Error(
      `Unable to extract uncompressed pixel data from DICOM "${filename}". Compressed transfer syntax is not supported in client viewer.`
    );
  }

  const totalPixels = rows * cols;
  const voxels = new Float32Array(totalPixels);

  if (bitsAllocated === 8) {
    for (let i = 0; i < totalPixels; i++) {
      voxels[i] = bytes[pixelDataOffset + i];
    }
  } else {
    for (let i = 0; i < totalPixels; i++) {
      voxels[i] = view.getUint16(pixelDataOffset + i * 2, true);
    }
  }

  let minV = Infinity;
  let maxV = -Infinity;
  for (let i = 0; i < totalPixels; i++) {
    if (voxels[i] < minV) minV = voxels[i];
    if (voxels[i] > maxV) maxV = voxels[i];
  }

  const getSliceRgba = (
    _plane: MriPlane,
    _sliceIndex: number,
    _colorMap: 'grayscale' | 'brats-seg' | 'raw-overlay' = 'grayscale'
  ): ParsedVolumeSlice => {
    const rgba = new Uint8ClampedArray(cols * rows * 4);
    const range = maxV - minV || 1;
    for (let i = 0; i < totalPixels; i++) {
      const gray = Math.round(((voxels[i] - minV) / range) * 255);
      const idx = i * 4;
      rgba[idx] = gray;
      rgba[idx + 1] = gray;
      rgba[idx + 2] = gray;
      rgba[idx + 3] = 255;
    }
    return { width: cols, height: rows, data: rgba };
  };

  return {
    filename,
    isNifti: false,
    isSegmentation: false,
    dims: [cols, rows, 1],
    pixDims: [1.0, 1.0, 1.0],
    totalSlices: 1,
    modalityGuess: 'DICOM MRI Slice',
    minIntensity: minV,
    maxIntensity: maxV,
    windowMin: minV,
    windowMax: maxV,
    getSliceRgba,
    getRawSliceIntensity: () => voxels,
    getSliceCountForPlane: () => 1,
  };
}

/**
 * Renders a parsed NIfTI/DICOM volume slice cleanly onto an HTMLCanvasElement
 */
export function renderParsedVolumeToCanvas(
  canvas: HTMLCanvasElement,
  volume: ParsedNiftiVolume,
  plane: MriPlane,
  sliceIndex: number,
  mode: 'original' | 'annotated',
  layerOptions: {
    normal: boolean;
    abnormal: boolean;
    tumor: boolean;
    vessels: boolean;
    uncertain: boolean;
  }
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;

  // Clear canvas with deep black
  ctx.fillStyle = '#01050d';
  ctx.fillRect(0, 0, w, h);

  // 1. Get raw anatomical grayscale slice
  const graySlice = volume.getSliceRgba(plane, sliceIndex, 'grayscale');

  // Draw grayscale image via offscreen canvas
  const offscreen = document.createElement('canvas');
  offscreen.width = graySlice.width;
  offscreen.height = graySlice.height;
  const offCtx = offscreen.getContext('2d');
  if (!offCtx) return;

  const grayImgData = offCtx.createImageData(graySlice.width, graySlice.height);
  grayImgData.data.set(graySlice.data);
  offCtx.putImageData(grayImgData, 0, 0);

  // Calculate centered aspect ratio fitting within canvas
  const scale = Math.min((w - 16) / graySlice.width, (h - 16) / graySlice.height);
  const drawW = Math.round(graySlice.width * scale);
  const drawH = Math.round(graySlice.height * scale);
  const drawX = Math.round((w - drawW) / 2);
  const drawY = Math.round((h - drawH) / 2);

  ctx.imageSmoothingEnabled = false; // keep medical voxels crisp
  ctx.drawImage(offscreen, drawX, drawY, drawW, drawH);

  // 2. If annotated mode
  if (mode === 'annotated') {
    if (volume.isSegmentation) {
      // Overlay Ground Truth BraTS segmentation mask
      const segSlice = volume.getSliceRgba(plane, sliceIndex, 'brats-seg');
      const segOffscreen = document.createElement('canvas');
      segOffscreen.width = segSlice.width;
      segOffscreen.height = segSlice.height;
      const segCtx = segOffscreen.getContext('2d');
      if (segCtx) {
        const segImgData = segCtx.createImageData(segSlice.width, segSlice.height);
        segImgData.data.set(segSlice.data);
        segCtx.putImageData(segImgData, 0, 0);
        ctx.drawImage(segOffscreen, drawX, drawY, drawW, drawH);
      }

      // Draw Ground Truth status badge on canvas
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(drawX + 8, drawY + drawH - 28, drawW - 16, 22);
      ctx.strokeStyle = '#f43f5e';
      ctx.strokeRect(drawX + 8, drawY + drawH - 28, drawW - 16, 22);

      ctx.fillStyle = '#f43f5e';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('GROUND-TRUTH BRA-TS LABELS (NOT AI PREDICTION)', drawX + 14, drawY + drawH - 14);

      // Centroid crosshair if near center of tumor
      if (volume.centroid) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1;
        ctx.strokeRect(w / 2 - 10, h / 2 - 10, 20, 20);
      }
    } else {
      // Structural MRI (e.g. T1c, T2-FLAIR)
      // Requirement 5: "Do not invent AI tumor predictions. Clearly distinguish ground-truth segmentation labels from actual model predictions."
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(drawX + 8, drawY + drawH - 32, drawW - 16, 26);
      ctx.strokeStyle = '#38bdf8';
      ctx.strokeRect(drawX + 8, drawY + drawH - 32, drawW - 16, 26);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(`RAW SCAN: ${volume.modalityGuess.toUpperCase()}`, drawX + 14, drawY + drawH - 18);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '8px monospace';
      ctx.fillText('UNSEGMENTED // NO PREDICTIONS INVENTED', drawX + 14, drawY + drawH - 8);

      // Optional subtle anatomical guide grid without fake lesion circles
      if (layerOptions.vessels) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(w / 2, drawY);
        ctx.lineTo(w / 2, drawY + drawH);
        ctx.moveTo(drawX, h / 2);
        ctx.lineTo(drawX + drawW, h / 2);
        ctx.stroke();
      }
    }
  }
}
