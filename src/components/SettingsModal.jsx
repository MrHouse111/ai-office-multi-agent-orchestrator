import React, { useState } from 'react';
import { 
  X, 
  Key, 
  Cpu, 
  Database, 
  GitBranch, 
  ExternalLink, 
  Check, 
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';

export default function SettingsModal({ isOpen, onClose, settings, onSaveSettings }) {
  const [formData, setFormData] = useState(settings);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    onSaveSettings(formData);
    setSavedNotice(true);
    setTimeout(() => {
      setSavedNotice(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-[#0f172a] border border-gray-800 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-blue-400" />
            <h2 className="text-base sm:text-lg font-bold text-gray-100">
              Podešavanja Kancelarije i API Ključeva
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSave} className="p-4 sm:p-5 space-y-4 text-xs sm:text-sm">
          {/* Provider Selection */}
          <div>
            <label className="block font-semibold text-gray-300 mb-2">
              Primarni Besplatni AI Provajder:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleChange('provider', 'gemini')}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-left transition ${
                  formData.provider === 'gemini'
                    ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                    : 'bg-gray-800/40 border-gray-700 text-gray-400'
                }`}
              >
                <div>
                  <div className="font-bold text-xs">💎 Google Gemini 2.0</div>
                  <div className="text-[10px] text-gray-400">1.500 zahteva/dan free</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleChange('provider', 'groq')}
                className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-left transition ${
                  formData.provider === 'groq'
                    ? 'bg-amber-600/20 border-amber-500 text-amber-300'
                    : 'bg-gray-800/40 border-gray-700 text-gray-400'
                }`}
              >
                <div>
                  <div className="font-bold text-xs">⚡ Groq (Llama 3.3 70B)</div>
                  <div className="text-[10px] text-gray-400">Munjevito & 100% free</div>
                </div>
              </button>
            </div>
          </div>

          {/* Gemini API Key */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold text-gray-300">
                Google Gemini API Ključ:
              </label>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-blue-400 hover:underline flex items-center gap-1 font-mono"
              >
                <span>Uzmi Free Ključ</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <input
              type="password"
              value={formData.geminiKey || ''}
              onChange={(e) => handleChange('geminiKey', e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-[#131d33] border border-gray-700 rounded-xl px-3 py-2 text-gray-100 focus:outline-none focus:border-blue-500 font-mono text-xs"
            />
          </div>

          {/* Groq API Key */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold text-gray-300">
                Groq Cloud API Ključ:
              </label>
              <a
                href="https://console.groq.com/keys"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-amber-400 hover:underline flex items-center gap-1 font-mono"
              >
                <span>Uzmi Free Ključ</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <input
              type="password"
              value={formData.groqKey || ''}
              onChange={(e) => handleChange('groqKey', e.target.value)}
              placeholder="gsk_..."
              className="w-full bg-[#131d33] border border-gray-700 rounded-xl px-3 py-2 text-gray-100 focus:outline-none focus:border-blue-500 font-mono text-xs"
            />
          </div>

          {/* Windows Bridge URL */}
          <div>
            <label className="block font-semibold text-gray-300 mb-1.5">
              Windows Antigravity Bridge URL:
            </label>
            <input
              type="text"
              value={formData.bridgeUrl || 'http://localhost:5050'}
              onChange={(e) => handleChange('bridgeUrl', e.target.value)}
              placeholder="http://localhost:5050"
              className="w-full bg-[#131d33] border border-gray-700 rounded-xl px-3 py-2 text-gray-100 focus:outline-none focus:border-blue-500 font-mono text-xs"
            />
            <p className="text-[11px] text-gray-500 mt-1">
              Za pokretanje komandi na vašem Windows računaru (skripta u folderu <code>ai-office/bridge</code>).
            </p>
          </div>

          {/* GitHub Sync */}
          <div className="pt-2 border-t border-gray-800">
            <h3 className="font-semibold text-gray-300 flex items-center gap-1.5 mb-2">
              <GitBranch className="w-4 h-4 text-emerald-400" />
              <span>GitHub Sinhronizacija (Git Tree & Commits)</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-gray-400 mb-1">GitHub Repozitorijum:</label>
                <input
                  type="text"
                  value={formData.githubRepo || ''}
                  onChange={(e) => handleChange('githubRepo', e.target.value)}
                  placeholder="Korisnik/ai-office-repo"
                  className="w-full bg-[#131d33] border border-gray-700 rounded-xl px-3 py-2 text-gray-100 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-400 mb-1">GitHub Personal Token:</label>
                <input
                  type="password"
                  value={formData.githubToken || ''}
                  onChange={(e) => handleChange('githubToken', e.target.value)}
                  placeholder="ghp_..."
                  className="w-full bg-[#131d33] border border-gray-700 rounded-xl px-3 py-2 text-gray-100 font-mono text-xs"
                />
              </div>
            </div>
          </div>

          {/* Supabase Realtime (Optional) */}
          <div className="pt-2 border-t border-gray-800">
            <h3 className="font-semibold text-gray-300 flex items-center gap-1.5 mb-2">
              <Database className="w-4 h-4 text-purple-400" />
              <span>Supabase Realtime (Opciono za live push na telefon)</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Supabase URL:</label>
                <input
                  type="text"
                  value={formData.supabaseUrl || ''}
                  onChange={(e) => handleChange('supabaseUrl', e.target.value)}
                  placeholder="https://xyz.supabase.co"
                  className="w-full bg-[#131d33] border border-gray-700 rounded-xl px-3 py-2 text-gray-100 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Supabase Anon Key:</label>
                <input
                  type="password"
                  value={formData.supabaseAnonKey || ''}
                  onChange={(e) => handleChange('supabaseAnonKey', e.target.value)}
                  placeholder="eyJhbGci..."
                  className="w-full bg-[#131d33] border border-gray-700 rounded-xl px-3 py-2 text-gray-100 font-mono text-xs"
                />
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-800">
            <span className="text-[11px] text-gray-500">
              Podaci se bezbedno čuvaju u vašem lokalnom browseru.
            </span>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs sm:text-sm flex items-center gap-1.5 shadow-lg shadow-blue-500/20 transition"
            >
              {savedNotice ? <Check className="w-4 h-4" /> : null}
              <span>{savedNotice ? 'Sačuvano!' : 'Sačuvaj Podešavanja'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
