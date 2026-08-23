# Computis Rebuild — Step 1: Source Digest & Conflict/Gap Register

**Status:** Awaiting confirmation. No Step 2/3 work has begun.
**Sources:** Doc A = `COMPUTIS_REBUILD_PLAN.md` (execution plan). Doc B = `Computis — Design Critique (Staff Review)`, dated 2026-06-19.
**Verification substrate:** `ssmith129/computis-app_rebuild` @ `1cd9624`, cloned read-only and measured directly. All "measured" figures below are from that clone, not from either document.

---

## 0. Status change — the repository was seeded

**Resolved 2026-08-23.** When this digest was first written, `ssmith129/computis_rebuild` was empty (one `.gitattributes` file), and that was its blocking finding. The repository has since been force-updated with an entirely new history — new root commit `bc79fe7`, then `2c6597e "update 1"` — carrying **174 files of the Computis application codebase**. The prior history, the `claude/computis-rebuild-plan-cly6sk` branch, and PR #1 were all removed in the process; this document was preserved locally and re-based onto the new `main`.

The seeded tree matches `ssmith129/computis-app_rebuild` (174 vs. 182 files; the difference is dotfiles, `.builder/rules/`, and `COMPUTIS_REBUILD_PLAN.md` itself). **Every measurement in this document was re-run against the new `main` and reproduces exactly** — see §2.1. The analysis below is therefore no longer measured against a reference clone; it is measured against the target repository itself.

| Was | Now |
| --- | --- |
| `computis_rebuild` empty; plan un-executable | `computis_rebuild` carries the app codebase at `2c6597e` |
| Loci verified against a borrowed clone | Loci verified against the target repo directly |
| Q1 (target repository) blocking | Q1 answered by the repository state — see §4 |
| Q2 (refactor vs. greenfield) blocking | **Still open**, though the seeding points strongly at refactor |

## 1. Source Digest

### 1.1 Product purpose, users, jobs-to-be-done

| Attribute | Value | Grounding |
| --- | --- | --- |
| Product | Computis — crypto tax automation | Doc B header |
| Primary user | Accountants / CPAs managing client crypto tax | Doc B header (stated); Doc B Gap Log marks the *inference chain* `[ASSUMED]` — derived from IRS 8949, Gain/Loss, FMV, Clients IA |
| Platform scope | **Desktop only** — tablet/mobile explicitly excluded | Doc B header, "Scope" |
| Quality bar | Linear / Stripe / Figma / Notion — "not good enough" | Doc B header, "Benchmark bar" |
| Secondary roles | Admin / Client / CPA role toggle | Doc B §5, P0-2; behavior `[ASSUMED]` in Doc B Gap Log |

**Jobs-to-be-done** (inferred from feature inventory; neither doc states JTBD explicitly):
1. Ingest client wallet/exchange transaction data.
2. Classify transactions (AI-suggested, human-confirmed) into tax categories.
3. Triage low-confidence and anomalous classifications.
4. Compute gain/loss and FMV basis.
5. Produce IRS 8949 and export packages with an audit trail.

### 1.2 Feature / module inventory

Measured from `client/App.tsx` — 18 route declarations (16 product surfaces + a render endpoint + catch-all).

