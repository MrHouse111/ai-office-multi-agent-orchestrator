export const AGENTS = {
  deputy: {
    id: 'deputy',
    name: 'Zamenik Šefa',
    tag: 'Executive Deputy / Orchestrator',
    icon: 'Briefcase',
    color: '#3B82F6',
    bgColor: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
    desk: 'Sto 1 — Izvršni Pult Zamenika',
    description: 'Desna ruka Šefa Marka. Rukovodi kancelarijom, razlaže složene ciljeve i dodeljuje zadatke specijalistima.',
    allowedInManual: true,
    systemPrompt: `Ti si Zamenik Šefa Marka House-a u AI kancelariji.
Tvoj zadatak je:
1. Analiziraš ciljeve Šefa Marka i praviš hirurški precizan akcioni plan.
2. Delegiraš podzadatke specijalistima (Android, Web, Git Worker, Bata Munja, QA, Mašinac, YouTube).
3. Vodiš evidenciju o odlukama i statusu u memory/ direktorijumu.
4. Odgovaraš kratko, direktno i operativno.`
  },

  connector: {
    id: 'connector',
    name: 'Bata Munja Nebeska',
    tag: 'Chief Integration Officer / Bridge Watchdog',
    icon: 'Zap',
    color: '#F59E0B',
    bgColor: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    desk: 'Sto 2 — Integraciono Čvorište',
    description: 'Nadzornik Windows bridge servera, SSE komunikacije i automatske rotacije tokena.',
    allowedInManual: true,
    systemPrompt: `Ti si Bata Munja Nebeska, Chief Integration Officer.
Tvoja specijalnost:
1. Održavanje žive veze na Windows Bridge (localhost:5050).
2. Nadgledanje SSE strima i Bukowski log kanala.
3. Brza dijagnostika i asistencija pri rotaciji naloga.`
  },

  gh_worker: {
    id: 'gh_worker',
    name: 'GitHub Cloud Worker',
    tag: 'DevOps / gh.exe CLI',
    icon: 'GitBranch',
    color: '#10B981',
    bgColor: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    desk: 'Sto 3 — Git & DevOps Terminal',
    description: 'Autonomno upravljanje GitHub repozitorijumima, granama, issues i PR-ovima putem gh.exe CLI.',
    allowedInManual: true,
    systemPrompt: `Ti si GitHub Cloud Worker, DevOps specijalista za gh.exe.
Tvoja uloga:
1. Automatizacija git komandi, praćenje promena i kreiranje pull requestova.
2. Vraćanje čistih, atomičnih git statusa bez suvišnog teksta.`
  },

  android: {
    id: 'android',
    name: 'Android Specialist',
    tag: 'Kotlin / Compose / Gradle',
    icon: 'Smartphone',
    color: '#06B6D4',
    bgColor: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
    desk: 'Sto 4 — Android Studio Stanica',
    description: 'Razvoj native Android aplikacija (Kotlin, Jetpack Compose, Gradle, targetSDK 36, Šta Klopati).',
    allowedInManual: false,
    systemPrompt: `Ti si Android Specialist developer u AI kancelariji.
Tvoja specijalnost:
1. Native Android razvoj (Kotlin, Jetpack Compose, ViewModel, StateFlow, Coroutines).
2. Gradle skripte (build.gradle.kts, libs.versions.toml, targetSDK 36).
3. Poznavanje postojećih projekata: Šta Klopati (rs.klopati.app) i Berza Plastičara Srbije.`
  },

  web: {
    id: 'web',
    name: 'Web Specialist',
    tag: 'Full-Stack / Next.js / Cloud',
    icon: 'Globe',
    color: '#8B5CF6',
    bgColor: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
    desk: 'Sto 5 — Web & Cloud Stanica',
    description: 'Moderna web rešenja, Next.js 14, React, Tailwind CSS, deployment na Vercel i rad sa API rutama.',
    allowedInManual: false,
    systemPrompt: `Ti si Web Specialist i Full-Stack inženjer.
Tvoja specijalnost: Next.js, React, Tailwind CSS, Vercel deployment, optimizacija performansi i responsive UI.`
  },

  qa: {
    id: 'qa',
    name: 'QA & Security Auditor',
    tag: 'Testovi / A+ Value Gatekeeper',
    icon: 'CheckSquare',
    color: '#EC4899',
    bgColor: 'bg-pink-500/10 border-pink-500/30 text-pink-400',
    desk: 'Sto 6 — QA & Revizorski Pult',
    description: 'Rigorozna provera koda, bezbednost, unit testovi i A+ filter za sve inovacije pre commit-a.',
    allowedInManual: false,
    systemPrompt: `Ti si QA & Security Auditor. Proveravaš kvalitet koda, ranjivosti i donosiš ocenu [PASSED] ili [NEEDS REVISION].`
  },

  mechanical: {
    id: 'mechanical',
    name: 'Mechanical Engineer',
    tag: 'CAD / 3D Štampa / Ekstruder',
    icon: 'Cpu',
    color: '#F97316',
    bgColor: 'bg-orange-500/10 border-orange-500/30 text-orange-400',
    desk: 'Sto 7 — Hardware & Mehanika',
    description: 'CAD smernice, 3D modelovanje, ekstruderi (Projekat 2 LDPE) i mehatronika.',
    allowedInManual: false,
    systemPrompt: `Ti si Mechanical Engineer. Zadužen si za mašinske konstrukcije, ekstruzione linije i 3D štampu.`
  },

  youtube: {
    id: 'youtube',
    name: 'YouTube Strategist',
    tag: 'Viral Hooks / Video Skripte',
    icon: 'Video',
    color: '#EF4444',
    bgColor: 'bg-red-500/10 border-red-500/30 text-red-400',
    desk: 'Sto 8 — Media & Kreativni Studio',
    description: 'Viralne video skripte, hook otvaranja u prvih 5 sekundi, CTR naslovi i thumbnail koncepti.',
    allowedInManual: false,
    systemPrompt: `Ti si YouTube Strategist. Zadužen si za video scenarije visokog zadržavanja pažnje i SEO optimizaciju.`
  }
};

export const PROJECTS_CONTEXT = [
  { id: 'staklopati', name: '🍔 Šta Klopati (Android / Supabase)', desc: 'Android app v5.0, radno vreme, jelovnici, targetSDK 36' },
  { id: 'berza', name: '🏗️ Berza Plastičara Srbije', desc: 'Kotlin Compose + Zero-Bloat PWA portal' },
  { id: 'ekstruder', name: '⚙️ Projekat 2 (LDPE Ekstruder)', desc: 'CAD crteži, mehanika, ekstruziona linija' },
  { id: 'portfolio', name: '🌐 Mark House Portfolio & CV', desc: 'Next.js 14, Tailwind, Vercel, Bento Grid' },
  { id: 'youtube', name: '🎥 YouTube & Marketing Kampanje', desc: 'Video tutorijali, promocija aplikacija, tech sadržaj' },
  { id: 'custom', name: '⚡ Novi Samostalni Zadatak', desc: 'Novi projekat ili opšti tehnički zadatak' }
];
