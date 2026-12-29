#!/usr/bin/env python3
"""
AI Office — Windows Antigravity Sovereign Bridge Server v2.0
Natively connects the Web & Mobile UI to your Windows PROJEKTI workspace.
Runs entirely on Python standard library (no external pip dependencies).
Port: 5050
"""

import http.server
import socketserver
import json
import os
import sys
import subprocess
import threading
import datetime
import urllib.parse
import shutil

PORT = int(os.environ.get("BRIDGE_PORT", 5050))
DEFAULT_PIN = os.environ.get("BRIDGE_PIN", "7777")
WORKSPACE_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
AI_OFFICE_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MASTER_BOARD_PATH = os.path.join(WORKSPACE_ROOT, "PROJECTS_MASTER_BOARD.md")
POWER_STATE_FILE = os.path.join(AI_OFFICE_ROOT, "bridge", "power_state.json")
CHECKPOINT_FILE = os.path.join(AI_OFFICE_ROOT, "bridge", "checkpoint.json")
LOGS_DIR = os.path.join(AI_OFFICE_ROOT, "bridge", "agent_logs")

# Ensure logs dir exists
os.makedirs(LOGS_DIR, exist_ok=True)

# Power state management: "AUTO" vs "MANUAL"
current_power_mode = "AUTO"

