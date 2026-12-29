# Chaturanga Enhancement Roadmap

Current version: **2.9.2**

## Versioning rule

- Increment the **patch** version for small UI, accessibility, sound, or usability features.
- Increment the **minor** version for substantial gameplay systems.
- Add each completed feature to `versionHist.html`.
- Mark completed items here with `[x]` and their released version.

## High priority

- [x] Move history panel with algebraic notation and move numbers — 2.2.0
- [x] First/previous/next/last move navigation — 2.2.0
- [x] Game clocks with Blitz, Rapid, and Classical presets — 2.3.0
- [x] Move, capture, check, and checkmate sounds — 2.2.0
- [x] Sound mute control and saved preference — 2.2.0
- [x] Promotion picker for queen, rook, bishop, or knight — 2.2.0
- [x] Save and load games using PGN — 2.4.0
- [x] Drag-and-drop piece movement — 2.2.0
- [x] Touch-friendly piece movement — 2.2.0
- [x] Captured-piece and material-advantage display — 2.2.0

## Core gameplay

- [x] Human vs engine mode — 2.5.0
- [x] Local two-player mode — 2.5.0
- [x] Engine vs engine mode — 2.5.0
- [x] Beginner through expert difficulty presets — 2.5.0
- [x] Premoves while the engine is thinking — 2.6.0
- [x] Undo/takeback confirmation — 2.7.0
- [x] Opening name and variation detection — 2.8.0
- [x] Hint action with best-move arrow — 2.8.3
- [x] Limited hint allowance or cooldown — 2.8.5

## Analysis and learning

- [ ] Move evaluation graph
- [ ] Blunder, mistake, and inaccuracy feedback
- [ ] Compare played moves with the engine choice
- [ ] Analysis mode for switching sides and exploring positions
- [ ] Board arrows and marked squares
- [ ] Replay completed games move by move
- [x] Checkmate, stalemate, and draw result dialog — 2.9.1

## Appearance and accessibility

- [x] Multiple board color themes — 2.8.6
- [x] Multiple piece sets — 2.8.6
- [x] Keyboard square navigation — 2.9.2
- [x] Enter to select/move and Escape to cancel — 2.9.2
- [x] Focus-mode keyboard shortcut — 2.8.10
- [x] High-contrast board option — 2.8.11
- [x] Reduced-motion option — 2.8.9
- [x] Responsive compact controls for small screens — 2.8.8

## Persistence and convenience

- [ ] Persist guide, sound, theme, and thinking-time settings
- [ ] Persist focus-mode preference
- [x] Recent-games history — 2.9.0
- [x] Copy current FEN action — 2.8.12
- [ ] Copy game PGN action
- [x] Export and print game notation — 2.8.13

## Suggested implementation order

1. Move history and move navigation
2. Sound and mute control
3. Promotion picker
4. Clocks
5. Drag-and-drop and touch movement
6. Captured pieces and material score
7. PGN save/load
8. Difficulty and game modes
9. Hints, opening detection, and analysis
10. Themes, accessibility, and persistence

## Completed

- Move history and move navigation — 2.2.0
- Move/capture/check/checkmate sounds and mute preference — 2.2.0
- Promotion picker — 2.2.0
- Drag/drop and touch movement — 2.2.0
- Captured pieces and material advantage — 2.2.0
- Game clocks with Blitz, Rapid, and Classical presets — 2.3.0
- Save and load games using PGN — 2.4.0
- Human vs Engine, Local Two-Player, and Engine vs Engine modes — 2.5.0
- Beginner through Expert difficulty presets — 2.5.0
- Premoves while the engine is thinking — 2.6.0
- Undo/takeback confirmation — 2.7.0
- Opening name and variation detection — 2.8.0
- Hint action with best-move arrow — 2.8.3
- Three hints per game — 2.8.5
- Board themes and piece styles — 2.8.6
- Board-first viewport layout with compact controls — 2.8.8
- Saved motion preference with system, reduced, and full animation options — 2.8.9
- Alt+Shift+O shortcut to toggle Options — 2.8.10
- Saved high-contrast board option — 2.8.11
- Copy current FEN with clipboard feedback — 2.8.12
- Print-friendly complete move notation and existing PGN download — 2.8.13
- Twenty recent games with automatic saving, manual saving, and reopening — 2.9.0
- Game-result dialog with review and new-game actions — 2.9.1
- Keyboard board navigation, selection, moves, and cancellation — 2.9.2
