# Context handoff: GitHub Pages deployment session → back to the dashboard-build chat

This documents what happened in a separate chat session (after the dashboard was already built)
that added GitHub Pages deployment, a git-lfs decision that's still **unresolved**, and a full
rebuild of the Pipeline page. Read this before continuing dashboard work so you don't repeat the
disk-filling incident in §3 or lose track of the open decision in §4.

---

## 1. Current live state

- **Repo**: `https://github.com/msd-arch/MSG-SEVIRI-Product-Dashboard` (created this session, was
  empty before — now has 2 commits on `main`).
- **Live site**: `https://msd-arch.github.io/MSG-SEVIRI-Product-Dashboard/`
- Deploys automatically on every push to `main` via `.github/workflows/deploy.yml`
  (`actions/checkout` → `npm ci` → `npm run build` with `output: 'export'` → upload `out/` as a
  Pages artifact → deploy). GitHub Pages source is already set to "GitHub Actions" in repo
  settings — this was a required one-time manual step and is already done.
- `next.config.mjs` was changed to add static export + a `basePath`/`assetPrefix` driven by
  `NEXT_PUBLIC_BASE_PATH` (set by the workflow to `/MSG-SEVIRI-Product-Dashboard`, empty locally —
  `npm run dev`/local `build` are unaffected).

**What works live**: Forecast, Pipeline, About — fully functional, real data.
**What doesn't**: Browser and Layers show an empty-catalog / 404 state. This is expected, not a
bug — see §4.

## 2. Pipeline page was rebuilt (this session)

`app/pipeline/page.tsx` no longer calls `useData()` / fetches `manifest.json`. It's now a fully
static page describing **both** generation pipelines end to end — MSG/SEVIRI product catalog and
the WRF forecast-cloud pipeline — including the actual physics formulas from `forecast_cloud.py`
and a table of which dashboard page reads which catalog. It also documents
`MSG_Product_Report_Pakistan.docx` (found in `Downloads\`, not previously referenced in any
context doc) as the authored source behind `product_info.json`'s descriptions/applications — a
real 81-product interpretation report, broader than the 46 products actually live on the site.

A matching standalone version was also published as a Claude Artifact (private, dark/light theme,
IBM Plex fonts embedded) — not part of the repo, just a shareable diagram:
`https://claude.ai/code/artifact/95467b9d-953b-4c43-8d47-24d420c3b17c`

If you regenerate `msg_products` or `forecast_cloud` data with different counts (days/slots/
products/image totals), the numbers in `app/pipeline/page.tsx` are **hardcoded text**, not
computed — they'll need manual updating, unlike the old manifest-driven version.

## 3. Near-miss: a real circular symlink, now fixed — read before any local `next build`

`Downloads\msg_products\dashboard` is a **pre-existing symlink** (since 17 Jul, not created this
session) pointing back to `Downloads\msg_dashboard`. Combined with `public/msg_products` pointing
the other way, that's a circular pair. It was always harmless under `next dev` (which serves
`public/` directly) — but the very first `next build` with `output: 'export'` added this session
made Next.js recursively **copy** `public/` into `out/`, which followed the loop and filled the
C: drive to 160 MB free before it was caught.

- **Your real data was never touched** — only the disposable `out/` build folder ballooned.
  Verified: `msg_products` PNGs, `product_info.json`, `manifest.json` all untouched.
- Cleaned up via `robocopy /MIR` (the standard Windows fix for deleting paths too deep for
  `Remove-Item`/Explorer). Disk is back to ~207 GB free.
- The junction was restored correctly afterward with `mklink /J` (a junction, matching the
  original — not a symlink; MSYS `ln -s` on Windows can silently fall back to a real recursive
  *copy* instead of a link if symlink privilege isn't available, which briefly happened here too
  and had to be cleaned up).

**Rule going forward**: before running any local `next build` (or anything doing a static
export), fully **remove** (not rename) `public/msg_products` first — renaming it isn't enough,
since the export copies by walking `public/`'s contents regardless of the entry's name. Restore
the junction afterward with:
```
cmd /c mklink /J "C:\Users\USER\Downloads\msg_dashboard\public\msg_products" "C:\Users\USER\Downloads\msg_products"
```
CI is unaffected either way — GitHub Actions clones fresh and the junction (gitignored) never
exists there.

## 4. Open decision, not yet resolved: how to host `msg_products` for the live site

Browser and Layers need the ~4.8 GB / 5,127-PNG `msg_products` export to work on the deployed
site (it currently only exists locally, gitignored). The user considered **git-lfs** for this —
already has it installed — but partway through, I flagged that GitHub's free LFS tier (1 GB
storage + 1 GB/month bandwidth, and **every CI rebuild re-pulls the full LFS content** to do the
static export) is well under the 4.8 GB actual size, and the user's response was to defer the
decision rather than pick an option. **Nothing has been implemented for this yet** — no
`.gitattributes`, no LFS tracking, no committed images.

Options that were on the table, still live:
1. Try git-lfs anyway (worst case: a rejected push partway through, not a surprise bill — GitHub
   blocks rather than auto-charges once free quota is exhausted).
2. Downsize to a small demo subset that fits the 1 GB free tier.
3. Some other object storage (S3/R2/Backblaze) with the manifest's image URLs repointed instead
   of relying on `public/msg_products` at all — bigger change, not scoped yet.

If picking this back up, start by asking which of these the user wants — don't assume.

## 5. Reference — file locations

- `C:\Users\USER\Downloads\msg_products\` — real product catalog (real data, ~4.8 GB, 5,127 PNGs,
  `manifest.json`, `product_info.json`, `MSG_Product_Report_Pakistan.docx` alongside it in
  `Downloads\` directly).
- `C:\Users\USER\Downloads\msg_dashboard\` — the Next.js app, this repo.
- `C:\Users\USER\Downloads\forecast_cloud.py` — generates `public/forecast_cloud/` (small, fully
  committed, works live).
- `CONTEXT_FOR_WRF_FORECAST_TASK.md` (in `msg_products\`) and
  `CLAUDE_CODE_DASHBOARD_PROMPT.md` (in both `msg_products\` and `msg_dashboard\`) — earlier
  handoff docs, still accurate for the pre-deployment history.
