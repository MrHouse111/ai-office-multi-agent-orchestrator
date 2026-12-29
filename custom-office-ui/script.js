// JAVASCRIPT LOGIC FOR MARK HOUSE AI OFFICE 3D (A1 ALFA)
let activeAgent = "mozak";
let registeredAccounts = [];

const agentMap = {
  gazda: "Dušan Balešević (Mark House / Gazda)",
  zamenik: "Zamenik Agent (Vice President)",
  mozak: "AI Director (Mozak)",
  sekretarica: "Sekretarica",
  radio_dj: "Voice DJ Voditelj",
  onboarding: "Restaurant Auditor",
  safety: "Community Safety",
  android: "Android Specialist",
  web: "Web Specialist",
  qa: "QA Reviewer",
  mechanical: "Mechanical Engineer",
  youtube: "YouTube Strategist",
  sistem_inzenjer: "System & Infrastructure Agent"
};

document.addEventListener("DOMContentLoaded", () => {
  fetchRotatorStatus();
});

function fetchRotatorStatus() {
  fetch("/api/rotator/status")
    .then(res => res.json())
    .then(data => {
      if (data.active_account) {
        registeredAccounts = data.accounts || [];
        document.getElementById("activeAccLabel").innerText = `👤 ${data.active_account}`;
        appendTermLine("sys", `[GCP ROTATOR]: Aktivni nalog -> ${data.active_account} | Projekat -> ${data.active_project}`);
      }
    })
    .catch(() => {});
}

function rotateGcpAccount() {
  fetch("/api/rotator/next", { method: "POST" })
    .then(res => res.json())
    .then(data => {
      document.getElementById("activeAccLabel").innerText = `👤 ${data.account}`;
      appendTermLine("sys", `[GCP ROTATOR]: Rotacija izvršena -> Aktivni nalog: ${data.account} | Projekat: ${data.project}`);
      fetchRotatorStatus();
    })
    .catch(() => {});
}

/* MODAL: ACCOUNT MANAGER */
function openAccountModal() {
  renderAccountsList();
  document.getElementById("accountModal").classList.remove("hidden");
}

function closeAccountModal() {
  document.getElementById("accountModal").classList.add("hidden");
}

function renderAccountsList() {
  const container = document.getElementById("modalAccountsList");
  container.innerHTML = "";

  fetch("/api/rotator/status")
    .then(res => res.json())
    .then(data => {
      const active = data.active_account;
      const list = data.accounts || [];

      list.forEach(email => {
        const isActive = email === active;
        const div = document.createElement("div");
        div.className = `account-item ${isActive ? "active" : ""}`;
        div.innerHTML = `
          <span class="acc-email">${email} ${isActive ? '👑 (Aktivno)' : ''}</span>
          <div class="acc-actions">
            ${!isActive ? `<button class="btn-acc-select" onclick="selectAccount('${email}')">Aktiviraj</button>` : ''}
            <button class="btn-acc-remove" onclick="removeAccount('${email}')">Ukloni</button>
          </div>
        `;
        container.appendChild(div);
      });
    });
}

function selectAccount(email) {
  fetch("/api/rotator/set_account", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  })
  .then(res => res.json())
  .then(() => {
    fetchRotatorStatus();
    renderAccountsList();
  });
}

function addNewAccount() {
  const emailInput = document.getElementById("newAccountEmail");
  const email = emailInput.value.trim();
  if (!email || !email.includes("@")) return;

  fetch("/api/rotator/add_account", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  })
  .then(res => res.json())
  .then(() => {
    emailInput.value = "";
    fetchRotatorStatus();
    renderAccountsList();
  });
}

function removeAccount(email) {
  fetch("/api/rotator/remove_account", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  })
  .then(res => res.json())
  .then(() => {
    fetchRotatorStatus();
    renderAccountsList();
  });
}

