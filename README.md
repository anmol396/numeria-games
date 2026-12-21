# Q.E.D Crew — Numeria Games (National Mathematics Day 2026)

A collection of 9 retro cartridge-style math and logic mini-games built for **National Mathematics Day 2026**. Designed to run smoothly on both laptops and mobile phones with tactile sound effects, QR quick-launch support, and a clean cartridge carousel hub.

## Live Demo
- **Hub:** https://anmol396.github.io/numeria-games/ (or `https://anmol396.github.io/numeria-games/?v=9` to bypass browser cache)

## Featured Games (09 Cartridges)

| Nº | Game | Category | File |
|---|---|---|---|
| 01 | **Code Breaker** | Logic | `code_breaker.html` |
| 02 | **Crack the Code** | Deduction | `crack_the_code.html` |
| 03 | **Mathemagician** | Arithmetic | `mathemagician.html` |
| 04 | **Memorix** | Memory | `memorix.html` |
| 05 | **Numerge** | Numbers | `numerge.html` |
| 06 | **RouteRush** | Paths | `routerush.html` |
| 07 | **Snap Symmetry** | Geometry | `snap_symmetry.html` |
| 08 | **StickIt** | Spatial | `stickit.html` |
| 09 | **Tangram Takeover** | Shapes | `tangram_takeover.html` |

## Key Features
- **Hero Splash Screen:** Clean Q.E.D Crew landing screen with orbital math symbols and floating mini-cartridges.
- **Interactive Cartridge Carousel:** Smooth left/right navigation, keyboard arrow support (`←` / `→`), direct `01–09` number pills, and a live sliding indicator bar.
- **Responsive Design:** Tailored layouts for both desktop and mobile screens.
- **Web Audio API SFX:** Tactile retro sound effects with a persistent `Sound on / Sound off` toggle (`localStorage`).
- **Quick Hub Return:** Every game includes a `← All games` button (`index.html#games`) that skips the splash screen and returns straight to the cartridge carousel.
- **QR Code Sharing:** Built-in QR modal for scanning and launching either the hub or any individual game directly on mobile.

## Project Structure
```text
numeria-games/
├── index.html                  # Splash screen & cartridge carousel hub
├── shared/
│   └── cartridge/
│       ├── cartridge.css       # Shared retro hardware styles & responsive layout
│       ├── catalog.js          # Game catalog metadata (numbers, titles, accents, links)
│       ├── audio.js            # Shared Web Audio API sound effects & mute state
│       └── launcher.js         # Carousel rendering, navigation, boot & QR modal logic
├── qr/                         # Generated PNG QR codes for hub & games
└── *.html                      # Individual standalone game cartridges (01–09)
```

## Running Locally
1. Clone this repository:
   ```bash
   git clone https://github.com/anmol396/numeria-games.git
   ```
2. Open `index.html` in any modern browser (or use a local server such as `python -m http.server 8000`).
