# 1. Executive Summary

The project is a two-route Express service delivered and verified as a two-file change. It is complete against everything it was scoped to do, and a small, well-defined body of production work remains.

## 1.1 Project Overview

`hello_world` is a single-process Node.js service that answers two fixed text responses over HTTP: `GET /` returns `Hello, World!` and `GET /good-evening` returns `Good evening`, each as `text/plain` with exactly one trailing newline. The work replaced the file's raw `http` listener with an Express application so the two paths can be told apart, kept the pre-existing `/` response byte for byte, and declared `express` as the project's only third-party dependency. It binds loopback only on `127.0.0.1:3000` and holds no data store, session or write path.

## 1.2 Completion Status

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'pie1': '#5B39F3', 'pie2': '#FFFFFF', 'pieStrokeColor': '#B23AF2', 'pieOuterStrokeColor': '#B23AF2'}}}%%
pie title Project Completion — 75% Complete
    "Completed Work (34.5h)" : 34.5
    "Remaining Work (11.5h)" : 11.5
```

| Metric | Hours |
|--------|-------|
| Total Hours | 46.0 |
| Completed Hours (Baseline: Human with agentic-assist) | 34.5 |
| Remaining Hours | 11.5 |
| Percent Complete | 75.0% |

All 13 Agent Action Plan requirements are delivered and verified; the figure is 34.5 of 46.0 hours, the balance being the production work in Section 2.2.

## 1.3 Key Accomplishments

- Both responses verified byte-exact at the service's own endpoint: `GET /` 200 `text/plain` 14 bytes, `GET /good-evening` 200 `text/plain` 13 bytes (`server.js:5-6`).
- Express replaced the raw `http` catch-all with two route registrations, leaving the bind constants and startup log line unchanged (`server.js:1-7`).
- Everything the contract does not name behaves as Express defaults: stock 404s, `HEAD` and `OPTIONS`, case- and trailing-slash matching, 400 on malformed framing.
- One loopback listener at `127.0.0.1:3000`, one startup line per boot, socket released on stop and rebound on restart.
- `express` is the only dependency and resolves to 5.3.0; the code holds no secret and reads no request input.

## 1.4 Critical Unresolved Issues

0 of 13 Agent Action Plan requirements remain open. Five path-to-production items are open; none affects the delivered contract.

| Issue | Impact | Owner | ETA |
|-------|--------|-------|-----|
| `package-lock.json` declares no dependency, so `npm ci` fails | Installs are not reproducible from the tree; only `npm install` works | Engineering | 2.0h |
| `express` floats on `^5` with no lockfile entry and no `engines` field | A future 5.x can change framework defaults with no source change; an unsupported Node runtime fails at `require` | Engineering | 1.5h |
| No automated test guards the contract | A bare `res.send()` or a trimmed body would break media type or byte counts silently | Engineering | 4.0h |
| No listener `error` handler | On a held port the process prints the success line and exits 0 | Engineering | 1.5h |
| No hardening on the 200 responses | `X-Powered-By` disclosed, no security headers, default 404 echoes the requested path | Engineering | 2.5h |

## 1.5 Access Issues

No access issues identified. The service needs no credentials, external service or configuration file, and binds loopback on port 3000 without privilege.

## 1.6 Recommended Next Steps

1. [High] Regenerate and commit `package-lock.json`, then confirm `npm ci` on a clean clone.
2. [Medium] Add contract tests for status, media type and the exact 14- and 13-byte bodies, replacing the placeholder `test` script.
3. [Medium] Attach an `error` handler so an occupied port exits non-zero instead of printing a success line.
4. [Low] Record the Node runtime floor in `engines` and decide how the dependency is pinned.
5. [Low] Disable `X-Powered-By` and add standard response headers before leaving loopback.

# 2. Project Hours Breakdown

Hours are counted only for the Agent Action Plan's scope and the path-to-production work needed to operate what it delivered. Completed work is broken down by delivered component in 2.1 and the outstanding work by category in 2.2.

## 2.1 Completed Work Detail

Every completed hour traces to a requirement of the Agent Action Plan (AAP references in the description column).

| Component | Hours | Description |
|-----------|-------|-------------|
| Express application replacing the raw `http` listener | 3.0 | AAP 0.3/0.5. `server.js` becomes a seven-statement Express app with two route registrations where the catch-all listener stood; `require('http')`, `http.createServer`, `res.writeHead`/`setHeader`/`end` and `server.listen` are gone with no residue. |
| Both handlers: explicit media type and literal trailing newline | 1.5 | AAP 0.1/0.2. `res.type('text/plain').send(...)` in each handler, so `text/plain` never falls back to Express's `text/html` default and the `\n` reaches the wire untrimmed. |
| Preserved bind constants, Express listener and startup log | 1.0 | AAP 0.3/0.5. `hostname = '127.0.0.1'` and `port = 3000` carried byte-identical; `app.listen(port, hostname, ...)` emits the same 40-character startup line. |
| Manifest declaration of the sole dependency | 1.5 | AAP 0.3/0.4. One added `dependencies` object holding `"express": "^5"` in four-space indentation; seven pre-existing fields identical and in order. |
| Dependency resolution with the no-committed-lockfile discipline | 1.5 | AAP 0.4. `npm install` resolves the declared range to `express@5.3.0` (65 packages); the regenerated lockfile is restored rather than committed. |
| Static validation: syntax gate, manifest shape, diff scope, byte accounting | 2.0 | AAP 0.10 (static rows) and 0.7. `node --check` exits 0, the manifest parses with one dependency, the diff is exactly the two files, and both body literals measure 14 and 13 bytes. |
| Runtime acceptance at the literal endpoint | 6.0 | AAP 0.10 (runtime rows). Boot at `127.0.0.1:3000`, one listener owned by the started process, both bodies byte-identical to reference buffers, socket released on stop, restart byte-exact. |
| Rules and attachment compliance confirmation | 0.5 | AAP 0.8/0.9. Both user rules read in full; each is a title plus a provenance note, so neither imposes an artifact or constraint. |
| Code review of contract, manifest, completeness, rules, comments and security | 7.0 | AAP 0.1–0.10. Every requirement compared value by value with the delivered code, the import/declaration seam closed, zero placeholder or commented-out code, and a full vulnerability assessment. |
| Runtime test batteries: request spectrum, defaults, concurrency, adversarial input, configuration and observability | 10.5 | AAP 0.1/0.5/0.6/0.10. Method and path spectra, malformed and oversized framing, header and traversal payloads, parallel and sustained load, restart determinism, environment independence and log hygiene. |
| **Total** | **34.5** | Section 2.1 total matches Completed Hours in Section 1.2. |

## 2.2 Remaining Work Detail

All 13 AAP requirements are delivered, so the remaining hours are path-to-production work needed to run this service reliably rather than unfinished scope.

| Category | Hours | Priority |
|----------|-------|----------|
| Reproducible install: regenerate and commit the lockfile, confirm `npm ci` on a clean clone | 2.0 | High |
| Dependency pinning: record the Node runtime floor in `engines`, decide how `express` is pinned, scan the installed tree for advisories | 1.5 | Medium |
| Automated contract guard: test runner wired to `npm test`, assertions on status, media type and the exact 14- and 13-byte bodies, plus the Express-default behaviour that guards the route split | 4.0 | Medium |
| Start-up signalling: listener `error` handler so an occupied port exits non-zero, plus a correct `main`/start script and a documented start, stop and readiness procedure | 1.5 | Medium |
| Response hardening for any exposure beyond loopback: disable `X-Powered-By`, add standard security headers, decide on the path-echoing 404 | 2.5 | Low |
| **Total** | **11.5** | Section 2.2 total matches Remaining Hours in Section 1.2 and the Remaining Work slice in Section 7. |

Reconciliation: 34.5 (Section 2.1) + 11.5 (Section 2.2) = 46.0 total project hours, which is the figure in Section 1.2. Completion is 34.5 / 46.0 = 75.0%.

# 3. Test Results

The repository ships no automated test suite: there is no test framework and no test file, and `npm test` runs the `npm init` placeholder that prints `Error: no test specified` and exits 1 by design. The 40 checks below were executed against the delivered code and every one passed.

| Area / Category | Framework | Tests | Passed | Failed | Coverage | What This Proves |
|-----------------|-----------|-------|--------|--------|----------|------------------|
| Static gate, manifest and diff scope | `node --check`, JSON parse, `git diff` | 4 | 4 | 0 | n/a — no instrumentation | The source parses under Node 22, the manifest is valid JSON with exactly one dependency, and the change is exactly the two named files |
| Dependency resolution | `npm ls`, `require.resolve` | 2 | 2 | 0 | n/a | `express` at the declared `^5` resolves to 5.3.0 and `require('express')` succeeds, so the process can start from a clean install |
| Response contract: `/` and `/good-evening` | curl plus byte comparison against reference buffers | 10 | 10 | 0 | n/a | Both routes answer 200 with media type `text/plain` and bodies byte-identical to the contract, including the single trailing newline (14 and 13 bytes) |
| Startup, single listener and lifecycle at `127.0.0.1:3000` | PowerShell socket and process probes, stdout capture | 8 | 8 | 0 | n/a | The process binds exactly one loopback listener at its frozen endpoint, logs once, writes nothing to stderr, and releases the socket on stop |
| Express defaults for everything the contract does not name | curl | 9 | 9 | 0 | n/a | Only the two contract paths carry the contract bodies; unnamed paths and methods, case and trailing-slash variants, `HEAD`, `OPTIONS` and conditional requests behave exactly as the framework default |
| Determinism under load and restart | curl sequential and parallel | 7 | 7 | 0 | n/a | Bodies stay constant across 20 concurrent and 20 sequential requests with zero 5xx, and a restart reproduces the same startup line and byte-exact bodies |

**Not Covered.** No automated test of any kind exists, so nothing here guards against a future regression; the contract tests in Section 2.2 should be added before either handler changes. The following were not exercised and are not proven by the checks above:

- Coverage and line/branch measurement — no instrumentation or coverage tooling exists in the repository.
- Any platform other than Windows on Node 22 — nothing was verified on Linux, macOS or another Node major.
- A clean, reproducible install — `npm ci` was exercised only to confirm it fails on the tracked lockfile; there is no working reproducible install path to test yet.
- Any deployment topology: TLS, a reverse proxy in front of the process, off-host reachability, container packaging, process supervision and restart policy.
- Load beyond 20 concurrent requests, and no latency, throughput, memory or soak profiling.
- Dependency advisory and CVE status of the installed 65-package tree — registry probes were outside this change's scope.
- Behaviour under a process supervisor when the port is already held: the false-success start was observed, but no supervisor contract was asserted.
- Browser or UI behaviour — the service returns `text/plain` constants and renders nothing, so there is no visual surface to test.

# 4. Runtime Validation & UI Verification

Runtime validation was performed against the delivered files at the service's own endpoint, `127.0.0.1:3000`, with `express@5.3.0` resolved by a normal install.

- ✅ **Start-up and bind** — one stdout line, exactly `Server running at http://127.0.0.1:3000/`, empty stderr, bound in well under a second.
- ✅ **`GET /`** — 200, `Content-Type: text/plain; charset=utf-8`, `Content-Length: 14`, body byte-identical to `Hello, World!` plus one newline.
- ✅ **`GET /good-evening`** — 200, `Content-Type: text/plain; charset=utf-8`, `Content-Length: 13`, body byte-identical to `Good evening` plus one newline, unchanged across query strings and every `Accept` variant sent.
- ✅ **Route split and framework defaults** — unnamed paths, including very long ones, return stock 404s; `POST`/`PUT`/`PATCH`/`DELETE` return 404; `HEAD` returns headers only; `OPTIONS` returns `Allow: GET, HEAD`; `/good-evening/` and `/Good-Evening` return the canonical 13 bytes; a conditional request with the route's `ETag` returns 304.
- ✅ **Request handling and resilience** — malformed request lines, an empty target, unsupported HTTP versions, LF-only framing, a missing `Host`, `TE`+`CL` and duplicate `Content-Length` return 400; oversized header sets are rejected; a 1 MB POST returns the framework 404; the process survived every case with zero 5xx and no stack trace.
- ✅ **Adversarial input** — traversal, encoded and backslash variants, null bytes, CRLF, quote, command and `__proto__` payloads produce 404 or the untouched constant; no payload was reflected into a 200 body, no header was injected, no response was split, and `TRACE` was not echoed.
- ✅ **Concurrency, restart and loopback-only reachability** — concurrent and sustained sequential requests all returned 200 with one body digest per route; the socket is released on stop and rebinds on restart; connections to non-loopback addresses and to IPv6 loopback are refused.
- ⚠ **Partial — reproducible install** — `npm install` works (65 packages, `express@5.3.0`), but `npm ci` exits 1 as out of sync with the tracked lockfile, so the install path exercised is the development one only.
- ⚠ **Partial — start-up failure signalling** — when the port is already held, a second instance prints the startup line and exits 0 with empty stderr instead of reporting the conflict.
- ❌ **Not exercised at runtime** — TLS and any off-host access, a reverse proxy in front of the process, a container or process supervisor, and any UI rendering. There is also no database, queue, session, cookie mechanism or outbound integration in this application, so those flows have no runtime surface to drive rather than being untested.