function triggerGcloudBrowserLogin() {
  appendTermLine("cmd", "$ gcloud auth login");
  executeTermCmd("C:\\Users\\Dusan-B\\AppData\\Local\\Google\\Cloud SDK\\google-cloud-sdk\\bin\\gcloud.cmd auth login");
  closeAccountModal();
}

/* MODAL: USER GUIDE */
function openGuideModal() {
  document.getElementById("guideModal").classList.remove("hidden");
}

function closeGuideModal() {
  document.getElementById("guideModal").classList.add("hidden");
}

function gitAutoPush() {
  appendTermLine("cmd", "$ git add . && git commit -m 'Auto-Save Mark House AI Office' && git push");
  executeTermCmd("git add . && git commit -m \"Auto-Save Mark House AI Office\" && git push");
}

function startBoardroomMeeting() {
  const topic = prompt("Unesite temu za AI Boardroom Sastanak (npr. Optimizacija rada i projekata):");
  if (!topic) return;

  openAgentChat("mozak");
  appendChatMessage("agent", `📊 Pokrećem AI Boardroom Sastanak na temu: "${topic}". Pozivam Zamenika Agenta, QA Reviewer-a i Sistem Inženjera u sobu za sastanke...`);

  setTimeout(() => {
    appendChatMessage("agent", `👑 Zamenik Agent: "Preuzeo sam vođenje sastanka. Analiziramo temu i pripremamo odluke tima..."`);
    appendTermLine("sys", `[AI BOARDROOM]: Sastanak u toku na temu: "${topic}"`);
  }, 1000);
}

function openAgentChat(agentId) {
  activeAgent = agentId;
  const name = agentMap[agentId] || agentId;
  document.getElementById("chatAgentName").innerText = `💬 Čat sa ${name}`;
  appendChatMessage("agent", `Pozdrav Gazda! Ja sam ${name}. Kako mogu da pomognem na projektu danas?`);
}

function handleChatKey(e) {
  if (e.key === "Enter") {
    sendChatMessage();
  }
}

function sendChatMessage() {
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text) return;

  appendChatMessage("user", text);
  input.value = "";

  setTimeout(() => {
    const name = agentMap[activeAgent] || activeAgent;
    appendChatMessage("agent", `Primio sam instrukciju "${text}". Preuzimam obradu i pokrećem izvođenje...`);
    appendTermLine("cmd", `[EXECUTING]: Agent ${name} -> ${text}`);
  }, 600);
}

function appendChatMessage(sender, text) {
  const container = document.getElementById("chatMessages");
  const div = document.createElement("div");
  div.className = `msg msg-${sender}`;
  if (sender === "user") {
    div.innerHTML = `<strong>Vi:</strong> ${text}`;
  } else {
    const name = agentMap[activeAgent] || agentIdMapName();
    div.innerHTML = `<strong>${name}:</strong> ${text}`;
  }
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function agentIdMapName() {
  return agentMap[activeAgent] || activeAgent;
}

// TERMINAL LOGIC
function handleTermKey(e) {
  if (e.key === "Enter") {
    const input = document.getElementById("termInput");
    const cmd = input.value.trim();
    if (!cmd) return;

    appendTermLine("cmd", `$ ${cmd}`);
    input.value = "";

    executeTermCmd(cmd);
  }
}

function executeTermCmd(cmd) {
  if (cmd === "clear") {
    clearTerminal();
    return;
  }

  fetch("/api/terminal", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ command: cmd })
  })
  .then(res => res.json())
  .then(data => {
    if (data.stdout) appendTermLine("out", data.stdout);
    if (data.stderr) appendTermLine("err", data.stderr);
  })
  .catch(err => {
    appendTermLine("err", `[SYSTEM ERROR]: Greška pri izvršavanju komande.`);
  });
}

function appendTermLine(type, text) {
  const term = document.getElementById("termOutput");
  const p = document.createElement("p");
  p.className = `term-line ${type}`;
  p.innerText = text;
  term.appendChild(p);
  term.scrollTop = term.scrollHeight;
}

function clearTerminal() {
  document.getElementById("termOutput").innerHTML = "";
}
