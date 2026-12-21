# Tofficegame — Roadmap & quality gates

## Phase 0–2: baseline and stability

- PR #1: source separation; keep the original gameplay and Three.js r128.
- PR #2: local Three.js, startup guard and day-boundary checkpoints.
- Phase 3 depends on PR #2 and does not change valid game state or gameplay.
- Merge order: PR #1 → PR #2 → Phase 3. Recheck the PR base and diff after each merge, especially if squash-merging. Do not delete a branch that is still the base of another open PR.

## Phase 3: verification and CI

- Add dependency-free Node tests for checkpoint functions and the startup guard, using VM isolation and test doubles for the DOM/storage.
- Reproduce and fix invalid day values and non-boolean yogurt flags; retain valid saves and the day checkpoint policy.
- Verify file presence and JavaScript syntax, run tests on pushes and PRs.
- The local copy was read from Phase 2 commit 65ebf49963d3e23a241db55a088e711f18946f9d. Initial checkpoint tests: 3 passed, 2 failed. After fixes: all 10 tests passed (Node 24).
- The tests do NOT execute the full game; they intentionally extract named sections of the existing monolithic code. Update the harness when the code moves.
- Browser verification is still pending: the local Chromium launcher exists but its executable is missing. Claude reported browser tests on SwiftShader separately; the full Playwright suite was not available in the repository.
- The Three.js vendor file was not modified. Its Git blob is b14f47c0908bab15e890b468d53bb07db0be3a18; the SHA-256 of the retrieved file is 9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2. Header indicates MIT; independent upstream identity and full upstream license notice still need verification.
- Remaining review items: hot-reload vs localStorage precedence and clearing stale hot data; late successful startup after timeout; final Friday summary and reload; full event history and gameplay across reload; real-device FPS and touch controls. The test suite does not resolve or cover these risks.
- GitHub Actions must complete successfully and a reviewer must approve before integration. No automatic deployment.

## Phase 4: integration & public playtest

Acceptance:
- PRs reviewed and merged in order; main has the intended code and tests.
- Test real desktop and mobile, including start, controls, a complete day, reload, offline mode and end-of-week.
- Decide the project license (owner choice), verify the third-party MIT notice, add .gitignore and contribution instructions.
- Publish a playtest through GitHub Pages only when the owner approves deployment; verify the actual published URL and dependencies.
- Collect actionable issues; do not claim production readiness based on software rendering.

## Phase 5: reproducible browser testing & build

- Bring full Playwright regression scripts into tests/ with documented fixtures and repeatable random seeds.
- Cover multiple endings, daily checkpoints and all stored fields, mobile input and startup failures.
- Introduce Vite and a lockfile with ES modules only when needed. Retain a documented HTTP-server workflow; file:// is not a supported module workflow.
- Split data and then engine components in small PRs with regression checks. Do not update Three.js as part of unrelated work.

## Phase 6: gameplay expansion and optimization

- Use player feedback to select new mechanics/content.
- Measure on representative real devices, compare baseline FPS, frame time, memory and render counts.
- Ship versioned releases, each with rollback instructions.