# 5. Compliance & Quality Review

Each delivered capability is measured against the benchmark it answers to. A pass means the behaviour was exercised and observed; the two failures are capabilities the project does not carry today, and both are tracked as production work in Sections 1.4 and 2.2.

## 5.1 Compliance Matrix

| Deliverable | Benchmark | Status | Progress |
|-------------|-----------|--------|----------|
| `GET /` response preserved byte for byte | Contract fidelity | Pass — 200, `text/plain`, 14 bytes identical to the previous body | ✅ |
| `GET /good-evening` response | Contract fidelity | Pass — 200, `text/plain`, 13 bytes with one trailing newline | ✅ |
| Explicit media type on both handlers | Contract fidelity | Pass — `res.type('text/plain')` in each; no 200 ever returned `text/html` | ✅ |
| Control characters preserved | Data integrity | Pass — single `0x0A` final byte on both bodies, no trim, escape or serialisation | ✅ |
| Express integration, single listener and startup log | Integration | Pass — one loopback listener at `127.0.0.1:3000`, one exact startup line per boot | ✅ |
| Manifest declaration and two-file diff scope | Change discipline | Pass — one added `dependencies` object, two modified files, nothing else touched | ✅ |
| Dependency resolution | Build and dependency | Pass — `express@^5` resolves to 5.3.0; `require('express')` succeeds on a clean install | ✅ |
| Code quality | Maintainability | Pass — zero placeholders, stubs, `TODO` markers or commented-out code; single-statement style preserved | ✅ |
| Security baseline | Security | Pass — no secrets, no request input read, no injection sink, no 5xx under adversarial input | ✅ |
| Observability | Operability | Pass — one startup line on stdout, empty stderr, no per-request output, no credential in any stream | ✅ |
| Automated regression tests | Test coverage | Fail — no test framework, no test file, placeholder `test` script | ❌ |
| Reproducible install | Build and dependency | Fail — `npm ci` exits 1; the tracked lockfile declares no dependency | ❌ |

