import React, { useState } from 'react';
import {
  X,
  Layers,
  Briefcase,
  Scroll,
  CheckCircle2,
  Flame,
  ShieldAlert,
  Cpu,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export default function LeftTacticalDrawer({ isOpen, onClose, activeProject, onSelectProject, scarcityMode }) {
  const [activeTab, setActiveTab] = useState('projects'); // 'projects' | 'council' | 'plan'

  if (!isOpen) return null;

  const PROJECTS = [
    {
      id: 'klopati',
      name: 'Šta Klopati v5.0',
      tag: 'Android App (targetSDK 36)',
      icon: '🍔',
      color: '#f59e0b',
      status: 'Produkcija (Google Play)',
      desc: 'Nativna Android Kotlin Compose aplikacija za dostavu hrane.'
    },
    {
      id: 'plastika',
      name: 'Berza Plastike Srbije',
      tag: 'Web Portal & Native Kotlin',
      icon: '🏗️',
      color: '#3b82f6',
      status: 'Aktivna izrada',
      desc: 'Zero-Bloat portal i Kotlin Compose klijent za reciklažu i LDPE/HDPE sirovine.'
    },
    {
      id: 'portfolio',
      name: 'Mark House Portfolio & CV',
      tag: 'Next.js 14 + Tailwind',
      icon: '🌐',
      color: '#10b981',
      status: 'Aktivno',
      desc: 'Interaktivni ekosistem i portfolio sa verifikovanim projektima.'
    },
    {
      id: 'ekstruder',
      name: 'LDPE Ekstruder Linija',
      tag: 'CAD & Mehatronika',
      icon: '⚙️',
      color: '#ec4899',
      status: 'Inženjering',
      desc: 'CAD nacrti, specifikacije mehanike i automatizacije ekstruzione linije.'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-start bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-[#0a0f1d] border-r border-amber-500/30 text-gray-200 h-full flex flex-col shadow-2xl shadow-amber-500/10">

        {/* Drawer Header */}
        <div className="p-4 border-b border-gray-800 bg-[#0d1424] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-wider text-amber-400 uppercase flex items-center gap-2">
                TAKTIČKI KOMANDNI PANEL
              </h2>
              <p className="text-[11px] text-gray-400 font-mono">
                Projekti • Savet Mudraca • Planovi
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

        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-800 bg-[#070b14] px-2 pt-2 gap-1">
          <button
            onClick={() => setActiveTab('projects')}
            className={`flex-1 py-2 text-xs font-mono font-medium rounded-t-lg transition flex items-center justify-center gap-1.5 ${
              activeTab === 'projects'
                ? 'bg-[#0a0f1d] text-amber-400 border-t-2 border-amber-500'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            Projekti
          </button>
          <button
            onClick={() => setActiveTab('council')}
            className={`flex-1 py-2 text-xs font-mono font-medium rounded-t-lg transition flex items-center justify-center gap-1.5 ${
              activeTab === 'council'
                ? 'bg-[#0a0f1d] text-amber-400 border-t-2 border-amber-500'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Scroll className="w-3.5 h-3.5" />
            Savet Mudraca
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {activeTab === 'projects' && (
            <div className="space-y-3">
              <div className="text-[11px] font-mono text-gray-400 uppercase tracking-wider mb-2">
                Aktivni Projekti Šefa Marka (4)
              </div>
              {PROJECTS.map((proj) => {
                const isActive = activeProject === proj.id;
                return (
                  <div
                    key={proj.id}
                    onClick={() => onSelectProject(proj.id)}
                    className={`cursor-pointer rounded-xl p-3.5 border transition-all ${
                      isActive
                        ? 'bg-amber-950/20 border-amber-500/60 ring-1 ring-amber-500/30'
                        : 'bg-[#0d1424]/60 border-gray-800 hover:border-gray-700 hover:bg-[#0d1424]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">{proj.icon}</span>
                        <div>
                          <h3 className="text-xs font-bold text-gray-100">{proj.name}</h3>
                          <span className="text-[10px] font-mono text-gray-400">{proj.tag}</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-gray-800 text-gray-300 border border-gray-700">
                        {proj.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-gray-400 leading-relaxed">
                      {proj.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'council' && (
            <div className="space-y-3 text-xs">
              <div className="rounded-xl p-3 bg-[#0d1424] border border-gray-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-amber-400">Zasedanje #2 — Oskudica Kredita & gh CLI</span>
                  <span className="text-[10px] font-mono text-gray-500">31. Oktobar</span>
                </div>
                <p className="text-gray-300 leading-relaxed">
                  Usvojeno: 1) GitHub CLI (`gh`) zvanični spoljni radnik; 2) Režim Oskudice Kredita (Scarcity) za zaštitu projekta *Šta Klopati*; 3) Bata Munja za stolom integracija.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-3 border-t border-gray-800 bg-[#070b14] text-[11px] font-mono text-gray-400 flex items-center justify-between">
          <span>PROJEKTI HUD v4.0</span>
          <span className="text-amber-400">🟢 Kancelarija Operativna</span>
        </div>
      </div>
    </div>
  );
}
