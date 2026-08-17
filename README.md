# ⏳ TIME WARP — A Temporal Mystery

A story-driven time-travel mystery game. Work through **3 levels** across **1888 London**, **2150 Neo-Metro**, and the impossible space between moments — **The Drift** — to recover three stolen anchors and save the timeline from the Chronophage.

## 🎮 Play it

Just double-click `index.html` — no server or build step needed. (Or run `python -m http.server` in this folder and open http://localhost:8000)

## 🕹️ Controls

| Action | Input |
|---|---|
| Investigate | Click glowing markers |
| Advance dialogue | Click the dialogue box / Space / Enter |
| Journal | `J` or journal button |
| Time Machine | `T` or clock button |
| Close / back | `Esc` |

## 🧩 Levels

1. **Level 1 — The First Rift** · Whitechapel, 1888
   Talk to **Horace Whitfield**, read the backward rift, recover the **Celestial Orrery**.
2. **Level 2 — The Archive Heist** · Neo-Metro, 2150
   Consult **Andromeda-7**, scan the Archive terminal, recover the **Memory Crystal**.
3. **Level 3 — The Drift** · Between Moments
   Find **Quantum**, read the shattered clock, recover the **Chrono Key**.
4. **Finale** — Return to the Lab, initialize the **Timeline Core** and put every anchor back in its true moment.

## 🎚️ Difficulty

| Mode | Markers | Labels | Hints | Core puzzle |
|---|---|---|---|---|
| **Easy** | Bright | Always visible | Full guidance | Shows each anchor's destination |
| **Medium** | Pulsing | On hover | Era hints | No hints |
| **Hard** | Faint | On hover | Objective only | No hints |

## 👥 Characters

- **Horace Whitfield** — Master Horologist of 1888. His chrono-compass heard the timeline tear.
- **Andromeda-7** — Curator of the Temporal Archive, 2150. Every page of history is her library.
- **Quantum** — The Erased One. He stole the anchors. He is also the only one who can close the wound.

## 🗂️ Files

```
game/
├── index.html      # UI shell + styles
├── js/
│   ├── tw-data.js  # story data: characters, eras, levels, clues, dialogues
│   ├── tw-draw.js  # canvas rendering: scenes, characters, effects
│   └── tw-game.js  # engine: state, dialogue, time travel, levels, puzzle, audio
└── README.md
```

Progress, level and difficulty are saved automatically in your browser (localStorage).
