/**
 * Keyring & Power Control Service v4.1
 * Manages Gmail/Gemini account pool, round-robin token rotation, 
 * Power Control Panel (AUTO vs MANUAL modes), and zero-loss last_thought checkpoints.
 */

const STORAGE_KEY_KEYRING = 'ai_office_keyring_v4';
const STORAGE_KEY_POWER_MODE = 'ai_office_power_mode';

export const POWER_MODES = {
  AUTO: 'AUTO',
  MANUAL: 'MANUAL'
};

const DEFAULT_ACCOUNTS = [
  { id: 'acc_1', email: 'primary.dev@gmail.com', alias: 'Nalog 1 (Primarni Dev)', quota: 100, active: true },
  { id: 'acc_2', email: 'build.runner@gmail.com', alias: 'Nalog 2 (Build & CI)', quota: 95, active: true },
  { id: 'acc_3', email: 'deep.research@gmail.com', alias: 'Nalog 3 (Deep Thinking)', quota: 90, active: true },
  { id: 'acc_4', email: 'qa.auditor@gmail.com', alias: 'Nalog 4 (QA & Testovi)', quota: 85, active: true },
  { id: 'acc_5', email: 'emergency.backup@gmail.com', alias: 'Nalog 5 (Rezervni)', quota: 100, active: true }
];

export class KeyringManager {
  constructor() {
    this.accounts = this._loadAccounts();
    this.currentIndex = 0;
    this.powerMode = this._loadPowerMode();
    this.checkpoints = {};
  }

  _loadAccounts() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_KEYRING);
      return stored ? JSON.parse(stored) : DEFAULT_ACCOUNTS;
    } catch {
      return DEFAULT_ACCOUNTS;
    }
  }

  _saveAccounts() {
    try {
      localStorage.setItem(STORAGE_KEY_KEYRING, JSON.stringify(this.accounts));
    } catch (e) {
      console.warn('Keyring save error:', e);
    }
  }

  _loadPowerMode() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_POWER_MODE);
      return (stored === POWER_MODES.MANUAL) ? POWER_MODES.MANUAL : POWER_MODES.AUTO;
    } catch {
      return POWER_MODES.AUTO;
    }
  }

  setPowerMode(mode) {
    if (mode === POWER_MODES.AUTO || mode === POWER_MODES.MANUAL) {
      this.powerMode = mode;
      try {
        localStorage.setItem(STORAGE_KEY_POWER_MODE, mode);
      } catch (e) {
        console.warn('Power mode save error:', e);
      }
    }
    return this.powerMode;
  }

  getPowerMode() {
    return this.powerMode;
  }

  isAutonomousExecutionAllowed(agentId, isAllowedInManual = false) {
    if (this.powerMode === POWER_MODES.AUTO) {
      return true;
    }
    // In MANUAL mode, only explicitly authorized operations proceed
    return isAllowedInManual;
  }

  getCurrentAccount() {
    return this.accounts[this.currentIndex] || this.accounts[0];
  }

  rotateAccount(reason = 'Round-Robin / Quota Refresh') {
    const prevAccount = this.getCurrentAccount();
    this.currentIndex = (this.currentIndex + 1) % this.accounts.length;
    const nextAccount = this.getCurrentAccount();

    console.info(`[Keyring] Rotiran nalog: ${prevAccount.alias} -> ${nextAccount.alias} (${reason})`);
    return nextAccount;
  }

  saveCheckpoint(agentId, thought, taskDetails = {}) {
    const checkpoint = {
      agentId,
      last_thought: thought,
      details: taskDetails,
      accountUsed: this.getCurrentAccount().email,
      timestamp: new Date().toISOString()
    };
    this.checkpoints[agentId] = checkpoint;
    return checkpoint;
  }

  getCheckpoint(agentId) {
    return this.checkpoints[agentId] || null;
  }

  getState() {
    return {
      powerMode: this.powerMode,
      activeAccount: this.getCurrentAccount(),
      currentIndex: this.currentIndex,
      totalAccounts: this.accounts.length,
      accounts: this.accounts
    };
  }
}

export const keyring = new KeyringManager();
export default keyring;

