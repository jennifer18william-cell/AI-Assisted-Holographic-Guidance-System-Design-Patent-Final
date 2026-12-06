import React from 'react';
import { AI_ANALYSIS_CONCEPT } from '../data/workflowData';
import { X, Sparkles, ShieldCheck, Database, Cpu, Eye, Navigation, UserCheck } from 'lucide-react';

interface AiAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PILLAR_ICONS = [Database, Cpu, Eye, Navigation, UserCheck];

export const AiAnalysisModal: React.FC<AiAnalysisModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm select-none">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-800/60">
              <Sparkles className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                {AI_ANALYSIS_CONCEPT.title}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {AI_ANALYSIS_CONCEPT.subtitle}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mandatory Disclaimer Callout */}
        <div className="px-6 py-3.5 bg-cyan-950/30 border-b border-cyan-900/50 flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0" />
          <p className="text-xs text-cyan-200 font-medium">
            “{AI_ANALYSIS_CONCEPT.disclaimer}”
          </p>
        </div>

        {/* 5 Pillars Breakdown (Input, Processing, Output, Guidance, Decision) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {AI_ANALYSIS_CONCEPT.pillars.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              const isDecision = pillar.title.toLowerCase().includes('decision');

              return (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border flex flex-col justify-between ${
                    isDecision
                      ? 'bg-emerald-950/20 border-emerald-800/60'
                      : 'bg-slate-950/50 border-slate-800/80'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-slate-400">
                        0{idx + 1}
                      </span>
                      <Icon
                        className={`w-4 h-4 ${
                          isDecision ? 'text-emerald-400' : 'text-cyan-400'
                        }`}
                      />
                    </div>
                    <div className="text-sm font-bold text-white tracking-tight">
                      {pillar.title}
                    </div>
                    <div className="text-[11px] text-cyan-400/90 font-mono">
                      {pillar.subtitle}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed pt-1">
                      {pillar.description}
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-800/80 space-y-1">
                    {pillar.details.map((d, dIdx) => (
                      <div key={dIdx} className="text-[11px] text-slate-400 flex items-start gap-1.5">
                        <span className="text-cyan-400">•</span>
                        <span>{d}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Deep Architectural Narrative */}
          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider mb-1.5">
                Spatial Coordinate Registration
              </h4>
              <p className="text-slate-300 leading-relaxed">
                The AI system unifies the coordinate spaces of the patient operating table, the 3D endoscopic camera, and the 4 robotic arm kinematics into a single synchronized 3D spatial reference frame. Rigid pre-op CT scans are dynamically morphed using intra-operative surface mesh tracking.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider mb-1.5">
                Virtual Fixtures & Safety Boundaries
              </h4>
              <p className="text-slate-300 leading-relaxed">
                Virtual fixture boundaries create haptic resistance corridors preventing the surgeon from accidentally driving instrument tips within 5mm of segmented critical structures (aorta, renal arteries, major nerve trunks), while leaving tool orientation completely free.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
          <span className="font-mono text-[11px]">
            AI ARCHITECTURE REVISION 4.1 // LATENCY BUDGET &lt; 16MS
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors font-medium"
          >
            Close Panel
          </button>
        </div>
      </div>
    </div>
  );
};