## 5.2 AAP & Rule Divergences and Gaps

No divergences from the Agent Action Plan or the user rules were identified.

Basis: all 13 requirements the plan sets were compared with the delivered code and the running service, and each is implemented exactly as specified — the route table, the explicit media type, the preserved newline, the seven-statement `server.js`, the single `dependencies` object, the untouched host/port constants and startup log line, the two-file diff scope and the no-committed-lockfile rule (`server.js:1-7`, `package.json:1-14`). Both user rules were read in full and consist of a title plus the provenance line `Created with a member role`; they state no standard, constraint or file mandate, so nothing in either delivered file can depart from them.

Three states a reader might expect to be deviations are the plan's own requirements, not departures from them:

- The tracked `package-lock.json` declares no dependency, because the plan requires the lockfile regenerated during validation to be restored rather than committed. Its consequence — `npm ci` failing — is real and is tracked in Sections 1.4 and 2.2 as production work.
- `npm test` remains the `npm init` placeholder that exits 1, because test files are explicitly outside the plan's scope. The missing regression guard is tracked in Sections 1.4 and 2.2.
- `package.json` has no trailing newline at end of file, because the plan requires every pre-existing line to stay byte-identical and adding one would rewrite the file's closing line. The repository's original state is preserved, and no tooling in this project depends on a terminating newline.

