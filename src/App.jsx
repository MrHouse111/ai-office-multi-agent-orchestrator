import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import IsometricOfficeCanvas from './components/IsometricOfficeCanvas';
import RightTeamSidebar from './components/RightTeamSidebar';
import IdeWorkspaceLayout from './components/IdeWorkspaceLayout';
import TaskCreator from './components/TaskCreator';
import LiveTreeViewer from './components/LiveTreeViewer';
import CodeViewer from './components/CodeViewer';
import SettingsModal from './components/SettingsModal';
import LeftTacticalDrawer from './components/LeftTacticalDrawer';
import RightInspectorDrawer from './components/RightInspectorDrawer';
import BottomTerminalDrawer from './components/BottomTerminalDrawer';

import { AGENTS, PROJECTS_CONTEXT } from './agents';
import { callGeminiAPI } from './services/gemini';
import { callGroqAPI } from './services/groq';
import {
  checkHealth,
  dispatchBridgeTask,
  connectSSE,
  onBridgeEvent,
  runCommand
} from './services/bridgeClient';
import { 
  getLocalSettings, 
  saveLocalSettings
} from './services/storage';

export default function App() {
  const [settings, setSettings] = useState(getLocalSettings);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [bridgeOnline, setBridgeOnline] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  
  // Power Control Panel State (AUTO vs MANUAL)
  const [powerMode, setPowerMode] = useState('AUTO'); // 'AUTO' | 'MANUAL'
  const [scarcityMode, setScarcityMode] = useState(false);

  // Cyberpunk Gaming HUD Drawer States
  const [isTacticalOpen, setIsTacticalOpen] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [activeProject, setActiveProject] = useState('klopati');

  // Live Keyring accounts state
  const [keyringAccounts, setKeyringAccounts] = useState([]);

  // Agent states on the floor
  const [agentStates, setAgentStates] = useState({});
  const [selectedAgentId, setSelectedAgentId] = useState(null);

  // Active task & live steps
  const [activeTaskInfo, setActiveTaskInfo] = useState(null);
  const [steps, setSteps] = useState([]);
  const [currentArtifact, setCurrentArtifact] = useState(null);

  const [toast, setToast] = useState(null);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  };

  const handleTogglePowerMode = (mode) => {
    setPowerMode(mode);
    showToast(mode === 'MANUAL' ? '🔒 Prebačeno na STROGI RUČNI REŽIM (MANUAL)' : '⚡ Prebačeno na AUTONOMNI REŽIM (AUTO)');
  };

  const handleEmergencyStop = () => {
    setIsRunning(false);
    showToast('🚨 EMERGENCY STOP: Svi procesi i CLI radnici su obustavljeni!');
  };

  // 1. Periodic Bridge Health Check
  useEffect(() => {
    let isMounted = true;
    const check = async () => {
      const res = await checkHealth();
      if (isMounted) setBridgeOnline(res.status === 'online');
    };
    check();
    const interval = setInterval(check, 8000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // 2. Real-Time SSE Stream Listener (Antigravity Bridge v2.0)
  useEffect(() => {
    connectSSE();

    const unSubInit = onBridgeEvent('init', (data) => {
      if (data.agents) {
        const initialMap = {};
        data.agents.forEach(a => {
          initialMap[a.id] = { status: a.status, currentAction: a.last_thought };
        });
        setAgentStates(initialMap);
      }
      if (data.keyring?.accounts) {
        setKeyringAccounts(data.keyring.accounts);
      }
      if (data.scarcity !== undefined) {
        setScarcityMode(data.scarcity);
      }
    });

    const unSubAgent = onBridgeEvent('agent_update', (data) => {
      if (data.agent_id) {
        setAgentStates(prev => ({
          ...prev,
          [data.agent_id]: {
            ...prev[data.agent_id],
            status: data.status || prev[data.agent_id]?.status || 'idle',
            currentAction: data.last_thought || prev[data.agent_id]?.currentAction || ''
          }
        }));
      }
    });

    return () => {
      unSubInit();
      unSubAgent();
    };
  }, []);

  const handleSaveSettings = (newSettings) => {
    setSettings(newSettings);
    saveLocalSettings(newSettings);
    showToast('Podešavanja su uspešno ažurirana.');
  };

  const handleSelectAgent = (agentId) => {
    setSelectedAgentId(agentId);
    setIsInspectorOpen(true);
  };

  // Helper to extract code blocks
  const extractCode = (text) => {
    const match = text.match(/```([a-zA-Z0-9_-]+)?\n([\s\S]*?)```/);
    if (match) {
      return {
        language: match[1] || 'code',
        code: match[2].trim()
      };
    }
    return null;
  };

  // Helper to call AI model
  const askModel = async ({ systemPrompt, userPrompt }) => {
    if (settings.provider === 'groq') {
      if (!settings.groqKey) {
        throw new Error('Groq API ključ nedostaje. Otvorite Podešavanja i unesite besplatan ključ.');
      }
      return await callGroqAPI({
        apiKey: settings.groqKey,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      });
    } else {
      if (!settings.geminiKey) {
        throw new Error('Gemini API ključ nedostaje. Otvorite Podešavanja i unesite besplatan ključ sa Google AI Studio.');
      }
      return await callGeminiAPI({
        apiKey: settings.geminiKey,
        systemInstruction: systemPrompt,
        prompt: userPrompt
      });
    }
  };

  // Main task dispatcher
  const handleDispatchTask = async ({ prompt, agentIds, projectId, intensity, executionMode }) => {
    setIsRunning(true);
    const project = PROJECTS_CONTEXT.find(p => p.id === projectId) || { name: projectId };
    setActiveTaskInfo({ prompt, projectName: project.name, intensity, executionMode });
    setSteps([]);
    setCurrentArtifact(null);

    const initialStates = {};
    Object.keys(AGENTS).forEach(id => {
      initialStates[id] = { status: 'idle', currentAction: 'Čeka...' };
    });
    setAgentStates(initialStates);

    try {
      if (intensity === 'deep' && bridgeOnline) {
        showToast('🔥 Pokrećem zadatak preko Windows Antigravity Bridge-a...');
        setAgentStates(prev => ({
          ...prev,
          deputy: { status: 'working', currentAction: 'Izvršava Antigravity skripte...' }
        }));

        const result = await dispatchBridgeTask({
          bridgeUrl: settings.bridgeUrl,
          task: { prompt, agentIds, projectId, executionMode, powerMode }
        });

        const bridgeStep = {
          id: `step-${Date.now()}`,
          agentId: 'deputy',
          title: 'Windows Antigravity Most: Izvršavanje Zadatka',
          timestamp: new Date().toLocaleTimeString(),
          status: 'done',
          output: result.output || 'Zadatak je uspešno procesuiran na lokalnom Windows računaru.',
          thought: 'Lokalni agenti u Antigravity/Android Studio okruženju su obradili fajlove.'
        };
        setSteps([bridgeStep]);
        showToast('Zadatak na Windows mašini je završen!');
        return;
      }

      let planText = '';
      if (agentIds.includes('deputy') || agentIds.includes('pm')) {
        setAgentStates(prev => ({
          ...prev,
          deputy: { status: 'thinking', currentAction: 'Pravi plan i delegira...' }
        }));

        const pmStepId = `step-deputy-${Date.now()}`;
        setSteps([{
          id: pmStepId,
          agentId: 'deputy',
          title: 'Zamenik Šefa: Analiza i Plan',
          timestamp: new Date().toLocaleTimeString(),
          status: 'running',
          thought: 'Analiziram kontekst projekta i dodeljujem zaduženja timu...'
        }]);

        const pmPrompt = `Korisnički nalog: "${prompt}"\nProjekat: "${project.name}" (${project.desc})\nUključeni agenti u ovom zadatku: ${agentIds.join(', ')}.\nNapravi kratak, konkretan plan šta ko od specijalista treba da uradi.`;
        planText = await askModel({
          systemPrompt: (AGENTS.deputy || AGENTS.pm).systemPrompt,
          userPrompt: pmPrompt
        });

        setSteps(prev => prev.map(s => s.id === pmStepId ? {
          ...s,
          status: 'done',
          output: planText
        } : s));

        setAgentStates(prev => ({
          ...prev,
          deputy: { status: 'done', currentAction: 'Plan završen' }
        }));
      }

      const specialists = agentIds.filter(id => id !== 'deputy' && id !== 'pm' && id !== 'qa');
      let specialistOutputs = [];

      for (const specId of specialists) {
        const agent = AGENTS[specId];
        if (!agent) continue;

        setAgentStates(prev => ({
          ...prev,
          [specId]: { status: 'working', currentAction: 'Generiše kod / skriptu...' }
        }));

        const specStepId = `step-${specId}-${Date.now()}`;
        setSteps(prev => [...prev, {
          id: specStepId,
          agentId: specId,
          title: `${agent.name}: Izvršavanje Zadatka`,
          timestamp: new Date().toLocaleTimeString(),
          status: 'running',
          thought: `Kreiram specifična rešenja u skladu sa ulogom (${agent.tag})...`
        }]);

        const specPrompt = `Korisnički nalog: "${prompt}"\nProjekat: "${project.name}"\nPlan od Office Managera: ${planText || 'Direktan zadatak'}\nIzvrši svoj deo posla profesionalno. Ako generišeš kod ili skriptu, stavi je u standardne markdown code blokove.`;
        
        const specOutput = await askModel({
          systemPrompt: agent.systemPrompt,
          userPrompt: specPrompt
        });

        const extracted = extractCode(specOutput);
        if (extracted) {
          setCurrentArtifact({
            title: `${agent.name} — ${project.name}`,
            code: extracted.code,
            language: extracted.language,
            filename: `${specId}_output.${extracted.language === 'kotlin' ? 'kt' : extracted.language === 'javascript' ? 'js' : 'txt'}`
          });
        }

        specialistOutputs.push({ agentId: specId, output: specOutput });

        setSteps(prev => prev.map(s => s.id === specStepId ? {
          ...s,
          status: 'done',
          output: specOutput,
          codeSnippet: extracted?.code,
          codeLanguage: extracted?.language
        } : s));

        setAgentStates(prev => ({
          ...prev,
          [specId]: { status: 'done', currentAction: 'Isporučeno' }
        }));
      }

      if (agentIds.includes('qa')) {
        setAgentStates(prev => ({
          ...prev,
          qa: { status: 'thinking', currentAction: 'Testira i proverava kod...' }
        }));

        const qaStepId = `step-qa-${Date.now()}`;
        setSteps(prev => [...prev, {
          id: qaStepId,
          agentId: 'qa',
          title: 'QA Reviewer: Inspekcija Koda',
          timestamp: new Date().toLocaleTimeString(),
          status: 'running',
          thought: 'Proveravam stabilnost, edge-case situacije i bezbednost...'
        }]);

        const qaPrompt = `Korisnički zadatak: "${prompt}"\nRezultati rada specijalista:\n${specialistOutputs.map(o => `Agent [${o.agentId}]:\n${o.output}`).join('\n\n')}\nPregledaj kod i rad, napiši detaljan izveštaj i daj završnu ocenu [PASSED] ili [NEEDS REVISION].`;
        
        const qaOutput = await askModel({
          systemPrompt: AGENTS.qa.systemPrompt,
          userPrompt: qaPrompt
        });

        setSteps(prev => prev.map(s => s.id === qaStepId ? {
          ...s,
          status: 'done',
          output: qaOutput
        } : s));

        setAgentStates(prev => ({
          ...prev,
          qa: { status: 'done', currentAction: 'Verifikovano' }
        }));
      }

      showToast('Zadatak je uspešno završen od strane svih agenata!');
    } catch (err) {
      console.error(err);
      showToast(`Greška: ${err.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#04060e] text-gray-100 flex flex-col pb-12 font-sans">

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-16 right-5 z-50 bg-amber-500 text-black font-mono font-bold text-xs px-4 py-2.5 rounded-xl shadow-2xl border border-amber-300 animate-in fade-in slide-in-from-top-2">
          {toast}
        </div>
      )}

      {/* Cyberpunk Header: Mark House Master Executive Suite */}
      <Header
        settings={settings}
        bridgeOnline={bridgeOnline}
        onOpenSettings={() => setIsSettingsOpen(true)}
        activeTaskCount={isRunning ? 1 : 0}
        onOpenTacticalDrawer={() => setIsTacticalOpen(true)}
        powerMode={powerMode}
        onTogglePowerMode={handleTogglePowerMode}
        scarcityMode={scarcityMode}
        onToggleScarcityMode={() => setScarcityMode(!scarcityMode)}
        keyringAccounts={keyringAccounts}
        onEmergencyStop={handleEmergencyStop}
      />

      {/* Main Command Surface */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 space-y-5">

        {/* Top Grid: 2.5D Isometric Office Canvas & Right Team Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          <div className="lg:col-span-3">
            <IsometricOfficeCanvas
              agentStates={agentStates}
              selectedAgentId={selectedAgentId}
              onSelectAgent={handleSelectAgent}
              powerMode={powerMode}
            />
          </div>
          <div className="lg:col-span-1">
            <RightTeamSidebar
              agentStates={agentStates}
              selectedAgentId={selectedAgentId}
              onSelectAgent={handleSelectAgent}
            />
          </div>
        </div>

        {/* Integrated IDE Terminal & CLI Console */}
        <IdeWorkspaceLayout
          bridgeOnline={bridgeOnline}
          onExecuteCommand={async (cmd) => {
            const parts = cmd.trim().split(' ');
            const tool = parts[0];
            const args = parts.slice(1);
            const res = await runCommand(tool, args, 'android');
            showToast(res.success ? `Komanda ${tool} izvršena!` : `Greška: ${res.error}`);
          }}
          onNotify={showToast}
        />

        {/* Task Dispatcher */}
        <TaskCreator
          onDispatchTask={handleDispatchTask}
          isRunning={isRunning}
          bridgeOnline={bridgeOnline}
          powerMode={powerMode}
        />

        {/* Live Tree and Code Viewer Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <LiveTreeViewer
            steps={steps}
            taskInfo={activeTaskInfo}
            onSelectArtifact={(art) => setCurrentArtifact(art)}
          />

          <CodeViewer
            artifact={currentArtifact}
            settings={settings}
            onNotify={showToast}
          />
        </div>
      </main>

      {/* Left Tactical Command Drawer */}
      <LeftTacticalDrawer
        isOpen={isTacticalOpen}
        onClose={() => setIsTacticalOpen(false)}
        activeProject={activeProject}
        onSelectProject={(id) => {
          setActiveProject(id);
          showToast(`Prebačeno na projekt: ${id.toUpperCase()}`);
        }}
        scarcityMode={scarcityMode}
      />

      {/* Right Agent Live Inspector Drawer */}
      <RightInspectorDrawer
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
        agentId={selectedAgentId}
        agentState={selectedAgentId ? agentStates[selectedAgentId] : {}}
      />

      {/* Bottom Live Intercom Ticker & Master Terminal Drawer */}
      <BottomTerminalDrawer
        tickerThought="[AI Kancelarija PROJEKTI v5.0]: 2.5D Izometrijska Kancelarija aktivna. Zamenik Šefa i Bata Munja spremni za MCP/CLI akciju."
        bridgeOnline={bridgeOnline}
        onExecuteCommand={async (cmd) => {
          const parts = cmd.trim().split(' ');
          const tool = parts[0];
          const args = parts.slice(1);
          const res = await runCommand(tool, args, 'android');
          showToast(res.success ? `Komanda ${tool} izvršena!` : `Greška: ${res.error}`);
        }}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={handleSaveSettings}
      />
    </div>
  );
}
