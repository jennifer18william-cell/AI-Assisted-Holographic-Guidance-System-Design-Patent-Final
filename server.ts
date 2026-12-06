import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '120mb' }));

  // API 1: Model Server Health & Status Check
  app.get('/api/models/status', async (_req, res) => {
    try {
      // Check if a local PyTorch / MONAI inference server is active on port 5000
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1200);

      const response = await fetch('http://127.0.0.1:5000/health', {
        method: 'GET',
        signal: controller.signal,
      }).catch(() => null);

      clearTimeout(timeoutId);

      if (response && response.ok) {
        const data = await response.json();
        return res.json({
          ready: true,
          modelName: data.model || 'MONAI SegResNet (BraTS 2023)',
          version: data.version || '1.0.0',
          engine: data.device ? `PyTorch / MONAI (${data.device})` : 'PyTorch / MONAI',
          latencyMs: data.latencyMs || 420,
        });
      }
    } catch {
      // Backend offline
    }

    res.json({
      ready: false,
      modelName: 'MONAI / nnU-Net Brain Tumor Segmentation Service',
      version: 'Unavailable (Offline)',
      engine: 'PyTorch / MONAI',
      instructions:
        'Local deep learning inference server is offline on http://127.0.0.1:5000. In accordance with clinical safety guidelines, AI tumor predictions are not fabricated. To enable live neural network segmentation: 1) Run `python model_service.py` on port 5000. Alternatively, upload a BraTS ground-truth mask (*-seg.nii.gz) for clinical reference.',
    });
  });

  // API 2: Model Inference Execution
  app.post('/api/models/segment', async (req, res) => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch('http://127.0.0.1:5000/segment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req.body),
        signal: controller.signal,
      }).catch(() => null);

      clearTimeout(timeoutId);

      if (response && response.ok) {
        const data = await response.json();
        return res.json(data);
      }
    } catch (err: any) {
      console.warn('Backend inference call failed:', err);
    }

    // Explicit error: Do NOT fabricate fake tumor predictions
    res.status(503).json({
      error: 'SEGMENTATION_BACKEND_UNAVAILABLE',
      message:
        'No active deep learning model server connected on http://127.0.0.1:5000. In accordance with clinical safety guidelines, AI tumor predictions are not fabricated. Please launch the inference service or upload a BraTS ground-truth mask (*-seg.nii.gz).',
    });
  });

  // Mount Vite in dev mode
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[FullStack] AI-Assisted MRI Guidance Server listening on port ${PORT}`);
  });
}

startServer();