# 6. Risk Assessment

| Risk | Category | Severity | Probability | Mitigation | Status |
|------|----------|----------|-------------|------------|--------|
| Installs are not reproducible from the tree: `npm ci` exits 1 because the tracked lockfile declares no dependency | Technical | Medium | High | Regenerate and commit the lockfile, then use `npm ci` in whatever builds the artefact | Open |
| `express` floats on `^5` with no lockfile entry and no `engines` field, so a later install may resolve a different 5.x or an unsupported Node runtime | Technical | Medium | Medium | Commit the lockfile, record the Node floor, and assert the contract in tests so framework drift surfaces as a failing check | Open |
| No automated guard on the contract: dropping `res.type('text/plain')` or trimming a body would break media type or byte counts silently | Technical | Medium | High | Contract tests for status, media type and the exact 14- and 13-byte bodies | Open |
| On an occupied port the process prints the success line and exits 0, so a supervisor records a healthy start while nothing serves | Operational | High | Medium | Attach an `error` handler to the listener and probe readiness on the frozen endpoint after start | Open |
| The listener binds loopback only on a hardcoded port, so two instances cannot share a host and nothing off-host can reach it | Operational | Medium | High | Decide the deployment model before packaging; a configurable port or wider bind needs an explicit, tested change | Open |
| Every 200 advertises `X-Powered-By: Express`, carries no security headers, and the default 404 echoes the requested path | Security | Low while loopback-bound; High if exposed | High if exposed | Disable `X-Powered-By`, add the standard header set, and serve a constant-body 404 before the listener leaves loopback | Open |
| Advisory status of the installed 65-package dependency tree was never checked | Security | Medium | Low to Medium | Run an advisory scan against the resolved tree at the first install in the target environment | Open |
| Request framing follows Node/Express defaults: duplicate `Host` and absolute-form targets are accepted, while `TE`+`CL` and duplicate `Content-Length` are rejected | Integration | Low | Low | Re-assess request-smuggling assumptions before placing a reverse proxy in front of the process | Open |

