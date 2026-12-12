# Crido

Die Social-Media-App, die deinen Planeten-Score und deinen Sozial-Score spielerisch nach oben bringt.
Freiwillig, nur unter Freunden, für den Planeten.

**Stand: Phase 0 – klickbarer Prototyp (PWA, Beispieldaten, alles lokal im Browser gespeichert).

**Design:** Comic-/Kartenspiel-Look mit Maskottchen „Erdi“. Farben: Signal Black #282828, Creamy Milk #F8F3EC, Watermelon #FF5E54 (Social), Malachite #2BBF5D (Enviro), Azure #1283EB (Community), Lemon #FFE459 (Highlights), Amethyst #7B61FF (Team). Schriften: Archivo Black, Patrick Hand, Space Grotesk.**

## Was der Prototyp kann

- **Start + Quiz (Level 0):** 16 Fragen in 5 Kapiteln (Mobilität, Ernährung, Wohnen, Konsum, Soziales), XP pro Antwort
- **Start-Credit:** Enviro- und Social-Score (250–800 von max. 1000) und dein „größter Hebel“
- **Home:** Score, Streak, Daily Quest, aktive Quests, Community Goal, Tipp
- **Quests:** Quest-Markt mit Filter, Wochenansicht frei/belegt, Quest annehmen → Foto-Beleg → erledigt melden, Wochenlimit
- **Social:** Live-Ranking gegen Freunde, Events (dabei sein), Aktivität mit High Five, Freunde einladen (Teilen-Link)
- **Profil:** Level/XP, Pixel-Skins (ab Level freischaltbar), Score-Log, ehrlich melden (auch Minuspunkte), Neustart

## Entwickeln

```bash
npm install
npm run dev        # Dev-Server, auch im WLAN erreichbar (Handy!)
npm run build      # Produktions-Build nach dist/ (inkl. Service Worker / PWA)
npm run preview    # Build lokal ansehen
python3 scripts/inline.py dist crido-prototyp.html   # alles in eine HTML-Datei packen
```

## Aufbau

```
src/
  data/quiz.ts        Quizfragen, Start-Score-Berechnung
  data/content.ts     Beispiel-Quests, Freunde, Events, Tipps
  store.ts            Spielzustand (zustand, gespeichert in localStorage)
  components/         UI-Bausteine (Pixel-Avatar, Nav, Sheet, Toast, QuestSheet)
  screens/            Onboarding, Home, Social, Quests, Profil
  index.css           Design-Tokens aus den Mockups
```

## Roadmap

1. **Phase 0 – Prototyp** ✅ testen lassen: „Würdet ihr das mit euren Freunden spielen?“
2. **Phase 1 – MVP:** Login + Datenbank (Supabase), echte Freundesliste, Foto-Upload, Bestätigung durch Freunde, 20 Quests
3. **Phase 2 – Pilot:** Uni-Community, Quests von lokalen Partnern, Kalender (nur frei/belegt)
4. **Phase 3 – Scale:** Sponsored Quests, Team-Version, mehr Städte

## Online testen (GitHub Pages)

Jeder Push auf `main` baut die App und veröffentlicht sie unter
https://davidsass2005-ai.github.io/Crido/ (Workflow: `.github/workflows/pages.yml`).
Einmalig nötig: im Repo unter Settings → Pages bei „Source“ **GitHub Actions** wählen.
