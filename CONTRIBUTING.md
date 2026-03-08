# Contributing to Meikai Browser

Thanks for your interest in contributing! Even though the Tauri v1 version is discontinued, this codebase is open for community reference and improvement.

## Getting Started

### Prerequisites

- Node.js 18+
- Rust (latest stable) — [Install Rust](https://rustup.rs/)
- Windows: WebView2 Runtime (pre-installed on Windows 10/11)

### Setup

1. Fork this repository
2. Clone your fork

```bash
   git clone https://github.com/YOUR_USERNAME/Meikai-Tauri-v1-opensourced.git
   cd Meikai-Tauri-v1-opensourced
```

3. Add upstream remote

```bash
   git remote add upstream https://github.com/Rhishavhere/Meikai-Tauri-v1-opensourced.git
```

4. Install dependencies

```bash
   npm install
```

5. Run in development

```bash
   npm run tauri dev
```

## Making a Contribution

1. Always create a new branch from `main`

```bash
   git checkout main
   git fetch upstream
   git merge upstream/main
   git checkout -b type/short-description
```

2. Branch naming convention:
   - `fix/` — bug fixes
   - `feat/` — new features
   - `docs/` — documentation
   - `chore/` — maintenance

3. Commit message convention:

```
   fix: correct blocking reqwest in search suggestions
   feat: add favicon fetching for bookmarks
   docs: add contributing guide
   chore: add target dirs to .gitignore
```

4. Push and open a Pull Request

```bash
   git push origin your-branch-name
```

## PR Guidelines

- One fix/feature per PR — keep them small and focused
- Describe **what** and **why** in your PR description
- Be respectful — this is a learning-friendly project

## Questions?

Open an issue or reach out to [Rhishav](https://rhishav.com).
