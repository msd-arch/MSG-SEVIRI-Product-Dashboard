# Context handoff: MSG/SEVIRI Dashboard — read this before continuing in a new chat

This supersedes/consolidates `CONTEXT_HANDOFF_DEPLOYMENT.md` (still present in this folder,
still accurate as historical detail — not deleted) with everything since, including what
happened in a **separate, much larger MTG-focused session** that's relevant context even
though it didn't touch this repo's files directly. **Nothing in `msg_dashboard` was modified
in that MTG session** — verified via `git log`/`git status` — this repo is exactly as it was
at commit `8d7e789`.

---

## 1. Current live state

- **Repo**: `https://github.com/msd-arch/MSG-SEVIRI-Product-Dashboard`
- **Live site**: `https://msd-arch.github.io/MSG-SEVIRI-Product-Dashboard/`
- **Latest commit**: `8d7e789` — "Replace Pipeline page with a static, manifest-free system
  diagram" (2026-07-23). Full history: `edf2ad6` (initial commit) → `8d7e789` (current).
- Deploys automatically on push to `main` via `.github/workflows/deploy.yml`.
- **What works live**: Forecast, Pipeline, About — fully functional, real data.
- **What doesn't**: Browser and Layers show an empty-catalog / 404 state. This is a known,
  unresolved gap — see §4. (Not a bug to "just fix" without a decision first.)

## 2. Local file locations

