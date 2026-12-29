# AI Office Multi-Agent Orchestrator & Engineering Workstation

Više-agentno radno okruženje i lokalni orkestracioni most (`React` + `Vite` + `Tailwind CSS` + `Python Bridge Runner`) projektovano za koordinaciju specijalizovanih inženjerskih AI agenata nad lokalnim softverskim i mašinskim projektima sa računara ili mobilnog uređaja.

---

## Arhitektura Sistema

1. **Interaktivno IDE i Vizuelno Okruženje (`src/`)**
   - `IdeWorkspaceLayout.jsx` & `IsometricOfficeCanvas.jsx` - Pregled aktivnih agenata, statusa zadataka i radnih tokova u realnom vremenu.
   - `LiveTreeViewer.jsx`, `CodeViewer.jsx` & `BottomTerminalDrawer.jsx` - Direktan uvid u strukturu projektnih fajlova, izmene koda i izlazne logove izvršavanja.
   - `TaskCreator.jsx` & `RightInspectorDrawer.jsx` - Strukturisano delegiranje zadataka po ulogama i inspekcija izlaza svakog agenta pre prihvatanja izmena.
2. **Hibridni Multi-LLM Ruter i Lokalni Trezor Ključeva (`src/services/`)**
   - `gemini.js` & `groq.js` - Ruter za paralelno korišćenje modela (Google Gemini i Groq Llama) sa automatskim prebacivanjem po tipu zadatka (arhitektura, kodiranje, brza revizija).
   - `keyring.js` & `storage.js` - Klijentsko upravljanje kredencijalima i stanjem sesije bez hardkodovanja ključeva u izvorni kod.
3. **Python Lokalni Izvršni Most (`bridge/bridge_runner.py` & `custom_office_server.py`)**
   - Lagani Python HTTP/bridge servis koji povezuje veb interfejs sa lokalnim fajl-sistemom, Git repozitorijumima i jednokoradnim build/test komandama.
4. **Specijalizovane Inženjerske Uloge (`agents/`)**
   - Koordinisani profili za vođenje projekta (Lead PM), Android/Kotlin razvoj, Full-Stack Web arhitekturu, Python parametarski CAD inženjering i bezbednosnu/QA reviziju koda.

## Lokalno Pokretanje

```bash
cp .env.example .env
npm install
npm run build
```

Za pokretanje lokalnog Python mosta:
```bash
python custom_office_server.py
```

## Autor
**Dušan Balešević** (GitHub handle: `Mark House` / `@MrHouse111`)
- Portfolio: https://dusan-balesevic.vercel.app