# 7. Visual Project Status

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'pie1': '#5B39F3', 'pie2': '#FFFFFF', 'pieStrokeColor': '#B23AF2', 'pieOuterStrokeColor': '#B23AF2'}}}%%
pie title Project Hours Breakdown
    "Completed Work (34.5h)" : 34.5
    "Remaining Work (11.5h)" : 11.5
```

**Remaining hours by category**

| Category | Hours |
|----------|-------|
| Reproducible install | 2.0 |
| Dependency pinning and runtime floor | 1.5 |
| Automated contract guard | 4.0 |
| Start-up signalling and process entry | 1.5 |
| Response hardening | 2.5 |
| **Total** | **11.5** |

**Remaining hours by priority**

| Priority | Hours | Tasks |
|----------|-------|-------|
| High | 2.0 | 2 |
| Medium | 7.0 | 6 |
| Low | 2.5 | 3 |
| **Total** | **11.5** | **11** |

# 8. Summary & Recommendations

**What was delivered.** `server.js` is now a seven-statement Express application serving two fixed `text/plain` responses, with the pre-existing `/` body preserved byte for byte and the previous catch-all narrowed to the two contracted paths; `package.json` declares `express` as the project's only dependency. All 13 requirements of the Agent Action Plan are met and verified: the project is 75.0% complete on an AAP-scoped basis (34.5 of 46.0 hours), with the balance being the production work below rather than unfinished feature scope.

**What was proven.** Both responses were exercised at the service's own endpoint and compared byte for byte against the contract — 200 with media type `text/plain` and bodies of exactly 14 and 13 bytes including the single trailing newline. The process binds exactly one loopback listener at `127.0.0.1:3000`, logs one exact startup line per boot with nothing on stderr, releases the socket on stop and rebinds byte-identically on restart. Everything the contract does not name behaves as the framework default: stock 404s, `HEAD`, `OPTIONS`, case- and trailing-slash matching, 304 for conditional requests, 400 on malformed framing. Under a traversal, injection, framing and oversized-request battery the service produced no 5xx, no stack trace, no reflected payload, no header injection and no file disclosure, and it refuses every non-loopback connection.

**What is still open.** Five items stand between this branch and a service that can be deployed with confidence: a reproducible install (`npm ci` fails today because the tracked lockfile declares no dependency), a pinned dependency with a recorded Node runtime floor, an automated guard on the contract, honest start-up failure signalling on an occupied port, and response hardening for any exposure beyond loopback. None of them touches the delivered behaviour, and together they are 11.5 hours.

**Production readiness.** The delivered contract is production-ready for what it was specified to do — two constant public responses on loopback, with no input surface, no secret, no write path and no outbound call. It is not yet a deployable service: the install is not reproducible, nothing guards the contract against regression, and a failed start reports success. Closing the five items in Section 2.2, in the order given, converts it from a verified change into an operable service.

| Metric | Value |
|--------|-------|
| AAP requirements delivered | 13 of 13 |
| Runtime and static checks executed | 40 of 40 passed |
| Responses verified byte-exact | 2 of 2 (`/` 14 bytes, `/good-evening` 13 bytes) |
| Files changed | 2 (`server.js`, `package.json`) |
| Third-party dependencies | 1 (`express@5.3.0` resolved from `^5`) |
| Completion | 75.0% (34.5 of 46.0 hours) |
| Remaining work | 11.5 hours across 11 tasks |

# 9. Development Guide

### Prerequisites

- Node.js 22.x (`v22.23.5` was used) and npm 10.9.9 on `PATH`. `express` 5 requires Node 18 or newer.
- Git, with the checkout on branch `blitzy-b93b6c6c-04b9-4db7-803c-a0844e8d5c58`.
- Nothing else: no database, broker, environment variable, secret or configuration file is read. On Windows, use PowerShell for the commands below.

### 1. Install dependencies

```powershell
cd <path to this checkout>
npm install
npm ls express --depth=0
```

Expected: `added 65 packages` and `hello_world@1.0.0` └── `express@5.3.0`.

`npm install` rewrites `package-lock.json` because the tracked lockfile declares no dependency; if you must leave the tracked file untouched, restore it afterwards:

```powershell
git checkout -- package-lock.json
```

Do not use `npm ci`: it exits 1 with `EUSAGE` and `Missing: express@5.3.0 from lock file` until the lockfile is regenerated and committed.

### 2. Static gate

```powershell
node --check server.js
node -p "JSON.stringify(require('./package.json').dependencies)"
```

Expected: no output and exit 0 from the first command; `{"express":"^5"}` from the second. There is no linter, formatter, type checker or build step.

### 3. Start the service

```powershell
$p = Start-Process node -ArgumentList 'server.js' -WorkingDirectory (Get-Location) -PassThru
```

Expected: one line, `Server running at http://127.0.0.1:3000/`, and nothing on stderr. Confirm the listener:

