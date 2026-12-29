## Chess Game Project

This project implements a computerized chess game using HTML, CSS, and JavaScript.

### Project Description

This project allows you to play chess against a computer opponent or another human player. It includes:

* A chessboard representation using HTML and CSS.
* Move generation logic for both players.
* Functionality to check for valid moves and checkmate conditions.
* (Optional) AI logic for the computer opponent (search techniques can be implemented here).

### Getting Started

1. **Clone the repository:**

```bash
git clone https://github.com/Ranganagth/MoonKnight.git
```

2. **Open the index.html file** in your web browser.

   > ***DEMO:*** https://chaduranga.xtgem.com

### Usage

1. You can play against the computer by making moves on the chessboard. The computer will then generate its own move.
2. Select **Play as** White or Black, then choose **New game** to apply your choice. White moves first.
3. Human vs Engine starts untimed by default. The engine's thinking time limits each search; the optional game clock limits each player's total time. Clock presets are countdowns without increments.
4. Choose Local Two-Player or Engine vs Engine from the game mode menu.
5. On a human turn, choose **Show hint** to see the engine's suggested move as an arrow. Three successful hints are available per game, shared by both players in local play; **New game** resets the allowance. In timed games, your clock continues running while the hint is calculated.
6. The board fills the browser window, with coordinates that follow its orientation. Main actions appear below the board and active clocks stay by the players. Use **Options** for settings, move history, and analysis; the panel scrolls independently when there is enough screen height.
7. Choose a **Board theme** and **Piece style** (Original, Modern, Classic, or Geometric) in the controls. Changes apply immediately and are remembered for your next visit.
8. Under **Options**, choose **Animations**: use your system preference (default), reduce motion, or enable full animations. Your choice applies immediately and is remembered.
9. Press **Alt+Shift+O** to open or close **Options**. The shortcut is inactive while editing text, using a select menu, or responding to a dialog.
10. Enable **High-contrast board** in Options for white and dark-blue squares. This saved setting keeps your piece style and restores your selected board theme when switched off.
11. Open **Options → Position (FEN)** and select **Copy FEN** to copy the current board position. If clipboard access is blocked, the panel reports the error so you can copy the displayed position manually.
12. Choose **Print notation** under **Options → Move history** to print the complete move list or save it as a PDF through your browser's print dialog. Printing hides the board and settings and removes the move list's scroll limit. Use **Download .pgn** under **PGN save and load** for a reusable game file.
13. **Options → Recent games** keeps up to 20 games in this browser. Games with moves save automatically when they end or before **New game**, loading PGN, or setting a new position; **Save game** saves unfinished games on demand. Repeated saves update the same entry. **Open saved game** saves your current game first and opens the chosen game in untimed local play, preserving its starting position, moves, and result. Clock balances are not restored. Browser storage is not a backup—download PGN for permanent storage. If saving fails, starting a new game is blocked to avoid losing the unsaved game.
14. A result dialog shows the winner or draw and its reason when a game ends, including timeouts. Choose **Review board** (or press Escape) to dismiss it, or **New game** to play again. Reviewing or reopening a completed game does not repeatedly show the dialog.
15. **Keyboard play:** Tab to the board, then use arrow keys to navigate in the direction shown on screen, including after flipping the board. Press **Enter** or **Space** to select a piece and again on its destination to move or capture. **Escape** cancels selection and any queued premove. Tab leaves the board normally. Square labels identify the coordinate and piece; promotion uses the existing keyboard-accessible picker.

### Dependencies

* HTML5
* CSS3
* JavaScript

<!--
### Contributing

We welcome contributions to this project! Please see the CONTRIBUTING.md file for guidelines on how to contribute.

### License

This project is licensed under the (insert your chosen license here).

### Authors

* (List your name(s) and any collaborators)

**Additional sections you may want to consider:**

* Screenshots or demonstration of the game.
* Known limitations of the current implementation.
* Future development plans for the project.
-->
