import React, { useState } from 'react';
import { WORKFLOW_STEPS } from '../data/workflowData';
import { WorkflowStep } from '../types';
import { X, ArrowDown, CheckCircle2, ShieldAlert, Cpu, Sparkles } from 'lucide-react';

interface WorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WorkflowModal: React.FC<WorkflowModalProps> = ({ isOpen, onClose }) => {
  const [selectedStep, setSelectedStep] = useState<WorkflowStep>(WORKFLOW_STEPS[5]); // Default to AI-suggested pathway

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm select-none">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <h2 className="text-base font-bold text-white tracking-tight">
                AI-ASSISTED SURGICAL GUIDANCE WORKFLOW
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              End-to-End Conceptual Engineering Pipeline (8 Verification Stages)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Grid: Left Timeline, Right Details */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left: Sequential Pipeline Flow */}
          <div className="md:col-span-5 space-y-2">
            <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2">
              Sequential Process Sequence
            </div>

            {WORKFLOW_STEPS.map((step, idx) => {
              const isSelected = selectedStep.id === step.id;
              const isSurgeonStep = step.status === 'surgeon-verified';
              const isAiStep = step.status === 'ai-assisted';

              return (
                <React.Fragment key={step.id}>
                  <button
                    onClick={() => setSelectedStep(step)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-slate-800/90 border-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.25)]'
                        : 'bg-slate-950/50 border-slate-800/80 hover:bg-slate-800/50 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                          isSelected
                            ? 'bg-cyan-500 text-slate-950'
                            : isSurgeonStep
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-700'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {step.id}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-100">
                          {step.title}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {step.phase}
                        </div>
                      </div>
                    </div>

                    <div className="text-[10px] font-mono">
                      {isSurgeonStep ? (
                        <span className="text-emerald-400">HUMAN GATE</span>
                      ) : isAiStep ? (
                        <span className="text-cyan-400">AI MODEL</span>
                      ) : (
                        <span className="text-slate-500">SYSTEM</span>
                      )}
                    </div>
                  </button>

                  {idx < WORKFLOW_STEPS.length - 1 && (
                    <div className="flex justify-center py-0.5">
                      <ArrowDown className="w-3.5 h-3.5 text-slate-600" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Right: Step Technical Detail Panel */}
          <div className="md:col-span-7 space-y-4 bg-slate-950/60 p-5 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-cyan-400">
                  STAGE {selectedStep.id} OF 8 · {selectedStep.phase}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded text-[11px] font-mono uppercase font-semibold ${
                    selectedStep.status === 'surgeon-verified'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                  }`}
                >
                  {selectedStep.status}
                </span>
              </div>

              <h3 className="text-lg font-bold text-white tracking-tight">
                {selectedStep.title}
              </h3>

              <div className="p-3.5 bg-slate-900/90 rounded-xl border border-slate-800">
                <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                  Functional Description
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {selectedStep.description}
                </p>
              </div>

              <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-800">
                <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" />
                  CAED & Computational Role
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedStep.caedRole}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-800">
                  <div className="text-[10px] font-mono text-slate-500 uppercase mb-1">
                    System Inputs
                  </div>
                  <div className="text-slate-300 leading-snug font-mono text-[11px]">
                    {selectedStep.inputs}
                  </div>
                </div>

                <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-800">
                  <div className="text-[10px] font-mono text-slate-500 uppercase mb-1">
                    System Outputs
                  </div>
                  <div className="text-cyan-300 leading-snug font-mono text-[11px]">
                    {selectedStep.outputs}
                  </div>
                </div>
              </div>
            </div>

            {/* Stage Clinical Reminder */}
            <div className="mt-4 p-3 bg-amber-950/20 border border-amber-900/50 rounded-xl flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-[11px] text-slate-300 leading-snug">
                <strong className="text-amber-300">Engineering Rule:</strong> The suggested trajectory never executes autonomously. Closed-loop motion scaling requires physical surgeon clutch validation.
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
          <span className="font-mono text-[11px]">
            CAED ENGINEERING PIPELINE // ACTIVE REVISION 3.4
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors font-medium"
          >
            Close Workflow
          </button>
        </div>
      </div>
    </div>
  );
};