```powershell
Get-NetTCPConnection -LocalPort 3000 -State Listen | Select-Object LocalAddress,LocalPort,OwningProcess
```

Expected: exactly one row, `127.0.0.1`, `3000`, and the PID you started.

### 4. Verify both responses byte for byte

```powershell
node -e "fetch('http://127.0.0.1:3000/').then(async r=>{const b=Buffer.from(await r.arrayBuffer());console.log(r.status, r.headers.get('content-type'), b.length+'B', b.equals(Buffer.from('Hello, World!\n'))?'BYTES-MATCH':'BYTES-DIFFER')})"
node -e "fetch('http://127.0.0.1:3000/good-evening').then(async r=>{const b=Buffer.from(await r.arrayBuffer());console.log(r.status, r.headers.get('content-type'), b.length+'B', b.equals(Buffer.from('Good evening\n'))?'BYTES-MATCH':'BYTES-DIFFER')})"
node -e "fetch('http://127.0.0.1:3000/nope').then(r=>console.log(r.status, r.headers.get('content-type')))"
```

Expected, in order: `200 text/plain; charset=utf-8 14B BYTES-MATCH`; `200 text/plain; charset=utf-8 13B BYTES-MATCH`; `404 text/html; charset=utf-8`.

Assert the media type and the body bytes, not the whole `Content-Type` value: Express appends `charset=utf-8` to the `text/plain` the handlers set.

