import React from 'react';
import { 
  Briefcase, 
  Smartphone, 
  Globe, 
  Video, 
  Cpu, 
  CheckSquare,
  Zap,
  GitBranch,
  Sparkles,
  Loader2,
  CheckCircle2,
  Clock,
  Radio,
  Sliders,
  ShieldAlert,
  Lock,
  Terminal,
  Activity
} from 'lucide-react';
import { AGENTS } from '../agents';

const ICON_MAP = {
  Briefcase,
  Smartphone,
  Globe,
  Video,
  Cpu,
  CheckSquare,
  Zap,
  GitBranch
};

export default function OfficeFloor({
  agentStates = {},
  selectedAgentId,
  onSelectAgent,
  powerMode = 'AUTO',
  scarcityMode
}) {
  const agentList = Object.values(AGENTS);

  return (
    <div className="relative bg-[#050812] border border-amber-500/30 rounded-2xl p-4 sm:p-6 shadow-2xl shadow-amber-500/5 overflow-hidden">

      {/* Background Cyberpunk Grid Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-30 pointer-events-none" />

      {/* Floor Command Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-gray-800/80">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold text-amber-400 font-mono tracking-wider flex items-center gap-2 uppercase">
            <span>🕹️ CYBER-COCKPIT RADNE STANICE AGENATA</span>
            <span className="text-xs font-normal text-gray-400">({agentList.length} Izolovanih Panela)</span>
          </h2>
          <p className="text-xs text-gray-500 font-mono">
            Bukowski Pane Isolation • Kliknite na kapsulu agenta za otvaranje Live Inspector-a
          </p>
        </div>

        {/* Legend for Status Rings */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-gray-400 bg-[#0c1322] px-3.5 py-1.5 rounded-xl border border-gray-800">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400" />
            <span>🟢 Pripravan</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
            <span>🟡 Kucka Kod</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <span>🔵 Planira</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-bounce" />
            <span>🔴 Čeka Marka</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-gray-500" />
            <span>⚪ Pauza (Manual)</span>
          </div>
        </div>
      </div>

      {/* 2D Holographic Workstations Grid */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {agentList.map((agent) => {
          const IconComponent = ICON_MAP[agent.icon] || Briefcase;
          const state = agentStates[agent.id] || { status: 'idle', currentAction: 'Čeka zadatak...' };
          const isSelected = selectedAgentId === agent.id;

          // Status Ring Style Calculation
          let ringBorder = 'border-emerald-500/40 shadow-emerald-500/10';
          let ringDot = 'bg-emerald-400 shadow-emerald-400';
          let statusText = 'Pripravan';
          let statusColor = 'text-emerald-400 bg-emerald-950/60 border-emerald-700/60';

          if (powerMode === 'MANUAL' && state.status !== 'working') {
            ringBorder = 'border-amber-700/60 opacity-80';
            ringDot = 'bg-amber-500';
            statusText = 'Strogi Ručni Režim';
            statusColor = 'text-amber-300 bg-amber-950/80 border-amber-600/80';
          } else if (state.status === 'working') {
            ringBorder = 'border-amber-500/80 shadow-amber-500/30 animate-pulse';
            ringDot = 'bg-amber-400 shadow-amber-400 animate-ping';
            statusText = 'Kucka Kod';
            statusColor = 'text-amber-300 bg-amber-950/80 border-amber-500/80';
          } else if (state.status === 'thinking') {
            ringBorder = 'border-cyan-500/80 shadow-cyan-500/30';
            ringDot = 'bg-cyan-400 shadow-cyan-400 animate-pulse';
            statusText = 'Planira';
            statusColor = 'text-cyan-300 bg-cyan-950/80 border-cyan-500/80';
          } else if (state.status === 'awaiting_input') {
            ringBorder = 'border-red-500 shadow-red-500/40 animate-bounce';
            ringDot = 'bg-red-500 shadow-red-500';
            statusText = 'POZIV ZA MARKA';
            statusColor = 'text-red-300 bg-red-950/90 border-red-500';
          }

          return (
            <div
              key={agent.id}
              onClick={() => onSelectAgent(agent.id)}
              className={`relative cursor-pointer rounded-2xl p-4 border transition-all duration-300 group ${
                isSelected 
                  ? 'border-amber-400 bg-[#0c1322] ring-2 ring-amber-500/50 shadow-xl shadow-amber-500/10'
                  : 'border-gray-800/90 bg-[#090e1c]/90 hover:border-amber-500/40 hover:bg-[#0c1322]'
              }`}
            >
              {/* Outer Glow Ring Indicator */}
              <div className={`absolute -inset-[1px] rounded-2xl border ${ringBorder} pointer-events-none transition-all`} />

              {/* Top Bar: Icon, Name, Status Badge */}
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center border shadow-md transition group-hover:scale-105"
                    style={{ 
                      backgroundColor: `${agent.color}15`, 
                      borderColor: `${agent.color}50`,
                      color: agent.color 
                    }}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-gray-100 font-mono tracking-wide flex items-center gap-1.5">
                      {agent.name}
                    </h3>
                    <p className="text-[11px] text-gray-400 font-mono">
                      {agent.tag}
                    </p>
                  </div>
                </div>

                {/* Status Badge */}
                <div className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono border ${statusColor}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${ringDot}`} />
                  <span>{statusText}</span>
                </div>
              </div>

              {/* CRT/OLED Micro-Ticker Neural Thought Stream Line */}
              <div className="mt-3 pt-2.5 border-t border-gray-800/80">
                <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Radio className="w-3 h-3 text-amber-400 animate-pulse" />
                    <span>OLED Displej Misli:</span>
                  </div>
                  <span className="text-[9px] text-gray-500 font-mono">
                    {powerMode === 'MANUAL' ? '🔒 MANUAL' : '⚡ AUTO'}
                  </span>
                </div>
                <div className="bg-[#03050d] p-2.5 rounded-lg border border-gray-800 text-[11px] font-mono text-amber-300/90 truncate shadow-inner">
                  {state.currentAction || state.last_thought || 'Kapsula u pripravnosti...'}
                </div>
              </div>

              {/* Desk Position & Project Context */}
              <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-gray-400">
                <span className="flex items-center gap-1">
                  <Terminal className="w-3 h-3 text-blue-400" />
                  <span>{agent.desk ? agent.desk.split('—')[0] : 'Sto'}</span>
                </span>
                <span className="text-amber-400 font-bold">
                  Pogon: {state.motor || agent.motor || 'agy.exe'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
