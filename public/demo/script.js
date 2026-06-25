/* =============================================================================
 * World Cup Prediction — Scout Report Demo
 * Vanilla HTML/CSS/JS. No frameworks, no network calls, no data collection.
 *
 * Modules in this file:
 *   1. CONFIG & DEFAULTS
 *   2. VALIDATION
 *   3. PREDICTION MODES (rule-based, weighted, mock LLM)
 *   4. UI / SCREEN ROUTING
 *   5. TEST CASES (console-based unit tests)
 * ===========================================================================*/

/* ----------------------------- 1. CONFIG --------------------------------- */

// Neutral defaults used when a field is invalid or missing.
const DEFAULTS = {
  form: 2,
  injuries: 0,
  home: "No",
  attack: 5,
};

// Allowed ranges for numeric fields.
const RANGES = {
  form:     { min: 0, max: 5 },
  injuries: { min: 0, max: 5 },
  attack:   { min: 0, max: 10 },
};

// Friendly labels for each mode.
const MODE_LABEL = {
  rule:     "Rule-Based",
  weighted: "Simple Model",
  llm:      "LLM Explainer",
};

/* ----------------------------- 2. VALIDATION ----------------------------- */

/**
 * Validate a single field value. Returns { ok, value, error }.
 *  - If the value is missing/out-of-range, ok=false and value=neutral default.
 */
function validateField(name, raw) {
  if (name === "home") {
    if (raw === "Yes" || raw === "No") return { ok: true, value: raw, error: "" };
    return { ok: false, value: DEFAULTS.home, error: "Pick Yes or No." };
  }

  const range = RANGES[name];
  const num = Number(raw);
  if (raw === "" || raw === null || Number.isNaN(num)) {
    return { ok: false, value: DEFAULTS[name], error: "Required number." };
  }
  if (!Number.isInteger(num)) {
    return { ok: false, value: DEFAULTS[name], error: "Whole numbers only." };
  }
  if (num < range.min || num > range.max) {
    return {
      ok: false,
      value: DEFAULTS[name],
      error: `Must be between ${range.min} and ${range.max}.`,
    };
  }
  return { ok: true, value: num, error: "" };
}

/**
 * Validate all four inputs at once.
 * Returns { values, hadErrors, messages[] }.
 * Invalid values are auto-replaced with neutral defaults.
 */
function validateAll(rawInputs) {
  const fields = ["form", "home", "injuries", "attack"];
  const values = {};
  const messages = [];
  let hadErrors = false;

  fields.forEach((f) => {
    const result = validateField(f, rawInputs[f]);
    values[f] = result.value;
    if (!result.ok) {
      hadErrors = true;
      messages.push(`${f}: ${result.error} (using default ${result.value})`);
    }
  });

  return { values, hadErrors, messages };
}

/* ----------------------------- 3. PREDICTION MODES ----------------------- */

/**
 * Mode 1 — Rule-Based.
 * Apply threshold adjustments to Team A's score (Team B baseline = 0).
 */
function predictRuleBased({ form, injuries, home }) {
  let scoreA = 0;
  const scoreB = 0;
  const reasons = [];

  if (form >= 4) {
    scoreA += 2;
    reasons.push(`Strong recent form (${form}/5) adds +2 to Team A.`);
  } else {
    reasons.push(`Form (${form}/5) is below the +2 threshold (≥4).`);
  }

  if (injuries >= 3) {
    scoreA -= 2;
    reasons.push(`Heavy injury list (${injuries}) subtracts −2 from Team A.`);
  } else {
    reasons.push(`Injuries (${injuries}) are below the penalty threshold (≥3).`);
  }

  if (home === "Yes") {
    scoreA += 1;
    reasons.push(`Home advantage adds +1 to Team A.`);
  } else {
    reasons.push(`No home advantage — no bonus applied.`);
  }

  const winner = scoreA > scoreB ? "Team A" : scoreA < scoreB ? "Team B" : "Draw";
  return { winner, reasons, scoreA, scoreB };
}

/**
 * Mode 2 — Simple Weighted Model.
 * total = attack*40 + form*25 + injuries*15 + (home==Yes ? 1:0)*20.
 * NOTE per spec: winner = Team A if total > 0 else Team B.
 * Confidence band based on |total|.
 */
