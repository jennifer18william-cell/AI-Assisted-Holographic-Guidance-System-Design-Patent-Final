import React from 'react';
import { X, MousePointer, Touchpad, FolderCheck, BookOpen, Layers } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm select-none">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold text-white tracking-tight">
              INTERACTION GUIDE & 3D MODEL SPECIFICATIONS
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-slate-300">
          {/* Interaction controls */}
          <div>
            <h3 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider mb-3">
              1. 3D Viewport Navigation Controls
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-slate-100 font-semibold">
                  <MousePointer className="w-4 h-4 text-cyan-400" />
                  Mouse & Trackpad
                </div>
                <ul className="space-y-1 text-slate-400 text-[11px]">
                  <li>• <strong className="text-slate-200">Left Click + Drag:</strong> 360° orbital rotation</li>
                  <li>• <strong className="text-slate-200">Scroll Wheel:</strong> Smooth zoom in / zoom out</li>
                  <li>• <strong className="text-slate-200">Right Click + Drag:</strong> Camera panning</li>
                  <li>• <strong className="text-slate-200">Left Click on Mesh:</strong> Select component and view specs</li>
                </ul>
              </div>

              <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-slate-100 font-semibold">
                  <Touchpad className="w-4 h-4 text-cyan-400" />
                  Touchscreen / Mobile
                </div>
                <ul className="space-y-1 text-slate-400 text-[11px]">
                  <li>• <strong className="text-slate-200">One-Finger Drag:</strong> 360° orbital rotation</li>
                  <li>• <strong className="text-slate-200">Pinch In / Out:</strong> Dynamic camera zoom</li>
                  <li>• <strong className="text-slate-200">Two-Finger Drag:</strong> Panning</li>
                  <li>• <strong className="text-slate-200">Tap Mesh:</strong> Select & inspect subsystem</li>
                </ul>
              </div>
            </div>
          </div>

          {/* GLB instructions */}
          <div>
            <h3 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider mb-3">
              2. Integrating Your GLB / GLTF 3D Model
            </h3>
            <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-white font-medium">
                <FolderCheck className="w-4 h-4 text-emerald-400" />
                Automatic Replacement Path
              </div>
              <p className="leading-relaxed">
                Place your exported 3D model in the public folder as:
              </p>
              <code className="block p-2 bg-slate-900 rounded border border-slate-800 font-mono text-cyan-300 text-xs">
                public/models/surgical_robot.glb
              </code>
              <p className="leading-relaxed text-slate-400">
                When you reload the page, the application automatically loads your GLB file. If not found, the procedural CAED engineering suite is rendered seamlessly with operating table, 4 articulated arms, instruments, 3D endoscope camera, holographic display, surgeon console, and AI tower.
              </p>
              <p className="leading-relaxed text-slate-400">
                You can also click the <strong className="text-cyan-300">“Load GLB”</strong> button on the bottom control bar to drag-and-drop or select any <code className="text-cyan-300">.glb</code> file directly from your computer for instant live testing!
              </p>
            </div>
          </div>

          {/* CAED project tips */}
          <div>
            <h3 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider mb-3">
              3. CAED Presentation Highlights for Judges
            </h3>
            <div className="p-4 bg-cyan-950/20 rounded-xl border border-cyan-900/40 space-y-2">
              <div className="flex items-center gap-2 text-cyan-300 font-medium">
                <Layers className="w-4 h-4 text-cyan-400" />
                Key Evaluation Elements
              </div>
              <ul className="space-y-1.5 text-slate-300 text-[11px]">
                <li>• <strong className="text-white">Exploded View:</strong> Visualizes the mechanical separation of the 4 kinematic arms, trocar cannula instruments, operating table, and overhead boom.</li>
                <li>• <strong className="text-white">Engineering CAED Mode:</strong> Exposes joint rotation coordinate triads and kinematic spatial alignments.</li>
                <li>• <strong className="text-white">Holographic Guidance:</strong> Demonstrates real-time 3D registration of target resection margins, critical arterial exclusion zones, and verified motion paths.</li>
                <li>• <strong className="text-white">Human-in-the-Loop Gatekeeping:</strong> Emphasizes surgeon verification prior to any robotic motion, conforming to medical robotics safety standards.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors font-medium text-xs"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
