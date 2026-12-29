import React, { useState } from 'react';
import { 
  Code2, 
  Copy, 
  Check, 
  Download, 
  GitBranch, 
  FolderDown, 
  Loader2,
  FileCheck
} from 'lucide-react';
import { commitToGitHub } from '../services/storage';

export default function CodeViewer({ artifact, settings, onNotify }) {
  const [copied, setCopied] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [committedSha, setCommittedSha] = useState(null);

  if (!artifact) {
    return (
      <div className="bg-[#0f172a]/70 border border-gray-800 rounded-2xl p-6 text-center text-gray-400">
        <Code2 className="w-8 h-8 mx-auto mb-2 text-gray-600" />
        <h3 className="text-sm font-semibold text-gray-300">Nema Izabranog Koda</h3>
        <p className="text-xs text-gray-500 mt-1">
          Kada agenti završe pisanje koda ili skripti, kliknite na dugme u stablu zadatka za pregled i preuzimanje.
        </p>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(artifact.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([artifact.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = artifact.filename || 'generated_code.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCommit = async () => {
    if (!settings.githubToken || !settings.githubRepo) {
      if (onNotify) onNotify('Unesite GitHub Token i Repozitorijum u Podešavanjima da biste commitovali.');
      return;
    }

    setCommitting(true);
    try {
      const path = artifact.filename || `ai-office/${Date.now()}_code.txt`;
      const res = await commitToGitHub({
        token: settings.githubToken,
        repo: settings.githubRepo,
        path,
        content: artifact.code,
        message: `feat(ai-office): dodata generisana komponenta ${artifact.title}`
      });

      setCommittedSha(res.content?.sha?.substring(0, 7) || 'ok');
      if (onNotify) onNotify(`Uspešno commitovano na GitHub (${res.content?.path})`);
    } catch (err) {
      if (onNotify) onNotify(`Greška pri commit-u: ${err.message}`);
    } finally {
      setCommitting(false);
    }
  };

  return (
    <div className="bg-[#0f172a]/90 border border-gray-800 rounded-2xl p-4 sm:p-5 shadow-xl">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-3 border-b border-gray-800">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-gray-200 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-blue-400" />
            <span>{artifact.title || 'Generisani Kod & Skripte'}</span>
          </h2>
          <span className="text-xs text-gray-500 font-mono">
            {artifact.language || 'tekst'} • {artifact.code.split('\n').length} linija
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Copy */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-mono border border-gray-700 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Kopirano!' : 'Kopiraj'}</span>
          </button>

          {/* Download */}
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-mono border border-gray-700 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Preuzmi</span>
          </button>

          {/* Commit to GitHub */}
          <button
            onClick={handleCommit}
            disabled={committing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-mono shadow-md transition disabled:opacity-50"
          >
            {committing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : committedSha ? (
              <FileCheck className="w-3.5 h-3.5 text-emerald-300" />
            ) : (
              <GitBranch className="w-3.5 h-3.5" />
            )}
            <span>{committedSha ? `Commit: ${committedSha}` : 'Pošalji na Git'}</span>
          </button>
        </div>
      </div>

      {/* Code Area */}
      <div className="relative rounded-xl overflow-hidden border border-gray-800 bg-[#070b14]">
        <pre className="p-4 text-xs sm:text-sm font-mono text-gray-300 overflow-x-auto max-h-[450px] leading-relaxed">
          <code>{artifact.code}</code>
        </pre>
      </div>
    </div>
  );
}
