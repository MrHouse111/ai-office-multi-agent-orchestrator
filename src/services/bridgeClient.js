/**
 * Antigravity & Windows Local Bridge Client v2.0
 * Communicates with bridge_runner.py on localhost:5050 with PIN security,
 * dynamic tool detection, Bukowski isolated process channels, and Power Control sync.
 */

let activePin = localStorage.getItem('ai_office_bridge_pin') || '7777';
let activeBridgeUrl = 'http://localhost:5050';
const eventListeners = new Map();

export function setBridgePin(pin) {
  activePin = pin;
  localStorage.setItem('ai_office_bridge_pin', pin);
}

export function getBridgePin() {
  return activePin;
}

export function getAuthHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${activePin}`,
    'X-Bridge-PIN': activePin
  };
}

export async function checkHealth(bridgeUrl = activeBridgeUrl) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const res = await fetch(`${bridgeUrl}/api/health`, {
      method: 'GET',
      headers: getAuthHeaders(),
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      return { status: 'online', data };
    }
  } catch (err) {
    // Offline
  }
  return { status: 'offline' };
}

export async function checkBridgeStatus(bridgeUrl = activeBridgeUrl) {
  const result = await checkHealth(bridgeUrl);
  return { online: result.status === 'online', data: result.data };
}

export async function getSystemStatus(bridgeUrl = activeBridgeUrl) {
  const res = await fetch(`${bridgeUrl}/api/system/status`, {
    method: 'GET',
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error('Greška pri dohvatanju sistemskog statusa');
  return await res.json();
}

export async function fetchAgents(bridgeUrl = activeBridgeUrl) {
  try {
    const status = await getSystemStatus(bridgeUrl);
    return status.agents || [];
  } catch {
    return [];
  }
}

export async function fetchKeyring(bridgeUrl = activeBridgeUrl) {
  try {
    const res = await fetch(`${bridgeUrl}/api/system/status`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
    if (res.ok) {
      const data = await res.json();
      return data.keyring || { accounts: [] };
    }
  } catch {}
  return { accounts: [] };
}

export async function syncPowerMode({ bridgeUrl = activeBridgeUrl, mode }) {
  const res = await fetch(`${bridgeUrl}/api/power-mode`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ mode })
  });
  if (!res.ok) throw new Error('Greška pri promeni režima napajanja na bridge-u');
  return await res.json();
}

export async function runAntigravityCLI({ bridgeUrl = activeBridgeUrl, prompt, agentId = 'deputy' }) {
  const res = await fetch(`${bridgeUrl}/api/antigravity/run`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ prompt, agent_id: agentId })
  });
  return await res.json();
}

export async function runGitHubCLI({ bridgeUrl = activeBridgeUrl, args = ['repo', 'view'], agentId = 'gh_worker' }) {
  const res = await fetch(`${bridgeUrl}/api/gh/run`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ args, agent_id: agentId })
  });
  return await res.json();
}

export async function runAndroidBuild({ bridgeUrl = activeBridgeUrl, agentId = 'android' }) {
  const res = await fetch(`${bridgeUrl}/api/android/build`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ agent_id: agentId })
  });
  return await res.json();
}

export async function runCommand(tool, args = [], agentId = 'deputy') {
  if (tool === 'agy' || tool === 'antigravity') {
    return await runAntigravityCLI({ prompt: args.join(' '), agentId });
  } else if (tool === 'gh' || tool === 'git') {
    return await runGitHubCLI({ args, agentId });
  } else if (tool === 'gradle' || tool === 'gradlew' || tool === 'build') {
    return await runAndroidBuild({ agentId });
  } else {
    return { success: false, error: `Nepoznat alat: ${tool}` };
  }
}

export async function openInExplorer(targetPath, bridgeUrl = activeBridgeUrl) {
  const res = await fetch(`${bridgeUrl}/api/fs/explorer`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ path: targetPath })
  });
  return await res.json();
}

export async function dispatchBridgeTask({ bridgeUrl = activeBridgeUrl, task }) {
  const response = await fetch(`${bridgeUrl}/api/task`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(task)
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || 'Greška pri slanju zadatka u Windows Antigravity Bridge.');
  }

  return await response.json();
}

/**
 * Event emitter for bridge events
 */
export function onBridgeEvent(eventType, callback) {
  if (!eventListeners.has(eventType)) {
    eventListeners.set(eventType, new Set());
  }
  eventListeners.get(eventType).add(callback);

  return () => {
    if (eventListeners.has(eventType)) {
      eventListeners.get(eventType).delete(callback);
    }
  };
}

function emitEvent(eventType, data) {
  if (eventListeners.has(eventType)) {
    eventListeners.get(eventType).forEach(cb => {
      try {
        cb(data);
      } catch (e) {
        console.warn(`Error in bridge event listener for ${eventType}:`, e);
      }
    });
  }
}

/**
 * Connects to SSE Stream on localhost:5050/api/stream
 */
let globalEventSource = null;

export function connectSSE(bridgeUrl = activeBridgeUrl) {
  if (globalEventSource) {
    try { globalEventSource.close(); } catch {}
  }

  try {
    globalEventSource = new EventSource(`${bridgeUrl}/api/stream?pin=${encodeURIComponent(activePin)}`);

    globalEventSource.onopen = () => {
      emitEvent('init', {
        agents: [
          { id: 'deputy', status: 'ready', last_thought: 'Zamenik Šefa spreman.' },
          { id: 'connector', status: 'active', last_thought: 'SSE stream i bridge watchdog aktivan.' },
          { id: 'gh_worker', status: 'ready', last_thought: 'GitHub CLI radnik u pripravnosti.' },
          { id: 'android', status: 'ready', last_thought: 'Android Studio specijalista u pripravnosti.' }
        ],
        keyring: {
          accounts: [
            { id: 'acc_1', email: 'primary.dev@gmail.com', quota: 100 },
            { id: 'acc_2', email: 'build.runner@gmail.com', quota: 95 }
          ]
        },
        scarcity: false
      });
    };

    globalEventSource.addEventListener('agent_output', (event) => {
      try {
        const payload = JSON.parse(event.data);
        emitEvent('agent_update', {
          agent_id: payload.agent_id,
          status: 'executing',
          last_thought: payload.line
        });
      } catch (e) {}
    });

    globalEventSource.addEventListener('power_mode_change', (event) => {
      try {
        const payload = JSON.parse(event.data);
        emitEvent('power_mode_changed', payload);
      } catch (e) {}
    });

    return globalEventSource;
  } catch (e) {
    console.warn('connectSSE failed:', e);
    return null;
  }
}

export function connectBridgeSSE({ bridgeUrl = activeBridgeUrl, onMessage, onError }) {
  const es = connectSSE(bridgeUrl);
  if (!es) return null;

  if (onMessage) {
    es.onmessage = (event) => {
      try { onMessage(JSON.parse(event.data)); } catch (e) {}
    };
  }
  if (onError) es.onerror = onError;
  return es;
}