### 5. Stop the service

```powershell
Stop-Process -Id $p.Id
```

Stop by the recorded PID and never by image name — other Node processes may be running on the host. After a moment, `Get-NetTCPConnection -LocalPort 3000 -State Listen` returns nothing.

### 6. Run a second instance on the same host

The port is a source constant, so do not edit the delivered file. Copy `server.js` into a directory outside this checkout, change only the port line there, and point the copy at this checkout's modules:

```powershell
$alt = '<a directory outside this checkout>'
Copy-Item .\server.js (Join-Path $alt 'server.js')
(Get-Content .\server.js -Raw) -replace 'const port = 3000;','const port = 3100;' | Set-Content (Join-Path $alt 'server.js') -NoNewline
$env:NODE_PATH = (Join-Path (Get-Location) 'node_modules')
Start-Process node -ArgumentList 'server.js' -WorkingDirectory $alt -PassThru
```

The copy differs from the delivered file by exactly one hunk, serves both routes on port 3100, and leaves this checkout byte-identical.

### Example usage

```powershell
curl.exe -s -D - http://127.0.0.1:3000/
```

```
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 14
ETag: W/"e-YP3pwjELDUytTauNEmsEOH77ook"
Connection: keep-alive
Keep-Alive: timeout=5

Hello, World!
```

### Troubleshooting

| Symptom | Cause | Resolution |
|---------|-------|-----------|
| `Error: Cannot find module 'express'`, exit 1, no listener | `node_modules` is absent | Run `npm install` from the checkout root |
| A second `node server.js` prints the startup line and exits 0 with empty stderr, while the first keeps serving | The port is already held and no `error` handler is attached to the listener | Check `Get-NetTCPConnection -LocalPort 3000 -State Listen` for the owning PID before trusting a start |
| `npm test` exits 1 printing `Error: no test specified` | The `test` script is the `npm init` placeholder | Expected; the repository has no test suite |
| `npm ci` fails with `EUSAGE` / `Missing: express@5.3.0 from lock file` | The tracked lockfile declares no dependency | Use `npm install`; commit a regenerated lockfile to enable `npm ci` |
| A response body reads `Cannot GET <path>` | That path is not registered; the framework's default 404 answered it | Expected — only `/` and `/good-evening` are registered |
| Local edits show `package-lock.json` as modified after installing | `npm install` rewrote the lockfile | `git checkout -- package-lock.json` |

# 10. Appendices

The appendices below give the command, port, file, version and variable references for operating and extending this service.

## A. Command Reference

| Purpose | Command |
|---------|---------|
| Install dependencies | `npm install` |
| Confirm the dependency resolved | `npm ls express --depth=0` |
| Restore the tracked lockfile after installing | `git checkout -- package-lock.json` |
| Syntax gate (the entire static gate) | `node --check server.js` |
| Read the declared dependency | `node -p "JSON.stringify(require('./package.json').dependencies)"` |
| Start the service | `Start-Process node -ArgumentList 'server.js' -WorkingDirectory (Get-Location) -PassThru` |
| Confirm the listener and its owner | `Get-NetTCPConnection -LocalPort 3000 -State Listen \| Select-Object LocalAddress,LocalPort,OwningProcess` |
| Verify `/` byte-exactly | `node -e "fetch('http://127.0.0.1:3000/').then(async r=>{const b=Buffer.from(await r.arrayBuffer());console.log(r.status,b.length,b.equals(Buffer.from('Hello, World!\n')))})"` |
| Verify `/good-evening` byte-exactly | `node -e "fetch('http://127.0.0.1:3000/good-evening').then(async r=>{const b=Buffer.from(await r.arrayBuffer());console.log(r.status,b.length,b.equals(Buffer.from('Good evening\n')))})"` |
| Inspect response headers | `curl.exe -s -D - -o NUL http://127.0.0.1:3000/good-evening` |
| Stop the service | `Stop-Process -Id $p.Id` |
| Show the change set | `git diff --name-status 835878c` |

## B. Port Reference

| Port | Protocol | Bound by | Purpose |
|------|----------|----------|---------|
| 3000 | HTTP/1.1 | `server.js:4` (`const port = 3000;`), bound to `127.0.0.1` only | The service's single listening socket for `GET /` and `GET /good-evening` |

