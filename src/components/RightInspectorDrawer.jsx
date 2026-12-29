import React, { useState } from 'react';
import {
  X,
  Terminal,
  FileText,
  Cpu,
  CheckCircle2,
  Sparkles,
  Activity,
  FolderOpen,
  Copy,
  Clock
} from 'lucide-react';
import { AGENTS } from '../agents';

export default function RightInspectorDrawer({ isOpen, onClose, agentId, agentState = {} }) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'terminal' | 'checkpoint'

  if (!isOpen || !agentId) return null;

  const agent = AGENTS[agentId] || { name: agentId, role: 'Specijalista', icon: 'Cpu', color: '#3b82f6' };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-[#0a0f1d] border-l border-cyan-500/30 text-gray-200 h-full flex flex-col shadow-2xl shadow-cyan-500/10">

        {/* Header */}
        <div className="p-4 border-b border-gray-800 bg-[#0d1424] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg border flex items-center justify-center font-bold"
              style={{ backgroundColor: `${agent.color}20`, borderColor: `${agent.color}50`, color: agent.color }}
            >
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-100 flex items-center gap-1.5">
                {agent.name}
              </h2>
              <p className="text-[11px] text-gray-400 font-mono">
                {agent.role}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-800 bg-[#070b14] px-2 pt-2 gap-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex-1 py-2 text-xs font-mono font-medium rounded-t-lg transition flex items-center justify-center gap-1.5 ${
              activeTab === 'overview'
                ? 'bg-[#0a0f1d] text-cyan-400 border-t-2 border-cyan-500'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Pregled
          </button>
          <button
            onClick={() => setActiveTab('terminal')}
            className={`flex-1 py-2 text-xs font-mono font-medium rounded-t-lg transition flex items-center justify-center gap-1.5 ${
              activeTab === 'terminal'
                ? 'bg-[#0a0f1d] text-cyan-400 border-t-2 border-cyan-500'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            Live Log
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs">
          {activeTab === 'overview' && (
            <>
              <div className="rounded-xl p-3.5 bg-[#0d1424] border border-gray-800 space-y-2">
                <div className="text-[11px] text-gray-400 uppercase tracking-wider">Trenutno Stanje</div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Status radne stanice:</span>
                  <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-700/60 uppercase">
                    {agentState.status || 'pripravan'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Izvršni motor:</span>
                  <span className="text-amber-400">agy.exe (CLI)</span>
                </div>
              </div>

              <div className="rounded-xl p-3.5 bg-[#0d1424] border border-gray-800 space-y-2">
                <div className="text-[11px] text-gray-400 uppercase tracking-wider">Misao u Realnom Vremenu</div>
                <p className="text-gray-300 leading-relaxed font-sans text-xs bg-[#070b14] p-2.5 rounded-lg border border-gray-800">
                  {agentState.currentAction || agentState.last_thought || 'Agent je spreman i čeka zadatak...'}
                </p>
              </div>
            </>
          )}

          {activeTab === 'terminal' && (
            <div className="bg-[#050811] p-3 rounded-xl border border-gray-800 font-mono text-[11px] text-gray-300 leading-relaxed space-y-1">
              <div className="text-gray-500">--- LIVE CLI LOG STREAM ---</div>
              <div className="text-emerald-400">$ agy --agent {agentId} --status ready</div>
              <div className="text-cyan-400">[SYSTEM] Konekcija sa Python Bridge 5050 uspostavljena.</div>
              <div className="text-gray-400">[LOG] Svi resursi učitani za {agent.name}.</div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-gray-800 bg-[#070b14] text-[11px] font-mono text-gray-400 flex items-center justify-between">
          <span>LIVE AGENT INSPECTOR</span>
          <span className="text-cyan-400">ID: {agentId}</span>
        </div>
      </div>
    </div>
  );
}
