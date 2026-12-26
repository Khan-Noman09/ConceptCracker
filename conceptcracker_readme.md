# ConceptCracker

> **Engineering Deconstruction Studio** — Turn dense code snippets, lecture notes, mathematical derivations, digital logic equations, and stack traces into calm, structured mental models.

Live Demo: **[conceptcracker.vercel.app](https://conceptcracker.vercel.app)**

---

## Overview

**ConceptCracker** helps computer science and engineering students move beyond passive AI chat and copy-paste answers toward durable, exam-ready comprehension. Instead of returning a wall of text, every concept is broken down across four focused study layers calibrated to the learner's immediate goal.

### Key Features

* **Four-Layer Deconstruction Studio:**
  1. **01 · Core Intuition:** Plain-English summary, real-world mental model analogy, and an annotated key code/formula block.
  2. **02 · Step-by-Step Trace:** Sequential walkthrough showing how variables, memory addresses, or logical states evolve.
  3. **03 · Traps & Edge Cases:** Time/space complexity strip alongside highlighted exam pitfalls and concrete guardrails.
  4. **04 · Quick Check:** Active-recall diagnostic questions with hidden explanations to verify understanding.
* **Depth Calibration:** Switch on demand between **Intuitive**, **Exam-Ready**, and **Deep Systems** modes.
* **Bring-Your-Own-Key (BYOK) Multi-Provider Support:** Connect your own **Google Gemini** or **Nebius Token Factory** API key directly in the browser (`sessionStorage`-scoped per tab session) with optional custom model selection.
* **Zero-Key Interactive Samples:** Built-in presets (`C · Pointer Swap`, `Java · Recursion Tree`, `Logic · Full Adder`) work offline without an API key so new visitors can preview the full four-tab workflow immediately.
* **Local Study Vault & Clean Exports:** Save concepts locally (`localStorage`), copy formatted Markdown for Notion/Obsidian, or print an ink-friendly study sheet.
* **Editorial Accessibility & Dual Themes:** Designed with an *Oxford Botanical* palette (**Warm Paper** light mode and **Midnight Study** dark mode), full keyboard navigation (`Ctrl+Enter`, arrow-key tabs, `Escape` drawer dismiss), and XSS-safe rendering.

---

## Architecture & Project Structure

```text
conceptcracker/
├── index.html          # Semantic two-pane workbench, BYOK & Study Vault drawers
├── style.css           # Oxford Botanical 60/30/10 design tokens, responsive & print styles
├── app.js              # Client state, subject auto-detection, offline sample sheets, BYOK headers
├── api/
│   └── deconstruct.js  # Hardened Vercel serverless gateway (Gemini & Nebius adapters)
└── README.md
```

---

## Security & Privacy Design

ConceptCracker's serverless proxy (`/api/deconstruct.js`) is engineered for safe public hosting:

* **Strict BYOK Default:** Server-side fallback keys remain disabled (`ALLOW_SERVER_FALLBACK=false` by default) so public visitors cannot drain maintainer API quotas.
* **Header-Only Key Transport:** User keys are stored in `sessionStorage` on the client and transmitted exclusively via HTTP headers (`X-User-Api-Key` to the Vercel function; `x-goog-api-key` or `Authorization: Bearer` upstream)—never in URL query strings, `Study Vault` saves, or server logs.
* **Request & Output Hardening:** Enforces same-origin checks, `application/json` validation, per-IP burst rate limiting, strict model-identifier sanitization, `<student_source_material>` prompt delimiters, and server-side JSON schema clipping.

---

## Local Development & Deployment

### Prerequisites

* Node.js 18+
* [Vercel CLI](https://vercel.com/docs/cli) (for running `/api/deconstruct` locally)

### Run Locally

```bash
git clone https://github.com/Khan-Noman09/conceptcracker.git
cd conceptcracker
npx vercel dev
```

Open `http://localhost:3000`, click **API Key** in the top bar to add a Gemini or Nebius key (or test the three built-in examples without a key), and click **Deconstruct Concept**.

### Optional Vercel Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `ALLOW_SERVER_FALLBACK` | `false` | Set to `true` only if you want the server to fall back to `GEMINI_API_KEY` or `NEBIUS_API_KEY` when a user supplies no key |
| `ALLOWED_ORIGINS` | Auto-detected | Comma-separated list of allowed origins for production/custom domains |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Default Gemini model when left blank in the UI |
| `NEBIUS_MODEL` | `meta-llama/Llama-3.3-70B-Instruct` | Default Nebius model when left blank in the UI |

---

## Product Roadmap (v0 Hackathon → Full Student Platform)

* **v0 (Current):** Two-pane engineering deconstruction studio, BYOK Gemini & Nebius support, offline sample previews, and local `Study Vault`.
* **v1 (Accounts & Cloud Sync):** Optional user registration, cross-device Cloud Study Vault with automatic `localStorage` migration, streaming responses, and KaTeX math rendering.
* **v2 (Supportive Student AI):** Context-aware Socratic follow-up tutor per concept sheet, spaced-repetition scheduling on `Quick Check` cards, and sandboxed code execution to verify trace steps.
* **v3 (Multimodal & Viva Prep):** Lecture slide/handwritten note ingestion and voice-based technical viva/interview practice.

---

## License

MIT