function predictWeighted({ attack, form, injuries, home }) {
  const homeBit = home === "Yes" ? 1 : 0;
  const total =
    attack * 40 + form * 25 + injuries * 15 + homeBit * 20;

  const winner = total > 0 ? "Team A" : "Team B";
  const abs = Math.abs(total);
  let confidence = "low";
  if (abs >= 20 && abs < 1e9) confidence = "high"; // ≥ 20
  if (abs >= 10 && abs < 20)  confidence = "medium";
  if (abs >= 20)              confidence = "high";

  const reasons = [
    `Attack strength contributes ${attack}×40 = ${attack * 40} points.`,
    `Form ${form}×25 (${form * 25}) and injuries ${injuries}×15 (${injuries * 15}) add to the model.`,
    `Home advantage contributes ${homeBit * 20}. Total score = ${total}.`,
  ];

  return { winner, reasons, total, confidence };
}

/**
 * Mode 3 — Mock LLM Explainer.
 * Simulates an LLM call: produces a natural-language explanation
 * and picks a winner via a simple heuristic, no external API.
 */
function predictLLM({ form, injuries, home, attack }) {
  // Heuristic "model" that an LLM might roughly approximate.
  const homeBoost = home === "Yes" ? 1 : 0;
  const teamAIndex = attack + form - injuries + homeBoost;
  const winner = teamAIndex >= 6 ? "Team A" : "Team B";

  // Build a small natural-language narrative.
  const formText =
    form >= 4 ? "in excellent recent form"
      : form >= 2 ? "in steady form"
      : "struggling for form";
  const injuryText =
    injuries >= 3 ? "dealing with a long injury list"
      : injuries >= 1 ? "managing minor injury concerns"
      : "at full fitness";
  const homeText =
    home === "Yes" ? "with the home crowd behind them" : "playing away from home";
  const attackText =
    attack >= 8 ? "a fearsome attacking unit"
      : attack >= 5 ? "a balanced attacking threat"
      : "a blunt attack";

  const narrative =
    `Scouting view: Team A enters ${formText}, ${injuryText}, ` +
    `${homeText}, and fielding ${attackText}. ` +
    `On balance the model leans toward ${winner}.`;

  const reasons = [
    narrative,
    `Heuristic index for Team A = attack(${attack}) + form(${form}) − injuries(${injuries}) + home(${homeBoost}) = ${teamAIndex}.`,
    `Threshold of 6 separates a Team A pick from a Team B pick.`,
  ];

  return { winner, reasons };
}

/** Dispatch helper. */
function runPrediction(mode, values) {
  switch (mode) {
    case "rule":     return predictRuleBased(values);
    case "weighted": return predictWeighted(values);
    case "llm":      return predictLLM(values);
    default:         throw new Error(`Unknown mode: ${mode}`);
  }
}

/* ----------------------------- 4. UI / ROUTING --------------------------- */

const screens = {
  mode:   document.getElementById("screen-mode"),
  input:  document.getElementById("screen-input"),
  result: document.getElementById("screen-result"),
};
const modeLabelEl = document.getElementById("mode-label");
const form        = document.getElementById("input-form");
const toastEl     = document.getElementById("toast");

let currentMode = null;

function showScreen(name) {
  Object.entries(screens).forEach(([k, el]) => {
    el.classList.toggle("hidden", k !== name);
  });
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.remove("show"), 3000);
}

function clearFieldErrors() {
  form.querySelectorAll(".field").forEach((f) => f.classList.remove("has-error"));
  form.querySelectorAll(".error").forEach((e) => (e.textContent = ""));
}

function setFieldError(name, message) {
  const input = form.querySelector(`[name="${name}"]`);
  if (!input) return;
  input.closest(".field").classList.add("has-error");
  const errEl = form.querySelector(`[data-error-for="${name}"]`);
  if (errEl) errEl.textContent = message;
}

// Mode selection buttons.
document.querySelectorAll(".mode-card").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentMode = btn.dataset.mode;
    modeLabelEl.textContent = MODE_LABEL[currentMode];
    clearFieldErrors();
    showScreen("input");
  });
});

