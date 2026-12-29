import { createClient } from '@supabase/supabase-js';

const STORAGE_KEY = 'ai_office_tasks_v1';
const SETTINGS_KEY = 'ai_office_settings_v1';

export function getLocalSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {
    provider: 'gemini', // 'gemini' | 'groq'
    geminiKey: '',
    groqKey: '',
    bridgeUrl: 'http://localhost:5050',
    supabaseUrl: '',
    supabaseAnonKey: '',
    githubToken: '',
    githubRepo: ''
  };
}

export function saveLocalSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {}
}

export function getLocalTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return [];
}

export function saveLocalTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {}
}

/**
 * Initializes Supabase client if credentials exist
 */
export function initSupabase(url, key) {
  if (!url || !key) return null;
  try {
    return createClient(url, key);
  } catch (err) {
    console.error('Supabase init failed:', err);
    return null;
  }
}

/**
 * Commits a generated file or task step to GitHub
 */
export async function commitToGitHub({ token, repo, path, content, message }) {
  if (!token || !repo) {
    throw new Error('GitHub token ili repozitorijum nisu podešeni u Podešavanjima.');
  }

  // Check if file exists to get SHA for update
  const getUrl = `https://api.github.com/repos/${repo}/contents/${path}`;
  let sha = undefined;
  
  try {
    const res = await fetch(getUrl, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });
    if (res.ok) {
      const data = await res.json();
      sha = data.sha;
    }
  } catch (e) {}

  const putUrl = `https://api.github.com/repos/${repo}/contents/${path}`;
  const utf8Bytes = new TextEncoder().encode(content);
  let binary = '';
  for (let i = 0; i < utf8Bytes.length; i++) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  const base64Content = btoa(binary);

  const body = {
    message: message || `AI Office commit: ${path}`,
    content: base64Content
  };
  if (sha) body.sha = sha;

  const response = await fetch(putUrl, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || `GitHub greška (${response.status})`);
  }

  return await response.json();
}
