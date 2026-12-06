import React from 'react';
import { HologramLayers } from '../types';
import { Layers, AlertTriangle, Eye, EyeOff } from 'lucide-react';

interface HologramControlsProps {
  active: boolean;
  onToggleActive: () => void;
  activeProjection: 'original' | 'mri';
  onRemoveProjection: () => void;
  layers: HologramLayers;
  onToggleLayer: (layer: keyof HologramLayers) => void;
}

export const HologramControls: React.FC<HologramControlsProps> = ({
  active,
  onToggleActive,
  activeProjection,
  onRemoveProjection,
  layers,
  onToggleLayer,
}) => {
  return (
    <div className="bg-slate-950/85 backdrop-blur-md border border-slate-800 p-3.5 rounded-xl shadow-2xl space-y-3 w-80 select-none">
      {/* Header & Main Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
            Holographic Guidance
          </span>
        </div>

        <button
          onClick={onToggleActive}
          className={`px-3 py-1 text-xs font-bold tracking-wide rounded-md transition-all ${
            active
              ? 'bg-cyan-500 text-slate-950 shadow-[0_0_12px_rgba(6,182,212,0.6)]'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          {active ? 'HOLOGRAM ON' : 'HOLOGRAM OFF'}
        </button>
      </div>

      {active && activeProjection === 'mri' && (
        <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-cyan-950/60 border border-cyan-500/60">
          <span className="text-[10px] font-mono font-bold text-cyan-300 uppercase tracking-wider">
            MRI PROJECTION ACTIVE
          </span>
          <button
            onClick={onRemoveProjection}
            className="px-2.5 py-1 text-[11px] font-bold rounded bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors shadow-sm shrink-0"
            title="Restore original engineering interface on the holographic monitor"
          >
            Remove Projection
          </button>
        </div>
      )}

      {active && (
        <>
          {/* Layer toggles & Legend */}
          <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
            <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1">
              Active Holographic Layers
            </div>

            {/* Layer 1: Anatomy */}
            <button
              onClick={() => onToggleLayer('anatomy')}
              className={`w-full px-2.5 py-1.5 rounded flex items-center justify-between text-xs transition-colors ${
                layers.anatomy ? 'bg-slate-900/90 text-slate-200' : 'text-slate-500 bg-slate-950/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#38bdf8]" />
                <span className="font-medium">ANATOMY</span>
              </div>
              {layers.anatomy ? <Eye className="w-3.5 h-3.5 text-cyan-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-600" />}
            </button>

            {/* Layer 2: Target Region */}
            <button
              onClick={() => onToggleLayer('targetRegion')}
              className={`w-full px-2.5 py-1.5 rounded flex items-center justify-between text-xs transition-colors ${
                layers.targetRegion ? 'bg-slate-900/90 text-slate-200' : 'text-slate-500 bg-slate-950/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_6px_#ef4444]" />
                <span className="font-medium">BRAIN TUMOR (TARGET)</span>
              </div>
              {layers.targetRegion ? <Eye className="w-3.5 h-3.5 text-red-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-600" />}
            </button>

            {/* Layer 3: Critical Structures */}
            <button
              onClick={() => onToggleLayer('criticalStructures')}
              className={`w-full px-2.5 py-1.5 rounded flex items-center justify-between text-xs transition-colors ${
                layers.criticalStructures ? 'bg-slate-900/90 text-slate-200' : 'text-slate-500 bg-slate-950/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#00e5ff]" />
                <span className="font-medium">CRITICAL STRUCTURES</span>
              </div>
              {layers.criticalStructures ? <Eye className="w-3.5 h-3.5 text-cyan-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-600" />}
            </button>

            {/* Layer 4: Risk Zone */}
            <button
              onClick={() => onToggleLayer('riskZone')}
              className={`w-full px-2.5 py-1.5 rounded flex items-center justify-between text-xs transition-colors ${
                layers.riskZone ? 'bg-slate-900/90 text-slate-200' : 'text-slate-500 bg-slate-950/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_6px_#fbbf24]" />
                <span className="font-medium">SURGICAL TARGET ZONE</span>
              </div>
              {layers.riskZone ? <Eye className="w-3.5 h-3.5 text-amber-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-600" />}
            </button>

            {/* Layer 5: Suggested Pathway */}
            <button
              onClick={() => onToggleLayer('suggestedPathway')}
              className={`w-full px-2.5 py-1.5 rounded flex items-center justify-between text-xs transition-colors ${
                layers.suggestedPathway ? 'bg-slate-900/90 text-slate-200' : 'text-slate-500 bg-slate-950/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#10b981]" />
                <span className="font-medium">SAFE TRAJECTORY PATH</span>
              </div>
              {layers.suggestedPathway ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-600" />}
            </button>

            {/* Layer 6: Target Reticle & Marker */}
            <button
              onClick={() => onToggleLayer('targetMarker')}
              className={`w-full px-2.5 py-1.5 rounded flex items-center justify-between text-xs transition-colors ${
                layers.targetMarker !== false ? 'bg-slate-900/90 text-slate-200' : 'text-slate-500 bg-slate-950/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-pink-500 shadow-[0_0_6px_#ec4899]" />
                <span className="font-medium">STEREOTACTIC TARGET</span>
              </div>
              {layers.targetMarker !== false ? <Eye className="w-3.5 h-3.5 text-pink-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-600" />}
            </button>

            {/* Layer 7: Anatomical Reference Lines */}
            <button
              onClick={() => onToggleLayer('referenceLines')}
              className={`w-full px-2.5 py-1.5 rounded flex items-center justify-between text-xs transition-colors ${
                layers.referenceLines !== false ? 'bg-slate-900/90 text-slate-200' : 'text-slate-500 bg-slate-950/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#06b6d4]" />
                <span className="font-medium">AC-PC REFERENCE LINES</span>
              </div>
              {layers.referenceLines !== false ? <Eye className="w-3.5 h-3.5 text-cyan-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-600" />}
            </button>
          </div>

          {/* Mandatory verification disclaimer */}
          <div className="p-2.5 bg-rose-950/30 border border-rose-900/60 rounded-md">
            <div className="flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-[11px] font-bold text-rose-300 font-mono leading-tight">
                  AI-SUGGESTED PATHWAY — REQUIRES SURGEON VERIFICATION
                </div>
                <div className="text-[10px] text-slate-400 mt-1 leading-snug">
                  Conceptual trajectory calculation only. The surgeon retains total authority to approve or abort.
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
