import React, { useState } from 'react';
import { 
  GitCommit, 
  ChevronRight, 
  ChevronDown, 
  Clock, 
  CheckCircle2, 
  Loader2, 
  AlertCircle,
  Code2,
  FileText,
  Share2
} from 'lucide-react';
import { AGENTS } from '../agents';

export default function LiveTreeViewer({ steps = [], taskInfo = null, onSelectArtifact }) {
  const [expandedSteps, setExpandedSteps] = useState({});

  const toggleExpand = (stepId) => {
    setExpandedSteps(prev => ({
      ...prev,
      [stepId]: !prev[stepId]
    }));
  };

  if (!steps || steps.length === 0) {
    return (
      <div className="bg-[#0f172a]/70 border border-gray-800 rounded-2xl p-6 text-center text-gray-400">
        <GitCommit className="w-8 h-8 mx-auto mb-2 text-gray-600" />
        <h3 className="text-sm font-semibold text-gray-300">Stablo Aktivnosti je Prazno</h3>
        <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
          Pokrenite zadatak iznad i ovde ćete u realnom vremenu gledati kako agenti planiraju, generišu kod i evidentiraju svaki svoj korak.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#0f172a]/90 border border-gray-800 rounded-2xl p-4 sm:p-5 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <GitCommit className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm sm:text-base font-bold text-gray-200">
            STABLO KORAKA U REALNOM VREMENU (LIVE GIT TREE)
          </h2>
        </div>
        {taskInfo && (
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-gray-800 border border-gray-700 text-gray-300">
            Projekat: {taskInfo.projectName}
          </span>
        )}
      </div>

      {/* Steps List */}
      <div className="space-y-3 font-sans">
        {steps.map((step, idx) => {
          const agent = AGENTS[step.agentId] || { name: 'Agent', color: '#3B82F6' };
          const isExpanded = expandedSteps[step.id] !== false; // Default expanded
          const isDone = step.status === 'done';
          const isRunning = step.status === 'running';

          return (
            <div 
              key={step.id || idx}
              className="border border-gray-800/80 rounded-xl bg-[#131d33]/50 overflow-hidden transition-all"
            >
              {/* Step Header */}
              <div 
                onClick={() => toggleExpand(step.id)}
                className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-800/30 transition select-none"
              >
                <div className="flex items-center gap-2.5">
                  <button className="text-gray-400 hover:text-white">
                    {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>

                  {/* Agent Badge */}
                  <span 
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full border"
                    style={{
                      backgroundColor: `${agent.color}15`,
                      borderColor: `${agent.color}40`,
                      color: agent.color
                    }}
                  >
                    {agent.name}
                  </span>

                  <span className="text-xs sm:text-sm font-medium text-gray-200 truncate max-w-[200px] sm:max-w-md">
                    {step.title}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="text-gray-500 text-[11px] hidden sm:inline">
                    {step.timestamp}
                  </span>
                  {isRunning && (
                    <span className="flex items-center gap-1 text-amber-400 text-[11px]">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>U toku</span>
                    </span>
                  )}
                  {isDone && (
                    <span className="flex items-center gap-1 text-emerald-400 text-[11px]">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Završeno</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Step Body (Expanded) */}
              {isExpanded && (
                <div className="p-3.5 pt-0 border-t border-gray-800/60 text-xs sm:text-sm text-gray-300 space-y-2.5">
                  {step.thought && (
                    <div className="bg-gray-900/60 p-2.5 rounded-lg border border-gray-800 text-gray-400 font-mono text-xs">
                      <span className="text-blue-400 font-bold block mb-1">🧠 Tok Rasuđivanja:</span>
                      <p className="whitespace-pre-wrap">{step.thought}</p>
                    </div>
                  )}

                  {step.output && (
                    <div className="bg-[#0b0f19] p-3 rounded-lg border border-gray-800 font-sans leading-relaxed text-gray-200">
                      <div className="whitespace-pre-wrap">{step.output}</div>
                    </div>
                  )}

                  {/* Quick Action to view code snippet if present */}
                  {step.codeSnippet && (
                    <div className="flex items-center justify-between pt-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectArtifact({
                            title: step.codeTitle || `${agent.name} Rezultat`,
                            code: step.codeSnippet,
                            language: step.codeLanguage || 'kotlin'
                          });
                        }}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 text-xs font-mono transition"
                      >
                        <Code2 className="w-3.5 h-3.5" />
                        <span>Otvori Kod u Editoru</span>
                      </button>

                      <span className="text-[11px] text-gray-500 font-mono">
                        Evidentirano u stablu projekta
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
