import React, { useState } from 'react';
import {
  Crown,
  Cpu,
  Smartphone,
  Globe,
  Video,
  Briefcase,
  CheckSquare,
  Terminal,
  Zap,
  Activity,
  Move,
  Coffee,
  Server
} from 'lucide-react';
import { AGENTS } from '../agents';

const ICON_MAP = {
  Briefcase,
  Smartphone,
  Globe,
  Video,
  Cpu,
  CheckSquare
};

export default function IsometricOfficeCanvas({
  agentStates = {},
  selectedAgentId,
  onSelectAgent,
  powerMode = 'AUTO',
  onReassignDesk
}) {
  // Desk assignment mapping (agentId -> zone/desk)
  const [deskAssignments, setDeskAssignments] = useState({
    pm: { zone: 'executive', label: 'Kancelarija Zamenika Šefa' },
    connector: { zone: 'integration', label: 'Bata Munja (Integracije & MCP)' },
    android: { zone: 'dev1', label: 'Android Studio Specijalista' },
    web: { zone: 'dev2', label: 'Web & Portfolio Specijalista' },
    gh_worker: { zone: 'dev3', label: 'GitHub Cloud Worker' },
    qa: { zone: 'dev4', label: 'QA & Security Reviewer' },
    youtube: { zone: 'media1', label: 'YouTube Strategist' },
    mechanic: { zone: 'media2', label: 'Mechanical CAD Engineer' }
  });

  const [draggedAgentId, setDraggedAgentId] = useState(null);

  const handleDragStart = (e, agentId) => {
    setDraggedAgentId(agentId);
    e.dataTransfer.setData('text/plain', agentId);
  };

  const handleDrop = (e, targetZone) => {
    e.preventDefault();
    if (!draggedAgentId) return;

    setDeskAssignments(prev => ({
      ...prev,
      [draggedAgentId]: { ...prev[draggedAgentId], zone: targetZone, label: `Zona: ${targetZone.toUpperCase()}` }
    }));
    setDraggedAgentId(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  // Status metrics calculation
  const agentList = Object.values(AGENTS);
  let countWorking = 0;
  let countAwaiting = 0;
  let countIdle = 0;

  agentList.forEach(agent => {
    const st = agentStates[agent.id]?.status;
    if (st === 'working' || st === 'thinking') countWorking++;
    else if (st === 'awaiting_input') countAwaiting++;
    else countIdle++;
  });

  return (
    <div className="relative bg-[#040710] border border-amber-500/40 rounded-3xl p-5 sm:p-7 shadow-2xl shadow-amber-500/10 overflow-hidden font-mono">

      {/* Cyberpunk Grid & Glow Background */}
      <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Metrics Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-800">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-amber-400 tracking-wider flex items-center gap-2 uppercase">
            <span>🏢 AI VIRTURELNA KANCELARIJA (2.5D ISOMETRIC ENGINE)</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
              PROJEKTI v5.0 LIVE
            </span>
          </h2>
          <p className="text-xs text-gray-400">
            Bukowski Process PTY Isolation • Prevucite (Drag & Drop) agente sa stola na sto ili u Lounge zonu
          </p>
        </div>

        {/* Live Counters */}
        <div className="flex flex-wrap items-center gap-3 text-xs bg-[#0b1324] px-4 py-2 rounded-2xl border border-gray-800 shadow-inner">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-bold">{countWorking} radi</span>
          </div>
          <span className="text-gray-700">|</span>
          <div className="flex items-center gap-1.5 text-amber-400">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
            <span className="font-bold">{countAwaiting} treba te</span>
          </div>
          <span className="text-gray-700">|</span>
          <div className="flex items-center gap-1.5 text-gray-300">
            <span className="w-2.5 h-2.5 rounded-full bg-gray-500" />
            <span className="font-bold">{countIdle} slobodan</span>
          </div>
        </div>
      </div>

      {/* 2.5D Isometric Office Floor Layout */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Zone 1: Executive Suite (Mark House & Zamenik) */}
        <div
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, 'executive')}
          className="bg-[#080e1c]/90 border border-amber-500/40 rounded-2xl p-4 shadow-xl relative overflow-hidden flex flex-col justify-between"
        >
          <div className="absolute top-2 right-2 text-[10px] text-amber-400/60 uppercase tracking-widest font-bold">
            Master Suite
          </div>
          <div className="flex items-center gap-2 mb-3">
            <Crown className="w-5 h-5 text-amber-400" />
            <h3 className="text-xs font-bold text-amber-300 uppercase">Kancelarija Šefa Marka & Zamenika</h3>
          </div>

          <div className="space-y-3">
            {agentList.filter(a => deskAssignments[a.id]?.zone === 'executive' || a.id === 'pm').map(agent => {
              const state = agentStates[agent.id] || { status: 'idle', currentAction: 'U pripravnosti...' };
              const IconComp = ICON_MAP[agent.icon] || Briefcase;
              return (
                <div
                  key={agent.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, agent.id)}
                  onClick={() => onSelectAgent(agent.id)}
                  className="cursor-grab active:cursor-grabbing bg-[#0e172d] border border-amber-500/30 hover:border-amber-400 rounded-xl p-3 transition shadow-md group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/40">
                        <IconComp className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-gray-100">{agent.name}</h4>
                        <p className="text-[10px] text-gray-400">{agent.tag}</p>
                      </div>
                    </div>
                    <Move className="w-4 h-4 text-gray-500 group-hover:text-amber-400 transition" />
                  </div>

                  {/* Speech Bubble / Thought */}
                  <div className="bg-[#04060e] p-2 rounded-lg border border-gray-800 text-[11px] text-amber-300/90 truncate">
                    💬 "{state.currentAction || state.last_thought || 'Nema aktivne misli'}"
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Zone 2: Open Space Core (Android, Web, GitHub, QA) */}
        <div
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, 'openspace')}
          className="bg-[#080e1c]/90 border border-blue-500/30 rounded-2xl p-4 shadow-xl relative overflow-hidden lg:col-span-2 flex flex-col justify-between"
        >
          <div className="absolute top-2 right-2 text-[10px] text-blue-400/60 uppercase tracking-widest font-bold">
            Open Space Dev Floor
          </div>
          <div className="flex items-center gap-2 mb-3">
            <Cpu className="w-5 h-5 text-blue-400" />
            <h3 className="text-xs font-bold text-blue-300 uppercase">Glavni Razvojni Open Space & Bata Munja</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {agentList.filter(a => deskAssignments[a.id]?.zone !== 'executive' && a.id !== 'youtube' && a.id !== 'mechanic').map(agent => {
              const state = agentStates[agent.id] || { status: 'idle', currentAction: 'U pripravnosti...' };
              const IconComp = ICON_MAP[agent.icon] || Briefcase;
              const isConnector = agent.id === 'connector';

              return (
                <div
                  key={agent.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, agent.id)}
                  onClick={() => onSelectAgent(agent.id)}
                  className={`cursor-grab active:cursor-grabbing rounded-xl p-3 border transition shadow-md group ${
                    isConnector
                      ? 'bg-gradient-to-r from-[#121c35] to-[#1b1638] border-purple-500/50 hover:border-purple-400'
                      : 'bg-[#0e172d] border-gray-800 hover:border-blue-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center border"
                        style={{ backgroundColor: `${agent.color}20`, borderColor: `${agent.color}60`, color: agent.color }}
                      >
                        <IconComp className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-gray-100 flex items-center gap-1">
                          {agent.name}
                          {isConnector && <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40">MCP / SSH</span>}
                        </h4>
                        <p className="text-[10px] text-gray-400">{agent.tag}</p>
                      </div>
                    </div>
                    <Move className="w-4 h-4 text-gray-500 group-hover:text-blue-400 transition" />
                  </div>

                  <div className="bg-[#04060e] p-2 rounded-lg border border-gray-800 text-[11px] text-cyan-300/90 truncate">
                    💬 "{state.currentAction || state.last_thought || 'Spreman za komandu...'}"
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Zone 3: Server Room ("Omarči") & Lounge Area */}
        <div
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, 'lounge')}
          className="bg-[#080e1c]/90 border border-emerald-500/30 rounded-2xl p-4 shadow-xl flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-bold text-emerald-300 uppercase">Server Soba ("Omarči") & Lounge</h3>
            </div>
            <Coffee className="w-4 h-4 text-emerald-400/70" />
          </div>

          <div className="space-y-3">
            {agentList.filter(a => a.id === 'youtube' || a.id === 'mechanic').map(agent => {
              const state = agentStates[agent.id] || { status: 'idle', currentAction: 'U pozadini...' };
              const IconComp = ICON_MAP[agent.icon] || Briefcase;
              return (
                <div
                  key={agent.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, agent.id)}
                  onClick={() => onSelectAgent(agent.id)}
                  className="cursor-grab active:cursor-grabbing bg-[#0e172d] border border-gray-800 hover:border-emerald-500/50 rounded-xl p-3 transition shadow-md group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
                        <IconComp className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-gray-100">{agent.name}</h4>
                        <p className="text-[10px] text-gray-400">{agent.tag}</p>
                      </div>
                    </div>
                    <Move className="w-4 h-4 text-gray-500 group-hover:text-emerald-400 transition" />
                  </div>
                  <div className="bg-[#04060e] p-2 rounded-lg border border-gray-800 text-[11px] text-emerald-300/90 truncate">
                    💬 "{state.currentAction || state.last_thought || 'Rad u pozadini...'}"
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
