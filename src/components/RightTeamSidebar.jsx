import React from 'react';
import { Users, Radio, Shield, Zap } from 'lucide-react';
import { AGENTS } from '../agents';

export default function RightTeamSidebar({ agentStates = {}, selectedAgentId, onSelectAgent }) {
  const agentList = Object.values(AGENTS);

  return (
    <div className="bg-[#060a15] border border-gray-800 rounded-3xl p-4 shadow-xl font-mono flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-amber-400" />
          <h3 className="text-xs font-extrabold text-gray-200 uppercase tracking-wider">
            TIM AGENATA ({agentList.length})
          </h3>
        </div>
        <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
      </div>

      <div className="space-y-2 overflow-y-auto flex-1 pr-1">
        {agentList.map(agent => {
          const state = agentStates[agent.id] || { status: 'idle' };
          const isSelected = selectedAgentId === agent.id;

          let dotColor = 'bg-gray-500';
          let statusLabel = 'Slobodan';

          if (state.status === 'working') {
            dotColor = 'bg-emerald-400 animate-ping';
            statusLabel = 'Radi';
          } else if (state.status === 'thinking') {
            dotColor = 'bg-cyan-400 animate-pulse';
            statusLabel = 'Kodira';
          } else if (state.status === 'awaiting_input') {
            dotColor = 'bg-red-500 animate-bounce';
            statusLabel = 'Treba te';
          }

          const isKeyAgent = agent.id === 'pm' || agent.id === 'connector';

          return (
            <div
              key={agent.id}
              onClick={() => onSelectAgent(agent.id)}
              className={`cursor-pointer rounded-xl p-2.5 border transition flex items-center justify-between ${
                isSelected
                  ? 'border-amber-400 bg-[#0d1527]'
                  : 'border-gray-800/80 bg-[#0a0f1d] hover:border-gray-700'
              }`}
            >
              <div className="flex items-center gap-2.5 truncate">
                <div
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: agent.color }}
                />
                <div className="truncate">
                  <div className="text-xs font-bold text-gray-200 truncate flex items-center gap-1">
                    <span>{agent.name}</span>
                    {isKeyAgent && <span className="text-[9px] text-amber-400">★</span>}
                  </div>
                  <div className="text-[10px] text-gray-400 truncate">{agent.tag}</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-shrink-0 text-[10px] text-gray-300">
                <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                <span className="hidden sm:inline">{statusLabel}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
