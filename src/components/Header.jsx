import React from 'react';
import {
  Crown,
  ShieldAlert,
  Settings,
  Terminal,
  Activity,
  Wifi,
  WifiOff,
  Zap,
  Lock,
  Unlock,
  AlertOctagon,
  Power,
  Cpu
} from 'lucide-react';

export default function Header({
  settings,
  bridgeOnline,
  onOpenSettings,
  activeTaskCount,
  onOpenTacticalDrawer,
  powerMode = 'AUTO', // 'AUTO' | 'MANUAL'
  onTogglePowerMode,
  scarcityMode,
  onToggleScarcityMode,
  keyringAccounts = [],
  onEmergencyStop
}) {
  const providerLabel = settings.provider === 'groq' ? '⚡ Groq (Llama 3.3)' : '💎 Gemini 2.0 Flash';

  // Keyring power cells calculation
  const totalAccounts = keyringAccounts.length > 0 ? keyringAccounts.length : 10;
  const availableAccounts = keyringAccounts.length > 0
    ? keyringAccounts.filter(a => !a.exhausted).length
    : 8;

  return (
    <header className="border-b border-amber-500/40 bg-[#080d1a]/95 backdrop-blur sticky top-0 z-30 px-3 sm:px-5 py-2.5 shadow-xl shadow-amber-500/5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">

        {/* Left: Mark House Master Suite Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenTacticalDrawer}
            className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-yellow-400 p-0.5 flex items-center justify-center shadow-lg shadow-amber-500/20 hover:scale-105 transition"
            title="Otvorite Taktički Komandni Panel (Projekti & Savet Mudraca)"
          >
            <div className="w-full h-full bg-[#0c1426] rounded-[10px] flex items-center justify-center text-amber-400">
              <Crown className="w-5 h-5 animate-pulse" />
            </div>
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-sm sm:text-base tracking-wider text-amber-400 flex items-center gap-1.5 uppercase font-mono">
                👑 MARK HOUSE MASTER SUITE
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30">
                PROJEKTI v4.1
              </span>
            </div>
            <p className="text-[11px] text-gray-400 hidden sm:block font-mono">
              Sajber-Komandni Most • Android Studio ↔ Antigravity Direct Bridge
            </p>
          </div>
        </div>

        {/* Center: Keyring Power Cells Telemetry */}
        <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#030611] border border-gray-800">
          <div className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">
              Token Nalozi:
            </span>
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalAccounts }).map((_, idx) => (
              <div
                key={idx}
                title={`Gmail/Gemini Nalog #${idx + 1}`}
                className={`w-2.5 h-4 rounded-sm transition-all ${
                  idx < availableAccounts
                    ? 'bg-emerald-400 shadow-sm shadow-emerald-500/50'
                    : 'bg-red-900/60 border border-red-700/50'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] font-mono text-emerald-400 font-bold ml-1">
            {availableAccounts}/{totalAccounts} Aktivno
          </span>
        </div>

        {/* Right: Power Control Panel (AUTO / MANUAL) & Controls */}
        <div className="flex items-center gap-2 sm:gap-3">

          {/* POWER CONTROL PANEL (AUTO / MANUAL SWITCH) */}
          <div className="flex items-center rounded-xl bg-[#030611] p-1 border border-amber-500/30 shadow-inner">
            <button
              onClick={() => onTogglePowerMode && onTogglePowerMode('AUTO')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                powerMode === 'AUTO'
                  ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/30'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
              title="AUTO Režim: Agenti autonomno rade, rotiraju naloge i izvršavaju zadatke"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>AUTO</span>
            </button>

            <button
              onClick={() => onTogglePowerMode && onTogglePowerMode('MANUAL')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                powerMode === 'MANUAL'
                  ? 'bg-amber-500 text-black shadow-md shadow-amber-500/30'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
              title="MANUAL Režim: Stroga ručna kontrola — nijedan API/agent se ne pokreće samostalno"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>MANUAL</span>
            </button>
          </div>

          {/* EMERGENCY STOP BUTTON */}
          <button
            onClick={onEmergencyStop}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold bg-red-950/80 hover:bg-red-900 border border-red-600/80 text-red-300 shadow-md shadow-red-600/20 hover:scale-105 transition"
            title="EMERGENCY STOP — Trenutno zaustavljanje svih pozadinskih procesa i CLI agenata"
          >
            <AlertOctagon className="w-4 h-4 text-red-400 animate-pulse" />
            <span className="hidden sm:inline uppercase">STOP</span>
          </button>

          {/* PC Bridge Status */}
          <div 
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono border transition-colors ${
              bridgeOnline 
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                : 'bg-gray-800/60 border-gray-700/60 text-gray-400'
            }`}
          >
            {bridgeOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5 animate-pulse" />}
            <span className="hidden md:inline">{bridgeOnline ? 'Bridge 5050' : 'Offline'}</span>
          </div>

          {/* Settings Trigger */}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-gray-300 hover:text-white border border-gray-800 transition"
            title="Podešavanja Kancelarije"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
