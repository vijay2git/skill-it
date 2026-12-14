<div align="center">

# ⚡ SKILL-IT

### *Repositories in. Agent skills out.*

An AI-powered repository-to-agent-skill generator that transforms raw GitHub codebases into structured, evidence-backed, reusable SKILL packages for AI coding agents.

[![Next.js](https://img.shields.io/badge/Next.js-16.5.1-black?style=for-the-badge&logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-06B6D4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-MIT-B76E3D?style=for-the-badge)](LICENSE)
[![Zero Exec](https://img.shields.io/badge/Security-Zero_Code_Execution-success?style=for-the-badge)]()
[![Deterministic](https://img.shields.io/badge/Engine-100%25_Evidence_Backed-orange?style=for-the-badge)]()

---

```
  ███████╗ ██╗  ██╗ ██╗ ██╗      ██╗       ███████╗ ██╗ ████████╗
  ██╔════╝ ██║ ██╔╝ ██║ ██║      ██║       ╚══════╝ ██║ ╚══██╔══╝
  ███████╗ █████═╝  ██║ ██║      ██║       ███████╗ ██║    ██║   
  ╚════██║ ██╔═██╗  ██║ ██║      ██║       ╚══════╝ ██║    ██║   
  ███████║ ██║  ██╗ ██║ ███████╗ ███████╗           ██║    ██║   
  ╚══════╝ ╚═╝  ╚═╝ ╚═╝ ╚══════╝ ╚══════╝           ╚═╝    ╚═╝   
  SKILL-IT  //  REPOSITORY-TO-AGENT-SKILL  PLATFORM
```

---

</div>

## 🌟 Overview

**SKILL-IT** is an intelligence bridge that connects modern AI coding agents (Claude Code, Cursor, Codex, Auto-GPT) to real-world codebases. Instead of giving LLMs massive context dumps or forcing them to blindly grep through unfamiliar directory structures, **SKILL-IT** inspects repositories, parses manifests, detects frameworks, extracts capabilities, and compiles a clean, portable **SKILL package** (`.zip`) containing structured `SKILL.md` guidance and structured JSON metadata.

> **Zero Hallucination Guarantee:** SKILL-IT never invents source files, capability claims, or passing tests. Every skill directive is grounded in real repository evidence with path-level proof.

---

## 🔥 Key Features

### 🎬 Cinematic UI & Storytelling Experience
- **7-Chapter Scroll Journey:** Immersive visual presentation guiding users through the archive, raw repository chaos, structural intelligence, digital transformation, validation, and skill result.
- **Synchronized Visual Backdrops:** Dynamic MP4 visual elements reacting to scroll depth with smooth intersection observers.
- **Editorial Design System:** Handcrafted Obsidian (`#11110F`), Parchment (`#D8CBB3`), and Copper (`#B76E3D`) palette powered by Playfair Display and IBM Plex Mono typography.

### ⚡ 10-Stage Analysis Engine
1. **GitHub REST Integration:** Fetches live repository metadata, branches, stars, and licenses.
2. **Recursive Tree Analysis:** Navigates up to 100,000 files with safety limits and subdirectory scoping.
3. **Smart Classification:** Categorizes source files while honestly excluding binary assets (`.png`, `.woff2`, `.ico`).
4. **Manifest Parser:** Inspects `package.json`, `Cargo.toml`, `go.mod`, `pyproject.toml`, and `requirements.txt`.
5. **Tech Stack Detection:** Identifies frameworks, test runners, databases, and CI/CD tools with explicit confidence scores.
6. **Capability Extraction:** Maps entry points, API routes, build scripts, Docker setups, and test layouts.
7. **Requirement-Aware Ranking:** Re-ranks capability evidence to align with custom user prompts.
8. **Coverage Accounting:** Explicitly distinguishes inspected configuration files from tree-classified source files.
9. **Skill Package Bundler:** Generates standardized `SKILL.md` with YAML frontmatter, activation rules, and reference mappings.
10. **7-Point Quality Gate:** Scores skill completeness, file evidence, coverage transparency, and JSON validities before export.

### 📦 Dependency-Free ZIP Exporter
- Built-in, pure TypeScript store-mode ZIP writer (`src/lib/zip.ts`) using **CRC32 checksums** and DOS datetime formatting.
- Guaranteed byte-identical roundtrips verifiable with standard extraction tools (`Expand-Archive`, `unzip`, `7-Zip`).

### 🛡️ Security & Untrusted Input Safety
- **Zero Arbitrary Execution:** Codebases are parsed strictly via text analysis and JSON/TOML structural parsing—never executed.
- **Path Traversal Protection:** Sanitizes input branches and subdirectories to block directory traversal attacks (`..`, `.`).
- **Resource Limits:** Enforces file count caps (100k) and size bounds to protect against memory exhaustion.

---

## 🔄 The 10-Stage Extraction Pipeline

```
  +-----------------------+
  |  GitHub Repository    |  (URL + Branch + Subdirectory Input)
  +-----------+-----------+
              |
              v
  +-----------------------+
  | 1. Connect & Metadata |  --> Branch resolution, stars, license check
  +-----------+-----------+
              |
              v
  +-----------------------+
  | 2. Recursive Tree     |  --> Safety checks (MAX 100k files limit)
  +-----------+-----------+
              |
              v
  +-----------------------+
  | 3. Classify & Filter  |  --> Mapped extensions; non-text assets excluded
  +-----------+-----------+
              |
              v
  +-----------------------+
  | 4. Manifest Parsing   |  --> npm / PyPI / Cargo / Go / Gems dependencies
  +-----------+-----------+
              |
              v
  +-----------------------+
  | 5. Tech Stack Detect  |  --> Confidence-scored framework & tool discovery
  +-----------+-----------+
              |
              v
  +-----------------------+
  | 6. Capability Map     |  --> Entry points, routes, tests & build scripts
  +-----------+-----------+
              |
              v
  +-----------------------+
  | 7. Re-Rank & Tailor   |  --> Aligned against user requirements prompt
  +-----------+-----------+
              |
              v
  +-----------------------+
  | 8. Coverage Audit     |  --> Explicit inspected vs classified ratio
  +-----------+-----------+
              |
              v
  +-----------------------+
  | 9. SKILL.md Generator |  --> Formats YAML metadata & execution instructions
  +-----------+-----------+
              |
              v
  +-----------------------+
  | 10. Quality Gate &    |  --> 7-Point criteria pass + CRC32 ZIP export
  |     ZIP Package Export|
  +-----------------------+
              |
              v
  +-----------------------+
  |  agent-skill.zip      |  (SKILL.md, manifest.json, references.json)
  +-----------------------+
```

---

## 📦 Exported Skill Package (`.zip`) Anatomy

When you analyze a repository and click **Export Package**, SKILL-IT produces a portable ZIP file containing:

```
agent-skill-package.zip
├── SKILL.md          # Primary directive for AI agents with YAML metadata
├── manifest.json      # Structured capability map and schema metadata
├── references.json    # File anchors, entry point mappings, and source traces
├── analysis.json      # Raw telemetry, coverage percentages, and tech stack log
└── validation.json    # 7-Point Quality Gate score report
```

### Example `SKILL.md` Format:

```markdown
---
name: express-skill
description: Agent skill for working with expressjs/express
metadata:
  repository: expressjs/express
  branch: main
  techStack: [JavaScript, Express, Mocha, ESLint]
  coverage: 100%
---

# expressjs/express Agent Skill

## Overview
Express is a minimal and flexible Node.js web application framework...

## Activation Conditions
Use this skill when modifying server routing, middleware, or HTTP request handling...

## Entry Points
- `index.js` — Main module export
- `lib/express.js` — Core application bootstrap

## Testing & Verification
- Run tests: `npm test`
- Test layout: `test/` directory using Mocha
```

---

## 🛠️ Tech Stack & Architecture

- **Framework:** [Next.js 16.5.1](https://nextjs.org) (App Router, Turbopack)
- **Language:** [TypeScript 5](https://www.typescriptlang.org)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com)
- **Animation:** [Framer Motion 15](https://framer.com/motion) & [GSAP 3](https://gsap.com)
- **Smooth Scroll:** [Lenis](https://lenis.darkroom.engineering)
- **3D Graphics:** [Three.js](https://threejs.org) & [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber)
- **Icons:** [Tabler Icons](https://tabler.io/icons)
- **HTTP Client:** Native `fetch` with GitHub REST API v3

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: `v20.x` or higher
- **Package Manager**: `npm` or `pnpm`

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/vijay2git/skill-it.git
   cd skill-it
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables (Optional):**
   Create a `.env.local` file if you wish to provide a GitHub Personal Access Token to increase API rate limits:
   ```env
   GITHUB_TOKEN=your_github_personal_access_token_here
   ```

4. **Run the Development Server:**
   ```bash
   npm run dev
   ```

5. **Open in Browser:**
   Navigate to [http://localhost:3000](http://localhost:3000) to view the application.

---

## 🧪 Testing & Quality Verification

Run built-in verification scripts to audit ZIP payloads, security boundaries, and rendering:

```bash
# Verify ZIP file creation and CRC32 integrity
node test-zip.mjs

# Run security boundary checks
node security-audit.js

# Audit generated skill structures
node audit-skill.js
```

---

## 🎨 Design System & Palette

| Token | Hex Code | Usage |
| :--- | :--- | :--- |
| **Obsidian** | `#11110F` | Deep dark surface background |
| **Parchment** | `#D8CBB3` | Editorial primary text & headings |
| **Copper** | `#B76E3D` | Primary accent, status indicators & focus |
| **Stone** | `#A5A18F` | Secondary metadata & subtle borders |
| **Emerald** | `#5DCAA5` | Success state & Quality Gate pass badge |

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.

---

<div align="center">

**Built with precision for the future of autonomous software engineering.**

*SKILL-IT — Repositories in. Agent skills out.*

</div>
