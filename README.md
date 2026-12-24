# Match Predictor

Create a beginner‑friendly single‑page web application for a “World Cup Prediction” demo with the following specifications:

- Theme: Scout‑report style (simple, clean layout).
- Prediction target: Winner (Team A / Team B).
- Input fields (all client‑side, no data sent to a server):
  • Recent form – number, range 0‑5.
  • Home advantage – dropdown with “Yes” / “No”.
  • Injuries count – number, range 0‑5.
  • Attack strength – number, range 0‑10.
- Three prediction modes must be offered:
  1. **Rule‑Based** – apply the exact threshold rules:
     • If form ≥ 4 → add +2 to Team A score.  
     • If injuries ≥ 3 → subtract −2 from Team A score.  
     • If home = Yes → add +1 to Team A score.  
     The higher final score wins.
  2. **Simple Weighted Model** – compute a score using the weights:
     • rating (use attack strength) weight 40  
     • form weight 25  
     • injuries weight 15  
     • home advantage weight 20  
     Calculate: total = (attackStrength×40) + (form×25) + (injuries×15) + (homeYes?×20).  
     Winner = Team A if total > 0 else Team B.  
     Attach a confidence band: low (abs(total) < 10), medium (10 ≤ abs(total) < 20), high (abs(total) ≥ 20).
  3. **LLM Explainer** – simulate an LLM call that receives the four inputs and returns a short natural‑language explanation plus the predicted winner (you may hard‑code a simple mapping or a “mock” function that returns plausible text).  

- Output: For the selected mode display the predicted winner and 2‑3 bullet‑styled reasons derived from the mode’s logic.  
- Missing‑data handling: Validate each field on change. If a field is missing or out of range, show an inline error, auto‑fill with neutral defaults (form = 2, injuries = 0, home = No, attackStrength = 5), and display a warning toast.  
- UI flow:
  1. Landing / Mode selection screen with three buttons (“Rule‑Based”, “Simple Model”, “LLM Explainer”).  
  2. Single input screen (same fields for all modes) with a “Predict” button.  
  3. Result screen showing winner, confidence (for Simple Model), and bullet reasons; a “Try another mode” button returns to step 1.  
- Technical constraints:
  • Use vanilla HTML, CSS, and JavaScript only (no external frameworks).  
  • No personal data collection and no gambling‑related language (e.g., “bet”, “wager”).  
  • Code must be well‑commented, modular, and ready for a 60‑minute workshop.  
  • Include unit‑test style comments or console logs covering the two test scenarios described in the build spec (Test Case 1 and Test Case 2).  

Return the complete source code (index.html, style.css, script.js) in a single response, ready to be saved as separate files and opened in a browser.  

All requirements above must be satisfied exactly as written.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b93ca4ae-2b2d-4bb2-9d44-a6139228e79d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
