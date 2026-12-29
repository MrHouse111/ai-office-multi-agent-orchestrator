# 📜 PROTOKOL: KREIRANJE NOVOG RADNOG MESTA I PERSONE AGENTA

**Autoritet:** 👑 Šef Mark House (Mark)  
**Verzija:** 4.1  
**Svrha:** Standardizovan i autonoman proces uvođenja novih agenata u AI Kancelariju bez veštačkih ograničenja.

---

## 🎯 1. Osnovni Principi
1. **Maksimalna Direktnost i Sažetost:** Sva uputstva, `persona.md` i pravila moraju biti kratka, hirurški precizna i operativna (nema esejistike ili praznog hoda).
2. **Neograničen i Adaptivan Upitnik:** Agent zadužen za kreiranje novog kolege postavlja **onoliko pitanja koliko mu je neophodno** da bi dobio sve ključne informacije (nema limita na 5 pitanja).
3. **Automatsko Dodeljivanje Gmail Naloga:** Ako korisnik ne odabere specifičan nalog, agent automatski preuzima trenutno aktivni nalog iz Keyring rotacije u kancelariji.
4. **Bukowski Izolacija:** Svaki novi agent dobija svoj nezavisni log bafer i procesni kontekst u `bridge/agent_logs/<agent_id>.log`.

---

## 📋 2. Faze Protokola

### Faza A: Dinamički Upitnik (Intervju)
Agent-kreator (Zamenik ili zaduženi agent) pokreće interaktivni dijalog sa Šefom Markom ili nadređenim:
* *Koja je osnovna svrha novog radnog mesta?*
* *Koje alate (CLI, API, IDE) novi agent primarno koristi?*
* *Koje su stroge zabrane i bezbednosna ograničenja?*
* *Da li ima dozvolu za rad u MANUAL režimu Power Control Panela?*
* *(Dodatna pitanja po proceni kreatora dok se ne razjasne svi detalji)*

### Faza B: Generisanje Suverene Strukture
Na disku se u `agents/<novi_id>/` kreira:
```
agents/<novi_id>/
├── identity.json         ← UUID, ime, uloga, CLI motor, dozvola za MANUAL mod
├── persona.md            ← Kratka pravila, "Ko Sam Ja", "Moja Pravila"
└── memory/
    ├── working.json      ← Trenutni zadatak i last_thought
    ├── decisions.json    ← Dnevnik donetih odluka sa ID-jevima
    └── long_term.md      ← Trajne smernice i naučene lekcije
```

### Faza C: Registracija u Sistemu
1. Novi agent se upisuje u `agents/registry.json`.
2. Dodaje se u interfejs kancelarije (`src/agents/index.js` ili dinamički preko bridge API-ja).
3. Otvara se njegov Bukowski terminal kanal.