// Back to mode selection.
document.getElementById("back-to-mode").addEventListener("click", () => {
  showScreen("mode");
});

// Per-field live validation.
form.querySelectorAll("input, select").forEach((el) => {
  el.addEventListener("change", () => {
    const result = validateField(el.name, el.value);
    if (!result.ok) {
      setFieldError(el.name, result.error);
    } else {
      el.closest(".field").classList.remove("has-error");
      const errEl = form.querySelector(`[data-error-for="${el.name}"]`);
      if (errEl) errEl.textContent = "";
    }
  });
});

// Form submit -> validate -> predict -> render.
form.addEventListener("submit", (e) => {
  e.preventDefault();
  clearFieldErrors();

  const raw = {
    form:     form.form.value,
    home:     form.home.value,
    injuries: form.injuries.value,
    attack:   form.attack.value,
  };

  const { values, hadErrors, messages } = validateAll(raw);

  if (hadErrors) {
    // Mark every offending field and patch the form to show the defaults used.
    messages.forEach((msg) => {
      const name = msg.split(":")[0];
      setFieldError(name, "Auto-filled with neutral default.");
      const inp = form.querySelector(`[name="${name}"]`);
      if (inp) inp.value = values[name];
    });
    showToast("Some fields were invalid — neutral defaults applied.");
  }

  const result = runPrediction(currentMode, values);
  renderResult(currentMode, result);
  showScreen("result");
});

// "Try another mode" -> reset to mode screen.
document.getElementById("try-another").addEventListener("click", () => {
  currentMode = null;
  showScreen("mode");
});

function renderResult(mode, result) {
  document.getElementById("result-mode").textContent = `Mode: ${MODE_LABEL[mode]}`;
  document.getElementById("result-winner").textContent = `Predicted winner: ${result.winner}`;

  const confEl = document.getElementById("result-confidence");
  if (mode === "weighted") {
    confEl.textContent = `Confidence: ${result.confidence.toUpperCase()} (score ${result.total})`;
  } else {
    confEl.textContent = "";
  }

  const list = document.getElementById("result-reasons");
  list.innerHTML = "";
  result.reasons.slice(0, 3).forEach((r) => {
    const li = document.createElement("li");
    li.textContent = r;
    list.appendChild(li);
  });
}

/* ----------------------------- 5. TEST CASES ----------------------------- */
/*
 * These are simple console-based unit tests that run on page load.
 * Open the browser DevTools console to see PASS / FAIL output.
 *
 * Test Case 1 — Rule-Based, strong Team A:
 *   form=5, injuries=1, home=Yes, attack=7
 *   Rules: form≥4 → +2,  injuries<3 → 0,  home=Yes → +1
 *   scoreA = 3, scoreB = 0  ⇒ winner = "Team A"
 *
 * Test Case 2 — Simple Weighted Model, baseline-ish inputs:
 *   form=2, injuries=0, home=No, attack=5
 *   total = 5*40 + 2*25 + 0*15 + 0*20 = 250
 *   total > 0 ⇒ winner = "Team A", |total|=250 ≥ 20 ⇒ confidence = "high"
 */
function runTests() {
  const tests = [];

  // -- Test 1 --
  const t1 = predictRuleBased({ form: 5, injuries: 1, home: "Yes", attack: 7 });
  tests.push({
    name: "Test 1 — Rule-Based picks Team A",
    pass: t1.winner === "Team A" && t1.scoreA === 3,
    detail: t1,
  });

  // -- Test 2 --
  const t2 = predictWeighted({ form: 2, injuries: 0, home: "No", attack: 5 });
  tests.push({
    name: "Test 2 — Weighted model picks Team A with high confidence",
    pass: t2.winner === "Team A" && t2.total === 250 && t2.confidence === "high",
    detail: t2,
  });

  console.groupCollapsed("%cWorld Cup Prediction — self-tests", "color:#1f4e79;font-weight:bold;");
  tests.forEach((t) => {
    const tag = t.pass ? "%cPASS" : "%cFAIL";
    const color = t.pass ? "color:#166534;font-weight:bold;" : "color:#b91c1c;font-weight:bold;";
    console.log(`${tag} %c${t.name}`, color, "color:inherit;", t.detail);
  });
  console.groupEnd();
}

runTests();