| What | Path |
|---|---|
| **Processed output** (source of truth) | `C:\Users\USER\Downloads\msg_products\` — 5,127 PNGs, `manifest.json` (5,127 images, 146 products, 13 days — confirmed current as of this handoff), `product_info.json`, ~4.8 GB |
| **Reusable pipeline scripts** | `C:\Users\USER\Downloads\msg_products\scripts\` — `derived_lib.py`, `color_engine.py`, `test_derived.py`, `build_report_rich.js`, `build_screenshots_doc.js` (rescued from ephemeral scratchpad this session, see §6 — read that before assuming any other script exists) |
| Original notebook (the real pipeline) | `C:\Users\USER\Downloads\msg_reprocess_local_ALLcomposites_PLUS100.ipynb` — **this is a persisted file, not scratchpad**, so it's safe and always was |
| Raw `.nat` files | `C:\Users\USER\Downloads\nat_in\` |
| Dashboard app (this repo) | `C:\Users\USER\Downloads\msg_dashboard\` |
| Forecast-cloud generator | `C:\Users\USER\Downloads\forecast_cloud.py` → writes `msg_dashboard\public\forecast_cloud\` (small, fully committed, works live) |
| Interpretation report | `C:\Users\USER\Downloads\MSG_Product_Report_Pakistan.docx` (81 products analyzed, Pakistan-specific framing) |
| Earlier handoff docs, still accurate | `CONTEXT_FOR_WRF_FORECAST_TASK.md` and `CLAUDE_CODE_DASHBOARD_PROMPT.md` (in `msg_products\`), `CONTEXT_HANDOFF_DEPLOYMENT.md` (in `msg_dashboard\`) |

## 3. Near-miss, already fixed — still worth remembering

`Downloads\msg_products\dashboard` is a pre-existing **junction** pointing back to
`Downloads\msg_dashboard`, paired with `msg_dashboard\public\msg_products` pointing the other
way (circular). This was harmless under `next dev`, but the first `next build` with
`output: 'export'` made Next.js recursively copy `public/` into `out/`, following the loop and
filling the disk before being caught. Fixed via `robocopy /MIR`, junction restored correctly
afterward with `mklink /J`.

**Rule**: before any local `next build` (or static export), fully **remove**
`public/msg_products` first (not rename), then restore the junction after:
```
cmd /c mklink /J "C:\Users\USER\Downloads\msg_dashboard\public\msg_products" "C:\Users\USER\Downloads\msg_products"
```
CI is unaffected — GitHub Actions clones fresh and the junction (gitignored) never exists there.

**This exact class of bug bit the sibling MTG project too** (this time via `robocopy` cloning
`mtg_dashboard` from this repo's structure without excluding junctions, briefly copying MSG
data into the wrong repo before being caught — no data lost). If you're touching junctions in
either project, always use `/XJ` on robocopy or remove-and-replace-with-a-real-copy before any
`git add`.

## 4. Open decision, still not resolved: how to host `msg_products` for the live site

Browser and Layers need the ~4.8 GB / 5,127-PNG `msg_products` export to work on the deployed
site (currently local-only, gitignored). Options on the table, unchanged since the last
handoff:

1. **Git LFS** — user already has it installed, but free tier is 1GB storage + 1GB/month
   bandwidth, and every CI rebuild re-pulls the full LFS content. 4.8GB doesn't fit the free
   storage tier at all, so this would need a paid tier.
2. **Downsize** to a small demo subset that fits comfortably (e.g. one day's products instead
   of all 13 days, or the 46 "real" products without the +100 derived expansion).
3. **Object storage** (S3/R2/Backblaze B2) with manifest image URLs repointed instead of
   relying on `public/msg_products` — bigger change, not scoped yet.
4. **Commit directly to the repo** — this is what the MTG sibling project ended up doing
   successfully for its (much smaller) 936MB dataset, since every individual file was small
   and the total was near GitHub Pages' informal "~1GB" guidance rather than far past it.
   **This option does not translate to MSG** — 4.8GB is roughly 5× over that same guidance, so
   committing directly here would likely hit real problems (repo bloat, slow clones, possible
   Pages size warnings) that MTG didn't encounter. Don't reach for this without discussing size
   first.

**If picking this back up, ask the user which option before implementing anything** — this
was true at the last handoff and remains true now; nothing has been decided.

## 5. Pipeline page

`app/pipeline/page.tsx` is a fully static page (no manifest fetch) describing both generation
pipelines end to end — the MSG/SEVIRI product catalog and the WRF forecast-cloud pipeline —
including the actual physics formulas from `forecast_cloud.py`. It documents
`MSG_Product_Report_Pakistan.docx` as the authored source `product_info.json`'s descriptions
were distilled from. **If `msg_products` or `forecast_cloud` data is regenerated with
different counts** (days/slots/products/image totals), the numbers on this page are
**hardcoded text**, not computed — they need manual updating.

## 6. ⚠️ Scratchpad durability — a lesson from the MTG session, applies here too

The MTG-focused session discovered mid-build that scripts written to a chat session's
scratchpad directory (`AppData\Local\Temp\claude\...\scratchpad\`) **do not survive across
session/context boundaries** — several MTG generation scripts were lost this way and had to be
reconstructed from the conversation transcript. The same risk applies to any future MSG work:
**if you write a new processing/report/diagram script in a new chat, ask for it to be saved to
a permanent location** (e.g. `msg_products\scripts\`, matching the pattern just established)
rather than left in scratchpad — don't assume scratchpad files persist between chats.

The scripts currently rescued into `msg_products\scripts\` (`derived_lib.py`,
`color_engine.py`, `test_derived.py`, `build_report_rich.js`, `build_screenshots_doc.js`) are
the ones that survived on their own; there is no guarantee others weren't already lost before
this rescue happened, since the loss was only discovered when writing this handoff.

## 7. Sibling project

A parallel dashboard now exists for MTG-1/FCI data — different satellite, different repo, same
architecture (cloned from this one). Doesn't affect this repo, but worth knowing it exists:
`https://github.com/msd-arch/MTG-FCI-Product-Dashboard`, local files at
`C:\Users\USER\Downloads\mtg_dashboard\` and `C:\Users\USER\Downloads\mtg_products\`. See
`CONTEXT_HANDOFF_MTG.md` in that repo for its own handoff.
