import React, { useState } from 'react';
import { Terminal, Cpu, Play, Send, RefreshCw, FolderGit2, CheckCircle2 } from 'lucide-react';

export default function IdeWorkspaceLayout({ bridgeOnline, onExecuteCommand, onNotify }) {
  const [commandInput, setCommandInput] = useState('');
  const [terminalLogs, setTerminalLogs] = useState([
    { id: 1, type: 'system', text: '⚡ Bukowski PTY Terminal Bridge v2.0 inicijalizovan.' },
    { id: 2, type: 'success', text: '🔒 MCP Server i CLI konekcije povezane preko localhost:5050.' },
    { id: 3, type: 'info', text: '🤖 Bata Munja Nebeska spreman za SSH / MCP / CLI ruting.' }
  ]);

  const handleRunCommand = async (e) => {
    e.preventDefault();
    if (!commandInput.trim()) return;

    const cmd = commandInput.trim();
    setTerminalLogs(prev => [...prev, { id: Date.now(), type: 'input', text: `$ ${cmd}` }]);
    setCommandInput('');

    try {
      if (onExecuteCommand) {
        await onExecuteCommand(cmd);
      }
      setTerminalLogs(prev => [...prev, { id: Date.now() + 1, type: 'success', text: `✓ Komanda '${cmd}' je uspešno izvršena.` }]);
    } catch (err) {
      setTerminalLogs(prev => [...prev, { id: Date.now() + 1, type: 'error', text: `✗ Greška: ${err.message}` }]);
    }
  };

  return (
    <div className="bg-[#050812] border border-blue-500/30 rounded-3xl p-5 shadow-2xl font-mono">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-800">
        <div className="flex items-center gap-2.5">
          <Terminal className="w-5 h-5 text-blue-400" />
          <h3 className="text-sm font-extrabold text-blue-300 uppercase tracking-wider">
            💻 INTEGRISANI IDE & BUKOWSKI CLI TERMINAL
          </h3>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className={`w-2 h-2 rounded-full ${bridgeOnline ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'}`} />
          <span className="text-gray-400">{bridgeOnline ? 'Bridge 5050 Aktivan' : 'Bridge Offline'}</span>
        </div>
      </div>

      {/* Terminal Output Area */}
      <div className="bg-[#020408] border border-gray-800 rounded-2xl p-4 h-56 overflow-y-auto space-y-2 text-xs shadow-inner">
        {terminalLogs.map(log => {
          let color = 'text-gray-300';
          if (log.type === 'system') color = 'text-amber-400 font-bold';
          if (log.type === 'success') color = 'text-emerald-400';
          if (log.type === 'error') color = 'text-red-400';
          if (log.type === 'input') color = 'text-cyan-300 font-bold';

          return (
            <div key={log.id} className={`${color} font-mono tracking-tight`}>
              {log.text}
            </div>
          );
        })}
      </div>

      {/* Command Input Bar */}
      <form onSubmit={handleRunCommand} className="mt-3 flex items-center gap-2">
        <div className="relative flex-1">
          <span className="absolute left-3.5 top-2.5 text-blue-400 font-bold">$</span>
          <input
            type="text"
            value={commandInput}
            onChange={(e) => setCommandInput(e.target.value)}
            placeholder="Unesite CLI komandu (npr. agy task, gh pr create, gradlew assembleDebug)..."
            className="w-full bg-[#0a1020] border border-gray-700 rounded-xl pl-8 pr-4 py-2 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 font-mono"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-lg shadow-blue-600/20"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Izvrši</span>
        </button>
      </form>
    </div>
  );
}