def load_power_mode():
    global current_power_mode
    if os.path.exists(POWER_STATE_FILE):
        try:
            with open(POWER_STATE_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                current_power_mode = data.get("mode", "AUTO")
        except Exception:
            current_power_mode = "AUTO"
    return current_power_mode

def save_power_mode(mode):
    global current_power_mode
    current_power_mode = mode if mode in ["AUTO", "MANUAL"] else "AUTO"
    try:
        with open(POWER_STATE_FILE, "w", encoding="utf-8") as f:
            json.dump({
                "mode": current_power_mode,
                "updated_at": datetime.datetime.now().isoformat(),
                "description": "AUTO: dynamic token rotation. MANUAL: zero autonomous spending without explicit command."
            }, f, indent=2)
    except Exception as e:
        print(f"Error saving power mode: {e}")
    return current_power_mode

load_power_mode()

# SSE Clients list for live broadcasting
sse_clients = []
sse_lock = threading.Lock()

def broadcast_sse(event_type, data):
    payload = f"event: {event_type}\ndata: {json.dumps(data)}\n\n".encode("utf-8")
    with sse_lock:
        to_remove = []
        for client in sse_clients:
            try:
                client.wfile.write(payload)
                client.wfile.flush()
            except Exception:
                to_remove.append(client)
        for client in to_remove:
            if client in sse_clients:
                sse_clients.remove(client)

def discover_runtime_environment():
    """Dynamically locates local CLI tools, active processes, and project paths."""
    # 1. Antigravity CLI
    agy_candidates = [
        os.path.expanduser(r"~\.gemini\bin\agy.exe"),
        r"C:\Users\Dusan-B\.gemini\bin\agy.exe",
        shutil.which("agy") or shutil.which("agy.exe")
    ]
    agy_path = next((p for p in agy_candidates if p and os.path.exists(p)), None)

    # 2. GitHub CLI
    gh_candidates = [
        r"C:\Program Files\GitHub CLI\gh.exe",
        shutil.which("gh") or shutil.which("gh.exe")
    ]
    gh_path = next((p for p in gh_candidates if p and os.path.exists(p)), None)

    # 3. Android Studio & Gradlew
    gradlew_candidates = [
        os.path.join(WORKSPACE_ROOT, "StaKlopatiAndroidStudio", "android", "gradlew.bat"),
        os.path.join(AI_OFFICE_ROOT, "android", "gradlew.bat")
    ]
    gradlew_path = next((p for p in gradlew_candidates if p and os.path.exists(p)), None)

    # 4. Check if studio64.exe is running
    is_studio_running = False
    try:
        tasklist_out = subprocess.check_output(
            ["tasklist", "/FI", "IMAGENAME eq studio64.exe", "/FO", "CSV"],
            stderr=subprocess.DEVNULL
        ).decode("utf-8", errors="ignore")
        is_studio_running = "studio64.exe" in tasklist_out.lower()
    except Exception:
        pass

    return {
        "workspace_root": WORKSPACE_ROOT,
        "ai_office_root": AI_OFFICE_ROOT,
        "power_mode": current_power_mode,
        "tools": {
            "agy": {"path": agy_path, "available": agy_path is not None},
            "gh": {"path": gh_path, "available": gh_path is not None},
            "gradlew": {"path": gradlew_path, "available": gradlew_path is not None},
            "android_studio": {"running": is_studio_running}
        },
        "timestamp": datetime.datetime.now().isoformat()
    }

class BukowskiProcessManager:
    """Runs commands in isolated process contexts with dedicated logging per agent."""
    @staticmethod
    def execute_isolated(agent_id, command_args, cwd=None, env_vars=None):
        agent_log_file = os.path.join(LOGS_DIR, f"{agent_id}.log")
        custom_env = os.environ.copy()
        if env_vars:
            custom_env.update(env_vars)

        start_time = datetime.datetime.now().isoformat()
        with open(agent_log_file, "a", encoding="utf-8") as log_f:
            log_f.write(f"\n--- [SESSION START: {start_time}] ---\nCMD: {' '.join(command_args)}\nCWD: {cwd}\n")

        try:
            proc = subprocess.Popen(
                command_args,
                cwd=cwd or WORKSPACE_ROOT,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                env=custom_env,
                shell=False
            )
            output_lines = []
            for line in proc.stdout:
                output_lines.append(line)
                with open(agent_log_file, "a", encoding="utf-8") as log_f:
                    log_f.write(line)
                # Broadcast live log line to UI via SSE
                broadcast_sse("agent_output", {
                    "agent_id": agent_id,
                    "line": line.rstrip()
                })
            proc.wait()
            success = (proc.returncode == 0)
            return {
                "success": success,
                "return_code": proc.returncode,
                "output": "".join(output_lines),
                "log_file": agent_log_file
            }
        except Exception as e:
            err_msg = f"Execution failed: {str(e)}\n"
            with open(agent_log_file, "a", encoding="utf-8") as log_f:
                log_f.write(err_msg)
            return {"success": False, "error": str(e), "log_file": agent_log_file}

class BridgeHandler(http.server.BaseHTTPRequestHandler):
    def _send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Bridge-PIN")

    def _verify_pin(self):
        auth_header = self.headers.get("Authorization", "")
        pin_header = self.headers.get("X-Bridge-PIN", "")
        token = ""
        if auth_header.startswith("Bearer "):
            token = auth_header[7:].strip()
        elif pin_header:
            token = pin_header.strip()
        else:
            query = urllib.parse.urlparse(self.path).query
            params = urllib.parse.parse_qs(query)
            token = params.get("pin", [""])[0]

        # Check PIN
        if token == DEFAULT_PIN or DEFAULT_PIN == "":
            return True
        return False

    def _send_json(self, status_code, data):
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self._send_cors_headers()
        self.end_headers()
        self.wfile.write(json.dumps(data, indent=2).encode("utf-8"))

    def _send_unauthorized(self):
        self._send_json(401, {"error": "Unauthorized", "message": "Nevažeći ili nedostajući PIN token za Bridge."})

    def do_OPTIONS(self):
        self.send_response(200)
        self._send_cors_headers()
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            self._send_json(200, {
                "status": "online",
                "version": "4.1",
                "timestamp": datetime.datetime.now().isoformat(),
                "workspace": WORKSPACE_ROOT,
                "power_mode": current_power_mode,
                "pin_required": bool(DEFAULT_PIN)
            })
            return

        if path == "/api/stream":
            # SSE streaming
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.send_header("Cache-Control", "no-cache")
            self.send_header("Connection", "keep-alive")
            self._send_cors_headers()
            self.end_headers()
            with sse_lock:
                sse_clients.append(self)
            # Keep open
            try:
                while True:
                    threading.Event().wait(3600)
            except Exception:
                pass
            finally:
                with sse_lock:
                    if self in sse_clients:
                        sse_clients.remove(self)
            return

        # Protected GET routes
        if not self._verify_pin():
            self._send_unauthorized()
            return

        if path == "/api/system/status":
            env_info = discover_runtime_environment()
            self._send_json(200, env_info)
        elif path == "/api/power-mode":
            self._send_json(200, {"power_mode": current_power_mode})
        elif path == "/api/task/checkpoint":
            checkpoint_data = {}
            if os.path.exists(CHECKPOINT_FILE):
                try:
                    with open(CHECKPOINT_FILE, "r", encoding="utf-8") as f:
                        checkpoint_data = json.load(f)
                except Exception:
                    checkpoint_data = {}
            self._send_json(200, checkpoint_data)
        else:
            self._send_json(404, {"error": "Not Found", "path": path})

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if not self._verify_pin():
            self._send_unauthorized()
            return

        content_length = int(self.headers.get("Content-Length", 0))
        body_raw = self.rfile.read(content_length).decode("utf-8") if content_length > 0 else "{}"
        try:
            body = json.loads(body_raw)
        except Exception:
            body = {}

        if path == "/api/power-mode":
            new_mode = body.get("mode", "AUTO")
            updated = save_power_mode(new_mode)
            broadcast_sse("power_mode_change", {"power_mode": updated})
            self._send_json(200, {"success": True, "power_mode": updated})

        elif path == "/api/task/checkpoint":
            try:
                with open(CHECKPOINT_FILE, "w", encoding="utf-8") as f:
                    json.dump(body, f, indent=2)
                self._send_json(200, {"success": True, "saved": body})
            except Exception as e:
                self._send_json(500, {"error": str(e)})

        elif path == "/api/task":
            prompt = body.get("prompt", "")
            agent_ids = body.get("agentIds", ["deputy"])
            project_id = body.get("projectId", "custom")

            now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
            log_entry = f"| `{now_str}` | AI Office Bridge ({', '.join(agent_ids)}) | Procesuiran zadatak: {prompt[:60]}... |\n"

            if os.path.exists(MASTER_BOARD_PATH):
                try:
                    with open(MASTER_BOARD_PATH, "a", encoding="utf-8") as f:
                        f.write(log_entry)
                except Exception:
                    pass

            self._send_json(200, {
                "status": "completed",
                "output": f"✅ Zadatak je uknjižen u sistem.\n• Projekat: {project_id}\n• Angažovani: {', '.join(agent_ids)}\n• Vreme: {now_str}\n• Režim rada: {current_power_mode}"
            })

        elif path == "/api/antigravity/run":
            prompt = body.get("prompt", "")
            agent_id = body.get("agent_id", "deputy")
            env_info = discover_runtime_environment()
            agy_path = env_info["tools"]["agy"]["path"]

            if not agy_path:
                self._send_json(400, {"error": "Antigravity CLI (agy.exe) nije pronađen na sistemu."})
                return

            cmd = [agy_path, "-p", prompt, "--dangerously-skip-permissions"]
            result = BukowskiProcessManager.execute_isolated(agent_id, cmd, cwd=WORKSPACE_ROOT)
            self._send_json(200 if result.get("success") else 500, result)

        elif path == "/api/gh/run":
            args = body.get("args", ["repo", "view"])
            agent_id = body.get("agent_id", "gh_worker")
            env_info = discover_runtime_environment()
            gh_path = env_info["tools"]["gh"]["path"]

            if not gh_path:
                self._send_json(400, {"error": "GitHub CLI (gh.exe) nije pronađen na sistemu."})
                return

            cmd = [gh_path] + args
            result = BukowskiProcessManager.execute_isolated(agent_id, cmd, cwd=WORKSPACE_ROOT)
            self._send_json(200 if result.get("success") else 500, result)

        elif path == "/api/android/build":
            agent_id = body.get("agent_id", "android")
            env_info = discover_runtime_environment()
            gradlew_path = env_info["tools"]["gradlew"]["path"]

            if not gradlew_path:
                self._send_json(400, {"error": "gradlew.bat nije pronađen u radnom prostoru."})
                return

            gradle_dir = os.path.dirname(gradlew_path)
            cmd = [gradlew_path, "assembleDebug"]
            result = BukowskiProcessManager.execute_isolated(agent_id, cmd, cwd=gradle_dir)
            self._send_json(200 if result.get("success") else 500, result)

        elif path == "/api/fs/explorer":
            target_path = body.get("path", WORKSPACE_ROOT)
            if not os.path.exists(target_path):
                self._send_json(400, {"error": f"Putanja ne postoji: {target_path}"})
                return

            try:
                if os.path.isdir(target_path):
                    subprocess.Popen(["explorer.exe", target_path])
                else:
                    subprocess.Popen(["explorer.exe", "/select,", target_path])
                self._send_json(200, {"success": True, "opened": target_path})
            except Exception as e:
                self._send_json(500, {"error": str(e)})

        else:
            self._send_json(404, {"error": "Endpoint ne postoji", "path": path})

def run_server():
    print("==================================================")
    print("🚀 AI OFFICE — Windows Antigravity Bridge Server v2.0")
    print(f"📍 Radni folder: {WORKSPACE_ROOT}")
    print(f"🌐 Sluša na: http://localhost:{PORT}")
    print(f"🔑 PIN zaštita aktivna (Default PIN: {DEFAULT_PIN})")
    print(f"⚡ Power Režim: {current_power_mode}")
    print("==================================================")
    with socketserver.TCPServer(("", PORT), BridgeHandler) as httpd:
        httpd.serve_forever()

if __name__ == "__main__":
    run_server()