The port is a source constant, not configuration: no environment variable changes it, and the process binds loopback only, so nothing off-host can connect. To run a second instance alongside this one, run a copy of `server.js` with only that constant changed (Section 9, step 6) rather than editing the delivered file.

## C. Key File Locations

| Path | Purpose |
|------|---------|
| `server.js` | The entire application: import, app construction, `hostname`/`port` constants (lines 3-4), the two route registrations (lines 5-6), and the listener with its startup log (line 7) |
| `package.json` | npm manifest; the single `dependencies` object at lines 11-13 declares `express` |
| `package-lock.json` | Tracked lockfile; declares no dependency and is out of sync with the manifest until regenerated |
| `README.md` | Two-line repository stub; documents no route behaviour |
| `test.blitzyignore.txt` | Empty placeholder file |

## D. Technology Versions

| Component | Version | Notes |
|-----------|---------|-------|
| Node.js | v22.23.5 | Verified runtime; `express` 5 requires Node 18 or newer, which the repository does not yet declare |
| npm | 10.9.9 | `npm install` works; `npm ci` fails against the tracked lockfile |
| express | 5.3.0 resolved from `^5` | The project's only third-party dependency; 65 packages installed |
| PowerShell | 5.1 | Shell used for the start, listener and socket checks |
| curl | 8.21.0 | Used for header and body capture during verification |
| Operating system | Windows Server 2025 | The only platform this service has been exercised on |

## E. Environment Variable Reference

The application requires no environment variable, secret or configuration file: `process.env` appears nowhere in `server.js`.

| Variable | Status | Observed behaviour |
|----------|--------|--------------------|
| `PORT` | Ignored | With `PORT=4999` the process still bound `127.0.0.1:3000` and nothing listened on 4999 |
| `HOST` | Ignored | With `HOST=0.0.0.0` the bind stayed on `127.0.0.1` |
| `NODE_ENV` | Not read | The application never consults it; there is no error handler whose output could differ |
| `NODE_PATH` | Honoured by Node, not by the application | Useful only to resolve `express` from another directory when running a port-substituted copy |

A run with only `SystemRoot` present boots and serves both routes, so no environment value is required at all. No secrets, credentials or tokens are used anywhere in this project.

## F. Developer Tools Guide

| Tool | Present | Notes |
|------|---------|-------|
| Syntax check | Yes — `node --check` | The only static gate the project has |
| Linter / formatter | No | No ESLint, Prettier or EditorConfig file exists; none is required |
| Type checker | No | Plain CommonJS JavaScript |
| Test runner | No | No framework and no test file; `npm test` is the `npm init` placeholder that exits 1 |
| Coverage tool | No | No instrumentation exists, so coverage figures cannot be produced |
| Build / bundler | No | The application runs directly from source; there is no build step |
| CI configuration | No | No pipeline definition exists in the repository |
| Container packaging | No | No Dockerfile or compose file exists |

## G. Glossary

| Term | Meaning in this project |
|------|-------------------------|
| Endpoint | The frozen address and port the service listens on, `127.0.0.1:3000` |
| Frozen port | A port written as a source constant rather than read from configuration, so it can only be changed by editing the source |
| Media type | The part of `Content-Type` before the charset parameter — here `text/plain` |
| Byte-exact | Identical in every byte, including the single trailing newline; the contract's central assertion (14 bytes for `/`, 13 for `/good-evening`) |
| Narrowing | The intended consequence of adding the second route: `/` no longer answers every path, only its own |
| Express defaults | The behaviour the framework provides for anything the contract does not name — stock 404s, `HEAD`, `OPTIONS`, case-insensitive and non-strict routing, conditional requests |
| Loopback | The `127.0.0.1` interface, reachable only from the same machine; the service binds it exclusively |
| ETag / 304 | The validator Express adds to each response; a client echoing it in `If-None-Match` gets `304 Not Modified` with no body |
| Lockfile | `package-lock.json`, which pins the exact dependency tree for reproducible installs; the tracked one currently declares no dependency |
| Placeholder script | The `npm init` default `test` script (`echo "Error: no test specified" && exit 1`), unrelated to the code's health |
