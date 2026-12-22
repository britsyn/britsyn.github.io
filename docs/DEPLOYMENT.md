# Deployment — BIKE MOSCOW

**Agent 099 · Deployment and Infrastructure · checked 2026-12-22 ~15:00 MSK**

> **LEAD UPDATE — 2026-12-22 ~16:11 MSK — LIVE (route-planner build).**
> - Public URL: <https://britsyn.github.io/> → **HTTP 200** (GitHub Pages, enabled via `POST /repos/britsyn/britsyn.github.io/pages` → 201).
> - Public repo: <https://github.com/britsyn/britsyn.github.io> (contains `dist/` only; source stays local).
> - Deployed dist commit: `584732d`; live JS asset `assets/index-BNva3umS.js` (820,690 B, sha256 `0ff9c3ea…1f8f93`); `world/routing.json` HTTP 200 (11,500,073 B); manifest HTTP 200 (170,196 B). Prior builds: `62266b6` / B7Td6Qks (route planner), `570e3dd` / BvF87TzA. Final heading fix only: GUM and Bolshoi orientation.
> - GitHub Pages build moves from the stale `87d0ba2` build to the new asset after ~30–40 s; poll the live `index.html` for the new hash, not just the HTTP code.
> - The investigation below is historical and describes the pre-deployment state.

## Pre-deployment investigation (superseded)

This was an investigation only: no server was started, no deployment was created, and no candidate
API was mutated. **There is no live URL.** BM-099's acceptance criterion — *“Live URL returns
200; deployment evidence recorded.”* — is **not met yet**. This file records the verified paths and
the runbook for the next step.

## Recommendation

**Deploy the prebuilt `dist/` as a GitHub Pages user site at <https://britsyn.github.io/>**, using a
new public repository named `britsyn.github.io` on the existing `britsyn` GitHub account.

This is the only durable, free path that is available with credentials already on this machine:

- `git credential fill` for `github.com` returns a working credential from the macOS osxkeychain
  (verified read-only: `GET https://api.github.com/user` → 200). Scopes: `read:user`, `repo`,
  `user:email`, `workflow`. Account plan: `free`.
- GitHub Free supports GitHub Pages for **public** repositories.
- No repository named `britsyn.github.io` exists (API 404) and <https://britsyn.github.io/> currently
  returns 404. An unrelated Pages project site on this account returns 200, so Pages works there.
- Serving at the user-site **root** means the current app needs no URL changes: the built
  `dist/index.html` uses `/assets/...` and `/favicon.svg`, and runtime code fetches
  `/world/manifest.json`, `/world/search.json`, `/world/tiles/...json`, `/world/terrain.json`.
- **Do not use a project page such as `https://britsyn.github.io/bike-msc/`**: those root-absolute
  URLs would resolve to the domain root and fail. A project-page deployment first needs Vite `base`
  plus code changes to prefix the runtime fetch URLs (not done; out of scope for this investigation).

**Requires owner approval:** the repository (or at least its built site) will be public, and this
consumes the account's one user-site slot. I did not create the repository, commit, push, or enable
Pages. Publishing only `dist/` avoids exposing the source tree.

---

## Verified auth and tooling (no secret values displayed)

| Check | Result |
|---|---|
| Deployment env vars | No `NETLIFY_*`, `VERCEL_*`, `CLOUDFLARE_*`, `GITHUB_TOKEN`/`GH_TOKEN` variables present. Only the unrelated macOS `__CF_USER_TEXT_ENCODING` name matched. |
| Config files | No `~/.netlify`, `~/.vercel`, `~/.cloudflared`, `~/.config/gh`, `~/.config/netlify`, `~/.wrangler`, or `~/Library/Application Support/com.vercel.cli`. No `.netlify`, `.vercel`, or `.github` in the repo. |
| GitHub auth | Credential exists via `credential.helper=osxkeychain`; `git credential fill` → `GET /user` 200, login `britsyn`, plan `free`; scopes `read:user, repo, user:email, workflow`. `GET /user/repos` → 200, 11 repos (6 public). |
| GitHub repo state | `main`, **0 commits**, **no remote**. All files are untracked. `git config user.name/email` are set. |
| CLIs on PATH | `node` v24.8.0, `npm` 11.6.0, `git` 2.50.1, `brew` present. **`gh`, `netlify`, `vercel`, `wrangler`, `cloudflared` are not installed.** |
| npx checks | `npx netlify-cli@27.33.0 deploy --help` lists `--allow-anonymous`; `npx vercel@69.7.0 deploy --help` lists `--temporary`. Latest npm versions seen: netlify-cli 27.33.0, vercel 69.7.0, wrangler 4.176.2. Homebrew formula `cloudflared` = 2026.12.2. |
| npm cache quirk | The default `~/.npm` cache is root-owned (EPERM). All npx checks used `NPM_CONFIG_CACHE=/tmp/bike-msc-npm-cache`; Vercel also needs `--global-config /tmp/bike-msc-vercel-cli` because its default config dir is not writable. |
| Repo artifacts | `dist/` now exists (125 MB, 1,413 files; built 14:58 MSK by a concurrent builder — I did not run a build). It contains root-absolute `/assets`, `/favicon.svg` and `/world` paths. |
| Metadata | There is no `.github/workflows` directory, no remote, and no existing deployment config. |

