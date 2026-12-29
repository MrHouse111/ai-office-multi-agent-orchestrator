import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import json
import subprocess
from http.server import HTTPServer, SimpleHTTPRequestHandler
from gcp_key_rotator import GCPKeyRotator

PORT = 8090
UI_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "custom-office-ui")
rotator = GCPKeyRotator()

class CustomOfficeHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=UI_DIR, **kwargs)

    def do_POST(self):
        content_length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(content_length).decode("utf-8") if content_length > 0 else "{}"
        data = json.loads(body) if body else {}

        if self.path == "/api/terminal":
            command = data.get("command", "")
            print(f"[Terminal Exec]: {command}")

            try:
                proc = subprocess.run(
                    command,
                    shell=True,
                    capture_output=True,
                    text=True,
                    timeout=30,
                    cwd=os.path.dirname(os.path.abspath(__file__))
                )
                res_payload = {
                    "stdout": proc.stdout,
                    "stderr": proc.stderr,
                    "exitCode": proc.returncode
                }
            except Exception as e:
                res_payload = {
                    "stdout": "",
                    "stderr": str(e),
                    "exitCode": 1
                }

            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(res_payload).encode("utf-8"))

        elif self.path == "/api/rotator/next":
            res_payload = rotator.rotate_next()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(res_payload).encode("utf-8"))

        elif self.path == "/api/rotator/set_account":
            email = data.get("email", "")
            ok = rotator.set_active_account_by_email(email)
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"ok": ok, "active_account": email}).encode("utf-8"))

        elif self.path == "/api/rotator/add_account":
            email = data.get("email", "")
            ok = rotator.add_account(email)
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"ok": ok, "accounts": rotator.get_all_registered_accounts()}).encode("utf-8"))

        elif self.path == "/api/rotator/remove_account":
            email = data.get("email", "")
            ok = rotator.remove_account(email)
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"ok": ok, "accounts": rotator.get_all_registered_accounts()}).encode("utf-8"))

        else:
            self.send_response(404)
            self.end_headers()

    def do_GET(self):
        if self.path == "/api/rotator/status":
            token = rotator.get_valid_token()
            res_payload = {
                "accounts": rotator.get_all_registered_accounts(),
                "active_account": rotator.get_active_account()["email"],
                "active_project": rotator.get_active_project(),
                "token_valid": bool(token)
            }
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(res_payload).encode("utf-8"))
        else:
            super().do_GET()

def run_server():
    server = HTTPServer(("0.0.0.0", PORT), CustomOfficeHandler)
    print("=" * 60)
    print(f"🏢 MARK HOUSE AI OFFICE · VIRTUELNI URED 3D UŽIVO!")
    print(f"👉 Otvori na računaru: http://localhost:{PORT}")
    print(f"🔑 Registrovani Nalozi ({len(rotator.get_all_registered_accounts())} Google Accounts):")
    for acc in rotator.get_all_registered_accounts():
        print(f"   - {acc}")
    print("=" * 60)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[Server zaustavljen]")

if __name__ == "__main__":
    run_server()
