# Own-words note — complete this yourself

**Do not submit this template unchanged.** The assignment requires this page to be written by you without AI. Start your final page with the exact sentence:

Written by me, without AI.

Explain the kit in your own five steps:
1. How the page loads the library.
In the browser, ConsentKit is typically loaded via a <script> tag that exposes it globally, whereas in Node.js environments, it handles module loading (like CommonJS/ES modules) for testing or server-side checks.
2. How the developer configures purposes.
The developer passes a configuration object defining the consent categories (along with labels, such as English and Hindi text), which ConsentKit runs through config validation before initializing.
3. How the panel records the visitor's choice.
When the banner appears, the visitor accepts, rejects, or customizes categories; the kit serializes their selection and writes it to consent storage (like localStorage or cookies).
4. How the `data-consent` script gate works.
The applyGates function reads the saved preferences using a fail-closed safeRead helper (defaulting to denied if storage is missing or corrupted) and only activates or executes <script> tags whose data-consent attribute matches an approved purpose.
5. How a visitor reopens Privacy choices and withdraws consent.
Clicking the Privacy choices trigger reopens the consent panel so the visitor can toggle categories off; saving the updated state overwrites storage and re-runs the withdrawal flow to stop or block those purposes.

Two weaknesses I personally found and how I would fix them:
- Weakness 1: ______________________________________________
  Fix: ______________________________________________________
- Weakness 2: ______________________________________________
  Fix: ______________________________________________________

Three reflection lines:
- What was hardest: _________________________________________
- What I am not sure about: __________________________________
- What I would improve next: _________________________________