### Read-only HTTP probes (HEAD, same check window)

| URL | HTTP |
|---|---:|
| https://github.com/ | 200 |
| https://britsyn.github.io/ | 404 |
| https://britsyn.github.io/americano_creator/ (existing, unrelated Pages site) | 200 |
| https://app.netlify.com/drop | 200 |
| https://api.netlify.com/api/v1/sites | 401 (auth required) |
| https://trycloudflare.com/ | 200 |
| https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/ | 200 |
| https://api.github.com/ | 403 (unauthenticated rate limit exhausted; authenticated calls above worked) |

Also: GitHub API says `britsyn/bike-msc`, `britsyn/bike-moscow`, and `britsyn/britsyn.github.io`
all return 404 (names unused). Do not rely on the unauthenticated api.github.com 403 as an outage.

---

## Option 1 — GitHub Pages user site (RECOMMENDED)

Cost: free on GitHub Free for a public repository. Lifetime: persistent. Authentication: existing
osxkeychain credential (no token was printed or passed on a command line by this investigation).

### Runbook (not executed)

1. In GitHub create a **public** repo named exactly `britsyn.github.io` with no README/template
   (<https://github.com/new>). This is the user-site repo name GitHub requires; it is currently
   unused. If creating via the REST API, use the existing credential and never echo it.
2. From the project root, build and push **only the built site** to that repo:

```sh
cd /Users/artembritsyn/Downloads/bike_msc
npm run build
rm -rf /tmp/bike-msc-pages && mkdir -p /tmp/bike-msc-pages
cp -R dist/. /tmp/bike-msc-pages/
touch /tmp/bike-msc-pages/.nojekyll
cd /tmp/bike-msc-pages
git init -b main
git add -A
git commit -m "Deploy BIKE MOSCOW static build"
git remote add origin https://github.com/britsyn/britsyn.github.io.git
git push -u origin main
```

3. In the repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch →
   `main` / `(root)` → Save**. The push uses the existing osxkeychain credential automatically; do
   not put a token in the URL.
4. Wait for the first Pages build (usually a few minutes), then verify:

```sh
curl -sS -o /dev/null -w '%{http_code} %{url_effective}\n' -L https://britsyn.github.io/
curl -sS -o /dev/null -w '%{http_code}\n' https://britsyn.github.io/world/manifest.json
curl -sS -o /dev/null -w '%{http_code}\n' https://britsyn.github.io/assets/index-zBn0wTlp.js
```

The expected code is 200. Record the date, URL, status and commit SHA as the acceptance evidence.

### Alternative: build with GitHub Actions

If a source-based, auto-rebuilding deployment is preferred, put the source plus the official Pages
workflow (from `actions/starter-workflows/pages/static.yml`) in the public repo, run `npm ci` then
`npm run build`, upload `dist` with `actions/upload-pages-artifact@v3`, deploy with
`actions/deploy-pages@v5`, and set **Settings → Pages → Source: GitHub Actions**. The workflow must
request `contents: read`, `pages: write`, and `id-token: write`. That makes the source public too.
This path was not run; the dist-only branch route above is faster and exposes less.

### Risks / limits

- Public repo required on Free. The untracked source tree is ~190 MB across 6,459 files (largest
  file 4.17 MB); full source publication would also expose the agent ledger/docs. A quick scan found
  no `.env` file and no obvious long token literals, but manual review is still required. Pushing only
  `dist/` avoids this.
- GitHub Pages usage limits: published site ≤1 GB, source repo recommended ≤1 GB, 100 GB/month soft
  bandwidth, deployment timeout 10 minutes. Current `dist` is 125 MB — within limits. One user site
  per account; this consumes it (no user site exists today).
- `dist/` is gitignored in this repo. The temporary repo avoids committing it; do not expect it to
  appear in a normal commit.
- `dist/` was being rebuilt by another agent at 14:58 MSK; rebuild after the app stabilizes and hash
  the deployed commit before treating the URL as final.
- GitHub Pages serves static files only. Do not add server-side secret handling.

---

## Option 2 — Vercel `deploy --temporary` (no account; expires)

Vercel CLI 69.7.0 was verified through npx; `--temporary` is in its deploy help. Docs: it deploys to
production without login, works only when there are no credentials, and is not available in CI or a
linked directory (no `CI`/`GITHUB_ACTIONS` env vars; no `.vercel` here). The CLI prints the live URL,
claim URL and expiry. Vercel's accountless Drop announcement says deployments without an account
expire after one hour; the CLI prints the exact server-set expiry.

```sh
cd /Users/artembritsyn/Downloads/bike_msc
npm run build
NPM_CONFIG_CACHE=/tmp/bike-msc-npm-cache npx --yes vercel@69.7.0 deploy --temporary --yes \
  --global-config /tmp/bike-msc-vercel-cli
```

**Risks:** the claim URL is a bearer secret — anyone with it can claim the project; never
paste it into a report. An unclaimed deployment disappears at expiry and cannot be claimed after
that. Claiming requires signing in / creating a free account, which is outside the brief. No Vercel
env token or CLI config exists, so the normal authenticated flow is unavailable. I did not run it.

---

## Option 3 — Netlify CLI anonymous Drop (no account; 1-hour, password-protected)

Command verified via `npx netlify-cli@27.33.0 deploy --help` (flag exists). The official changelog
(31 Mar 2026) says `--allow-anonymous` creates the project, deploys to a live URL and can be claimed
within an hour. Its source shows it obtains a Drop token (`POST /api/v1/drop/token`) and uses the Drop
API (`POST /api/v1/drop`); those POSTs were not made. `HEAD /api/v1/sites` → 401 confirms the regular
site API needs auth.

```sh
NPM_CONFIG_CACHE=/tmp/bike-msc-npm-cache npx --yes netlify-cli@27.33.0 \
  deploy --dir=dist --no-build --allow-anonymous
```

**Do not use for the public URL:** Netlify's Drop docs say a drop without signing in is protected
by a temporary password until claimed, and its CLI knowledge base says **unclaimed sites are removed
after one hour** (disposable previews only). The CLI prints `Password: My-Drop-Site` for this path.
`--json` would include `claim_url`/drop token and the password — never save that output publicly.

---

## Option 4 — Cloudflare Quick Tunnel (no account; process-bound URL)

`cloudflared` is not installed. The official macOS install is `brew install cloudflared` (Homebrew
formula 2026.12.2). The docs also offer `cf tunnels quick-start http://localhost:4173`. No account
or domain is required. Commands (to run only after the WIP UI is ready and only against `dist`):

```sh
brew install cloudflared
cd /Users/artembritsyn/Downloads/bike_msc
npm run build
npx vite preview --host 127.0.0.1 --port 4173 --strictPort
# second terminal:
cloudflared tunnel --url http://127.0.0.1:4173
```

It prints a random `https://<name>.trycloudflare.com` URL. **Risks:** that hostname changes each
run and dies with the process/laptop; no uptime guarantee; 200 in-flight request cap (429 beyond);
SSE unsupported; meant for testing, not a stable deployment. Anyone with the URL can reach the local
service until you stop it, so use `vite preview` of built files rather than exposing the Vite dev
server. Do not start it now (app is WIP).

---

## Options needing auth that is not present

- **Netlify authenticated / Vercel authenticated / Cloudflare Pages (Wrangler):** no
  `NETLIFY_AUTH_TOKEN`, `VERCEL_TOKEN`, or `CLOUDFLARE_API_TOKEN`; no CLI auth config; neither `gh`
  nor `wrangler` is installed. Normal `vercel deploy`/`netlify deploy` require login. Not available
  without the owner providing a token; do not create accounts.
- **Cloudflare named Tunnel:** requires an account/certificate; not present.

---

## Sources

- GitHub Pages availability: <https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages>
- GitHub Pages limits: <https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits>
- GitHub Pages site types: <https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#types-of-github-pages-sites>
- GitHub Pages starter workflow: <https://github.com/actions/starter-workflows/blob/main/pages/static.yml>
- Vercel no-login deployments: <https://vercel.com/docs/deployments/deploy-without-logging-in>
- Vercel CLI deploy / `--temporary`: <https://vercel.com/docs/cli/deploy#temporary>
- Vercel Drop no-account (1 hour): <https://vercel.com/changelog/deploy-with-vercel-drop-without-an-account>
- Netlify CLI anonymous deploy announcement: <https://www.netlify.com/changelog/2026-03-27-create-and-deploy-anything-netlify-clis-improved-ax/>
- Netlify Drop password caveat: <https://docs.netlify.com/start/quickstarts/netlify-drop-quickstart>
- Netlify knowledge base — unclaimed sites removed after one hour: <https://www.netlify.com/knowledge-base/publish-and-update-sites-with-the-netlify-cli/>
- Cloudflare Quick Tunnels: <https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/>
- cloudflared downloads (macOS): <https://developers.cloudflare.com/tunnel/downloads/>

*No secret values, tokens, claim URLs, or passwords from this machine are recorded here.*