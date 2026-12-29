import React, { useState } from 'react';
import {
  Terminal,
  ChevronUp,
  ChevronDown,
  Radio,
  Sparkles,
  Activity,
  Send,
  Trash2
} from 'lucide-react';

export default function BottomTerminalDrawer({ tickerThought, onExecuteCommand, bridgeOnline }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [commandInput, setCommandInput] = useState('');
  const [logs, setLogs] = useState([
    { id: 1, type: 'sys', text: 'AI Kancelarija Komandni Most spreman. Soket 5050 aktivan.' },
    { id: 2, type: 'agent', text: '[Bata Munja]: Povezane dve razvojne platforme (Android Studio & Antigravity IDE).' }
  ]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!commandInput.trim()) return;
    const newLog = { id: Date.now(), type: 'user', text: `$ ${commandInput}` };
    setLogs((prev) => [...prev, newLog]);
    if (onExecuteCommand) onExecuteCommand(commandInput);
    setCommandInput('');
  };

  return (
    <div className={`fixed bottom-0 left-0 right-0 z-40 bg-[#070b14]/95 border-t border-amber-500/30 backdrop-blur transition-all duration-300 ${
      isExpanded ? 'h-72' : 'h-10'
    }`}>
      {/* Collapsed Header / Intercom Ticker */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="h-10 px-4 flex items-center justify-between cursor-pointer hover:bg-white/5 transition"
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex items-center gap-1.5 text-amber-400 font-mono text-xs">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span className="font-bold tracking-wider hidden sm:inline uppercase">LIVE INTERCOM:</span>
          </div>
          <div className="text-xs font-mono text-gray-300 truncate">
            {tickerThought || '[Savet Mudraca]: Kancelarija operativna sa novom Cyberpunk komandnom tablom.'}
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <span className={`hidden md:inline px-2 py-0.5 rounded text-[10px] ${
            bridgeOnline ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-gray-800 text-gray-400'
          }`}>
            {bridgeOnline ? 'Bridge 5050' : 'Offline'}
          </span>
          <button className="text-gray-400 hover:text-amber-400 transition">
            {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Terminal View */}
      {isExpanded && (
        <div className="h-[calc(100%-2.5rem)] flex flex-col p-3 space-y-2 border-t border-gray-800 font-mono text-xs">
          <div className="flex-1 overflow-y-auto space-y-1.5 bg-[#03050a] p-3 rounded-lg border border-gray-800 text-gray-300">
            {logs.map((log) => (
              <div key={log.id} className={log.type === 'user' ? 'text-amber-400 font-semibold' : 'text-gray-300'}>
                {log.text}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={commandInput}
              onChange={(e) => setCommandInput(e.target.value)}
              placeholder="Unesite komandu za agy.exe ili gh.exe..."
              className="flex-1 bg-[#0d1424] border border-gray-800 rounded-lg px-3 py-1.5 text-xs text-gray-100 focus:outline-none focus:border-amber-500 font-mono"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-black font-bold text-xs flex items-center gap-1 transition"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Pošalji</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
