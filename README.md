Catch the Falling Stars - small browser game

Files:
- `index.html` - main page with canvas
- `style.css` - styles
- `game.js` - game logic

How to run:
- Easiest: open `index.html` in a browser (double-click) — some browsers restrict local file audio/requests but this game is static and should work.
- Recommended: run a local server and open http://localhost:8000

  # from PowerShell (in project folder)
  Set-Location -Path "c:\Users\J\Desktop\Game"; python -m http.server 8000

Controls:
- Keyboard: Arrow Left / Arrow Right or A / D to move the paddle. Press Space to Pause/Resume.
- Mouse: move over the canvas to move the paddle.
- Touch: touch or drag on mobile screen to move.

New features added:
- High score saved in your browser (localStorage).
- Pause / Resume (Space key or Pause button).
- Toggleable sound (simple beeps) via the Sound button.

Goal: Catch falling stars to score points. Missing a star costs a life. Game ends when lives reach 0.

Enjoy! If you'd like more changes (music, levels, power-ups, animated sprites), tell me which and I'll implement them.