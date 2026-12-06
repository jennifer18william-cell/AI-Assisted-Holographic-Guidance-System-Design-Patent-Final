/**
 * Persistent Case Storage for Brain MRI Analysis
 *
 * Uses browser IndexedDB to safely store large binary MRI volumes (.nii, .nii.gz, .dcm),
 * segmentation output masks, case metadata, stage history, and clinical reports.
 * Survives page reloads, browser restarts, and respects the browser storage quotas without
 * blowing up localStorage (which has a strict 5MB string limit).
 */

export interface SavedCaseMetadata {
  id: string;
  patientId: string;
  caseName: string;
  originalFileName: string;
  originalFileSize: number;
  uploadedAt: string;
  modality: string;
  dims: [number, number, number];
  pixDims: [number, number, number];
  totalSlices: number;
  hasSegmentation: boolean;
  segmentationSource: 'ground-truth' | 'ai-model' | 'none';
  modelVersion?: string;
  completedStages: number[];
  stageStatuses: Record<number, 'pending' | 'running' | 'completed' | 'failed'>;
  tissueStats?: {
    normalTissueRatio: number;
    abnormalTissueRatio: number;
    csfVentriclesRatio: number;
    uncertainMarginRatio: number;
  };
  targetCoords?: {
    xMm: number;
    yMm: number;
    zMm: number;
    estimatedVolumeCm3: number;
    proximityToCorticospinalTractMm: number;
    midlineShiftMm: number;
  };
  clinicianReviewStatus: 'PENDING CLINICIAN VERIFICATION' | 'CLINICIAN VERIFIED' | 'REVISE BOUNDARIES';
  clinicianNotes: string;
}

export interface SavedCaseRecord extends SavedCaseMetadata {
  originalFileBuffer: ArrayBuffer;
  segmentationBuffer?: ArrayBuffer;
  reportJson?: string;
}

const DB_NAME = 'NeurosurgeryHoloGuidanceDB';
const DB_VERSION = 1;
const STORE_CASES = 'mri_cases';
const STORE_META = 'cases_metadata';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_CASES)) {
        db.createObjectStore(STORE_CASES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Saves a full case with binary MRI volume and segmentation buffer
 */
export async function saveMriCase(record: SavedCaseRecord): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_CASES, STORE_META], 'readwrite');
    tx.onerror = () => reject(tx.error);
    tx.oncomplete = () => resolve();

    // Store binary record
    const casesStore = tx.objectStore(STORE_CASES);
    casesStore.put(record);

    // Store lightweight metadata for fast list retrieval without loading binary payloads
    const metaStore = tx.objectStore(STORE_META);
    const { originalFileBuffer, segmentationBuffer, ...metadata } = record;
    metaStore.put(metadata);
  });
}

/**
 * Retrieves all saved cases metadata for case history
 */
export async function getAllSavedCases(): Promise<SavedCaseMetadata[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_META, 'readonly');
    const store = tx.objectStore(STORE_META);
    const request = store.getAll();

    request.onsuccess = () => {
      const results: SavedCaseMetadata[] = request.result || [];
      // Sort newest first
      results.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
      resolve(results);
    };
    request.onerror = () => reject(request.error);
  });
}

/**
 * Loads a full case including binary ArrayBuffer
 */
export async function getSavedCaseById(id: string): Promise<SavedCaseRecord | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_CASES, 'readonly');
    const store = tx.objectStore(STORE_CASES);
    const request = store.get(id);

    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Deletes a case from persistent storage
 */
export async function deleteSavedCase(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_CASES, STORE_META], 'readwrite');
    tx.onerror = () => reject(tx.error);
    tx.oncomplete = () => resolve();

    tx.objectStore(STORE_CASES).delete(id);
    tx.objectStore(STORE_META).delete(id);
  });
}