| Route | Surface | In nav? | Notes from sources |
| --- | --- | --- | --- |
| `/` | Dashboard (EnhancedDashboard) | Yes | Doc B: strong IA/scan order (§5); nested tab rows (Doc A 3.3); both donuts mis-encode state (Doc B P0-3, P1-5) |
| `/transactions` | Transaction ledger | Yes | The core screen. Most findings in both docs land here. |
| `/data-anomaly-detection` | Anomaly detection | **No — orphaned** | Doc B P1-4 |
| `/wallets` | Wallet list | Yes | — |
| `/wallet-ingestion` | Wallet ingestion | **No — orphaned** | Doc B P1-4 |
| `/clients` | Client management | Yes | Sub-modules: tax entities, users, permissions (all carry `bg-blue-600` dupes, Doc A 1.1) |
| `/irs-8949` | IRS 8949 forms | Yes | — |
| `/gain-loss` | Gain/loss | Yes | — |
| `/exports` | Exports | Yes | Doc B §5: the **model surface** — audit-trail toggles, Data Validation panel, severity pills all correct |
| `/settings` | Settings | Yes | Contains "Rule Engine" — Doc B P1-4 calls this miscategorized |
| `/preferences` | Preferences | Yes | Theme/colorScheme/density controls are non-functional (Doc A 4.2, Doc B P2-4) |
| `/rule-engine` | Rule engine | Under Settings | Doc B P1-4: promote to top-level or "Automation" |
| `/my-account` | Account | **No — orphaned** | Doc B P1-4 |
| `/help` | Help | Yes | — |
| `/keyboard-shortcuts` | Shortcuts reference | **No — orphaned** | Doc B P1-4; Doc A 3.1 wants shortcuts documented here |
| `/design-system` | Design system page | — | Not discussed in either doc |
| `/_render/classification-insights` | Render endpoint | — | Screenshot tooling; not discussed |

### 1.3 Stated tech decisions and constraints

**Doc A header (verified against the clone):**

| Decision | Doc A | Measured | Match |
| --- | --- | --- | --- |
| React 18 · React Router 6 SPA · TypeScript | stated | present | ✅ |
| Vite 7 · Tailwind 3 · Radix + shadcn/ui | stated | present | ✅ |
| TanStack Query | stated | present (dependency) | ✅ |
| Express 5 | stated | `express ^5.1.0` | ✅ |
| pnpm 10.14 | stated | `packageManager: pnpm@10.14.0` | ✅ |
| Vitest | stated | `"test": "vitest --run"` | ✅ |

**Constraints stated in Doc A:**
- Refactor-first; do **not** rebuild `client/global.css` tokens, the `Button` primitive, or the global focus ring — they are sound.
- Phases are dependency-ordered; execute in order, gate between them.
- Tokens become a **CI constraint** (Phase 0) before any sweep, so literals cannot re-accrue.
- No fabricated domain data — render `—`/skeleton over invented ledger values, "always."
- No status by color alone.
- Affordances must be honest — a control that does nothing is both an a11y and a trust defect.
- Preserve the strong baseline (focus ring, skip-link, per-row aria-labels, 44px targets, `aria-valuenow`, 40px/25-per-page CPA density).

### 1.4 Data model

**Neither document specifies a data model.** What exists is inferable only:

- **Transaction** — `date`, `type`, `asset`, `amount`, `fmvUsd`, `classification`, `confidence` (0–100), `status` (Confirmed / Suggested / Flagged / Unclassified). Source: `mockTransactions`, `transactions-table.tsx:48`.
- **Missing on-chain fields** — `gasFee`, `blockNumber`, `confirmations` are *fabricated in the UI* today and are flagged `[DATA NEEDED]` for the real schema in `shared/api.ts` (Doc A 5.1).
- **Client / Tax Entity / User / Permission** — implied by the `/clients` sub-modules; no schema in either doc.
- **Rule** (rule engine), **Wallet**, **Export configuration**, **Audit log entry** — named as surfaces, never modeled.

### 1.5 Integrations

**Not documented in either source.** Wallet ingestion implies exchange/chain data providers and FMV pricing feeds — Doc B P0-2 references an Exports panel warning *"FMV Data Accuracy — Warning, 85%, some pricing data missing,"* which implies a real pricing pipeline exists somewhere. Doc B Gap Log tags the real-vs-mock boundary `[DATA NEEDED]`. Do not assume any specific integration.

### 1.6 Key workflows referenced

1. **Ingest → classify → triage → export.** The spine of the product.
2. **Transaction triage loop.** Today: open modal → read → close → find row → act. Doc A 3.1 targets making the modal itself the decision surface (Confirm / Flag / Reject / Reclassify + keyboard shortcuts).
3. **Bulk action.** Select-all + per-row select, actions disabled until selection exists — Doc B §5 credits this as correct. Doc A 3.2 adds count + undo to the toast.
4. **Export with audit trail.** Doc B's model surface; the pattern to propagate backward.

---

## 2. Conflict & Gap Register

