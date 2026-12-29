import React, { useState } from 'react';
import { 
  Play, 
  Zap, 
  Flame, 
  Layers, 
  Users, 
  FolderGit2, 
  Sparkles,
  HelpCircle,
  HelpCircle as QuestionIcon,
  FastForward,
  ShieldAlert,
  Lock
} from 'lucide-react';
import { AGENTS, PROJECTS_CONTEXT } from '../agents';

export default function TaskCreator({ onDispatchTask, isRunning, bridgeOnline, powerMode = 'AUTO' }) {
  const [prompt, setPrompt] = useState('');
  const [selectedAgents, setSelectedAgents] = useState(['deputy', 'android', 'qa']);
  const [selectedProject, setSelectedProject] = useState('staklopati');
  const [intensity, setIntensity] = useState('fast'); // 'fast' | 'deep'
  const [executionMode, setExecutionMode] = useState('turbo'); // 'turbo' | 'always_ask'

  const toggleAgent = (agentId) => {
    if (selectedAgents.includes(agentId)) {
      if (selectedAgents.length === 1) return; // Must keep at least one
      setSelectedAgents(selectedAgents.filter(id => id !== agentId));
    } else {
      setSelectedAgents([...selectedAgents, agentId]);
    }
  };

  const selectAllAgents = () => {
    setSelectedAgents(Object.keys(AGENTS));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim() || isRunning) return;

    onDispatchTask({
      prompt: prompt.trim(),
      agentIds: selectedAgents,
      projectId: selectedProject,
      intensity, // 'fast' | 'deep'
      executionMode // 'turbo' | 'always_ask'
    });
  };

  return (
    <div className="bg-[#0b1222]/90 border border-gray-800 rounded-2xl p-4 sm:p-5 shadow-2xl">
      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Header & Quick Presets */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm sm:text-base font-bold text-gray-200 font-mono tracking-wide">
              NOVI ZADATAK ZA KANCELARIJU
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-gray-400 font-mono">Brze grupe:</span>
            <button
              type="button"
              onClick={selectAllAgents}
              className="px-2.5 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30 font-mono transition"
            >
              Ceo Tim
            </button>
            <button
              type="button"
              onClick={() => setSelectedAgents(['deputy', 'android', 'qa'])}
              className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono transition"
            >
              Android Trio
            </button>
            <button
              type="button"
              onClick={() => setSelectedAgents(['connector', 'gh_worker'])}
              className="px-2.5 py-1 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/30 font-mono transition"
            >
              Integracije (Bata Munja + GitHub)
            </button>
          </div>
        </div>

        {/* 1. Agent Selection Pills */}
        <div>
          <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2 font-mono">
            1. Izaberite Agente za ovaj Zadatak:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {Object.values(AGENTS).map(agent => {
              const isSelected = selectedAgents.includes(agent.id);
              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => toggleAgent(agent.id)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-mono border transition-all text-left ${
                    isSelected
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-sm shadow-amber-500/20 font-bold'
                      : 'bg-gray-800/40 border-gray-700/60 text-gray-400 hover:border-gray-600'
                  }`}
                >
                  <span className="truncate">{agent.name}</span>
                  <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-amber-400' : 'bg-gray-600'}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Context & Execution Mode (Turbo vs Always Ask) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">

          {/* Project Context */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5 font-mono">
              <FolderGit2 className="w-3.5 h-3.5 text-blue-400" />
              <span>Projekat / Radni Prostor:</span>
            </label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full bg-[#131d33] border border-gray-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-gray-200 focus:outline-none focus:border-amber-500 font-mono"
            >
              {PROJECTS_CONTEXT.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Execution Mode (Turbo vs Always Ask) */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5 font-mono">
              <FastForward className="w-3.5 h-3.5 text-emerald-400" />
              <span>Režim Izvršavanja:</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setExecutionMode('turbo')}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-medium border transition ${
                  executionMode === 'turbo'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-sm'
                    : 'bg-gray-800/40 border-gray-700/60 text-gray-400 hover:border-gray-600'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-emerald-400" />
                <span>Turbo (Direct)</span>
              </button>

              <button
                type="button"
                onClick={() => setExecutionMode('always_ask')}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-medium border transition ${
                  executionMode === 'always_ask'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-sm'
                    : 'bg-gray-800/40 border-gray-700/60 text-gray-400 hover:border-gray-600'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
                <span>Always Ask</span>
              </button>
            </div>
          </div>

          {/* Task Intensity Selector */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5 font-mono">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Jačina Pogona (Engine):</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIntensity('fast')}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-medium border transition ${
                  intensity === 'fast'
                    ? 'bg-blue-500/20 border-blue-500 text-blue-300 shadow-sm'
                    : 'bg-gray-800/40 border-gray-700/60 text-gray-400 hover:border-gray-600'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-blue-400" />
                <span>Cloud Fast</span>
              </button>

              <button
                type="button"
                onClick={() => setIntensity('deep')}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-medium border transition ${
                  intensity === 'deep'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-sm'
                    : 'bg-gray-800/40 border-gray-700/60 text-gray-400 hover:border-gray-600'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Antigravity Heavy</span>
              </button>
            </div>
          </div>
        </div>

        {/* 3. Task Prompt Input */}
        <div>
          <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5 flex items-center justify-between font-mono">
            <span>Nalog za Kancelariju Šefa Marka:</span>
            <span className="text-[11px] font-normal text-amber-400">
              {powerMode === 'MANUAL' ? '🔒 STROGI RUČNI REŽIM (Zahteva potvrdu)' : '⚡ AUTO AUTONOMNI REŽIM'}
            </span>
          </label>
          <div className="relative">
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Npr: Marko, neka Android agent i Bata Munja naprave novu funkciju za Šta Klopati i verifikuju na Windows računaru..."
              className="w-full bg-[#131d33] border border-gray-700 rounded-xl p-3 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-amber-500 font-sans"
              disabled={isRunning}
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-between pt-1">
          <div className="text-xs text-gray-400 hidden sm:flex items-center gap-1.5 font-mono">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Svaka misli i korak se bežeži u `episodic.jsonl` i `audit.log` na disku.</span>
          </div>

          <button
            type="submit"
            disabled={isRunning || !prompt.trim()}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-sm text-black bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition uppercase font-mono"
          >
            {isRunning ? (
              <>
                <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                <span>Kancelarija Radi...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Pokreni Zadatak</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