| # | Item | Doc A says | Doc B says | Conflict or Gap | Impact | Proposed resolution | User input? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C1 | **Target repository** | `computis-app_rebuild` | `computis-app` | ~~Conflict~~ — **RESOLVED 2026-08-23**: `computis_rebuild` was seeded with the codebase (§0) | Was blocking; now settled. | Target is `computis_rebuild` @ `2c6597e`. No further input needed. | ~~Y~~ → N |
| C2 | **Rebuild vs refactor** | "refactor-first… do **not** rebuild the token system, Button, focus ring" | Silent (it is a critique, not a plan) | Conflict with the task framing ("Rebuild the Computis Platform") | **Still blocking.** Opposite work programs. The seeding (§0) points at refactor but is not a stated answer. | Default: honor Doc A — refactor the seeded codebase in place. Greenfield discards a mature, credited token spine. | **Y** |
| C3 | **Priority-ID namespaces collide** | Cites `P0-1`, `P1-1`, `P1-5`, `P2-2`… | Uses the *same IDs for different findings* | Conflict. Doc A's `P0-1` = redundant confidence encoding (1.4.1); Doc B's `P0-1` = confidence **contrast** (1.4.3). Doc A `P1-1` = raw palette; Doc B `P1-1` = dead sort. Doc A `P1-5` = nav active state; Doc B `P1-5` = status donut. | **High** — silent mis-scoping if either ID scheme is trusted. Doc A appears to cite a third, unlocated audit document. | Renumber to a single register (`CR-*` for critique, `TK-*` for tasks). Never cross-reference by bare P-ID. | N |
| C4 | **Confidence contrast (Doc B's #1 leverage item)** | **Absent.** Task 2.1 addresses 1.4.1 only, and instructs "Use AA tokens (`--success`/`--warning`/`--error`)" — the DEFAULT tier | P0-1: DEFAULT tier **fails 1.4.3**; swap to `--*-text` tier | **Conflict.** Doc A prescribes the exact tokens Doc B identifies as the failure. | **High.** Doc B's highest quality-per-effort fix is not in the plan, and the plan would cement the defect. | Add an explicit re-tier task; use `text-success-text` / `text-warning-text` / `text-error-text` **and** Doc A's icon+label encoding. Not either/or. | N |
| C5 | **Measured contrast is now different from both docs** | "`--warning` is already AA-darkened to `#B45309`" | Measured success 3.35 / warning 4.11 / error 3.78:1 | Gap — both partly stale. **My measurement of the current clone:** `--success #16A34A` = **3.30:1 (FAILS)**, `--warning #B45309` = **5.02:1 (passes)**, `--error #DC2626` = **4.83:1 (passes)** | **Medium.** Only `--success` still fails as small text. Scope is one token, not three. | Re-measure at implementation time; fix `--success` usage. Still re-tier all three for consistency per C4. | N |
| C6 | **Both dashboard donuts** | **No task at all** | P0-3 (red ring around positive Net Gain) + P1-5 (status donut reads inverse). Together Doc B's **#2 highest-leverage change** | **Gap.** Entirely missing from the phased plan. | **High.** P0-3 is "the most actively misleading element in the product," on the default landing screen. | Add a charts phase: ring color encodes aggregate **sign**; arcs render proportionally and sum to total. | N |
| C7 | **Mock-data trust signaling** | Task 5.1 only: remove three fabricated literals in the detail modal | P0-2: `DEMO` flag + persistent "Sample data" ribbon + propagate Exports validation affordances backward + distinguish AI-suggested vs human-confirmed | **Gap.** Doc A covers a small fraction of Doc B's P0-2. | **High.** Trust/compliance in an IRS-adjacent product. | Split: (a) Doc A 5.1 as-is; (b) new task for the demo-flag ribbon; (c) new task to propagate validation affordances. | **Y** (on whether the app ships with demo data at all) |
| C8 | **Dark mode direction** | Wire the provider, **gate** the control behind a coverage check | P2-4: *"Either complete + wire dark mode, **or remove** the dead `.dark` block and the non-functional Preferences controls"* | Conflict — Doc B offers removal as an equal option; Doc A picks wire-and-gate | **Medium.** 13 `dark:` utilities is not a theme. | Default: Doc A. Gating is reversible; deleting the `.dark` block is not. | **Y** |
| C9 | **WCAG version** | Not stated | WCAG **2.1** AA throughout | Gap vs. the task's stated 2.2 AA baseline ("unless the docs specify otherwise" — they do specify 2.1) | **Medium.** 2.2 adds 2.4.11 Focus Not Obscured, 2.5.7 Dragging, 2.5.8 Target Size (Minimum). | Default: build to **2.2 AA**. It is a superset; the existing 44px targets already clear 2.5.8. | **Y** |
| C10 | **Responsive scope** | DoD requires "breakpoint reflow at sm/md/lg/xl" | Header: **"Desktop only (per product intent — tablet/mobile excluded)"** | Direct conflict | **Medium.** Materially changes QA and layout effort. | Default: desktop-only per Doc B (it states product intent); drop the sm/md reflow gate. | **Y** |
| C11 | **Raw-literal counts** | 672 broad-regex; 34 `bg-blue-600/700`; 13 `dark:`; 707 `text-{size}` | 459 raw-palette usages | Gap — three different numbers | **Low.** **Measured now: 722 / 34 / 13 / 774.** Doc A's exact-match figures (34, 13) reproduce perfectly; broad-regex figures have drifted upward. | Treat counts as directional. Gate on the lint rule, not on a number. | N |
| C12 | **Classification badge color system** | No dedicated task (Task 1.2 sweep would touch it incidentally) | P1-2: Transfer→`bg-purple-100`, Unclassified→`bg-gray-100` are off-system; wants a `--category-*`/neutral semantic slot | **Gap.** Doc A's generic sweep has no target token for these. | **Medium.** A sweep with nowhere to map to will stall or invent tokens ad hoc. | Add `--category-*` / neutral pairs to the token extension task alongside `--pending`. | N |
| C13 | **Dashboard card tinting** | No task | P1-6: full-bleed tint should mean *action required*, not *sentiment* | **Gap** | **Medium** | Add to a dashboard phase with C6. | N |
| C14 | **Gold vs blue as primary** | Task 1.4 — "gold gets one job," active-tab indicator → `--primary` | P1-7 — same theme, different surface (Exports: Save Configuration gold vs Export blue vs Generate Now gold). Adds the hard constraint: gold `#D4AF37` is 9.87:1 with near-black, **1.77:1 with white** | Partial gap — Doc A fixes the tab indicator, not the Exports button-tier ambiguity | **Medium** | Extend Task 1.4 with an explicit accent-vs-primary rule + a lint/QA check that gold buttons never carry white labels. | N |
| C15 | **Reduced-motion scoping** | No task | P2-3: `prefers-reduced-motion` covers only the transactions table; global transitions uncovered (2.3.3 / 2.2.2) | **Gap** | **Low–Medium** (a11y regression risk) | Add to the a11y phase; broaden to a global selector. | N |
| C16 | **Existing tests** | "**No tests exist** (`pnpm test` finds none)" | Not discussed | Gap — **measured: `client/lib/utils.spec.ts` exists** (1 spec) | **Low.** Doc A's conclusion (effectively no coverage) stands. | Correct the baseline; Vitest is already wired and runnable. | N |
| C17 | **Data model** | Names three missing on-chain fields | Names mock constants only | **Gap.** No entity/relationship model in either doc. | **High** for Step 2 ("core data entities and relationships"). | Derive entities from code + mark every field not evidenced in code as inferred. Do not invent a backend schema. | **Y** |
| C18 | **Integrations** | None | Implies a real FMV pricing pipeline (Exports validation panel) | **Gap.** Real-vs-mock boundary unknown — Doc B tags it `[DATA NEEDED]`. | **High.** Determines whether Doc A Phase 5 can close at all. | Treat all data as mock until proven otherwise; Doc A already defers this. | **Y** |
| C19 | **Doc A's own unlocated references** | Cites a "597 type refs vs 6 token uses" figure and a design-audit `.md`, self-tagged `[LOCUS UNCONFIRMED]` | n/a | Gap — Doc A admits it cannot locate its own source | **Low** | Ignore both. Do not chase figures that do not reproduce. | N |
| C20 | **Doc B's unverifiable claims** | n/a | Gap Log lists 6 `[VERIFY]` items (donut math, hover/focus, optimistic UI, badge contrast, gold tier intent, SR flow) | Gap — static analysis cannot close these | **Medium.** Several sit on P0/P1 findings. | Schedule a live/interactive verification pass with axe-core + manual SR walkthrough. | N |

### Verified-correct claims (no conflict — recorded so they are not re-litigated)

Every one of these was re-measured against `computis-app_rebuild @ 1cd9624` and matches Doc A exactly:

- `--primary: #0B5ED7` @ `global.css:28`; `--primary-hover` @ `:29`; `--accent: #D4AF37` @ `:39`; `--warning: #B45309` @ `:48`
- `bg-blue-600/700` = **34** occurrences, across the 6 files Doc A names
- `dark:` utilities = **13**; `document.documentElement` references app-wide = **0**
- `EmptyState` @ `ui/loading-states.tsx:122`, with **zero** imports anywhere → built and unused
- `nav/SideNavigation.tsx` + `nav/NavItem.tsx` both use `useLocation()`; `SideNavigation` is imported **nowhere** → dead code. `activeItem` = **28** usages → the string-matched nav is live
- `transactions-table.tsx`: `getConfidenceColor` @ `:137–141` (hue only); sort `<Button aria-label="Sort by date">` @ `:250–258` with **no `onClick`**; `itemsPerPage = 25` @ `:185`; `startIndex` @ `:208`; `Showing {startIndex + 1} of …` @ `:417`
- Three-tier semantic tokens (`--success` / `--success-bg` / `--success-text`, and same for warning/error/info) all exist @ `global.css:44–58`. **No `--pending` tier exists**, yet `getStatusVariant` already returns the string `"pending"` — confirming Doc A Task 1.3
- Global `*:focus-visible { outline: 2px solid hsl(var(--ring)) }` @ `global.css:980`
- No `eslint` dependency, no `lint` script; `scripts/capture-screenshots.mjs` present

### 2.1 Re-verification against the seeded `computis_rebuild` @ `2c6597e`

Re-run after the repository was seeded (§0). Every figure reproduces:

| Measure | Reference clone | Seeded `main` | Match |
| --- | --- | --- | --- |
| `bg-blue-600/700` occurrences | 34 | **34** | ✅ |
| Raw palette literals (broad regex) | 722 | **722** | ✅ |
| `dark:` utilities | 13 | **13** | ✅ |
| `activeItem` usages | 28 | **28** | ✅ |
| `--primary` / `--accent` / `--success` / `--warning` | `global.css:28/39/44/48` | same lines | ✅ |
| `EmptyState` definition | `loading-states.tsx:122` | same | ✅ |
| `EmptyState` imports outside its module | 0 | **0** | ✅ |
| `getConfidenceColor` | `transactions-table.tsx:137` | same | ✅ |
| `onClick` on the sort header (`:250–258`) | absent | **absent** | ✅ |
| Pagination expression | `:417` | same | ✅ |

**Conclusion on provenance:** Doc A's repo-grounded corrections are reliable. Doc B is accurate as a *design* critique but was measured against a different, older clone — its contrast numbers and literal counts no longer reproduce. Doc A's own guidance holds: **treat Doc B as target state, measured repo state as current.**

---

## 3. Explicit assumptions

Stated as assumptions, not findings. Each is falsifiable and none is load-bearing without confirmation.

| # | Assumption | Basis | If wrong |
| --- | --- | --- | --- |
| A1 | `computis-app_rebuild` is the intended code baseline | Doc A names it; every locus verifies | The whole plan re-bases |
| A2 | The empty `computis_rebuild` repo is the intended *destination* | It is this session's working dir and push target | Work lands in the wrong place |
| A3 | All Transactions/Dashboard data is mock | Doc A `[ASSUMED]`; Doc B `[DATA NEEDED]` | Phase 5 scope changes materially |
| A4 | No backend contract exists beyond `shared/api.ts` + the Express 5 server | No schema in either doc | Data-model work is redundant |
| A5 | Target user is the CPA/accountant | Doc B header states it; Doc B Gap Log marks the inference `[ASSUMED]` | IA and density decisions change |
| A6 | Role toggle changes data scope/permissions | Doc B `[ASSUMED]` — not observable from a screenshot | Dashboard role work is misdesigned |
| A7 | Desktop-only holds | Doc B header (stated); contradicted by Doc A's DoD — see C10 | Responsive scope reopens |
| A8 | Design tokens in `global.css` are the single source of truth | Doc A instruction; Doc B §5 credits the "mature token spine" | Foundations work restarts |
| A9 | No CI pipeline exists today | No workflow files observed; Doc A speaks of "wiring into the same CI step" as aspirational | Phase 0 changes shape |
| A10 | `/design-system` is an internal reference page | Present in routes, discussed in neither doc | May be a real deliverable surface |

### Explicit unknowns — flagged, not guessed

- Real-vs-mock data boundary (C18)
- Any external integration: exchanges, chain RPC, FMV pricing (C18)
- Authentication/authorization model — never mentioned in either document
- Multi-tenancy model for Clients — never mentioned
- Compliance obligations beyond IRS 8949 output — never mentioned
- Deployment target — Doc B references `computis.netlify.app`; the repo has a `vercel-build` script. Unreconciled.
- Whether `/design-system` is shipped or internal

---

## 4. Open questions — answer before Step 2

Numbered per the Pause Protocol. Each carries a default so work can proceed if you would rather not answer all of them.

### Q1 — Where does the rebuild land? — **ANSWERED by the repository state**

The repository was seeded with the application codebase on 2026-08-23 (§0). The target is `ssmith129/computis_rebuild` @ `2c6597e`, carrying the same tree as `computis-app_rebuild`. This matches the option previously recommended, and no further input is needed.

Note this is an inference from the repository state, not a stated instruction. If the seeding was not intended as the answer, say so and this reopens.

### Q2 — Refactor or rebuild? *(blocking, follows Q1)*

**Why it matters:** The task says "Rebuild the Computis Platform." Doc A says, in bold, *do not rebuild* the token system, the `Button` primitive, or the focus ring. If "rebuild" is meant literally, Doc A's phase structure is the wrong artifact to be executing. The seeding of the full codebase (§0) points at refactor, but seeding a repo is not the same as saying which program of work you want — so this stays open.

| Option | Tradeoff |
| --- | --- |
| **A. "Rebuild" = restructure and remediate the existing app** *(recommended)* | Matches Doc A's explicit approach and Doc B's read that the issues are adoption-level. Fastest path to demonstrable increments. |
| **B. "Rebuild" = from scratch, docs as requirements** | Only justified if there is a business reason not in either document. Both docs argue against it. |

**Default if unanswered:** **A.**

### Q3 — Does Doc B's #1 and #2 leverage work enter the plan?

**Why it matters:** Doc B names its top three highest-leverage changes. Doc A's phases cover **one** of them (the state library). The confidence re-tier (C4) is not merely missing — Doc A actively prescribes the failing token tier. Both donut fixes (C6) are absent, and P0-3 sits on the default landing screen actively misrepresenting financial direction.

| Option | Tradeoff |
| --- | --- |
| **A. Add both to the phase plan** *(recommended)* | Restores Doc B's stated priorities. Adds a charts workstream Doc A never scoped — the only genuinely new engineering surface. |
| **B. Confidence re-tier only; defer donuts** | Cheap (one-line-per-branch) and closes the hard contrast failure. Leaves the most misleading element in the product shipping. |
| **C. Keep Doc A's scope as written** | Fastest. Knowingly ships a 1.4.3 failure and a red ring around a positive net gain. |

**Default if unanswered:** **A.**

### Q4 — WCAG 2.1 or 2.2 AA? *(see C9)*

**Why it matters:** Sets the acceptance bar for every phase gate. 2.2 adds three criteria relevant here — 2.4.11 Focus Not Obscured, 2.5.7 Dragging Movements, 2.5.8 Target Size (Minimum).

| Option | Tradeoff |
| --- | --- |
| **A. WCAG 2.2 AA** *(recommended)* | Superset; the existing 44px targets already clear 2.5.8, so the incremental cost is small and mostly verification. Matches the task's stated baseline. |
| **B. WCAG 2.1 AA** | Matches Doc B exactly. Ships to a superseded standard. |

**Default if unanswered:** **A** — with 2.2-only criteria tracked separately so Doc B's findings stay traceable.

### Q5 — Desktop-only, or responsive? *(see C10)*

**Why it matters:** Doc B states desktop-only as product intent; Doc A's Definition of Done requires reflow checks at sm/md/lg/xl. This changes layout effort and QA surface materially.

| Option | Tradeoff |
| --- | --- |
| **A. Desktop-only** *(recommended)* | Follows the explicit product-intent statement. Removes a DoD gate that contradicts it. Note 1.4.10 Reflow is still a WCAG AA criterion — it applies to zoom, not to phone layouts, and must not be dropped. |
| **B. Responsive across all breakpoints** | Honors Doc A's DoD. Significant added scope with no stated product driver. |

**Default if unanswered:** **A.**

### Q6 — Does the product ship with demo data? *(see C7)*

**Why it matters:** Doc B P0-2 is a trust finding in an IRS-adjacent system of record. The right fix differs completely depending on the answer, and Doc A's Task 5.1 covers only a corner of it.

| Option | Tradeoff |
| --- | --- |
| **A. Yes — gate behind a `DEMO` flag with a persistent "Sample data" ribbon** *(recommended)* | Doc B's own prescription, with Stripe test-mode as the cited precedent. Keeps the app demonstrable while it is unmistakably marked. |
| **B. No — remove mock data; empty states everywhere until a backend lands** | Maximum honesty. Makes the product undemoable and un-reviewable, and Doc A Phase 5 depends on wiring against the mock layer. |
| **C. Doc A Task 5.1 only — kill the three fabricated ledger values** | Minimal. Leaves FMV, gains, and confidence rendering to the cent with no caveat — the actual substance of P0-2. |

**Default if unanswered:** **A.**

### Q7 — Dark mode: wire-and-gate, or remove? *(see C8)*

**Why it matters:** 13 `dark:` utilities is not a theme, and `document.documentElement` is touched nowhere in the app. Shipping a settings control that does nothing is, in Doc B's framing, its own small trust cost.

| Option | Tradeoff |
| --- | --- |
| **A. Wire the provider; gate the dark option behind a coverage check** *(recommended)* | Doc A's stated default. Reversible. Preferences stops lying without committing to a full dark pass. |
| **B. Complete dark coverage** | Genuinely finishes it. Large, unscoped effort across every surface. |
| **C. Remove the `.dark` block and the dead Preferences controls** | Doc B's alternative. Simplest and most honest, but discards real work and forecloses theming. |

**Default if unanswered:** **A.**

### Q8 — How should the data model be established? *(see C17)*

**Why it matters:** Step 2 requires "core data entities and their relationships," and neither document contains one. The quality controls forbid speculating about technical constraints not present in the sources.

| Option | Tradeoff |
| --- | --- |
| **A. Derive entities from code; mark every unevidenced field as inferred** *(recommended)* | Stays inside the sources. Produces an honest, incomplete model with the gaps visible — which is more useful than a confident wrong one. |
| **B. Design a full target schema** | Complete and actionable. Violates the no-speculation constraint; likely wrong in the ways that matter. |
| **C. Defer until a backend contract is provided** | Safest. Blocks Step 2's data-model deliverable outright. |

**Default if unanswered:** **A.**

---

## 5. What I need from you

**Proceed / adjust / answer.** Concretely:

- **Q1 is answered** by the repository state (§0). **Q2 remains blocking** — I will not start Step 2 without it, because the answer determines whether Step 2 describes a refactor target or a greenfield architecture.
- **Q3–Q8 have defaults.** Say "proceed with defaults" and I will carry them into Steps 2 and 3 as explicitly-labeled assumptions, flagged at each phase they touch.

Per the Pause Protocol, no Step 2 or Step 3 work has begun.
