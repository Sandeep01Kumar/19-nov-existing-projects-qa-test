# Technical Specification

# 1. Introduction

## 1.1 Executive Summary

This repository is the npm package `hello_world` v1.0.0, titled `hao-backprop-test` in its README: a single-process Node.js service whose entire executable surface is one 7-line CommonJS module, `server.js` (367 bytes). It builds an Express application and serves two fixed plain-text responses from a loopback socket on `127.0.0.1:3000`. The complete product footprint is five files totalling 35 lines and 991 bytes — `server.js`, `package.json`, `package-lock.json`, `README.md`, and an empty `test.blitzyignore.txt` — with one declared third-party dependency (`express` `^5`), no build step, no test suite, no configuration input, and no data store. Two documents under `blitzy/documentation/` describe the system.

| Endpoint | Response contract (verified at runtime) | Source |
| --- | --- | --- |
| `GET /` | `200`, `Content-Type: text/plain; charset=utf-8`, body `Hello, World!\n` — 14 bytes | `server.js:5` |
| `GET /good-evening` | `200`, `Content-Type: text/plain; charset=utf-8`, body `Good evening\n` — 13 bytes | `server.js:6` |

**Core business problem being solved.** The repository states its purpose in a single sentence: `README.md:2` calls it a "test project for backprop integration. Do not touch!" At the current commit that fixture role has a concrete technical form — the service must let a consumer tell two paths apart while keeping `/` byte-identical to what it served before. The precursor commit `835878c` ran a raw `http` listener that answered every path and every method with `Hello, World!`, so a consumer could assert one response but could never observe path handling. Commit `3134f2b` ("Serve /good-evening alongside / with Express") replaced that catch-all with two disjoint Express route registrations, and `169280d` declared `express` as the project's only dependency. The problem solved is therefore narrow and precise: give the integration under test two distinct, deterministic endpoints on one loopback socket without disturbing the response that already existed. No manifest field, comment, test, or document in the repository asserts any wider objective; `package.json` carries no `repository`, `homepage`, or `keywords` field.

**Key stakeholders and users.**

| Stakeholder | Relationship to the system | Evidence |
| --- | --- | --- |
| Local operator and HTTP client on the same host | Sole runtime consumers: the process is started as `node server.js` after an install, and clients read `/` and `/good-evening` | `server.js:5-7` |
| Owner of the integration this repository exercises | Uses the repository as a controlled specimen; the "Do not touch!" instruction protects its known state | `README.md:2` |
| Package author and committer (`hxu`) | Defines package identity and licence, added the dependency, and authored the route split | `package.json:9-12`; commits `169280d`, `3134f2b` |
| Reader of the in-repository documentation | Consumes the two documents that describe the predecessor baseline and the current delivery state | `blitzy/documentation/` |

**Expected business impact and value proposition.** The value delivered is test fidelity, not product functionality. Four properties carry it: both responses are source literals, so any deviation is immediately attributable to a change; the contract is byte-exact and small enough to assert completely (status `200`, media type `text/plain`, bodies of 14 and 13 bytes including the trailing newline); the runtime is one process with one listening socket and one declared dependency; and the MIT licence (`package.json:10`) permits unrestricted reuse. Business impact is indirect — this code produces no revenue, serves no off-host users, exposes no business data, and stores nothing. It protects the correctness of the integration that runs against it, and that is the full extent of the case the repository can support.

That claim is bounded by two gaps the repository's own delivery record documents and this specification confirmed: the tracked `package-lock.json` declares no package, so `npm ci` aborts as out of sync with the manifest (65 missing entries, beginning with `express@5.3.0`), and no automated test exists, so `npm test` runs the `npm init` placeholder that exits `1` (`package.json:7`). Installs are reproducible only from the floating `^5` range, and nothing guards the contract against regression.


## 1.2 System Overview

The system is a single-process Express responder with two fixed routes. Understanding its context, components, and success criteria is mostly a matter of establishing how little is present: one executable file, two literal response bodies, and framework defaults for everything else.

### 1.2.1 Project Context

**Business context and market positioning.** The repository is not a commercial product and presents no market position. `README.md:1` names it `hao-backprop-test` and `README.md:2` calls it a "test project for backprop integration. Do not touch!", while the npm manifest declares the package as `hello_world` v1.0.0 described "Hello world in Node.js" (`package.json:2-4`). Two names for one artifact, neither backed by positioning metadata: `package.json` has no `repository`, `homepage`, `keywords`, or `files` field, the repository carries no release tag, and its six commits span file upload (`835878c`), the dependency declaration (`169280d`), the Express route split (`3134f2b`), two documentation imports, and a merge (`774f3aa`). The artifact's stated role — a fixture belonging to an integration pipeline — is the whole of its context.

**Current system limitations.** The system is a revision of an earlier one: commit `835878c` shipped a dependency-free `http` listener that answered every path and method with `Hello, World!`, and `3134f2b` replaced it with the two-route Express application while keeping the `/` body byte-identical. No `TODO`, `FIXME`, `roadmap`, `future`, or `deprecated` marker appears in any code file, so the limitations below are measured against a service that would face real callers:

| Limitation | Consequence | Evidence |
| --- | --- | --- |
| Bind address and port are source constants | Reachable only from the same host; relocation requires editing source | `server.js:3-4`, `server.js:7` |
| Only two fixed GET routes exist | Every other path and verb falls to framework defaults; `/nonexistent` and `POST /` return `404` | `server.js:5-6`; verified at runtime |
| No request input is read | Handlers ignore `req`; no body, query, header, or cookie influences a response | `server.js:5-6` |
| No configuration input | No environment variable, config file, or CLI argument is read; `PORT` and `HOST` are ignored | `server.js` (four module constants); Project Guide appendix E |
| No listener `error` handler or graceful shutdown | On a held port the process prints the startup line and exits `0`; no signal handling exists | `server.js:7`; observed on a second instance |
| Install is not reproducible from the tree | `npm ci` aborts as out of sync; 65 dependencies are missing from the lockfile | `package-lock.json:4-12` |
| Dependency floats on `^5`, no `engines` field | A future 5.x can change framework defaults with no source change; Express 5's Node 18+ floor is undeclared | `package.json:11-13` |
| No automated test or CI gate | The sole script prints `Error: no test specified` and exits `1`; no pipeline file exists | `package.json:6-8` |
| `main` names an absent `index.js`; no module exports | The package cannot be required as a library and runs only for side effects | `package.json:5`; `server.js` |
| Observability is one startup line | No per-request log, metric, trace, or health endpoint | `server.js:7` |
| Framework fingerprint and default error page | `X-Powered-By: Express` accompanies both contract responses; the 404 is an HTML page | Observed response headers; Project Guide §1.4 |

The repository's own documents do not describe the same revision of the code, and both statements must be read with that in mind:

| Artefact | State it describes | Relation to the current code |
| --- | --- | --- |
| `README.md:1-2` | Purpose statement and change policy only; no behavior | Unchanged since `835878c`; still accurate as a purpose statement |
| `blitzy/documentation/Technical Specifications.md` §1 (byte-identical untracked copy at root `tech_spec.md`) | The predecessor baseline at `835878c`: raw `http`, one catch-all handler, zero dependencies; §1.3.2 lists routing and multiple endpoints as out of scope | Contradicted at the current commit by two Express routes and one declared dependency |
| `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` | The current two-route Express delivery: 34.5 of 46.0 hours complete, zero open plan requirements, five open path-to-production items | Consistent with the code and with runtime observation; source of the production-gap list above |

**Integration with the existing enterprise landscape.** No integration is declared or implemented. The single network interface is a loopback listener (`server.js:3`, `server.js:7`), so a service on another host cannot reach it; there are no outbound calls, no datastore connection, no message broker, no identity provider, no TLS, and therefore no credentials or secrets to manage. The only two external relationships the system has are the npm registry consulted at install time — where `^5` resolves to `express@5.3.0` and 65 packages — and the local HTTP exchange with a same-host client. The `blitzy/documentation/` folder is the sole non-code artefact in the tree.

### 1.2.2 High-Level Description

**Primary system capabilities.**

| Capability | Observed behavior | Evidence |
| --- | --- | --- |
| Return two fixed responses | `GET /` → `200` `text/plain`, 14 bytes; `GET /good-evening` → `200` `text/plain`, 13 bytes | `server.js:5-6` |
| Discriminate by path | Only the two registered paths carry contract bodies; `/good-evening/`, `/Good-Evening`, and `/good-evening?x=1` return the canonical 13 bytes; other paths return `404` | `server.js:5-6`; verified at runtime |
| Delegate unnamed requests to framework defaults | `HEAD` returns headers only; `OPTIONS` returns `Allow: GET, HEAD`; other verbs return `404`; an `ETag` supports `304 Not Modified` | Verified at runtime; Project Guide §4 |
| Bind a loopback listener | One Express listener on `127.0.0.1:3000` | `server.js:3-4`, `server.js:7` |
| Report startup | One stdout line: `Server running at http://127.0.0.1:3000/` | `server.js:7` |
| Declare identity and dependency | `hello_world` v1.0.0, MIT, author `hxu`, sole dependency `express` `^5` | `package.json:2-3`, `package.json:9-13` |

**Major system components.**

| Component | Role | Size and notes |
| --- | --- | --- |
| `server.js` | The whole application: import, app construction, constants, two routes, listener | 7 lines, 367 bytes, CommonJS, no exports |
| `package.json` | Package manifest: identity, `main`, scripts, author, licence, dependency | 13 lines, 304 bytes; its only script fails by design |
| `package-lock.json` | Lockfile; records the root package and no resolved dependency | 13 lines, 247 bytes, `lockfileVersion: 3` |
| `README.md` | Purpose statement and the instruction not to modify the project | 2 lines, 73 bytes |
| `test.blitzyignore.txt` | Empty placeholder; contributes no behavior | 0 bytes |
| `blitzy/documentation/` | Predecessor specification and current delivery guide | Two Markdown files, 5,761 and 431 lines, no code |

**Core technical approach.** The implementation is a declarative Express 5 application on Node.js, written as CommonJS with no `type` field in the manifest. A single static import of `express` is used as an application factory; each route registers a synchronous arrow handler that ignores its `req` argument, sets the media type explicitly with `res.type('text/plain')` so that Express does not fall back to its `text/html` default, and sends a source literal that ends in an explicit newline. Address and port are module-scope constants rather than configuration, and the module exports nothing, so it runs only for its effect of binding the socket and blocking.

```javascript
app.get('/', (req, res) => res.type('text/plain').send('Hello, World!\n'));
app.get('/good-evening', (req, res) => res.type('text/plain').send('Good evening\n'));
```

There is no build step, bundler, transpiler, type system, linter, test runner, or database driver in the repository. The declared range `^5` resolves to `express@5.3.0` with 65 installed packages, and the behavior described here was observed on Node.js v22.23.5 with npm 11.21.3. The predecessor at `835878c` was one `require('http')` and a single handler in 14 lines; nothing of it remains in `server.js`.

```mermaid
flowchart TD
    Client["HTTP client on the same host"]
    subgraph Runtime["Node.js process started by node server.js"]
        Listener["Express application listening on 127.0.0.1:3000"]
        Router{"Path registered as a route?"}
        RootHandler["GET / handler<br/>200 text/plain, 14 bytes"]
        EveningHandler["GET /good-evening handler<br/>200 text/plain, 13 bytes"]
        FrameworkDefaults["Express defaults<br/>404 HTML page, HEAD headers, Allow: GET, HEAD"]
        Listener --> Router
        Router -->|"/"| RootHandler
        Router -->|"/good-evening"| EveningHandler
        Router -->|"any other path or non-GET verb"| FrameworkDefaults
    end
    Client -->|"HTTP/1.1 request"| Listener
    RootHandler -->|"Hello, World!\n"| Client
    EveningHandler -->|"Good evening\n"| Client
    FrameworkDefaults -->|"framework-generated response"| Client
```

Both lifecycles are minimal. A request is one hop: connection accepted, router selects a registered handler or the default branch, the literal is written, and the connection is kept alive under the framework's policy. A process lifecycle is three steps: `npm install` resolves the single dependency (the only working install path, since the checkout ships no `node_modules` and `node server.js` otherwise fails with `Cannot find module 'express'`), `node server.js` binds the port and logs one line — no `start` script exists — and the process then stays alive indefinitely until terminated externally.

### 1.2.3 Success Criteria

No measurable objective, KPI, SLA, or acceptance threshold is documented anywhere in the repository: there are no tests, no CI configuration, no instrumentation, no metrics endpoint, and no monitoring hooks. The criteria that do exist are behavioral and fully specified by `server.js` and its framework defaults; each row below was confirmed by running the service and issuing requests against `127.0.0.1:3000`.

| Criterion | Measurable target | Verification method |
| --- | --- | --- |
| Listener binds | TCP connection accepted on `127.0.0.1:3000` after `node server.js` | Start the process, then connect to the port |
| `/` contract | `200`, `text/plain; charset=utf-8`, exactly 14 bytes `Hello, World!\n` | Compare status, media type, `Content-Length`, and body byte for byte |
| `/good-evening` contract | `200`, `text/plain; charset=utf-8`, exactly 13 bytes `Good evening\n` | Same comparison against the second reference body |
| Route split | The two registered paths carry the contract bodies; every other path returns `404` | Request `/nonexistent` and confirm `404`; confirm `GET /good-evening` does not return the `/` body |
| Startup signal | Exactly `Server running at http://127.0.0.1:3000/` on stdout, empty stderr | Capture both streams when launching |
| Determinism | Identical bytes for repeated, concurrent, and post-restart requests | Repeat requests sequentially and in parallel; restart and re-assert |

**Critical success factors.** The fixture only succeeds if its two literals stay stable and it can be started reproducibly:

- The `/` body must remain byte-identical to the pre-rewrite baseline; commit `3134f2b` preserved it, and any future edit to the handler risks the contract.
- `res.type('text/plain')` must stay explicit on both handlers, because Express would otherwise answer with `text/html` and break media-type assertions.
- `express` must be installed before the service starts: the tracked tree has no `node_modules`, so `node server.js` on a fresh clone fails at `require('express')`.
- The bind must stay on loopback, since nothing in the code authenticates, authorizes, or encrypts a request.
- The repository should remain unmodified per `README.md:2` ("Do not touch!"), and the two outstanding conditions for a dependable baseline — a regenerated lockfile and an automated test gate — remain open.
- The declared `^5` range keeps the framework version in motion, so framework-default behavior (404 pages, `HEAD`, `OPTIONS`, case-insensitive matching) is not pinned by the repository itself.

**Key performance indicators.** None are implemented. The following table records, per indicator, why the repository cannot currently report it.

| Indicator | Status in this repository | Evidence |
| --- | --- | --- |
| Service availability and uptime | Not measured — no health endpoint, probe, or metric | `server.js:5-6` (two routes, nothing else) |
| Request latency and throughput | Not measured — no timing, counters, or per-request logging | `server.js:5-7` |
| Error rate | Not measurable — no error branch or error handler; errors surface only as the framework's default `404` page | `server.js:5-7`; verified `GET /nonexistent` → `404` |
| Test pass rate and coverage | No tests and no coverage tooling; `npm test` prints an error and exits `1` | `package.json:6-8` |
| Install reproducibility | Currently failing — `npm ci` aborts with 65 missing lockfile entries | `package-lock.json:4-12` |
| Release and deployment cadence | Not observable — no pipeline, container file, or release metadata; six commits, no tags | Repository root and `git log` |

Adopting any indicator framework would require instrumentation this repository does not contain. Until then, the operative success test is two HTTP exchanges returning the exact expected status, media type, and bytes.


## 1.3 Scope

The boundary of this system is unusually crisp: everything it does is observable in a 7-line file, so scope is defined both by what the code performs and by what a whole-tree search confirms is absent.

### 1.3.1 In-Scope

**Core features and functionalities.**

*Must-have capabilities.*

| Capability | Delivered as | Evidence |
| --- | --- | --- |
| Serve the baseline root response | `app.get('/')` with `res.type('text/plain').send('Hello, World!\n')` | `server.js:5` |
| Serve a second, distinct response | `app.get('/good-evening')` with `Good evening\n` | `server.js:6` |
| Distinguish the two paths | Express routing on the two registered paths; every other path falls to the `404` default | `server.js:5-6`; verified at runtime |
| Bind a fixed loopback endpoint | `hostname = '127.0.0.1'`, `port = 3000`, `app.listen(port, hostname, cb)` | `server.js:3-4`, `server.js:7` |
| Announce readiness at startup | One `console.log` inside the listen callback | `server.js:7` |
| Declare the runtime dependency | `dependencies: { "express": "^5" }` | `package.json:11-13` |
| Declare identity and licence | `hello_world` v1.0.0, author `hxu`, MIT | `package.json:2-3`, `package.json:9-10` |
| State purpose and change policy | Two-line README naming the fixture and warning against edits | `README.md:1-2` |

*Primary user workflows.* One launch sequence serves two request paths, end to end:

1. The operator installs the dependency with `npm install`. This step is mandatory: the tracked tree contains no `node_modules`, `package-lock.json` declares no package, and `npm ci` aborts as out of sync, so `npm install` is the only working install path.
2. The operator starts the service with `node server.js`; `package.json` defines no `start` script. The stdout line `Server running at http://127.0.0.1:3000/` marks readiness.
3. A client on the same host requests `GET /` and receives `200`, `text/plain`, `Hello, World!\n` (14 bytes).
4. The same client requests `GET /good-evening` and receives `200`, `text/plain`, `Good evening\n` (13 bytes).
5. The operator stops the process externally; no shutdown hook or signal handler exists.

Requests that stay inside the contract without source support are the framework's: a trailing slash (`/good-evening/`), case variation (`/Good-Evening`), and an ignored query string all resolve to the same 13-byte body; `HEAD` returns headers only, `OPTIONS` returns `Allow: GET, HEAD`, and an `ETag` enables `304 Not Modified`. A non-GET verb on either path, or any unregistered path, is not part of the contract and receives the framework `404`.

*Essential integrations.* Two, both narrow. The runtime interface is the loopback TCP/HTTP socket on `127.0.0.1:3000` (`server.js:7`). The other exists only at install time: the npm registry, consulted because `package.json:12` declares `express` at `^5`, which resolved to `express@5.3.0` and 65 packages in the verified environment. No code, configuration value, or lockfile entry pins either the resolved version or the registry.

*Key technical requirements.*

| Requirement | Detail | Evidence |
| --- | --- | --- |
| Runtime | Node.js with CommonJS resolution; no `type` field; Express 5 requires Node 18 or newer; verified on v22.23.5 | `server.js:1`; `package.json` |
| Dependencies | One third-party package, `express` `^5`, resolving to a 65-package tree at install | `package.json:11-13` |
| Lockfile | `lockfileVersion: 3` in npm 7+ `packages` format; records the root package only | `package-lock.json:4-12` |
| Build step | None — no transpiler, bundler, or compile script | `package.json:6-8`; no configuration file in tree |
| Configuration | None — host and port are source constants; `PORT` and `HOST` are ignored | `server.js:3-4`; Project Guide appendix E |
| Network reach | Loopback only, port 3000 | `server.js:3`, `server.js:7` |
| Response format | Fixed `text/plain` literals with an explicit trailing newline; no serialization or templating | `server.js:5-6` |
| Licensing | MIT | `package.json:10` |
| Execution model | Side-effect module with no exports and no `start` script; launched as `node server.js` | `server.js`; `package.json:6-8` |

**Implementation boundaries.**

- *System boundaries.* One process, one listening socket, 7 lines of application code inside a five-file, 35-line product tree, alongside two documentation files. Nothing but the loopback HTTP exchange crosses the process boundary: no filesystem access, no outbound network call, no persistence, no secrets or credentials, and no scheduled or background work.
- *User groups covered.* Any local process able to connect to `127.0.0.1:3000`. Because the code contains no authentication, authorization, session, or cookie handling, it recognizes no roles, tenants, or user groups: every caller is indistinguishable and receives the same two literals.
- *Geographic and market coverage.* Not applicable and not representable. The listener is bound to the loopback address, so no off-host traffic can arrive, and the repository contains no localization, regional configuration, or market segmentation.
- *Data domains included.* Two static response literals — `Hello, World!\n` and `Good evening\n` — plus the framework's own response headers (`Content-Type`, `Content-Length`, `ETag`, `X-Powered-By`). No request body, query string, header, path parameter, or cookie is parsed, validated, logged, or stored; there is no data model, schema, or datastore; no personal or sensitive data is handled.

### 1.3.2 Out-of-Scope

**Explicitly excluded capabilities.** Each exclusion below rests on a whole-tree search of the non-documentation files or on direct runtime observation, not on the mere absence of a familiar name.

| Excluded capability | Status | Evidence |
| --- | --- | --- |
| Routes beyond the two registered paths | Absent — unregistered paths return the framework `404` | `server.js:5-6`; verified |
| HTTP method semantics and request parsing | Absent — `req` is never read; non-GET verbs return `404` | `server.js:5-6`; verified `POST /` → `404` |
| Dynamic or serialized responses | Absent — two constant text literals; no JSON, HTML, or templating | `server.js:5-6` |
| Error handling, custom 404/5xx, listener `error` handler | Absent — only framework defaults; a held port yields a false-success start | `server.js:5-7`; Project Guide §1.4 |
| Authentication, authorization, sessions | Absent — no auth, token, JWT, cookie, or session code anywhere | Whole-tree search returned none |
| Persistence and datastores | Absent — no driver, ORM, or file storage; nothing to store | `package-lock.json` (Express tree only); `server.js` |
| Outbound integrations | Absent — no HTTP client, queue, or third-party SDK | `server.js:1` (Express used purely as a server) |
| TLS / HTTPS | Absent — plain HTTP on loopback | `server.js:7` |
| Configuration and environment handling | Absent — constants only; no `.env` file or CLI parsing | `server.js:3-4` |
| Observability beyond one startup line | Absent — no per-request log, metric, trace, or health route | `server.js:7` |
| Automated tests and CI/CD | Absent — no framework, test file, or pipeline; `npm test` exits `1` | `package.json:6-8` |
| Containerization and infrastructure code | Absent — no Dockerfile, compose file, or deployment manifest | Repository root |
| Type checking, linting, formatting, bundling | Absent — no TypeScript, ESLint, Prettier, or bundler configuration | Repository root; `package.json` |
| Graceful shutdown and signal handling | Absent — the process runs until terminated externally | `server.js:5-7` |
| Library consumption | Not supported — no exports, and `main` names an absent `index.js` | `server.js`; `package.json:5` |
| Response hardening | Absent — `X-Powered-By: Express` is disclosed and no security headers are set | Observed response headers; Project Guide §1.4 |

**Future phase considerations.** No roadmap, backlog, or phase plan exists in the code: no `TODO`, `FIXME`, `roadmap`, or `deprecated` marker appears in any tracked source or manifest file. The only forward-looking content in the repository is the delivery guide's list of path-to-production items, which it frames as work needed to operate what was delivered rather than unfinished scope: regenerate and commit the lockfile so `npm ci` succeeds (2.0 h); pin the dependency and declare the Node runtime floor (1.5 h); add contract tests that replace the placeholder script (4.0 h); attach a listener `error` handler and a start script (1.5 h); and harden the responses before any exposure beyond loopback (2.5 h). `README.md:2` points the other way — its instruction not to touch the project reads as an intentional freeze of scope rather than a staging point for later work — so each item would be a new decision, not a deferred phase recorded in the code.

**Integration points not covered.** The system integrates with nothing beyond the local socket. Not covered: enterprise identity providers, service-to-service APIs, message brokers, databases and caches, webhooks and event consumers, cloud services, logging or monitoring backends, and any cross-host traffic — the loopback binding alone precludes the last of these.

**Unsupported use cases.** Concrete uses this system cannot serve:

- Serving external or real users: loopback only, with no authentication and no TLS.
- Content-driven behavior: both bodies are literals, so no input changes a response.
- Stateful or data-carrying workloads: nothing is parsed, validated, or stored.
- Observability-driven operations: no metrics, traces, or request logs exist to monitor.
- Reuse as a dependency: the package cannot be imported — no exports, and a missing `main` entry.
- Regression-gated delivery: no test suite and no pipeline, so `npm test` fails by design instead of verifying anything.
- Reproducible installation from the tracked tree: `npm ci` aborts because the lockfile declares no package.


## 1.4 References

Every claim in this section derives from the repository's own files, its git history, and direct observation of the running service. No external or web source was consulted.

- `README.md` — Project title `hao-backprop-test` and the sole statement of purpose ("test project for backprop integration. Do not touch!"), which establishes the fixture role, the business problem, and the change policy cited in 1.1, 1.2.1, and 1.3.2.
- `package.json` — Package identity `hello_world` v1.0.0, description, `main: index.js` (a file absent from the tree), the failing `test` script, author `hxu`, MIT licence, and the sole dependency `express` at `^5`; basis for the identity, dependency, licensing, and test-gate statements throughout 1.1–1.3.
- `package-lock.json` — `lockfileVersion: 3` with a root-only `packages` entry, establishing that no dependency is recorded and that `npm ci` cannot succeed from the tracked tree.
- `server.js` — The entire executable system: the `express` import and app construction, the `127.0.0.1` / `3000` constants, the two route registrations with their explicit `text/plain` media type and literal bodies, the listener with its startup log, and the absence of exports, configuration, error handling, and middleware.
- `test.blitzyignore.txt` — A 0-byte placeholder with no behavior, cited when accounting for the full five-file product inventory.
- `blitzy/documentation/Technical Specifications.md` — The in-repository specification of the predecessor baseline at commit `835878c` (raw `http`, one catch-all handler, zero dependencies, routing listed as out of scope in its §1.3.2), cited as the documented state that the current code contradicts.
- `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` — The current delivery record: two-route Express state, 34.5 of 46.0 hours complete, zero open plan requirements, the five open path-to-production items (lockfile sync, dependency pinning and `engines`, contract tests, listener `error` handler, response hardening), Express-default behavior, and the ignored `PORT`/`HOST` variables.
- `blitzy/` and `blitzy/documentation/` — The only non-code branches in the tree; confirmed to contain prose only, with no build tooling, configuration, or assets.
- `tech_spec.md` (repository root, untracked) — A byte-identical copy of `blitzy/documentation/Technical Specifications.md` (matching MD5 `af1a7181c6695186ffdaa3c47574e996`), so it carries the same predecessor-state description.
- `/` (repository root) and `.git` — Confirmed a flat tree of five product files plus two documentation files, with no CI workflow, Dockerfile, environment file, linter, or test framework anywhere; commit history `835878c` (initial upload), `169280d` (dependency added), `3134f2b` (Express route split), `6410694` and `2dd123f` (documentation), `774f3aa` (merge), across two local and six remote refs with no tags.

Runtime statements about status codes, media type, byte counts, path and verb behavior, the startup line, the install and lockfile state, and the framework-default responses were verified by installing `express@5.3.0` from the declared range and issuing requests against `127.0.0.1:3000` on Node.js v22.23.5 with npm 11.21.3.


# 2. Product Requirements

## 2.1 Feature Catalog

The system contains exactly two request handlers, one listener bootstrap, and one manifest declaration: `git ls-files` plus a grep of every non-documentation file for route registrations, `process.env`, middleware and imports returns only `server.js:1` (`require('express')`), `server.js:5` and `server.js:6` (`app.get`) and `server.js:7` (`app.listen`). The catalog below therefore has six entries — five capabilities the code delivers and one delivery-quality capability the repository's own Project Guide records as open work and which the tree demonstrably does not implement. No further feature exists to document, and nothing here is inferred from a roadmap: no `TODO`, `FIXME`, `roadmap` or `deprecated` marker appears in any tracked source or manifest file.

### 2.1.1 Feature Inventory

| ID | Feature name | Category | Priority |
| --- | --- | --- | --- |
| F-001 | Fixed Root Response Contract (`GET /`) | Response Delivery | Critical |
| F-002 | Fixed Secondary Response Contract (`GET /good-evening`) | Response Delivery | Critical |
| F-003 | Path-Scoped Route Discrimination and Framework Fallback | Routing | Critical |
| F-004 | Loopback Listener Bootstrap and Startup Signal | Service Lifecycle | Critical |
| F-005 | Package Manifest Identity and Dependency Declaration | Packaging and Distribution | High |
| F-006 | Reproducible Install, Runtime Declaration and Delivery Verification | Build and Delivery | High |

| ID | Status | Realized by | Provenance |
| --- | --- | --- | --- |
| F-001 | Completed | `server.js:5` | Body preserved from predecessor commit `835878c`; route re-registered in Express by `3134f2b` |
| F-002 | Completed | `server.js:6` | Added by `3134f2b` ("Serve /good-evening alongside / with Express") |
| F-003 | Completed | `server.js:5-6` plus Express defaults | Consequence of `3134f2b`, which narrowed a catch-all to two routes |
| F-004 | Completed | `server.js:3-4`, `server.js:7` | Constants and startup line carried from `835878c`; listener moved to `app.listen` in `3134f2b` |
| F-005 | Completed | `package.json:1-14`, `package-lock.json:1-13` | Dependency declared by `169280d` |
| F-006 | Proposed | Nothing in the tree | Recorded as open production work in `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` §1.4 and §2.2 |

Status values are used in their literal sense: *Completed* means the behavior is observable in the tracked code and was re-confirmed against a running instance; *Proposed* means the capability is documented as required work and is absent from the code, so no implementation exists to test.

### 2.1.2 F-001 — Fixed Root Response Contract

| Field | Value |
| --- | --- |
| Unique ID | F-001 |
| Feature name | Fixed Root Response Contract (`GET /`) |
| Category | Response Delivery |
| Priority | Critical |
| Status | Completed |

**Overview.** `server.js:5` registers `app.get('/', ...)` with a synchronous arrow handler that ignores its request argument, calls `res.type('text/plain')` and sends the literal `'Hello, World!\n'`. A same-host client receives status `200`, `Content-Type: text/plain; charset=utf-8`, `Content-Length: 14` and the fourteen bytes `H e l l o , SP W o r l d ! LF`.

**Business value.** The README declares the repository a fixture for an integration pipeline (`README.md:2`), so the value of `/` is that a consumer has one assertion it can make completely and repeatedly. The body is byte-identical to what the predecessor's raw `http` handler emitted at `835878c`, which lets the consumer hold its baseline assertion constant across the framework rewrite.

**User benefits.** The caller gets a deterministic, unauthenticated, single-hop response with no input surface: nothing it sends changes status, media type or body, so a failure is unambiguously attributable to the code under test rather than to its own request.

**Technical context.** The handler relies on two explicit decisions rather than framework defaults: `res.type('text/plain')` prevents Express from falling back to `text/html`, and the embedded `\n` is the reason the body measures fourteen bytes rather than thirteen. Express adds `charset=utf-8` to the declared type and attaches a weak `ETag` (`W/"e-YP3pwjELDUytTauNEmsEOH77ook"` for this body), which enables a `304 Not Modified` reply to a conditional request.

| Dependency class | Detail |
| --- | --- |
| Prerequisite features | F-005 supplies the `express` module that `server.js:1` imports; F-004 opens the socket the request arrives on; F-003 selects this handler |
| System dependencies | Node.js with CommonJS resolution; the Express 5 response API (`res.type`, `res.send`) |
| External dependencies | `express` `^5` from the npm registry, resolved to `express@5.3.0` in the verified install |
| Integration requirements | An HTTP/1.1 client on the same host addressing `127.0.0.1:3000`; no credential, header or body is required |

### 2.1.3 F-002 — Fixed Secondary Response Contract

| Field | Value |
| --- | --- |
| Unique ID | F-002 |
| Feature name | Fixed Secondary Response Contract (`GET /good-evening`) |
| Category | Response Delivery |
| Priority | Critical |
| Status | Completed |

**Overview.** `server.js:6` registers `app.get('/good-evening', ...)` with a handler of identical shape that sends `'Good evening\n'`. The response is status `200`, `Content-Type: text/plain; charset=utf-8`, `Content-Length: 13`, body `G o o d SP e v e n i n g LF`.

**Business value.** This route is the reason the Express rewrite happened: commit `3134f2b` is titled "Serve /good-evening alongside / with Express", and its effect is that a consumer can now observe path handling instead of receiving one catch-all answer. It converts the fixture from a single-response specimen into one that distinguishes two paths.

**User benefits.** A caller can assert that a second, disjoint path returns a second, disjoint payload — the minimum evidence that routing works — without any change to the response it was already asserting on `/`.

**Technical context.** The handler duplicates the `/` registration pattern rather than sharing a helper: two independent `app.get` calls, each setting its own media type and literal. Delivery is a single synchronous `res.send`; no view engine, serialization or template is involved. The route is matched leniently by Express — case-insensitive and non-strict — which is why `/Good-Evening` and `/good-evening/` return the same thirteen bytes and the same `ETag` (`W/"d-7fFyiNLFhmJrNT+BforqesSHNow"`), and why the query string is ignored.

| Dependency class | Detail |
| --- | --- |
| Prerequisite features | F-005 (module), F-004 (socket), F-003 (route selection); shares the deliberate convention established by F-001 |
| System dependencies | Node.js CommonJS runtime; Express 5 router with `caseSensitive` and `strict` at their defaults |
| External dependencies | `express` `^5` from the npm registry |
| Integration requirements | Same-host HTTP client; no request input is read, so any headers, query string or body are irrelevant to the response |

### 2.1.4 F-003 — Path-Scoped Route Discrimination and Framework Fallback

| Field | Value |
| --- | --- |
| Unique ID | F-003 |
| Feature name | Path-Scoped Route Discrimination and Framework Fallback |
| Category | Routing |
| Priority | Critical |
| Status | Completed |

**Overview.** Registering exactly two paths makes the router the discriminating component of the system. A request whose path is `/` reaches the F-001 handler, `/good-evening` reaches the F-002 handler, and everything else — any other path, or a non-GET verb on a registered path — falls through to Express's own default 404 HTML page. The default page is the framework's, not the application's: `Content-Type: text/html; charset=utf-8`, `Content-Length: 150`, `X-Content-Type-Options: nosniff`, a `Content-Security-Policy: default-src 'none'` header, and a body of the form `<pre>Cannot GET /nonexistent</pre>`.

**Business value.** The narrowed catch-all is the contract's negative half. Because unregistered paths no longer return `Hello, World!`, a consumer can prove both that a path is served and that an unrelated path is not — the discrimination the predecessor could not demonstrate.

**User benefits.** A caller learns immediately, from the status line, whether the path it used is part of the contract, instead of receiving a plausible 200 for every request.

**Technical context.** No routing table, middleware or custom 404 exists in the repository; all of this behavior comes from the two `app.get` registrations and Express defaults. The 404 body echoes the requested path inside a `<pre>` element after percent-encoding and HTML escaping, so a payload such as `/%3Cscript%3Ealert(1)%3C/script%3E` is returned as inert text rather than reflected as markup. `OPTIONS /good-evening` answers `200` with `Allow: GET, HEAD`; `HEAD` returns headers with an empty body; a conditional `GET` with `If-None-Match` matching the route `ETag` answers `304`.

| Dependency class | Detail |
| --- | --- |
| Prerequisite features | F-001 and F-002 define the two positive branches this feature discriminates between |
| System dependencies | Express 5 router and its default final handler; Node's HTTP parser for framing decisions (malformed framing yields `400`) |
| External dependencies | None beyond the `express` tree; no custom error middleware is installed |
| Integration requirements | Consumers must tolerate framework-generated error pages for out-of-contract paths, since the application supplies none |

### 2.1.5 F-004 — Loopback Listener Bootstrap and Startup Signal

| Field | Value |
| --- | --- |
| Unique ID | F-004 |
| Feature name | Loopback Listener Bootstrap and Startup Signal |
| Category | Service Lifecycle |
| Priority | Critical |
| Status | Completed |

**Overview.** `server.js:3-4` define `const hostname = '127.0.0.1'` and `const port = 3000`; `server.js:7` calls `app.listen(port, hostname, cb)` where the callback prints ``Server running at http://${hostname}:${port}/``. Starting the module therefore binds one listening socket on the loopback interface, emits exactly that line on stdout, writes nothing to stderr, and blocks until the process is terminated externally.

**Business value.** The fixed endpoint is what makes the fixture addressable at a known location: a pipeline step can start the process and poll `http://127.0.0.1:3000/` with no configuration exchange. Loopback binding keeps the specimen off any network interface, which is the only posture the code can safely support given it authenticates nothing.

**User benefits.** The operator gets a one-line readiness signal and a predictable address; there is no port discovery, no environment file to prepare, and no secret to provision.

**Technical context.** The module is a side-effect script: it declares no exports and `package.json:5` names `main: index.js`, a file absent from the tree, so the package cannot be consumed as a library. `process.env` appears nowhere, so `PORT` and `HOST` are ignored — setting them leaves the bind at `127.0.0.1:3000`. The listener carries no `error` handler; Express 5's `app.listen` wraps the callback with `once()` and registers it on both `listening` and `error` (`node_modules/express/lib/application.js:598-606` in the resolved `express@5.3.0`), so a held port causes the success line to print and the process to exit `0`.

| Dependency class | Detail |
| --- | --- |
| Prerequisite features | F-005 must be installed first, because `server.js:1` fails with `Cannot find module 'express'` otherwise |
| System dependencies | Node.js `net`/`http` stack via Express; `127.0.0.1` interface; local port `3000` free of other listeners |
| External dependencies | None at runtime; the npm registry is needed once at install time |
| Integration requirements | Same-host clients only; nothing off-host can connect, and connections to non-loopback addresses or IPv6 loopback are refused |

### 2.1.6 F-005 — Package Manifest Identity and Dependency Declaration

| Field | Value |
| --- | --- |
| Unique ID | F-005 |
| Feature name | Package Manifest Identity and Dependency Declaration |
| Category | Packaging and Distribution |
| Priority | High |
| Status | Completed |

**Overview.** `package.json` declares `name` `hello_world`, `version` `1.0.0`, `description` "Hello world in Node.js", `main` `index.js`, `author` `hxu`, `license` `MIT`, the placeholder `test` script, and a single `dependencies` object holding `"express": "^5"`. `package-lock.json` is `lockfileVersion: 3` and records only the root package and its `express` dependency edge — no resolved package, integrity hash or `node_modules` entry.

**Business value.** The manifest is how the capability set is installed and identified. It names the artifact (`hello_world` v1.0.0, distinct from the README title `hao-backprop-test`), states the MIT terms that permit unrestricted reuse, and declares the one third-party package the code needs, so a consumer can provision the fixture with `npm install`.

**User benefits.** A single command produces a runnable service; the identity and licence are machine-readable; the dependency surface is one package rather than a bespoke build.

**Technical context.** `npm install` from the tracked tree resolves the `^5` range to `express@5.3.0` and installs 65 packages, after which `node server.js` starts. `npm install` also rewrites `package-lock.json` with the resolved tree, so the tracked lockfile is committed in an unpopulated state by design — the Project Guide §5.2 records that the regenerated lockfile was deliberately restored rather than committed.

| Dependency class | Detail |
| --- | --- |
| Prerequisite features | None; this feature is the root of the dependency graph for all runtime features |
| System dependencies | npm and Node.js; the `package-lock.json` in `lockfileVersion: 3` format requires npm 7 or newer to interpret |
| External dependencies | The npm registry, consulted on every install because no resolved version is committed |
| Integration requirements | Whatever builds or runs the service must perform an install step; no vendored `node_modules` exists in the tree |

### 2.1.7 F-006 — Reproducible Install, Runtime Declaration and Delivery Verification

| Field | Value |
| --- | --- |
| Unique ID | F-006 |
| Feature name | Reproducible Install, Runtime Declaration and Delivery Verification |
| Category | Build and Delivery |
| Priority | High |
| Status | Proposed |

**Overview.** No part of this feature is implemented. It records four conditions that the repository's own delivery record requires and that the code and manifests currently fail: a committed lockfile that makes `npm ci` succeed, a declared Node runtime floor in `engines`, a resolvable package entry point plus a start script, and an automated test that replaces the placeholder `npm test` script. Each failure is observable today — `npm ci` aborts with `EUSAGE` and `Missing: express@5.3.0 from lock file`, `engines` is absent, `main` points at a nonexistent `index.js`, and `npm test` prints `Error: no test specified` and exits `1`.

**Business value.** These four conditions decide whether a consumer can rebuild the fixture identically and detect a regression without reading the source. The Project Guide §1.4 and §2.2 price them at 11.5 hours of remaining work, of which 8.0 hours are High and Medium priority, and frames them as the difference between a verified change and an operable service.

**User benefits.** A reproducible install removes "works on the machine that installed it" outcomes; a recorded runtime floor makes an unsupported Node version fail at install rather than at `require`; contract tests turn a silent regression in status, media type or byte count into a failing check.

**Technical context.** The gap is structural rather than incidental: the dependency floats on `^5` with no lockfile entry, so a later 5.x resolves a different framework whose defaults (404 page, `HEAD`/`OPTIONS` handling, matching rules) are what F-003 depends on; and the sole `test` script is the unmodified `npm init` placeholder, so no check exists on the contract F-001 and F-002 expose.

| Dependency class | Detail |
| --- | --- |
| Prerequisite features | F-001, F-002 and F-005 define the contract and manifest this feature would verify and pin; the contract tests are only meaningful against those two bodies |
| System dependencies | An npm version supporting `npm ci` against `lockfileVersion: 3`; a target Node.js major to record in `engines` |
| External dependencies | The npm registry, needed to regenerate the lockfile and to run an advisory scan over the resolved tree |
| Integration requirements | A CI system or build step would have to invoke the new test script; none exists in the repository today |


## 2.2 Functional Requirements Table

Each requirement below is stated so that it can be verified with an HTTP client or a file read; none depends on an instrument the repository lacks. Requirement IDs follow `F-XXX-RQ-YYY` and extend the feature IDs fixed in 2.1. Priorities use Must-Have / Should-Have / Could-Have; complexity is assessed against this codebase, where a single-line handler is Low and anything requiring new tooling is Medium or High.

Runtime values quoted throughout were re-observed against a live instance on Node.js v22.23.5 with `express@5.3.0` resolved from the declared `^5` range, over loopback with a keep-alive HTTP/1.1 client. Latency was sampled with 200 sequential and 200 concurrent requests: sequential p50 0.57 ms, p95 0.81 ms, maximum 6.21 ms; concurrent p50 44.74 ms, p95 67.79 ms, maximum 68.79 ms. These are observations of a constant-response handler, not an asserted target — the repository declares no performance objective anywhere.

### 2.2.1 F-001 Functional Requirements — Root Response

| Requirement ID | Description | Acceptance criteria | Priority |
| --- | --- | --- | --- |
| F-001-RQ-001 | `GET /` returns HTTP `200` for a registered root path | Request `GET /` on `127.0.0.1:3000`; status line reads `HTTP/1.1 200 OK` | Must-Have |
| F-001-RQ-002 | The handler sets the media type explicitly to `text/plain` rather than inheriting Express's `text/html` default | Response `Content-Type` starts with `text/plain`; full value observed as `text/plain; charset=utf-8` | Must-Have |
| F-001-RQ-003 | The body is the exact literal `Hello, World!` followed by one `0x0A` byte | Body is 14 bytes and byte-equal to `Hello, World!\n`; `Content-Length: 14`; final byte is LF with no trimming or extra whitespace | Must-Have |
| F-001-RQ-004 | The route answers `GET` and `HEAD`; any other method on `/` is outside the contract and returns `404` | `HEAD /` returns `200` with identical headers and an empty body; `POST /` and `PUT /` return `404` | Should-Have |
| F-001-RQ-005 | The response is invariant across repetition, concurrency and restart, and supports conditional revalidation | Twenty sequential and twenty concurrent requests each return the same 14 bytes; a restart reproduces them; `If-None-Match` with the route `ETag` returns `304` | Should-Have |

| Requirement ID | Complexity | Input parameters → output | Performance and data criteria |
| --- | --- | --- | --- |
| F-001-RQ-001 | Low | Path `/`; the handler ignores `req` entirely → `200` with no error branch | Handler is synchronous with no I/O; measured p50 0.57 ms, p95 0.81 ms sequential |
| F-001-RQ-002 | Low | No input → `res.type('text/plain')` then `res.send(...)` | Media type resolved before the body is written; no negotiation content consulted |
| F-001-RQ-003 | Low | No input → fixed 14-byte buffer | No serialization, templating or compression; `Content-Length` equals the buffer length |
| F-001-RQ-004 | Low | Method verb → either the handler or the framework 404 | `HEAD` is answered by the router as a bodyless `GET`; non-GET verbs cost one router miss |
| F-001-RQ-005 | Low | Optional `If-None-Match` header → `200` with body, or `304` with no body | `ETag` is framework-generated and stable for this body: `W/"e-YP3pwjELDUytTauNEmsEOH77ook"` |

| Requirement ID | Business rule and data validation | Security requirement | Compliance requirement |
| --- | --- | --- | --- |
| F-001-RQ-001 | `/` is a contract path and must never be repurposed; no validation of any request data is performed because none is read | Route is unauthenticated by design and reachable only over loopback | MIT licence (`package.json:10`) permits reuse; no personal or regulated data is handled |
| F-001-RQ-002 | Media type must be declared in source, not inherited, so a framework default change cannot silently alter it | Correct media type prevents content sniffing; note `X-Powered-By: Express` is still disclosed | No standard is claimed; no compliance artefact exists in the repository |
| F-001-RQ-003 | Body must remain byte-identical to the predecessor's `Hello, World!\n` at commit `835878c` | Constant body removes every injection sink; no request data reaches the response | Byte-exactness is the fixture's own contract; nothing external mandates it |
| F-001-RQ-004 | Only `GET`/`HEAD` are contract verbs; other verbs must not fabricate a `200` | 404 for unsupported verbs avoids advertising capability the system does not implement | Not applicable |
| F-001-RQ-005 | Determinism is required so a consumer can assert the same bytes on every run | Shared-nothing handler; no state, session or cache to poison | Not applicable |

### 2.2.2 F-002 Functional Requirements — Secondary Response

| Requirement ID | Description | Acceptance criteria | Priority |
| --- | --- | --- | --- |
| F-002-RQ-001 | `GET /good-evening` returns HTTP `200` | Request the path on `127.0.0.1:3000`; status is `200` | Must-Have |
| F-002-RQ-002 | The handler sets `text/plain` explicitly, using the same pattern as `/` | `Content-Type` begins with `text/plain`; observed as `text/plain; charset=utf-8` | Must-Have |
| F-002-RQ-003 | The body is the literal `Good evening` followed by one `0x0A` byte | Body is 13 bytes and byte-equal to `Good evening\n`; `Content-Length: 13` | Must-Have |
| F-002-RQ-004 | Express's default route matching applies: case-insensitive, non-strict on trailing slash, query string ignored | `/good-evening/`, `/Good-Evening` and `/good-evening?x=1` each return `200` with the same 13 bytes and the same `ETag` | Should-Have |
| F-002-RQ-005 | The two contract bodies stay disjoint — neither path may serve the other's payload | `GET /` never returns `Good evening\n`; `GET /good-evening` never returns `Hello, World!\n` | Must-Have |

| Requirement ID | Complexity | Input parameters → output | Performance and data criteria |
| --- | --- | --- | --- |
| F-002-RQ-001 | Low | Path `/good-evening` → `200` | Same synchronous path as `/`; 200 concurrent requests all returned `200` with no 5xx |
| F-002-RQ-002 | Low | No input → `res.type('text/plain')` | Media type applied per handler; no shared helper to drift |
| F-002-RQ-003 | Low | No input → fixed 13-byte buffer | No serialization; `Content-Length` derived from the literal |
| F-002-RQ-004 | Low | Path spelling variants and query string → identical 13-byte response | Query string is never parsed, so it cannot lengthen or alter the body |
| F-002-RQ-005 | Low | Path → one of two literals, never a mixture | Each handler holds its own literal; no shared variable to cross-contaminate |

| Requirement ID | Business rule and data validation | Security requirement | Compliance requirement |
| --- | --- | --- | --- |
| F-002-RQ-001 | Second contract path added by `3134f2b`; must stay registered | Unauthenticated and loopback-only, as with `/` | MIT licensed; no data handling |
| F-002-RQ-002 | Explicit media type is a project convention on both handlers | Prevents `text/html` fallback that would allow markup interpretation | Not applicable |
| F-002-RQ-003 | Trailing newline is part of the contract; trimming it breaks the byte assertion | Constant body, no request data | Byte-exactness is the fixture contract |
| F-002-RQ-004 | Lenient matching is framework behavior, not application code; changing it is a framework upgrade decision | No path data is reflected into the contract body | Not applicable |
| F-002-RQ-005 | Disjointness is the observable proof that routing discriminates | No shared state between handlers | Not applicable |

### 2.2.3 F-003 Functional Requirements — Route Discrimination

| Requirement ID | Description | Acceptance criteria | Priority |
| --- | --- | --- | --- |
| F-003-RQ-001 | Any path other than the two registered paths returns the framework's `404` | `GET /nonexistent` returns `404`, `Content-Type: text/html; charset=utf-8`, 150-byte HTML page; no contract body is returned | Must-Have |
| F-003-RQ-002 | Non-GET verbs on registered paths return `404`; no application handler is registered for them | `POST /`, `POST /good-evening` and `PUT /` each return `404` | Should-Have |
| F-003-RQ-003 | `OPTIONS` advertises the allowed methods and `HEAD` returns headers only | `OPTIONS /good-evening` returns `200` with `Allow: GET, HEAD`; `HEAD /` returns `200` with `Content-Length: 14` and an empty body | Could-Have |
| F-003-RQ-004 | The `404` body must not execute or reflect input as active markup | Request `GET /%3Cscript%3Ealert(1)%3C/script%3E` returns `404` whose `<pre>` contains the percent-encoded path as inert text | Must-Have |
| F-003-RQ-005 | No request input can alter a contract response | Varying headers, query string, body and path spelling leaves the two contract bodies and their media types unchanged | Must-Have |

| Requirement ID | Complexity | Input parameters → output | Performance and data criteria |
| --- | --- | --- | --- |
| F-003-RQ-001 | Low | Arbitrary path → framework default `404` HTML page | One router miss plus the framework final handler; no application code executes |
| F-003-RQ-002 | Low | Method verb → `404` | Router miss; no body parsing is installed, so a posted body is not consumed by the application |
| F-003-RQ-003 | Low | `OPTIONS`/`HEAD` verb → `200` with `Allow: GET, HEAD` or headers only | Framework-generated; `OPTIONS` response carries `Content-Length: 9` |
| F-003-RQ-004 | Low | Path with encoded payload → `404` page echoing the escaped path | Echo is length-bounded by the request target; no file, state or header is disclosed |
| F-003-RQ-005 | Low | Any request input → constant response for the two contract paths | No template, no data binding, no persistence |

| Requirement ID | Business rule and data validation | Security requirement | Compliance requirement |
| --- | --- | --- | --- |
| F-003-RQ-001 | Anything outside the two paths is out of contract and must be visibly rejected, never answered with `200` | Default page sets `X-Content-Type-Options: nosniff` and `Content-Security-Policy: default-src 'none'` | Not applicable |
| F-003-RQ-002 | Only `GET`/`HEAD` are contract verbs | Non-applicable verbs fail closed with `404` | Not applicable |
| F-003-RQ-003 | Capability discovery is framework default; changing it requires a framework decision | `Allow` header discloses methods only, no version or stack detail beyond `X-Powered-By` | Not applicable |
| F-003-RQ-004 | Request targets are never interpolated into a `200` body | Path echo is percent-encoded and HTML-escaped inside `<pre>`; verified with an encoded `<script>` payload | Not applicable |
| F-003-RQ-005 | The contract must be independent of caller input | No input surface means no injection, traversal or prototype-pollution sink in application code | Not applicable |

### 2.2.4 F-004 Functional Requirements — Listener Lifecycle

| Requirement ID | Description | Acceptance criteria | Priority |
| --- | --- | --- | --- |
| F-004-RQ-001 | The process binds exactly one listener on `127.0.0.1:3000` and no other address | `node server.js` yields one listening socket with local address `127.0.0.1` and port `3000`; non-loopback addresses refuse connection | Must-Have |
| F-004-RQ-002 | Startup emits exactly one stdout line naming the bound endpoint, with nothing on stderr | stdout is exactly `Server running at http://127.0.0.1:3000/`; stderr is empty | Should-Have |
| F-004-RQ-003 | The socket is released when the process ends and is rebound on restart with identical behavior | After termination nothing listens on `3000`; a restart prints the same line and serves byte-identical bodies | Must-Have |
| F-004-RQ-004 | A failed bind must be reported instead of announced as success (currently unmet) | With port `3000` already held, the second process must exit non-zero with an error on stderr | Should-Have |
| F-004-RQ-005 | Address and port are source constants; no environment variable or configuration file may change them | With `PORT=4000 HOST=0.0.0.0` exported, the process still binds `127.0.0.1:3000`; `process.env` appears nowhere in `server.js` | Must-Have |

| Requirement ID | Complexity | Input parameters → output | Performance and data criteria |
| --- | --- | --- | --- |
| F-004-RQ-001 | Low | `port = 3000`, `hostname = '127.0.0.1'` → one listening socket | Bind completes in well under a second; one listener per process |
| F-004-RQ-002 | Low | Successful listen event → one `console.log` line | Exactly one line per boot; no per-request logging exists |
| F-004-RQ-003 | Low | Process termination → socket released | Restart reproduces the same startup line and bodies; no state is persisted between runs |
| F-004-RQ-004 | Low | Bind error → currently the callback still logs and the process exits `0` | Root cause: Express 5 registers the listen callback on both `listening` and `error` via `once()` (`express/lib/application.js:598-606`); the callback at `server.js:7` ignores its argument |
| F-004-RQ-005 | Low | Environment variables → ignored; constants only | No configuration read at startup; boot requires no environment value beyond the OS baseline |

| Requirement ID | Business rule and data validation | Security requirement | Compliance requirement |
| --- | --- | --- | --- |
| F-004-RQ-001 | Loopback binding is a deliberate constraint, not a default | Keeps an unauthenticated, unencrypted service off every network interface | No TLS, no auth, therefore no exposure allowed |
| F-004-RQ-002 | The startup line is the only operational signal and must stay exact | Line contains no credential or environment detail | Not applicable |
| F-004-RQ-003 | A restart must not change observable behavior | No state survives the process, so nothing sensitive persists | Not applicable |
| F-004-RQ-004 | A supervisor must not be told a start succeeded when it did not | Currently a false-success signal; Project Guide §1.4 rates it Operational High | Not applicable |
| F-004-RQ-005 | Configuration changes require a source edit and a reviewed change | No secret, token or credential is read from the environment | Not applicable |

### 2.2.5 F-005 Functional Requirements — Manifest and Dependency

| Requirement ID | Description | Acceptance criteria | Priority |
| --- | --- | --- | --- |
| F-005-RQ-001 | The manifest declares package identity, author and licence | `name` `hello_world`, `version` `1.0.0`, `author` `hxu`, `license` `MIT`, `description` "Hello world in Node.js" are present verbatim | Must-Have |
| F-005-RQ-002 | `express` is declared as the sole third-party dependency at the `^5` range | `dependencies` holds exactly `{"express": "^5"}`; no `devDependencies`, `peerDependencies` or `optionalDependencies` key exists | Must-Have |
| F-005-RQ-003 | `npm install` from the tracked tree produces a runnable service with no build step | Install prints `added 65 packages`; `node -e "require('express/package.json').version"` reports `5.3.0`; `node server.js` starts and serves both routes | Must-Have |
| F-005-RQ-004 | The service runs directly from source: no transpiler, bundler, lint, type check or lifecycle script is required | No build configuration file exists; `npm install` runs no `prepare`/`postinstall`; `node server.js` is the entire start procedure | Should-Have |

| Requirement ID | Complexity | Input parameters → output | Performance and data criteria |
| --- | --- | --- | --- |
| F-005-RQ-001 | Low | Manifest read at install → package metadata | No runtime effect; identity is metadata only |
| F-005-RQ-002 | Low | Range `^5` → resolved framework tree | Resolution yields 65 packages occupying the `node_modules` tree; nothing is vendored in the repository |
| F-005-RQ-003 | Low | `npm install` → runnable checkout | Install completed in under one second in the verified environment; the tracked lockfile is rewritten as a side effect |
| F-005-RQ-004 | Low | Source file → running process | No compile or bundle step; process start is a single `node` invocation |

| Requirement ID | Business rule and data validation | Security requirement | Compliance requirement |
| --- | --- | --- | --- |
| F-005-RQ-001 | Package name and version are the artifact's identity; the README title is separate and equals `hao-backprop-test` | No author contact detail beyond the `hxu` handle | MIT licence grants unrestricted reuse with attribution |
| F-005-RQ-002 | Only one dependency is permitted by the project's change discipline | Dependency advisory status of the resolved tree has never been scanned (Project Guide §6) | Third-party licence of the 65-package Express tree is unaudited |
| F-005-RQ-003 | Installs must come from the manifest, not from a vendored tree | Registry transport only; no integrity hash is committed, so installed content is not attested | Not applicable |
| F-005-RQ-004 | Delivered source must be the executed source | Absence of build tooling removes a supply-chain step | Not applicable |

### 2.2.6 F-006 Functional Requirements — Delivery Verification (Proposed)

Every requirement in this feature is currently unmet; each acceptance criterion is written so that closing the gap is directly testable.

| Requirement ID | Description | Acceptance criteria | Priority |
| --- | --- | --- | --- |
| F-006-RQ-001 | A committed lockfile must let `npm ci` install the exact resolved tree | `npm ci` in a clean clone exits `0`; today it exits non-zero with `npm error code EUSAGE` and `Missing: express@5.3.0 from lock file` | Should-Have |
| F-006-RQ-002 | The manifest must declare the Node runtime floor the framework requires | `engines.node` is present and admits the runtime in use; Express 5 requires Node 18 or newer and the manifest declares no `engines` field today | Should-Have |
| F-006-RQ-003 | The package must expose a resolvable entry point or a documented start script | Either `main` names an existing module or a `start` script launches `server.js`; today `main` is `index.js`, absent from the tree, with no exports and no `start` script | Should-Have |
| F-006-RQ-004 | `npm test` must run an automated contract check | `npm test` asserts status, media type and the exact 14- and 13-byte bodies and exits `0` on success; today it prints `Error: no test specified` and exits `1` | Should-Have |

| Requirement ID | Complexity | Input parameters → output | Performance and data criteria |
| --- | --- | --- | --- |
| F-006-RQ-001 | Medium | `npm ci` + committed lockfile → byte-reproducible `node_modules` | Removes registry drift on the 65-package tree; lockfile must stay in `lockfileVersion: 3` format |
| F-006-RQ-002 | Low | Declared `engines.node` → install-time or run-time rejection of unsupported runtimes | Requires choosing a supported major; verified runtime is Node v22.23.5 |
| F-006-RQ-003 | Low | Module entry resolution → importable package or scripted start | Currently `require('hello_world')` fails; the module only has side effects |
| F-006-RQ-004 | Medium | Test runner + assertions → pass/fail signal | Requires a test framework the repository does not have; the assertions target two literals and two media types |

| Requirement ID | Business rule and data validation | Security requirement | Compliance requirement |
| --- | --- | --- | --- |
| F-006-RQ-001 | Installs must be reproducible from the tracked tree | Committed integrity hashes attest installed content | Project Guide §2.2 prices this item at 2.0 h, High priority |
| F-006-RQ-002 | The supported runtime must be stated, not assumed | Prevents running on an unpatched or unsupported Node major | Project Guide §2.2 prices this item at 1.5 h, Medium priority |
| F-006-RQ-003 | The package must not advertise an entry point it does not have | Avoids a consumer importing a module that only binds a socket | Project Guide §2.2 prices this item at 1.5 h, together with start-up signalling |
| F-006-RQ-004 | The contract must be guarded against regression, because both bodies are hand-written literals | A test gate would catch a body or media-type change before delivery | Project Guide §2.2 prices this item at 4.0 h, Medium priority |


## 2.3 Feature Relationships

The relationships below are read directly from the seven-statement module and the manifest; no dependency is asserted that the code does not exhibit.

### 2.3.1 Feature Dependency Map

```mermaid
flowchart TD
    F005Manifest["F-005 Package manifest and dependency declaration"]
    ExpressTree["express@5.3.0 module tree<br/>65 installed packages"]
    F004Listener["F-004 Loopback listener bootstrap<br/>127.0.0.1:3000"]
    F003Router["F-003 Route discrimination<br/>two registered paths"]
    F001Root["F-001 GET / contract<br/>200 text/plain, 14 bytes"]
    F002Evening["F-002 GET /good-evening contract<br/>200 text/plain, 13 bytes"]
    F006Verify["F-006 Delivery verification<br/>proposed, not implemented"]
    F005Manifest --> ExpressTree
    ExpressTree --> F004Listener
    F004Listener --> F003Router
    F003Router --> F001Root
    F003Router --> F002Evening
    F006Verify -.->|"would pin"| F005Manifest
    F006Verify -.->|"would assert"| F001Root
    F006Verify -.->|"would assert"| F002Evening
```

| Feature | Depends on | Nature of the dependency |
| --- | --- | --- |
| F-001 | F-003, F-004, F-005 | F-003 selects the handler, F-004 provides the socket the request arrives on, F-005 provides the `express` module that `server.js:1` imports |
| F-002 | F-003, F-004, F-005 | Same three prerequisites; additionally F-002 exists only because F-001 established the response pattern it repeats |
| F-003 | F-001, F-002, F-004, F-005 | Needs two positive branches to discriminate between, a socket to receive requests, and the router from the framework |
| F-004 | F-005 | `app.listen` requires a constructed Express application, which requires the installed module; nothing else precedes it |
| F-005 | None | Root of the graph: the manifest is what makes every other feature installable |
| F-006 | F-001, F-002, F-005 | Would pin the dependency F-005 declares and assert the two bodies F-001 and F-002 serve; currently a placeholder with no code |

### 2.3.2 Integration Points

| Integration point | Direction and protocol | Detail |
| --- | --- | --- |
| Loopback HTTP socket | Inbound, HTTP/1.1 over TCP on `127.0.0.1:3000` | The only runtime interface; defined by `server.js:3-4` and bound at `server.js:7`. Non-loopback and IPv6-loopback connections are refused |
| npm registry | Outbound at install time only | Consulted because `package.json:12` declares `express` at `^5`; resolved to `express@5.3.0` and 65 packages. No resolved version or integrity hash is committed |
| npm CLI over the manifest and lockfile | Tooling boundary | `npm install` reads `package.json` and rewrites `package-lock.json` with the resolved tree; `npm ci` refuses the tracked lockfile as out of sync |
| Standard output stream | Outbound, one line per boot | `Server running at http://127.0.0.1:3000/` from `server.js:7`; a supervisor or operator reads it as the readiness signal, and it is currently emitted even when the bind failed |
| Framework default responses | Inbound, for out-of-contract requests | Requests that reach neither handler are answered by Express itself with a `404` HTML page, `Allow: GET, HEAD` for `OPTIONS`, headers-only for `HEAD` and `304` for a matched `ETag` |

No other integration exists: no database, cache, queue, message broker, identity provider, outbound HTTP client, webhook or third-party SDK appears anywhere in the tree.

### 2.3.3 Shared Components

| Component | Shared by | Where it lives |
| --- | --- | --- |
| The `app` Express instance | F-001, F-002, F-003, F-004 | `server.js:2` — one application object carries both routes and the listener |
| The explicit media-type convention `res.type('text/plain')` | F-001, F-002 | `server.js:5-6` — repeated verbatim in both handlers rather than factored into a helper |
| The literal-body-with-trailing-newline convention | F-001, F-002 | `server.js:5-6` — both bodies end in `\n`, which is why they measure 14 and 13 bytes |
| Module-scope bind constants | F-004, and every integration point | `server.js:3-4` — `hostname` and `port` are read once at load and used only by `app.listen` |
| The `express` dependency tree | All runtime features | `package.json:11-13` — declared once; 65 packages resolved at install |
| The `console.log` readiness signal | F-004 only | `server.js:7` — not shared, since no other component logs |

### 2.3.4 Common Services

No common service layer exists. The candidate services a reader might look for are absent from the code rather than merely unused:

| Service class | Status | Evidence |
| --- | --- | --- |
| Logging or request instrumentation | Absent beyond one startup line | `server.js:7` is the only `console` call; no per-request logging, metrics or tracing |
| Configuration service | Absent; constants and defaults are the entire configuration surface | No `process.env` reference, no config file, no CLI parsing |
| Authentication, authorization or session service | Absent | No middleware, token, cookie or credential logic in the tree |
| Persistence or caching | Absent | No driver, ORM or file access; nothing to store |
| Error-handling middleware | Absent | `server.js:5-7` registers only two route handlers and one listener; error responses are Express defaults |
| Shared serialization or view layer | Absent | Both handlers send string literals; no template engine, JSON serializer or static-file middleware |


## 2.4 Implementation Considerations

### 2.4.1 F-001 — Root Response Implementation Considerations

| Aspect | Consideration |
| --- | --- |
| Technical constraints | The body, media type and status are all fixed in one source line (`server.js:5`). `res.type('text/plain')` must stay explicit, because Express would otherwise send `text/html`. Express appends `charset=utf-8` and a weak `ETag`, so header assertions must tolerate framework-added values. The 14-byte body must remain byte-identical to the predecessor at `835878c`. |
| Performance requirements | None declared. Measured 0.57 ms p50 and 0.81 ms p95 over 200 sequential keep-alive requests, maximum 6.21 ms; the handler performs no I/O and allocates only the response buffer. |
| Scalability considerations | The handler itself scales with the event loop; overall capacity is bounded by the single process and the fixed `127.0.0.1:3000` socket, not by this route. A second instance on the same host requires a source copy with a different port constant. |
| Security implications | Unauthenticated and unencrypted by design, therefore safe only because the bind is loopback. The constant body removes every injection sink, but each `200` discloses `X-Powered-By: Express`, and no security headers are set on the success path. |
| Maintenance requirements | One line to change, but every change is a contract change visible to the integration consumer. Nothing guards the bytes: a dropped `res.type` call or a trimmed newline would pass unnoticed, which is the gap F-006-RQ-004 addresses. |

### 2.4.2 F-002 — Secondary Response Implementation Considerations

| Aspect | Consideration |
| --- | --- |
| Technical constraints | The handler duplicates the `/` pattern instead of sharing a helper (`server.js:6`), so the two lines can drift independently. Matching leniency — case-insensitivity, non-strict trailing slash, ignored query string — comes from Express defaults, not from application code. |
| Performance requirements | None declared. The route answered 200 concurrent requests with `200` and the constant 13 bytes, p50 44.74 ms and p95 67.79 ms at that concurrency. |
| Scalability considerations | Identical to F-001: the route adds one router entry and one literal, so it changes nothing about how many processes or sockets the host can carry. |
| Security implications | The payload is a constant, so the second route adds no input surface; it does add a second unauthenticated endpoint that discloses the same framework header. |
| Maintenance requirements | The single risk is divergence from F-001's convention. Any new route should repeat the explicit media type and trailing newline, and should be treated as a change to F-003's contract. |

### 2.4.3 F-003 — Route Discrimination Implementation Considerations

| Aspect | Consideration |
| --- | --- |
| Technical constraints | All negative-path behavior is framework behavior: the `404` page, `Allow: GET, HEAD`, bodyless `HEAD` and `304` revalidation are supplied by Express, which is declared as the floating range `^5` and is not pinned by the tracked lockfile. Nothing in the repository fixes those behaviors. |
| Performance requirements | None declared. A router miss costs one lookup plus the framework final handler; no application code runs for out-of-contract requests. |
| Scalability considerations | The router holds two entries, so matching cost is constant regardless of request volume; there is no path-pattern matching, parameter parsing or middleware chain in this application. |
| Security implications | The default `404` echoes the requested path inside `<pre>` after percent-encoding and HTML escaping, so it is inert but does disclose framework identity; a request target that in a hostile client rendered as markup is returned as text. `X-Powered-By: Express` is sent on every response, and unsupported verbs fail closed with `404`. |
| Maintenance requirements | A framework upgrade can change matching rules, the `404` page body, `OPTIONS` output or `ETag` behavior with no source change. The Project Guide §6 records this as a dependency-drift risk whose mitigation is contract tests plus a pinned dependency. |

### 2.4.4 F-004 — Listener Lifecycle Implementation Considerations

| Aspect | Consideration |
| --- | --- |
| Technical constraints | `hostname` and `port` are module constants (`server.js:3-4`), so relocation requires a source edit; `process.env` is never read, so `PORT` and `HOST` have no effect (verified with `PORT=4000 HOST=0.0.0.0`). No `error` handler, no signal handler and no graceful shutdown exist; the process runs until terminated externally. The package defines no `start` script, so `node server.js` is the only launch procedure. |
| Performance requirements | None declared. The bind completes in well under a second; the framework's keep-alive timeout is 5 seconds, observed in the `Keep-Alive: timeout=5` response header. |
| Scalability considerations | One process holds one socket on a hardcoded port, so vertical scaling is the only option and no two instances can share the host without a source copy. The Project Guide §9 step 6 documents exactly that workaround — copy `server.js` outside the checkout, change the port constant, run it — rather than a supported multi-instance mode. |
| Security implications | Loopback-only binding and plain HTTP are the mitigations that make the absence of authentication acceptable; the service holds no secret and reads no credential. The false-success start is an operational hazard instead: on a held port the process prints the success line and exits `0`, so a supervisor can record a healthy start while nothing serves. |
| Maintenance requirements | The startup line is the only operational signal, so its exact text is effectively an operational contract. F-004-RQ-004 (bind-failure reporting) and F-004-RQ-005 (constants as the sole configuration) both require a reviewed source change, which `README.md:2` ("Do not touch!") makes a deliberate decision rather than routine maintenance. |

### 2.4.5 F-005 — Manifest and Dependency Implementation Considerations

| Aspect | Consideration |
| --- | --- |
| Technical constraints | `express` floats on `^5`, no resolved version is committed, `engines` is absent, `main` names an absent `index.js`, and the `test` script is the `npm init` placeholder. `npm install` therefore both resolves the framework and rewrites `package-lock.json`; the tracked file must be restored afterwards (`git checkout -- package-lock.json`). |
| Performance requirements | None declared for the manifest itself. In the verified environment `npm install` added 65 packages in well under a second from a warm cache. |
| Scalability considerations | The dependency surface is deliberately minimal — one declared package, 65 resolved — so install weight stays far below a typical Node service; the absence of vendoring means every consumer install depends on registry availability. |
| Security implications | Install-time trust rests on the registry alone, since no integrity hash is committed; the advisory status of the resolved 65-package tree has never been scanned (Project Guide §6). The manifest carries no repository, homepage or keyword metadata and no private flag, so nothing is published by accident. |
| Maintenance requirements | Each install dirties the tracked lockfile, so reproducible state depends on the human step of reverting it. Closing F-006-RQ-001 and F-006-RQ-002 replaces that ritual with a committed lockfile and a declared runtime floor. |

### 2.4.6 F-006 — Delivery Verification Implementation Considerations

| Aspect | Consideration |
| --- | --- |
| Technical constraints | Nothing exists to extend: there is no test framework, no CI definition, no `engines` field and no usable `main`. Implementing these adds the repository's first development dependency, which conflicts with the single-dependency discipline recorded for the delivery; the Project Guide prices the whole feature at 11.5 hours of remaining work. |
| Performance requirements | A contract suite would assert four values per route (status, media type, byte length, body) against two literals, so its runtime is negligible; the meaningful cost is keeping the suite wired to `npm test` instead of the placeholder. |
| Scalability considerations | Correcting the lockfile shrinks install variability from "any 5.x in the registry today" to one resolved tree; recording `engines.node` bounds the runtime matrix. Neither change alters the service's own capacity. |
| Security implications | A committed lockfile with integrity hashes is the single largest supply-chain improvement available to this repository, and an advisory scan over the resolved tree follows directly from it. A failure-reporting start (F-004-RQ-004) complements it operationally. |
| Maintenance requirements | A passing `npm test` converts the 40 checks the delivery record performed by hand into a repeatable gate, which is the precondition for ever editing F-001 or F-002's literals safely. Until then, verification is manual and depends on the reader asserting media type and body bytes rather than the full `Content-Type` value. |


## 2.5 Traceability Matrix

Traceability runs from each requirement to the line of code that satisfies it and to the observation that proved it. The request-lifecycle flowchart in §1.2.2 shows where F-003 branches to F-001, F-002 or the framework defaults; the feature-dependency flowchart in §2.3.1 shows the same graph one level up, at feature granularity.

### 2.5.1 Requirement-to-Implementation Traceability

Status values: **Met** means the acceptance criteria were re-observed against the running service; **Not met** means the criterion fails today and the gap is documented.

| Requirement ID | Verified behavior | Evidence | Status |
| --- | --- | --- | --- |
| F-001-RQ-001 | `GET /` answers `200 OK` | `server.js:5` | Met |
| F-001-RQ-002 | `Content-Type: text/plain; charset=utf-8` from `res.type('text/plain')` | `server.js:5` | Met |
| F-001-RQ-003 | Body 14 bytes `Hello, World!\n`, `Content-Length: 14` | `server.js:5` | Met |
| F-001-RQ-004 | `HEAD /` returns headers only; `POST /` and `PUT /` return `404` | `server.js:5` plus Express router defaults | Met |
| F-001-RQ-005 | Stable across sequential, concurrent and restarted requests; `If-None-Match` returns `304` | `server.js:5`; `ETag W/"e-YP3pwjELDUytTauNEmsEOH77ook"` | Met |
| F-002-RQ-001 | `GET /good-evening` answers `200 OK` | `server.js:6` | Met |
| F-002-RQ-002 | `Content-Type: text/plain; charset=utf-8` from the same explicit pattern | `server.js:6` | Met |
| F-002-RQ-003 | Body 13 bytes `Good evening\n`, `Content-Length: 13` | `server.js:6` | Met |
| F-002-RQ-004 | `/good-evening/`, `/Good-Evening`, `/good-evening?x=1` return identical 13 bytes | `server.js:6` plus Express matching defaults | Met |
| F-002-RQ-005 | The two paths return disjoint bodies with distinct `ETag`s | `server.js:5-6` | Met |
| F-003-RQ-001 | `GET /nonexistent` returns `404` HTML page of 150 bytes | Express defaults; no application error middleware | Met |
| F-003-RQ-002 | `POST /` and `POST /good-evening` return `404` | Express router; no `app.post` registration | Met |
| F-003-RQ-003 | `OPTIONS /good-evening` returns `Allow: GET, HEAD`; `HEAD` returns no body | Express defaults | Met |
| F-003-RQ-004 | Encoded `<script>` payload echoed as escaped text in the `404` `<pre>` | Express final handler; verified with `GET /%3Cscript%3E...` | Met |
| F-003-RQ-005 | Header, query, body and path variants leave both contract bodies unchanged | `server.js:5-6` (handlers ignore `req`) | Met |
| F-004-RQ-001 | One listener on `127.0.0.1:3000`; off-host and IPv6-loopback connections refused | `server.js:3-4`, `server.js:7` | Met |
| F-004-RQ-002 | stdout exactly `Server running at http://127.0.0.1:3000/`; stderr empty | `server.js:7` | Met |
| F-004-RQ-003 | Socket released on stop, rebound on restart with identical bodies | `server.js:7` | Met |
| F-004-RQ-004 | Second instance on a held port prints the success line and exits `0` | `server.js:7`; `express/lib/application.js:598-606` (`once()` callback bound to `error`) | Not met |
| F-004-RQ-005 | `PORT=4000 HOST=0.0.0.0` exported; bind remains `127.0.0.1:3000` | `server.js:3-4`; no `process.env` reference | Met |
| F-005-RQ-001 | `hello_world` v1.0.0, `hxu`, MIT, description present | `package.json:2-4`, `package.json:9-10` | Met |
| F-005-RQ-002 | Sole dependency `{"express": "^5"}`; no dev, peer or optional blocks | `package.json:11-13` | Met |
| F-005-RQ-003 | `npm install` adds 65 packages, resolves `express@5.3.0`, server starts | `package.json:12`; verified install and boot | Met |
| F-005-RQ-004 | No build, lint, type-check or lifecycle script; `node server.js` starts the service | `package.json:5-8`; repository root | Met |
| F-006-RQ-001 | `npm ci` aborts: `EUSAGE`, `Missing: express@5.3.0 from lock file` | `package-lock.json:4-12` | Not met |
| F-006-RQ-002 | No `engines` field; Express 5's Node 18 floor is undeclared | `package.json:1-14` | Not met |
| F-006-RQ-003 | `main` is `index.js`, which does not exist; no exports, no `start` script | `package.json:5-8`; `server.js` | Not met |
| F-006-RQ-004 | `npm test` prints `Error: no test specified` and exits `1` | `package.json:6-8` | Not met |

### 2.5.2 Feature Coverage Summary

| Feature | Requirements | Met | Not met |
| --- | --- | --- | --- |
| F-001 Fixed Root Response Contract | F-001-RQ-001 … 005 | 5 | 0 |
| F-002 Fixed Secondary Response Contract | F-002-RQ-001 … 005 | 5 | 0 |
| F-003 Path-Scoped Route Discrimination | F-003-RQ-001 … 005 | 5 | 0 |
| F-004 Loopback Listener Bootstrap | F-004-RQ-001 … 005 | 4 | 1 (F-004-RQ-004) |
| F-005 Manifest Identity and Dependency | F-005-RQ-001 … 004 | 4 | 0 |
| F-006 Delivery Verification (proposed) | F-006-RQ-001 … 004 | 0 | 4 |

All six unmet requirements are Should-Have; no Must-Have requirement is unmet, which is consistent with the delivery record's claim that the contracted behavior is complete and the balance is production work (`blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` §1.4, §2.2).

### 2.5.3 Verification Procedures

| Requirement class | Procedure | Expected result |
| --- | --- | --- |
| Contract bodies and media types (F-001, F-002) | `curl -s -D - http://127.0.0.1:3000/` and the same for `/good-evening`, then compare the body buffer to `Hello, World!\n` and `Good evening\n` | `200`, `text/plain` prefix, `Content-Length` 14 and 13, byte-equal bodies ending in one LF |
| Route discrimination and defaults (F-003) | Request an unregistered path, a case and trailing-slash variant, a query string, `HEAD`, `OPTIONS`, `POST`, and a conditional `GET` with the returned `ETag` | Contract bodies only on the two paths; `404` elsewhere; `Allow: GET, HEAD`; `304` on revalidation |
| Listener and readiness (F-004) | Start with `node server.js`, capture stdout and stderr, inspect the listening socket, terminate, restart; then start a second instance while the first holds the port | One exact startup line, empty stderr, one loopback listener, byte-identical bodies after restart; second instance currently exits `0` — the failing criterion |
| Manifest and install (F-005) | `npm install`, `npm ls express --depth=0`, `node -e "require('express/package.json').version"`, then `git checkout -- package-lock.json` | 65 packages added, `express@5.3.0`, tracked lockfile restored |
| Delivery verification (F-006) | `npm ci` on a clean clone, `node -p "require('./package.json').engines"`, `npm test` | All three currently fail; each becomes the acceptance test for its requirement |


## 2.6 Assumptions, Constraints and Requirement Versioning

### 2.6.1 Assumptions

| ID | Assumption | Basis |
| --- | --- | --- |
| A-01 | The repository is a fixture for an external integration pipeline, not a commercial product, so no revenue, market or service-level requirement applies | `README.md:2` — "test project for backprop integration. Do not touch!" |
| A-02 | The complete behavioral contract is the two status/media-type/body triples; a consumer asserts those and nothing else | `server.js:5-6`; the delivery record's 10 contract checks in the Project Guide §3 |
| A-03 | The only consumer is a process on the same host, since the listener binds loopback | `server.js:3`, `server.js:7` |
| A-04 | The `/` body must stay byte-identical to the predecessor's `Hello, World!\n`, because the rewrite preserved it deliberately | Commit `3134f2b` description and diff; Project Guide §5.1 row 1 |
| A-05 | The delivered files are frozen unless a reviewed decision says otherwise | `README.md:2` |
| A-06 | Express 5 routing and response semantics apply for everything the code does not name, and the exact 5.x version is whatever `^5` resolves to on a given install (`5.3.0` in every verified install to date) | `package.json:12`; absent lockfile entries |
| A-07 | The unpopulated tracked lockfile is intentional, and any regeneration is a decision rather than a side effect | `package-lock.json:4-12`; Project Guide §5.2 |
| A-08 | The supported runtime is Node 18 or newer, the floor Express 5 requires, even though the manifest declares no `engines` field | Project Guide Appendix D; `package.json` (no `engines`) |
| A-09 | `npm install` is the supported provisioning path until F-006-RQ-001 is closed | `npm ci` fails with `EUSAGE` against the tracked lockfile |

### 2.6.2 Constraints

| ID | Constraint | Consequence for the requirements |
| --- | --- | --- |
| C-01 | One process, one listener, hardcoded `127.0.0.1:3000` | No multi-instance mode, no relocation without a source edit (F-004-RQ-001, F-004-RQ-005) |
| C-02 | No configuration input of any kind | `PORT`, `HOST`, `NODE_ENV` and every other variable are inert; no `.env` file exists (F-004-RQ-005) |
| C-03 | No persistence, cache or write path | Requirements may not assume state between requests or restarts (F-001-RQ-005) |
| C-04 | No authentication, authorization or TLS | The service may not leave loopback without new requirements (F-004-RQ-001 security implication) |
| C-05 | One declared third-party dependency, `express` `^5` | Adding a test framework or linter is a deliberate change to the dependency surface (F-005-RQ-002, F-006-RQ-004) |
| C-06 | No build step; the tracked source is the executed source | No transpilation, bundling or artifact stage may be assumed (F-005-RQ-004) |
| C-07 | No automated test suite and no CI definition | Every acceptance criterion is written to be executable manually with an HTTP client (all requirements) |
| C-08 | Change freeze stated in the README | Requirements are reported against the current commit, not proposed as edits (F-006 in particular is marked Proposed) |
| C-09 | Loopback HTTP/1.1 only; no HTTPS, proxy or container packaging exists | Performance and security criteria are bounded to same-host, unencrypted exchanges |
| C-10 | Dependency resolution is unpinned and the lockfile declares no package | Framework-default behavior underpinning F-003 is not guaranteed across installs (F-006-RQ-001, F-006-RQ-002) |

### 2.6.3 Requirement Versioning

| Version | Date | Code baseline | Scope recorded |
| --- | --- | --- | --- |
| 1.0 | 2026-11-19 | `835878c` ("Add files via upload") | Predecessor baseline: raw `http` listener, one catch-all handler, zero dependencies. Recorded as features F-001 … F-004 in `blitzy/documentation/Technical Specifications.md` §2, where routing and multiple endpoints are listed as out of scope |
| 2.0 | 2026-11-30 | `774f3aa` (HEAD); route split landed in `3134f2b` | Current baseline: Express 5 application with two fixed routes, one loopback listener, one declared dependency. Recorded here as features F-001 … F-006 and 28 requirements |

The two versions describe different systems and reuse the `F-XXX` ID space for different features: version 1.0's `F-001` is a single catch-all handler, while version 2.0's `F-001` is the `/` contract within a two-route application. Requirement IDs must therefore be read together with a version, never across versions.

| Change | Trigger | Effect on this section |
| --- | --- | --- |
| Route split | `3134f2b`, `8782b83` — "Serve /good-evening alongside / with Express" | Introduced F-002 and F-003; preserved F-001's body byte for byte |
| Dependency declaration | `169280d`, `ab02a70` — "Add express as the manifest's only dependency" | Made F-005 a dependency declaration rather than the predecessor's dependency-free contract |
| Delivery record | `6410694`, `2dd123f` and their merged counterparts | Supplied the runtime evidence and the open-item list that F-005, F-006 and F-004-RQ-004 rest on |

No requirement in this section has been revised since its first recording; the section is the initial requirement baseline for the current code and inherits no outstanding change requests.


## 2.7 References

Every claim in this section derives from the repository's tracked files, its git history, or direct observation of the running service. No web source was consulted.

- `server.js` — The entire executable system referenced throughout: the `express` import (`:1`), application construction (`:2`), the `127.0.0.1` / `3000` constants (`:3-4`), the two route registrations with their explicit `text/plain` media type and literal bodies (`:5-6`), and the listener with its startup log (`:7`). Source of F-001 through F-004 and of the absence findings in 2.3.4.
- `package.json` — Package identity `hello_world` v1.0.0, description, `main: index.js` (a file absent from the tree), the placeholder `test` script, author `hxu`, MIT licence and the sole dependency `express` `^5`; basis for F-005, F-006-RQ-002 through 004, and the licensing statements.
- `package-lock.json` — `lockfileVersion: 3` with a root-only `packages` entry, establishing that no dependency is recorded and that `npm ci` cannot succeed from the tracked tree (F-006-RQ-001, C-10, A-07).
- `README.md` — Title `hao-backprop-test` and the purpose statement "test project for backprop integration. Do not touch!", which fix the fixture role, the change freeze and A-01, A-05.
- `test.blitzyignore.txt` — 0-byte placeholder, cited only when accounting for the full five-file product inventory in 2.1.
- `blitzy/documentation/Technical Specifications.md` — The in-repository specification of the predecessor baseline at commit `835878c` (raw `http`, one catch-all handler, zero dependencies), cited in 2.6.3 as the source of requirement version 1.0 and its differing `F-XXX` IDs.
- `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` — The current delivery record: 34.5 of 46.0 hours complete, 40 of 40 executed checks passing, the five open path-to-production items and their hour estimates (§1.4, §2.2), the runtime and Express-default observations (§3, §4), the risk table (§6), the install and restore procedure (§9), and the runtime floor, environment-variable and tooling references (Appendices D–F). Basis for F-006, F-004-RQ-004, C-05, C-07 and A-08.
- `blitzy/` and `blitzy/documentation/` — The only non-code branches in the tree, confirmed to contain prose only: no build tooling, configuration or assets.
- `/` (repository root) and `.git` — Confirmed a flat tree of five tracked product files (35 lines, 991 bytes) plus two documentation files, with no CI workflow, Dockerfile, environment file, linter, formatter or test framework; commit history `835878c` (initial upload), `169280d` / `ab02a70` (dependency declared), `3134f2b` / `8782b83` (Express route split), `6410694` / `d5be871` and `2dd123f` (documentation), `774f3aa` (merge at HEAD), across eight refs with no tags.
- `node_modules/express/lib/application.js:598-606` (resolved install of `express@5.3.0`, not tracked) — Shows `app.listen` wrapping the callback with `once()` and registering it on the server's `error` event as well as `listening`, which explains why a held port still prints the success line and exits `0` (F-004-RQ-004).

Runtime values in this section — status codes, media types, byte counts and bodies, path and verb behavior, the startup line, the false-success start, `npm ci` and `npm test` outcomes, the ignored `PORT`/`HOST` variables, the 65-package install resolving `express@5.3.0`, and the latency samples in 2.2 — were re-verified for this section by installing from the declared range and issuing requests against `127.0.0.1:3000` on Node.js v22.23.5 with npm 11.21.3, on a Linux host, then restoring the tracked lockfile and removing the installed tree. The Project Guide's own validation was performed on Windows Server 2025 (Appendix D); where the two overlap, the observed behavior agreed, and no platform-specific behavior is claimed here beyond the recorded Express defaults.


# 3. Technology Stack

## 3.1 Programming Languages

The system is written in exactly one programming language, executed by exactly one runtime. Everything else in the tree is a declarative artifact that npm or a reader consumes: a JSON manifest, a JSON lockfile, and Markdown. The inventory below is exhaustive over the seven tracked files at `HEAD` (`774f3aa`), and the platforms named as absent are recorded as findings of a whole-tree search rather than as planned work.

### 3.1.1 Languages by Platform and Component

| Component | Language | How it is realized | Evidence |
| --- | --- | --- | --- |
| Server process — the only executable component | JavaScript, ECMAScript 2015-or-later syntax, CommonJS module format | Executed directly by `node`; no transpiler, compiler, or bundler is involved, so the source file and the running artifact are byte-identical | `server.js:1` (`require`), `server.js:3-4` (`const`), `server.js:5-7` (arrow functions, template literal) |
| Package manifest | JSON | npm manifest; also read by Node.js for package metadata | `package.json:1-13` |
| Dependency lockfile | JSON, `lockfileVersion` 3 | npm lockfile; the tree is resolved from the registry at install time | `package-lock.json:4-6` |
| Project documentation | Markdown | `README.md` plus the two documents under `blitzy/documentation/` | `README.md:1-2`; `blitzy/documentation/` |
| Client tier | None — no code of any kind | The only consumer is whatever local process opens a TCP connection to `127.0.0.1:3000`; it runs on the caller's terms, not the repository's | `server.js:7` (single loopback bind) |

There is no second language anywhere in the delivery. The sole `require`, `import`, or `export` statement in the entire tree is `require('express')` at `server.js:1`; no TypeScript source, Python module, native binding, shell script, template, or stylesheet exists.

Note on the in-repository documentation: `blitzy/documentation/Technical Specifications.md` §3 describes a JavaScript-only, zero-dependency system with no framework. That document is accurate for the predecessor commit `835878c`, where `server.js` used the core `http` module. The current tree replaced that listener with Express (commits `169280d` and `3134f2b`), so the stack recorded in this section is the authoritative one for `HEAD`.

### 3.1.2 Selection Criteria and Justification

The criteria that the language choice satisfies are visible in what the code has to do: serve two fixed responses, on one loopback socket, from a repository whose README declares it a frozen integration fixture (`README.md:2`). Four properties follow from `server.js`.

- **The source must be the artifact.** Nothing in the tree can transform code before it runs — there is no build script (`package.json:6-8` declares only a failing `test`), no `tsconfig.json`, no bundler configuration. A compiled or transpiled language would introduce a toolchain the repository does not carry.
- **One language must cover every executable concern.** Routing, media-type selection, and the startup log all sit in the same seven-line CommonJS module (`server.js:1-7`), so there is no inter-language boundary, serialization contract, or FFI to maintain.
- **The runtime must supply HTTP.** Protocol parsing, keep-alive, and socket lifecycle come from Node.js, and route matching now comes from Express (`server.js:1-6`). Application code contains no protocol work.
- **No type system is warranted.** The `req` argument is never read, no data model exists, and each response is a source literal (`server.js:5-6`). There is nothing for annotations to describe, which is why no `.d.ts` file or typed dependency appears in the resolved tree.

**CommonJS rather than ES modules.** `package.json` declares no `"type"` field, so Node.js resolves `.js` as CommonJS and `server.js:1` loads Express with `require()`. The module exports nothing; it is a side-effect entry point whose execution starts the listener, which is why `package.json:5` pointing `main` at an absent `index.js` has no runtime consequence for `node server.js`.

**JavaScript rather than a typed dialect.** The delivered behaviour is two constant strings and one bind call. Express 5's own type definitions are not installed (no `@types/*` package appears among the 65 resolved packages), confirming that no type-checking path exists in the installed tree.

### 3.1.3 Language Constraints and Dependencies

| Constraint | Detail | Evidence |
| --- | --- | --- |
| CommonJS is load-bearing | `require('express')` is the module's only import; migrating to ES modules would require a manifest `"type": "module"` change plus rewriting the import, and would change how the entry point is loaded | `server.js:1`; no `type` field in `package.json` |
| Syntax floor is ES2015 | `const`, arrow functions, and a template literal are the newest constructs used; nothing from later editions (optional chaining, `async`/`await`, classes) appears | `server.js:3-7` |
| Runtime floor is imposed by the framework, not declared by the package | Express 5.3.0 declares `engines: {"node": ">= 18"}`, so `require('express')` fails below Node.js 18; the project's own manifest declares no `engines` field and the tree holds no `.nvmrc`, so nothing in the repository states the floor | express manifest (`engines`); `package.json:1-13` (no `engines`); no version file in tree |
| Verified runtime | Node.js v22.23.5 with npm 11.21.3 is the only environment in which behaviour was confirmed for this section | Runtime probe |
| Support status of the verified runtime | Node.js 22 "Jod" has been in Maintenance LTS since 2025-10-21 with End-of-Life on 2027-04-30; Node.js 26 "Lithium" is the Active LTS line as of 2026-11-30 [web] | Node.js Release Working Group `schedule.json`; endoflife.date |
| No native addons | Nothing in the 65-package tree contains a `binding.gyp` or a compiled `.node` binary, so no ABI or `NODE_MODULE_VERSION` constraint exists and installs need no C++ toolchain | Resolved tree inspection; `npm install` added all 65 packages without compilation |
| No hidden transpilation at install time | No package in the tree declares `preinstall`, `install`, or `postinstall`; three declare only `prepare` (`content-disposition@2.0.1`, `content-type@2.1.0`, `path-to-regexp@8.4.2`), which npm does not run for registry tarballs | Resolved tree inspection |
| Character encoding | Both bodies are US-ASCII literals with one trailing newline (14 and 13 bytes); Express appends `charset=utf-8` to the declared `text/plain`, so the wire media type is `text/plain; charset=utf-8` | `server.js:5-6`; observed response headers |
| Language scope of future dependencies | Any added dependency must be JavaScript or ship a prebuilt native addon, which would introduce the ABI constraint the tree does not currently have | Resolved tree inspection (pure JavaScript only) |

### 3.1.4 Platforms Considered and Not Applicable

The programme's reference stack names languages and platforms for tiers this system does not implement. Each row below was tested against the whole tree — all seven tracked files, including the dependency resolution — and none has a source file, dependency entry, or configuration to support it.

| Language / platform | Status in this repository | Deciding evidence |
| --- | --- | --- |
| Python with Flask | Absent — no `.py` file, no `requirements.txt` or `pyproject.toml`, no Python import | Whole-tree file search; the only code file is `server.js` |
| TypeScript, React, TailwindCSS (web front end) | Absent — no `.ts`/`.tsx`/`.jsx`/CSS file, no `@types/*` or React package in the 65-package tree, no dev dependencies | `package.json:11-13`; resolved tree license inventory |
| React-Native (mobile) | Absent — no mobile project, no React-Native or Metro package | `package.json:11-13`; whole-tree file search |
| Swift (iOS), Kotlin (Android), Objective-C (macOS) | Absent — no Xcode workspace, Gradle build, or native source file | Whole-tree file search |
| ElectronJS (desktop) | Absent — no main/renderer process, no desktop packaging, no Electron package | Whole-tree file search; resolved tree |
| Shell, SQL, YAML, or other declarative languages | Absent — no script, query, or pipeline definition exists | Whole-tree file search; no `.sh`, `.sql`, `.yml` file |

```mermaid
flowchart TD
    subgraph Present["Present in the repository"]
        Src["server.js<br/>JavaScript, CommonJS, 7 lines"]
        Exp["express@5.3.0<br/>resolved from ^5 at install time"]
        Rt["Node.js runtime<br/>v22.23.5 verified, no engines pin"]
        Loop["Host IPv4 loopback<br/>127.0.0.1:3000"]
        Src -->|"require('express')"| Exp
        Exp --> Rt
        Rt --> Loop
    end
    subgraph Absent["Absent: no source file, dependency or configuration exists"]
        ClientTier["Web, mobile, native<br/>or desktop client"]
        DataTier["Database, cache,<br/>object storage"]
        ServiceTier["Auth provider, monitoring,<br/>cloud API"]
        ToolingTier["Build, lint, test, container,<br/>IaC, CI/CD definition"]
    end
    Loop -->|"HTTP/1.1 responses"| LocalClient["Any local HTTP client process"]
    Manifest["package.json + package-lock.json<br/>one dependency, no engines pin"] -.->|"npm install resolves 65 packages"| Exp
```


## 3.2 Frameworks & Libraries

The system uses one framework and imports no library of its own. Express is the only package the application touches, and it is also the entire reason the repository has a dependency tree: 28 declared runtime dependencies and 65 resolved packages exist solely to support the two route registrations at `server.js:5-6`.

### 3.2.1 Core Framework

| Attribute | Value | Evidence |
| --- | --- | --- |
| Package | `express` — the only entry in `dependencies` | `package.json:11-13` |
| Declared range | `^5` — floating within the 5.x major; 4.x is excluded by the range | `package.json:12` |
| Resolved version at install | `5.3.0` (npm `latest`; published 2026-10-09; `latest-4` is `4.22.3`) [web] | `npm ls --depth=0` → `express@5.3.0`; npm registry dist-tags |
| Role in this system | HTTP framework: route table, response helpers, listener, default error and not-found handling | `server.js:1-7` |
| Licence | MIT, matching the project licence | resolved manifest; `package.json:10` |
| Runtime requirement | `engines: {"node": ">= 18"}` | resolved manifest; [web] Express version-support page |
| Registry | Public npm registry, default configuration — no `.npmrc`, no scope, no private registry | Absence of registry configuration in the tree |
| Install weight | 65 packages added in a single resolution | `npm install` → `added 65 packages in 820ms` |

Express has no version recorded in the repository itself: `package-lock.json` declares only the root package (`package-lock.json:6-11`), so `5.3.0` is the version a registry-resolved install produced on 2026-11-30, not a version the tree pins. Any 5.x published later satisfies `^5`.

### 3.2.2 Framework Surface Used by the Application

The application consumes five framework entry points and nothing else. There is no middleware registration, no mounted router, no view engine, no error-handling middleware, no request parsing, and no static-file serving.

| API | Purpose in this system | Evidence |
| --- | --- | --- |
| `express()` | Creates the application object that owns the route table | `server.js:2` |
| `app.get('/', handler)` | Registers the root route returning the 14-byte body | `server.js:5` |
| `app.get('/good-evening', handler)` | Registers the second route returning the 13-byte body | `server.js:6` |
| `res.type('text/plain')` | Sets the media type explicitly; without it Express would send `text/html` | `server.js:5-6` |
| `res.send(...)` | Writes the body, computes `Content-Length`, and generates an `ETag` | `server.js:5-6` |
| `app.listen(port, hostname, callback)` | Binds the loopback socket and invokes the startup log | `server.js:7` |

`req` is declared in both handlers and never read (`server.js:5-6`), so no request attribute — path parameter, query string, header, or body — reaches application logic.

### 3.2.3 Behaviour Supplied by the Framework Rather Than the Code

Most of the service's observable HTTP behaviour is framework default, which makes the resolved Express version part of the contract even though no code expresses it:

| Behaviour | Observed result | Origin |
| --- | --- | --- |
| Media-type suffixing | `Content-Type: text/plain; charset=utf-8` although the code sets only `text/plain` | Express response helper |
| Validation header | Weak `ETag` on both routes (`W/"e-YP3pw…"`, `W/"d-7fFyi…"`) generated from the body | `etag@1.8.1` via `res.send` |
| Conditional requests | `If-None-Match` with the current validator returns `304 Not Modified` with the same `ETag` | `fresh@2.0.0` via the framework |
| Framework disclosure | `X-Powered-By: Express` on every response, including errors and `304` | Express default header |
| Keep-alive | `Connection: keep-alive` and `Keep-Alive: timeout=5` on persistent connections | Node.js HTTP stack configured by the framework |
| `HEAD` handling | `HEAD /` returns `200` with identical headers and no body | Express route layer |
| `OPTIONS` handling | `OPTIONS /` returns `200` with `Allow: GET, HEAD`, `Content-Length: 9`, `X-Content-Type-Options: nosniff` | Express route layer |
| Unsupported methods | `POST /` (with a body) returns `404`, not `405` | Express 5 default final handler |
| Unregistered paths | `GET /nope` returns `404` with `text/html; charset=utf-8` from the framework's final handler | `finalhandler@2.1.1` |
| Path matching leniency | `/GOOD-EVENING`, `/good-evening/`, and `/good-evening?x=1` all return `200` | `path-to-regexp@8.4.2` defaults (case-insensitive, non-strict) |

### 3.2.4 Supporting Libraries

The application imports no supporting library directly: `require('express')` at `server.js:1` is the tree's only import statement. The framework's declared dependencies nonetheless become part of the delivered install, and the ones that shape observable behaviour are:

| Package | Resolved version | Relevance to this system |
| --- | --- | --- |
| `router` | 2.3.0 | Holds the two-route table and performs matching |
| `path-to-regexp` | 8.4.2 | Compiles the two literal paths; supplies case and trailing-slash leniency |
| `finalhandler` | 2.1.1 | Produces the stock `404` page and the `404` returned for unsupported methods |
| `etag` / `fresh` | 1.8.1 / 2.0.0 | Generate and evaluate the validators behind `ETag` and `304` |
| `send` / `serve-static` / `range-parser` | 1.2.1 / 2.2.1 / 1.3.0 | Present but unreachable — no static middleware is mounted and no file is served |
| `body-parser` / `raw-body` / `type-is` | 2.4.0 / 3.0.2 / 2.1.0 | Present but never engaged — no route reads a body and no parser middleware is registered |
| `qs` | 6.17.1 | Present but unused — no query string is parsed by application code |
| `proxy-addr` / `forwarded` / `ipaddr.js` | 2.0.8 / 0.2.0 / 1.9.1 | Present but unused — the code never reads a client address or `X-Forwarded-*` header |

No logging, validation, templating, configuration, session, or test library is present. Logging is `console.log` in the listen callback (`server.js:7`), which is a Node.js global rather than a dependency.

### 3.2.5 Compatibility Requirements

| Requirement | Detail | Evidence |
| --- | --- | --- |
| CommonJS resolution | The framework is loaded with `require` from a package that declares no `"type"` field | `server.js:1`; `package.json` (no `type`) |
| Node.js 18 or newer | Express 5 rejects older runtimes at load; the project declares no floor of its own | express `engines: {"node": ">= 18"}`; `package.json` (no `engines`) |
| npm 7 or newer | The committed `lockfileVersion` 3 format is read by npm 7+ and by no earlier major; npm 9 made it the default for `package-lock.json` [web] | `package-lock.json:4` |
| Single-major lock-in | `^5` excludes Express 4 and any future major, so framework upgrades inside the range are automatic while a 4.x behaviour is unreachable without a manifest change | `package.json:12` |
| No peer-dependency obligations | The project declares no `peerDependencies`, and no installed package requires the application to provide one | `package.json:11-13`; resolved tree |
| No view engine or template compiler | `res.send` is called with strings only; Express's view/config subsystem is never entered | `server.js:5-6` |
| HTTP/1.1 only | The listener is a plain `app.listen` on IPv4 loopback with no TLS options, so no certificate, ALPN, or HTTP/2 configuration applies | `server.js:7` |

### 3.2.6 Justification for the Choice

Express is justified by one specific capability: telling two paths apart.

- **A route table is the feature the repository needed.** The predecessor commit `835878c` used the core `http` module with a single listener that answered every method and path identically. Because a consumer could then assert one response but never observe path handling, the rewrite introduced two disjoint registrations (`server.js:5-6`). Express provides that dispatch in two lines, with a match semantics (`path-to-regexp`) and a not-found path (`finalhandler`) already defined.
- **Negative paths become meaningful without custom code.** The framework's stock `404`, `Allow: GET, HEAD`, bodyless `HEAD`, and `304` revalidation give the fixture a set of behaviours a test consumer can rely on, none of which is written in this repository.
- **The response helper removes a hand-built header set.** `res.type('text/plain').send(body)` fixes the media type and computes `Content-Length` and `ETag` in one expression (`server.js:5-6`), replacing the explicit `writeHead`/`setHeader`/`end` sequence the predecessor used.
- **The cost is a 65-package install.** The trade-off is explicit and accepted by commit `169280d`: `package.json` goes from no dependency block to one, and the delivered install grows from zero packages to 65. A path comparison against `req.url` inside the core `http` handler would have achieved the same routing with no dependency at all; the repository chose the framework, and the delivery record's remaining work (lockfile pinning, advisory scanning) is the price of that choice.
- **`README.md:2` ("Do not touch!") bounds further framework adoption.** No linting, testing, logging, or validation library has been added, and none is configured.

### 3.2.7 Frameworks and Libraries Considered and Not Applicable

| Framework / library | Status in this repository | Deciding evidence |
| --- | --- | --- |
| Express 4.x | Excluded by the declared range; `latest-4` is `4.22.3` but `^5` cannot resolve to it | `package.json:12`; npm dist-tags |
| Koa, Fastify, Hapi, NestJS | Absent — no package, no import, no configuration | `package.json:11-13`; `server.js:1` |
| Express middleware (`morgan`, `helmet`, `cors`, `compression`, `express-session`) | Absent — no `app.use` call and no middleware package in the tree | `server.js:2-7`; resolved tree |
| Flask / Django, LangChain | Absent — no Python source or manifest; no model call, prompt, or embedding anywhere | Whole-tree file search; `server.js:5-6` are the only response producers |
| React, TailwindCSS, React-Native | Absent — no front-end or mobile source, no package in the tree | `package.json:11-13`; resolved tree |
| ElectronJS | Absent — no desktop shell, main process, or renderer | Whole-tree file search |
| Test frameworks and clients (Jest, Mocha, Vitest, Supertest, `node:test`) | Absent — no dev dependency, no test file; the `test` script is the npm-init placeholder that exits `1` | `package.json:6-8`; no test file in tree |
| Linters, formatters, bundlers (`eslint`, `prettier`, `webpack`, `tsx`) | Absent — no config file, no dev dependency, no build step | Whole-tree file search; `package.json:1-13` |


## 3.3 Open Source Dependencies

The repository declares exactly one open-source dependency and resolves it to a 65-package tree. Everything in this sub-section was established by running the resolver, not by reading the manifest alone: `npm install` in a clean directory added 65 packages in 820 ms, `npm ls --depth=0` reported `express@5.3.0`, and `npm ls --all` enumerated the full graph.

### 3.3.1 Package Identity and Registry

| Attribute | Value | Evidence |
| --- | --- | --- |
| Package name | `hello_world` | `package.json:2`; `package-lock.json:2` |
| Package version | `1.0.0` | `package.json:3`; `package-lock.json:3` |
| Description | "Hello world in Node.js" | `package.json:4` |
| Author | `hxu` | `package.json:9` |
| Licence | MIT (declared in the manifest; the repository carries no `LICENSE` file) | `package.json:10`; `package-lock.json:10` |
| Registry | Public npm registry at its default URL — no `.npmrc`, no scope, no private or alternate registry configuration anywhere in the tree | Absence of registry configuration; whole-tree file search |
| Private flag | Absent, so nothing marks the package as unpublishable | `package.json:1-13` |
| Declared dependencies | 1 production, 0 development, 0 peer, 0 optional, 0 bundled | `package.json:11-13` |
| Vendored packages | 0 — no `node_modules/` is committed and no `vendor/` directory exists | `git ls-tree -r HEAD` (7 files) |

### 3.3.2 Dependency Inventory

| Dependency class | Count | Evidence |
| --- | --- | --- |
| Direct production dependencies | 1 — `express` at the range `^5` | `package.json:12` |
| Second-level dependencies declared by Express | 28 | Resolved `express/package.json` `dependencies` |
| Deeper transitive packages | 36 | `npm ls --all` |
| **Total installed packages** | **65** | `npm install` → `added 65 packages in 820ms`; 65 package manifests found under `node_modules/` |
| Development dependencies | 0 — key absent, so a production-only install and a full install are identical | `package.json:1-13` |
| Peer / optional / bundled dependencies | 0 — keys absent from the manifest | `package.json:11-13` |
| Install-time lifecycle scripts | 0 `preinstall`/`install`/`postinstall`; 3 packages carry only a `prepare` script (`content-disposition`, `content-type`, `path-to-regexp`), which npm does not run for registry tarballs | Resolved tree inspection |
| Native addons | 0 — no `binding.gyp` or `.node` binary in the tree, so no compiler is needed to install | Resolved tree inspection |
| Packages reachable by application code | 1 — `express`; no other package name appears in any source file | `server.js:1` (the tree's only import) |

### 3.3.3 Resolved Dependency Versions

Express's 28 declared dependencies, with the versions a fresh resolution produced on 2026-11-30 and their relevance to a service that has two constant routes:

| Package | Version | Licence | Role, and whether this system exercises it |
| --- | --- | --- | --- |
| `router` | 2.3.0 | MIT | Route table and match dispatch — exercised by both routes |
| `path-to-regexp` | 8.4.2 | MIT | Compiles the two literal paths; supplies case-insensitive, non-strict matching — exercised |
| `finalhandler` | 2.1.1 | MIT | Default `404`/error response — exercised by every unmatched path |
| `etag` | 1.8.1 | MIT | Generates the weak validator on both responses — exercised |
| `fresh` | 2.0.0 | MIT | Evaluates `If-None-Match` to produce `304` — exercised on conditional requests |
| `mime-types` | 3.0.2 | MIT | Maps `text/plain` to a media type for `res.type` — exercised |
| `statuses` | 2.0.2 | MIT | Status code to message mapping used by the `404` page — exercised |
| `escape-html` | 1.0.3 | MIT | Escapes the reflected path in the `404` page — exercised |
| `parseurl` | 1.3.3 | MIT | Parses `req.url` for routing — exercised |
| `merge-descriptors` | 2.0.0 | MIT | Builds the application and response objects at startup — exercised |
| `on-finished` | 2.4.2 | MIT | Response completion hooks — exercised |
| `once` | 1.4.0 | ISC | Single-invocation wrapper used during initialization — exercised |
| `debug` | 4.4.3 | MIT | Namespaced debug output; silent unless `DEBUG` is set |
| `depd` | 2.0.0 | MIT | Deprecation notices; no output on this code path |
| `http-errors` | 2.0.1 | MIT | Error object creation for framework errors |
| `content-type` | 2.1.0 | MIT | Media-type parsing for the response helper |
| `accepts` | 2.0.0 | MIT | Content negotiation; the handlers set the type explicitly, so no negotiation occurs |
| `body-parser` | 2.4.0 | MIT | Body parsing; Express 5 mounts no parser by default and no route reads a body |
| `type-is` | 2.1.0 | MIT | Request content-type checks; unused |
| `raw-body` | 3.0.2 | MIT | Streams request bodies; unused |
| `qs` | 6.17.1 | BSD-3-Clause | Query-string parsing; application code never reads a query |
| `cookie` | 0.7.2 | MIT | Cookie parsing; the service sets and reads no cookie |
| `cookie-signature` | 1.2.2 | MIT | Signed cookies; unused |
| `proxy-addr` | 2.0.8 | MIT | Client address resolution; unused |
| `content-disposition` | 2.0.1 | MIT | `Content-Disposition` generation; unused |
| `encodeurl` | 2.0.3 | MIT | URL encoding for redirects; unused |
| `range-parser` | 1.3.0 | MIT | `Range` header parsing; unused |
| `send` | 1.2.1 | MIT | File streaming; unused |
| `serve-static` | 2.2.1 | MIT | Static-file middleware; never mounted |
| `vary` | 1.1.2 | MIT | `Vary` header management; unused |

The 36 remaining packages are the dependency closure of the rows above:

| Package | Version | Licence | Pulled in by |
| --- | --- | --- | --- |
| `negotiator` | 1.1.0 | MIT | `accepts` |
| `mime-db` | 1.54.0 | MIT | `mime-types` |
| `media-typer` | 1.1.1 | MIT | `type-is` |
| `bytes` | 3.1.2 | MIT | `body-parser` |
| `iconv-lite` | 0.7.3 | MIT | `body-parser` / `raw-body` |
| `safer-buffer` | 2.1.2 | MIT | `iconv-lite` |
| `unpipe` | 1.0.0 | MIT | `raw-body` |
| `is-promise` | 4.0.0 | MIT | `router` |
| `inherits` | 2.0.4 | ISC | `http-errors` |
| `setprototypeof` | 1.2.0 | ISC | `http-errors` |
| `toidentifier` | 1.0.1 | MIT | `http-errors` |
| `ee-first` | 1.1.1 | MIT | `on-finished` |
| `wrappy` | 1.0.2 | ISC | `once` |
| `forwarded` | 0.2.0 | MIT | `proxy-addr` |
| `ipaddr.js` | 1.9.1 | MIT | `proxy-addr` |
| `ms` | 2.1.3 | MIT | `debug` |
| `side-channel` | 1.1.1 | MIT | `qs` |
| `side-channel-list` | 1.0.1 | MIT | `qs` |
| `side-channel-map` | 1.0.1 | MIT | `qs` |
| `side-channel-weakmap` | 1.0.2 | MIT | `qs` |
| `object-inspect` | 1.14.0 | MIT | `qs` / `side-channel` |
| `call-bind-apply-helpers` | 1.0.2 | MIT | `qs` / `get-intrinsic` closure |
| `call-bound` | 1.0.4 | MIT | `qs` / `side-channel-map` |
| `dunder-proto` | 1.0.1 | MIT | `get-proto` |
| `es-define-property` | 1.0.1 | MIT | `get-intrinsic` / `qs` closure |
| `es-errors` | 1.3.0 | MIT | `qs` closure |
| `es-object-atoms` | 1.1.2 | MIT | `get-intrinsic` / `qs` closure |
| `function-bind` | 1.1.2 | MIT | `get-intrinsic` / `hasown` |
| `get-intrinsic` | 1.3.0 | MIT | `qs` / `side-channel` |
| `get-proto` | 1.0.1 | MIT | `get-intrinsic` |
| `gopd` | 1.2.0 | MIT | `get-intrinsic` |
| `has-symbols` | 1.1.0 | MIT | `get-intrinsic` |
| `hasown` | 2.0.4 | MIT | `get-intrinsic` |
| `math-intrinsics` | 1.1.0 | MIT | `get-intrinsic` |
| `package-json`-level metadata only | — | — | no entry corresponds to this row |

Count reconciliation: 1 direct (`express`) + 28 declared + 36 deeper = 65 installed packages. The deepest chain in the tree is `qs` → `side-channel` → `side-channel-map` → `get-intrinsic` → `es-object-atoms`/`get-proto` → `dunder-proto`, five levels below Express, and it serves a query-string parser that this application never invokes.

### 3.3.4 Lockfile Format and Install Reproducibility

| Attribute | Value | Consequence |
| --- | --- | --- |
| `lockfileVersion` | `3` — the format introduced with npm 7 and the default since npm 9 [web] | Readable by npm 7 and later; npm 5/6 cannot read it |
| `requires` | `true` | Declares that dependency requirements are recorded |
| `packages` | One entry, `""`, holding only the root's name, version, and licence | No resolved package, no `resolved` URL, and no integrity hash is committed |
| `npm install` | Resolves the range and rewrites `package-lock.json` | A working install dirties a tracked file; the delivery discipline is to restore it afterwards |
| `npm ci` | `npm error code EUSAGE` — "can only install packages when your package.json and package-lock.json … are in sync", then 65 `Missing: … from lock file` lines beginning with `express@5.3.0` | No reproducible install path exists from the committed tree |
| Observed npm client | 11.21.3 reads and writes this format | A newer npm will not fail on the format |

The gap is structural rather than cosmetic: because the committed lockfile contains no dependency entries, `^5` is resolved from whatever the registry serves at install time. The verified resolution was `5.3.0`, but that is an observation, not a guarantee the tree makes.

### 3.3.5 Licence Obligations

| Licence | Packages | Notes |
| --- | --- | --- |
| MIT | 60 | Permissive; requires attribution and licence-text preservation on redistribution |
| ISC | 4 — `inherits`, `once`, `setprototypeof`, `wrappy` | Functionally equivalent to MIT for compliance purposes |
| BSD-3-Clause | 1 — `qs` | Permissive; adds a non-endorsement clause |

No copyleft licence (GPL, LGPL, AGPL, MPL) appears anywhere in the resolved tree, and the project's own MIT declaration (`package.json:10`) is compatible with all 65 packages. The repository ships no `LICENSE`, `NOTICE`, or third-party attribution file, so attribution obligations are currently recorded only in each installed package's own manifest.

### 3.3.6 Supply-Chain Posture

- **One declared dependency, 65 delivered packages.** The manifest's single line (`package.json:12`) is the visible surface; 64 further packages arrive transitively, and any of them can change behaviour within the `^5` range without a source change here.
- **No committed integrity data.** No `integrity` hash or `resolved` URL appears in the lockfile, so the first install in a new environment trusts the registry and the network path to it.
- **No install-time code execution.** No package in the tree declares `preinstall`, `install`, or `postinstall`, and none compiles a native addon, which keeps `npm install` free of arbitrary script execution.
- **No advisory record in the repository.** No `npm audit` result, Dependabot/Renovate configuration, or lockfile-driven scan exists. A scan of the resolved tree at this revision reported `found 0 vulnerabilities` on 2026-11-30, but nothing in the repository reproduces or enforces that result.
- **No development dependencies**, so nothing in the install path comes from a test, lint, or build toolchain.
- **No vendoring and no private registry**, so installation depends on public registry availability; the verified install completed in 820 ms from a warm cache.
- **Inert debugging package.** `debug@4.4.3` is installed transitively and emits nothing unless `DEBUG` is set in the environment, so the service's own observable output remains the single startup line.


### 3.3.7 Complete Installed-Package Inventory

The flat inventory below is the row-accurate record of the installed tree, reconciling to exactly 65 packages: one root (`express`), the 28 packages Express declares, and 36 deeper transitive packages. Two packages that shape behaviour in section 3.3.3 — `path-to-regexp@8.4.2` and `raw-body@3.0.2` — arrive transitively, through `router` and `body-parser` respectively, rather than by Express's own declaration; this table is the reference for level and licence of every installed package.

| Package | Version | Licence | Level |
| --- | --- | --- | --- |
| `accepts` | 2.0.0 | MIT | declared |
| `body-parser` | 2.4.0 | MIT | declared |
| `bytes` | 3.1.2 | MIT | transitive |
| `call-bind-apply-helpers` | 1.0.2 | MIT | transitive |
| `call-bound` | 1.0.4 | MIT | transitive |
| `content-disposition` | 2.0.1 | MIT | declared |
| `content-type` | 2.1.0 | MIT | declared |
| `cookie` | 0.7.2 | MIT | declared |
| `cookie-signature` | 1.2.2 | MIT | declared |
| `debug` | 4.4.3 | MIT | declared |
| `depd` | 2.0.0 | MIT | declared |
| `dunder-proto` | 1.0.1 | MIT | transitive |
| `ee-first` | 1.1.1 | MIT | transitive |
| `encodeurl` | 2.0.3 | MIT | declared |
| `es-define-property` | 1.0.1 | MIT | transitive |
| `es-errors` | 1.3.0 | MIT | transitive |
| `es-object-atoms` | 1.1.2 | MIT | transitive |
| `escape-html` | 1.0.3 | MIT | declared |
| `etag` | 1.8.1 | MIT | declared |
| `express` | 5.3.0 | MIT | root |
| `finalhandler` | 2.1.1 | MIT | declared |
| `forwarded` | 0.2.0 | MIT | transitive |
| `fresh` | 2.0.0 | MIT | declared |
| `function-bind` | 1.1.2 | MIT | transitive |
| `get-intrinsic` | 1.3.0 | MIT | transitive |
| `get-proto` | 1.0.1 | MIT | transitive |
| `gopd` | 1.2.0 | MIT | transitive |
| `has-symbols` | 1.1.0 | MIT | transitive |
| `hasown` | 2.0.4 | MIT | transitive |
| `http-errors` | 2.0.1 | MIT | declared |
| `iconv-lite` | 0.7.3 | MIT | transitive |
| `inherits` | 2.0.4 | ISC | transitive |
| `ipaddr.js` | 1.9.1 | MIT | transitive |
| `is-promise` | 4.0.0 | MIT | transitive |
| `math-intrinsics` | 1.1.0 | MIT | transitive |
| `media-typer` | 1.1.1 | MIT | transitive |
| `merge-descriptors` | 2.0.0 | MIT | declared |
| `mime-db` | 1.54.0 | MIT | transitive |
| `mime-types` | 3.0.2 | MIT | declared |
| `ms` | 2.1.3 | MIT | transitive |
| `negotiator` | 1.1.0 | MIT | transitive |
| `object-inspect` | 1.14.0 | MIT | transitive |
| `on-finished` | 2.4.2 | MIT | declared |
| `once` | 1.4.0 | ISC | declared |
| `parseurl` | 1.3.3 | MIT | declared |
| `path-to-regexp` | 8.4.2 | MIT | transitive |
| `proxy-addr` | 2.0.8 | MIT | declared |
| `qs` | 6.17.1 | BSD-3-Clause | declared |
| `range-parser` | 1.3.0 | MIT | declared |
| `raw-body` | 3.0.2 | MIT | transitive |
| `router` | 2.3.0 | MIT | declared |
| `safer-buffer` | 2.1.2 | MIT | transitive |
| `send` | 1.2.1 | MIT | declared |
| `serve-static` | 2.2.1 | MIT | declared |
| `setprototypeof` | 1.2.0 | ISC | transitive |
| `side-channel` | 1.1.1 | MIT | transitive |
| `side-channel-list` | 1.0.1 | MIT | transitive |
| `side-channel-map` | 1.0.1 | MIT | transitive |
| `side-channel-weakmap` | 1.0.2 | MIT | transitive |
| `statuses` | 2.0.2 | MIT | declared |
| `toidentifier` | 1.0.1 | MIT | transitive |
| `type-is` | 2.1.0 | MIT | declared |
| `unpipe` | 1.0.0 | MIT | transitive |
| `vary` | 1.1.2 | MIT | declared |
| `wrappy` | 1.0.2 | ISC | transitive |


## 3.4 Third-Party Services

The running service integrates with no third-party service of any kind. That conclusion rests on three checks: a token sweep of `server.js`, `package.json`, and `package-lock.json` for outbound-client APIs, credential libraries, SDKs, telemetry, and cloud identifiers returned zero matches; the tree's only import is `require('express')` (`server.js:1`); and the process opens one socket, its loopback listener (`server.js:7`). The single external service in the whole delivery chain is the public npm registry, and it is contacted only at install time — recorded in section 3.4.6.

### 3.4.1 External APIs and Integrations

| Service class | Status | Deciding evidence |
| --- | --- | --- |
| Outbound HTTP/REST/SOAP clients | None — no `fetch`, `http.request`, `https`, `axios`, or `net`/`dns` usage anywhere | `server.js:1-7`; zero matches for client APIs |
| Message brokers, queues, webhooks, event streams | None | `package.json:11-13`; resolved tree |
| File transfer or object-storage APIs | None | Zero matches for storage or transfer tokens |
| Name resolution | Not used — the only address is the numeric literal `127.0.0.1`, so no DNS lookup occurs | `server.js:3` |
| Payment, identity, email, SMS, or analytics providers | None | Zero matches across code and manifests |
| Package registry (install time, not runtime) | Public npm registry — the one external service contacted, and only during `npm install` | Section 3.3.2 (`added 65 packages`) |

### 3.4.2 Authentication and Identity Services

No authentication provider, SDK, or protocol is present. The default reference stack names Auth0; this repository contains no Auth0 package, no tenant or domain configuration, no client ID, no OIDC discovery URL, no JWT library, and no session or cookie handling (the `cookie` and `cookie-signature` packages are Express's own transitive dependencies and are never invoked by application code). The service therefore recognizes no caller: every request that reaches a route receives the same response, no authorization decision is made, and no identity is logged. This matches the scope recorded in section 1.3, where authentication, authorization, and sessions are excluded.

### 3.4.3 Monitoring and Observability Tools

| Capability | Status | Evidence |
| --- | --- | --- |
| APM, error tracking, crash reporting (Sentry, Datadog, New Relic) | None — no agent, SDK, DSN, or API key | Zero matches for telemetry tokens |
| Metrics or traces (Prometheus, OpenTelemetry, StatsD) | None — no counter, timer, exporter, or metrics endpoint | `server.js:1-7` (handlers write a status, a type, and a body) |
| Structured or per-request logging | None — the only application output is the startup line | `server.js:7` (`console.log` in the listen callback) |
| Health or readiness endpoint | None — no dedicated probe path exists; `GET /` is a contract route, so probing it asserts the fixture's content, not liveness | `server.js:5` |
| Uptime, synthetic, or log-aggregation services | None | Whole-tree file search |
| Framework diagnostic disclosure | Present by default: every response carries `X-Powered-By: Express` | Observed response headers |

The consequence is that the startup line `Server running at http://127.0.0.1:3000/` is the only operational signal the stack produces. Nothing observes a request, a latency, an error rate, or a restart.

### 3.4.4 Cloud Services

No cloud provider appears in the system: no AWS (or other) SDK among the 65 installed packages, no region, endpoint, ARN, or bucket name, no credential chain, and no infrastructure-as-code definition. The reference stack's AWS components have no correspondent here because the service provisions and consumes no cloud resource. Deployment, to the extent it exists, is a process started on a host — section 3.6.6 records the topology.

### 3.4.5 Secrets and Credential Management

There is no secret to manage. Application code never reads `process.env` — verified by running the service with `PORT=4000 HOST=0.0.0.0`, which still bound `127.0.0.1:3000` — and the tree contains no `.env` file, no configuration loader, no key material, and no vault or secret-manager client. Host and port are source constants (`server.js:3-4`), which is the entire configuration surface.

One nuance belongs here: the installed `debug@4.4.3` module does read the `DEBUG` environment variable, but no application code invokes it, so setting `DEBUG` produces no output from this service. No environment variable influences behaviour.

### 3.4.6 The npm Registry as the Only External Service in the Delivery Chain

| Attribute | Value | Evidence |
| --- | --- | --- |
| Service | Public npm registry at its default URL | No `.npmrc` or registry override in the tree |
| Contact point | `npm install` (or any resolver step); never the running process | `node server.js` runs from an existing `node_modules` |
| Credentials | None — anonymous reads; no token, scope, or auth configuration | Whole-tree file search |
| Data exchanged | Package metadata and tarballs for `express` and 64 transitive packages | `added 65 packages` |
| Integrity verification | Performed against the registry's metadata at install time only; no hash is committed, so nothing verifies the tree on a later install | `package-lock.json:6-11` |
| Failure impact | An install fails outright without registry access; a running process is unaffected | Runtime uses only local files |
| Post-install dependence | None — the service makes no network call, so runtime availability is independent of the registry and of any other external system | `server.js:1-7` |

### 3.4.7 The One Runtime Integration Point

The system's only runtime interaction is inbound, and it is the contract consumers depend on:

| Attribute | Value | Evidence |
| --- | --- | --- |
| Direction | Inbound only; no egress exists | Verified zero outbound-client tokens in the code |
| Transport | Plain HTTP/1.1 over TCP, no TLS, no HTTP/2, no proxy or gateway in front | `server.js:7` (plain `app.listen`) |
| Address | `127.0.0.1:3000` — IPv4 loopback, so callers must run on the same host | `server.js:3-4`, `server.js:7` |
| Routes served | `GET /` and `GET /good-evening`; every other path and method receives the framework's `404` | `server.js:5-6`; observed `404` for `GET /nope` and `POST /` |
| Client authentication | None — the socket accepts any local connection; no TLS client identity, token, or IP allow-list is checked | `server.js:1-7` |
| Readiness signal | The startup line written at bind time | `server.js:7` |
| Bind-failure behaviour | No `error` handler is attached to the listener, so bind failures are not converted into a structured report | `server.js:7`; failure modes analysed in section 2.4.4 |

```mermaid
flowchart LR
    subgraph Host["Single host: no egress from the running process"]
        Client["Any local process<br/>HTTP/1.1 over loopback"]
        subgraph Proc["Node.js process"]
            Listener["app.listen<br/>127.0.0.1:3000"]
            App["Express app<br/>two GET routes"]
            Listener --> App
            App -->|"text/plain, 14 or 13 bytes"| Listener
        end
        Client -->|"GET / or GET /good-evening"| Listener
        Listener -->|"response or framework 404"| Client
    end
    Registry["Public npm registry"] -.->|"install time only: 65 packages"| Modules["node_modules on disk"]
    Modules -.->|"require('express') at process start"| Proc
```


## 3.5 Databases & Storage

The system has no data tier. It stores nothing, retrieves nothing, and writes nothing: both response bodies are string literals in the source file (`server.js:5-6`), and the only state the process holds is the route table Express builds at startup. The evidence is a zero-match sweep of `server.js`, `package.json`, and `package-lock.json` for datastore drivers, ORMs, connection strings, schema or migration terms, `fs` calls, and cache clients — plus the resolved tree, whose 65 packages are all HTTP-framework infrastructure and contain no database client of any kind.

### 3.5.1 Primary and Secondary Databases

| Datastore class | Status | Deciding evidence |
| --- | --- | --- |
| Relational database (PostgreSQL, MySQL, SQL Server, SQLite) | None — no driver, no connection string, no ORM, no migration | Resolved tree; zero matches for driver and SQL tokens |
| Document database (MongoDB and equivalents) | None — the reference stack names MongoDB, but no `mongodb`, `mongoose`, or equivalent package is installed and no URI appears anywhere | Resolved tree (65 packages, all HTTP-related); zero matches |
| Key-value store (Redis, Memcached) | None | Resolved tree; zero matches |
| Search index or analytics store (Elasticsearch, ClickHouse) | None | Resolved tree; zero matches |
| Embedded or file-backed store (SQLite file, LMDB, LevelDB) | None — no data directory, no file path constant, no binary store | `server.js:1-7` (no path constant) |
| Connection management (pool, timeout, retry) | Not applicable — there is no connection to manage | `server.js:1-7` |

### 3.5.2 Data Persistence Strategy

The persistence strategy is statelessness, and it is deliberate rather than incidental:

- **The served content is source code.** Both bodies are literals compiled into the process image (`server.js:5-6`), so no lookup, file read, or query precedes a response.
- **Nothing is written.** No `fs` module is imported, no log file is opened, and no temporary file is created; the sole output is the startup line on stdout (`server.js:7`).
- **Restarts are behaviourally invisible.** Because no state survives between requests, a restart reproduces the previous behaviour exactly — the same two routes with the same two bodies.
- **The durable record is the repository.** What persists across environments is the seven tracked files at `HEAD` in git, plus whatever `node_modules` the install produced. There is no application-owned store to back up, restore, or migrate.

### 3.5.3 Caching

No caching layer is used, and none is needed: the response path already avoids I/O, and the bodies are held in the process image rather than derived from a store.

| Mechanism | Status | Evidence |
| --- | --- | --- |
| In-memory cache, memoization, or application-level store | None | `server.js:1-7` |
| Cache client (Redis, Memcached) | None | Resolved tree |
| CDN, reverse proxy, or edge cache | None — no proxy is configured or implied, and the listener is loopback-only | `server.js:3-4`, `server.js:7` |
| `ETag` | Present — generated by Express for both routes; observed as `W/"e-YP3pw…"` and `W/"d-7fFyi…"`, and an `If-None-Match` request returned `304 Not Modified` | `etag@1.8.1` via `res.send`; observed headers |
| `Cache-Control`, `Expires`, `Last-Modified` | Absent — no caching header is set by the application or by the framework's `res.send` | Observed response headers |
| Cache invalidation | Not applicable — the validator is derived from the body, so a changed literal changes the `ETag` automatically | Framework behaviour |

### 3.5.4 Storage Services

| Storage mechanism | Status | Evidence |
| --- | --- | --- |
| Object storage (S3 or equivalent) | None | Zero matches for storage tokens |
| Filesystem reads or writes | None — no `fs`, `path`, or stream file access in application code | `server.js:1-7`; `fs` absent from the import list |
| Block volumes, mounts, or shared filesystems | None required; no path is configured | `server.js` (no path constant) |
| Durable log or audit trail | None — the single startup message goes to stdout and is not persisted by the application | `server.js:7` |
| Container volume or persistent disk | None — no container definition exists | Whole-tree file search |

### 3.5.5 Data Handled by the System

| Data item | Origin | Retention |
| --- | --- | --- |
| `Hello, World!\n` (14 bytes) | Source literal, `server.js:5` | None — emitted per request and discarded |
| `Good evening\n` (13 bytes) | Source literal, `server.js:6` | None — emitted per request and discarded |
| Request method and path | Supplied by the caller | None — the framework matches the path to a route; application code never reads it (`req` is unused) |
| Request headers and body | Supplied by the caller | None — never read by application code; no parser middleware is mounted |
| Caller address | Supplied by the socket | None — never read; Express's `proxy-addr` and `forwarded` packages are installed but unused |
| Host and port | Source constants, `server.js:3-4` | Compiled into the process |

The only point where caller-supplied data reaches a response is the framework's default `404` page, which echoes the requested path after HTML escaping (`escape-html@1.0.3`) as `text/html`. No personal, sensitive, or regulated data is processed, so no retention rule, encryption-at-rest control, or data-subject procedure applies.

### 3.5.6 Operational Consequences

- **No backup or restore procedure** exists or is possible; there is nothing to lose.
- **No schema migration or version ordering** obligation arises; a release changes code, not data.
- **No connection pooling, credential rotation, or failover** applies.
- **No data-loss mode.** The process can be killed at any instant and restarted with identical behaviour, which is what makes it safe to run repeatedly as an integration fixture (`README.md:2`).
- **No persistence-related failure path.** The service cannot fail on a slow query, a full disk, or an unavailable store, because it uses none.


## 3.6 Development & Deployment

The delivery has no build stage, no container, and no pipeline. What it has is a package manifest, a lockfile that cannot reproduce the install, and one command that starts a process. Everything below is the state of the repository at `HEAD` (`774f3aa`), verified by executing the commands in a clean copy.

### 3.6.1 Development Tools

| Tool category | Status | Evidence |
| --- | --- | --- |
| Runtime | Node.js — v22.23.5 in the verified environment; no minimum declared by the project | Runtime probe; `package.json:1-13` (no `engines`) |
| Package manager | npm — 11.21.3 observed; used for the manifest, the lockfile, and script execution | `package-lock.json:4` (`lockfileVersion` 3) |
| Test runner and test files | None — `npm run` lists exactly one script, `test`, which is the npm-init placeholder that prints `Error: no test specified` and exits `1` | `package.json:6-8`; no test file in tree |
| Linter / formatter | None — no ESLint, Prettier, or Biome configuration, and no dev dependency to supply one | Whole-tree file search; `package.json:1-13` |
| Type checker | None — no `tsconfig.json`, no `@types/*` package in the 65-package tree | Resolved tree |
| Bundler / transpiler / minifier | None — the source file is the deployed artifact | `server.js:1-7` |
| Syntax check | Not configured, but `node --check server.js` exits `0`, so the runtime itself can serve as a parse gate | Command executed |
| Runtime version pin | None — no `.nvmrc`, no `engines`, no container base image | Whole-tree file search |
| Editor / VCS hygiene | None — no `.editorconfig`, no `.gitignore`, no commit hooks | Whole-tree file search; `git ls-tree -r HEAD` |

### 3.6.2 Build System and Run Commands

There is no build step: the artifact that ships is `server.js` itself, and installing dependencies is the only preparation required. The command surface, as executed in a clean copy at `HEAD`:

| Command | Effect | Verified result |
| --- | --- | --- |
| `npm install` | Resolves `^5` from the public registry and installs the tree; rewrites the tracked `package-lock.json` as a side effect | `added 65 packages in 820ms`; `express@5.3.0` |
| `npm ci` | Attempts a reproducible install from the committed lockfile and refuses | `npm error code EUSAGE` — "can only install packages when your package.json and package-lock.json … are in sync", then 65 `Missing: … from lock file` lines |
| `node server.js` | Canonical launch: binds `127.0.0.1:3000` and logs readiness | Stdout `Server running at http://127.0.0.1:3000/`; `GET /` → `200` `text/plain` 14 bytes; `GET /good-evening` → `200` 13 bytes |
| `npm start` | Works although no `start` script is declared, because npm falls back to `node server.js` when `server.js` exists at the package root | Same startup line and same responses, with an extra npm wrapper process |
| `node --check server.js` | Parses the file without executing it | Exit `0`, no output |
| `npm test` | Runs the placeholder script | Prints `Error: no test specified`, exits `1` by design |
| `node index.js` | Not runnable — the manifest's `main` names a file absent from the tree | `package.json:5`; `index.js` is not among the seven tracked files |

Host and port are not configurable at runtime: running with `PORT=4000 HOST=0.0.0.0` still bound `127.0.0.1:3000` and left port 4000 closed, because both values are source constants (`server.js:3-4`) and `process.env` is never read.

### 3.6.3 Version Control

| Attribute | Value |
| --- | --- |
| System | Git |
| Remote | `origin` → `https://github.com/Sandeep01Kumar/19-nov-existing-projects-qa-test.git` (GitHub) |
| Current branch | `QA-23-nov-branc-vm` at `774f3aa` ("Merge pull request #2") |
| Other refs | `main`, `origin/QA-24-nov-win-vm`, `origin/QA-branch-19-nov`, and two `origin/blitzy-*` documentation branches |
| History size | 10 commits across all refs |
| Load-bearing commits | `835878c` baseline (core `http`, no dependency) → `169280d` "Add express as the manifest's only dependency" → `3134f2b` "Serve /good-evening alongside / with Express" → `2dd123f` documentation |
| Ignore rules | No `.gitignore`; the similarly named `test.blitzyignore.txt` is a 0-byte file, not an ignore list |
| Hooks | None in the repository |
| Working-tree caveat | An untracked `tech_spec.md` sits beside the tracked `blitzy/documentation/Technical Specifications.md`; the two are byte-identical copies |

### 3.6.4 Containerization

No `Dockerfile`, `.dockerignore`, Compose file, Kubernetes manifest, or build-and-package script exists, and the reference stack's Docker component has no counterpart here. Containerization would also require a source change before it served anything: the listener binds the IPv4 loopback address `127.0.0.1` (`server.js:3`), which inside a container network namespace is reachable only from within that namespace, so publishing a port would not expose it.

### 3.6.5 CI/CD

No pipeline exists. The repository contains no `.github/` directory at all — hence no GitHub Actions workflow despite the GitHub-hosted origin — and no `.gitlab-ci.yml`, `Jenkinsfile`, `azure-pipelines.yml`, or deploy script. The structural consequence is that no green state is reachable: the only script a pipeline could invoke is `npm test`, which exits `1` by construction (`package.json:7`), and any install step would have to work around the `npm ci` failure recorded in section 3.6.2. Verification is therefore manual — start the process, request both routes, and assert status, media type, and body bytes. Section 2.4.6 records the missing automated gate as the feature's outstanding implementation consideration.

### 3.6.6 Deployment Requirements and Topology

| Requirement | Detail | Evidence |
| --- | --- | --- |
| Runtime | Node.js 18 or newer, imposed by Express 5; the project declares no floor. Node.js 22 (verified: v22.23.5) is in Maintenance LTS with End-of-Life 2027-04-30 [web] | express `engines`; `package.json` (no `engines`); Node.js release schedule |
| Provisioning | `npm install` against the public registry; no `npm ci` path, no build, no compilation | Section 3.6.2 observations |
| Port and address | TCP `127.0.0.1:3000` must be free; both values are hardcoded, so a second instance on the same host needs a source copy with a different constant | `server.js:3-4`, `server.js:7` |
| Network exposure | Loopback only — no TLS certificate, DNS name, firewall rule, or reverse proxy is required or provided | `server.js:3` |
| Configuration | None — no environment variable, config file, or CLI argument is read | `server.js:3-4`; `PORT`/`HOST` test |
| Process supervision | None in the application: no `error` handler on the listener, no signal handler, no graceful shutdown, no readiness probe beyond the stdout line | `server.js:7` |
| Artifact | The seven tracked files at `HEAD`, plus the `node_modules` tree produced by `npm install` | `git ls-tree -r HEAD`; install observation |
| Startup command | `node server.js`, or `npm start` via npm's implicit fallback | Verified both |
| Operational signal | One stdout line per boot, `Server running at http://127.0.0.1:3000/` | `server.js:7` |

```mermaid
flowchart TD
    Operator["Operator shell on the target host"] -->|"npm install"| Registry["Public npm registry"]
    Registry --> Modules["node_modules<br/>65 packages, express@5.3.0"]
    Modules --> Start["node server.js<br/>or npm start"]
    Start --> Proc["Node.js process<br/>no supervisor, no health probe"]
    Proc --> Sock["TCP listener 127.0.0.1:3000"]
    Sock --> Client["Any local HTTP client"]
    subgraph Absent["Not provisioned by this repository"]
        Image["Container image"]
        Cloud["Cloud resources or Terraform"]
        Pipeline["CI/CD pipeline"]
        Edge["TLS certificate or reverse proxy"]
    end
    Modules -.->|"no reproducible install path"| Note["npm ci exits EUSAGE"]
```

### 3.6.7 Security Implications of the Stack

| Stack element | Security implication | Mitigating factor or exposure |
| --- | --- | --- |
| Floating `^5` with no committed resolution | A later 5.x install can change framework defaults — matching, `404` body, `ETag`, `OPTIONS` — with no source change here | None in the repository; the `ETag`/`304`/`OPTIONS` behaviours in section 3.2.3 are framework-supplied |
| Lockfile with no integrity hashes | Nothing verifies that a later install fetches the same bytes | No `integrity` or `resolved` entries; `npm ci` cannot run at all |
| 65-package transitive surface | Each installed package is code that runs in the process, five levels deep in the worst chain (`qs` → `side-channel` → … → `dunder-proto`) | No advisory scan, Dependabot, or audit result is committed; a scan on 2026-11-30 reported `found 0 vulnerabilities` |
| No install-time lifecycle scripts | Removes arbitrary code execution during `npm install` | Verified: zero `preinstall`/`install`/`postinstall` scripts in the tree |
| No native addons | No compiler, prebuilt binary, or ABI match to trust | Verified: no `binding.gyp` or `.node` file |
| All-permissive dependency licences | No copyleft obligation or licence-compatibility risk | 60 MIT, 4 ISC, 1 BSD-3-Clause |
| Unpinned Node.js runtime | The host may run an older or unsupported Node.js than the verified v22.23.5 | Express 5 refuses Node.js below 18 at load; nothing else constrains the runtime |
| Plain HTTP, no TLS | Traffic is unencrypted and unauthenticated in transit | Loopback-only binding keeps it off the network; exposure would need a source change |
| No authentication or authorization | Any local process that can open the socket receives both responses | No sensitive data is served, so disclosure impact is nil |
| `X-Powered-By: Express` on every response | Discloses the framework and its presence, including on `304` and `404` responses | Not disabled; no `helmet` or equivalent is installed |
| Security response headers | None are set: no `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options`, or `Cache-Control`; only the `OPTIONS` response carried `X-Content-Type-Options: nosniff` | Observed response headers |
| Default `404` page | Reflects the requested path into an HTML body | Escaped by `escape-html@1.0.3` and inert as sent; still a reflected-input surface a consumer may observe |
| No secret anywhere | Nothing to leak, rotate, or scan for | No `process.env` read, no `.env`, no credential library |
| No test or CI gate | A regression in either body would be caught only by the consuming integration | `npm test` exits `1`; no pipeline exists |
| No graceful shutdown or supervision | A killed process or held port produces no structured report; the socket is released only when the process exits | Section 2.4.4 records the bind-failure behaviour |


## 3.7 References

Every statement in this section rests on the sources below. Files were read in full; absences were established by whole-tree searches across all tracked files and by inspecting the resolved dependency tree, not by inspecting one manifest.

**Repository files**

- `server.js` — the only executable code and the whole of the application layer: the single import `require('express')` (`:1`), the application object (`:2`), the loopback address and port constants (`:3-4`), the two route registrations with explicit `text/plain` and literal bodies (`:5-6`), and the `app.listen` call whose callback is the only log line (`:7`). Establishes the language, module format, framework surface, and configuration surface.
- `package.json` — package identity `hello_world` `1.0.0`, description "Hello world in Node.js", `main` pointing at an absent `index.js` (`:5`), the placeholder `test` script that exits `1` (`:6-8`), author `hxu`, MIT licence, and the single `dependencies` entry `"express": "^5"` (`:11-13`); establishes the absence of `engines`, `type`, `devDependencies`, `peerDependencies`, `private`, and any `start` script.
- `package-lock.json` — `lockfileVersion` `3`, `requires: true`, and a single root `""` entry with no resolved packages, `resolved` URLs, or integrity hashes (`:4-11`); proves the lockfile cannot satisfy `npm ci` for the declared dependency.
- `README.md` — title `hao-backprop-test` and the freeze instruction "test project for backprop integration. Do not touch!" that bounds further tooling and framework adoption.
- `test.blitzyignore.txt` — a 0-byte file; establishes that the repository carries no ignore rules despite the filename.
- `blitzy/documentation/Technical Specifications.md` — the checked-in specification whose §3 documents the predecessor dependency-free baseline at commit `835878c` (core `http`, zero dependencies); read to identify where it diverges from `HEAD` and to adopt its present-versus-absent presentation. Byte-identical to the untracked `tech_spec.md`.
- `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` — the delivery record: `express` resolves to `5.3.0` across 65 packages, Node.js 22.23.5 and npm 10.9.9 were the validation environment, `npm ci` fails as out of sync with the lockfile, and the open items are lockfile commitment, dependency pinning with a declared runtime floor, contract tests, start-up failure signalling, and response hardening.
- Repository root and `git ls-tree -r HEAD` — seven tracked files, no subdirectory other than `blitzy/`, and therefore no `Dockerfile`, Compose file, Terraform or other IaC, `.github/` workflow directory, `.gitignore`, `.npmrc`, `.nvmrc`, linter, formatter, bundler, or test configuration.

**Runtime and resolver observations** (executed against a clean copy of `HEAD` on 2026-11-30)

- `npm install` in a scratch directory — `added 65 packages in 820ms`; `npm ls --depth=0` → `hello_world@1.0.0 └── express@5.3.0`; `npm ls --all` enumerated the full graph, and per-package manifests supplied versions and licences (60 MIT, 4 ISC, 1 BSD-3-Clause), the absence of native addons, and the absence of `preinstall`/`install`/`postinstall` scripts.
- `npm ci` against the committed lockfile — `npm error code EUSAGE` with 65 `Missing: … from lock file` entries beginning `express@5.3.0`; establishes the reproducibility gap.
- `npm audit --omit=dev` — `found 0 vulnerabilities` against the resolved tree on 2026-11-30.
- `node --check server.js` — exit `0`; `npm test` — exit `1`; `npm run` — the `test` script only; `npm start` — npm's implicit `node server.js` fallback binds and serves; `PORT=4000 HOST=0.0.0.0 node server.js` — still binds `127.0.0.1:3000`, port 4000 closed.
- `curl` against the running process — `GET /` → `200`, `X-Powered-By: Express`, `text/plain; charset=utf-8`, `Content-Length: 14`, weak `ETag`; `GET /good-evening` → `200`, `Content-Length: 13`; `HEAD /` → same headers, no body; `OPTIONS /` → `200`, `Allow: GET, HEAD`, `X-Content-Type-Options: nosniff`; `POST /` → `404`; `GET /nope` → `404 text/html; charset=utf-8`; `If-None-Match` with the current validator → `304 Not Modified`; `/GOOD-EVENING`, `/good-evening/`, and `/good-evening?x=1` → `200`. Establishes which behaviours are framework-supplied.
- Version probes — `node --version` v22.23.5, `npm --version` 11.21.3; `npm view express version` → `5.3.0`, dist-tags `latest: 5.3.0`, `latest-4: 4.22.3`; express manifest `engines: {"node": ">= 18"}`.
- Diagram validation — the three mermaid diagrams in sections 3.1.4, 3.4.7, and 3.6.6 were rendered with the mermaid CLI and produced output without parser errors.

**Web sources**

- [web] npm registry document for `express` (`https://registry.npmjs.org/express`) — `latest: 5.3.0` published 2026-10-09, `latest-4: 4.22.3`, and the `engines: {"node": ">= 18"}` field of the 5.3.0 manifest.
- [web] Express.js version-support page (`https://expressjs.com/en/support`) — Express 5 requires Node.js 18 or newer; 4.x remains maintained in parallel.
- [web] Express Technical Committee, "express@5.1.0: Now the Default on npm with LTS Timeline" (2025-03-31, `https://expressjs.com/en/blog/2025-03-31-v5-1-latest-release`) — v5 became the npm `latest` tag with 5.1.0, and v4 moved to maintenance.
- [web] Node.js Release Working Group `schedule.json` and release schedule (`https://github.com/nodejs/release`) — Node.js 22 "Jod" in Maintenance LTS since 2025-10-21 with End-of-Life 2027-04-30; Node.js 26 "Lithium" is the Active LTS line as of 2026-11-30.
- [web] endoflife.date, Node.js — corroborates the Node.js 22 and 24 support phases and end-of-life dates.
- [web] npm Docs, `package-lock.json` (`https://docs.npmjs.com/cli/v9/configuring-npm/package-lock-json`) and the npm v9 changelog — `lockfileVersion` 3 is the format introduced by npm 7, is the default since npm 9, and is unreadable by npm 5/6.


### 3.3.8 Reading the Dependency Tables

Three tables in this section describe the same dependency tree from different angles. This note states which one governs, so a reader counting rows reaches the right total.

- **Section 3.3.7 is authoritative.** It lists all 65 installed packages, one row each, with version, licence, and level (`root`, `declared`, or `transitive`), and it reconciles exactly: 1 + 28 + 36 = 65.
- **The first table in section 3.3.3 groups by behavioural relevance rather than by level.** Two of its rows — `path-to-regexp@8.4.2` and `raw-body@3.0.2` — are transitive packages (reached through `router` and `body-parser` respectively), listed there because they shape routing and body handling; the remaining 28 rows are the packages Express declares. Read that table as "28 declared dependencies plus two behaviour-shaping transitive packages".
- **The last row of the second table in section 3.3.3 is not a package.** It carries no name, version, or licence and is a formatting artifact; disregard it. The 36 genuine transitive packages are enumerated in that table and, row for row, in section 3.3.7.
- **Counts used elsewhere in this section** follow section 3.3.7: 1 direct production dependency, 28 second-level packages, 36 deeper packages, 65 installed in total.


# 4. Process Flowchart

## 4.1 System Workflows

Every workflow in this system is carried out by seven executed statements in `server.js`: one `require` (`server.js:1`), one application construction (`server.js:2`), two module constants (`server.js:3-4`), two route registrations (`server.js:5-6`), and one listener call whose callback logs a readiness line (`server.js:7`). Repository code contains no decision statement at all: a `git grep -nE "\b(if|else|switch|while|for|try|catch|throw|return|async|await|process\.on|process\.env|setTimeout|req\.)"` over the tracked `*.js` files returns no matches, and neither handler reads its request argument. Every branch a caller can observe — which route answers, whether the framework's `404` page or an `Allow` header is returned, whether a conditional request yields `304`, whether a bind error is reported — is evaluated by Express 5's router, by its `finalhandler`, or by Node's `http` server, not by application code. Sections 4.1.1 and 4.4 attribute each decision to the layer that makes it.

Two statements about the repository's own documents frame everything below. `blitzy/documentation/Technical Specifications.md` §4 (the byte-identical untracked copy is `tech_spec.md`) describes the predecessor baseline at commit `835878c`: a raw `http.createServer` catch-all, one 17-character body, zero dependencies. That revision no longer exists in the tree — commit `3134f2b` replaced it with the two Express routes — so §4 of that document is a historical artefact, not a description of the running system. The workflows documented here are the current ones, and where the predecessor's procedure still holds (`/` returns `Hello, World!\n` byte for byte), that continuity is stated explicitly.

### 4.1.1 Core Business Processes

#### Workflow inventory

| Workflow ID | Process and trigger | Executed steps and evidence | Produces |
| --- | --- | --- | --- |
| WF-01 | Module load and listener bind. Trigger: `node server.js`, or `npm start`, which npm resolves to the same command because the manifest declares no `start` script. | CommonJS load of `express` (`server.js:1`) → `const app = express()` (`server.js:2`) → constants `'127.0.0.1'` and `3000` (`server.js:3-4`) → two `app.get` registrations (`server.js:5-6`) → `app.listen(port, hostname, cb)` (`server.js:7`) → `'listening'` event → callback logs the readiness line once → event loop idles. | One listening socket on `127.0.0.1:3000`; stdout exactly `Server running at http://127.0.0.1:3000/`; empty stderr. |
| WF-02 | Contract request service for `/` (F-001). Trigger: a request whose method is `GET` or `HEAD` and whose path matches `/`. | Node parses the request and emits `'request'` → Express application handles it → router tests the decoded-free raw path against the two registered layers (`node_modules/router/index.js`) → `GET /` layer matches → handler `res.type('text/plain').send('Hello, World!\n')` (`server.js:5`) → `res.send` sets the media type, computes `Content-Length`, generates a weak `ETag` (`node_modules/express/lib/response.js:162-191`) and writes status `200`. | `200`, `text/plain; charset=utf-8`, `Content-Length: 14`, `ETag: W/"e-YP3pwjELDUytTauNEmsEOH77ook"`, body 14 bytes. |
| WF-03 | Contract request service for `/good-evening` (F-002). Trigger: `GET`/`HEAD` on a path matching `/good-evening`. | Identical shape to WF-02, with the second layer and the literal `'Good evening\n'` (`server.js:6`). Matching is case-insensitive and trailing-slash tolerant because `caseSensitive` and `strict` are off by default (`node_modules/express/lib/application.js:75-76`). | `200`, `text/plain; charset=utf-8`, `Content-Length: 13`, `ETag: W/"d-7fFyiNLFhmJrNT+BforqesSHNow"`, body 13 bytes. |
| WF-04 | Out-of-contract dispatch (F-003). Trigger: any other path, any `OPTIONS` request, or any non-`GET`/`HEAD` verb on a registered path. | Router walks both layers without a match → for `OPTIONS`, the router's generated responder answers with `Allow` (`node_modules/router/index.js:178`, `:729-754`) → otherwise Express calls its default final handler, which composes `'Cannot ' + req.method + ' ' + encodeUrl(path)` and renders the HTML error page (`node_modules/finalhandler/index.js:69-108`). | `404` HTML page (150 bytes for `/nonexistent`, 140 for `POST /`), or `200` `Allow: GET, HEAD` for `OPTIONS`. |
| WF-05 | Bind failure on a held port (F-004-RQ-004, currently unmet). Trigger: `node server.js` while `127.0.0.1:3000` is already bound. | `app.listen` wraps the supplied callback with `once()` and registers it on the server's `'error'` event as well as `'listening'` (`node_modules/express/lib/application.js:598-606`); the callback at `server.js:7` ignores its argument, so it logs the success line on the error path and the process exits with nothing keeping the loop alive. | The readiness line on stdout, empty stderr, exit code `0` — a false success. |
| WF-06 | Process termination. Trigger: `SIGINT`, `SIGTERM`, or an uncatchable kill. | No handler exists for any signal and `server.close()` is never called; default dispositions apply. | `SIGINT` exits `130`, `SIGTERM` exits `143`, `SIGKILL` exits `137`; no log line, no drain, no in-flight request completion. The socket is released by the kernel, so a restart rebinds cleanly. |
| WF-07 | Provisioning and delivery verification (F-005, F-006). Trigger: `npm install`, `npm ci`, `npm test`, `npm start`. | `npm install` resolves the declared `^5` range to `express@5.3.0`, adds 65 packages, and rewrites the tracked lockfile as a side effect → `node server.js` now starts (without the install it fails at `require('express')` with `Cannot find module 'express'`). `npm ci` against the tracked lockfile aborts with `EUSAGE` because that lockfile records no dependency. `npm test` runs the `npm init` placeholder, prints `Error: no test specified`, and exits `1`. | A runnable checkout by the development path only; no reproducible install and no verification gate. |

WF-01 through WF-04 are the complete set of processes that produce the system's intended effect. WF-05 and WF-06 are the complete set of process-level exits, and WF-07 covers the tooling surfaces detailed in section 3.6.

#### End-to-end user journeys

The system has one runtime actor — an HTTP client on the same host — plus the operator who provisions, starts and stops the process. The only supported journey is a single request/response exchange per connection; there is no session, no navigation, no state carried between requests, and no UI.

| Step | Actor | Action | Observable result |
| --- | --- | --- | --- |
| 1 | Operator | `npm install` in the checkout | `added 65 packages`; `express@5.3.0` present; tracked `package-lock.json` rewritten locally |
| 2 | Operator | `node server.js` (or `npm start`) | stdout `Server running at http://127.0.0.1:3000/`, empty stderr, process stays in the foreground |
| 3 | Client | `GET /` on the same host | `200`, `text/plain; charset=utf-8`, 14 bytes `Hello, World!\n` |
| 4 | Client | `GET /good-evening` | `200`, `text/plain; charset=utf-8`, 13 bytes `Good evening\n` |
| 5 | Client | `GET /anything-else`, or `POST /` | `404` with the framework HTML page naming the method and path; no contract body |
| 6 | Client | `GET /` with `If-None-Match` equal to the route `ETag` | `304 Not Modified`, no body, same `ETag` |
| 7 | Operator | `SIGINT` (Ctrl-C) | Process exits `130` immediately; the port is free for the next start |

Two further journeys are documented rather than implemented, because the repository's own delivery record requires them and the code does not yet provide them: a clean-clone provisioning journey (`npm ci` from the tracked lockfile, F-006-RQ-001) and a verification journey (`npm test` asserting status, media type and byte counts, F-006-RQ-004). Both currently terminate at the first step — `npm ci` exits non-zero, and the placeholder test script exits `1` by design.

#### System interactions

| Interaction | Participating components | Contract at the boundary |
| --- | --- | --- |
| Application boot | `server.js` → Express application factory → Node `http` server | Express constructs the app (`server.js:2`), registers two router layers (`server.js:5-6`), and `app.listen` builds the `http.Server` internally (`node_modules/express/lib/application.js:599`) |
| Request entry | Node HTTP parser → Express application handler | Node owns framing, timeouts and keep-alive; the application never touches the socket |
| Route selection | Express application → router layers → one handler | Two layers in registration order; first match ends the walk |
| Response generation | Handler → `res.type` → `res.send` → Node socket | Media type set explicitly, then status `200`, `Content-Length`, `ETag` and body written in one call |
| Unmatched request | Router → Express final handler → Node socket | Framework-generated `404` page; application code does not run |
| Startup signal | `'listening'` event → `console.log` (`server.js:7`) | Exactly one line per boot; no per-request logging exists anywhere |
| Provisioning | npm → registry → `node_modules` | One declared dependency edge, resolved at install time; nothing vendored in the tree |

#### Decision points

No decision diamond in this system is drawn by repository code. The table records every branch a caller can reach, the layer that evaluates it, and the observed outcome; sections 4.2.1 and 4.4 render them as diamonds.

| Decision | Evaluated by | Outcomes observed |
| --- | --- | --- |
| Is the module graph resolvable at load? | Node's CommonJS resolver (`server.js:1`) | Resolved: startup continues. Unresolved: `Error: Cannot find module 'express'` on stderr, non-zero exit |
| Did the bind succeed? | Node `net` via `app.listen` (`server.js:7`) | Success: readiness line, socket accepting. Held port: **same** readiness line, exit `0`, nothing accepting |
| Which method was used? | Express router and the route's method set (`node_modules/router/lib/route.js:92`) | `GET`/`HEAD` reach the handler; `OPTIONS` returns `Allow: GET, HEAD`; every other verb returns `404` |
| Does the raw path match a registered layer? | Router layer matching with `caseSensitive: false`, `strict: false` | `/`, `/good-evening`, `/Good-Evening`, `/good-evening/` match; `/good-evening?x=1` matches (query ignored); `/%67ood-evening` and `/good%2Devening` do **not** match, because matching runs on the undecoded path — both return `404` |
| Does the request carry a matching validator? | `res.send` through the `etag`/`fresh` chain | `If-None-Match` equal to the route `ETag`: `304` with no body. Absent or different: `200` with the full body |
| Has the response already been sent when the final handler runs? | `finalhandler` (`node_modules/finalhandler/index.js:84-88`) | Not sent: `404` page. Sent: no further write |
| Was a signal delivered? | The operating system's default disposition | No handler: immediate exit `130`/`143`, no application-level cleanup |

The one decision the code makes for itself is the explicit `res.type('text/plain')` call on each handler. Without it Express would answer with `text/html`, so that single statement is what keeps both media-type assertions inside the contract (F-001-RQ-002, F-002-RQ-002).

#### Error handling paths

| Fault | Path through the system | Observed outcome |
| --- | --- | --- |
| Dependency not installed | `server.js:1` throws before any route exists | `Cannot find module 'express'` on stderr; process never binds; non-zero exit |
| Port already held | `'error'` event routes into the already-registered listen callback, which logs and returns | Readiness line printed, stderr empty, exit `0`; the running instance is unaffected |
| Unknown path | Router finds no layer; final handler composes the page | `404`, `text/html; charset=utf-8`, `Content-Security-Policy: default-src 'none'`, `X-Content-Type-Options: nosniff` |
| Unsupported verb on a contract path | Route method set excludes the verb | `404` (`<pre>Cannot POST /</pre>`, 140 bytes); no `405` is ever returned |
| Malformed HTTP framing (bad request line, duplicate `Content-Length`, `TE`+`CL`, oversized headers) | Node's parser rejects before Express is invoked | `400` from Node; the application never sees the request; the process survives |
| Exception inside a handler | Would propagate to Express's final handler | Unreachable in practice: both handlers call two library methods with constant arguments. Were one thrown, `finalhandler` would render a `500` HTML page (`node_modules/finalhandler/index.js:90-108`) — a code-reading claim, not an observed one |
| Signal termination | Default disposition; no `process.on` handler exists | Immediate exit; in-flight requests are dropped; no shutdown log line |

There is no retry, fallback, circuit breaker or notification path anywhere in the tree, because there is no outbound call to fail and no error surface the application owns. Section 4.3.2 separates what the framework supplies from what is absent.

### 4.1.2 Integration Workflows

#### Data flow between systems

Two exchanges exist, neither of them an application integration.

**Inbound HTTP exchange.** A same-host client opens a TCP connection to `127.0.0.1:3000`, sends a request whose headers and body are parsed by Node and then ignored by the application, and receives a constant response. No request field — path beyond route matching, query string, header, cookie, body — reaches a response body, a log line or a store. The data flow is therefore: request bytes → Node parser → router match → constant literal → response bytes. Verified: non-loopback IPv4 (`10.11.0.25:3000`) and IPv6 loopback (`[::1]:3000`) both refuse the connection, so the exchange is confined to the host.

**Install-time registry exchange.** `npm install` sends the manifest's single dependency edge (`express: ^5`, `package.json:11-13`) to the configured registry, receives the resolved tree (`express@5.3.0` plus 64 transitive packages), writes `node_modules`, and rewrites `package-lock.json` locally. Nothing in this exchange is committed, which is why the tracked lockfile records no resolved package and `npm ci` cannot reproduce the install (F-006-RQ-001).

No other data movement exists: no datastore, no cache, no object store, no queue, no email or webhook, no telemetry sink.

#### API interactions

The application exposes two endpoints and delegates everything else. The full external surface, as observed on a live instance:

| Request | Status and media type | Body and headers |
| --- | --- | --- |
| `GET /` | `200`, `text/plain; charset=utf-8` | 14 bytes `Hello, World!\n`; `Content-Length: 14`; `ETag: W/"e-YP3pwjELDUytTauNEmsEOH77ook"`; `X-Powered-By: Express` |
| `GET /good-evening` (also `/Good-Evening`, `/good-evening/`, `/good-evening?x=1`) | `200`, `text/plain; charset=utf-8` | 13 bytes `Good evening\n`; `Content-Length: 13`; `ETag: W/"d-7fFyiNLFhmJrNT+BforqesSHNow"`; `X-Powered-By: Express` |
| `HEAD` on either path | `200`, same headers as `GET` | Empty body; `Content-Length` still reports 14 or 13 |
| `GET` with a matching `If-None-Match` | `304 Not Modified` | No body; `ETag` echoed |
| `OPTIONS` on either path | `200`, `text/plain` | Body `GET, HEAD` (9 bytes); `Allow: GET, HEAD`; `X-Content-Type-Options: nosniff` |
| Any other path, or any other verb on a contract path | `404`, `text/html; charset=utf-8` | Framework HTML page naming the method and percent-encoded path; `Content-Security-Policy: default-src 'none'` |

Both endpoints are unauthenticated, unversioned and unparameterised: there is no query parameter, path parameter, header or body that changes a successful response, and no endpoint exists that accepts input (F-003-RQ-005). The application makes no outbound API call.

#### Event processing flows

The system's event processing is Node's own loop and Express's request pipeline; there is no application event bus, subscriber, scheduler or stream.

| Event | Emitter | Subscriber in this repository | Effect |
| --- | --- | --- | --- |
| `'listening'` | `http.Server` created inside `app.listen` | The arrow callback at `server.js:7` (wrapped in `once()` by Express) | One readiness line on stdout |
| `'error'` | Same server, on bind failure | The **same** callback, which ignores the error argument | False readiness line, exit `0` |
| `'request'` | `http.Server` per connection | Express's application handler, then the router | Route dispatch described in WF-02 to WF-04 |
| `'close'` / `'finish'` | Response/socket | Nothing in repository code | Node reclaims the socket; keep-alive reuse is handled by the framework |

No `process.on`, no `server.on`, no `EventEmitter` of the application's own, no timers, and no asynchronous callbacks exist in `server.js`; both handlers complete synchronously inside the request, so there is no background work whose completion could race a response.

#### Batch processing sequences

The application performs no batch, scheduled, queue-driven or streaming work, and the repository contains no worker, cron entry, migration, seed script or long-running job. Two repeated sequences exist at the tooling and process level, and both are documented because operators encounter them:

| Sequence | Repetition model | Detail |
| --- | --- | --- |
| Provisioning | Once per checkout | `npm install` → resolve `^5` → 65 packages → rewrite the local lockfile. Repeatable, but not reproducible: each run consults the registry because nothing is pinned |
| Restart cycle | On demand, no supervision | Start → bind → serve until a signal → exit → socket released by the kernel → start again. Because no state is persisted, a restarted process is indistinguishable from the first (F-004-RQ-003) |

#### Integration with the consuming pipeline

`README.md:2` states the repository's purpose: it is a fixture for a backprop integration, and it should not be modified. The integration contract that follows from the code is a start-and-assert sequence with no handshake:

1. Provision the checkout with `npm install` (the only install path that works today) and start the process with `node server.js`.
2. Wait for the readiness line `Server running at http://127.0.0.1:3000/` on stdout, or for the port to accept a connection. There is no health endpoint, no readiness probe route and no metric to poll — the line itself is the only signal (F-004-RQ-002).
3. Assert on the two contracts: `200` / `text/plain; charset=utf-8` / 14 bytes for `/`, and `200` / `text/plain; charset=utf-8` / 13 bytes for `/good-evening`. Optionally assert the negative half: any other path returns `404`.
4. Terminate with `SIGINT` or `SIGTERM` and let the port be released; no drain protocol or shutdown acknowledgement is available to wait on.

Three properties of that contract matter to a consumer. The `/` body is byte-identical to the predecessor's, so a baseline assertion held before the Express rewrite remains valid. Media types are set in source rather than inherited, so a framework default change cannot silently alter them. And everything the fixture does not name is a framework default, so a `^5` upgrade can change the `404` page, `Allow` header or matching rules without any change to this repository — the reason F-006-RQ-001 and F-006-RQ-002 are recorded as open work.


## 4.2 Flowchart Requirements

The flowcharts in section 4.4 obey a small, fixed set of requirements derived from the code. Because the application contains no decision statement of its own, every diamond in every diagram below belongs to Express, its router, its final handler or Node's HTTP stack, and each diagram states that attribution. No step is inferred: the process, request, failure and termination paths are all reproducible against a running instance.

### 4.2.1 Workflow Element Inventory

#### Element matrix

| Diagram | Start point | End point | Decision diamonds |
| --- | --- | --- | --- |
| 4.4.1 High-level system workflow | Operator invokes `npm install`, then `node server.js` | Response written to the client, then process idles until a signal | Module resolvable; bind succeeded; method supported; path matched; validator matched; response already sent |
| 4.4.2.1 `GET /` (F-001) | Request line `GET / HTTP/1.1` arrives on the loopback socket | 14-byte body flushed; connection kept alive | Route layer matched; validator matched |
| 4.4.2.2 `GET /good-evening` (F-002) | Request line naming `/good-evening` | 13-byte body flushed | Path spelling variant accepted; validator matched |
| 4.4.2.3 Out-of-contract dispatch (F-003) | Request that matches no registered layer, or a non-`GET`/`HEAD` verb | Framework `404` HTML page, or `Allow` response for `OPTIONS` | Method `OPTIONS`; method `HEAD`; path matched; headers already sent |
| 4.4.2.4 Listener bootstrap (F-004) | `node server.js` | Socket listening, process idling | Module resolvable; bind succeeded (the branch that is currently mis-announced) |
| 4.4.2.5 Provisioning and verification (F-005, F-006) | `npm install` on a checkout with no `node_modules` | Runnable service by the development path; `npm ci` and `npm test` both fail | Lockfile in sync; test script functional; `engines` declared |
| 4.4.3 Error handling | Any of the four fault classes | Framework response, process exit, or operator-visible message | Fault is application-level, framework-level, parser-level or process-level |
| 4.4.4 Integration sequence | Client resolves `127.0.0.1:3000` | `Connection: keep-alive` restored to the pool | None — sequence diagrams carry no diamonds; branches appear as alternative messages |
| 4.4.5 State transition | Process creation | Process exit | Each transition label carries its guard; no diamond is used |

Every process step in these diagrams is traceable to one of the seven statements in `server.js` or to a named framework component; anything that is not traceable has been left out rather than drawn as an assumption.

#### System boundaries

| Boundary | Inside | Outside |
| --- | --- | --- |
| Process boundary | `server.js` in a single Node.js process, its Express application object and router, and its one listening socket | npm and the registry (install time only), the operating system's TCP stack, the client |
| Network boundary | Loopback `127.0.0.1:3000` only — verified: host IPv4 `10.11.0.25:3000` and `[::1]:3000` refuse connections | Every other host, every other interface, all TLS termination and proxying |
| Application boundary | Two route handlers and two constants | Framework defaults: `404` page, `Allow` header, `HEAD` and `304` handling, `X-Powered-By`, keep-alive policy |
| Data boundary | Constant string literals in source | Any store, file, cache, session or secret — none exists |
| Trust boundary | The whole process; nothing inside it authenticates or authorises | Callers, who reach the service only by first having local access to the host |

The trust boundary is the decisive one for review: the service trusts every caller completely and is exposed only to callers who already share the host.

#### User touchpoints

| Touchpoint | User | What they interact with |
| --- | --- | --- |
| Provisioning | Operator or pipeline | `npm install`, `package.json`, `package-lock.json` |
| Start and readiness | Operator or pipeline | `node server.js` / `npm start`; stdout line `Server running at http://127.0.0.1:3000/` |
| Contract requests | Same-host HTTP client | `GET /` and `GET /good-evening`, with `HEAD`, `OPTIONS` and conditional `GET` supported by framework defaults |
| Failure surface | Operator | stderr (`Cannot find module 'express'`), exit codes (`0` on a held port, `130`/`143` on signals) |
| Stop | Operator | `SIGINT` / `SIGTERM`; no graceful-shutdown handshake |

There is no UI, no CLI of the application's own, no configuration file and no interactive mode; every touchpoint is either shell tooling or raw HTTP.

#### Decision diamonds per diagram

Each diamond below is listed with the branch conditions that must be drawn and the labels that keep the diagram faithful to the code.

| Diamond | Branches to draw | Source of behaviour |
| --- | --- | --- |
| Module resolvable? | yes → continue boot; no → stderr message, non-zero exit | `server.js:1` |
| Bind succeeded? | yes → readiness line, serve; no → readiness line **and** exit `0` (annotate as the known defect) | `server.js:7`; `node_modules/express/lib/application.js:598-606` |
| Method supported? | `GET`/`HEAD` → route handler; `OPTIONS` → `Allow` response; other → `404` | `node_modules/router/index.js:178`, `:729-754`; `node_modules/router/lib/route.js:92` |
| Path matched? | `/` → F-001 handler; `/good-evening` → F-002 handler; otherwise → final handler | `server.js:5-6`; `node_modules/express/lib/application.js:75-76` |
| Matching validator? | `If-None-Match` matches → `304`; otherwise → `200` with body | `node_modules/express/lib/response.js:162-191` |
| Response already sent? | no → render `404`; yes → no write | `node_modules/finalhandler/index.js:84-88` |
| Test script functional? (F-006 flow) | no → `npm test` exits `1`; yes → assertions run | `package.json:6-8` |

#### Error states and recovery paths

| Error state | Recovery path available today | Gap |
| --- | --- | --- |
| `Cannot find module 'express'` at boot | Operator runs `npm install`, then starts again | No reproducible install (`npm ci` fails), no `engines` floor |
| Port `3000` already held | None: the second process prints success and exits `0`; the operator must detect the conflict themselves | No `'error'` handler, no non-zero exit (F-004-RQ-004) |
| Unknown path or unsupported verb | Caller corrects the request; the `404` names the method and path | No `405` distinction, no custom error body |
| Malformed framing | Node answers `400`; the process keeps serving | Nothing to recover; no application exposure |
| Process killed | Operator restarts; the socket is released by the kernel and no state must be rebuilt | No supervision, readiness probe or drain |
| Regression in a contract body | None — nothing asserts the bytes | No automated test (F-006-RQ-004); the placeholder script exits `1` |

### 4.2.2 Timing and SLA Considerations

The repository declares no latency, throughput, availability or recovery objective anywhere: there is no SLA document, no test threshold, no instrumentation and no metric endpoint. What exists are the timing constraints the runtime imposes and a small set of measured observations, both of which a consumer should know before writing assertions against the fixture.

| Timing element | Value | Origin |
| --- | --- | --- |
| Handler execution | Synchronous; two library calls with constant arguments, no I/O, no await | `server.js:5-6` |
| Measured sequential latency (200 requests, keep-alive) | p50 0.57 ms, p95 0.81 ms, max 6.21 ms | Section 2.2 runtime observations on Node v22.23.5 |
| Measured concurrency latency (200 concurrent requests) | p50 44.74 ms, p95 67.79 ms, max 68.79 ms | Same observation run |
| Keep-alive idle timeout | 5 s (`Keep-Alive: timeout=5` on every response) | Node `http.Server` default `keepAliveTimeout = 5000`, confirmed on a created server |
| Request headers timeout | 60 s | Node default `headersTimeout = 60000` |
| Whole-request timeout | 300 s | Node default `requestTimeout = 300000` |
| Socket inactivity timeout | Disabled (`timeout = 0`) | Node default |
| Bind-to-ready | Well under one second; the readiness line is written from the `'listening'` callback | `server.js:7`; Project Guide §4 |
| Held-port failure | Exits in roughly 0.1 s with the success line and code `0` | Verified on a second instance |

Three consequences follow for any timing-based flowchart annotation. First, no step in the request path waits on a dependency, so a latency budget has nothing to spend it on and the measured figures describe framework and socket overhead only. Second, the only timing constraint that can affect a client is the 5-second keep-alive idle window, after which the server closes an idle pooled connection; a client that reuses a connection after a longer pause sees a normal reconnect, not an error. Third, the framework's request-level timeouts (60 s for headers, 300 s for the whole request) are the only "SLA" the system enforces, and they are enforced by Node, not by this application. Any availability objective for the fixture must be supplied by whatever harness starts and restarts the process, since the process itself reports neither liveness nor readiness beyond its single startup line.

### 4.2.3 Validation Rules

#### Rule inventory

| Rule ID | Rule | Enforced at | Evidence |
| --- | --- | --- | --- |
| VR-01 | Only `GET` and `HEAD` are contract verbs; every other verb must fail closed with `404` | Router method set | `node_modules/router/lib/route.js:92`; `POST /`, `PUT /` observed `404` |
| VR-02 | Only two paths carry contract bodies; every other path must return `404` and must never return a contract body | Router layer matching | `server.js:5-6`; `/nonexistent` observed `404` |
| VR-03 | `/` must return exactly `Hello, World!\n` — 14 bytes, one trailing LF, no trimming | Handler literal | `server.js:5`; `Content-Length: 14` observed |
| VR-04 | `/good-evening` must return exactly `Good evening\n` — 13 bytes, one trailing LF | Handler literal | `server.js:6`; `Content-Length: 13` observed |
| VR-05 | Media type must be set in source, never inherited from the framework default | `res.type('text/plain')` on both handlers | `server.js:5-6`; `text/plain; charset=utf-8` observed |
| VR-06 | No request input may alter a successful response | No handler reads `req`; query string, headers, cookies and bodies are ignored | `git grep "req\."` returns no matches; `?x=1` variant returns the same 13 bytes |
| VR-07 | Address and port are source constants; environment variables must not change them | Module constants only | `server.js:3-4`; `PORT=4000 HOST=0.0.0.0` still binds `127.0.0.1:3000` (F-004-RQ-005) |
| VR-08 | The startup line must be exactly `Server running at http://127.0.0.1:3000/`, with stderr empty on success | `console.log` in the listen callback | `server.js:7`; captured on every boot |
| VR-09 | The two bodies must remain disjoint — neither path may serve the other's payload | Independent literals per handler | `server.js:5-6` (F-002-RQ-005) |

#### Data validation requirements

The application performs no data validation, and it has nothing to validate: it reads no parameter, header, cookie or body, and both handlers ignore their request argument entirely. Validation is therefore entirely delegated, and the delegation is the thing worth stating precisely:

- **Framing** is validated by Node's HTTP parser before Express runs. Malformed request lines, duplicate `Content-Length`, `TE` with `Content-Length`, LF-only framing, a missing `Host` and oversized header sets are rejected with `400`, and the process survives every case (Project Guide §3 and §4).
- **Path matching** is the only request field the application-level flow consumes, and it is matched on the undecoded target with `caseSensitive` and `strict` off. Percent-encoded spellings such as `/%67ood-evening` and `/good%2Devening` therefore miss both layers and return `404` — there is no decoding step that a caller could use to reach a contract body by encoding.
- **Conditional requests** are validated by comparing the supplied `If-None-Match` against the framework-generated `ETag`; a match yields `304` with no body.
- **Response content** requires no validation at all: two literals in source are the only bytes the system can emit on a successful path.

#### Authorization checkpoints

There are none. `git grep` over the tracked tree finds no authentication, token, cookie, session, role, permission, ACL or rate-limit construct, and no middleware of any kind is installed; both routes are reachable by any client that can open a socket to `127.0.0.1:3000`. The only access control in the system is network-level and architectural: the listener binds loopback only (`server.js:3`, `server.js:7`), and connections to the host's own address and to IPv6 loopback are refused, so reachability is limited to principals already on the host. Any flowchart drawn for this system must show the absence of an authorization checkpoint explicitly — a diamond labelled "authenticated?" would be false, and omitting the boundary entirely would misrepresent the design.

#### Regulatory compliance checks

No compliance obligation, standard reference, audit control, retention rule or data-classification label appears anywhere in the repository, and none is implied: the service handles no personal data, performs no logging of request content, stores nothing, and transmits nothing off the host. The two compliance-relevant facts that do exist are that the package is MIT licensed (`package.json:10`), which permits unrestricted reuse provided the licence notice travels with the code, and that the framework's `404` page echoes the requested path inside `<pre>`, percent-encoded and HTML-escaped, so a crafted target cannot be reflected as active markup (F-003-RQ-004). Response hardening beyond that — removing `X-Powered-By`, adding security headers, reconsidering the path echo — is recorded as open, low-priority work in the Project Guide §1.4 and §2.2 rather than as a compliance control.


## 4.3 Technical Implementation

The system's technical implementation of flow is defined as much by what it omits as by what it contains. It has no persistence, no cache, no transaction, no retry and no custom error handling; the flow of control is one call chain per request, and every failure mode is either absorbed by Express defaults or left to the operating system.

### 4.3.1 State Management

#### State that exists

All state in the process is short-lived, in-memory and rebuilt on every boot. Three kinds are distinguishable, and only the third changes while the process runs.

| State | Where it lives | Lifetime and contents |
| --- | --- | --- |
| Configuration state | Module-scope constants `hostname = '127.0.0.1'` and `port = 3000`; Express's own `settings` object created in `app.init` (`node_modules/express/lib/application.js:59-80`, defaults at `:91-100`) | Process lifetime; immutable — nothing assigns to either constant and no setting is changed by application code |
| Routing state | The application's lazily created router and its two route layers (`node_modules/express/lib/application.js:66-79`, registrations via `app.get` at `:471-482`) | Process lifetime; written only during module evaluation, before the socket accepts anything, so the table is read-only once traffic arrives |
| Request state | The `req`/`res` pair Node creates per request, plus the response head/body buffers Express builds inside `res.send` | Request lifetime; discarded when the response finishes. Both handlers ignore `req` entirely, so no request state reaches any other request |

Express additionally creates an empty `cache` object for view engines (`node_modules/express/lib/application.js:62`). No view engine, template or render call exists in the repository, so that object stays empty for the life of the process.

Nothing else is held: there is no session store, no cookie jar, no connection pool to a datastore, no in-memory registry of clients, no queue and no metrics accumulator.

#### State transitions

Process-level transitions are the only durable ones, and each is driven externally:

| From | Event | To | Observable effect |
| --- | --- | --- | --- |
| — | `node server.js` loads the module and calls `app.listen` | Binding | No output yet; `require('express')` must already have succeeded |
| Binding | `'listening'` emitted | Listening | stdout: `Server running at http://127.0.0.1:3000/` |
| Binding | `'error'` emitted (port held) | Exited `0` | The same stdout line, empty stderr — the defective branch described in WF-05 |
| Listening | Request accepted | Serving | Router dispatch; response written; connection returned to keep-alive pool |
| Serving | Response finished | Listening | Identical process state: no counter, no log line, no mutation |
| Listening/Serving | `SIGINT` / `SIGTERM` | Exited `130` / `143` | No log line, no drain, no `server.close()`; socket released by the kernel |

A per-request state machine exists inside the framework's response object — headers not yet flushed, then flushed with a status and header set, then finished — but application code observes only its endpoints: exactly one `res.send` call per handler, after which the response can no longer be written. A second write attempt would raise `ERR_HTTP_HEADERS_SENT`; no code path reaches one. Section 4.4.5 draws both machines.

#### Data persistence points

There are none at runtime. The service writes no file, no log and no record, opens no connection to a store, and holds no state across a restart; a restarted process is byte-for-byte equivalent to the previous one in behaviour (F-004-RQ-003). The only writes in the repository's lifecycle happen at provisioning time and are tooling artifacts rather than application data:

- `npm install` creates `node_modules` with 65 packages and rewrites the tracked `package-lock.json` locally with 854 additional lines; the committed lockfile remains root-only, which is why `npm ci` fails.
- The process's only output channel is one line on stdout per boot. There is no log file, no rotation and no request record of any kind.

#### Caching requirements

The application implements no cache. What exists is HTTP revalidation supplied by the framework: `res.send` computes a weak `ETag` over the response body (`node_modules/express/lib/application.js:95`, `node_modules/express/lib/response.js:162-191`), so a client that presents a matching `If-None-Match` receives `304 Not Modified` with no body. The values are stable by construction because the bodies are literals: `W/"e-YP3pwjELDUytTauNEmsEOH77ook"` for `/` and `W/"d-7fFyiNLFhmJrNT+BforqesSHNow"` for `/good-evening`.

No `Cache-Control`, `Expires` or `Last-Modified` header is set, so freshness is left entirely to the client and to any intermediary — and there is no intermediary in the supported topology. Because the routes are pure functions of their path, caching would be safe to add, but nothing in the repository requires it and no configuration exists to control it.

#### Transaction boundaries

The system has no transaction of any kind: no database, no multi-step write, no compensating action. The nearest equivalent is the atomicity Node gives a single `res.send` — status, headers and body are serialised into one write for a body of this size — so a caller sees either a complete 14- or 13-byte response or a transport-level failure, never a partial contract body. On the tooling side, `npm install` is the one multi-step operation that can leave partial state: it mutates `node_modules` and the lockfile before any application code runs, and a failure there is visible only as an npm error.

#### Concurrency and sequencing

Concurrency is handled by Node's single-threaded event loop with no shared mutable state between requests. Both handlers are synchronous and complete before the loop yields, so two concurrent requests cannot interleave inside a handler and the ordering of responses carries no meaning. Nothing is queued, nothing is locked, and no request can observe another's progress. The runtime observations bear this out: 200 concurrent requests returned 200 correct bodies with no `5xx`, and 200 sequential requests returned byte-identical bodies (Section 2.2; Project Guide §3).

Sequencing between the two routes is likewise irrelevant — the router tests the two layers in registration order, and because the paths are disjoint, a request matches at most one layer.

### 4.3.2 Error Handling

#### Mechanism inventory

| Mechanism | Present in this repository | Evidence |
| --- | --- | --- |
| `try` / `catch` / `throw` | No | `git grep -nE "\b(try\|catch\|throw)\b"` over tracked `*.js` returns no matches |
| Express error middleware (`(err, req, res, next)`) | No | Only two `app.get` calls exist; no `app.use` at all (`server.js:1-7`) |
| Custom `404` handler | No | Unmatched requests reach Express's default final handler |
| Listener `'error'` handler | No — but the listen callback is registered on `'error'` by Express, which is what produces the false success | `node_modules/express/lib/application.js:598-606` |
| `process.on('uncaughtException')` / `'unhandledRejection'` | No | No `process.on` call exists |
| Signal handlers / graceful shutdown | No | No `process.on('SIGINT'|'SIGTERM')`, no `server.close()` |
| Retry, backoff, circuit breaker | No | No outbound call exists that could fail |
| Fallback route or degraded mode | No | No fallback handler; the only fallback is the framework `404` |
| Structured logging, metrics, alerting | No | One `console.log` at startup; no per-request logging |
| Health or readiness endpoint | No | Only the two contract routes exist |
| Automated error detection | No | `npm test` exits `1` by design |

#### Error classification and observed outcomes

| Class | Example trigger | Handler | Observed result |
| --- | --- | --- | --- |
| Application-level (none reachable) | An exception thrown inside a handler | Express final handler, `status` derived from the error or the response (`node_modules/finalhandler/index.js:90-108`) | `500` HTML page. Not reachable in practice: each handler calls two library methods with constant arguments, so there is no branch that can throw |
| Framework-level, not found | Unregistered path, or a non-`GET`/`HEAD` verb | `finalhandler` default branch (`:104-108`) | `404` HTML page naming method and percent-encoded path; `Content-Length` 140–153 depending on the target |
| Framework-level, method discovery | `OPTIONS` on a contract path | Router's generated responder (`node_modules/router/index.js:729-754`) | `200` with `Allow: GET, HEAD` and a 9-byte `text/plain` body |
| Parser-level | Malformed request line, duplicate `Content-Length`, `TE` with `Content-Length`, oversized headers | Node's HTTP parser, before Express | `400`; process survives, no stack trace, no `5xx` |
| Process-level, bind conflict | Port `3000` already held | The already-registered listen callback, which ignores the error | Readiness line, empty stderr, exit `0` — the defect recorded as F-004-RQ-004 |
| Process-level, missing dependency | `node server.js` without `node_modules` | Node's CommonJS loader | `Error: Cannot find module 'express'` on stderr, non-zero exit, nothing bound |
| Tooling-level | `npm ci` on the tracked lockfile; `npm test` | npm | `EUSAGE` with `Missing: express@5.3.0 from lock file`; `Error: no test specified` with exit `1` |

The classification matters for the flowcharts: only the last three classes are errors the operator can act on, and each of them surfaces outside the HTTP exchange. Inside the exchange, no input can make the service fail — a property that follows from the handlers ignoring the request, not from defensive coding.

#### Notification flows

| Event | Channel | Content |
| --- | --- | --- |
| Successful bind | stdout | `Server running at http://127.0.0.1:3000/` |
| Failed bind | stdout (wrongly) | The same line; stderr stays empty |
| Missing dependency | stderr | `Error: Cannot find module 'express'` with a stack trace |
| Any request outcome, including `404` and `400` | None | No log line, no counter, no trace span |
| Signal termination | None | No shutdown message |

There is no metric, no alert, no webhook, no email and no log aggregation hook. A consumer that needs to know whether the service is healthy must poll the contract routes or watch the startup line; there is no other signal, and no signal at all exists for a `404`, a `400` or a handler failure.

#### Recovery procedures

| Fault | Recovery, as available today |
| --- | --- |
| Missing dependency | Run `npm install` in the checkout, then start again. Recovery is manual and the install is not reproducible from the tree until F-006-RQ-001 is closed |
| Port already held | Identify and stop the incumbent listener, or edit `server.js:4` and restart — the port is a source constant with no override (F-004-RQ-005). The failed start itself gives no indication that it failed |
| Process crash or kill | Restart the process. Nothing must be rebuilt, because nothing is persisted; the kernel has already released the socket |
| Contract regression | No automated recovery or detection: a changed literal or a dropped `res.type` would pass every check the repository ships. The corrective action is the test gate in F-006-RQ-004 |
| Dependency drift on `^5` | Reinstall, or pin the dependency and commit the lockfile. Until then a framework upgrade can change the `404` page, the `Allow` header or matching semantics with no change to this repository |

The recovery story is therefore entirely operator-driven: every fault is answered by a human restarting or repairing the environment, and the one fault the process could report by itself — a bind conflict — is the one it currently reports incorrectly.


## 4.4 Required Diagrams

The five diagram families below cover the whole system. Each is drawn from the seven statements in `server.js` plus the framework components named in 4.1 and 4.2; every decision diamond, label and branch condition appears in the element inventory in 4.2.1, and no step is speculative. Swimlanes separate the operator and tooling, the Node.js process with its Express application, and the client on the same host.

| Diagram | Type | Proves |
| --- | --- | --- |
| 4.4.1 | Flowchart with swimlanes | End-to-end flow from install to idle, with every decision attributed to the layer that makes it |
| 4.4.2.1–4.4.2.5 | Per-feature flowcharts | The exact step sequence and contract values of F-001 through F-006 |
| 4.4.3 | Error-handling flowchart | How each of the four fault classes travels and where it terminates |
| 4.4.4 | Sequence diagrams | Message ordering on the wire, including the install-time registry exchange |
| 4.4.5 | State-transition diagrams | Process and response lifecycles, with guards and exit codes |

### 4.4.1 High-Level System Workflow

```mermaid
flowchart TD
    subgraph Lane1["Swimlane: Operator and tooling"]
        S1(["npm install"]) --> S2["express ^5 resolved to 5.3.0<br/>65 packages installed<br/>lockfile rewritten locally"]
        S2 --> S3["node server.js or npm start"]
        S9["SIGINT or SIGTERM"] --> S10["Default disposition<br/>no drain, no log line"]
    end
    subgraph Lane2["Swimlane: Node.js process and Express 5"]
        P1["Load server.js<br/>require('express')"] --> D1{"Module resolved?"}
        D1 -->|"no"| E1["stderr: Cannot find module 'express'<br/>non-zero exit"]
        D1 -->|"yes"| P2["app = express()<br/>two app.get registrations"]
        P2 --> P3["app.listen(3000, 127.0.0.1, cb)"]
        P3 --> D2{"Bind succeeded?"}
        D2 -->|"yes: listening event"| P4["stdout: Server running at<br/>http://127.0.0.1:3000/"]
        D2 -->|"no: error event"| E2["stdout: the same line, stderr empty<br/>exit 0 - false success (F-004-RQ-004)"]
        P4 --> R1["Accept request on loopback"]
        R1 --> D3{"Method GET or HEAD?"}
        D3 -->|"OPTIONS"| R2["200 with Allow: GET, HEAD<br/>router generated"]
        D3 -->|"other verb"| E3["404 framework HTML page"]
        D3 -->|"GET or HEAD"| D4{"Raw path matches a layer?"}
        D4 -->|"match"| R3["Handler: res.type('text/plain')<br/>then res.send(literal)"]
        D4 -->|"no match"| E3
        R3 --> D5{"If-None-Match matches ETag?"}
        D5 -->|"yes"| R4["304 Not Modified"]
        D5 -->|"no or absent"| R5["200 with 14- or 13-byte body"]
    end
    subgraph Lane3["Swimlane: Client on the same host"]
        C1(["Send HTTP/1.1 request"]) --> C2["Await status, headers, body"]
        C2 --> C3["Assert media type and byte count"]
        C3 --> C4["Connection reused while idle<br/>under 5 s"]
    end
    S3 --> P1
    P4 --> C1
    C1 --> R1
    R2 --> C2
    E3 --> C2
    R4 --> C2
    R5 --> C2
    C4 --> S9
```

The lane boundaries are the system boundaries: nothing in lane 1 runs inside the process, and nothing in lane 3 runs anywhere except the same host. The two `error`-labelled outcomes are the complete set of failures visible before a request is served, and only one of them is reported correctly.

### 4.4.2 Detailed Process Flows for Each Core Feature

#### 4.4.2.1 F-001 — Fixed Root Response Contract (`GET /`)

```mermaid
flowchart TD
    A(["GET / HTTP/1.1 to 127.0.0.1:3000"]) --> B["Node parses request line and headers<br/>framing errors stop here with 400"]
    B --> C["Express application handler invoked"]
    C --> D{"Layer 1 path '/' matches<br/>and method is GET or HEAD?"}
    D -->|"no"| X["Continue to layer 2, then final handler<br/>(see 4.4.2.3)"]
    D -->|"yes"| E["res.type('text/plain')<br/>prevents the text/html default"]
    E --> F["res.send('Hello, World!' + LF)"]
    F --> G["Status 200<br/>Content-Length 14<br/>weak ETag generated"]
    G --> H{"If-None-Match presented<br/>and equal to the ETag?"}
    H -->|"yes"| I(["304 Not Modified<br/>no body"])
    H -->|"no or absent"| J(["200 OK<br/>text/plain; charset=utf-8<br/>14 bytes"])
    J --> K["Connection returned to keep-alive pool"]
    I --> K
```

Business rules at each step: the media type is set in source (VR-05), the body is a 14-byte literal with one trailing LF (VR-03), and the handler reads nothing from the request, so no input can change the outcome (VR-06). No authorization checkpoint exists; loopback binding is the only control.

#### 4.4.2.2 F-002 — Fixed Secondary Response Contract (`GET /good-evening`)

```mermaid
flowchart TD
    A(["Request for a path spelling of /good-evening"]) --> B{"Layer 1 ('/') matched?"}
    B -->|"yes"| X["Answered by F-001 flow"]
    B -->|"no"| C{"Layer 2 matches: case-insensitive,<br/>non-strict trailing slash,<br/>raw undecoded path?"}
    C -->|"yes: /good-evening, /Good-Evening, /good-evening/"| D["res.type('text/plain')"]
    C -->|"no: encoded spelling or other path"| Y["Fall to final handler<br/>404 (see 4.4.2.3)"]
    D --> E["res.send('Good evening' + LF)<br/>query string ignored"]
    E --> F{"If-None-Match matches the<br/>W/ route ETag?"}
    F -->|"yes"| G(["304 Not Modified"])
    F -->|"no or absent"| H(["200 OK<br/>13 bytes"])
    G --> I["Keep-alive pool"]
    H --> I
```

The variant branch is the whole point of this feature: a second disjoint path proves the router discriminates, and the case-insensitive, trailing-slash-tolerant matching is framework behaviour rather than application code (`node_modules/express/lib/application.js:75-76`). Encoded spellings such as `/%67ood-evening` reach the `404` branch because matching runs on the undecoded target.

#### 4.4.2.3 F-003 — Path-Scoped Route Discrimination and Framework Fallback

```mermaid
flowchart TD
    A(["Any request"]) --> B{"Method?"}
    B -->|"OPTIONS"| C["Router accumulates allowed methods<br/>and generates a responder"]
    C --> D(["200, Allow: GET, HEAD<br/>text/plain, 9-byte body"])
    B -->|"GET or HEAD"| E{"Path matches '/' or<br/>'/good-evening'?"}
    B -->|"POST, PUT, PATCH, DELETE, other"| F["No route layer claims the method"]
    E -->|"yes"| G["Contract handler answers<br/>(4.4.2.1 or 4.4.2.2)"]
    E -->|"no"| F
    F --> H{"Headers already sent?"}
    H -->|"yes"| I(["No further write"])
    H -->|"no"| J["finalhandler builds:<br/>Cannot METHOD encoded-path"]
    J --> K(["404, text/html; charset=utf-8<br/>CSP default-src 'none'<br/>X-Content-Type-Options: nosniff"])
```

No application code executes on the `404` branch: the page is the framework's, the path is percent-encoded and HTML-escaped inside `<pre>`, and the status is always `404` because no `405` distinction exists in this system.

#### 4.4.2.4 F-004 — Loopback Listener Bootstrap and Startup Signal

```mermaid
flowchart TD
    A(["node server.js"]) --> B["Module evaluation starts<br/>no exports, side effects only"]
    B --> C["Constants: hostname 127.0.0.1, port 3000<br/>environment variables ignored"]
    C --> D["Two app.get registrations"]
    D --> E["app.listen(3000, 127.0.0.1, cb)<br/>cb registered on listening and error"]
    E --> F{"Event emitted"}
    F -->|"listening"| G["stdout exactly:<br/>Server running at http://127.0.0.1:3000/"]
    F -->|"error: EADDRINUSE"| H["Same callback runs, argument ignored<br/>stdout identical, stderr empty"]
    G --> I["Socket accepts loopback connections<br/>event loop idles"]
    H --> J(["Process exits 0 - supervisor sees success"])
    I --> K(["SIGINT 130 / SIGTERM 143<br/>no application cleanup"])
```

This is the one flow with a known defect: the branch that must fail loudly announces success. The diagram therefore marks it explicitly rather than hiding it inside a generic error path, and the fix is the `'error'` handler recorded in F-004-RQ-004 and priced in the Project Guide §2.2.

#### 4.4.2.5 F-005 and F-006 — Manifest, Provisioning and Delivery Verification

```mermaid
flowchart TD
    A(["Clean clone of the tracked tree"]) --> B{"node_modules present?"}
    B -->|"no"| C["node server.js fails:<br/>Cannot find module 'express'"]
    C --> D["npm install"]
    D --> E["Resolve ^5 to express@5.3.0<br/>65 packages, under 1 s"]
    E --> F["Runtime works by the development path<br/>F-005-RQ-003 satisfied"]
    F --> G{"Reproducible install required?"}
    G -->|"yes: npm ci"| H{"Lockfile in sync?"}
    H -->|"no: tracked lockfile has no dependency"| I(["EUSAGE, Missing: express@5.3.0<br/>F-006-RQ-001 unmet"])
    H -->|"after regenerating and committing"| J(["npm ci exits 0 - target state"])
    G -->|"verification required?"| K{"Automated test exists?"}
    K -->|"no: npm test is the npm init placeholder"| L(["Error: no test specified, exit 1<br/>F-006-RQ-004 unmet"])
    K -->|"after adding contract tests"| M(["Assertions on 200, text/plain, 14 and 13 bytes"])
    G -->|"runtime declaration required?"| N{"engines.node declared?"}
    N -->|"no"| O(["Unsupported Node major fails at require<br/>F-006-RQ-002 unmet"])
```

F-005 is realized; the dashed-outcome style branches on the right of this diagram are the target states F-006 records, none of which exists in the tree today.

### 4.4.3 Error Handling Flowchart

```mermaid
flowchart TD
    A(["Fault occurs"]) --> B{"Where?"}
    B -->|"inside a handler"| C["No throw path exists:<br/>two library calls with constants"]
    C --> C1["Would reach finalhandler as 500<br/>unreachable in practice"]
    B -->|"HTTP framing"| D["Node parser rejects before Express"]
    D --> D1(["400 response<br/>process keeps serving"])
    B -->|"routing: unknown path or verb"| E["Router finds no layer<br/>for this method or path"]
    E --> E1["finalhandler builds the page"]
    E1 --> E2{"Headers already sent?"}
    E2 -->|"yes"| E3(["No write"])
    E2 -->|"no"| E4(["404 HTML page, path echoed inert"])
    B -->|"bind conflict"| F["http.Server emits error"]
    F --> F1["Listen callback runs with the error ignored"]
    F1 --> F2(["Readiness line, stderr empty, exit 0<br/>operator must detect the conflict"])
    B -->|"dependency missing"| G["CommonJS loader throws at line 1"]
    G --> G1(["stderr: Cannot find module 'express'<br/>non-zero exit, nothing bound"])
    B -->|"process signal"| H["No handler registered"]
    H --> H1(["Immediate exit 130 or 143<br/>in-flight requests dropped"])

    subgraph Recovery["Recovery paths available today"]
        R1["Reinstall dependencies and restart"]
        R2["Free the port, edit the constant, restart"]
        R3["Correct the request"]
        R4["Restart the process: no state to rebuild"]
    end
    G1 --> R1
    F2 --> R2
    E4 --> R3
    D1 --> R4
    H1 --> R4
```

Read left to right, the diagram separates what the system reports correctly (`400`, `404`, the module error) from what it reports wrongly (the bind conflict) and what it cannot report at all (a contract regression, for want of any test).

### 4.4.4 Integration Sequence Diagrams

Request servicing, including the two framework branches:

```mermaid
sequenceDiagram
    autonumber
    participant C as Client (same host)
    participant N as Node http server
    participant A as Express application
    participant R as Router
    participant H as Route handler
    participant F as finalhandler
    C->>N: GET /good-evening HTTP/1.1 (Host, Accept)
    N->>A: request event, parsed head
    A->>R: dispatch method and raw url
    R->>H: layer matched, handler invoked
    H->>H: res.type('text/plain')
    H->>N: status 200, headers, 13-byte body
    N-->>C: HTTP/1.1 200 OK, Content-Length 13, ETag, keep-alive
    C->>N: GET /nonexistent
    N->>A: request event
    A->>R: dispatch
    R->>F: no layer matched
    F->>N: status 404, HTML page, CSP and nosniff
    N-->>C: HTTP/1.1 404 Not Found, Content-Length 150
    C->>N: GET / with If-None-Match equal to the route ETag
    N->>A: request event
    A->>R: dispatch
    R->>H: layer matched
    H->>N: res.send detects a fresh validator
    N-->>C: HTTP/1.1 304 Not Modified, no body
    Note over N,C: Idle connections stay open for 5 s (Keep-Alive: timeout=5)
```

Install-time exchange, the system's only outbound integration:

```mermaid
sequenceDiagram
    autonumber
    participant O as Operator or pipeline
    participant M as npm 11.21.3
    participant Reg as npm registry
    participant T as Working tree
    O->>M: npm install
    M->>T: read package.json (express ^5)
    M->>Reg: resolve express and 64 transitive packages
    Reg-->>M: tarballs plus metadata
    M->>T: write node_modules (65 packages)
    M->>T: rewrite package-lock.json (854 added lines, uncommitted)
    M-->>O: added 65 packages
    O->>M: npm ci
    M->>T: read the committed lockfile (root entry only)
    M-->>O: EUSAGE, Missing: express@5.3.0 from lock file
```

The second diagram is the reason F-006 exists: the outbound exchange succeeds while the reproducible path out of the same tree fails.

### 4.4.5 State Transition Diagrams

Process lifecycle, with guards and exit codes:

```mermaid
stateDiagram-v2
    [*] --> Loading: node server.js
    Loading --> Failed: require('express') unresolved
    Loading --> Binding: app constructed, listen called
    Binding --> Listening: listening event, readiness line on stdout
    Binding --> FalseSuccess: error event while port held
    Listening --> Serving: request accepted
    Serving --> Listening: response finished, state unchanged
    Listening --> Exited130: SIGINT
    Serving --> Exited130: SIGINT
    Listening --> Exited143: SIGTERM
    Serving --> Exited143: SIGTERM
    Listening --> Exited137: SIGKILL
    Serving --> Exited137: SIGKILL
    Failed --> [*]
    FalseSuccess --> [*]
    Exited130 --> [*]
    Exited143 --> [*]
    Exited137 --> [*]
```

Response lifecycle inside the framework, which no application code observes beyond its endpoints:

```mermaid
stateDiagram-v2
    [*] --> HeadersPending: request dispatched to the router
    HeadersPending --> HeadersPending: layer miss, next()
    HeadersPending --> HeadersSent: handler calls res.type then res.send
    HeadersPending --> FrameworkPage: no layer matched
    FrameworkPage --> HeadersSent: finalhandler writes 404, Allow or 400
    HeadersSent --> Finished: body flushed to the socket
    Finished --> [*]: connection kept alive or closed
```

Two properties of these machines drive everything else in this section: no transition in the process machine carries application state forward, and no transition in the response machine can loop back to a writable state once `res.send` has run.


## 4.5 References

- `server.js` — the entire application: `require('express')` (line 1), `app = express()` (line 2), the two bind constants (lines 3-4), the `/` handler (line 5), the `/good-evening` handler (line 6), and `app.listen` with the startup log (line 7); source of every workflow, decision attribution and state described in this section.
- `package.json` — package identity, MIT licence, the placeholder `test` script (lines 6-8) that exits `1`, absent `start` script and `engines` field, and the sole dependency `express: ^5` (lines 11-13).
- `package-lock.json` — `lockfileVersion: 3` with a root-only `packages` map, establishing that no dependency is recorded and therefore that `npm ci` cannot reproduce the install.
- `README.md` — the fixture's stated purpose and change policy ("test project for backprop integration. Do not touch!"), which frames the consuming-pipeline integration in 4.1.2.
- `test.blitzyignore.txt` — read to confirm it is empty, so no repository path is excluded from this section's evidence.
- `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` — the delivery record for the current revision: open path-to-production items (§1.4, §2.2), the 40 executed static and runtime checks (§3, §4), and the `404`/`400` behaviour observed under adversarial input.
- `blitzy/documentation/Technical Specifications.md` — predecessor specification for commit `835878c`; §4 is the earlier Process Flowchart section, cited here as a historical artefact whose `http.createServer` workflows no longer exist in the tree.
- `tech_spec.md` — untracked root copy, byte-identical to `blitzy/documentation/Technical Specifications.md` (matching MD5 and size), consulted for the same predecessor content.
- `node_modules/` — the installed tree produced by `npm install`: 65 packages with `express@5.3.0` resolved from the `^5` range, the basis for WF-07 and for the install-time sequence in 4.4.4.
- `node_modules/express/lib/application.js` — `app.init` and `defaultConfiguration` (lines 59-100: route table, `caseSensitive`/`strict` defaults at 75-76, `x-powered-by` at 94, weak `etag` at 95), the `app.get` delegation (lines 471-482), and `app.listen`'s registration of the callback on both `'listening'` and `'error'` (lines 598-606) that produces the false-success branch.
- `node_modules/express/lib/response.js` — `res.type` (line 508) and `res.send` (lines 126-191), including media-type resolution, `Content-Length`, and weak `ETag` generation.
- `node_modules/router/index.js` — request dispatch, the `OPTIONS` bookkeeping (line 178) and the generated `Allow` responder (lines 729-754).
- `node_modules/router/lib/route.js` — the automatic `HEAD` method (line 92) that answers `HEAD` from the `GET` handler.
- `node_modules/finalhandler/index.js` — the default final handler (lines 69-108): the `404` composition `'Cannot ' + method + ' ' + encodeUrl(path)`, the already-sent guard, and the error path that would render a `500`.
- Runtime observations on Node.js v22.23.5 with npm 11.21.3 and `express@5.3.0` — status lines, headers, byte counts, `ETag` values, `Allow: GET, HEAD`, `304`, path variants, encoded-path `404`s, the held-port false success (exit `0`), `SIGINT` `130` / `SIGTERM` `143`, refused non-loopback connections, `npm start`/`npm test` behaviour, and Node's server timeouts (`keepAliveTimeout` 5000 ms, `headersTimeout` 60000 ms, `requestTimeout` 300000 ms, `timeout` 0).
- This specification, §2.2 — the measured latency figures quoted in 4.2.2 and the requirement identifiers `F-001-RQ-001` through `F-006-RQ-004` referenced throughout this section.


# 5. System Architecture

## 5.1 High-Level Architecture

The architecture is a single-process, single-tier, framework-hosted HTTP responder. Every application-owned decision fits in seven lines of CommonJS (`server.js:1-7`); every other behaviour in the request path — route matching, media-type suffixing, response validators, method discovery, framing rejection and the not-found page — belongs to Express 5 and the Node.js HTTP stack. This sub-section states the style and its rationale, enumerates the components that carry the load, traces the flows between them, and bounds the system against everything outside it.

### 5.1.1 System Overview

**Architecture style.** The system is a *stateless request/response web service with framework-delegated dispatch and literal response production*. It has three layers, two of which the repository does not own:

| Layer | Owner | Responsibilities present in this system | Evidence |
| --- | --- | --- | --- |
| Transport and session | Node.js HTTP stack, instantiated by `app.listen` | TCP accept on IPv4 loopback, HTTP/1.1 parsing, keep-alive (`Keep-Alive: timeout=5`), rejection of malformed framing with `400` | `server.js:7`; observed framing outcomes |
| Dispatch | Express 5 application object and its router | Route table of two literal paths, case-insensitive and non-strict matching, `HEAD` and `OPTIONS` handling, `ETag` generation and `304` revalidation, `finalhandler` `404` page | `server.js:1-2`, `server.js:5-6`; observed response headers |
| Response production | The repository | Two synchronous arrow handlers, each setting `text/plain` and sending one string literal | `server.js:5-6` |

There is no service layer, domain model, persistence layer, integration layer, template engine, middleware stack or configuration module. The application module is a composition root as much as a controller: it builds the framework object, registers the route table, reads two constants and starts the listener, then holds no further role.

**Rationale.** The repository describes itself as a fixture for an integration pipeline — "test project for backprop integration. Do not touch!" (`README.md:2`). A fixture of that kind needs exactly three properties: a fixed address, two responses that can be told apart, and byte-stable bodies. The predecessor commit `835878c` delivered the first and third with a single `http.createServer` catch-all; commit `3134f2b` traded that catch-all for two Express route registrations so the second property could be asserted, and commit `169280d` declared the one dependency the change required. The style follows from those two commits rather than preceding them: the thinnest layering that can discriminate two paths is a framework route table over literal handlers, and anything beyond it — controllers, DTOs, a configuration loader — would add files without adding observable behaviour, against a README instruction not to modify the project.

**Key architectural principles.** Each principle below is a property the code exhibits, not an aspiration:

- **Response content is source, not data.** Both bodies are string literals compiled into the process image (`server.js:5-6`). No lookup, query, file read or template render precedes a response, so a response cannot vary with input, environment or time.
- **Everything unnamed belongs to the framework.** The application defines two positive branches and nothing else. `404`, `HEAD`, `OPTIONS`, `304`, the `charset=utf-8` suffix, the `X-Powered-By: Express` header and the `400` on malformed framing are all Express or Node defaults (§3.2.3), which makes the resolved framework version part of the contract.
- **Configuration is compiled in.** `hostname` and `port` are module-scope constants (`server.js:3-4`); `process.env` appears nowhere in the file, and `PORT`, `HOST` and `NODE_ENV` are ignored when set (Project Guide appendix E).
- **One trust boundary, drawn by the socket.** The listener binds `127.0.0.1` only (`server.js:3`, `server.js:7`). Because no authentication, authorization or TLS exists anywhere in the tree, loopback binding is the system's entire security control.
- **Stateless and restart-equivalent.** The process writes no file, opens no connection and holds no cross-request state, so a restarted process reproduces the previous bytes exactly (§4.3.1).
- **Deterministic composition order.** Both `app.get` calls execute during module evaluation, before `app.listen` opens the socket, so the route table is complete and immutable before the first request can arrive.
- **Dependency minimalism with one accepted cost.** The only third-party package is `express` (`package.json:11-13`), resolving to `express@5.3.0` and 65 installed packages; the cost was accepted explicitly by commit `169280d`.

| Characteristic | Value in this system |
| --- | --- |
| Architectural style | Layered, framework-hosted, stateless request/response |
| Deployment unit | One Node.js process, started as `node server.js`; no build or packaging step |
| State | None beyond the route table and two constants; rebuilt on every boot |
| Concurrency | Node's single-threaded event loop; handlers are synchronous and share no mutable state |
| Scaling unit | The process — and only by running copies on changed port constants, since the port is fixed in source |
| Trust boundary | IPv4 loopback (`127.0.0.1:3000`); no off-host reachability |
| Failure containment | No error middleware, no listener `error` handler, no signal handling (§4.3.2) |

**System boundaries and major interfaces.** Inside the boundary are the application module, the resolved `node_modules` tree and the Node.js process. Outside it are the calling process, the operating system, and the npm registry.

| Interface | Direction | Counterparty | Contract | Evidence |
| --- | --- | --- | --- | --- |
| IF-1 HTTP contract | Inbound request, outbound response | Any process on the same host | `GET /` → `200` `text/plain`, 14 bytes; `GET /good-evening` → `200` `text/plain`, 13 bytes; every other path or non-GET verb → framework `404` | `server.js:5-6`; observed |
| IF-2 Socket bind | Outbound to the kernel | Operating system | One listening TCP socket on `127.0.0.1:3000`, IPv4 | `server.js:3-4`, `server.js:7` |
| IF-3 Package resolution | Inbound at install time | Public npm registry | `express` `^5` resolved to a concrete 5.x plus 64 transitive packages; no integrity hash committed | `package.json:11-13`; `package-lock.json:6-11` |
| IF-4 Startup signal | Outbound | stdout of the launching shell or supervisor | Exactly one line per boot: `Server running at http://127.0.0.1:3000/`; nothing on stderr | `server.js:7` |
| IF-5 Process lifecycle | Inbound from the kernel | Operating system | Terminates on `SIGINT`/`SIGTERM` or on exit; no graceful shutdown, drain or `server.close()` | `server.js:7`; no signal handler in tree |
| IF-6 Module interface | — | — | None. The module exports nothing, and `main` names an absent `index.js`, so the package cannot be required as a library | `package.json:5`; `server.js` |

```mermaid
flowchart TD
    subgraph Boundary["Host trust boundary - loopback only"]
        Client["Same-host HTTP client<br/>curl, node fetch, pipeline step"]
        subgraph Proc["Node.js process started by node server.js"]
            Stack["Node HTTP stack<br/>TCP accept, HTTP/1.1 parser, keep-alive"]
            subgraph App["Express application object"]
                Router["Router with two literals<br/>slash and slash good-evening"]
                RootH["GET slash handler<br/>res.type then res.send"]
                EveH["GET slash good-evening handler<br/>res.type then res.send"]
                Final["Framework final handler<br/>HTML 404 page"]
            end
            Boot["Bootstrap constants<br/>hostname 127.0.0.1, port 3000"]
            Log["stdout startup line"]
        end
    end
    Client -->|"HTTP/1.1 GET over TCP"| Stack
    Stack --> Router
    Router -->|"slash matches"| RootH
    Router -->|"slash good-evening matches"| EveH
    Router -->|"no layer matches"| Final
    Boot --> Stack
    Stack -->|"listening event"| Log
    RootH -->|"200 text/plain, 14 bytes"| Client
    EveH -->|"200 text/plain, 13 bytes"| Client
    Final -->|"404 text/html"| Client
```

### 5.1.2 Core Components

Eight components participate in the delivered behaviour. The first table records responsibility, dependency and integration; the second records the considerations that constrain each one.

| Component | Primary responsibility | Key dependencies | Integration points |
| --- | --- | --- | --- |
| Application module `server.js` | Composition root: import the framework, construct the application, declare the endpoint constants, register two routes, start the listener, log once | `express` module resolvable from `node_modules` | IF-1 via the framework; IF-2 and IF-4 directly; IF-5 through the runtime |
| Express application object | Holds the route table, response helpers, application settings and the default final handler | `router`, `finalhandler`, `etag`, `fresh` from the resolved tree | Constructed at `server.js:2`; consumed by both handlers and by `app.listen` |
| Router layer | Dispatches on path: two literal registrations, case-insensitive and non-strict, with `HEAD` and `OPTIONS` derived from them | `path-to-regexp` path compilation | Receives every parsed request from the Node stack; selects a handler or falls through to the final handler |
| Route handler `/` | Produce the fixed 14-byte body as `text/plain` | `res.type`, `res.send` | Invoked by the router; writes through the Node response object |
| Route handler `/good-evening` | Produce the fixed 13-byte body as `text/plain` | `res.type`, `res.send` | Invoked by the router; structurally identical to the root handler |
| Node.js HTTP server | Own the listening socket, parse HTTP/1.1, manage keep-alive, reject malformed framing, serialise responses | Node.js runtime 18 or newer | Created and started by `app.listen` at `server.js:7`; bound to `127.0.0.1:3000` |
| Package manifest and lockfile | Declare package identity, the single dependency range and the lockfile format | npm and the public registry | IF-3; provisioning input for the process, not used at runtime |
| Same-host HTTP client | Exercise the contract; the only runtime counterparty | None imposed by the service | IF-1; must run on the same host to reach the socket |

| Component | Critical considerations |
| --- | --- |
| Application module `server.js` | Seven lines, no exports and no error handling. Both handlers ignore `req`, so no request attribute can influence a response; `res.type('text/plain')` must stay explicit or Express answers `text/html`; a restart requires no cleanup because nothing is persisted |
| Express application object | Framework defaults are part of the contract yet unpinned: `^5` floats, so a later 5.x can change the `404` page, `Allow` header or matching rules with no source change. Settings such as `caseSensitive`, `strict` and `x-powered-by` are left at defaults |
| Router layer | Registration order is the only ordering signal, and the two paths are disjoint, so order is not observable. Matching is lenient by default: `/Good-Evening` and `/good-evening/` both return the canonical 13 bytes |
| Route handlers | Each performs one `res.send` with a constant, so no branch can throw and no `500` is reachable. The embedded `\n` is what makes the bodies 14 and 13 bytes rather than 13 and 12 |
| Node.js HTTP server | Express 5 requires Node 18 or newer while `package.json` declares no `engines` field, so an unsupported runtime fails at `require('express')`. The listener has no `error` handler: on a held port the startup line prints and the process exits `0` |
| Package manifest and lockfile | The tracked lockfile declares no dependency, so `npm ci` fails with `EUSAGE` and `Missing: express@5.3.0 from lock file` while `npm install` succeeds; `main` points at an absent `index.js`; the sole script is the `npm init` placeholder that exits `1` |
| Same-host HTTP client | Cannot authenticate because the service validates nothing; must tolerate framework-generated error pages for out-of-contract paths; receives loopback-only reachability, with non-loopback and IPv6 loopback connections refused |

### 5.1.3 Data Flow Description

Five flows exist. Two happen before any request — provisioning and boot — and three happen per request.

**Flow 1 — Provisioning (build time, not runtime).** `npm install` reads `express` `^5` from `package.json:11-13`, contacts the public registry, resolves the range to `express@5.3.0`, and writes 65 packages into `node_modules`. The tracked `package-lock.json` is not the record of that resolution — its `packages` map holds only the root entry (`package-lock.json:6-11`) — so the resolved versions exist only on disk and are not reproducible from the tree. No credentials, registry overrides or integrity hashes are involved.

**Flow 2 — Boot and bind.** `node server.js` loads the module, `require('express')` resolves from `node_modules` (failing with `Cannot find module 'express'` and a non-zero exit if absent), `express()` constructs the application, two `app.get` calls register the route table, and `app.listen(port, hostname, cb)` creates the HTTP server over the application and binds `127.0.0.1:3000`. On the `listening` event the callback interpolates the two constants into `Server running at http://127.0.0.1:3000/` and writes it to stdout; the event loop then blocks indefinitely. On a bind conflict the same callback runs on `error`, printing the success line and exiting `0` — the defect recorded in §4.3.2.

**Flow 3 — Contract request.** A same-host client opens a TCP connection to `127.0.0.1:3000`; Node parses the request line and headers; the Express application dispatches into the router, which tests its two literal layers in registration order; the matching handler calls `res.type('text/plain')`, which sets the media type, then `res.send(body)`, which appends `charset=utf-8`, computes `Content-Length`, derives a weak `ETag` from the body and serialises status, headers and body onto the socket. The connection is then returned to the keep-alive pool with `Keep-Alive: timeout=5`. No application state changes anywhere in the flow.

**Flow 4 — Framework fallback.** A request whose path matches no layer, or whose verb is not `GET` or `HEAD`, falls through the router to Express's final handler, which builds an HTML `404` page naming the method and the percent-encoded, HTML-escaped path (`<pre>Cannot GET /nonexistent</pre>`), including `X-Content-Type-Options: nosniff` and a `default-src 'none'` content-security header. This is the only path on which caller-supplied data reaches a response body, and it is escaped by the framework rather than by the repository.

**Flow 5 — Conditional revalidation.** A client that resends the `ETag` it previously received in `If-None-Match` receives `304 Not Modified` with no body. Because the validators are derived from literals, they are stable by construction: `W/"e-YP3pwjELDUytTauNEmsEOH77ook"` for `/` and `W/"d-7fFyiNLFhmJrNT+BforqesSHNow"` for `/good-evening` (Project Guide §4).

```mermaid
flowchart LR
    Req["Request bytes<br/>GET path HTTP/1.1"] --> Parse["Node HTTP/1.1 parser<br/>framing validation"]
    Parse -->|"valid"| Match{"Router layer<br/>matches a literal path?"}
    Parse -->|"malformed"| Bad["400 from the parser<br/>process survives"]
    Match -->|"slash"| R1["Root handler<br/>literal 14 bytes"]
    Match -->|"slash good-evening"| R2["Evening handler<br/>literal 13 bytes"]
    Match -->|"none"| NF["Final handler<br/>escaped HTML 404"]
    R1 --> Type1["res.type text/plain<br/>charset appended"]
    R2 --> Type2["res.type text/plain<br/>charset appended"]
    Type1 --> Send1["res.send<br/>Content-Length 14, weak ETag"]
    Type2 --> Send2["res.send<br/>Content-Length 13, weak ETag"]
    Send1 --> Wire["Serialised response<br/>status, headers, body"]
    Send2 --> Wire
    NF --> Wire
    Bad --> Wire
    Wire --> Client["Same-host client<br/>connection kept alive 5s"]
```

**Data transformation points.** Every conversion between representations is performed by the framework; the repository performs none.

| Transformation | Performed by | Input | Output |
| --- | --- | --- | --- |
| Byte stream to request object | Node.js HTTP stack | Raw socket bytes | Parsed method, path, headers, `req`/`res` pair |
| Path to route selection | Express router over two literals | Percent-decoded, case-folded path | One handler reference, or the final handler |
| Declared type to header value | `res.type` plus the framework's charset rule | `'text/plain'` | `Content-Type: text/plain; charset=utf-8` |
| Body to framing metadata | `res.send` | 14- or 13-byte string | `Content-Length`, weak `ETag` |
| Body to validator comparison | `fresh` / `etag` on a conditional request | `If-None-Match` and the derived validator | `200` with body, or `304` without |
| Constants to log line | Template literal in the listen callback (`server.js:7`) | `hostname`, `port` | One stdout line |
| Dependency range to installed tree | npm at install time | `^5` | `express@5.3.0` plus 64 transitive packages |

**Key data stores and caches.** There are none. The only durable artefacts are the seven tracked files, the route table held in process memory, and the `node_modules` directory produced by an install. The sole cache-adjacent mechanism is HTTP revalidation: the framework's weak `ETag` and `304` response (§3.5.3). No `Cache-Control`, `Expires` or `Last-Modified` header is set, no application-level cache exists, and no CDN or reverse proxy sits in front of the loopback listener.

### 5.1.4 External Integration Points

The service integrates with nothing outbound. Three relationships exist, and only one of them is a runtime interaction with another system.

| System name | Integration type | Data exchange pattern | Protocol / format |
| --- | --- | --- | --- |
| Calling process on the same host | Inbound synchronous request/response over a listening socket | Client-initiated, one request per exchange, stateless, keep-alive for up to 5 s idle | HTTP/1.1 over plain TCP to `127.0.0.1:3000`; bodies are `text/plain; charset=utf-8` literals, errors are `text/html` |
| Public npm registry | Build-time pull, initiated by `npm install` | One-way fetch of package metadata and tarballs; no runtime traffic; anonymous | HTTPS to the default registry URL; `express` `^5` resolved to `5.3.0` with 65 packages; no committed integrity hash |
| Operating system (kernel) | Process and socket control plane | Bind request at start; signal delivery and socket release at stop; no acknowledgements | TCP/IPv4 loopback socket on port 3000; POSIX-style signals; exit status |

Nothing else is present: no identity provider, message broker, datastore, object store, APM agent, telemetry endpoint, webhook, cloud SDK or outbound HTTP client appears in the tree, and the application makes no egress call of any kind (§3.4).

| System name | SLA requirement | Basis for the finding |
| --- | --- | --- |
| Calling process on the same host | None documented. No latency target, throughput target, timeout, rate limit, availability objective or error budget appears anywhere in the repository or in the delivery record | Only two routes exist (`server.js:5-6`); no metric, probe, counter or header expresses a service objective |
| Public npm registry | None. Availability is required only for the install step, and failure surfaces as an npm error rather than a service degradation | The running process reads only local files once `node_modules` exists |
| Operating system (kernel) | None. The one binding obligation — a free port 3000 on the loopback interface — is unenforced: on a held port the process reports success and exits `0` | `server.js:7`; observed on a second instance |

The absence of SLAs is not an omission in this section but a property of the system: no instrumentation exists from which a service level could be measured, and the operative acceptance test is two byte-exact HTTP exchanges (§1.2.3).


## 5.2 Component Details

Six components carry the delivered behaviour, and two of them exist only outside the process — the manifest that provisions it and the documentation set that describes it. Each is described below across the five dimensions the architecture turns on: purpose, technology, interfaces, persistence and scaling.

### 5.2.1 Application Module — `server.js`

| Dimension | Detail |
| --- | --- |
| Purpose and responsibilities | The composition root and the whole of the application. It imports the framework, constructs the application object, declares the endpoint constants, registers the two routes that constitute the contract, starts the listener, and emits the startup line. It holds no other logic and exposes no library surface |
| Technologies and frameworks | JavaScript ES2015+ in CommonJS form on Node.js; Express 5 as the only import; no `type` field in the manifest, so `require` resolution applies. Verified on Node.js v22.23.5; Express 5 needs Node 18 or newer, which the repository does not declare |
| Key interfaces and APIs | `require('express')` (`:1`), `express()` (`:2`), `app.get(path, handler)` twice (`:5`, `:6`), `res.type` and `res.send` inside each handler, `app.listen(port, hostname, cb)` (`:7`). Consumes five framework entry points in total and nothing else (§3.2.2). Exports nothing, so the package cannot be required by another module |
| Data persistence requirements | None. No `fs` import, no path constant, no file or socket write other than the HTTP response and one stdout line. All state is `const` bindings in the module scope plus the framework's route table |
| Scaling considerations | The module is a side-effect script, not a server factory, so it cannot be instantiated twice in one process or parameterised at start-up. Scaling is possible only by running additional processes, and each needs a different `port` constant, which requires editing a copy of the file — the procedure the Project Guide documents for a second instance on port 3100 |

The seven statements are the entire application, and each has a single observable effect:

| Line | Statement | Effect |
| --- | --- | --- |
| 1 | `const express = require('express');` | Resolves the framework from `node_modules`; fails the process with `Cannot find module 'express'` if the install has not run |
| 2 | `const app = express();` | Creates the application object that owns the route table, settings and default final handler |
| 3 | `const hostname = '127.0.0.1';` | Fixes the bind address to IPv4 loopback; no environment variable can override it |
| 4 | `const port = 3000;` | Fixes the port; a held port cannot be avoided without editing this line |
| 5 | `app.get('/', (req, res) => res.type('text/plain').send('Hello, World!\n'));` | Registers the root contract: `200`, `text/plain`, 14 bytes; `req` is ignored |
| 6 | `app.get('/good-evening', (req, res) => res.type('text/plain').send('Good evening\n'));` | Registers the second contract: `200`, `text/plain`, 13 bytes; `req` is ignored |
| 7 | `app.listen(port, hostname, () => console.log(...));` | Creates the HTTP server over the application, binds `127.0.0.1:3000`, and logs the startup line on `listening` — and, because the callback is registered for `error` as well, on a bind conflict too |

Absent by construction: exports, middleware (`app.use` appears nowhere), body or query parsing, view engine, error middleware, signal handlers, graceful shutdown, configuration loader, request logging, health endpoint, TLS options, and any outbound client. Because both handlers ignore `req`, no header, body, cookie or query value reaches application logic at any point.

### 5.2.2 Express Application and Router Subsystem

| Dimension | Detail |
| --- | --- |
| Purpose and responsibilities | Owns dispatch and the response primitives. It holds the two-layer route table, matches incoming paths to it, derives `HEAD` and `OPTIONS` responses from the registered `GET` layers, applies the response helpers the handlers call, generates validators and answers conditional requests, and supplies the final handler that answers everything unregistered |
| Technologies and frameworks | `express` declared as `^5` (`package.json:12`), resolved to `express@5.3.0` with 65 installed packages. Behaviour-determining members of that tree are the router (matching), `path-to-regexp` (literal path compilation and leniency), `finalhandler` (the `404` page), and `etag`/`fresh` (validators and `304`); `send`, `serve-static`, `body-parser`, `qs` and `proxy-addr` are installed but never engaged (§3.2.4) |
| Key interfaces and APIs | Inbound: the application's request handler invoked by the Node server for every parsed request. Outbound to the repository: `app.get`, and on the response object `res.type` and `res.send`. Configuration surface exists (`caseSensitive`, `strict`, `x-powered-by`) but no setting is changed from its default |
| Data persistence requirements | None. The route table is built once during module evaluation and is read-only thereafter; Express's view cache object stays empty because no view engine is configured |
| Scaling considerations | The subsystem is per-process and cheap to construct, so N processes give N independent route tables. Its behaviour is version-bound rather than pinned: `^5` admits any later 5.x, and a change to matching leniency, the `404` page or the `Allow` header would alter the observable contract with no change to `server.js` |

Two properties of this subsystem dominate the architecture. First, the *positive* behaviour is tiny — two literal layers — while the *negative* behaviour is comparatively large: stock `404` pages for unnamed paths and non-`GET` verbs, `Allow: GET, HEAD` for `OPTIONS`, bodyless `HEAD`, `304` for matching validators, `400` for malformed framing, and case-insensitive, non-strict matching that answers `/Good-Evening` and `/good-evening/` with the canonical 13 bytes. Second, none of that negative behaviour is expressed in the repository, so it is inherited rather than designed, and it is the part of the system most exposed to framework drift.

### 5.2.3 Route Handlers

| Dimension | Detail |
| --- | --- |
| Purpose and responsibilities | Produce the two response bodies. Each handler sets the media type explicitly and sends one string literal; neither reads the request, branches, loops, awaits or mutates anything |
| Technologies and frameworks | Express response helpers only: `res.type('text/plain')` and `res.send(literal)`. No serialiser, template engine or validator is involved |
| Key interfaces and APIs | Registered against the literal paths `/` and `/good-evening` (`server.js:5-6`); invoked by the router with `(req, res)` and returning the value of `res.send` |
| Data persistence requirements | None. The bodies are constants in the process image, so there is no read path to a store and no write path anywhere |
| Scaling considerations | Handlers are synchronous and share no state, so concurrency is limited only by the event loop; 20 concurrent and 20 sequential requests returned byte-identical bodies with no `5xx` (Project Guide §3). Horizontal scale adds no coordination cost because there is nothing to coordinate |

| Route | Status | Media type | Body | Bytes | Weak `ETag` |
| --- | --- | --- | --- | --- | --- |
| `GET /` | `200` | `text/plain; charset=utf-8` | `Hello, World!` + `LF` | 14 | `W/"e-YP3pwjELDUytTauNEmsEOH77ook"` |
| `GET /good-evening` | `200` | `text/plain; charset=utf-8` | `Good evening` + `LF` | 13 | `W/"d-7fFyiNLFhmJrNT+BforqesSHNow"` |

The handlers are duplicated rather than shared: two independent `app.get` registrations, each repeating the same two-call shape. Extraction into a helper would remove two lines and add an indirection, and the duplication is the reason each route's body and media type can be read and asserted in isolation. The `charset=utf-8` parameter is not written by the code — it is appended by the framework to the declared `text/plain` — so a test that compares the full header value is asserting framework behaviour as well as application behaviour.

### 5.2.4 Loopback Listener and Startup Signal

| Dimension | Detail |
| --- | --- |
| Purpose and responsibilities | Make the contract reachable at a fixed address and report readiness once. `app.listen(port, hostname, cb)` creates an HTTP server over the application, binds `127.0.0.1:3000`, and runs the callback on the `listening` event to print `Server running at http://127.0.0.1:3000/` |
| Technologies and frameworks | Node.js `net` and `http` modules, wrapped by Express's `app.listen`; plain HTTP/1.1 with no TLS options, no HTTP/2, no proxy and no gateway in front |
| Key interfaces and APIs | Outbound to the kernel: one IPv4 listening socket on port 3000. Outbound to stdout: exactly one line per boot. Inbound from the kernel: connection acceptance, signal delivery, and the `error` event on bind failure |
| Data persistence requirements | None. The socket is a kernel resource released when the process ends; no socket path, PID file, lock file or log file is written |
| Scaling considerations | One listener per process and a hardcoded port mean two instances cannot share a host: the second prints the success line and exits `0` while the first keeps serving. Reachability is loopback-only, so horizontal scale has no meaning beyond multiple processes on one machine on different ports, and no off-host client can connect at all |

The startup signal is the system's only operational output, and its reliability is asymmetric: it is emitted on success and on failure alike. Express registers the listen callback for both `listening` and `error`, so an occupied port produces the same 40-character line, an empty stderr and exit status `0` — the operational defect analysed in §4.3.2 and priced in the delivery record. There is no readiness endpoint distinct from the contract routes, so a supervisor that probes `GET /` is asserting the fixture's content rather than the process's ability to serve.

### 5.2.5 Package Manifest, Lockfile and Dependency Tree

| Dimension | Detail |
| --- | --- |
| Purpose and responsibilities | Identify the package and provision its runtime. `package.json` names the artefact, states its licence, declares the single dependency and carries a placeholder test script; `package-lock.json` declares the lockfile format; `npm install` turns the range into an installed tree |
| Technologies and frameworks | npm and the public registry; `lockfileVersion: 3`, the npm 7+ format. No dev dependencies, peer dependencies, `engines`, `type`, `bin`, `exports`, `repository` or `start` script |
| Key interfaces and APIs | Inbound from the registry at install time (`express` `^5` → `express@5.3.0`, 65 packages). Outbound to the process at boot: the `node_modules` tree that `require('express')` reads. `main` names `index.js`, which does not exist, so no library entry point resolves |
| Data persistence requirements | The installed `node_modules` directory is the only provisioned state; the tracked lockfile persists no resolution, holding just the root entry (`package-lock.json:6-11`) and no integrity hash |
| Scaling considerations | Every environment that runs the service must execute an install step, and two installs of the same commit on different days may resolve different 5.x versions because no version is pinned. The consequence is environmental rather than runtime: identical source can exhibit different framework defaults |

| Manifest field | Value | Architectural consequence |
| --- | --- | --- |
| `name`, `version`, `description` | `hello_world`, `1.0.0`, "Hello world in Node.js" | Identity differs from the README title `hao-backprop-test`; two names for one artefact, neither linked by `repository` metadata |
| `main` | `index.js` | Points at a file absent from the tree; the package is not usable as a library |
| `scripts.test` | `echo "Error: no test specified" && exit 1` | The only script; the unmodified `npm init` placeholder, so no automated check exists on the contract |
| `author`, `license` | `hxu`, `MIT` | MIT matches the resolved framework's licence; no attribution or notice file is shipped |
| `dependencies` | `{ "express": "^5" }` | The sole third-party dependency and the only reason an install step exists |

### 5.2.6 Documentation Set

| Dimension | Detail |
| --- | --- |
| Purpose and responsibilities | Record what the system is meant to be and what it was verified to do. `blitzy/documentation/Technical Specifications.md` is the design authority; `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` is the delivery record; `README.md` states purpose and change policy; `test.blitzyignore.txt` is an empty placeholder |
| Technologies and frameworks | Markdown and Mermaid only; no generator, site builder or documentation toolchain is configured |
| Key interfaces and APIs | Read by humans and by tooling; nothing in the runtime reads or serves these files, and no route exposes them |
| Data persistence requirements | Versioned in git as ordinary tracked files; no build artefact, index or rendered output is produced |
| Scaling considerations | Not applicable as a runtime component. As a reference it carries two different states of the system: the Technical Specifications describe the dependency-free baseline at `835878c`, while the Project Guide describes the two-route Express delivery at `HEAD` (§1.2.1) |

The divergence matters for anyone reading the architecture documents together: the specification's original design described a single catch-all handler with no routing, whereas the current code discriminates two paths through a framework route table and declares a dependency. Where the two records disagree, the code at `HEAD` and the Project Guide's runtime observations are the current state, and the specification's earlier revision is history.

### 5.2.7 Required Diagrams

#### 5.2.7.1 Component Interaction Diagram

```mermaid
flowchart TB
    Client["Same-host HTTP client"]
    subgraph Process["Node.js process"]
        Srv["server.js<br/>composition root and constants"]
        Exp["express application object"]
        Rtr["router<br/>two literal layers"]
        Fh["finalhandler<br/>HTML 404 page"]
        Et["etag and fresh<br/>validator comparison"]
        Net["net.Server and HTTP parser<br/>127.0.0.1 port 3000"]
        HRoot["root handler"]
        HEve["evening handler"]
        Out["stdout startup line"]
        Srv -->|"require and construct"| Exp
        Srv -->|"app.get slash"| HRoot
        Srv -->|"app.get good-evening"| HEve
        Srv -->|"app.listen"| Net
        Exp --> Rtr
        Exp --> Fh
        Rtr -->|"slash"| HRoot
        Rtr -->|"slash good-evening"| HEve
        Rtr -->|"no match"| Fh
        HRoot --> Et
        HEve --> Et
        Net -->|"listening event"| Out
        Net --> Rtr
    end
    Registry["Public npm registry"] -.->|"install time, 65 packages"| Modules["node_modules on disk"]
    Modules -.->|"resolved by require"| Process
    Client -->|"HTTP/1.1 request"| Net
    Net -->|"200 text/plain or 404 text/html"| Client
```

#### 5.2.7.2 State Transition Diagrams

The process has one meaningful lifecycle, driven entirely from outside it:

```mermaid
stateDiagram-v2
    [*] --> ModuleLoad
    ModuleLoad --> LoadFailed: require express cannot resolve
    ModuleLoad --> RoutesRegistered: express constructed and two app.get calls made
    RoutesRegistered --> Binding: app.listen binds 127.0.0.1 port 3000
    Binding --> Listening: listening event
    Binding --> FalseSuccess: error event, port already held
    Listening --> Serving: connection accepted
    Serving --> Listening: response finished, no state change
    Listening --> Terminated: SIGINT or SIGTERM
    Serving --> Terminated: SIGINT or SIGTERM
    LoadFailed --> [*]: Cannot find module on stderr, non-zero exit
    FalseSuccess --> [*]: startup line on stdout, empty stderr, exit 0
    Terminated --> [*]: no drain, socket released by the kernel
```

Each response has a shorter lifecycle, and it is the only per-request state the system creates:

```mermaid
stateDiagram-v2
    [*] --> Arrived
    Arrived --> Rejected: malformed framing at the parser
    Arrived --> Dispatched: parsed and handed to the application
    Dispatched --> Matched: a literal layer matches
    Dispatched --> Unmatched: no layer matches, or verb not GET or HEAD
    Matched --> Typed: res.type sets text/plain
    Typed --> Sent: res.send writes the literal
    Sent --> [*]: status, headers and body flushed
    Unmatched --> [*]: framework HTML page
    Rejected --> [*]: 400 with no application involvement
```

#### 5.2.7.3 Sequence Diagrams

*Contract request.* The happy path is one hop with no await, no I/O and no shared state:

```mermaid
sequenceDiagram
    autonumber
    participant C as Same-host client
    participant N as Node HTTP stack
    participant A as Express application
    participant R as Router
    participant H as Route handler
    C->>N: TCP connect to 127.0.0.1 port 3000
    C->>N: GET /good-evening HTTP/1.1
    N->>A: parsed req and res
    A->>R: dispatch on the path
    R->>H: matched literal layer
    H->>H: res.type text/plain
    H->>H: res.send Good evening newline
    H-->>A: status 200 with headers and 13 bytes
    A-->>N: serialised onto the socket
    N-->>C: 200 text/plain charset utf-8, weak ETag, keep-alive
```

*Unregistered path.* The negative branch never enters application code:

```mermaid
sequenceDiagram
    autonumber
    participant C as Same-host client
    participant N as Node HTTP stack
    participant R as Router
    participant F as Framework final handler
    C->>N: GET /nope HTTP/1.1
    N->>R: parsed request
    R->>R: no literal layer matches
    R->>F: fall through to the final handler
    F->>F: escape the path and build the HTML page
    F-->>N: 404 text/html, nosniff header
    N-->>C: Cannot GET /nope
```

*Conditional revalidation.* The only cache-like exchange the system performs:

```mermaid
sequenceDiagram
    autonumber
    participant C as Same-host client
    participant H as Route handler
    participant E as etag and fresh helpers
    C->>H: GET / with If-None-Match set to the known validator
    H->>E: res.send derives the validator from the literal
    E-->>H: request validator matches response validator
    H-->>C: 304 Not Modified with the same ETag and no body
```

*Boot, including the bind-conflict branch.* The failure branch produces the same output as success:

```mermaid
sequenceDiagram
    autonumber
    participant Op as Operator shell
    participant P as Node process
    participant K as Kernel socket layer
    participant L as stdout
    Op->>P: node server.js
    P->>P: require express, construct app, register both routes
    P->>K: bind 127.0.0.1 port 3000
    alt port free
        K-->>P: listening
        P->>L: Server running at http://127.0.0.1:3000/
        P->>P: event loop blocks indefinitely
    else port already held
        K-->>P: error, address in use
        P->>L: the same startup line
        P->>Op: exit 0 with empty stderr
    end
```


## 5.3 Technical Decisions

Every decision below is one the repository demonstrably made: each is visible either in the source at `HEAD`, in the commit that introduced it, or in the recorded delivery notes. They are recorded as short ADRs with the alternatives that were genuinely available at the time.

### 5.3.1 Architecture Style Decision

| Field | Value |
| --- | --- |
| ADR-001 | Replace the catch-all `http` handler with a two-route Express application |
| Status | Accepted — implemented by commit `3134f2b` ("Serve /good-evening alongside / with Express") |
| Context | The predecessor at `835878c` used `http.createServer` with a single handler that answered every method and path with `Hello, World!\n`, so a consumer could assert one response but could never observe path handling. A second, distinguishable path was required |
| Alternatives considered | (a) Keep the core `http` listener and compare `req.url` by hand; (b) adopt Express and register two routes; (c) adopt a different framework (Koa, Fastify, Hapi); (d) leave the single catch-all and drop the second path |
| Decision | Adopt Express 5 and register two disjoint literal routes, keeping the `/` body byte-identical to the baseline |
| Rationale | A route table is exactly the capability that was missing, and Express supplies matching, `HEAD`/`OPTIONS` derivation and a not-found path in two declarations. The alternative (a) would have avoided the dependency but reproduced framework behaviour by hand, and (c) offered no capability the contract needs |
| Consequences | The application shrank from 14 lines to 7, and the delivered install grew from zero packages to 65. Framework defaults became part of the contract, and the framework version became load-bearing while remaining unpinned. Path discrimination (§2.1.4, F-003) exists only because of this decision |

| Option | Path discrimination | Dependency surface | Contract risk |
| --- | --- | --- | --- |
| Core `http` with manual `req.url` comparison | Yes, if written and maintained by hand | None | Matching semantics, `404`, `HEAD` and `OPTIONS` would all be custom code with no test guarding them |
| Express 5 with two literal routes (chosen) | Yes, from the router | One declared range, 65 installed packages | Defaults inherited from an unpinned 5.x; a later minor can change the not-found page or matching leniency |
| Koa, Fastify or Hapi | Yes | Comparable or larger | No capability gain; a rewrite of the same two routes |
| Keep the catch-all | No | None | The fixture cannot evidence routing at all |

**Response content is source, not data (ADR-002).** Both bodies are string literals in the handler expressions, not values read from a file, configuration, database or template. Accepted implicitly by both commits, and reinforced by `README.md:2` ("Do not touch!"). The tradeoff is deliberate: literal bodies guarantee byte stability and remove every input surface, at the cost that changing a response requires a code change and a redeploy. Every alternative — a JSON fixture file, a template, a configuration map — would introduce a read path, a failure mode and a byte-encoding question that the current design cannot have.

### 5.3.2 Communication Pattern Decision

| Field | Value |
| --- | --- |
| ADR-003 | Synchronous, single-hop, plaintext HTTP/1.1 confined to IPv4 loopback |
| Status | Accepted — constants and listener carried from `835878c`, listener moved to `app.listen` in `3134f2b` |
| Context | The consumer of the contract is another process on the same host, exercising the fixture as a pipeline step. No off-host caller, browser, proxy or service mesh exists |
| Alternatives considered | TLS termination or an HTTPS listener; a reverse proxy in front of the process; a configurable bind address; asynchronous transport (message queue, webhook, streaming) |
| Decision | Plain HTTP/1.1 on `127.0.0.1:3000`, request/response only, with the framework's default keep-alive (`Keep-Alive: timeout=5`) |
| Rationale | The exchange has no sensitive data, no credential and no off-host participant, so transport security would protect nothing while adding certificate provisioning to a fixture that must start with no configuration. A request/response pattern matches the consumer's need to assert a body per request; asynchronous transport has no producer and no consumer here |
| Consequences | Callers must run on the same host; non-loopback and IPv6 loopback connections are refused. There is no timeout, retry, circuit breaker or backpressure anywhere, because no outbound call exists that could fail. Keep-alive means a client socket may persist up to five idle seconds, which is the only connection-level state the system holds |

### 5.3.3 Data Storage Decisions

| Field | Value |
| --- | --- |
| ADR-004 | No data tier: no database, cache, file store or external persistence |
| Status | Accepted — nothing in the tree references a datastore (§3.5) |
| Context | The two responses are constants, and the fixture must be restartable and re-runnable with no provisioning step |
| Alternatives considered | A database or key-value store holding the response strings; a JSON or text fixture file read at start-up or per request; an in-memory cache with periodic refresh |
| Decision | Compile the bodies into the process image and hold no state across requests |
| Rationale | Any store would add a connection, a credential, a failure mode and a recovery procedure in exchange for nothing, since the content never changes. Statelessness is also what makes the fixture deterministic: restarts are behaviourally invisible, and the same bytes are returned on every run |
| Consequences | No backup, restore, migration, retention or data-loss path exists or is needed. The durable record of the system is the git tree. Recovery from any fault is a restart |

| Field | Value |
| --- | --- |
| ADR-005 | Leave the tracked `package-lock.json` unpopulated, restoring it after any install |
| Status | Accepted — recorded in the Project Guide §5.2 and visible in `package-lock.json:6-11`, which holds only the root entry |
| Context | Commit `169280d` declares `express` `^5` and explicitly says no lockfile is committed with it, on the rule that no existing line of the manifest be rewritten |
| Alternatives considered | Commit the resolved tree with integrity hashes, making `npm ci` work and the install reproducible; pin an exact version in the manifest |
| Decision | Keep the lockfile at its root-only form and install with `npm install` |
| Rationale | The decision preserves the manifest's original bytes and keeps the change set to the two files the change was scoped to |
| Consequences | `npm ci` exits `1` with `EUSAGE` and `Missing: express@5.3.0 from lock file`, so the only working install path is the non-reproducible one, and a later install of the same commit can resolve a different 5.x whose defaults differ. This is the highest-ranked open item in the delivery record |

### 5.3.4 Caching Strategy Decision

| Field | Value |
| --- | --- |
| ADR-006 | No application cache and no caching headers; rely solely on the framework's `ETag` and `304` |
| Status | Accepted by default — no cache exists and no caching header is set |
| Context | The response path performs no I/O, so there is nothing to cache; the framework nonetheless derives a weak `ETag` from each body inside `res.send` |
| Alternatives considered | An explicit `Cache-Control: public, max-age=…` header; an in-process memoisation layer; disabling validators entirely via an application setting |
| Decision | Leave the validator behaviour at its default and set no freshness header |
| Rationale | Freshness policy belongs to consumers on a fixture that is expected never to change; the derived validator is already stable because the bodies are literals, so conditional requests work with no code. Adding `Cache-Control` would assert a freshness contract nothing in the repository has agreed to |
| Consequences | A client echoing `If-None-Match` receives `304` and saves the body; a client that does not revalidate always receives the full 14 or 13 bytes. Freshness is undefined, which is correct for a loopback-only service with no intermediary, and would need revisiting if a proxy were ever placed in front of the process |

### 5.3.5 Security Mechanism Selection

| Field | Value |
| --- | --- |
| ADR-007 | Loopback binding is the sole security control; no authentication, authorization, TLS or hardening middleware |
| Status | Accepted — `hostname = '127.0.0.1'` at `server.js:3`; no auth, session, cookie or header middleware in the tree |
| Context | The service returns two public constants to a same-host consumer, reads no request input, holds no secret and writes nothing |
| Alternatives considered | An API key or bearer-token check; mutual TLS; `helmet`-style headers and disabling `X-Powered-By`; a custom constant-body `404` instead of the framework's path-echoing page |
| Decision | Rely on the bind address alone and leave every framework default in place |
| Rationale | With no protected resource and no principal to distinguish, an authentication mechanism would have nothing to authorize. The threat model is therefore the host itself — anything on it could read the same constants from the source file — and the only boundary worth drawing is the network one |
| Consequences | Every caller that can reach the socket receives the same response, and no identity is recorded. Two disclosures remain: every response carries `X-Powered-By: Express`, and the default `404` echoes the requested path, HTML-escaped, inside a `<pre>` element. Both are low risk while the listener is loopback-bound and become high risk the moment it is exposed, which is why the delivery record schedules header hardening and a decision on the path-echoing page before any exposure beyond loopback |

### 5.3.6 Configuration and Runtime Declaration Decision

| Field | Value |
| --- | --- |
| ADR-008 | Configuration is compiled into the source; the runtime floor is left undeclared |
| Status | Accepted — `hostname` and `port` are `const` declarations (`server.js:3-4`); `process.env` appears nowhere; `package.json` has no `engines` field |
| Context | A fixture needs one fixed, predictable address that a pipeline step can hardcode, and it must start with no preparation |
| Alternatives considered | Read `PORT` and `HOST` from the environment with the current values as defaults; load a configuration file; declare `engines: { "node": ">=18" }` |
| Decision | Keep both values as constants and declare no runtime floor |
| Rationale | Constants make the address a property of the artefact rather than of its environment, which is what lets a consumer assert a literal URL. Nothing needed to vary between environments, so no configuration surface was introduced |
| Consequences | `PORT=4999` and `HOST=0.0.0.0` are ignored; changing the endpoint requires editing source, and two instances need two copies of the file. On a Node runtime older than 18 the process fails at `require('express')` rather than at install, because no floor is declared |

### 5.3.7 Required Diagrams

#### 5.3.7.1 ADR Register

| ADR | Decision | Status | Deciding evidence |
| --- | --- | --- | --- |
| ADR-001 | Express 5 with two literal routes replaces the catch-all listener | Accepted | `server.js:1-7`; commit `3134f2b` |
| ADR-002 | Response bodies are source literals | Accepted | `server.js:5-6` |
| ADR-003 | Plain HTTP/1.1 on IPv4 loopback, synchronous request/response | Accepted | `server.js:3-4`, `server.js:7` |
| ADR-004 | No data tier of any kind | Accepted | No datastore reference in the tree (§3.5) |
| ADR-005 | Lockfile left unpopulated; `npm install` is the install path | Accepted | `package-lock.json:6-11`; commit `169280d`; Project Guide §5.2 |
| ADR-006 | No application cache; framework `ETag`/`304` only | Accepted by default | `server.js:5-6`; observed `ETag` and `304` |
| ADR-007 | Loopback binding is the only security control | Accepted | `server.js:3`; no auth middleware in tree |
| ADR-008 | Configuration compiled in; no `engines` floor | Accepted | `server.js:3-4`; `package.json:1-14` |

#### 5.3.7.2 Request Dispatch Decision Tree

```mermaid
flowchart TD
    A["Request arrives on 127.0.0.1 port 3000"] --> B{"Framing valid at the parser?"}
    B -->|"no"| B1["400 returned, application never entered"]
    B -->|"yes"| C{"Path matches a registered literal after lenient matching?"}
    C -->|"slash"| D{"Verb GET or HEAD?"}
    C -->|"slash good-evening"| E{"Verb GET or HEAD?"}
    C -->|"neither path"| F["Final handler builds HTML 404"]
    D -->|"GET"| G["Root handler sets text/plain and sends 14 bytes"]
    D -->|"HEAD"| H["Same headers, no body"]
    D -->|"other verb"| F
    E -->|"GET"| I["Evening handler sets text/plain and sends 13 bytes"]
    E -->|"HEAD"| J["Same headers, no body"]
    E -->|"other verb"| F
    G --> K{"If-None-Match matches the derived validator?"}
    I --> K
    K -->|"yes"| L["304 Not Modified, no body"]
    K -->|"absent or no match"| M["200 with the literal body"]
    F --> N["No cache header and no application involvement"]
```

#### 5.3.7.3 Build and Start Decision Tree

```mermaid
flowchart TD
    S["Operator runs node server.js"] --> D1{"node_modules present?"}
    D1 -->|"no"| X1["Cannot find module express on stderr<br/>non-zero exit, nothing bound"]
    D1 -->|"yes"| D2{"Node major supported by express 5, that is 18 or newer?"}
    D2 -->|"no"| X2["Load-time failure<br/>no engines field warns in advance"]
    D2 -->|"yes"| D3{"Port 3000 free on 127.0.0.1?"}
    D3 -->|"yes"| X3["Listening, startup line printed once, event loop blocks"]
    D3 -->|"no"| X4["Startup line printed, stderr empty, exit 0"]
    X3 --> R{"Install path used"}
    R -->|"npm install"| OK["Resolves express 5.x and 64 transitive packages"]
    R -->|"npm ci"| FAIL["EUSAGE, express missing from lock file"]
```


## 5.4 Cross-Cutting Concerns

The system has almost none of the conventional cross-cutting layers. Each concern below is therefore recorded as an inventory of what exists, what is absent, and what the absence means in operation — a treatment that is more useful here than describing machinery the repository does not contain.

### 5.4.1 Monitoring and Observability

Four signals exist, all of them externally derived, and none of them is emitted per request.

| Signal | Available | Evidence | What it establishes |
| --- | --- | --- | --- |
| Startup line on stdout | Yes | `server.js:7` | That the listen callback ran — not that the bind succeeded, since the callback also runs on `error` |
| Listening socket | Yes | `server.js:3-4`, `server.js:7` | That the process owns `127.0.0.1:3000`; observable from the kernel, e.g. via a socket table inspection |
| Response status and bytes | Yes | `server.js:5-6` | Liveness and contract conformance at the same time; there is no separate probe path |
| Process exit status | Yes | Node.js runtime | That the process ended, with `0` on both a successful bind and a bind conflict |
| Per-request log line | No | No logging in either handler | — |
| Metric, counter or timer | No | No instrumentation anywhere in the tree | — |
| Distributed trace or correlation identifier | No | No tracing package, no header propagation | — |
| Dedicated health or readiness endpoint | No | Only `/` and `/good-evening` are registered | — |
| Alert rule, threshold or notification channel | No | No configuration file of any kind exists | — |
| Structured error reporting | No | No error middleware; errors surface as framework pages | — |
| Framework fingerprint | Present by default | `X-Powered-By: Express` on every response | The framework and, indirectly, the resolved major version |

The practical consequence is that observability is a pull activity performed by whoever operates the service: poll the two contract routes, watch the process, and inspect the kernel's socket table. Nothing pushes a signal, and no signal distinguishes a `200` from a `404`, a slow response from a fast one, or a restart from a long uptime. No KPI, availability objective or error budget can be computed from what the process emits (§1.2.3).

### 5.4.2 Logging and Tracing Strategy

Logging consists of a single `console.log` inside the listen callback (`server.js:7`). There is no logger library, no log level, no structured format, no request log, no access log, no audit trail and no trace context.

| Channel | Content | Frequency | Destination |
| --- | --- | --- | --- |
| stdout | `Server running at http://127.0.0.1:3000/` | Once per start attempt, including a failed bind | The launching shell or supervisor's captured stream |
| stderr | Nothing from application code; only the runtime's `Cannot find module 'express'` when the install is missing | Never in a healthy run | Same |
| HTTP response | Status, headers and the contract body | Per request | The caller |
| Kernel | Socket state | Continuous | The operating system |

What the strategy deliberately omits: request paths, client addresses, timings, statuses, user agents and any request-derived value. Two consequences follow. First, caller-supplied data never reaches a log stream, so there is no log-injection or log-leakage surface and no personal data to retain. Second, the service is opaque in operation — a `404`, a `400` or a `500` produces no record whatsoever, so an incident can only be reconstructed from the caller's side. The `debug` package is installed as part of the framework's tree, but no application code invokes it, so setting `DEBUG` produces no output from this service (§3.4.5).

### 5.4.3 Error Handling Patterns

The application contains no `try`, `catch`, `throw`, no Express error middleware, no custom `404`, no listener `error` handler, no `process.on` subscription and no fallback route. Error behaviour is therefore entirely a matter of which layer notices the failure first.

| Error class | Trigger | Handler | Observed outcome |
| --- | --- | --- | --- |
| Application exception | An exception inside a handler | Express final handler, `500` | Unreachable in practice: each handler performs one `res.send` with a constant, so there is no branch that can throw |
| Unregistered path or non-`GET`/`HEAD` verb | `GET /nope`, `POST /` | Framework final handler | `404` with an HTML page naming the method and the escaped path |
| Method discovery | `OPTIONS` on a contract path | Router's generated responder | `200` with `Allow: GET, HEAD` |
| Framing error | Malformed request line, `TE` with `Content-Length`, duplicate `Content-Length`, oversized headers | Node's HTTP parser, before Express | `400`; the process survives with no stack trace and no `5xx` |
| Bind conflict | Port 3000 already held | The listen callback, registered for `error` as well as `listening` | The success line on stdout, empty stderr, exit `0` |
| Missing dependency | `node server.js` without `node_modules` | Node's CommonJS loader | `Cannot find module 'express'` on stderr, non-zero exit, nothing bound |
| Termination | `SIGINT` / `SIGTERM` | The runtime default | Immediate exit; no drain, no `server.close()`, no shutdown line; the kernel releases the socket |
| Tooling | `npm ci` on the tracked lockfile; `npm test` | npm | `EUSAGE` with `Missing: express@5.3.0 from lock file`; `Error: no test specified` with exit `1` |

The pattern that emerges is *fail-silent inside the exchange and fail-loud outside it*. Inside an HTTP exchange no input can make the service fail, which follows from the handlers ignoring the request rather than from defensive coding. Outside the exchange, every fault is reported by someone else — the runtime, the parser, or npm — with a single prominent exception: a bind conflict, the one fault the process could report itself, is reported as success. Resilience patterns are absent by design rather than by omission: there is no retry, backoff, circuit breaker, degraded mode, load shedding or fallback body, because there is no dependency that can fail mid-request.

### 5.4.4 Authentication and Authorization Framework

There is none. No authentication scheme, credential store, token verifier, session store, cookie handler, role, scope or permission check exists anywhere in the tree, and no request-derived identity is ever read.

| Mechanism | Status | Evidence |
| --- | --- | --- |
| Authentication of callers | Absent | Both handlers ignore `req`; no header or token is inspected (`server.js:5-6`) |
| Authorization or role model | Absent | There is one response per path and no protected resource |
| Session or cookie handling | Absent in application code | The framework's `cookie` and `cookie-signature` packages are installed but never invoked (§3.4.2) |
| Transport encryption or client certificates | Absent | Plain `app.listen` with no TLS options (`server.js:7`) |
| API keys, secrets or credentials | Absent | No `process.env` read, no `.env` file, no vault client |
| Network-level admission control | Loopback binding only | `hostname = '127.0.0.1'` (`server.js:3`) |
| Security response headers | Absent apart from the framework's `nosniff` on its own error pages | No header middleware; `X-Powered-By: Express` is sent |

The authorization model is therefore *ambient*: authority is whatever the operating system grants to a process that can open a loopback socket. That is adequate for the fixture's purpose — two constants readable in the source file itself — and it is the reason the loopback bind is an architectural constraint rather than a deployment preference. If the listener were ever exposed beyond the host, every caller would be fully authorized, the `404` page would echo caller-supplied paths, and the framework fingerprint would be advertised: the delivery record prices that hardening as a prerequisite to exposure.

### 5.4.5 Performance Requirements and SLAs

No performance requirement, latency budget, throughput target, availability objective, timeout or rate limit is documented anywhere in the repository or its delivery record, and no instrumentation exists from which such a figure could be measured. What can be stated is the set of properties that determine performance:

| Property | Value | Consequence |
| --- | --- | --- |
| Work per request | Two framework calls and one socket write, with no I/O, no allocation of a data structure and no await | Latency is dominated by TCP and framework dispatch, not by application logic |
| Concurrency model | Single-threaded event loop; both handlers synchronous | Requests are served to completion without interleaving; throughput is bounded by one core |
| Connection handling | HTTP/1.1 keep-alive with `Keep-Alive: timeout=5` | Repeated assertions from one client reuse a socket |
| Verified concurrency | 20 concurrent and 20 sequential requests returned byte-identical bodies with zero `5xx` | The contract holds under light concurrent load |
| Timeouts | None set by the application or the framework's `res.send` path | A slow client holds a connection until the runtime or the OS closes it |
| Rate limiting or load shedding | None | Any local process can consume request capacity without bound |
| Payload handling | No parser middleware mounted; a request body is never read | Request size cannot affect application work, though the parser still reads framing |

The operative acceptance criteria are functional rather than performance-based: `200` with the exact media type and the exact 14 or 13 bytes, a `404` for everything else, and one startup line per boot (§1.2.3). Any SLA would have to be introduced together with the instrumentation to measure it, and neither exists.

### 5.4.6 Disaster Recovery Procedures

Recovery is trivial because there is nothing to recover. The system holds no persistent state, writes no file and opens no external connection, so a restarted process is behaviourally identical to the one it replaced.

| Fault | Detection available today | Recovery | Automation |
| --- | --- | --- | --- |
| Process crash or kill | The caller's connection fails | Restart `node server.js`; the kernel has already released the socket | None in the repository; a supervisor would have to provide it |
| Port 3000 already held | Only by inspecting the socket table — the failure is silent | Stop the incumbent listener, or run a copy of the file on another port | None; the fixed port constant prevents a second instance |
| Missing dependency | `Cannot find module 'express'` on stderr and a non-zero exit | Run `npm install` in the checkout, then start again | None; the install is not reproducible until the lockfile is committed |
| Dependency drift on `^5` | Only by observing a changed framework default | Reinstall, or pin the version and commit the lockfile | None |
| Contract regression | Only by a consumer's assertion failing | No automated detection exists; a changed literal or a dropped `res.type` would pass every check the repository ships | None; the test gate is the fourth item of the delivery record's remaining work |
| Host loss | Out of band | Re-provision from the git tree and reinstall | None; no infrastructure definition exists |

Recovery objectives follow directly: the recovery point objective is zero by definition, since no data is written, and the recovery time objective equals the time to start one process against an already-installed `node_modules`. There are no backups, replicas, failover targets or restore procedures to maintain, and no runbook ships with the repository beyond the Project Guide's troubleshooting table, which documents the same failure modes from an operator's perspective.

### 5.4.7 Error Handling Flow Diagram

```mermaid
flowchart TD
    E["A fault occurs"] --> T{"Which layer notices it?"}
    T -->|"request framing"| P["Node HTTP parser returns 400"]
    T -->|"unregistered path or verb"| F["Express final handler returns 404 HTML page"]
    T -->|"exception inside a handler"| H["Would reach the final handler as 500"]
    T -->|"port already held"| B["Listen callback runs on the error event"]
    T -->|"express not installed"| M["CommonJS loader fails the module"]
    T -->|"SIGINT or SIGTERM"| S["Runtime terminates the process"]
    P --> P1["Caller sees 400<br/>no log line, process survives"]
    F --> F1["Caller sees the escaped path in the page<br/>no log line"]
    H --> H1["Unreachable: handlers only send constants"]
    B --> B1["stdout shows the success line<br/>stderr empty, exit 0"]
    M --> M1["stderr shows Cannot find module<br/>non-zero exit, nothing bound"]
    S --> S1["No drain and no shutdown line<br/>kernel releases the socket"]
    B1 --> R1["Operator inspects the socket table and stops the incumbent"]
    M1 --> R2["Operator runs npm install and restarts"]
    S1 --> R3["Operator restarts the process"]
```


## 5.5 Architectural Assumptions and Scalability Implications

The decisions in §5.3 rest on conditions the repository does not enforce. Recording them explicitly matters here because several are enforced by nothing at all — no configuration file, no test, no runtime check — so an operator who breaks one of them receives no warning from the service.

### 5.5.1 Architectural Assumptions

| ID | Assumption | Relied on by | Consequence if false |
| --- | --- | --- | --- |
| A-01 | The caller runs on the same host as the process | The entire security model (ADR-007); no authentication or TLS exists | Every caller would be fully authorized, the framework fingerprint advertised and request paths echoed in `404` pages |
| A-02 | IPv4 loopback is available and port 3000 is free at start | `server.js:3-4`, `server.js:7` | The process prints the success line and exits `0`; a supervisor records a healthy start while nothing serves |
| A-03 | `npm install` has already produced `node_modules` | `require('express')` at `server.js:1` | The module fails with `Cannot find module 'express'` and exits non-zero before binding |
| A-04 | The Node.js runtime is 18 or newer | Express 5's own engine requirement, which the manifest does not declare | Load-time failure at `require('express')` rather than at install |
| A-05 | Express 5 defaults stay stable across the `^5` range | Contract behaviour that the repository does not express: `404` page, `Allow` header, matching leniency, `charset` suffixing, `X-Powered-By` | The observable contract changes with no change to `server.js`; only a consumer's assertion would notice |
| A-06 | The response literals are the whole contract and must not vary with input | Both handlers ignore `req` (`server.js:5-6`) | Any future input-driven response introduces a data path, a failure mode and a byte-stability question the architecture currently cannot have |
| A-07 | A supervisor or human restarts the process after any fault | Absence of graceful shutdown, signal handling and a restart policy | Recovery is manual; a killed process stays down |
| A-08 | Exactly one instance runs per host | The fixed port constant | A second instance appears to start successfully while the first keeps serving |
| A-09 | The client speaks HTTP/1.1 and tolerates framework-generated pages for out-of-contract paths | No custom `404`; no proxy configuration | A client requiring JSON or constant error bodies cannot consume the failure path |
| A-10 | No reverse proxy, gateway or service mesh sits in front of the listener | Framing, matching and `proto`/host handling are all default and unconfigured | `X-Forwarded-*` handling, request-size limits and request-smuggling assumptions would need re-review |
| A-11 | Someone captures stdout | The startup line is the only readiness signal | A start attempt is unobservable, including the failed one |
| A-12 | The project is not to be modified beyond the fixture's purpose | `README.md:2` ("Do not touch!") | Additional frameworks, linters, middleware or endpoints would accumulate against the stated change policy |

### 5.5.2 Scalability Implications

| Dimension | Current ceiling | What a change would require | Constraint that produces the ceiling |
| --- | --- | --- | --- |
| Vertical scaling | One CPU core for request handling | Nothing in the code prevents a larger host, but no benefit accrues beyond a single core because the event loop is the limit | Single-threaded, synchronous handlers (§5.4.5) |
| Horizontal scaling | Multiple processes on one host, each on a different port | Either a configurable port constant per copy, or a proxy distributing connections across ports | `port = 3000` in source (`server.js:4`) and loopback binding (`server.js:3`) |
| Off-host scaling | Zero | A bind beyond loopback plus the hardening in ADR-007: authentication decision, `X-Powered-By` removal, constant-body `404` | Loopback-only listener; no authentication or TLS |
| Request concurrency | Bounded by the runtime and the host's socket limits; no application-level limit exists | Nothing to change in code; the system has no queue, quota or shedder to tune | No rate limiter, timeout or concurrency control |
| Data volume | Not applicable | Nothing to scale | No datastore, no cache, no files (§3.5) |
| Dependency footprint | 65 installed packages, unpinned | Commit a lockfile and record an `engines` floor | ADR-005; no `engines` field in the manifest |
| State-bearing resources | None | Nothing to partition, shard or replicate | Statelessness (ADR-004) |

The scalability story is therefore unusually simple: the system scales by starting more copies, and it cannot scale beyond one host without first acquiring the security control it deliberately does not have. That is an appropriate ceiling for a fixture whose consumer runs on the same machine, and it is a deliberate consequence of ADR-003 and ADR-007 rather than an oversight.


## 5.6 References

- `server.js` — the entire application (7 lines): the `express` import, application construction, the `hostname`/`port` constants, the two `app.get` contract routes and the `app.listen` bootstrap with its startup log; evidence for every component boundary, interface, flow and decision in this section.
- `package.json` — package identity (`hello_world` 1.0.0, MIT, author `hxu`), the absent `index.js` `main` entry, the placeholder `test` script, and the sole dependency declaration `"express": "^5"`.
- `package-lock.json` — `lockfileVersion: 3` with a root-only `packages` map, establishing that no dependency, integrity hash or resolved package is committed, and the resulting `npm ci` failure.
- `README.md` — the project title `hao-backprop-test` and the fixture statement "test project for backprop integration. Do not touch!", the basis for the architecture's rationale and change policy (assumption A-12).
- `test.blitzyignore.txt` — empty placeholder file, confirming no ignore rules and no executable content.
- `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` — delivery and verification record: `express@5.3.0` resolved from `^5` with 65 packages, both bodies byte-exact at 14 and 13 bytes, the observed response headers (`X-Powered-By`, `Content-Type: text/plain; charset=utf-8`, weak `ETag` values, keep-alive), framework defaults for `404`/`HEAD`/`OPTIONS`/`304`, `400` on malformed framing, loopback-only reachability, the bind-conflict false success, the failing `npm ci`, the ignored `PORT`/`HOST` environment variables, and the remaining production work.
- `blitzy/documentation/Technical Specifications.md` — design authority for the earlier `835878c` baseline (dependency-free `http` listener), the source of the divergence between documented design and the current code noted in §5.2.6.
- `blitzy/` — folder containing only `documentation/`, establishing that no code, build tooling, CI definition, container file or configuration exists outside the four root files.
- Git history at `HEAD` (`774f3aa`) — commit `835878c` (dependency-free baseline), `169280d` (dependency declaration with no committed lockfile), `3134f2b` (Express route split replacing the catch-all), `6410694` and `2dd123f` (documentation imports), the provenance cited for ADR-001 through ADR-008.
- No external or web sources were consulted for this section; every statement is grounded in the files and commits listed above.


# 6. SYSTEM COMPONENTS DESIGN

## 6.1 Core Services Architecture

### 6.1.1 Applicability Assessment

**Core Services Architecture is not applicable for this system.** The repository delivers exactly one deployable unit — a single seven-line CommonJS module, started as `node server.js` — and it contains no second process, module boundary, remote call, registry, broker or datastore through which a service architecture could be described. The deliverable is a fixture: `README.md:2` states "test project for backprop integration. Do not touch!", and §5.1.1 records the resulting style as a stateless request/response web service with framework-delegated dispatch over two literal handlers.

| Evaluation criterion | Finding at HEAD | Evidence |
| --- | --- | --- |
| Independently deployable services | One. The whole system is one process; the deployment unit is `node server.js` with no build or packaging step | `server.js:1-7`; §5.1.1 |
| Internal service boundaries | None. A single module registers two routes and starts a listener, then exports nothing | `server.js:1-7`; `package.json:5` names an absent `index.js` |
| Outbound service or remote calls | None. The only import in the tree is `require('express')`; no HTTP client, RPC client, queue or broker client exists | `server.js:1`; keyword scan of `server.js`, `package.json`, `package-lock.json`, `README.md` |
| Service discovery infrastructure | None. The address is a compile-time constant and `PORT`/`HOST`/`NODE_ENV` are ignored when set | `server.js:3-4`; §5.5.1 A-01, A-02 |
| Platform artefacts that host services | None. No Dockerfile, compose file, Kubernetes or Terraform manifest, CI workflow, `Procfile`, reverse-proxy or `.env` file exists anywhere in the tree | repository-wide `find` for infra/config patterns returned no matches |
| Persistence, cache or messaging tier | None. No datastore, cache, object store or message substrate is referenced or reachable | §3.5; `server.js` opens no connection and writes no file |

Because every criterion resolves to a single unit, the microservice-oriented areas this section normally covers have no subject matter here. Rather than omit them, §6.1.2 to §6.1.4 record each required area as absent together with the evidence that establishes the absence, and then document the service-level properties that do exist and that an operator or integrating consumer needs: one component inventory, one boundary, one listener, one failure domain, and the measured capacity of that domain.

**Which definition of "service" applies.** Throughout this section, *service* means the single deployable the repository ships — the process that owns `127.0.0.1:3000` and answers two `GET` routes (`server.js:5-6`). The three layers inside it (Node transport, Express dispatch, repository-owned response production) are documented in §5.1.1 and are not services: they cannot be deployed, scaled, versioned or restarted separately, and all three live in one process image.

**Documentation divergence.** The tracked design authority at `blitzy/documentation/Technical Specifications.md` carries its own `## 6.1 Core Services Architecture` (lines 2243-2613) written against the predecessor commit `835878c`, when the entry point was a raw `http.createServer` catch-all with zero dependencies. That text asserts, in several places (lines 283, 394, 495, 892, 999, 1080, 1326), that a second instance fails loudly with an unhandled `EADDRINUSE` stack trace and exit code `1`. That was true of the baseline it describes and is false at HEAD: commit `3134f2b` replaced the catch-all with Express, whose `app.listen` registers the supplied callback on the socket's `error` event as well as on `listening`; because `server.js:7` ignores the callback's argument, a held port produces the success line on stdout, empty stderr and exit code `0` (observed — see §6.1.4). This section reports HEAD behaviour. Where the tracked document and the code disagree, the code governs and the divergence is stated.


### 6.1.2 Service Components

One service component is delivered; three supporting layers sit inside the same process and are owned by the framework and the runtime rather than by the repository.

| Component | Boundary it owns | Responsibility | Evidence |
| --- | --- | --- | --- |
| HTTP contract responder (repository) | Two literal paths in the service's route table | Produce one fixed `text/plain` body per path; ignore the request entirely | `server.js:5-6` |
| Listener bootstrap / composition root (repository) | Process start-up and the socket | Declare `hostname` and `port`, register both routes, bind, log one line | `server.js:2-7` |
| Express dispatch (framework) | Everything inside an exchange that the repository does not name | Route matching, `HEAD`/`OPTIONS` derivation, `ETag` and `304`, `charset` suffixing, `404` page | `server.js:1-2`; §5.1.2 |
| Node.js HTTP stack (runtime) | The TCP socket and HTTP/1.1 framing | Accept, parse, keep-alive, reject malformed framing with `400` | `server.js:7`; §5.1.1 |

**Service boundaries and responsibilities.** The boundary is drawn by the socket and by nothing else: one IPv4 loopback listener on `127.0.0.1:3000`, one process, no second address, no administrative or management port. Inside it, responsibility splits three ways — the repository owns response content, Express owns dispatch and defaults, Node owns transport — so no component can be replaced, restarted or scaled without the other two. Outside it sit the calling process, the operating system kernel and the npm registry, the three counterparties enumerated as IF-1 to IF-5 in §5.1.4. `server.js` exports nothing (`package.json:5` even names an absent `index.js`), so the service presents no library surface and cannot be embedded in another process.

| Endpoint | Repository responsibility | Response contract |
| --- | --- | --- |
| `GET /` | Emit the greeting literal | `200`, `text/plain; charset=utf-8`, 14 bytes |
| `GET /good-evening` | Emit the evening greeting literal | `200`, `text/plain; charset=utf-8`, 13 bytes |
| Any other path or verb | None — delegated to the framework | `404` HTML page naming the method and escaped path |

**Inter-service communication patterns.** There are none, in either direction. The service makes no outbound call of any kind: no HTTP client, message producer, RPC stub, webhook or polling loop appears in the tree, and the sole dependency is used as a server framework. Inbound, the only pattern is synchronous request/response over HTTP/1.1 on plain TCP, one response per request, with no shared state between exchanges: both handlers ignore `req`, so no request field, body or query parameter is read, and no session, cookie or correlation identifier is created. Idle keep-alive connections are held for 5 seconds (`Keep-Alive: timeout=5`, observed). The consequence for integration is that the caller's only lever is path selection, and the only coupling between caller and service is the two byte-exact bodies — there is no contract negotiation, eventing, batching, streaming or asynchronous acknowledgement to design.

**Service discovery mechanisms.** Absent. The service's address is compiled into the module as two literals (`hostname = '127.0.0.1'`, `port = 3000`, `server.js:3-4`); no registry, DNS name, environment variable, config file, command-line flag, sidecar or service mesh participates, and the service never advertises itself. Environment overrides are ignored — `PORT=4000` and `HOST=0.0.0.0` change nothing (Project Guide appendix E) — and dynamic allocation (`port = 0`) is not used. Discovery is therefore manual and static: the consumer hard-codes `http://127.0.0.1:3000/`, and relocating the service requires editing `server.js:3-4`. Assumptions A-01, A-02 and A-10 in §5.5.1 record that same reliance: same-host caller, free fixed port, nothing in front of the listener.

**Load balancing strategy.** Absent, and blocked by construction rather than by omission. Exactly one process binds the only listener; there is no reverse proxy, no `cluster` module, no `worker_threads`, no `SO_REUSEPORT`, no supervisor configuration and no connection distribution of any kind. A second copy of the file cannot join a pool because the port is a source constant: the copy prints the success line, writes nothing to stderr and exits `0` while the incumbent keeps serving (observed; the defect analysed in §5.4.3). Load balancing would require two external changes first — an updatable port per copy and a proxy in front of the listener — and would then need no session affinity, since the service holds no per-client state (§5.5.2).

**Circuit breaker patterns.** Not applicable. A breaker protects a caller from a failing dependency, and this service has no dependency that can fail mid-request: `res.send` with a string literal performs no I/O and cannot enter a retryable failure loop. No breaker library, state machine, failure threshold, half-open probe or short-circuit path exists. The failure surfaces that do exist are inbound (framing, routing, response write) or pre-traffic (bind), and neither is a candidate for circuit breaking.

**Retry and fallback mechanisms.** No retry exists: no loop, no backoff, no attempt counter, no idempotency key and no replay path, so a dropped or failed exchange is the caller's to repeat. The fallbacks present are framework and runtime defaults, not application policy — the Express final handler answers an unmatched path or verb with its `404` page, Node's parser answers malformed framing with `400` and oversized headers with `431` while closing the connection, and Express's own error handler would answer `500` but is unreachable because each handler performs one `res.send` of a constant (§5.4.3). No cached body, stale response, degraded payload or default route is configured.

| Required area | Status in this system | Deciding evidence |
| --- | --- | --- |
| Service boundaries and responsibilities | One service; three internal layers, only one owned by the repository | `server.js:1-7`; §5.1.1 |
| Inter-service communication patterns | None outbound; inbound HTTP/1.1 request/response only | `server.js:1`; keyword scan of all product files |
| Service discovery mechanisms | Absent; address is a source constant, env vars ignored | `server.js:3-4`; §5.5.1 A-01, A-02, A-10 |
| Load balancing strategy | Absent; one listener, no proxy, no cluster; second copy exits `0` | `server.js:4,7`; observed second instance |
| Circuit breaker patterns | Not applicable; no mid-request dependency can fail | `server.js:5-6`; §5.4.3 |
| Retry and fallback mechanisms | No retry; fallbacks are framework defaults (`404`, `400`, `431`) | `server.js:5-6`; protocol probe results |


### 6.1.3 Scalability Design

No scaling mechanism is implemented. The scaling unit is the operating-system process (§5.5.2), the process is single-threaded, and both handlers are synchronous, so the practical lever is a faster core rather than more of them. What follows records the ceiling on each axis, the measured envelope that ceiling produces, and the guidance an operator or consumer can plan against; no SLO, availability target or throughput objective exists to plan toward (§5.4.5).

**Horizontal and vertical scaling approach.** Horizontal scale-out is blocked at three points in the source: the port is a literal (`server.js:4`), the bind address is IPv4 loopback (`server.js:3`), and no configuration input exists to override either — `PORT` and `HOST` are ignored when set. No `cluster` module, `worker_threads` pool, `SO_REUSEPORT` option or supervisor configuration adds processes. Running N copies therefore requires a per-copy source edit plus an external proxy to distribute connections, because nothing in the tree distributes them. Vertical scaling is permitted by the code but pays out only to one core: with the event loop as the concurrency ceiling, a larger host adds socket table room and memory headroom, not request capacity.

**Auto-scaling triggers and rules.** Absent, and the absence has a specific hazard. There is no orchestrator manifest to hold rules, no metrics endpoint to trigger on (`GET /metrics` returns `404`), no health or readiness endpoint (`GET /health` and `GET /ready` both return `404`), and no trustworthy process-level liveness signal: a replica whose bind failed prints the success line and exits `0` (§6.1.4), so a rule keyed on exit status or on the startup line would report a healthy replica that never served. Any trigger must be external and must assert the two contract bodies — `200` with 14 bytes for `/`, `200` with 13 bytes for `/good-evening` — rather than process status.

**Resource allocation strategy.** Nothing is declared. The tree contains no container manifest, no cgroup or systemd unit, no memory or CPU limit, and no resource request, so allocation is whatever the host gives the process. The footprint is the Node.js runtime plus the installed dependency tree — `express` `^5` resolving to `5.3.0` with 65 packages — and the runtime floor of Node.js 18 or newer comes from Express's own `engines` field, not from this repository, whose manifest declares none (§5.5.1 A-04).

| Resource | Declared allocation | What actually consumes it |
| --- | --- | --- |
| CPU | None | One core for request handling; the loopback benchmark below saturates it under concurrency |
| Memory | None | Node.js runtime plus 65 installed packages; no per-request buffer, since request bodies are never read |
| File descriptors | None | One listening socket plus one socket per open connection, reused by keep-alive for 5 idle seconds |
| Network address | Fixed `127.0.0.1:3000` in source | One instance per host; no second bind possible without a source edit |

**Performance optimization techniques.** The optimizations present are structural rather than tuned. Bodies are string literals compiled into the process image, so no lookup, template render or serialization precedes a response. No body-parsing middleware is mounted, so request payloads never affect application work. Both handlers are synchronous, so a request completes in one event-loop turn with no context switch. The framework supplies a weak `ETag`, so a conditional `GET` that resends it receives `304` with no body. Keep-alive amortizes connection setup across repeated assertions, and no per-request logging or middleware of the repository's own runs on the hot path. Absent: response compression, `Cache-Control` or `Expires`, timeouts, rate limiting, request coalescing, clustering, and any instrumentation that would report latency or throughput from the service itself (§5.4.1).

**Capacity planning guidelines.** The figures below were measured on a 16-CPU, 135 GB host over loopback against a running instance of `server.js`, using keep-alive connections and the two contract routes. They bound the delivered process; they are not a service capacity commitment, because no TLS, proxying, payload handling or off-host traffic is involved.

| Measurement | Configuration | Result |
| --- | --- | --- |
| Sequential service time | 200 requests, one at a time, `/` | p50 0.21 ms, p95 0.92 ms, max 8.60 ms |
| Throughput under concurrency | 500 requests, 10 keep-alive sockets, `/good-evening` | 87 ms total, 5,747 req/s |
| Latency under concurrency | Same run | p50 47.79 ms, p95 77.09 ms, max 79.95 ms |

Four planning rules follow from those numbers and from the code:

- **Budget one process, one core.** About 5,700 requests per second is the ceiling for one instance on this host with 10 concurrent keep-alive clients and 13-byte bodies; adding cores to the host changes nothing until the process is clustered or duplicated, which the fixed port prevents.
- **Expect queueing, not rejection.** The latency rise from 0.21 ms uncontended to 47.79 ms at 10 concurrent sockets is event-loop queueing. There is no queue depth limit, no quota and no `429` path, so overload surfaces as growing latency and eventual keep-alive expiry — never as an explicit shed signal a caller could react to.
- **Treat one host as the whole capacity pool.** Because the listener cannot leave loopback and the port cannot change at run time, capacity cannot be added by cloning the service onto other hosts without a source change; the pool is one process until those two constraints are lifted.
- **Measure before promising.** No latency target, error budget or availability objective exists anywhere in the repository, and the process emits no per-request signal, so capacity figures must come from external probes of the two contract routes (§5.4.1, §5.4.5).


### 6.1.4 Resilience Patterns

Resilience here is almost entirely delegated downward. The application contributes one property — statelessness, which makes a restart behaviour-preserving — and every containment decision for bad input is made by Node's HTTP parser or by Express's final handler. No breaker, retry, health check, supervisor, replica or drain exists (§5.4.3, §5.4.6).

**Fault tolerance mechanisms.** Containment is layer-dependent, and each layer notices only its own class of failure.

| Injected fault | Containment layer | Observed outcome |
| --- | --- | --- |
| Malformed request line (`GARBAGE`) | Node.js HTTP parser, before Express | `400 Bad Request` with `Connection: close`; process survives, no log line, no `5xx` |
| 20 KB request header | Node.js HTTP parser | `431 Request Header Fields Too Large` with `Connection: close`; process survives |
| Unregistered path (`/health`, `/ready`, `/metrics`) or non-`GET` verb (`POST /`) | Express final handler | `404` HTML page naming the method and escaped path; process survives |
| Exception inside a handler | Express error handler | Unreachable: each handler performs one `res.send` of a constant, so no branch can throw |
| Port 3000 already held | The `app.listen` callback, registered for `error` as well as `listening` | Success line on stdout, empty stderr, exit `0` while the incumbent keeps serving |
| `express` not installed | Node's CommonJS loader | `Cannot find module 'express'` on stderr, non-zero exit, nothing bound |

Two properties carry most of the tolerance that exists. First, statelessness: the process holds only the route table and two constants, writes no file, opens no connection, so no request can corrupt state observed by another and a restart reproduces the previous bytes exactly. Second, framing rejection: malformed and oversized input is refused by the runtime's parser rather than reaching application code, and the process continues serving afterwards. What is absent is everything defensive the application would have to own — no error middleware, no `try`/`catch`, no socket or request timeout, no request-size limit of its own, no rate limiter and no backpressure control; the only limits in force are the runtime's header limit and the framework's 5-second keep-alive idle window.

**Disaster recovery procedures.** Recovery is short because there is nothing to restore. The recovery point objective is zero by definition — no datastore, no file write, no external transaction — and the recovery time objective is the time to start one process against an already-installed `node_modules`. There are no backups, no restore procedure and no runbook in the repository beyond the delivery record's troubleshooting table, and recovery is manual: no restart policy, supervisor definition or self-healing path exists (§5.5.1 A-07). The only recovery step the tree itself creates is the install: because the tracked `package-lock.json` resolves no dependency, `npm ci` fails with `EUSAGE` and `Missing: express@5.3.0 from lock file`, so a reconstructed host must run `npm install` before it can start the service. The fault-by-fault recovery table is in §5.4.6.

**Data redundancy approach.** Not applicable. The service has no datastore, cache, object store, message log or file handle, and no in-flight state beyond a response buffer that is written and discarded. The only durable artefacts are the seven tracked files and the installed `node_modules` directory; redundancy for the former is whatever the git remote provides (a `main` and `QA-23-nov-branc-vm` branch plus five further remote refs), and the latter is regenerable rather than replicable. Nothing needs a replica, a snapshot or a consistency check.

**Failover configurations.** Absent, and structurally so. There is no standby, replica set, load balancer, health-checked pool, restart policy or supervisor manifest in the tree. A warm standby on the same host cannot take over: the port is a source literal, so the standby fails to bind and — because that failure prints the success line and exits `0` — reports itself healthy without serving. A standby on another host cannot answer the caller either, since the service is reachable only at `127.0.0.1`. Failover today is a human restarting the process, which is acceptable only because the caller and the process share a host by assumption (§5.5.1 A-01, A-07, A-08).

**Service degradation policies.** None exist: no degraded mode, no fallback body, no stale-response cache, no load shedding, no priority classes and no feature flags. The one defined response to an out-of-contract request is the framework's `404` — a hard failure surface, not a degraded one — and there is no `429`, no retry hint and no partial response anywhere. Shutdown is equally undegraded: `SIGTERM` and `SIGINT` terminate the process immediately, with no drain, no `server.close()` and no shutdown line, so in-flight exchanges are abandoned at socket level and the kernel releases the port. The one degradation that does occur is inverted and therefore dangerous: a bind failure degrades to a process that exits successfully having served nothing, which is the failure an operator is least likely to notice.

| Resilience area | Status in this system | Deciding evidence |
| --- | --- | --- |
| Fault tolerance mechanisms | Runtime and framework containment only; no application error handling | `server.js:5-6`; `400`, `431`, `404` probe results |
| Disaster recovery procedures | RPO 0, RTO one process start; manual, no policy or runbook in tree | `server.js:1-7`; §5.4.6 |
| Data redundancy approach | Not applicable; no persisted or replicated state | §3.5; no connection or file write in `server.js` |
| Failover configurations | Absent; fixed loopback port blocks both warm standby and remote standby | `server.js:3-4,7`; §5.5.1 A-07, A-08 |
| Service degradation policies | Absent; hard `404` surface, no drain on `SIGTERM`/`SIGINT`, silent false-healthy bind failure | `server.js:7`; observed second instance and signal behaviour |

| Resilience gap | Operator-visible consequence | Mitigation available today |
| --- | --- | --- |
| No bind error handler | A failed start is indistinguishable from a successful one: success line, empty stderr, exit `0` | Inspect the kernel socket table; the startup line proves nothing |
| No graceful shutdown | `SIGTERM`/`SIGINT` abandon in-flight exchanges; no shutdown log line | Restart the process; callers retry at their own discretion |
| No health or readiness endpoint | Liveness only by asserting the two contract bodies | Poll `GET /` and `GET /good-evening` |
| No supervisor or restart policy | A killed or crashed process stays down until a human acts | External supervision, not shipped in the tree |
| No lockfile entry for `express` | Rebuild from a clean host fails `npm ci` | Run `npm install` before starting |
| No per-request logging or metrics | Incidents reconstructable only from the caller's side | Caller-side instrumentation |


### 6.1.5 Core Services Diagrams

Three diagrams record the delivered topology, its scaling ceiling and its failure containment. Each is labelled with its figure number and the sub-section that interprets it.

#### 6.1.5.1 Figure 6.1-1: Service Interaction

The only interaction the system performs is a same-host HTTP exchange with one process. The diagram shows the single boundary, the internal layers, and — as an unconnected legend — the coordination machinery that does not exist.

```mermaid
flowchart TD
    Client["Same-host HTTP client<br/>curl, node fetch, pipeline step"]
    subgraph Svc["Service boundary - one process owning 127.0.0.1:3000"]
        Listener["Listening socket<br/>IPv4 loopback, port 3000"]
        Stack["Node.js HTTP stack<br/>framing validation, keep-alive 5s"]
        subgraph Dispatch["Express dispatch - framework owned"]
            Router{"Router: literal path matches?"}
            RootH["GET / handler<br/>14-byte literal"]
            EveH["GET /good-evening handler<br/>13-byte literal"]
            FinalH["Final handler<br/>HTML 404 page"]
        end
        Boot["Bootstrap constants<br/>hostname and port"]
    end
    Legend["Absent from this service<br/>registry or discovery, load balancer,<br/>broker, datastore, outbound client"]
    Client -->|"HTTP/1.1 GET over TCP"| Listener
    Listener --> Stack
    Stack --> Router
    Router -->|"/ matches"| RootH
    Router -->|"/good-evening matches"| EveH
    Router -->|"no match"| FinalH
    Boot -->|"bind at start-up"| Listener
    RootH -->|"200 text/plain, 14 bytes"| Client
    EveH -->|"200 text/plain, 13 bytes"| Client
    FinalH -->|"404 text/html"| Client
```

Read against §6.1.2, the diagram has one inbound edge direction and no outbound one: every edge terminates in the calling client, and no node represents a dependency the service could call. There is no discovery step — `Boot` supplies a literal address — and no intermediary between `Client` and `Listener`, which is why load balancing cannot be introduced without changing the source constants.

#### 6.1.5.2 Figure 6.1-2: Scalability Architecture

Scaling is confined to one process on one core; the diagram shows the two mechanisms that keep it there — the fixed loopback port and the absence of clustering — and what a second copy actually does.

```mermaid
flowchart TB
    subgraph Host["Single host"]
        subgraph Proc["One Node.js process - the only scaling unit"]
            Boot["Composition root<br/>constants, two routes, listen"]
            Loop["Single-threaded event loop<br/>synchronous handlers"]
            RootH["GET / handler"]
            EveH["GET /good-evening handler"]
        end
        Core["One CPU core<br/>measured ceiling about 5,700 req/s"]
        Port["Fixed address 127.0.0.1:3000<br/>compiled into source"]
        Copy2["Second copy of the service<br/>bind fails, success line, exit 0"]
        Idle["Remaining host cores<br/>no effect on throughput"]
    end
    Offhost["Off-host capacity<br/>blocked by loopback-only bind"]
    Boot --> Loop
    Loop --> RootH
    Loop --> EveH
    Loop -->|"bounded by one core"| Core
    Boot -->|"binds"| Port
    Port -->|"already held"| Copy2
    Idle -.->|"unused by the process"| Core
    Port -.->|"cannot move without a source edit"| Offhost
```

Read against §6.1.3, the ceiling is the `Core` node, not the host: the measured 5,747 requests per second came from one core of a 16-core machine, and the `Copy2` path shows that duplication does not add capacity — it silently produces a process that exits successfully without serving.

#### 6.1.5.3 Figure 6.1-3: Resilience Pattern Implementations

Containment is real but thin. The diagram separates what the runtime and framework contain from the one fault the service could report and reports wrongly, and records the patterns that are absent rather than merely unconfigured.

```mermaid
flowchart TD
    Start["Process start: node server.js"] --> Bind{"Port 3000 free?"}
    Bind -->|"yes"| Up["Listening, success line on stdout"]
    Bind -->|"no"| FalseOk["Success line, empty stderr, exit 0<br/>false healthy signal"]
    Up --> Req["Request arrives"]
    Req --> Framing{"Framing valid?"}
    Framing -->|"no"| P400["Node parser: 400 or 431<br/>connection closed, process survives"]
    Framing -->|"yes"| Match{"Literal path matched?"}
    Match -->|"yes"| OK["200 with the fixed literal"]
    Match -->|"no"| NF["Express final handler: 404 page"]
    OK --> Sig{"SIGTERM or SIGINT?"}
    NF --> Sig
    Sig -->|"received"| Kill["Immediate exit, no drain<br/>kernel releases the socket"]
    Absent["Absent patterns<br/>circuit breaker, retry and backoff,<br/>fallback body, health probe,<br/>supervisor restart, load shedding"]
```

Read against §6.1.4, three of the five faults are contained by layers the repository does not own (`P400`, `NF`, and the unreachable Express `500` path), one is contained only by the operator (`Kill`), and one is misreported (`FalseOk`) — the only fault the process could announce itself, announced as success.


### 6.1.6 References

- `server.js` — the only executable in the tree and the whole service: `hostname`/`port` constants (lines 3-4), the two route handlers (lines 5-6) and the listener with its log-only callback (line 7); established the single component, the fixed loopback boundary and the absence of error or signal handling.
- `package.json` — manifest declaring `express` `^5` as the sole dependency (lines 11-13), the `npm init` placeholder test script (line 7), an absent `main` target (line 5) and no `engines` field; established the dependency range and the missing module interface.
- `package-lock.json` — `lockfileVersion: 3` with a root-only `packages` map (lines 6-11) holding zero resolved dependencies; established that the install is not reproducible and that `npm ci` cannot succeed.
- `README.md` — two lines identifying the repository as "test project for backprop integration. Do not touch!" (line 2); established the fixture intent behind the single-unit architecture.
- `test.blitzyignore.txt` — zero-byte ignore list; established that no repository path is excluded from this analysis.
- `blitzy/documentation/Technical Specifications.md` — tracked 5,761-line design authority written against predecessor commit `835878c`; its `## 6.1 Core Services Architecture` (lines 2243-2613) and its `EADDRINUSE`/exit-`1` claims (lines 283, 394, 495, 892, 999, 1080, 1326) conflict with HEAD behaviour and are reported as a divergence in §6.1.1.
- `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` — delivery record for the current state; appendix E established that `PORT`/`HOST`/`NODE_ENV` are ignored, and its troubleshooting and remaining-work sections established the open lockfile, listener-error-handler and hardening gaps cited in §6.1.3 and §6.1.4.
- `blitzy/documentation/` — folder containing the two Markdown documents above; established that the repository's only non-code artefacts are prose.
- `node_modules/` (resolved install) — 65 top-level packages with `express@5.3.0`, whose `engines` field requires Node.js 18 or newer and whose 28 direct dependencies established the runtime floor and process footprint that §6.1.3 attributes to the framework rather than to the repository.


## 6.2 Database Design

### 6.2.1 Applicability Determination

**Database Design is not applicable to this system.** The repository contains no database, no schema, no persistence layer, no cache and no durable application state of any kind. The entire executable surface is a seven-line CommonJS module (`server.js:1-7`) that registers two `GET` routes and starts one loopback listener; both response bodies are string literals compiled into the process image (`server.js:5-6`), so no query, file read, template render or lookup precedes any response. There is nothing for a schema to describe, nothing to index, nothing to partition, nothing to replicate and nothing to back up.

The finding is not an inference from the size of the code. It rests on four independent checks, all of which returned a negative result:

| Check | Method | Result |
| --- | --- | --- |
| Datastore technology referenced anywhere in product files | Case-insensitive scan of every `*.js`, `*.json`, `*.ts`, `*.mjs`, `*.cjs`, `*.sql`, `*.env`, `*.yml`, `*.yaml`, `*.toml`, `*.ini` file in the tree for driver, ORM, pool, connection-string, DDL, `fs.*`, session, cache and `process.env` tokens | Zero matches |
| Schema, migration or seed artefacts | Whole-tree `find` for `*.sql`, `*.db`, `*.sqlite*`, `*migration*`, `*migrate*`, `schema*`, `*.env*`, `*seed*` | Zero files |
| Installed dependency surface | `npm install` at `HEAD`, then inspection of each of the 65 installed packages | `express@5.3.0` plus 64 HTTP-middleware packages (`router`, `path-to-regexp`, `qs`, `send`, `serve-static`, `etag`, `fresh`, …); no datastore client and no package declaring one |
| Runtime state at serve time | `/proc/<pid>/fd` inspection and a post-request file-mtime sweep against a live instance | 22 descriptors, of which exactly one is a socket bound to `127.0.0.1:3000`; no descriptor refers to a data file; no repository file created or modified while serving |

The design authority tracked in the repository agrees on the conclusion even though it describes an earlier commit. `blitzy/documentation/Technical Specifications.md` (§3.5, line 899) states that "the system has no data tier", and records in its §5.3 decision that "the decision is not 'which store,' but 'no store.'" That document was written against commit `835878c`, when the entry point was a dependency-free `http.createServer`; at `HEAD` (`774f3aa`) commit `3134f2b` has replaced it with Express. The divergence changes the framework, not the data posture: Express is used purely as a server framework, and §3.5 of this specification explains that Express is used purely as a server framework, and the change introduced no storage code — the two bodies remain literals and the only import in the tree is `require('express')` (`server.js:1`).

**What the system does hold.** Two categories of state exist, and neither is a database:

| State | Where it lives | Lifetime |
| --- | --- | --- |
| Two response literals, `Hello, World!\n` (14 bytes) and `Good evening\n` (13 bytes) | Source text in `server.js:5-6`, loaded into the process image | Until the process exits; reproduced identically on restart |
| Route table of two literal paths, plus the `hostname`/`port` constants (`server.js:3-4`) | Express application object in process memory, built during module evaluation | Until the process exits; rebuilt on every boot |
| Durable repository content | The seven tracked files at `HEAD` (`git ls-files`) | Governed by git, not by the application |

**How the required areas are recorded.** Because the prompt's areas have no subject matter here, §6.2.2 to §6.2.5 record each required area explicitly as absent, together with the evidence that establishes the absence and, where one exists, the nearest analogue the system does have. §6.2.6 supplies the data-flow diagram of the actual request path — the one diagram that has content — and states why a database schema diagram and a replication architecture diagram have no entities or nodes to draw.


### 6.2.2 Schema Design

No schema, table, column, key, constraint or stored procedure exists in this system, so none of the traditional schema-design artefacts can be documented. Each required area is recorded below as absent, with the evidence that establishes the absence and, where the system has a functional analogue, a description of that analogue.

At `HEAD` (`774f3aa`) the entry point is the Express rewrite from commit `3134f2b`; the design authority tracked in `blitzy/documentation/Technical Specifications.md` was written against the earlier dependency-free commit `835878c`. Both agree that the system persists nothing; the difference is the framework in the request path, and Express contributes no storage code either — the installed tree is 65 HTTP-middleware packages with no datastore client (§6.2.1).

| Schema-design area | Status in this system | Deciding evidence |
| --- | --- | --- |
| Entity relationships | None — no entity, relation, key or constraint exists | `server.js:1-7`; zero-match scan for DDL and driver tokens |
| Data models and structures | None persisted; three in-memory structures exist (constants, application object, route table) | `server.js:2-6` |
| Indexing strategy | Not applicable; the nearest analogue is the router's two-literal path match | `server.js:5-6`; §6.2.2.3 |
| Partitioning approach | Not applicable; no data set exists to partition | `server.js:1-7`; §6.2.2.4 |
| Replication configuration | None for data; source replication is git's and install regeneration is npm's | `git branch -a`; `package.json:11-13`; §6.2.2.5 |
| Backup architecture | No backup, snapshot or restore procedure; recovery point objective is zero by construction | §6.2.2.6; §6.2.6.1 |

#### 6.2.2.1 Entity Relationships

The repository defines no entity. There is no table, document, collection, row, record or object schema in any file, and the whole-tree scan for DDL keywords (`CREATE TABLE`, `INSERT INTO`, `SELECT … FROM`) and for driver, ORM and connection-string tokens returned no match in any code or configuration file.

What exists instead is a fixed mapping from a path to a byte sequence, held in process memory as the Express route table. It is the only data-bearing structure in the system, it is populated during module evaluation by the two `app.get` calls, and it is immutable once `app.listen` opens the socket.

| Pseudo-entity | Attributes | Key | Persistence |
| --- | --- | --- | --- |
| Route contract (`server.js:5-6`) | HTTP verb `GET`; path `/`; media type `text/plain; charset=utf-8`; body `Hello, World!\n` (14 bytes); weak validator `W/"e-YP3pwjELDUytTauNEmsEOH77ook"` | Path literal | None — rebuilt on every boot |
| Route contract (`server.js:5-6`) | HTTP verb `GET`; path `/good-evening`; media type `text/plain; charset=utf-8`; body `Good evening\n` (13 bytes); weak validator `W/"d-7fFyiNLFhmJrNT+BforqesSHNow"` | Path literal | None — rebuilt on every boot |

There is no relationship between the two rows: the paths are disjoint, neither references the other, and no foreign key, cardinality or join exists — the handlers are structurally identical copies (`server.js:5-6`) with no shared state. The validators listed above are not stored values; Express derives each one from the body at send time, which §3.5.3 and §5.1.3 record as the system's only cache-adjacent mechanism. §6.2.6.2 renders this structure as an entity diagram for completeness, labelled as a compile-time constant rather than a database schema.

#### 6.2.2.2 Data Models and Structures

No application-defined model, DTO, serializer, validator or schema object exists. Every structure the process holds is either a module-scope constant written by hand in `server.js` or an object the framework builds.

| Structure | Owner | Contents | Persistence |
| --- | --- | --- | --- |
| `hostname`, `port` constants | Repository (`server.js:3-4`) | `'127.0.0.1'`, `3000` | Compiled into the process image |
| `express()` application object | Framework, constructed at `server.js:2` | Settings, response helpers, reference to the router | In process memory only |
| Router layer array | Framework, populated by `server.js:5-6` | Two literal path layers and their handler references | In process memory only |
| Request and response objects | Framework, per exchange | Parsed method, path, headers, socket; nothing application-defined attached | Discarded when the exchange completes |
| Response literals | Repository (`server.js:5-6`) | `Hello, World!\n`, `Good evening\n` | Source text in the tracked file |

The structural consequences follow directly. **No type system or validation layer exists**, because the handlers never read the request: `req` is named in both signatures and never dereferenced (`server.js:5-6`), so no field is parsed, coerced or rejected. **No serializer exists**, because both bodies are strings, not objects — `res.send` computes `Content-Length` and appends `charset=utf-8` (`server.js:5-6`). **No untrusted-input path exists**, because the only caller-supplied value that reaches a response is the path echoed by the framework's `404` page, which `escape-html` escapes (§5.1.3). **No mutable state exists** either: every binding in the module is a `const`, so two identical requests at different times are guaranteed identical responses.

#### 6.2.2.3 Indexing Strategy

No index exists, because indexing presupposes a collection to index. The functional analogue is dispatch: Express tests its registered layers in registration order against the request path, and with two literal layers the cost is bounded at two comparisons per request.

| Object | Index or constraint | Enforced by | Evidence |
| --- | --- | --- | --- |
| Path → handler mapping | Ordered linear layer test over two literals | Express router, `path-to-regexp` compiled matchers | `server.js:5-6`; resolved tree |
| Response body → validator | Weak `ETag` derived per response from the body | `etag` module via `res.send` | Observed headers; §3.5.3 |
| Conditional request → `304` | Freshness comparison of `If-None-Match` with the derived validator | `fresh` module | §5.1.3 flow 5 |
| Any other path or non-`GET` verb | No match → framework `404` page | Express final handler | Observed |

Two properties of the analogue matter for planning. **Matching is lenient, not exact**: Express defaults leave `caseSensitive` and `strict` off, so `/Good-Evening` and `/good-evening/` both return the canonical 13 bytes (§5.1.2). **There is no uniqueness constraint of any kind** — no primary key, no unique index, no foreign key, no check constraint — so no integrity rule can be violated and no constraint violation can surface as an error. The router is also the only place where ordering is observable, and because the two paths are disjoint, even that ordering is not observable in behaviour.

#### 6.2.2.4 Partitioning Approach

No partitioning exists, and none is meaningful: the system holds no data set large enough to divide, and the only durable content is seven tracked files totalling 913 bytes of source plus two Markdown documents. The three separations that do exist are structural rather than data-level.

| Partitioning concept | Status | What the system does instead |
| --- | --- | --- |
| Horizontal partitioning or sharding | Absent | Two disjoint routes separate behaviour by path, not data by key |
| Vertical partitioning or column families | Absent | No columns or fields exist to separate |
| Retention-based or time-based partitions | Absent | Nothing is retained, so nothing ages out |
| Tenant or namespace isolation | Absent | One process serves every caller identically; no tenant concept exists |

Two process-level separations are worth recording because they bound deployment. Route separation is total: the two handlers share no state, so neither can influence the other's response. Process separation is the only scaling boundary — one process binds `127.0.0.1:3000`, and because the address is a source constant (`server.js:3-4`), a second process cannot join it (§6.1.3). Neither separation could serve as a partition key, because there is no data to distribute across partitions.

#### 6.2.2.5 Replication Configuration

No data replication exists: no primary/replica pair, no read replica, no leader election, no consensus protocol, no write-ahead log, no change stream and no log shipping. The application opens no connection that could be replicated (`server.js:1-7`), and the process holds no state whose divergence between instances could be observed — two instances serving the same source produce byte-identical responses by construction.

Two mechanisms outside the application are the closest analogues, and both have limits worth stating:

| Mechanism | What it replicates | Limitation |
| --- | --- | --- |
| Git remotes and branches | The source. `main`, `QA-23-nov-branc-vm` and five further remote refs (`origin/QA-24-nov-win-vm`, `origin/QA-branch-19-nov`, `origin/blitzy-b93b6c6c…`, `origin/blitzy-bcbee050…`, `origin/HEAD`) carry the same tree at `HEAD` where they have not diverged | Replication is manual (`git push` / `git pull`), there is no schedule, no verification step and no defined authority on which ref is canonical |
| `npm install` | The dependency tree — 65 packages resolving `express@5.3.0` | Not byte-reproducible: `package.json:11-13` declares the floating range `^5`, the tracked `package-lock.json` records no resolved package and no integrity hash (`package-lock.json:6-11`), and `npm ci` fails with `EUSAGE` (§3.6.2). Two hosts installing on different days can therefore hold different framework code |

The second row is the one operational consequence of this sub-section: the system's "replicas" are Node.js processes started from the same source, and what they diverge on is not data but the resolved framework version, which decides framework-supplied behaviour such as the `404` body and the `Allow` header (§5.1.2).

#### 6.2.2.6 Backup Architecture

There is no backup, snapshot, dump or restore procedure in the repository, and none is required. The recovery point objective is zero by construction: the process writes no file, opens no datastore connection and holds no state beyond its route table, so no accepted request can produce data that a crash would lose. A running instance was verified to create or modify no file in the repository while serving both routes, and `SIGTERM` released the listening socket immediately with no drain or flush step.

| Artefact | Backup mechanism | Restore procedure |
| --- | --- | --- |
| Seven tracked files at `HEAD` (913 bytes of source, two Markdown documents, empty ignore list) | Git; remote `origin` on GitHub; 10 commits across 8 refs | `git clone` of the remote, or checkout of the recorded commit |
| `node_modules` (65 packages, `express@5.3.0`) | None — treated as regenerable rather than backed up | `npm install` against the public registry; `npm ci` cannot be used because the tracked lockfile resolves no dependency (§3.6.2) |
| Process memory (route table, two literals, constants) | None possible | Recreated by starting the process: `node server.js` |
| Application-owned data | None exists — nothing to back up | Not applicable |

The single file the delivery lifecycle ever writes is `package-lock.json`, and npm writes it, not the application: running `npm install` expanded the tracked 247-byte lockfile to 35,424 bytes (854 inserted lines) as an install-time side effect before it was reverted. That write is provisioning, not application behaviour, and it is the only mutation any command in the repository performs on a tracked file.

Accepted capability loss follows from the same facts: a host that loses its filesystem loses nothing the git remote does not hold, and a host that loses `node_modules` recovers with one install. What no backup can preserve is the runtime state of an in-flight exchange — there is none to preserve beyond the socket buffer the kernel discards.



### 6.2.3 Data Management

Data management in this system reduces to one proposition: no data outlives the exchange that produced it. Nothing is migrated, versioned for storage, archived, written to disk or cached. What follows records each required area as absent, and documents the mechanisms that exist in its place — chiefly source versioning in git and the literal-to-socket read path.

| Data-management area | Status in this system | Deciding evidence |
| --- | --- | --- |
| Migration procedures | No schema and no migration tooling; releases change code only | Zero artefacts matching `*migration*`; `git log` |
| Versioning strategy | No data or API version; one package version, never bumped, no tags | `package.json:3`; `git tag -l` returns nothing |
| Archival policies | Nothing retained, so nothing to archive | `server.js:5-6`; no file writes |
| Storage and retrieval mechanisms | Retrieval is a literal read from the process image followed by a socket write | `server.js:5-6`; `/proc/<pid>/fd` probe |
| Caching policies | No application cache and no cache-control headers; weak `ETag` plus `304` revalidation only | Observed headers; §3.5.3 |

#### 6.2.3.1 Migration Procedures

No migration procedure, script, ordering rule, backfill or dual-write exists, because there is no schema to migrate. The whole-tree search for `*migration*`, `*migrate*` and `schema*` artefacts returned nothing, and no migration framework is installed among the 65 packages.

A release of this system therefore performs no data step; it changes source and restarts a process. The complete source-change chronology, which is the only upgrade path there is:

| Commit | Date | Change | Data consequence |
| --- | --- | --- | --- |
| `835878c` | 2026-11-19 | Baseline: 14-line CommonJS module over the built-in `http` module, no dependencies | None |
| `ab02a70`, `8782b83` | 2026-11-27 | Express added to the manifest; `server.js` rewritten to serve `/` and `/good-evening` through Express (15 lines) | None |
| `169280d`, `3134f2b` | 2026-11-30 | The same dependency addition and rewrite replayed on a second branch; `server.js` settles at 7 lines | None |
| `774f3aa` | 2026-11-30 | Merge of pull request #2, bringing the Express version and the documentation into `main` | None |

Upgrade ordering has no data constraint, so the only procedural requirement is provisioning: a host moving to a release that declares `express` must run `npm install` first, because `npm ci` cannot install from the tracked lockfile (`EUSAGE`; `Missing: express@5.3.0 from lock file`) and `require('express')` fails at load if the module is absent (§3.6.2). Rollback is equally data-free: check out the earlier commit, restore the previous `node_modules` if needed, and restart.

#### 6.2.3.2 Versioning Strategy

No storage or interface versioning exists. The response contract carries no version marker — no `/v1` path prefix, no `Accept` negotiation, no version header, and no deprecation path (§5.1.3) — and there is no schema-version table, migration-version table or feature-flag record, because there is no persisted record of any kind.

| Versioning dimension | Status | Evidence |
| --- | --- | --- |
| Package version | `1.0.0`, unchanged since the baseline commit; the `version` field appears only once in the file's history | `package.json:3`; `git log -p -- package.json` |
| Release tags | None — `git tag -l` returns no entries across 10 commits and 8 refs | `git tag -l` |
| Schema or data version | None — no schema exists to version | Zero-match schema sweep |
| API version | None — two unversioned literal paths; the framework `404` is the only response to anything else | `server.js:5-6` |
| Change identification | Git commits only: `774f3aa` is `HEAD` on `QA-23-nov-branc-vm` | `git log -1` |

Version identity therefore lives entirely in git, and the two places it could mislead are worth recording. First, `package.json` reports `1.0.0` for a working tree that has changed in every source file since the version was set, so the manifest version is not a release identifier. Second, the history is not linear: the Express rewrite exists twice, once as `ab02a70`/`8782b83` and once as `169280d`/`3134f2b`, and the merge `774f3aa` collapsed them. The tree at `HEAD` matches `3134f2b` byte for byte in `server.js` (blob `31d8378`), so the merge introduced no source divergence — but a consumer comparing branch tips sees two commits that made the same change.

#### 6.2.3.3 Archival Policies

No archival policy exists, and none can: the system retains nothing beyond a single event-loop turn, so there is no aged data to move to cold storage, no archive tier, no retention window, no legal hold and no purge job.

| Data class | Retention in this system | Archival mechanism |
| --- | --- | --- |
| Response bodies (`Hello, World!\n`, `Good evening\n`) | For the duration of one response write; the strings themselves live in the process image | None — nothing to archive |
| Request data (path, headers, body) | Not retained; `req` is never dereferenced, and no parser middleware is mounted | None — nothing is captured |
| Startup message | Written to stdout once per boot, `Server running at http://127.0.0.1:3000/` | Whatever the launching shell or supervisor does with its output; the application keeps no log file |
| Access or error logs | None exist | None |
| Durable source content | Indefinitely, under git | Git history and 8 refs, governed outside the application |

The only time-bounded state anywhere in the system is protocol-level and lives in the kernel and the framework: each keep-alive connection is held for 5 idle seconds before it is closed, and socket buffers are released when the exchange finishes. Neither is archived, exported or observable after the fact, which is why §6.2.4.4 records the absence of an audit trail as a structural property rather than a missing feature.

#### 6.2.3.4 Data Storage and Retrieval Mechanisms

There is no storage tier. Retrieval is a constant read from the process image followed by a socket write, and the complete path from request to response contains three lookups, none of which touches a datastore:

| Step | Mechanism | I/O performed |
| --- | --- | --- |
| 1. Module resolution | Node's CommonJS loader resolves `require('express')` from `node_modules` at boot | Local file reads at start-up only, never per request |
| 2. Route selection | Express matches the request path against two literal layers | None — in-memory comparison |
| 3. Response production | `res.type('text/plain')` then `res.send(literal)` (`server.js:5-6`) | A write to the accepted socket |

**Empirical confirmation.** Against a live `node server.js` instance on Node.js v22.23.5, the serving process held 22 file descriptors: standard streams, `/dev/null`, `eventpoll` and `io_uring` instances, `eventfd` and pipe pairs, and exactly one socket bound to `127.0.0.1:3000` (inode `773117`, address `0100007F:0BB8`). No descriptor referred to a regular file. A marker-based sweep of the working tree, excluding `.git` and `node_modules`, found no file created or modified while both routes were served; `GET /` returned `200`, `text/plain; charset=utf-8`, 14 bytes and `GET /good-evening` returned `200`, 13 bytes.

**Durable content, by size.** Five non-documentation tracked files hold 991 bytes — `server.js` 367, `package.json` 304, `package-lock.json` 247, `README.md` 73, `test.blitzyignore.txt` 0 — beside the two documentation Markdown files at 35,731 and 579,637 bytes. (The repository's design authority cites 913 bytes for the same five files; that figure describes the five-file set at the predecessor commit `835878c`, where `server.js` was 342 bytes and `package.json` 251. The growth to 991 bytes comes from the Express rewrite, not from any stored data.)

**Writes performed by the delivery.** The application writes nothing. The only command that mutates a tracked file is provisioning: `npm install` rewrote `package-lock.json` from 247 bytes to 35,424 bytes (854 inserted lines) as an install-time side effect. That file records dependency resolution, not application data, and it was reverted after the observation.

#### 6.2.3.5 Caching Policies

No caching policy exists at the application level, and the response path has nothing to cache: both bodies are literals already resident in the process image, so a cache would add a lookup to a path that has no lookup.

| Caching mechanism | Status | Evidence |
| --- | --- | --- |
| In-memory cache, memoization, session store | None — no such structure exists; all module bindings are `const` | `server.js:1-7` |
| Cache client (Redis, Memcached) | None — absent from the manifest and the 65-package install | `package.json:11-13`; resolved tree |
| Weak `ETag` validator | Present on both routes, derived from the body by `res.send`; stable because the bodies are constants | Observed headers |
| `304 Not Modified` revalidation | Supported through `fresh` when the client resends the validator in `If-None-Match` | §5.1.3 flow 5 |
| `Cache-Control`, `Expires`, `Last-Modified` | Absent — the application sets no caching header and `res.send` adds none | Observed headers |
| CDN, reverse proxy, edge cache | None — nothing sits in front of a loopback-only listener | `server.js:3`, `server.js:7` |
| HTTP keep-alive | Connection reuse for 5 idle seconds, which amortizes TCP setup rather than response work | Observed `Keep-Alive: timeout=5` |
| Cache invalidation | Not applicable — validators are derived from the literals, so changing a body changes its validator automatically | Framework behaviour |

The absence of `Cache-Control` is the one policy decision with an external consequence: because no freshness lifetime is declared, an intermediary — none of which can reach a loopback listener — would have no instruction to cache or not to cache, and would fall back to heuristic freshness. For the local test clients this system is built for, revalidation through the `ETag` is the only caching behaviour in play.


### 6.2.4 Compliance Considerations

Compliance obligations attach to stored data. This system stores none: no personal data, no regulated data, no credentials and no business record is collected, written or retained anywhere in the tree, so the controls below have no data to govern. Each area is recorded with its status and the evidence establishing it, because "no control needed" and "control missing" are different findings and only the first applies here.

| Compliance area | Status in this system | Deciding evidence |
| --- | --- | --- |
| Data retention rules | Not applicable — no data is retained beyond one response write | `server.js:5-6`; §6.2.3.3 |
| Backup and fault tolerance policies | No backup policy; fault tolerance delegated to the Node.js parser and Express; recovery is a restart | §6.1.4; §6.2.2.6 |
| Privacy controls | No personal or sensitive data processed; loopback binding is the only exposure control; no TLS, session or cookie mechanism | `server.js:3`; whole-tree scan |
| Audit mechanisms | No audit log, request log, metrics endpoint or persisted record beyond one stdout line per boot | `server.js:7` |
| Access controls | No authentication or authorization; no database user, role or grant exists to constrain | `server.js:1-7` |

#### 6.2.4.1 Data Retention Rules

No retention rule, retention window, deletion job or purge procedure exists, and none is required, because no committed datastore exists in which data could outlive a request. The scope analysis reaches the same conclusion from the requirement side: no data model, schema or datastore is defined because there is no request data to keep.

| Data class | Retention in this system | Basis |
| --- | --- | --- |
| Caller-supplied request data (path, headers, body, address) | Not retained — `req` is never dereferenced and no parser middleware is mounted | `server.js:5-6` |
| Response content | Held in the process image as source text for the life of the process; each response is written and discarded | `server.js:5-6` |
| Derived validators (`ETag`) | Recomputed per response from the body; never stored | `etag` via `res.send` |
| Operational output | One stdout line per boot, not persisted by the application | `server.js:7` |
| Personal, sensitive or regulated data | None processed, in any category | Whole-tree scan for parsing, storage and outbound-call APIs |

One retention-shaped behaviour does exist at the protocol layer: keep-alive connections are held for 5 idle seconds, and the kernel retains socket buffers for that window. Neither constitutes records retention — nothing is readable afterwards, and a process restart discards all of it.

#### 6.2.4.2 Backup and Fault Tolerance Policies

No backup policy exists, because there is nothing to back up: the recovery point objective is zero by construction, and the recovery time objective is the time to start one process against an installed `node_modules` (§6.2.2.6). Fault tolerance is entirely delegated — the Node.js HTTP parser rejects malformed framing, and Express's final handler answers unmatched paths — while the application contributes only statelessness, which makes a restart behaviour-preserving.

| Fault | Contained by | Compliance-relevant consequence |
| --- | --- | --- |
| Malformed request line or oversized header | Node.js parser, before application code | `400` / `431` with `Connection: close`; nothing recorded, because no log exists |
| Unregistered path or non-`GET` verb | Express final handler | `404` page echoing the escaped path; no record created |
| Port already in use | The `app.listen` callback, registered for `error` as well as `listening` | Success line printed and exit `0` — a failed start is indistinguishable from a successful one (§6.1.4) |
| Process kill (`SIGTERM`, `SIGINT`) | Operating system | Immediate exit, socket released, nothing to flush or drain |
| Loss of the working tree | Git remote | Restored by clone plus `npm install` |

The bind-failure row is the one with a compliance reading: an organisation relying on startup output as evidence that the service came up would be recording a false attestation, because that path writes the same success line and returns exit code `0` while serving nothing.

#### 6.2.4.3 Privacy Controls

No privacy control is implemented, and none is needed for the data actually processed: no personal, financial, health or identifier data is collected, stored or transmitted. There is no consent flow, no subject-access path, no erasure mechanism, no data-classification scheme and no encryption at rest, because there is no store to classify or encrypt.

| Privacy control | Status | Evidence |
| --- | --- | --- |
| Personal data collection or storage | None | Whole-tree scan; both bodies are source literals (`server.js:5-6`) |
| Cookies, sessions, identifiers | None — no cookie is set, no session middleware exists, no correlation identifier is generated | Observed response headers; `server.js:1-7` |
| Transport encryption (TLS) | None — plain HTTP/1.1 over loopback; no certificate, no TLS option, no redirect | `server.js:3`, `server.js:7` |
| Network exposure control | IPv4 loopback only; non-loopback and IPv6 loopback connections are refused, and a listener bound to `127.0.0.1` cannot be container-published without a source change | `server.js:3`; §3.6.4 |
| Caller-supplied data reflected into a response | One path only: the framework `404` page, escaped by `escape-html` before it reaches the body | §5.1.3 flow 4 |
| Secrets or credentials in the tree | None — no `.env`, no `process.env` read, no credential library, no API key | Whole-tree scan |

Exposure is bounded by the socket rather than by any application control: because the listener binds `127.0.0.1` and nothing else, a caller must already hold a process on the host to reach either route, and no TLS, authentication or authorization layer stands behind that boundary (§5.1.2, §3.6.7).

#### 6.2.4.4 Audit Mechanisms

No audit mechanism exists. The application emits exactly one line per process start to stdout, `Server running at http://127.0.0.1:3000/` (`server.js:7`), and no per-request record, access log, error log, event trail or tamper-evident store is created anywhere in the tree.

| Audit concern | Status | Evidence |
| --- | --- | --- |
| Who accessed what, and when | Not recorded — no request logging of any kind | `server.js:1-7` |
| Write or change history | Not recorded — the application performs no writes to audit | §6.2.3.4 |
| Configuration change history | Not recorded in the application; source changes are visible only in git | `git log`; no config file exists |
| Error and exception trail | Not recorded — the handlers cannot throw, and no error middleware or logger is installed | `server.js:5-6` |
| Metrics or health endpoint | None — `/metrics`, `/health` and `/ready` all return `404` | Observed |
| Startup evidence | One stdout line per boot, not persisted by the application; not trustworthy as a health signal because a failed bind prints the same line and exits `0` | `server.js:7`; §6.1.4 |

Forensic reconstruction is therefore caller-side. Any record of what the service did exists only in the client that issued the request, which is sufficient for the fixture's purpose — an integration pipeline asserting two byte-exact bodies — and insufficient for any audit obligation. Source-level accountability rests on git: 10 commits across 8 refs, no tags, no signed commits and no hooks.

#### 6.2.4.5 Access Controls

No authentication or authorization exists in the application, so no role, grant, privilege or least-privilege rule can be documented for data access. This is a property of the request path, not an omission in the deployment: both routes are unconditional and public to any caller that can open the socket.

| Access-control layer | Status | Evidence |
| --- | --- | --- |
| Application authentication | None — no credential is read, no header inspected, no token validated | `server.js:5-6` |
| Application authorization | None — both routes return their body to every caller | `server.js:5-6` |
| Database user, role or grant | Not applicable — no database connection, user or privilege exists | Zero-match driver scan; §6.2.2 |
| Storage credential or key management | Not applicable — no credential to issue, rotate or revoke | No `.env`, no `process.env`, no secret store |
| Effective boundary | The IPv4 loopback bind `127.0.0.1:3000`, plus whatever the host OS applies to local processes | `server.js:3`, `server.js:7` |
| Administrative interface | None — no admin route, management port or debug endpoint exists | `server.js:5-6` |

The effective access-control surface is therefore the operating system's, not the application's: any local process that can open a TCP connection to `127.0.0.1:3000` receives both responses, and nothing distinguishes one caller from another. Because the served content is two constants containing no sensitive data, the confidentiality impact of that openness is nil; the availability impact is bounded by the single-listener constraint recorded in §6.1.3, where a second instance cannot bind the port and reports success regardless.


### 6.2.5 Performance Optimization

Performance in this system is a function of one property: the response path performs no I/O. Both bodies are literals in the process image, both handlers are synchronous, and no query, cache lookup, connection acquisition or serialization stands between the request and the socket write. The optimizations below are therefore structural — recorded as what the code does rather than as tuning that was applied — and the required areas that presuppose a datastore are recorded as inapplicable.

| Optimization area | Status in this system | Deciding evidence |
| --- | --- | --- |
| Query optimization patterns | No queries exist; the analogue is a zero-I/O literal read | `server.js:5-6` |
| Caching strategy | No application cache; weak `ETag` with `304` revalidation only | §6.2.3.5 |
| Connection pooling | No datastore pool; HTTP keep-alive reuse for 5 idle seconds is the only pooling behaviour | Observed `Keep-Alive: timeout=5` |
| Read/write splitting | Not applicable — no store to split; every response is a read of an immutable literal | `server.js:5-6` |
| Batch processing approach | None — one request produces one response, synchronously; no queue, scheduler or background work | `server.js:1-7` |

#### 6.2.5.1 Query Optimization Patterns

No query, plan, index scan, join or fetch exists to optimize. The performance-relevant properties of the response path are these:

| Property | Effect on the request path | Evidence |
| --- | --- | --- |
| Bodies are compile-time constants | No lookup, render, serialization or interpolation precedes a response | `server.js:5-6` |
| Handlers are synchronous | A request completes in one event-loop turn with no context switch or await boundary | `server.js:5-6` |
| No body-parsing middleware is mounted | Payload size cannot influence application work, so a large request body adds no processing cost | `server.js:1-7` |
| Route table is fixed at boot | Two literal layers are tested; registration happens before the socket opens | `server.js:2-7` |
| No logging or middleware of the repository's own runs per request | There is no per-request side effect to pay for | `server.js:1-7` |

The observable consequence is the measured envelope recorded in §6.1.3: p50 0.21 ms and p95 0.92 ms sequential service time over 200 requests, and 5,747 requests per second with 10 concurrent keep-alive connections, both on one core. Queueing, not rejection, is the overload behaviour — latency rose to p50 47.79 ms at 10 concurrent sockets, and no `429` path exists. Nothing in those numbers can be improved by database-side work, because no database work occurs.

#### 6.2.5.2 Caching Strategy

No cache is configured, and the path needs none: the bodies are already in the cheapest possible place — the process image — so a cache would insert work into a path that has none. The only caching behaviour in force is HTTP revalidation, which is a framework feature rather than an application policy.

| Layer | Mechanism | Status |
| --- | --- | --- |
| Response content | Literals held in process memory for the life of the process | De facto caching by construction; nothing to invalidate because nothing changes at run time |
| Client-side validation | Weak `ETag` derived from each body, with `304 Not Modified` on `If-None-Match` | Present; validators stable because the bodies are constants |
| Connection reuse | HTTP keep-alive, 5 idle seconds | Present; amortizes TCP setup, not response work |
| Freshness directives | `Cache-Control`, `Expires`, `Last-Modified` | Absent — no caching instruction is sent |
| Shared cache | CDN, reverse proxy, edge cache | Absent — nothing sits in front of a loopback listener |

Cache invalidation has no procedural meaning here: a changed body changes its derived `ETag` automatically, so a redeploy that edits a literal produces a new validator with no purge step.

#### 6.2.5.3 Connection Pooling

No connection pool exists, because the system opens no outbound connection — no datastore, broker, HTTP client or SDK appears anywhere in the tree (§5.1.4). The only pooling-adjacent mechanisms are inbound and belong to the runtime: accepted sockets are reused across requests by HTTP keep-alive for 5 idle seconds, and the listening socket itself is created once by `app.listen` during module evaluation (`server.js:7`).

| Pooling concern | Status | Evidence |
| --- | --- | --- |
| Database connection pool (size, idle timeout, max lifetime) | Not applicable — no database connection exists | Zero-match driver scan |
| Outbound HTTP or RPC connection reuse | Not applicable — no outbound client exists | `server.js:1` is the only import |
| Inbound connection reuse | Keep-alive for 5 idle seconds per connection; one socket per concurrent client | Observed `Keep-Alive: timeout=5` |
| Pool or backlog configuration in source | None — `app.listen` is called with host, port and a callback only; no backlog, timeout or agent option is set | `server.js:7` |
| Resource exhaustion control | None of the application's own; the runtime's header limit and the framework's keep-alive window are the only limits in force | §6.1.4 |

The practical limit is therefore the process's file-descriptor table and the single event loop, not a pool size: §6.1.3 records that the 10-socket benchmark saturated one core at about 5,700 requests per second while the process held 22 descriptors at idle.

#### 6.2.5.4 Read/Write Splitting

No read/write splitting exists, and the concept has no counterpart: there is no primary to write to, no replica to read from, and no statement routing decision to make. Every request resolves to a read of an immutable literal (`server.js:5-6`); the only write in the system is the response body onto the accepted socket, which is a socket operation, not a data write.

| Splitting concern | Status | Evidence |
| --- | --- | --- |
| Read replica routing | Not applicable — no replica and no read query | §6.2.2.5 |
| Write primary and read pool separation | Not applicable — no persistent write occurs anywhere | `server.js:5-6`; `/proc/<pid>/fd` probe |
| Replication lag tolerance | Not applicable — no replicated data exists | §6.2.2.5 |
| Consistency model | Strong by construction: each response is a constant, so no caller can observe a stale or divergent value | `server.js:5-6` |

Because every response is identical for a given path regardless of which process serves it, the system cannot exhibit the inconsistency that splitting is designed to trade against. Load distribution would be the only reason to run more than one process, and the fixed loopback port blocks that without a source change (§6.1.3).

#### 6.2.5.5 Batch Processing Approach

No batch processing exists: there is no queue, no job scheduler, no worker, no background task, no cron-like loop and no aggregation window. Work arrives as one HTTP request and leaves as one HTTP response, handled synchronously inside the framework's dispatch (`server.js:5-6`).

| Batch concern | Status | Evidence |
| --- | --- | --- |
| Queue or job scheduler | None — no broker client, timer, or background loop in the tree | `server.js:1-7` |
| Bulk write or bulk load | None — the application performs no writes | §6.2.3.4 |
| Streaming or chunked transfer of results | None — both bodies are sent whole with a computed `Content-Length` | `server.js:5-6` |
| Request batching by the client | Possible only as sequential requests on one keep-alive connection, each answered independently | Observed keep-alive behaviour |
| Payload handling | Request bodies are never read by application code and produce no work; large bodies are discarded rather than buffered for processing | `server.js:5-6`; §5.1.2 |

For the integration pipeline this system exists to serve, "batch" means issuing the same two assertions repeatedly. That is supported by connection reuse and by the absence of per-request state, not by any batching mechanism the repository provides.


### 6.2.6 Required Diagrams

Three diagrams cover the required set. The data flow diagram has real content — the request path the system actually executes — and is drawn with the persistence tier shown as absent so the absence is visible rather than implied. The schema diagram is rendered as an entity diagram of the only data-bearing structure the process holds, explicitly labelled as a compile-time constant rather than a database schema. The replication diagram shows the two mechanisms that do distribute something (git and npm) and the data-replication mechanisms that do not exist.

#### 6.2.6.1 Figure 6.2-1: Data Flow Diagram — Request Path With No Persistence Tier

Every byte the service emits is either source text or a framework-composed header. The diagram traces that path and records, as a disconnected legend, the tiers that would appear in a persisted design and do not appear here.

```mermaid
flowchart LR
    Client["Same-host HTTP client<br/>curl, node fetch, pipeline step"]
    Sock["Listening socket<br/>127.0.0.1:3000"]
    Parser["Node.js HTTP parser<br/>framing validation"]
    Reject["400 or 431<br/>connection closed"]
    Router{"Router layer<br/>literal path match"}
    H1["GET / handler<br/>res.type then res.send"]
    H2["GET /good-evening handler<br/>res.type then res.send"]
    NF["Final handler<br/>escaped HTML 404"]
    B1["Literal in process image<br/>14-byte greeting body"]
    B2["Literal in process image<br/>13-byte evening body"]
    Wire["Serialised response<br/>status, headers, weak ETag, body"]
    subgraph NoTier["Absent from this path"]
        NoStore["Database, schema or index"]
        NoCache["Cache tier or session store"]
        NoFile["File, object or block storage"]
        NoOut["Outbound data call or queue"]
    end
    Client -->|"HTTP/1.1 GET over TCP"| Sock
    Sock --> Parser
    Parser -->|"malformed"| Reject
    Parser -->|"valid"| Router
    Router -->|"slash matches"| H1
    Router -->|"slash good-evening matches"| H2
    Router -->|"no match"| NF
    H1 --> B1
    H2 --> B2
    B1 --> Wire
    B2 --> Wire
    NF --> Wire
    Reject --> Wire
    Wire -->|"response bytes"| Client
    Wire -.->|"no read and no write occurs"| NoStore
```

Read against §6.2.3.4, the diagram has one direction of data travel and it never leaves the process: `B1` and `B2` are text in `server.js:5-6`, not records fetched from anywhere, so no node in the path can fail on a slow query, a locked table or an unreachable store. The dotted edge is the only connection to the `NoTier` legend, and it denotes the absence of a read or a write rather than a flow.

#### 6.2.6.2 Figure 6.2-2: Schema Diagram — The Route Contract as the Only Data Structure

The repository contains no DDL, no `CREATE TABLE`, no collection definition and no entity class. The structure that does exist is the route table built by two `app.get` calls during module evaluation, plus the two listener constants. It is drawn below at the same granularity an entity diagram would use, so that a reader can see exactly what the system holds and confirm that no key, relationship, index or constraint is missing from it.

```mermaid
erDiagram
    ROUTE_CONTRACT {
        string path "slash or slash good-evening"
        string verb "GET for both rows"
        string media_type "text plain charset utf-8"
        int body_bytes "14 or 13"
        string validator "weak ETag derived per response"
        string origin "server.js lines 5 and 6"
    }
    LISTENER_CONSTANTS {
        string hostname "127.0.0.1"
        int port "3000"
        string origin "server.js lines 3 and 4"
    }
    NO_STORE {
        string tables "none"
        string keys "none"
        string indexes "none"
        string constraints "none"
    }
```

The diagram is deliberately an anti-ERD, and three readings confirm it. **No relationship line exists** between the two entities, because the constants feed the listener and the route table holds no reference to either constant; there is no cardinality to express. **No key attribute exists**, because a path literal is matched by string comparison in the router, not by an indexed lookup on a stored row (§6.2.2.3). **`NO_STORE` has no attributes of its own** — it records the four schema artefacts the whole-tree search failed to find. The rows above the ------------------------------------------------------------------------------------------------------------------------------------------------

#### 6.2.6.3 Figure 6.2-3: Replication Architecture

No data is replicated. What is copied is source, through git, and what is regenerated is the dependency tree, through `npm install`; both mechanisms are manual and neither carries application data. The diagram separates those two from the data-replication mechanisms that would exist in a stored design.

```mermaid
flowchart TB
    subgraph SourceRep["Source replication - Git, manual"]
        Remote["origin on GitHub<br/>main, QA-23-nov-branc-vm, six further refs"]
        Tree["Working tree at HEAD 774f3aa<br/>seven tracked files"]
    end
    subgraph RuntimeRep["Runtime instances - independent processes"]
        Install["npm install<br/>65 packages, express 5.3.0"]
        P1["Process on host A<br/>binds 127.0.0.1:3000"]
        P2["Process on host B<br/>identical source, own socket"]
    end
    subgraph DataRep["Data replication - absent"]
        Standby["Read replica or warm standby"]
        Ship["Log shipping or change stream"]
        Elect["Leader election or consensus"]
    end
    Remote -->|"clone or pull"| Tree
    Tree --> Install
    Install --> P1
    Install --> P2
    P1 -.->|"no data exchanged between instances"| P2
    P1 -.->|"no replica to send to"| Standby
    Standby -.-> Ship
    Ship -.-> Elect
```

Read against §6.2.2.5, the diagram shows why a replica set would be pointless and an instance pair is not: `P1` and `P2` share no state, so there is nothing to synchronize, and each answers from the same literals, so there is nothing to diverge. The one real divergence risk sits in the `Install` node rather than in the data path — because `package.json:11-13` floats `express` at `^5` and the tracked lockfile resolves nothing, two installs can resolve different framework versions, which changes framework-supplied behaviour such as the `404` body and `Allow` header while the two response literals stay identical. The `DataRep` nodes are shaded by their dotted links as mechanisms with no counterpart in this system: no standby, no log shipping and no election exist, and a warm standby on the same host could not take over the fixed loopback port in any case (§6.1.4).


### 6.2.7 References

- `server.js` — the only executable in the tree and the whole request path: `hostname`/`port` constants (lines 3-4), the two literal handlers whose bodies are the system's only data (lines 5-6), and the listener that opens the single socket (line 7); established that no datastore connection, file write or request read occurs.
- `package.json` — manifest declaring `express` `^5` as the sole dependency (lines 11-13), the fixed version `1.0.0` (line 3), the placeholder test script (line 7) and an absent `main` target (line 5); established that no datastore driver, ORM or migration tool is declared and that the floating range is the source of install-time divergence (§6.2.2.5).
- `package-lock.json` — `lockfileVersion: 3` with a root-only `packages` map (lines 6-11) and no `resolved` or `integrity` entries; established that the install records no resolved dependency, that `npm ci` cannot reconstruct it, and that `npm install` rewrote this file from 247 to 35,424 bytes as the only tracked-file write in the delivery lifecycle (§6.2.3.4).
- `README.md` — the two-line fixture statement "test project for backprop integration. Do not touch!" (line 2); established the intent behind a design with no persistence and no schema.
- `test.blitzyignore.txt` — zero-byte file; established that no repository path is excluded from this analysis, and that the repository ships no ignore rules (it is not a `.blitzyignore`).
- `blitzy/documentation/Technical Specifications.md` — the tracked 5,761-line design authority written against predecessor commit `835878c`; its §3.5 states "the system has no data tier" (line 899) and its §5.3 records the "no store" decision (line 2024), which §6.2.1 reconciles with the Express rewrite at `HEAD`.
- `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` — delivery record for the current state; its response-header findings supplied the two weak `ETag` validators cited in §6.2.2.1, and its appendix E established that `PORT`, `HOST` and `NODE_ENV` are ignored, which is why no connection string or datastore address can be injected at run time.
- `blitzy/documentation/` — folder containing the two Markdown documents above; established that the repository's only non-code artefacts are prose, with no schema, seed, migration or configuration file.
- `blitzy/` — folder whose sole child is `blitzy/documentation`; established that the tree has no source subtree in which a data layer could hide.
- Git repository metadata (`git ls-files`, `git log --all`, `git tag -l`, `git branch -a`, blob inspection) — seven tracked files, 10 commits across 8 refs, zero tags, and `server.js` blob `31d8378` identical at `3134f2b` and `774f3aa`; established the source-only change history in §6.2.3.1 and §6.2.3.2 and the manual source replication in §6.2.2.5.
- `node_modules/` (install performed at `HEAD`, then reverted) — 65 packages resolving `express@5.3.0`, all HTTP middleware (`router`, `path-to-regexp`, `qs`, `send`, `serve-static`, `etag`, `fresh`, …); established that no datastore client is installed and that no installed package declares one, and that the runtime footprint at serve time was 22 file descriptors with exactly one listening socket and no data-file descriptor.
- No web sources were consulted for this section: every claim rests on the tracked files, the git history, or a probe executed against the repository at `HEAD`.


## 6.3 Integration Architecture

### 6.3.1 Integration Applicability and Scope

**Integration Architecture is not applicable for this system in the outbound sense**: the process opens no client connection, consumes no third-party API, publishes no event, and holds no credential for any external system. What exists instead is a single *inbound* integration surface — the two-route HTTP contract bound to `127.0.0.1:3000` (`server.js:5-7`) — plus one build-time relationship with the public npm registry that provisions `express` before the process ever starts. Those two relationships are documented here because a consumer pipeline depends on them; every other integration concern named in this section's mandate (authentication, rate limiting, versioning, queues, streams, batch flows, gateways) is genuinely absent, and each is shown absent by evidence rather than by omission.

#### 6.3.1.1 Determination Tests

Each test below was run against the complete checkout — `git ls-files` reports seven tracked files and no code subdirectory — not against a sample.

| Test | Method | Result |
| --- | --- | --- |
| Outbound client in application code | Token sweep of `server.js` for `http.request`, `https`, `fetch`, `axios`, `net`, `dns`, `tls` | Zero matches; the file's only import is `require('express')` (`server.js:1`) |
| Third-party credentials or SDK identifiers | Sweep of all four code/manifest files for `token`, `jwt`, `api key`, `secret`, `bearer`, `oauth`, `password`, `session` | Zero matches (the single `author` hit is `package.json`'s author field); no `.env`, vault or secret-manager client |
| Message broker, queue or stream client | Sweep for `queue`, `broker`, `kafka`, `rabbit`, `amqp`, `mqtt`, `pubsub`, `websocket`, `sse`, `stream` | Zero matches in every file |
| Scheduled, batch or worker execution | Sweep for `cron`, `schedule`, `batch`, `job`, `worker`; review of `package.json` scripts | Zero matches; the only script is the `npm init` placeholder `echo "Error: no test specified" && exit 1` |
| External endpoint named in configuration | Review of configuration surface; `process.env` search | None; host and port are source literals (`server.js:3-4`) and `PORT`/`HOST` are ignored when set |
| Inbox routes (webhooks, callbacks) | Review of the route table | Two `app.get` registrations only (`server.js:5-6`); no `app.post`, `app.use` or `app.all` anywhere |
| Runtime egress | Observation of the running process while serving requests | One listening socket on `127.0.0.1:3000`; handlers never dereference `req`, so no downstream call is reachable |
| Gateway, proxy or ingress tier | File sweep for `nginx`, `apache`, `gateway`, `ingress`, `proxy`; review of the bind address | Zero matches; plain `app.listen` with no proxy in front, and `trust proxy` left at the Express default `false` |

#### 6.3.1.2 Evidence Base

| Artefact | Size | Role in the determination |
| --- | --- | --- |
| `server.js` | 367 bytes, 7 lines | The entire runtime: one import, two route registrations, one listener, one log line — the complete inventory of what can reach another system |
| `package.json` | 304 bytes | Declares `express` `^5` as the only dependency; no `engines`, `type`, `start`, `bin` or `exports` |
| `package-lock.json` | 247 bytes | `lockfileVersion` 3 with a root-only `packages` map: zero resolved third-party entries |
| `README.md` | 73 bytes | Declares the repository a fixture for an integration pipeline and instructs that it not be modified |
| `node_modules/` (untracked) | 65 packages | The resolved tree: `express@5.3.0` plus 64 transitive packages, supplying all framework behaviour |
| `blitzy/documentation/` | 2 Markdown files | Prose only — no code, manifest or configuration |

Live observation of the running service corroborates the static sweep. `GET /` and `GET /good-evening` answer `200` with `Content-Type: text/plain; charset=utf-8` and bodies of exactly 14 and 13 bytes; an unmatched path or a non-`GET` verb answers the framework's `404` HTML page; a conditional request answers `304`; `OPTIONS` answers `Allow: GET, HEAD`; a 5,000,000-byte `POST` is refused in about 7 ms without its body being read. No exchange produced a request to any other host, because no code path can issue one.

#### 6.3.1.3 Required Areas and Their Findings

| Required area | Finding | Documented in |
| --- | --- | --- |
| API design (protocol, auth, authorization, rate limiting, versioning, documentation) | One inbound plaintext HTTP/1.1 contract exists; five of its six facets are unimplemented and default to framework behaviour or to nothing at all | §6.3.2 |
| Message processing (events, queues, streams, batch, error handling) | No application-level messaging of any kind; only the synchronous request/response exchange and framework-internal Node events; error handling is entirely `finalhandler` | §6.3.3 |
| External systems (third-party patterns, legacy interfaces, gateway, service contracts) | No runtime third party, no legacy adapter, no gateway; the contracts that exist are the consumer contract, the npm-registry install contract and the operating-system socket contract | §6.3.4 |
| Diagrams (integration flow, API architecture, message flow, key-flow sequences) | Rendered against the observed topology: a closed loopback boundary with no egress edge | §6.3.5 |

#### 6.3.1.4 Consequences for Introducing Integration

Any outbound integration would be a new architectural capability, not an extension of an existing one. The obstacles are specific and each is visible in the tree.

| Integration capability | Change it would require | Blocking constraint observed today |
| --- | --- | --- |
| Any off-host consumer | Bind a routable interface instead of `127.0.0.1`, or place a proxy in front | Address is a source constant (`server.js:3-4`); no configuration loader exists, so host cannot be overridden at deploy time |
| Outbound call to another service | A client library, timeouts, retries and error translation | No error-handling middleware exists; a rejected promise inside an `async` handler would reach Express 5's default error path with no mapped status |
| Authenticated API use | Verification middleware plus key management | No middleware is mounted (`app.use` count zero), no secret store, no `.env` support |
| Traffic control | A limiter or an upstream gateway | No counters, no request logging, no metrics to base a limit on |
| Versioned contract | Additional route registrations or a mount prefix | Paths are literals (`/`, `/good-evening`) and the consumer contract is asserted byte-for-byte, so a path change breaks the pipeline silently — nothing guards it (no automated test exists) |
| Event or queue integration | A broker client plus an outbox or retry store | No persistence layer, no transaction boundary, no durable storage |
| Reproducible framework pin | A committed lockfile entry and an `engines` floor | The tracked lockfile declares no dependency, so `npm ci` fails, and `^5` floats |

Two further constraints bound any such change: the README instructs that the project not be modified, and the delivered contract is verified by byte-exact comparison (14 bytes for `/`, 13 for `/good-evening`), so a change that alters a body, a status or a media type is a contract break rather than a refinement.


### 6.3.2 API Design

The API is the system's only integration surface. It consists of two `GET` routes registered on one Express application (`server.js:5-6`) behind a plaintext IPv4 loopback listener (`server.js:3-4`, `server.js:7`). Everything an integrator observes beyond the two literal bodies — status codes, media type, validators, method discovery, error pages — is Express 5.3.0 or Node.js HTTP-stack behaviour, because the application mounts no middleware and reads no request data.

#### 6.3.2.1 Protocol Specifications

| Attribute | Value | Source |
| --- | --- | --- |
| Application protocol | HTTP/1.1 over TCP, plaintext — no TLS, no HTTP/2, no WebSocket, no SSE | `app.listen` creates a plain `http` server (`node_modules/express/lib/application.js`, `listen`) |
| Address family and scope | IPv4 loopback `127.0.0.1:3000`; non-loopback and IPv6-loopback connections are refused | `server.js:3-4`, `server.js:7` |
| Connection handling | Keep-alive with `Keep-Alive: timeout=5`; one request per exchange; no pipelining dependence | Observed response headers |
| Request parsing | Method, target and headers only; the request object is never dereferenced, so bodies are discarded unread and query strings and cookies are ignored | `server.js:5-6`; `req.` count is zero |
| Body parsing middleware | None mounted; `express.json`/`raw`/`text`/`urlencoded` are exported by the framework but never used | `node_modules/express/lib/express.js:77-81`; no `app.use` in `server.js` |
| Media type | `text/plain; charset=utf-8`, set explicitly by `res.type('text/plain')` in each handler | `server.js:5-6`; observed |
| Validators | Weak `ETag` per response, derived from the body by the framework default `etag: 'weak'`; conditional `GET` returns `304` with no body | `application.js:95`; observed |
| Compression and CORS | None; no `Accept-Encoding` negotiation and no CORS headers are emitted | Observed headers |

Routing semantics follow the Express defaults, which makes them part of the contract even though the repository never states them: matching is case-insensitive, trailing slashes are not significant, and the query string does not participate in matching. Observed results: `/GOOD-EVENING` → `200`, `/good-evening/` → `200`, `/?a=1` → the body of `/`.

| Method | `/` | `/good-evening` | Any other path |
| --- | --- | --- | --- |
| `GET` | `200`, 14 bytes | `200`, 13 bytes | `404` HTML page |
| `HEAD` | `200`, headers only | `200`, headers only | `404`, headers only |
| `OPTIONS` | `200`, `Allow: GET, HEAD`, plain-text body | `200`, `Allow: GET, HEAD` | `404` |
| `POST`, `PUT`, `DELETE`, `PATCH` | `404` (not `405`) | `404` | `404` |

| Status code | Condition | Produced by |
| --- | --- | --- |
| `200` | Contract paths with `GET`/`HEAD`/`OPTIONS` | Route handler; the `OPTIONS` reply comes from the router |
| `304` | Conditional `GET` whose `If-None-Match` matches the current weak `ETag` | Framework freshness check (`etag`/`fresh`) |
| `400` | Malformed framing — for example `Transfer-Encoding` combined with `Content-Length`, or duplicate `Content-Length` | Node.js HTTP parser, before the application is reached |
| `404` | Unmatched path, or a verb other than `GET`/`HEAD`/`OPTIONS` | Framework `finalhandler` |
| `500` | Not reachable: both handlers are synchronous, single-`res.send` functions that cannot throw | `server.js:5-6` |

Every response carries `X-Powered-By: Express` because the framework enables that setting by default (`application.js:94`); the repository never disables it. `Date`, `Connection: keep-alive` and `Keep-Alive: timeout=5` are added by the Node.js stack. Framework-generated `404` pages additionally carry `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff`.

#### 6.3.2.2 Authentication Methods

No authentication method exists. A caller is identified by nothing, proves nothing, and receives the same bytes as every other caller.

| Mechanism class | Status | Evidence |
| --- | --- | --- |
| HTTP authentication schemes (Basic, Digest, Bearer) | Absent — no `Authorization` header is read; zero matches for `authorization`, `bearer`, `token` in application code | `server.js:1-7`; token sweep |
| API keys or shared secrets | Absent — no key store, no `.env`, no `process.env` read | Whole-tree search |
| JWT / OIDC / OAuth 2.0 | Absent — no identity provider, no discovery URL, no verification library | `package.json` dependency range is `express` only |
| mTLS or client certificates | Absent — the listener is plaintext HTTP, so there is no TLS handshake to authenticate | Plain `http.createServer` via `app.listen` |
| Session or cookie-based identity | Absent — no session store, no cookie parsing used, no `Set-Cookie` emitted | `cookie`/`cookie-signature` are Express transitive packages, never invoked |
| Source-address allow-list | Absent — but the loopback bind restricts reachability to processes on the same host | `server.js:3`, `server.js:7` |

The single effective control is the loopback bind: because nothing authenticates, the address is the trust boundary. Two consequences follow for integrators. First, the consumer must run on the same host; a request from another machine is refused at the TCP layer rather than rejected at the application layer. Second, the unauthenticated surface is enumerable by any local process, and the framework advertises its identity in `X-Powered-By`.

#### 6.3.2.3 Authorization Framework

No authorization framework exists: no roles, no permissions, no policy engine, no per-route access rule, no ownership model. Both routes are public to any caller that can open the socket.

| Authorization concern | Status | Evidence |
| --- | --- | --- |
| Role-based or attribute-based access control | Absent — no principal, role or attribute is ever constructed | `server.js:1-7` |
| Route-level policy enforcement | Absent — the only condition in the request path is path pattern matching | `server.js:5-6` |
| Resource-level permission checks | Not applicable — no resource is owned, read or written | No data tier exists |
| Policy decision or enforcement point | Absent — there is no middleware layer in which one could sit | Zero `app.use` calls |
| Auditing of access decisions | Absent — no request log, no audit sink, no counter | Only `console.log` at `server.js:7`, once per boot |
| Denial semantics | The only denial is the framework `404`; there is no `401` or `403` path in the system | Route table and observed statuses |

Because authorization is uniform, the contract is caller-independent: response bytes cannot vary by identity, so a consumer needs no credential provisioning and no policy negotiation. Any future per-caller behaviour would require the whole chain — identity, policy, enforcement middleware and audit — none of which exists.

#### 6.3.2.4 Rate Limiting Strategy

No rate limiting is implemented at any layer of the application.

| Rate-limiting element | Status | Evidence |
| --- | --- | --- |
| Request counters or token buckets | Absent — no counter, timer or shared store is created | `server.js:1-7` |
| Limiter middleware | Absent — no middleware mount point is used at all | Zero `app.use` calls |
| Limiter response headers (`X-RateLimit-*`, `Retry-After`) | Never emitted | Observed response headers |
| Per-caller or per-connection quotas | Absent — callers are not identified, so quotas have no subject | §6.3.2.2 |
| Back-pressure on large requests | Not implemented — a 5,000,000-byte `POST` was answered `404` in about 7 ms without the body being read; the socket is closed with the body unconsumed | Observed against the running service |
| Protection against request floods | Only the operating system and Node.js socket limits, plus single-threaded event-loop serialisation of the two synchronous handlers | Runtime observation; `server.js:5-6` |

The practical effect is that throughput is bounded by the event loop rather than by policy: each handler does one string send and returns, so the service is cheap per request and unthrottled. Because nothing records request counts, no rate-limit threshold could be derived from existing telemetry — introducing limiting would first require the observability layer that §6.5 records as absent.

#### 6.3.2.5 Versioning Approach

The API is unversioned. Version identity exists only for the npm package (`hello_world` `1.0.0` in `package.json` and `package-lock.json`), and it does not describe the HTTP contract.

| Versioning dimension | Status | Evidence |
| --- | --- | --- |
| URL versioning (`/v1/...`) | Absent — paths are the literals `/` and `/good-evening` | `server.js:5-6`; zero matches for `/v1` |
| Header or media-type versioning | Absent — no custom `Accept` or `Content-Type` negotiation is read or emitted | `res.type('text/plain')` is unconditional |
| Package version as contract version | Present but decoupled — `1.0.0` was never incremented when the surface changed from one catch-all route to two routes between commits `835878c` and `3134f2b` | `package.json:3`; `git log` |
| Deprecation policy or sunset headers | Absent | Whole-tree search |
| Compatibility gate | Effectively byte-exact assertion: 14 bytes for `/`, 13 for `/good-evening`, media type `text/plain` — but no automated test enforces it | Fixture contract; `npm test` exits `1` by design |

For a consumer, the safe reading is that the contract is frozen by its literal bodies rather than by a version number: path, status, media type and body length are the compatibility surface, and a change to any of them is breaking regardless of the package version. Additions that do not touch the two existing routes — a third path, for example — are backward compatible under the current scheme, which is exactly how `/good-evening` was introduced.

#### 6.3.2.6 Documentation Standards

No machine-readable API description exists, and no documentation convention is enforced by tooling.

| Documentation artefact | Status | Location |
| --- | --- | --- |
| OpenAPI / Swagger / RAML / AsyncAPI | Absent — zero matches for `openapi`, `swagger`, `raml`, `api-docs`; no documentation endpoint is served | Whole-tree search |
| Generated reference or doc site | Absent — no generator, no build step, no publish script | `package.json` scripts |
| Normative contract statement | The source itself: `server.js:5-6` defines the paths, media type and bodies; nothing restates them machine-readably | `server.js` |
| Requirement-level specification | Feature `F-001` and requirements `F-001-RQ-001`…`005` with acceptance criteria, recording the fixed response and media type | §2.1.2, §2.2.2 |
| Operational verification procedure | Step-by-step commands asserting status, media type and byte counts — for example `node -e "fetch('http://127.0.0.1:3000/')…"` and `curl -s -D - http://127.0.0.1:3000/` | `blitzy/documentation/Project Guide` |
| Repository-level note | One sentence: the project is a fixture for an integration pipeline and should not be modified | `README.md:2` |

An integrator therefore has two usable sources: the seven lines of `server.js` as the normative definition, and the byte-exact verification commands as the executable acceptance test. Anything the code does not state — the `404` page shape, `HEAD`/`OPTIONS` derivation, case and trailing-slash matching, the `304` path — is framework behaviour pinned only by the installed `express@5.3.0` and the floating `^5` range, so it is documented here rather than guaranteed to a consumer.

#### 6.3.2.7 Consumer-Facing API Contract

| Request | Response | Notes for the consumer |
| --- | --- | --- |
| `GET /` | `200`; `text/plain; charset=utf-8`; 14 bytes `Hello, World!\n`; `ETag: W/"e-YP3pwjELDUytTauNEmsEOH77ook"` | Body includes exactly one trailing newline; assert the byte count, not the trimmed string |
| `GET /good-evening` | `200`; `text/plain; charset=utf-8`; 13 bytes `Good evening\n`; `ETag: W/"d-7FfyiNLFhmJrNT+BforqesSHNow"` | Same framing; distinct body is what proves the two routes are separately addressable |
| `GET` with `If-None-Match` matching the current validator | `304`; `ETag` repeated; no body | Revalidation is safe because bodies are literals, so validators never change |
| `HEAD` on either path | `200`; headers identical to `GET`; no body | Useful for liveness-style probing without transferring the body |
| `OPTIONS` on either path | `200`; `Allow: GET, HEAD`; plain-text `GET, HEAD` | The only method-discovery signal the service offers |
| Any other path or verb | `404`; `text/html` framework page naming the method and escaped path | Treat as contract violation, not as a supported error response |

```bash
curl -sS -D - -o /dev/null http://127.0.0.1:3000/good-evening
curl -sS -H 'If-None-Match: W/"d-7fFyiNLFhmJrNT+BforqesSHNow"' -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3000/good-evening
```

A conforming consumer assertion set is: status `200`, `Content-Type` starting with `text/plain`, and body byte-equality with the reference buffer including the newline. Anything beyond those three assertions tests the framework version rather than this service.


### 6.3.3 Message Processing

The system has no message-processing tier. There is no broker, no queue, no stream pipeline and no scheduled job: a request arrives on a socket, is dispatched synchronously to one of two handlers, and is answered on the same socket. The only messaging that exists is that single HTTP exchange, plus the handful of Node.js lifecycle events the framework itself listens for. Each area below is documented as absent, with the mechanism that would have carried it and the evidence that it does not.

#### 6.3.3.1 Event Processing Patterns

| Pattern class | Status | Evidence |
| --- | --- | --- |
| Application-defined event emission | Absent — `server.js` creates no `EventEmitter`, emits no event and registers no listener of its own | 7-line module: import, construct, constants, two routes, listener, log |
| Event-driven business logic | Absent — no handler is triggered by anything other than an inbound request | `server.js:5-6` |
| Publish/subscribe or fan-out | Absent — one response per request, no subscriber list, no topic | Route table and observed exchanges |
| Webhooks inbound or outbound | Absent — no receiver route and no outbound client | Zero matches for `webhook`; only two `app.get` registrations |
| Runtime lifecycle events | Present, framework-owned: the `listening` and `error` events of the Node HTTP server drive the one startup log line | `node_modules/express/lib/application.js`, `listen` |
| Domain events or CQRS messaging | Absent — no state change exists for an event to describe | No persistence, no mutation path |

One behaviour of the framework-owned lifecycle deserves attention because it governs integration startup. `app.listen` wraps the supplied callback in `once()` and registers it for both `listening` and `error`. On a bind failure — a port already held, for instance — that callback runs and prints `Server running at http://127.0.0.1:3000/`, so a supervisor watching for the readiness line sees success while the process exits `0`. Any consumer that gates on that line must therefore also verify the liveness of the socket.

#### 6.3.3.2 Message Queue Architecture

No message queue architecture exists, at any layer.

| Queue concern | Status | Evidence |
| --- | --- | --- |
| Broker or queue client dependency | Absent — `express` is the only declared dependency, and no `amqp`, `kafka`, `mqtt`, `redis` or `bull` package is installed | `package.json:11-13`; 65-package resolved tree |
| Producer or consumer implementation | Absent — no code path emits or consumes a message | `server.js:1-7` |
| Queue topology (topics, partitions, exchanges, routing keys) | Not applicable — no queue means no topology to define | Whole-tree search |
| Delivery guarantees (at-least-once, ordering, dead-letter) | Not applicable, and unimplementable without durable storage | No datastore in the tree |
| Operational surface (queue depth, consumer lag) | Absent, as is all telemetry | §6.5 records the absence of metrics, traces and request logs |

The consequence is that the system is synchronous end to end: there is no buffering between a caller and a response, so a caller's latency is the handler's execution time — measured in milliseconds for a literal `res.send` — and no message can be replayed, deduplicated or deferred.

#### 6.3.3.3 Stream Processing Design

| Stream concern | Status | Evidence |
| --- | --- | --- |
| Streaming request consumption | Absent — the request object is never dereferenced, so a body is never read, buffered or parsed | `server.js:5-6`; 5,000,000-byte `POST` answered in about 7 ms |
| Streaming response production | Absent — each handler sends one complete literal, so the framework sets `Content-Length` rather than using chunked transfer | Observed `Content-Length: 14` / `13` |
| Server-sent events or WebSocket | Absent — no upgrade handling, no event-stream media type, no push channel | Zero matches for `sse`, `websocket` |
| Transform pipeline or back-pressure control | Absent at application level; only the TCP socket's own flow control applies | No stream API is referenced in `server.js` |
| Windowing, aggregation or watermarking | Not applicable — no stream exists to window | No message-processing code |

The design decision implied by this absence is deliberate rather than unfinished: a fixture asserting two fixed responses needs no payload semantics, so the cheapest correct behaviour is to discard whatever arrives. The observable risk is that unconsumed bodies are closed against the connection rather than drained, which is acceptable for a same-host caller and would need revisiting before any proxy or internet-facing deployment.

#### 6.3.3.4 Batch Processing Flows

| Batch concern | Status | Evidence |
| --- | --- | --- |
| Scheduler or cron registration | Absent — no `cron`, `schedule` or `setInterval` appears anywhere | Token sweep; `server.js:1-7` |
| Worker or job-runner entry point | Absent — the only executable is the server module, and `package.json` declares no `start`/`bin` script | `package.json` scripts; `main` names an absent `index.js` |
| Batch input or output artefacts | Absent — no file reads or writes, no export or import step | No `fs` usage in the tree |
| Idempotency and checkpointing | Not applicable — nothing is processed in bulk | No persistence layer |

The only repeated-execution flow associated with this system lives on the consumer side: the verification procedure issues the same request sequence — 20 sequential and 20 concurrent exchanges asserting byte-stable bodies — and expects identical bytes every time. That determinism is a property of the literal responses, not of any batch scheduler, and it holds because no mutable state is shared between requests.

#### 6.3.3.5 Error Handling Strategy

Error handling is entirely inherited from Node.js and Express; the application defines none.

| Failure condition | Observed outcome | Handled by |
| --- | --- | --- |
| Unmatched path or unsupported verb | `404` HTML page naming the method and the HTML-escaped path, with `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff` | Framework `finalhandler` |
| Malformed request framing (e.g. `Transfer-Encoding` with `Content-Length`, duplicate `Content-Length`) | `400`, connection refused at parse time; the application is never reached | Node.js HTTP parser |
| Oversized or unexpected request body | Body ignored; the route's normal response applies for a contract path, `404` otherwise | No parser is mounted, so no size limit is enforced by the app |
| Handler exception | Not reachable — both handlers are single synchronous `res.send` calls over string literals | `server.js:5-6` |
| Asynchronous rejection inside a route | Not reachable today; Express 5 forwards a rejected promise to the error chain, which has no custom handler, so the default error page would answer | Route definitions; no error middleware |
| Application error middleware (`(err, req, res, next)`) | Absent — no such handler is registered | `server.js` |
| Startup failure (port already bound) | The readiness callback still fires and prints the success line; the process then terminates with status `0`; nothing reaches `stderr` | `app.listen` callback registered for `error` as well as `listening` |
| Loss of the standard streams | Not handled — no `process.on('uncaughtException')`, `unhandledRejection`, `SIGINT` or `SIGTERM` handler exists | Whole-tree search |
| Retry, backoff, circuit breaking, dead-lettering | Absent — there is no downstream call to retry and no queue to dead-letter | §6.3.4 |

| Aspect of the strategy | Consequence for a integrator |
| --- | --- |
| Error bodies are framework pages, not a stable schema | A consumer must not parse `404` bodies; it should branch on the status code and treat unexpected methods or paths as contract violations |
| No `5xx` path exists | Any `5xx` observed by a consumer originates in the framework or the runtime, never in application logic, which narrows diagnosis to startup and framing |
| Startup success is not asserted | A supervisor must probe the socket rather than trust the readiness line, because a bind failure prints the same line as a successful boot |
| No request-level logging | A failed exchange leaves no trace in the service; only the caller's own record exists |

The resulting posture is fail-fast and silent: the process either serves two literal responses or exits, and it reports neither per-request failures nor its own startup failures reliably. That is sufficient for an integration fixture driven by an external assertion harness and insufficient for any consumer that needs error contracts, retries or post-incident evidence.


### 6.3.4 External Systems

Three counterparties sit outside the application module: the caller that consumes the HTTP contract, the public npm registry that provisions `express`, and the operating system that grants the listening socket. Only the first is a runtime interaction, and it is inbound. This sub-section records each relationship, the interface the system replaced, and the dependency tree that makes the contract what it is.

#### 6.3.4.1 Third-Party Integration Patterns

Exactly one integration pattern is present, and it operates before the process starts.

| Pattern | Status | Evidence |
| --- | --- | --- |
| Install-time package resolution from a public registry | Present — `express` `^5` is fetched and resolved to `express@5.3.0` with 64 transitive packages | `package.json:11-13`; 65-package `node_modules` tree |
| Runtime call to a third-party API | Absent — no client library, no outbound socket, no credential | `server.js:1-7`; token sweep in §6.3.1.1 |
| Vendor SDK embedded in the application | Absent — the only import is the web framework itself | `server.js:1` |
| Managed service binding (database, cache, object store, identity) | Absent — no connection string, no host name other than loopback, no SDK | Whole-tree search |
| Telemetry or APM agent export | Absent — no DSN, key, exporter or metrics endpoint | §6.5 |
| Webhook callback to a partner system | Absent — no outbound client and no inbox route | Route table; token sweep |

The pattern's weakness is reproducibility rather than architecture: the tracked `package-lock.json` contains only the root entry, so no resolved version or integrity hash is committed. Consequence observed: `npm ci` fails because the lockfile declares no dependency, `npm install` succeeds because the registry answers, and a later install may resolve a different `5.x`. The behaviour a consumer depends on — case-insensitive matching, the `404` page, the weak `ETag`, the `Allow` header — therefore belongs to whichever Express version was installed, while the manifest expresses only a range.

#### 6.3.4.2 Legacy System Interfaces

The current interface replaced a simpler one, and both are live in the repository's refs, which makes the legacy contract a real integration consideration rather than history.

| Interface attribute | Legacy baseline (`835878c`, branch `main`) | Current interface (`774f3aa`, branch `QA-23-nov-branc-vm`) |
| --- | --- | --- |
| Implementation | `http.createServer(handler)` with a single callback | Express application with two `app.get` registrations |
| Path coverage | Every request target answered identically, including unknown paths | Two literal paths answered; everything else receives the framework `404` |
| Method coverage | Every verb handled by the same callback | `GET`/`HEAD` on the two paths, `OPTIONS` derived, all other verbs `404` |
| Body | `Hello, World!\n`, 14 bytes, `Content-Type: text/plain` | `/` returns the same 14 bytes; `/good-evening` returns 13 bytes |
| Response validators | None emitted | Weak `ETag` per body; `304` on revalidation |
| Error pages | None — no error path existed | Framework HTML `404` with security headers |

| Ref | Commit | Apparent interface |
| --- | --- | --- |
| `main`, `origin/QA-branch-19-nov`, `origin/QA-24-nov-win-vm` | `835878c` | Legacy raw-`http` catch-all, one 14-byte answer for every request |
| `QA-23-nov-branc-vm` (current), `origin/blitzy-b93b6c6c-…` | `774f3aa` | Two-route Express contract |

No translation layer, adapter or anti-corruption layer exists between the two: the change was made in place in `server.js` (14 lines replaced by 7) and paired with the manifest change that added `express` (`169280d`, then `3134f2b`). The integration consequence is precise: the legacy interface was a *superset* answer — any path or verb succeeded — while the current one rejects anything unnamed. A consumer that previously probed an arbitrary path for liveness now receives `404`, so liveness probing against an unnamed path is a silent behavioural break; only `/` or `/good-evening` remain valid probes.

#### 6.3.4.3 API Gateway Configuration

There is no gateway, reverse proxy or ingress in front of the listener, and the configuration in the repository gives none of the hooks such a tier would need.

| Edge concern | Status | Evidence |
| --- | --- | --- |
| Gateway or proxy deployment descriptor | Absent — no `nginx.conf`, no ingress or route resource, no container or platform config in the tree | File sweep |
| Upstream target registration | Absent — the process binds `127.0.0.1:3000` from source literals, so nothing external can be configured without editing code | `server.js:3-4`, `server.js:7` |
| Forwarded-header trust | Disabled by default: `trust proxy` is `false`, so `X-Forwarded-For`/`X-Forwarded-Proto` are ignored and any proxy address would be reported as the client | `node_modules/express/lib/application.js:99` |
| Host or origin validation | Absent — no `Host` allow-list, no CORS headers, no `Origin` inspection | `server.js:1-7`; observed headers |
| TLS termination | Absent — plaintext listener; termination would have to happen upstream, but no upstream exists | Plain `http.createServer` via `app.listen` |
| Edge authentication, rate limiting or WAF | Absent — nothing intercepts a request before the router | No middleware |

The configuration state is coherent for a same-host fixture and blocks any gateway deployment as-is: the bind address is compiled in, the trust-proxy setting is off, and the request-framing behaviour of the listener (duplicate `Host` and absolute-form targets accepted, `TE` combined with `Content-Length` rejected) was never assessed for a proxied path. Adding an edge tier therefore requires a source change, a trust-proxy decision and a framing re-assessment — not merely a configuration file.

#### 6.3.4.4 External Service Contracts

| Counterparty | Contract | Enforced by | Failure mode if broken |
| --- | --- | --- | --- |
| Same-host consumer | `GET /` → `200`, `text/plain`, 14 bytes; `GET /good-evening` → `200`, `text/plain`, 13 bytes; other paths and verbs → `404` | Nothing in the repository: no automated test, `npm test` exits `1` by design | Contract drift is silent; a trimmed body or a dropped `res.type` would still return `200` |
| Public npm registry | Anonymous HTTPS read of package metadata and tarballs for `express` `^5` and its 64 dependencies | npm's own resolution at install time; no committed integrity hash | Install fails without registry access; a running process is unaffected |
| Node.js runtime | `express@5.3.0` requires Node `>= 18`; CommonJS resolution of `node_modules` | The framework's `engines` field at `require` time; the manifest declares no floor | An unsupported runtime fails at the first `require`, before any listener exists |
| Operating system kernel | One listening IPv4 TCP socket on port `3000`, released on exit | The kernel's bind call; no `error` handler is attached, so a conflict is not surfaced | On a held port the startup line still prints and the process exits `0` — a false success |
| Consumer-side assertion harness | Byte-exact bodies including the single trailing newline; media type prefix `text/plain` | The harness itself, as documented in the verification procedure | A framework upgrade that changes framing surfaces only as a harness failure, which is the sole regression signal available |

Two contracts are worth stating explicitly for an integrator. First, the consumer contract is asserted *externally*: the service has no self-check, so its only guarantee is that the last verification run passed. Second, the registry contract is the sole supply-chain boundary — there are no credentials to leak, no token to rotate and no third party to notify, but also no committed artefact that proves what was installed.

#### 6.3.4.5 External Dependency Inventory

| Component | Version | Role in the delivered behaviour | Risk carried |
| --- | --- | --- | --- |
| `express` | `5.3.0`, resolved from the `^5` range | Application object, router, `res.type`/`res.send`, settings defaults (`etag: weak`, `x-powered-by` enabled, non-strict and case-insensitive matching), `app.listen` | Floating range with no lockfile entry: the installed version is the contract but is not pinned |
| `router`, `path-to-regexp` | Transitive to Express 5.3.0 | Path compilation and dispatch for the two literal routes; `HEAD` and `OPTIONS` derivation | Matching semantics live here; a 5.x change would alter the accepted path set |
| `finalhandler` | Transitive | Builds the `404` page and its `Content-Security-Policy` / `nosniff` headers | The error contract is framework text, not an application schema |
| `etag`, `fresh` | Transitive | Weak validator generation and the `304` revalidation path | Validators appear in the contract although the repository never sets them |
| `body-parser`, `cookie`, `cookie-signature`, `serve-static`, `send` | Transitive | Installed but never invoked — no body parsing, cookie handling or static serving is mounted | Unused code in the image increases install surface without adding behaviour |
| `debug` | Transitive (`4.4.x`) | Never invoked by application code; reads the `DEBUG` environment variable but produces no output for this service | Environment variable with no effect on behaviour |
| Node.js runtime | Observed `v22.23.5`; framework floor `>= 18` | HTTP/1.1 parsing, socket lifecycle, keep-alive, the `listening`/`error` events behind the startup line | No `engines` field means the supported floor is unstated in the manifest |
| npm (toolchain) | Observed `11.21.3`; lockfile format 3 | Provisioning only; `npm ci` fails against the tracked lockfile | Install path not reproducible from the committed tree |

No `devDependencies`, `peerDependencies` or `optionalDependencies` exist, and no package other than `express` is declared. The complete runtime dependency surface is therefore one declared range, one resolved framework, and 64 transitive packages — every one of which is exercised by Express's own dispatch rather than by application code, so the dependency inventory and the framework version are the same fact.


### 6.3.5 Integration Diagrams

The diagrams below render the integration topology as observed: a closed loopback boundary, one inbound protocol edge, and no egress edge of any kind. The only dashed relationship is the install-time pull from the public registry.

#### 6.3.5.1 Integration Flow Diagram

```mermaid
flowchart LR
    subgraph HostBoundary["Single host boundary - loopback only"]
        Consumer["Consumer process on the same host"]
        subgraph NodeProcess["Node.js process started by node server.js"]
            Boot["Module load<br/>require express"]
            Listener["app.listen<br/>127.0.0.1:3000"]
            Router["Express router<br/>two literal GET layers"]
            Handlers["Two route handlers<br/>res.type then res.send"]
            Final["Framework finalhandler<br/>HTML 404 page"]
            Boot --> Listener
            Listener --> Router
            Router -->|"slash matches"| Handlers
            Router -->|"slash good-evening matches"| Handlers
            Router -->|"no layer matches"| Final
            Handlers -->|"200 text/plain 14 or 13 bytes"| Listener
            Final -->|"404 text/html"| Listener
        end
        Consumer -->|"HTTP 1.1 GET over loopback"| Listener
        Listener -->|"response bytes"| Consumer
    end
    Registry["Public npm registry"]
    Modules["node_modules on disk<br/>express 5.3.0 plus 64 packages"]
    Registry -.->|"install time only"| Modules
    Modules -.->|"require at process start"| Boot
```

The topology has no outbound edge, so the diagram is complete with two counterparties: the same-host consumer at runtime and the registry at install time. Everything a consumer can reach is inside the host boundary.

#### 6.3.5.2 API Architecture Diagram

```mermaid
flowchart TD
    Socket["TCP listener on 127.0.0.1 port 3000<br/>HTTP 1.1 parser and keep-alive 5s"]
    Parse["Framing validation<br/>400 on malformed messages"]
    Settings["Express application settings<br/>weak ETag enabled, x-powered-by enabled,<br/>trust proxy false"]
    Router["Router over two literal paths<br/>case-insensitive and non-strict"]
    Derive["Method derivation<br/>HEAD mirrors GET, OPTIONS advertises Allow"]
    RootH["GET slash handler<br/>literal 14 bytes"]
    EveH["GET slash good-evening handler<br/>literal 13 bytes"]
    Final["finalhandler<br/>HTML 404 with nosniff and CSP"]
    Out["Serialised response<br/>status, headers, body"]
    Socket --> Parse
    Parse -->|"valid request"| Settings
    Settings --> Router
    Router --> Derive
    Derive -->|"path slash"| RootH
    Derive -->|"path slash good-evening"| EveH
    Router -->|"unmatched path or verb"| Final
    RootH --> Out
    EveH --> Out
    Final --> Out
    Out --> Socket
```

Three ownership zones are visible: the socket and framing layer belong to Node.js, the application object with its settings, router, method derivation and final handler belong to Express 5.3.0, and only the two literal bodies belong to the repository. That distribution explains why header values such as `X-Powered-By`, `ETag` and `Allow` appear in the contract without appearing in `server.js`.

#### 6.3.5.3 Message Flow Diagram

The system carries one message pattern: a synchronous request/response exchange with no intermediate buffer. The diagram traces the decision path a single message takes and shows where each observable status originates.

```mermaid
flowchart TD
    Start["Request message<br/>method, target, headers"] --> Valid{"Framing valid?"}
    Valid -->|"no"| Bad["400 from the Node parser<br/>application never runs"]
    Valid -->|"yes"| Match{"Target matches a literal path?"}
    Match -->|"no"| Nf["404 HTML page from finalhandler"]
    Match -->|"yes"| Verb{"Method is GET, HEAD or OPTIONS?"}
    Verb -->|"OPTIONS"| Opt["200 with Allow GET, HEAD"]
    Verb -->|"GET or HEAD"| Emit["Handler emits literal body"]
    Verb -->|"other verb"| Nf
    Emit --> Fresh{"If-None-Match matches the weak ETag?"}
    Fresh -->|"yes"| NotMod["304 with ETag and no body"]
    Fresh -->|"no"| Ok["200 text/plain with body"]
    Ok --> Pool["Connection returned to keep-alive pool"]
    NotMod --> Pool
    Opt --> Pool
    Nf --> Pool
    Bad --> Pool
```

No step in this path is asynchronous relative to the request: there is no queue to enqueue on, no worker to hand off to, and no downstream message to await. The only state consulted is the router's static table and the body-derived validator, so a message's outcome is a pure function of its method, target and `If-None-Match` value.

#### 6.3.5.4 Key-Flow Sequence Diagrams

**Flow A — consumer onboarding and contract verification.** The sequence an integrator executes, including the revalidation branch and the unmatched-path branch.

```mermaid
sequenceDiagram
    autonumber
    participant C as Consumer process
    participant L as Listener 127.0.0.1 3000
    participant R as Express router
    participant H as Route handler
    participant S as res.send freshness check
    participant F as finalhandler
    C->>L: GET / over HTTP 1.1
    L->>R: parsed method and target
    R->>H: dispatch slash
    H->>S: text/plain body of 14 bytes
    S-->>L: 200 with weak ETag
    L-->>C: response, connection kept alive 5s
    C->>L: GET /good-evening
    L->>R: parsed method and target
    R->>H: dispatch slash good-evening
    H->>S: text/plain body of 13 bytes
    S-->>L: 200 with weak ETag
    L-->>C: response
    C->>L: GET / with If-None-Match
    L->>R: parsed method and target
    R->>H: dispatch slash
    H->>S: text/plain body of 14 bytes
    S-->>L: 304 with ETag and no body
    L-->>C: 304 Not Modified
    C->>L: GET /unknown-path
    L->>R: parsed method and target
    R->>F: no layer matched
    F-->>L: 404 HTML page with security headers
    L-->>C: 404 Not Found
```

**Flow B — provisioning, boot and bind.** The install-time integration and the startup handshake, including the bind-failure branch that reports success.

```mermaid
sequenceDiagram
    autonumber
    participant Ops as Operator or supervisor
    participant Npm as npm client
    participant Reg as Public npm registry
    participant Proc as node server.js
    participant OS as Operating system kernel
    Ops->>Npm: npm install
    Npm->>Reg: resolve express caret 5
    Reg-->>Npm: package metadata and tarballs
    Npm-->>Ops: 65 packages written to node_modules
    Note over Npm,Ops: the tracked lockfile still declares no dependency
    Ops->>Proc: node server.js
    Proc->>Proc: require express and construct the application
    Proc->>Proc: register the two GET routes
    Proc->>OS: bind 127.0.0.1 port 3000
    alt port available
        OS-->>Proc: listening event
        Proc-->>Ops: startup line on stdout, nothing on stderr
    else port already held
        OS-->>Proc: error event
        Proc-->>Ops: same startup line, then exit status 0
    end
    Ops->>Proc: probe GET / and GET /good-evening
    Proc-->>Ops: 200 text/plain, 14 and 13 bytes
```

Flow B carries the one integration hazard in the system: because `app.listen` registers the supplied callback for the `error` event as well as `listening`, the "port already held" branch prints the same readiness line as a successful boot. A supervisor must probe the socket — as the last two steps show — rather than trust stdout.


### 6.3.6 References

- `server.js` — the entire runtime integration surface: `require('express')` (`:1`), the loopback address and port constants (`:3-4`), the two fixed `text/plain` route handlers (`:5-6`), and the plaintext `app.listen` plus startup log (`:7`)
- `package.json` — package identity `hello_world` `1.0.0`, the single dependency range `express: ^5`, the placeholder `test` script that exits `1`, and the absence of `engines`, `type`, `start` and `bin`
- `package-lock.json` — `lockfileVersion` 3 with a root-only `packages` map, establishing that no dependency version or integrity hash is committed
- `README.md` — the fixture statement ("test project for backprop integration. Do not touch!"), which bounds any change to the integration surface
- `node_modules/express/lib/application.js` — `listen` creating a plain `http` server with the callback registered for both `listening` and `error`, and the default settings block (`x-powered-by` enabled, `etag: 'weak'`, `query parser: 'simple'`, `trust proxy: false`, non-strict and case-insensitive matching)
- `node_modules/express/lib/express.js` — `body-parser` exported as `express.json`/`raw`/`text`/`urlencoded` yet never mounted by the application, proving no request body is parsed
- `node_modules/express/package.json` — `express` version `5.3.0` and its `engines` floor of Node `>= 18`, with the 64 transitive dependencies
- `blitzy/documentation/` — the two prose artefacts that record the contract and its verification: `Technical Specifications.md` (requirements `F-001-RQ-001`…`005` and the interface record) and `Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` (byte-exact verification commands, framework-default behaviours, and the open items covering the unguarded contract, the floating dependency and the false-success startup)
- `test.blitzyignore.txt` — a 0-byte file, confirming no ignore directive governs the tree
- Repository git history — commits `835878c` (legacy raw-`http` catch-all interface on `main` and the two `QA-*` branches), `169280d` (dependency declaration), `3134f2b` (two-route Express interface), `774f3aa` (current branch head), and the diff between `835878c` and `HEAD` for `server.js` and `package.json`
- Live observation of `node server.js` under Node.js `v22.23.5` — status codes, headers, weak `ETag` values, `Allow: GET, HEAD`, `304` revalidation, case-insensitive and trailing-slash matching, ignored query strings, and an unread 5,000,000-byte body answered in about 7 ms
- [web] No external web source was consulted; every finding derives from the repository and its runtime.


## 6.4 Security Architecture

### 6.4.1 Authentication Framework

**Detailed Security Architecture is not applicable for this system.** Nothing in the delivered code authenticates, authorizes, encrypts, or audits: `server.js` registers two `GET` routes whose handlers ignore the request argument and answer string literals (`server.js:5-6`), a plaintext listener is bound to `127.0.0.1:3000` (`server.js:3-4`, `server.js:7`), and the tree holds no credential, key, certificate, policy file, or session store. The repository states its own role — "test project for backprop integration. Do not touch!" (`README.md:2`) — and section 1.3 records authentication, authorization, and sessions as out of scope.

Two qualifications make the determination precise rather than dismissive. First, the system is no longer dependency-free: `package.json:11-13` declares `express` `^5`, 65 packages resolve at install time, and the framework — not the seven-line application — now supplies every observable header, the `404` path, and the routing decision. That framework surface is where the real security considerations sit, and they are enumerated below as standard practices that are either met or knowingly unmet. Second, the earlier sections of this specification describe the predecessor baseline at commit `835878c` (a dependency-free `http` module answering every path with one 14-byte body); at HEAD `774f3aa` the same file requires `express` and serves two routes. Where the two accounts differ, both are reported here and the HEAD behaviour is the one documented.

Determination of applicability rests on four tests, each run against this checkout:

| Applicability test | What a designed security architecture requires | Result at HEAD | Deciding evidence |
| --- | --- | --- | --- |
| Protected asset | Something whose disclosure, alteration, or misuse would matter | Two literal bodies and one startup line; no data, user, tenant, or privileged operation | `server.js:5-7`; 14- and 13-byte responses |
| Decision point | A place where identity or authority could be evaluated | None: neither handler dereferences `req`, and no middleware is mounted (`app.use` count zero) | `server.js:1-7` |
| Trust boundary | A channel that leaves the host | None: loopback-only bind; a connection to the host address `10.11.0.25:3000` was refused (curl exit 7) | `server.js:3`, `server.js:7`; probe |
| Change posture | An expectation that the security surface will grow | Frozen by instruction, unenforced by tooling | `README.md:2`; no hook, branch rule, or CI file in the tree |

#### 6.4.1.1 Applicability Determination and Whole-System Control Matrix

The four tests are decided by the code, not by policy. A protected asset would need data or capability; the response is composed from two literals (`server.js:5-6`) and the process stores nothing. A decision point would need a value from the request; `req.` appears zero times in the file, so no header, cookie, path, query, or socket attribute is available to a check even if one were written. The only boundary is network placement — the loopback address literal at `server.js:3` — and that boundary is decided by the kernel before any request is parsed. The absent controls are therefore a consequence of the design and of the freeze instruction, not an oversight awaiting a patch.

| Security domain | Control in this system | Evidence | Residual exposure |
| --- | --- | --- | --- |
| Reachability | Loopback bind `127.0.0.1:3000`; off-host connections refused | `server.js:3-4`, `server.js:7`; curl exit 7 to `10.11.0.25:3000` | Any process on the host, under any local user, is admitted (constraint C-02) |
| Authentication | Absent; no header, cookie, or client certificate is read | `req` never dereferenced; `GET /admin` with `Authorization: Bearer …` and `Cookie: session=abc123` answered identically to an anonymous request | No caller can be named, so none can be refused at the application layer |
| Authorization | Absent; two unauthenticated routes and no policy layer | `server.js:5-6`; zero `app.use` registrations | Both routes are all-or-nothing for every local caller |
| Transport security | Absent; plaintext HTTP/1.1, no TLS listener | `app.listen` creates a plain `http` server; TLS handshake to the port failed `wrong version number` (exit 35) | Cleartext on loopback; a same-host observer can read every exchange |
| Session and token state | Absent; fully stateless, no `Set-Cookie`, no store | Response header dump of `GET /`; no session or cookie call in `server.js` | No expiry, revocation, or replay surface exists — and none is needed |
| Input trust | Application reads no request data; no body parser mounted | `server.js:5-6`; no `express.json()`/`urlencoded()` call; 1,000,000-byte `POST` answered `404` after the full upload | No injection or deserialization sink in application code, but no body-size limit either |
| Secret material | None exists in the tree | Seven tracked files; no `.env`, key, or certificate; `process.env` never read by application code | Nothing to rotate, leak, or scan for |
| Supply chain | 65 packages resolved at install; the resolved tree is absent from the lockfile | `package.json:11-13`; `npm ci` fails `EUSAGE` with 65 `Missing:` lines; `package-lock.json` holds only the root entry | Unpinned, unverifiable dependency graph; the framework is now the largest attack surface |
| Framework fingerprint | `X-Powered-By: Express` on every response, including `200`, `404`, and `OPTIONS` | Observed header dump; `x-powered-by` enabled by default at `node_modules/express/lib/application.js:94` | Version-agnostic disclosure that the repository never disables |
| Audit trail | None; one `console.log` at bind time | `server.js:7`; stdout held only the readiness line after every probe | No record of any request exists to reconstruct |
| Output encoding | Fixed `text/plain` bodies; the framework `404` page HTML-escapes the reflected path | `server.js:5-6`; `GET /%3Cscript%3E…` echoed as `<pre>Cannot GET /%3Cscript%3E…</pre>` | No active content is served, so no XSS or clickjacking surface in the responses themselves |

What replaces a bespoke architecture is a short list of standard practices. Only the first three are properties of the repository; the remainder are obligations the fixture pushes onto its host, its operator, and the consuming pipeline, and four of them are visibly unmet at HEAD.

| Standard practice | Discharged by | How it is satisfied or missed | Gap |
| --- | --- | --- | --- |
| Least exposure | Repository | Two routes bound to loopback; no routable interface, proxy, or TLS terminator to configure | None |
| No secrets in source control | Repository | No credential, key, token, or certificate in the seven tracked files | None |
| Minimize attack surface | Repository | Two handlers, no middleware, no body parsing, no static serving (`/server.js` and `/package.json` both `404`), no dynamic evaluation | Framework defaults remain enabled |
| Suppress fingerprinting | Repository | `X-Powered-By: Express` still emitted; no `app.disable('x-powered-by')` call | Missed |
| Defensive response headers | Repository | Only the framework `404` and `OPTIONS` carry `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff`; `200` responses carry neither, and no HSTS, `X-Frame-Options`, or `Referrer-Policy` appears anywhere | Missed on success responses |
| Reproducible dependency pinning | Repository | `^5` floats and the lockfile records no dependency; `npm ci` fails while `npm install` succeeds | Missed |
| Advisory scanning | Repository | `npm audit --json` reports `vulnerabilities: {}` with `metadata.dependencies.total` of `0` — it audits an empty graph, not the 65 installed packages | Missed (vacuous clean result) |
| Runtime patch currency | Operator | `package.json` declares no `engines`; `express@5.3.0` requires Node `>= 18`; the observed runtime is `v22.23.5` | Outside the repository |
| Host-level access control | Operator | OS accounts and socket permissions decide which local user may open `127.0.0.1:3000`; the application asks for no identity | Outside the repository |
| Change control | Process | `README.md:2` discourages modification; no hook, branch protection, or pipeline check exists inside the repository (constraint C-09) | Enforcement absent |

The loopback determination can be reproduced in two commands, and the contrast is the whole of the system's access control:

```bash
curl -sS -o /dev/null -w '%{http_code}\n' http://10.11.0.25:3000/   # refused: curl exit 7
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3000/    # 200
```

#### 6.4.1.2 Identity Management

No identity is established, stored, or propagated. Each handler receives the runtime's `(req, res)` pair and touches only `res` (`server.js:5-6`), so every attribute an identity check would inspect is discarded before the application sees it. The two identity-shaped packages that ship with the framework — `cookie@0.7.2` and `cookie-signature@1.2.2` — are present as transitive dependencies and never invoked: no cookie parser is mounted, so no signed or plain cookie is ever read.

| Identity artifact | Accepted | Evidence | Note |
| --- | --- | --- | --- |
| Credential header | No | `GET /admin` with `Authorization: Bearer not-a-real-token` returned the framework `404`, byte-for-byte the same as the anonymous request | No parser, no verifier, no failure path |
| Cookie or session identifier | No | `Cookie: session=abc123` ignored; no `Set-Cookie` in any response | Nothing is issued, so nothing can be presented meaningfully |
| Client network address | No | `req.socket.remoteAddress` never read; `trust proxy` left `false` at `application.js:99` | The peer address is available to the runtime but not consumed |
| Forwarded identity headers | No | `X-Forwarded-For: 10.0.0.9` changed nothing, because `trust proxy` is disabled and no header is read regardless | Header spoofing has no effect — no header is trusted |
| Mutual TLS client certificate | No | `app.listen` creates a plain `http` server; TLS handshake to the port failed `wrong version number` | No certificate request is possible |
| Directory, OAuth, or OIDC provider | No | No identity SDK among the 65 resolved packages; no outbound client in the tree | There is no federation surface |

The practical consequence is that the process cannot distinguish two callers even in principle. A request from an unprivileged local process and one from a privileged local process are answered identically, and the only identity present in the exchange is the operating-system identity the kernel associates with the connecting socket — which the application never asks for. Section 5.4.4 records the same finding from the cross-cutting angle.

#### 6.4.1.3 Multi-Factor Authentication

Multi-factor authentication is not implemented, and no single factor exists to multiply. The concept requires at least two independent verification classes before a protected operation proceeds; this system has no verification step, no protected operation, and no challenge branch, because both handlers answer unconditionally `200` on a match (`server.js:5-6`) and the router's only other outcome is a `404`.

| Factor class | Implemented | Evidence | If it were added |
| --- | --- | --- | --- |
| Something the caller knows (password, PIN) | No | No credential input is read; `req` never dereferenced; no form or authentication route exists | Would need a credential store and a comparison — neither exists |
| Something the caller has (OTP device, hardware key) | No | No second-factor library in the resolved tree, no outbound call, no clock or counter state | Would need state and sequencing the stateless design has no room for |
| Something the caller is (biometric) | No | No such dependency, device, or interface | Out of reach of a seven-line fixture |
| Network position as an implicit factor | Not a factor | Any local process reaches the listener; the bind is `127.0.0.1` (`server.js:3`) | Loopback restricts which hosts can call, not which callers |
| Step-up or challenge path | No | The single response is unconditional; no second status code is reachable from a matched route | A challenge would be the first branch in the repository |

The loopback bind is sometimes mistaken for a second factor. It is not one: it constrains the set of hosts that can open the socket, but every process on the host — including an unprivileged one — passes that constraint without proving anything.

#### 6.4.1.4 Session Management

The system is stateless in the strict sense: no session is created, tracked, expired, or destroyed, and no state survives a single request. Every binding in the module is a `const` (`server.js:1-4`), so no in-process store exists, and the observed response header set contains no `Set-Cookie` and no cache or session directive.

| Session function | Present | Evidence | Consequence |
| --- | --- | --- | --- |
| Session creation and identifier issuance | No | No `Set-Cookie` in any observed response; the only application-set header is `res.type('text/plain')` | There is no handle a caller could present |
| Session store | No | No datastore, cache, or in-memory collection; all bindings `const` | No store to protect, expire, or clean |
| Idle and absolute timeout | No | No timers in the module; the only expiry mechanism is Node's `keepAliveTimeout` of 5000 ms | No session lifetime to enforce |
| Logout or invalidation | No | No route dispatches a session operation; paths are literals | Nothing to invalidate |
| Fixation and replay resistance | Not applicable | No identifier exists | No session token to fixate or replay |
| Connection reuse | Yes, transport-level only | `Keep-Alive: timeout=5` advertised and observed on every response | Reuse is a TCP property: no state is carried across requests |
| Cache revalidation | Yes, framework-derived | Weak `ETag` per body (`W/"e-YP3pwjELDUytTauNEmsEOH77ook"` for `/`); `If-None-Match` returns `304` | Stateless and content-derived, so it conveys no authority |

Because the response depends on no prior request, a restart is invisible to callers and any surviving connection carries no authority — which is why section 6.1.3 can treat restart as unconstrained recovery. The runtime does hold the connection open between requests within the keep-alive window, and it bounds a slow or stalled exchange by its own defaults: `headersTimeout` 60000 ms and `requestTimeout` 300000 ms, both measured on the running process and neither set by the application.

#### 6.4.1.5 Token Handling

No token is issued, validated, refreshed, or introspected. The system has no token format, no signing key, no claim set, and no clock, so the entire token lifecycle is absent rather than degraded. A bearer token in the `Authorization` header changed nothing in the response, and no `WWW-Authenticate` header was emitted on any path, including the `404` and `OPTIONS` responses.

| Token lifecycle stage | Present | Evidence | Residual exposure |
| --- | --- | --- | --- |
| Issuance | No | No route issues a value; every request target is either a literal body or the framework `404` | No token exists to steal |
| Validation | No | `Authorization` ignored; `req` never dereferenced; no signature check anywhere in the tree | No forged token can be accepted or rejected |
| Signature or encryption | No | No `crypto`, JWT, JWS, or JWE usage; no key material in the tree or the lockfile | No algorithm-confusion or key-rotation concern |
| Expiry and refresh | No | No timers, no clock read, no stored state | No replay window exists because no grant does |
| Revocation | No | No store, no denylist, no identifier | Nothing to revoke |
| Token transport | Not applicable | Plaintext `http` only; a TLS handshake to the port failed at the protocol layer | Any future credential would travel in cleartext over loopback |

One value in the response can look like a token and is worth separating from one. The weak `ETag` (`W/"e-YP3pwjELDUytTauNEmsEOH77ook"` for `/`, `W/"d-7fFyiNLFhmJrNT+BforqesSHNow"` for `/good-evening`) is a cache validator the framework derives from the body (`etag`/`fresh`, default `etag: 'weak'` at `application.js:95`). It identifies a representation, not a caller; it grants nothing; it cannot be forged into authority because no code path reads it except the freshness check; and it cannot be revoked because it never conferred anything.

#### 6.4.1.6 Password Policies

Password policy is not applicable: the system accepts no credential input, stores no credential, and defines no user record. There is no form, no authentication route, and no mounted body parser — `body-parser` is exported by the framework as `express.json`/`raw`/`text`/`urlencoded` (`node_modules/express/lib/express.js:77-81`) but never mounted — so a submitted credential has nowhere to land. A 1,000,000-byte `POST` was read to completion and answered `404` with a 140-byte body, demonstrating that payloads are discarded unread rather than validated.

| Policy element | Status | Evidence |
| --- | --- | --- |
| Credential input surface | None | No form, no authentication route, no body parser mounted; `req` never dereferenced (`server.js:5-6`) |
| Credential storage and hashing | None | No datastore, no hashing library, no `crypto` import, no user record |
| Complexity, length, rotation rules | Not applicable | No credential exists to constrain |
| Failed-attempt lockout or throttling | None | No counters, no state, no `429` path; the router cannot produce `401` or `403` either |
| Account recovery | Not applicable | No account or identity object exists |
| Process account and its privileges | Operator-owned | The Node.js process runs as the launching user; in the observed environment it ran as UID 0 (root) |

The last row is the only password-equivalent policy the fixture has, and it belongs entirely to the host: the process inherits the launching account's file and network permissions, which is also the only thing standing between a local caller and the listener. Running such a process as root extends that inheritance to the whole machine, which is why the operator's choice of service account is the single most consequential security decision available for this system.


### 6.4.2 Authorization System

No authorization layer exists, and there is no resource whose access could be authorized differently from any other. The two routes are literal and unconditional (`server.js:5-6`), the application mounts no middleware (`app.use` count zero), and no code path reads a caller attribute, so there is no principal to decide for and no denial outcome to return. The only denial the system can produce is the framework `404`, which reports that no route matched a path — not that a caller lacked authority.

That distinction is the one substantive way the authorization picture differs from the predecessor baseline documented in sections 2.6 and 5.3.5. At commit `835878c` a single handler answered every path and verb identically, so route selection did not exist. At HEAD the router discriminates: `GET /` and `GET /good-evening` answer `200`, while `GET /admin`, `GET /secret`, `POST /` and `POST /good-evening` answer `404`. Path matching is nevertheless not authorization. It is decided by the literal patterns in the route table before any caller property is consulted, it returns the same answer to every caller, and it has no concept of permission — a `404` for `/admin` is indistinguishable from a `404` for any typo, and both are reachable by every process on the host.

The control that actually protects access sits outside the application: the listener is bound to `127.0.0.1` (`server.js:3`, `server.js:7`), so the kernel decides who may connect and it decides only by host reachability. A request to the host's own address `10.11.0.25:3000` was refused outright, while every process on the host reached the listener unchallenged. Section 6.4.1.1 records the whole-system control matrix; this sub-section documents the authorization dimensions the specification requires.

#### 6.4.2.1 Role-Based Access Control

Role-based access control is absent at every layer that could host it. There is no role definition, no role assignment, no user or service-account record, and no session in which a role could be carried — the module contains no identifier of any kind beyond the two address constants at `server.js:3-4`, and no package among the 65 resolved dependencies implements access control (the framework supplies routing and response helpers only).

| RBAC element | Present | Evidence | Consequence |
| --- | --- | --- | --- |
| Principal or subject registry | No | No datastore, no configuration file, no in-memory collection in the seven tracked files | There is no one to assign a role to |
| Role or group definition | No | No role vocabulary in `server.js`, `package.json`, or `package-lock.json`; the only `auth`-like substring in the manifests is the `author` field at `package.json:9` | No role can be expressed |
| Role assignment or binding | No | No authorization call site; the handlers make no decisions (`server.js:5-6`) | Every caller lands in the same implicit role, which is "anyone who can open the socket" |
| Scope, tenant, or hierarchy concept | No | No multi-tenancy, no partition of the two literal bodies, no ownership field | No boundary to scope a grant against |
| Route-level access rule | No | The only condition on the request path is path-pattern matching; neither route carries a guard | Both routes are public to every local caller |

The one role-like distinction available to an operator is the operating-system user under which each caller runs, and the fixture never asks for it: the peer's identity is available to the kernel but the application reads no socket attribute and no credential. Section 6.3.2.3 reaches the same conclusion from the API-contract angle.

#### 6.4.2.2 Permission Management

There is no permission model to administer: no grants, no ownership, no capability set, no administrative interface, and no revocation mechanism. Because the system exposes exactly two unconditional behaviours, a permission table would have two rows and a single column, both implicitly granted to every caller.

| Permission function | Present | Evidence |
| --- | --- | --- |
| Permission definition and catalog | No | No policy file and no configuration surface (constraint C-01); behaviour is fixed in source and the host and port are literals |
| Grant, delegation, or revocation | No | No code path writes or reads a permission; all bindings are `const` (`server.js:1-4`) |
| Administrative interface | No | No administrative route; `/admin` returns the ordinary framework `404` like any unmatched path |
| Ownership of protected objects | No | No objects exist: no record, no file served, no cache entry, no resource identifier |
| Enforcement independence from callers | Not applicable | Any change to what a caller may do would require editing the route table, not changing configuration |

Permission management consequently reduces to filesystem and process permissions on the host — who may read `server.js`, who may write `node_modules`, and which account the process runs under — which the repository neither reads nor influences. In the observed environment the process ran as UID 0, so those permissions were maximal and belong entirely to the operator.

#### 6.4.2.3 Resource Authorization

The system's complete resource surface is two literal responses. Path is a selector for the route table, but nothing about the caller selects a different answer, so no per-resource authorization question can be framed. This was confirmed by issuing the same probes against protected-sounding, arbitrary, and source-named paths.

| Resource as requested | Authorization check | Observed result | Note |
| --- | --- | --- | --- |
| `/` | None | `200`, `text/plain`, 14 bytes | Matching route; every caller receives it |
| `/good-evening` | None | `200`, `text/plain`, 13 bytes | Second matching route; same for every caller |
| `/admin` with forged bearer token and session cookie | None | `404` framework page, 144 bytes, identical to the anonymous request | Administrative naming conveys no privilege and no route |
| `/secret` with spoofed `X-Forwarded-For` and Basic credentials | None | `404`, 145 bytes | No header is trusted, so no spoofing changes the outcome |
| `/server.js`, `/package.json`, `/.env`, `/.git/config` | None | `404` in every case | No static file middleware is mounted, so source and configuration are not served |
| The listening socket itself | Kernel-level bind restriction | Reachable from the host only; refused off-host (curl exit 7) | The only genuinely protected resource is reachability (constraint C-02) |

The meaning is precise: authorization in this system is decided once, at startup, by the address literal at `server.js:3`. Nothing at request time can change the answer, so there is no object-level, function-level, or field-level authorization to document — and no data whose per-row visibility could differ between callers.

#### 6.4.2.4 Policy Enforcement Points

There is no policy decision point and no policy enforcement point in application code. Enforcement exists at exactly one layer — the socket bind — and it is a placement decision taken before the first request rather than a check performed per request. The route table and the framework `404` are dispatch behaviour, not policy: they constrain which paths exist, not who may use them.

| Layer | Enforcement point | Mechanism | Evidence |
| --- | --- | --- | --- |
| Network | TCP bind to `127.0.0.1:3000` | Kernel refuses non-loopback connections | `server.js:3`, `server.js:7`; off-host probe refused, curl exit 7 |
| Transport | None | No TLS listener, so no certificate or protocol-level gate | TLS handshake to the port failed `wrong version number` (exit 35) |
| Application | Route table only — no authentication or authorization middleware | Literal path patterns; zero `app.use`, no interceptor, no guard | `server.js:5-6`; `app.use` count zero |
| Framework | `finalhandler` | Produces the `404` for an unmatched path or unsupported verb | Observed `Cannot GET /admin` page with `nosniff` and CSP headers |
| Data | None | No store, no query layer, no row-level or field-level filter | No datastore or ORM in the tree or the lockfile |

The practical test of a missing enforcement point is that no request can be made to fail for lack of authority. Across every probe the only failures observed came from below the application: connection refused for an off-host address, `431` from the Node.js parser for an oversized header, and `404` from the router for an unmatched path. No status code the service can produce means "not allowed".

#### 6.4.2.5 Audit Logging

No audit logging exists. The application writes exactly one line in its lifetime, the readiness banner in the listen callback (`server.js:7`); neither handler contains a statement that could record a request, no logging middleware is mounted, and the framework's request logging is never enabled. After every probe in this section — matched routes, unmatched paths, forged credentials, a 1,000,000-byte upload, and hundreds of requests — stdout contained only `Server running at http://127.0.0.1:3000/`.

| Audit element | Present | Evidence | Consequence |
| --- | --- | --- | --- |
| Request record (who, what, when, outcome) | No | Handlers write no log; `req` never dereferenced; no `morgan`-style middleware mounted | Past requests are unreconstructable |
| Authentication or authorization events | No | Neither event type exists to record | No grant or denial history, because no grant or denial occurs |
| Structured fields, timestamps, correlation IDs | No | The single log statement is a template literal interpolating `hostname` and `port` | Output is unparsed text on stdout with no level or metadata |
| Tamper-resistant retention | No | No log destination, rotation, shipping, or storage configured in the repository | Retention is entirely a property of the launching shell |
| Error visibility to the operator | Partial, framework-owned | No error middleware is registered, so Express's default handler renders the error; with `NODE_ENV` unset it returns the stack trace to the caller | A future handler exception would disclose server paths to the client rather than log them |

Two consequences follow for anyone operating the fixture. Observability is limited to process-level signals — the startup line and the exit status — as section 5.4.1 records, and the `debug@4.4.3` package that ships with the framework stays silent because the application never sets `DEBUG`. And the only audit evidence obtainable at all is host-level: socket accounting from the operating system, or a supervisor's capture of stdout and stderr, neither of which the application produces deliberately. That is acceptable for a fixture whose contract is asserted externally and insufficient for any consumer that needs an access trail.


### 6.4.3 Data Protection

The system neither stores nor transports sensitive data, so data protection reduces to three artefacts: two literal response bodies (`server.js:5-6`) and one startup line naming the address and port (`server.js:7`). No file, database, cache, message payload, or environment variable ever holds application data, and no credential or key exists in the tree to protect. Configuration is compiled in — `PORT=4000 HOST=0.0.0.0 node server.js` still bound `127.0.0.1:3000` and left port `4000` refused — so there is not even a configuration value to leak or tamper with.

What the code does contain is a set of protections that arise from its simplicity rather than from a security design: a fixed `text/plain; charset=utf-8` media type set per route through `res.type`, so a body can never be interpreted as active content; literal bodies, so no request-derived value reaches a response; and no dynamic evaluation — the module contains no `eval`, `Function`, `vm`, `child_process`, `fs`, or `net` usage. The gaps are equally definite: no encryption in transit, no key material, no security header on any `200` response, an `X-Powered-By` disclosure on every response, and no integrity record for the 65-package dependency graph that now supplies most of the observable behaviour.

#### 6.4.3.1 Encryption Standards

No encryption is implemented or configured, in transit or at rest. The module's only import is `express` (`server.js:1`), and `app.listen` creates a plain `http` server; `crypto`, `tls`, and `https` are never imported, and no package in the resolved tree provides transport encryption.

| Channel or store | Protection | Evidence | Consequence |
| --- | --- | --- | --- |
| Client to server | Plaintext HTTP/1.1 over loopback | `server.js:7`; responses observed as `HTTP/1.1 200 OK` with `Keep-Alive: timeout=5` | Cleartext, but confined to the host's loopback interface |
| TLS termination | None | `curl -k https://127.0.0.1:3000/` failed `OpenSSL: error:0A00010B:SSL routines::wrong version number` (exit 35) | No HTTPS listener exists on the port; a certificate would have no termination point |
| Data at rest | Not applicable | No datastore, no file write, no cache; `fs` absent from the module | Nothing is persisted, so nothing needs encryption |
| Backups and snapshots | Not applicable | Version control holds seven text files and no data | No data copy exists to protect |
| Payload signing or integrity headers | None | No `Digest`, `Content-MD5`, or signature header on any response; the weak `ETag` is a cache validator, not a cryptographic digest | A caller cannot verify integrity beyond HTTP framing |
| Dependency integrity | None recorded | `package-lock.json` holds only the root entry: no `resolved` URL and no `integrity` hash for any of the 65 installed packages | The bytes actually executed cannot be verified against the repository |

The absence of TLS is a deliberate consequence of placement rather than an oversight: with the listener bound to `127.0.0.1`, traffic never leaves the host, and a certificate would protect a channel no off-host party can reach. If the bind were ever widened, TLS would have to be added with the code change, because no configuration surface exists to receive it (constraint C-01).

#### 6.4.3.2 Key Management

No key management exists because there is nothing to manage: no symmetric key, private key, certificate, keystore, trust store, or key identifier appears in the repository, and no environment variable is read by application code.

| Key-management function | Present | Evidence |
| --- | --- | --- |
| Key or certificate material in the tree | None | Seven tracked files; no `.pem`, `.key`, `.crt`, `.p12`, `.env`, `.npmrc`, or config file; no `SECURITY.md` |
| Secret injection at runtime | None | No `process.env` read in `server.js`; `PORT` and `HOST` are ignored; host and port are source constants (`server.js:3-4`) |
| Key storage, access control, or HSM integration | None | No storage layer, no cryptographic dependency, no client of any secret manager |
| Rotation, expiry, or revocation procedure | Not applicable | No key exists to rotate and no certificate lifetime to track |
| Secret-scanning exposure | None | No literal resembling a credential, token, or private key anywhere in the tracked files |
| Environment read by the framework | One, non-secret | Express reads `NODE_ENV`, defaulting to `development` (`node_modules/express/lib/application.js:91`), and uses it only to decide whether error details are exposed |

This is the fixture's strongest security property and also its least transferable one: because no secret is required to answer a request, there is nothing for a scanner to find, nothing to rotate, and no blast radius from a leaked checkout. It holds only while the baseline is unchanged — and it is already qualified by the dependency tree, whose integrity values are the closest thing this system has to key material. With no lockfile entry per package, the only guarantee about what executes is the minutes-old contents of an untracked `node_modules` directory.

#### 6.4.3.3 Data Masking Rules

Data masking is not applicable: the system processes no personal, financial, health, or confidential data, and it never echoes request input, so no field exists that requires redaction. The complete inventory of data the process emits or receives is listed below.

| Data element | Classification | Treatment | Evidence |
| --- | --- | --- | --- |
| Response body `Hello, World!` plus newline | Public constant, authored | None needed — literal, with no request data interleaved | `server.js:5`; 14 bytes observed |
| Response body `Good evening` plus newline | Public constant, authored | None needed — literal | `server.js:6`; 13 bytes observed |
| Startup line containing `127.0.0.1` and `3000` | Public constant, authored | None needed — values are source literals | `server.js:7` |
| Request headers, path, query, and body | Unclassified, untrusted | Discarded unread; never logged, never reflected by application code | `req` never dereferenced; 1,000,000-byte body answered `404` with 140 bytes |
| Path reflected in the framework `404` body | Untrusted | Percent-encoded by the framework and HTML-escaped into a `<pre>` element | `GET /%3Cscript%3Ealert(1)%3C/script%3E` echoed as `<pre>Cannot GET /%3Cscript%3Ealert(1)%3C/script%3E</pre>` |
| Framework error page for a future handler exception | Untrusted, server-derived | Not masked: with `NODE_ENV` unset, Express returns the stack trace and absolute filesystem paths in the `500` body | Verified with an ephemeral Express 5.3.0 app outside the repository; latent here because no handler can throw |
| Weak `ETag` validators | Public constant, derived from authored bodies | None needed — derived only from the literal body | `W/"e-YP3pwjELDUytTauNEmsEOH77ook"`, `W/"d-7fFyiNLFhmJrNT+BforqesSHNow"` |

The last two rows are the only places where non-authored text can reach an output stream. The framework error page is the sharper concern: it is a disclosure path that would activate the moment a handler gained a branch that can throw, and it would send the detail to the caller rather than to the operator's log. The reflected `404` path is benign as implemented — the value is encoded and escaped, and the page is served as `text/html` with `default-src 'none'` — but it does mean an arbitrary request target appears in a response body, which is why the repository's own project guide lists replacing it with a constant-body `404` as an open hardening item.

#### 6.4.3.4 Secure Communication

Transport and response-hardening controls are almost entirely absent, and the two that are present come from the framework's error path rather than from the application. The observed header sets are complete: every `200` carries `X-Powered-By`, `Content-Type`, `Content-Length`, `ETag`, `Date`, `Connection`, and `Keep-Alive`; framework `404` responses add `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff`.

| Control | Present | Evidence | Residual risk |
| --- | --- | --- | --- |
| Transport encryption (TLS) | No | Plain `http` listener; TLS handshake failed at the protocol layer | A same-host observer can read traffic on the loopback interface |
| HTTP Strict Transport Security | No | No `Strict-Transport-Security` header on any response | No downgrade protection exists, and none could apply to a plaintext listener |
| Content Security Policy | Partial — error and discovery responses only | `default-src 'none'` on `404`, `500`, and `OPTIONS` from `finalhandler`; absent from both `200` responses | No browser renders `text/plain`, so the exposure is latent rather than live |
| `X-Content-Type-Options` | Partial — error and discovery responses only | `nosniff` present on `404` and `OPTIONS`; absent from `200` responses | Sniffing risk is low because the media type is explicit and the bodies are inert text |
| `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` | None | Not present in any observed response | Nothing to frame or refer from, given the absence of rendered content |
| Fingerprint suppression | None | `X-Powered-By: Express` on every response, including `404`; no `app.disable('x-powered-by')` | Reveals the framework to any local caller; the repository never disables it |
| CORS policy | None | No `Access-Control-Allow-Origin` header; `OPTIONS` answers `Allow: GET, HEAD` only | Browser origins cannot read the response cross-origin, and the loopback bind already excludes them |
| Request size limit | Only the runtime's header bound | A 1,000,000-byte body was read to completion; a 20,000-byte header drew `431` from Node's 16,384-byte `maxHeaderSize` | No application-level body cap, because no body parser is mounted |
| Rate limiting | None | No counters, no `429` path, no limiter middleware | An unbounded number of same-host requests is answered at event-loop speed |
| Compression | None | No `Content-Encoding` and no `Vary` header with `Accept-Encoding: gzip` | No compression-oracle surface, and no bandwidth optimisation either |
| Slow-client bounds | Runtime defaults only | `keepAliveTimeout` 5000 ms, `headersTimeout` 60000 ms, `requestTimeout` 300000 ms measured on the listener | A stalled exchange holds a socket for up to five minutes; no application deadline exists |

Three properties offset the missing controls, and all three are consequences of the design rather than of a security policy: responses are always `text/plain` with literal bodies, so no browser renders them as markup and no script can be injected; the listener is unreachable from any other host, which removes the network attacker that transport security exists to stop; and the only security headers in the system belong to the framework's error path, which means an operator who adds a custom `404` handler would silently lose them. The genuine residual risk is same-host: a local process with access to the loopback interface, or to the process's memory and sockets, is unopposed by anything in this repository.

#### 6.4.3.5 Compliance Controls

The repository records no compliance control and asserts no regulatory posture. The determination below is a statement about what the code handles, not a legal conclusion: with no personal data, no cardholder data, no health data, and no production deployment (assumption A-01), most regulatory obligations attach to the host and to the consuming pipeline rather than to this artefact.

| Requirement area | Applicability to this system | Status evidenced | Basis |
| --- | --- | --- | --- |
| Personal-data protection (GDPR, CCPA and equivalents) | No personal data is collected, stored, or logged | No input processing, no store, no per-request log | `req` never dereferenced; all bindings `const`; single log line at `server.js:7` |
| Cardholder data (PCI DSS) | Not applicable | No payment flow, no account, no persistence | Two literal responses (`server.js:5-6`) |
| Health data (HIPAA and equivalents) | Not applicable | No such data is accepted or retained | No datastore, no file I/O, no message payload |
| Vulnerability disclosure and security contact | Not established | `SECURITY.md` absent; `README.md` is a two-line fixture notice | Seven-file tracked inventory |
| Licence compliance and attribution | Declared as MIT | `"license": "MIT"` at `package.json:10`; no `LICENSE` file; resolved tree is 60 MIT, 4 ISC, and 1 BSD-3-Clause package | `package.json`; measured over the 65 installed packages |
| Supply-chain attestation (SBOM, integrity pinning) | Not established | No SBOM, no `resolved` URLs, no `integrity` hashes; the graph is empty in version control | `package-lock.json` holds only the root entry |
| Advisory monitoring | Not established, and currently misleading | `npm audit` reports zero vulnerabilities because it audits `metadata.dependencies.total` of `0`, not the 65 installed packages | Measured `npm audit --json` output |
| Privileged execution | Operator-owned, currently maximal | The process ran as UID 0 in the observed environment | Observed process identity |
| Runtime patch currency | Operator-owned | No `engines` field in the manifest; `express@5.3.0` requires Node `>= 18`; observed runtime `v22.23.5` | `package.json`, `node_modules/express/package.json` |
| Access review and audit retention | Not established | No audit log, no retention policy, no access record | Absence documented in 6.4.2.5 and section 5.4.2 |
| Change management and segregation of duty | Policy only, unenforced | `README.md:2` discourages change; no hook, branch rule, CI check, or `.gitignore` inside the repository | Constraint C-09; six commits, no protected-path automation |

For an operator, the practical consequence is that every compliance obligation follows the deployment envelope rather than the code. Host hardening, the service account, runtime patch currency, log custody, and pipeline access control are the controls that would be audited, and none of them is implemented, configured, or documented inside this repository. The one control that must not be trusted as it stands is the advisory scan: a clean `npm audit` against this checkout proves only that the lockfile declares no dependencies, so any advisory review has to run against a regenerated lockfile in order to see the tree that actually executes.


### 6.4.4 Required Diagrams

The three diagrams below render the security architecture as it actually is: one kernel-level placement decision, one route-table decision, and no identity decision anywhere. Each is derived from `server.js`, from the header sets and status codes observed on the running process, and from the probes recorded in 6.4.1 through 6.4.3. Where the specification's mandate would place an authentication, authorization, or key-management step, the diagram shows a dashed node marked absent, so the gap is visible rather than implied.

#### 6.4.4.1 Authentication Flow Diagram

Two solid branches belong to the platform rather than to the application: the kernel refuses any non-loopback destination, and the Node.js parser rejects malformed or oversized messages with `400` or `431`. A third solid decision belongs to the framework's router. Inside the handlers there is no branch at all — the dashed chain shows the four authentication steps a system with an identity layer would perform and shows that each one is missing.

```mermaid
flowchart TD
    CALLER["Any local process, any local user"] --> BIND{"Destination 127.0.0.1:3000?"}
    BIND -->|"off-host address"| REFUSED["Connection refused<br/>curl exit 7"]
    BIND -->|"loopback"| PARSE["Node.js parses HTTP framing"]
    PARSE -->|"malformed or header over 16384 bytes"| REJECT["400 or 431 from the runtime<br/>handlers never invoked"]
    PARSE -->|"well formed"| MATCH{"Path matches a literal route?"}
    MATCH -->|"no"| NOTFOUND["404 framework page<br/>Cannot GET method and path"]
    MATCH -->|"yes"| HANDLER["Handler invoked with req, res"]
    HANDLER --> WRITE["res.type text/plain<br/>res.send literal body"]
    WRITE --> RESP["200 with X-Powered-By, ETag<br/>14 or 13 byte body"]
    HANDLER -.->|"not performed"| ABS1["Credential extraction<br/>absent: req never dereferenced"]
    ABS1 -.-> ABS2["Identity verification<br/>absent: no verifier, no store"]
    ABS2 -.-> ABS3["Session or token issuance<br/>absent: no Set-Cookie emitted"]
    ABS3 -.-> ABS4["Step-up or challenge branch<br/>absent: no second status code"]
    ABS4 -.-> RESP
    classDef missing fill:#ffffff,stroke:#999999,stroke-dasharray: 5 5
    class ABS1,ABS2,ABS3,ABS4 missing
```

The reading that matters for an integrator is where the rejections originate. A caller who presents no credentials, or a forged ones, is never refused: the only rejections available in this system are the kernel's refusal of an off-host destination, the parser's `400`/`431`, and the router's `404`. Authentication therefore cannot fail, because it is never attempted — a request carrying `Authorization: Bearer not-a-real-token` and `Cookie: session=abc123` reaches the same `200` or the same `404` it would reach without them.

#### 6.4.4.2 Authorization Flow Diagram

Authorization never becomes a request-time question. The only real decision is taken once, at startup, by the address literal in `server.js:3`; the request-time flow therefore runs from the route table straight to an unconditional response, with the policy machinery drawn as absent. The `404` branch is route selection, not a permission denial, and the diagram keeps that distinction explicit.

```mermaid
flowchart TD
    STARTUP["Process start: app.listen binds 127.0.0.1:3000<br/>the only authorization decision in the system"] --> REQ["Request arrives on the loopback socket"]
    REQ --> ROUTE{"Path matches a literal route?"}
    ROUTE -->|"slash or slash good-evening"| GRANT["Unconditional 200<br/>literal body returned"]
    ROUTE -->|"any other path"| DENY["404 framework page<br/>no route matched, not no permission"]
    GRANT --> SAME["Answer identical for every caller<br/>no principal is ever consulted"]
    DENY --> SAME
    ROUTE -.->|"absent"| P1["Principal identification"]
    P1 -.-> P2["Role, scope, or tenant lookup"]
    P2 -.-> P3["Policy decision point"]
    P3 -.-> P4["401 or 403 denial path"]
    P4 -.-> SAME
    classDef missing fill:#ffffff,stroke:#999999,stroke-dasharray: 5 5
    class P1,P2,P3,P4 missing
```

Because the dashed chain has no implementation, the system has no denial outcome. Every failure a caller can meet originates below the application — the kernel, the HTTP parser, or the router — and none of them expresses "this caller may not do that". Two callers with different operating-system privileges receive byte-identical answers, which is why section 6.4.2.4 concludes that the socket bind is the only enforcement point in the system.

#### 6.4.4.3 Security Zone Diagram

The trust boundary is the host, and within it the only narrowing is the loopback interface. Every zone the specification would normally draw — untrusted network, application, data — collapses into four nested regions, with a data zone simply absent because the process stores nothing.

```mermaid
flowchart LR
    subgraph Z1["Zone 1: off-host network - untrusted"]
        REMOTE["Remote client on any other machine"]
    end
    subgraph Z2["Zone 2: host operating system - the trust boundary"]
        LOCAL["Any local process running as any local user"]
        OPER["Operator or supervisor<br/>service account, restart, runtime patching"]
        subgraph Z3["Zone 3: loopback interface 127.0.0.1"]
            SOCK["Listening socket on port 3000<br/>plaintext HTTP, no TLS"]
            subgraph Z4["Zone 4: Node.js process"]
                HAND["Express router and two literal handlers<br/>X-Powered-By and weak ETag on every reply"]
                STATE["No secrets, no keys, no session state<br/>65 dependency packages on disk"]
            end
        end
    end
    REMOTE -.->|"refused, curl exit 7"| SOCK
    LOCAL -->|"cleartext request, no credentials"| SOCK
    OPER -->|"node server.js, stdout, signals"| HAND
    SOCK --> HAND
    HAND --- STATE
```

| Zone | Trust level | Boundary control | Evidence |
| --- | --- | --- | --- |
| Zone 1: off-host network | Untrusted | None needed — the listener is not reachable from it | Bind to `127.0.0.1` (`server.js:3`); connection to `10.11.0.25:3000` refused |
| Zone 2: host operating system | Trusted | OS accounts, socket permissions, process supervision — all external to the repository | Any local process reached the listener; no application-level check exists |
| Zone 3: loopback interface | Cleartext on-host | No transport encryption, no CORS policy, no HSTS | TLS handshake failed `wrong version number`; `200` responses carry no security header |
| Zone 4: Node.js process | Trusted by construction | Nothing to exfiltrate: no secret, key, or stored state; no dynamic evaluation, file I/O, or child process | `server.js:1-7`; `eval`, `Function`, `vm`, `fs`, `child_process` all absent |

The diagram's important asymmetry is between Zone 1 and Zone 2. Crossing from off-host into the host fails outright, which is the control the system genuinely relies on; crossing from Zone 2 into Zone 3 succeeds for any local process, which is the control the system does not have. Zone 4 holds nothing worth taking — not because it is protected but because the process keeps no asset — which is precisely why 6.4.1.1 can conclude that no further control is required for this fixture while also listing the four standard practices that remain unmet.


### 6.4.5 References

Every claim in this section rests on a repository file, on a probe issued against the running process, or on a section of this specification that establishes the same fact from another angle. No compliance framework was applied as a legal test, and no external source was used to infer repository behaviour.

**Repository files and folders**

- `server.js` — the whole of the application's security-relevant behaviour in seven lines: the sole import `require('express')` (line 1), the application object (line 2), the loopback and port literals `127.0.0.1` / `3000` (lines 3-4), the two unconditional route handlers that never dereference `req` (lines 5-6), and the plaintext listener with its single startup log line (line 7). Establishes the absence of authentication, authorization, session, token, encryption, and audit code, and the loopback-only boundary every sub-section cites.
- `package.json` — identity `hello_world` `1.0.0`, the MIT declaration (line 10), the placeholder `test` script that exits `1` (line 7), `main` naming an absent `index.js` (line 5), and the single dependency range `"express": "^5"` (line 12). Establishes the floating-pin and missing-`engines` findings in 6.4.1.1 and 6.4.3.5.
- `package-lock.json` — `lockfileVersion` 3 (line 4) with a root-only `packages` map (lines 6-11): no `resolved` URL and no `integrity` hash for any dependency. Establishes the supply-chain findings in 6.4.1.1, 6.4.3.1, and 6.4.3.5.
- `README.md` — two lines naming the project `hao-backprop-test` and stating "test project for backprop integration. Do not touch!" (line 2). Establishes assumption A-01 and the unenforced change-control position (constraint C-09).
- `test.blitzyignore.txt` — 0 bytes; a placeholder rather than an ignore list, so no path was excluded from the evidence base.
- Repository root `""` — seven tracked files with no code subdirectory, plus the untracked `node_modules/` and `tech_spec.md`. Confirms the absence of `.gitignore`, `.env`, `.npmrc`, `LICENSE`, and `SECURITY.md`, and rules out containers, CI workflows, proxies, and policy documents.
- `blitzy/documentation/Technical Specifications.md` — the specification of the predecessor baseline at commit `835878c` (dependency-free `http` module, one catch-all 14-byte response) in §2.6, §3.3.5, §3.4, §5.3.5, and §5.4.4. Cited in 6.4.1 as the account reconciled against HEAD behaviour.
- `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` — records the current delivery: `express` `5.3.0` as the sole dependency, the lockfile drift that makes `npm ci` fail, and the open response-hardening item covering `X-Powered-By`, the missing header set, and the path-echoing `404`. Source for the hardening gap named in 6.4.3.3 and 6.4.3.4.
- `node_modules/express/lib/application.js` — default settings that decide the observable posture: `this.enable('x-powered-by')` (line 94), `this.set('etag', 'weak')` (line 95), the `NODE_ENV` default of `development` (line 91), `query parser` `simple` (line 97), and `trust proxy` `false` (line 99).
- `node_modules/express/lib/express.js` — `body-parser` exported as `express.json`/`raw`/`text`/`urlencoded` (lines 77-81) yet never mounted, establishing that no request body is parsed in 6.4.1.6.
- `node_modules/express/package.json` — version `5.3.0` and the `engines` floor `node >= 18`, with the 64 transitive dependencies behind the 65-package count.
- `node_modules/` — the resolved tree: 65 packages, 60 MIT, 4 ISC, and 1 BSD-3-Clause, with no native addon. Grounds the licence and supply-chain statements in 6.4.3.5.

**Runtime evidence from the running process**

- Header sets on `GET /` and `GET /good-evening`: `X-Powered-By: Express`, `Content-Type: text/plain; charset=utf-8`, `Content-Length` 14 and 13, weak `ETag` values `W/"e-YP3pwjELDUytTauNEmsEOH77ook"` and `W/"d-7fFyiNLFhmJrNT+BforqesSHNow"`, `Keep-Alive: timeout=5` — and no `Set-Cookie`, `WWW-Authenticate`, HSTS, `X-Frame-Options`, `Referrer-Policy`, or CORS header on either.
- Credential and header probes: `GET /admin` with `Authorization: Bearer not-a-real-token` and `Cookie: session=abc123`, and `GET /secret` with `X-Forwarded-For: 10.0.0.9` and Basic credentials, each answered with the framework `404` page byte-identical to the anonymous request.
- Method and path matrix: `OPTIONS /` → `200` with `Allow: GET, HEAD`, `nosniff`, and a 9-byte body; `HEAD /` → `200` with headers only; `POST`, `PUT`, `DELETE`, `PATCH`, and `TRACE` → `404`; `GET /server.js`, `/package.json`, `/package-lock.json`, `/.env`, `/.git/config`, and `/node_modules/express/package.json` → `404`, confirming no static file serving.
- Framework error paths: `404` bodies HTML-escape and percent-encode the reflected target (`GET /%3Cscript%3Ealert(1)%3C/script%3E` echoed inside `<pre>`); malformed percent-encoding → `404`; a 20,000-byte header → `431`.
- Transport and reachability: `curl -k https://127.0.0.1:3000/` failed `wrong version number` (exit 35); a connection to the host address `10.11.0.25:3000` was refused (exit 7); `PORT=4000 HOST=0.0.0.0 node server.js` still bound `127.0.0.1:3000` and left `4000` refused.
- Input handling and runtime bounds: a 1,000,000-byte `POST` was read to completion and answered `404` with a 140-byte body; measured Node defaults were `keepAliveTimeout` 5000 ms, `headersTimeout` 60000 ms, `requestTimeout` 300000 ms, `maxHeaderSize` 16384 bytes.
- Process and logging behaviour: the process ran as UID 0; stdout held only `Server running at http://127.0.0.1:3000/` after every probe in this section; no per-request line was ever produced.
- Dependency tooling: `npm ls` resolves `express@5.3.0`; `npm ci --dry-run` fails `EUSAGE` with 65 `Missing:` lines beginning `express@5.3.0`; `npm audit --json` reports no vulnerabilities with `metadata.dependencies.total` of `0`, proving the scan covered the empty lockfile rather than the installed tree.
- Latent error-detail disclosure: an ephemeral Express 5.3.0 application outside the repository, with `NODE_ENV` unset, answered a throwing handler with `500` and a body containing the stack trace and absolute filesystem paths — the framework path that would activate here if a handler ever gained a branch that can throw.

**External sources**

- [web] Express, "Production Best Practices: Security" — confirmed that Express sends `X-Powered-By` by default, that `app.disable('x-powered-by')` is the documented mitigation, and that Express recommends Helmet for the header set it does not set itself.
- [web] Helmet header reference — established the default values of the headers absent from every `200` response here: `Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options`, and `Referrer-Policy`.
- [web] finalhandler source and history — confirmed that the `404` body is `Cannot <method> <encoded path>` HTML-escaped into a `<pre>` document, that the accompanying `Content-Security-Policy: default-src 'none'` and `nosniff` headers originate in `finalhandler` rather than in Express, and when each was introduced.
- [web] express 5.3.0 manifest and changelog (npm registry, published 2026-10-09) — confirmed the `engines` floor of Node `>= 18` and that 5.3.0 was itself a dependency-security release for `qs`, `proxy-addr`, and `body-parser`.
- [web] expressjs/express security advisories, the project's security-updates page, and Snyk's version table — established that no published advisory names `5.3.0` or any stable release from `5.0.0` onward; the two real advisories in the 5.0.0 pre-release line (response-splitting and open-redirect) were fixed before `5.0.0`, and one later entry is marked rejected.
- [web] GHSA-27r3-jxmh-p828 (body-parser denial of service, published 2026-10-22) — confirmed that the fix is `body-parser` 2.4.0, which is the version resolved in the installed tree, and that the exposure only exists where a body parser is mounted — which `server.js` never does.

**Cross-referenced sections of this specification**

- §1.3 — records authentication, authorization, and sessions as out of scope, relied on by 6.4.1.
- §2.6.1 and §2.6.2 — assumptions A-01 and constraints C-01, C-02, and C-09 cited throughout; the same sections' claims of zero dependencies and a five-file tree describe the predecessor baseline and are reconciled in 6.4.1.
- §3.3.5, §3.4.5, and §3.6.7 — supply-chain, secret-management, and stack-security positions; their "no third-party packages" premise holds only at commit `835878c`, which 6.4.1.1 and 6.4.3.1 correct for HEAD.
- §5.3.5 and §5.4.4 — the architectural decision record for security mechanisms and the cross-cutting authentication/authorization view that 6.4.1 and 6.4.2 expand.
- §5.4.1 and §5.4.2 — observability and logging gaps that explain the absent audit trail in 6.4.2.5.
- §6.1.3 — restart-only recovery, referenced from 6.4.1.4 because no session state survives a restart.
- §6.3.2.2 and §6.3.2.3 — the API-level authentication and authorization findings that 6.4.1.2 and 6.4.2.1 corroborate from the security angle.


## 6.5 Monitoring and Observability

### 6.5.1 Applicability Determination and Monitoring Posture

**Detailed Monitoring Architecture is not applicable for this system.** The delivered system is seven lines of CommonJS: an Express application object, two constant `GET` handlers bound to `127.0.0.1:3000`, and a listener whose only callback writes one line to stdout (`server.js:1-7`). Nothing in the repository emits a counter, a timer, a span, a structured record or a health status; there is no configuration file of any kind, no telemetry package among the 65 installed packages, and no environment variable read by application code. Monitoring is therefore performed entirely from outside the process — by a process supervisor, a synthetic prober, and host tooling — and this section records that substitute in the detail the specification demands for an architecture.

The determination is not a hedge about scale. A monitoring architecture exists to answer questions about a running system: how much traffic, how fast, how many failures, where the time went, which dependency degraded. This system produces no data capable of answering any of them. A sweep of the four product files (`server.js`, `package.json`, `package-lock.json`, `README.md`) for 31 monitoring tokens — `metric`, `prometheus`, `statsd`, `opentelemetry`, `otel`, `jaeger`, `zipkin`, `datadog`, `newrelic`, `cloudwatch`, `grafana`, `sentry`, `telemetry`, `instrument`, `span`, `trace`, `correlat`, `health`, `readyz`, `livez`, `probe`, `alert`, `incident`, `runbook`, `postmortem`, `sla`, `slo`, `uptime`, `dashboard`, `monitor`, `capacity`, `audit` — returns zero matches. The single application log statement, `console.log` at `server.js:7`, is the only output the repository owns.

#### 6.5.1.1 Determination Tests and Reconciliation with the Tracked Document

Four conditions would justify a monitoring and observability architecture. Each is met negatively, and each is decided by the code rather than by a policy statement.

| Condition for a monitoring architecture | What it requires | Result at HEAD | Deciding evidence |
| --- | --- | --- | --- |
| Variable behaviour worth measuring | A distribution of outcomes, latencies or errors | Absent: two byte-exact literals and one framework `404`; no branch reads the request | `server.js:5-6`; `req.` count zero; probes in 6.5.3.1 |
| An instrumentation surface | A metrics endpoint, exporter, tracer or structured log call | Absent: one `console.log`, no SDK, no configuration surface, `process.env` count zero | `server.js:1-7`; `package.json:11-13`; 65-package install |
| A multi-component topology | Two or more hops, an outbound call, a propagated request id | Absent: one process, no client library, no `traceparent` or `X-Request-ID` header observed | `server.js:1`; response header dumps of both routes |
| An objective and an owner to alert | A recorded SLA/SLO, a rota, an escalation contact | Absent: no operational artefact in the tree; `README.md` names no owner and `package.json:9` carries only an author string | `README.md:1-2`; whole-tree inventory of seven files |

The fourth condition is decisive for the incident-response areas: even a fully instrumented version of this fixture would have no destination for an alert, because the repository records no operator, no contact path and no notification configuration. §6.1.1 reaches the same conclusion from the service-boundary angle and §5.4.1 from the cross-cutting angle; this section documents the observability posture itself rather than restating those findings.

Three properties keep the omission defensible, and all three follow from the design rather than from policy. The response contract is exact rather than statistical, so one probe verifies it completely. The process holds no state, so a restart is a total, lossless recovery (§6.1.4). And the listener is loopback-only (`server.js:3`), so no network-facing quality of service exists to degrade; a connection to the host's own address `10.11.0.25:3000` and to IPv6 `[::1]:3000` are both refused (curl exit `7`, measured).

**Reconciliation with the tracked design authority.** `blitzy/documentation/Technical Specifications.md` carries its own `## 6.5 Monitoring and Observability` (lines 3901-4374) written against predecessor commit `835878c`, when `server.js` was a dependency-free `http` module answering every path identically. Five of its findings are false at HEAD `774f3aa` and are corrected here:

| Tracked document's claim (baseline `835878c`) | Behaviour at HEAD `774f3aa` | Evidence |
| --- | --- | --- |
| `GET /metrics` returns `200` with the 14-byte greeting body | `404`, `text/html`, 146 bytes: `Cannot GET /metrics` | Probe against the running process |
| A second instance raises an unhandled `EADDRINUSE` and exits `1` | Prints the success line, writes nothing to stderr, exits `0` | Measured twice; `node_modules/express/lib/application.js:598-605` |
| Every request is answered identically; five files, one route | Two routes (`200`, 14 and 13 bytes) and a framework `404` for everything else; seven tracked files | `server.js:5-6`; `git ls-files` |
| Idle VmRSS 50,048 kB, 342 bytes of source | Idle VmRSS 66,664 kB; 367 bytes of source plus a 65-package `node_modules` | `/proc/<pid>/status`; 65 installed packages |
| No `X-Powered-By`, no framework-owned behaviour | `X-Powered-By: Express` and a weak `ETag` on every `200`; framework HTML `404` with CSP and `nosniff` | Observed header sets |

Where the tracked document and the code disagree, the code governs. The replacement of the catch-all handler by Express (`169280d`, `3134f2b`) is also what invalidated the baseline's central monitoring assumption — that a failed bind is loud — and that change is the subject of 6.5.1.2.

#### 6.5.1.2 Telemetry Surface and the Basic Practices Followed Instead

The system emits four usable signals, all of them side effects of the runtime, the framework or the kernel. None is produced by an instrumentation call, and none is emitted per request.

| Signal | Produced by | What it establishes | Limitation |
| --- | --- | --- | --- |
| Startup line, 41 bytes on stdout | `console.log` in the listen callback (`server.js:7`) | That the callback ran — **not** that the bind succeeded | Also printed when the port is already held (measured); no timestamp, level or pid |
| Listening socket in the kernel table | `app.listen` bind (`server.js:7`) | That the process owns `127.0.0.1:3000` | Requires host access; `LISTEN` row `0100007F:0BB8` in `/proc/net/tcp` |
| Contract response, `200` with 14 or 13 bytes | The two handlers (`server.js:5-6`) | That TCP accept, routing, media type and body are all correct | Exists only when a caller issues the request; no record survives it |
| Process exit status | Node.js runtime | That the process ended | `0` on both a clean bind and a bind conflict, so it does not identify a startup fault |
| Per-request record | Nothing | — | Absent: stdout stayed at exactly 41 bytes and stderr at 0 bytes through roughly 1,000 requests |

The false-healthy start is the defining hazard of this system's observability posture, and it is a consequence of the framework rather than of the application. Express 5's `app.listen` wraps the supplied callback in `once()` and registers it for the `error` event as well as `listening` (`node_modules/express/lib/application.js:598-605`); because `server.js:7` ignores the callback's argument, a held port runs the success path, prints `Server running at http://127.0.0.1:3000/`, and then exits `0` with empty stderr while the incumbent keeps serving. Measured directly: a second `node server.js` produced 41 bytes on stdout, 0 on stderr, exit code `0`, and `GET /` against the incumbent still returned `200` with 14 bytes. The delivery record files this as an open High/Medium risk — "on an occupied port the process prints the success line and exits 0, so a supervisor records a healthy start while nothing serves" (`blitzy/documentation/Project Guide - b93b6c6c-…md:175`). Any monitoring practice built on this fixture must therefore treat the readiness line as advisory and the socket as authoritative.

| Basic practice followed instead | Discharged by | What it must assert | Cadence |
| --- | --- | --- | --- |
| Contract probe on both routes | External prober on the same host | `200`, `Content-Type: text/plain`, body byte-exact at 14 bytes for `/` and 13 bytes for `/good-evening` | Operator-chosen interval; the probe is the only availability measurement that exists |
| Socket verification at start | Supervisor or operator | A `LISTEN` row for `0100007F:0BB8` (or a successful connect) before the readiness line is trusted | Every start, because the line is also printed on failure |
| Supervision with stream capture | Process supervisor | Retain stdout and stderr separately, record the exit status, restart on loss | Continuous; no restart policy, signal handler or drain exists in the tree |
| Host resource sampling | `/proc` and host tooling | VmRSS, thread count and descriptor count against the baselines in 6.5.3.2 | Periodic; the process reports no gauge of its own |
| Bind-scope verification | Off-host connect attempt | Connection refused (curl exit `7`) confirms the loopback-only bind has not changed | After any restart or source change |
| Tree-drift check | Version control | `git status` clean against the deployed revision, since no in-repository control enforces the freeze (`README.md:2`) | Before each integration test window |

None of these practices is implemented inside the repository; each is an obligation the fixture pushes onto its host, its supervisor and its consuming pipeline. Their individual data sources, thresholds and failure semantics are specified in 6.5.2 through 6.5.5.


### 6.5.2 Monitoring Infrastructure

No monitoring infrastructure component exists in the repository: no metrics client, no log shipper, no tracing SDK, no alerting integration, no dashboard definition, and no configuration file through which any of them could be pointed at a backend. The installed tree supplies `express@5.3.0` and 64 transitive packages, none of which is an observability library, and the manifest declares that framework as its only dependency (`package.json:11-13`). The areas below therefore record a verified absence together with the evidence for it, the metric and alert definitions a conforming implementation would target, and the smallest change that would introduce each one.

| Infrastructure component | Present | Deciding evidence | Consequence |
| --- | --- | --- | --- |
| Metrics client or exporter | No | No counter, timer or registry in `server.js`; zero matches for metrics tokens in the four product files | No series can be produced or scraped |
| Log shipper, collector or agent | No | No configuration file, container file, sidecar or CI workflow anywhere in the seven-file tree | Output custody belongs entirely to the launching shell |
| Tracing SDK and context propagation | No | No tracing package; no `traceparent`, `tracestate` or `X-Request-ID` on any response | A request cannot be correlated across anything, because there is nothing to correlate |
| Alerting backend, rules or channels | No | No rule file, no webhook URL, no recipient, no rota | An evaluation result has no destination |
| Dashboard definition | No | No Grafana JSON, Kibana object, notebook or static page in the tree | Layouts exist only as a design, specified in 6.5.5.3 |
| Retention, audit or archive store | No | The process opens no log file; the descriptor table holds one listening socket and no application file | History is whatever the supervisor chose to keep |

#### 6.5.2.1 Metrics Collection

No metric is collected, aggregated or exposed. Both handlers perform one `res.type` and one `res.send` on a string literal (`server.js:5-6`), every module binding is a `const` (`server.js:1-4`), and no value changes across the process's lifetime that a gauge could reflect. There is no scrape endpoint either: `GET /metrics` answers the framework's `404` HTML page (146 bytes, `Content-Type: text/html`), so a Prometheus-style collector would record a permanent target failure rather than a metric.

| Collection model | Present | Evidence | What it would require |
| --- | --- | --- | --- |
| Scrape endpoint (pull) | No | `GET /metrics` → `404`, `text/html`, 146 bytes; no `/metrics` route registered | A route, a registry and a serializer — new application code |
| In-process agent (push) | No | No SDK among the 65 installed packages; `process.env` count 0, so no endpoint or key could be configured | A dependency plus a configuration surface that does not exist |
| Runtime built-in | No | Node.js exposes no metrics registry without a module; the only import is `express` (`server.js:1`) | An import that would be the first instrumentation line in the file |
| Host or kernel metrics | External only | One `LISTEN` row `0100007F:0BB8` in `/proc/net/tcp`; VmRSS and thread count readable from `/proc`; nothing emitted by the process | Host tooling outside the repository |

The target metric set is small because the system has two operations and no dependency. The definitions below specify what a conforming implementation would emit; the final column records what exists today to populate each one, which in every case is either nothing or an external observation.

| Metric | Type | Definition | Source available today |
| --- | --- | --- | --- |
| `http_requests_total` | Counter | Every request answered, labelled by route: `/`, `/good-evening`, or unmatched | None — no counter exists; the handlers never read the method or path |
| `http_request_duration_seconds` | Histogram | Service time per request, from dispatch to socket write | None internally; externally measured p50 0.236 ms, p95 0.755 ms over 200 sequential requests |
| `http_response_size_bytes` | Histogram | Bytes written per response, labelled by route | None internally; externally verified constant at 14 and 13 bytes |
| `http_unmatched_requests_total` | Counter | Framework `404`s, i.e. requests outside the two-route contract | None internally; distinguishable externally by `Content-Type: text/html` |
| `process_start_time_seconds` | Gauge | Moment the listen callback ran | Partially — the 41-byte stdout line, which also fires on a failed bind (`server.js:7`) |
| `process_resident_memory_bytes` | Gauge | Resident set size of the process | External only — 66,664 kB idle, 75,824 kB after a 500-request burst |
| `process_threads` | Gauge | Thread count | External only — 7, constant, with 0 child processes |
| `bind_conflicts_total` | Counter | Failed `listen` attempts | Not derivable: a conflict prints the success line and exits `0` |

The last row is the one that makes the absence consequential rather than merely tidy. Every other metric can be reconstructed from outside the process, but a bind conflict leaves no negative signal at all — not a counter, not a stderr line, not a non-zero exit — so it can only be inferred by inspecting the kernel socket table before trusting a start.

#### 6.5.2.2 Log Aggregation

No aggregation exists at any tier: no logging library, no structured format, no severity level, no shipper, no collector, no rotation and no retention policy. The application writes exactly one line in its lifetime — the readiness banner in the listen callback (`server.js:7`) — as a template literal with two interpolations and no timestamp, level, service name, process id or correlation id.

| Aggregation layer | Present | Evidence | Consequence |
| --- | --- | --- | --- |
| Logging framework and levels | No | Single `console.log`; `console.error`, `console.warn` and `console.info` counts are zero; no logger in the manifest | No format contract to parse and no severity to filter on |
| Per-request access record | No | stdout remained exactly 41 bytes and stderr 0 bytes after roughly 1,000 requests across all measurements in this section | Request history cannot be reconstructed from the service |
| Structured or JSON output | No | No `JSON` reference anywhere in `server.js`; the line interpolates two source constants | No field extraction, indexing or query is possible |
| Shipper, agent or sidecar | No | No configuration, container or orchestrator descriptor in the tree | Collection must be arranged entirely on the host |
| Rotation, retention and custody | No | The process opens no log file; descriptors are one listening socket, pipes and event-loop handles, with stdout/stderr inherited from the launching shell | Retention is a property of the supervisor's capture, not of the service |

Two further facts bound what an observer can reconstruct. The framework's `debug@4.4.3` package is installed and reads the `DEBUG` environment variable, but no application code invokes it, so setting `DEBUG` produces no output from this service (§3.4.5). And the only timestamp the system ever transmits is the runtime's `Date` response header at one-second granularity — a per-response value, not a log field. The practical consequence is stated once and applies throughout: beyond one 41-byte line per process lifetime there is nothing to aggregate, and §6.4.2.5 records the resulting security consequence as the absence of an audit trail.

#### 6.5.2.3 Distributed Tracing

Distributed tracing is not merely unimplemented but structurally inapplicable. A trace records the path of one request through multiple components; this system has one process, one hop, one synchronous handler and no outbound call of any kind, so there is no second service for a span to enter and no sampling decision to make.

| Tracing element | Present | Evidence | Note |
| --- | --- | --- | --- |
| Tracing SDK, tracer or exporter | No | Zero matches for `opentelemetry`, `otel`, `jaeger`, `zipkin`, `span`, `trace` in the product files; no such package installed | Adding one would be new application code plus a dependency the manifest does not declare |
| Trace-context propagation | No | Responses carry `X-Powered-By`, `Content-Type`, `Content-Length`, `ETag`, `Date`, `Connection`, `Keep-Alive` — and no `traceparent`, `tracestate` or `X-Request-ID` | A caller's context can neither enter nor leave the process |
| Span around handler execution | No | Each handler is a synchronous `res.type`/`res.send` with no I/O and no branch (`server.js:5-6`) | A span would contain no child work and duplicate the probe result |
| Outbound client span | Not applicable | The only import is `express`, used as a server; no client library, no second socket | There is no callee to trace |
| Correlation id in a log record | No | The single log line interpolates `hostname` and `port` only (`server.js:7`) | No log record could be joined to a request even if traces existed |

The boundary a trace would normally explain — client to listener — is reachable only from the same host (verified: refused from `10.11.0.25` and `[::1]`), so the network path a trace illuminates does not exist here. If a proxy or a second service were ever introduced, echoing an inbound `traceparent` would be the first requirement, and it would also be the cheapest observability change available: one header write in a middleware that does not currently exist.

#### 6.5.2.4 Alert Management and Alert Threshold Matrix

No alert rule, threshold, notification channel or alert lifecycle exists, and the repository contains no configuration file in which one could be declared. Alert evaluation is therefore an operator activity performed entirely outside the process, and the matrix below defines the conditions, the severity, and the signal each rule must read.

| Alert | Trigger condition | Severity | Evaluated from |
| --- | --- | --- | --- |
| Contract breach | Either route fails `200`, `text/plain`, or the exact 14- or 13-byte body on 2 consecutive probes | Critical | Synthetic probe |
| False-healthy start | Readiness line seen, but no successful connect and contract response within 5 s of launch | Critical | Supervisor stdout plus a connect attempt |
| Process absent | Supervisor records termination, or the pid no longer exists | Critical | Process table |
| Port occupied at launch | A `LISTEN` row on `0100007F:0BB8` owned by another pid before start | Critical | Kernel socket table |
| Latency drift | Probe p95 above 100 ms for 3 consecutive minutes | Warning | Synthetic probe timings |
| Unexpected termination | Terminated by signal without operator action, or exit status other than `0` | Warning | Supervisor ledger |
| Bind-scope change | Listener reachable from a non-loopback address or on IPv6 loopback | Critical | Off-host connect attempt |
| Response-drift suspicion | `200` returned with a body length other than 14 or 13, or media type other than `text/plain` | Critical | Synthetic probe assertion |
| Log-volume change | More than one stdout line per process lifetime, or any stderr output | Warning | Supervisor stream capture |
| Framework drift | `X-Powered-By: Express` absent or altered on a `200` | Warning | Response header inspection |

The latency threshold is derived rather than chosen: measured p95 was 0.755 ms over 200 sequential requests, 3.60 ms at 10-way keep-alive concurrency and 30.58 ms at 50-way concurrency, so 100 ms sits more than three times above the worst observed value and cannot flap on garbage-collection noise alone. The two rules that read host state — port occupancy and bind scope — exist because the process itself reports neither.

Severity is deliberately binary. With no degradation path — a handler cannot return a cached, partial or slower-but-valid response (`server.js:5-6`) — the system is either serving the exact contract or not, so an intermediate severity would trigger the same response, which is a restart. `Critical` marks conditions under which the fixture is not serving what its consumers assert; `Warning` marks conditions under which it still conforms but has drifted from the state the last verification recorded. Where these alerts would have to be delivered, and who would act on them, is 6.5.4.1.

#### 6.5.2.5 Dashboard Design

No dashboard exists in any form: no Grafana JSON, no Kibana saved object, no notebook, no static page. The design constraint follows directly from the absence of emitted metrics — every panel must be driven from outside the process, because the process exposes nothing.

| Dashboard tier | Audience | Panels it would carry | Data source available today |
| --- | --- | --- | --- |
| Service health | Anyone on the host | Up/down state, readiness-line age, contract-probe result for both routes, current revision | Supervisor state, synthetic probe, version control |
| Golden signals | Operator | Request rate, error rate, p50/p95/p99 latency, response size | No internal series — all four derived from probe traffic |
| Host footprint | Operator | VmRSS, thread count, open descriptors, CPU | `/proc` observation; nothing from the application |
| Change and capacity | Operator | Requests per second served, restart count, port conflicts, checkout drift | Load measurements (6.5.3.2) and version control |

A four-tier layout is complete rather than minimal for this system: a richer dashboard would display series describing the prober and the host, which is exactly what the row sources already state. 6.5.5.3 renders the layout as a diagram, and 6.5.3.2 supplies the baselines those panels would plot.


### 6.5.3 Observability Patterns

The patterns below are the ones the specification requires: health checking, performance measurement, business measurement, service-level monitoring and capacity tracking. For this system the first is real but weak and must be expressed as a contract assertion, the second and the fifth are measurable only from outside the process, the third reduces to fixture-usage accounting, and the fourth has no recorded target to monitor against. Each is documented as observed behaviour rather than as intended design.

#### 6.5.3.1 Health Checks

No health, readiness or liveness endpoint exists. Only two paths are registered (`server.js:5-6`), and every other path is answered by the framework's `404`, so a conventional probe on `/health`, `/healthz`, `/readyz` or `/livez` fails loudly rather than quietly passing — which is the one useful property of the absence.

| Probe path | Observed response | Usable as a health probe | What it proves |
| --- | --- | --- | --- |
| `/` | `200`, `text/plain; charset=utf-8`, 14 bytes | Yes — the contract probe | Socket accepted, router matched, media type and body correct |
| `/good-evening` | `200`, `text/plain; charset=utf-8`, 13 bytes | Yes — the second contract probe | The same for the second route, so a dropped route registration is visible |
| `/health`, `/healthz`, `/readyz`, `/livez` | `404`, `text/html`, 144-146 bytes | No — the path does not exist | Only that the framework's final handler answered |
| `/metrics`, `/status`, `/debug/vars` | `404`, `text/html`, 146-149 bytes | No | Nothing — no diagnostics surface exists |
| `HEAD /` | `200`, headers only, no body | Yes, for body-free liveness | The route answered without transferring the 14 bytes |

Liveness and readiness are both process properties and they do not collapse into the same question at HEAD. Liveness is process existence, which only the supervisor observes. Readiness is "the socket accepts and both routes return their exact bytes", which only a probe observes. The startup line proves neither: it is printed by the same callback that runs on a bind failure, so it establishes only that the callback executed (6.5.1.2).

| Signal class | Available | What it proves | What it cannot prove |
| --- | --- | --- | --- |
| Process exists | Yes, from the host | The runtime has not exited | That port 3000 was ever bound by this process |
| Startup line on stdout | Yes, once per launch (`server.js:7`) | The listen callback ran | That the bind succeeded, or that any later request was served |
| Contract probe returning exact bytes | Yes, from the same host | Accept, dispatch, media type and body are all correct | Nothing about capacity: the 15th concurrent caller may already be queued |
| Degraded-mode signal | No | — | The handler has one unconditional path, so no degradation state is expressible |

The correct probe is consequently a **four-part contract assertion on both routes**, not a status check. Because the response is a literal, a single exchange verifies the whole behavioural contract, and an assertion that accepts only `200` would pass against a process whose body or media type had drifted.

| Assertion | Expected value | Why it cannot be relaxed |
| --- | --- | --- |
| Status | `200` for both routes; `404` for anything else | A `404` where a `200` is expected means a route registration was lost; a `200` where a `404` is expected means a catch-all was reintroduced |
| Media type | Prefix `text/plain` | `res.type('text/plain')` is the only application-set header (`server.js:5-6`); losing it is silent contract drift |
| Body length and bytes | Exactly 14 bytes `Hello, World!\n`; exactly 13 bytes `Good evening\n` | A trimmed newline keeps the status and media type intact while breaking every consumer assertion |
| Deadline | A bounded response time per probe | There is no application timeout; a stalled exchange would otherwise hang the probe indefinitely |

#### 6.5.3.2 Performance Metrics

No performance metric is produced by the application. The values below were measured against the running process on Node.js `v22.23.5` and are the only empirical performance data the system yields; they are a baseline for a prober to compare against, not series a dashboard could plot from the service.

| Measurement | Configuration | Result | Interpretation |
| --- | --- | --- | --- |
| Sequential service time | 200 requests to `/`, one at a time, keep-alive | p50 0.236 ms, p95 0.755 ms, p99 1.042 ms, max 1.053 ms | One event-loop turn with no I/O; spread is scheduler noise |
| Throughput, moderate concurrency | 500 requests to `/good-evening`, 10 keep-alive sockets | 86 ms wall, 5,814 req/s, 500/500 exact 13-byte `200`s | Bounded by one core and the event loop, not by the application |
| Throughput, high concurrency | 500 requests to `/`, 50 keep-alive sockets | 117 ms wall, 4,274 req/s, 500/500 exact 14-byte `200`s; p50 8.28 ms, p95 30.58 ms, max 89.21 ms | Saturation appears as queueing latency, never as rejection |
| Response size | Both routes | Constant 14 and 13 bytes | A single change in either length is a contract break |
| Readiness latency | Spawn to the stdout line | 88 ms | Startup is dominated by Node.js module loading, not by the bind |
| Memory | `/proc/<pid>/status` VmRSS | 66,664 kB idle, 75,824 kB after the 10-socket burst, 73,004 kB after the 50-socket burst | Grows with connection churn, not with retained state |
| Threads and child processes | `/proc/<pid>/task` | 7 threads, 0 child processes, constant | No worker, cluster or child-process usage |
| Open descriptors | `/proc/<pid>/fd` | 23 total, of which 1 is the listening socket; no log or data file | A rising count would indicate leaked connections |

These figures agree with the capacity measurements recorded in §6.1.3 (5,747 req/s at 10 keep-alive sockets; p50 0.21 ms for one-at-a-time requests on a 16-CPU host), which is the expected agreement for two runs of the same synchronous handlers. Two properties make the numbers usable as thresholds: they are reproducible because no handler performs I/O or allocates a data structure per request, and the p95-to-max spread stays under two orders of magnitude, so a latency alert can sit well above baseline without flapping — the basis of the 100 ms warning in 6.5.2.4.

#### 6.5.3.3 Business Metrics

The system has one business function: to be a stable target for the backprop integration pipeline named in `README.md:2` (feature F-004) by answering its two contract requests identically every time (feature F-001). Business metrics therefore measure whether the fixture is fulfilling that role, not whether users are transacting. None is instrumented; each is derivable externally, and the two routes introduced at HEAD make conformance a per-route measure rather than a single one.

| Business metric | Feature | Definition | Derivable from |
| --- | --- | --- | --- |
| Requests served | F-001 | Count of answered contract requests during a test window | Prober or caller-side accounting; the process logs nothing per request |
| Contract conformance rate | F-001 | Share of probe exchanges matching status, media type and exact body on both routes | Synthetic probe outcomes (6.5.3.1) |
| Route separation integrity | F-001 | Whether `/` still returns 14 bytes and `/good-evening` 13, and whether unnamed paths still return `404` | Probe against all three outcomes |
| Fixture availability | F-002 | Share of the test window during which the socket accepted and both routes conformed | Probe availability, not process uptime |
| Baseline integrity | F-004 | Whether the deployed tree equals the revision that was verified | Version control; the repository has no runtime self-report |
| Integration outcome attribution | F-004 | Whether a pipeline failure occurred while the fixture was conforming | Requires the conformance series above; a conforming fixture shifts blame to the pipeline |

Baseline integrity carries the most weight. `README.md:2` freezes the project and no in-repository mechanism enforces the freeze, so a silent edit to `server.js:5-6` would invalidate every downstream assertion while leaving the service apparently healthy — a trimmed newline still returns `200` with `text/plain`. Comparing the deployed tree against the verified revision is the only business-relevant integrity check the system admits, and it must be performed outside the repository.

#### 6.5.3.4 SLA Monitoring and SLA Requirements

No service-level agreement, objective or indicator is recorded anywhere in the repository: the product files contain zero matches for `sla`, `slo`, `uptime`, `dashboard` and `monitor`, and §5.4.5 records the same absence from the cross-cutting angle. There is consequently nothing to monitor against, and the table below documents the requirement position rather than comparing performance with a target.

| SLA dimension | Recorded target | Observed position | Monitoring method available |
| --- | --- | --- | --- |
| Availability | None | Process-level only; no in-process restart, retry or degraded mode | Contract probe from the same host |
| Latency | None | p50 0.236 ms, p95 0.755 ms sequential; p95 30.58 ms at 50-way concurrency | Probe timing held externally |
| Throughput | None | 5,814 req/s at 10 keep-alive sockets; 4,274 req/s at 50-way | Load generation from the same host |
| Error rate | None | No application error path; `404` for unmatched paths, `400`/`431` from the parser | Probe classification of status and content |
| Recovery time | None | One process start plus port availability; readiness line measured at 88 ms after spawn | Supervisor timestamps |
| Recovery point | Not applicable | No state is held, so no loss is possible | Not measurable, and not needed |

The only defensible SLA formulation is the exact contract rather than a percentage: for every request to `/` from the same host, `200` with `Content-Type: text/plain; charset=utf-8` and exactly 14 bytes `Hello, World!\n`; for every request to `/good-evening`, `200` with the same media type and exactly 13 bytes `Good evening\n`; and `404` for every other path or verb. Three qualifications belong with it. Availability computed from probe samples measures the host and the supervisor, not the application, because the application contributes no restart or retry capability of its own. Recovery time is bounded by process start only when `node_modules` is already installed — the tracked lockfile declares no dependency, so `npm ci` fails and `npm install` is a prerequisite of any reconstructed host (§6.1.4). And an "availability" figure cannot distinguish a process that is down from a process that is up but not serving, which is exactly the blind spot the false-healthy start creates.

#### 6.5.3.5 Capacity Tracking

No capacity counter, watermark or limit is declared in the repository: no `engines` floor, no heap flag, no cgroup or resource limit, no connection cap, no rate limiter and no autoscaler descriptor. Capacity is whatever the host grants one Node.js process, and the measurable ceilings are those of the single event loop and the fixed port.

| Capacity dimension | Observed or structural limit | Tracked internally | Planning implication |
| --- | --- | --- | --- |
| Instances per host | Exactly one — a second copy cannot bind `127.0.0.1:3000` | No | Treat port 3000 as exclusive; the second copy exits `0` silently, so a duplicate is harder to notice than a crash |
| Requests per second | 5,814 at 10 keep-alive sockets; 4,274 at 50-way, on the test host | No | Size expectations per host, not per replica; regard ~5,000 req/s as the achievable envelope |
| Memory | 66,664 kB idle rising to about 75,800 kB after load; nothing caps it | No | Watch VmRSS externally; growth indicates connection churn, not retained state |
| Concurrency | Bounded by the OS accept backlog and the single event loop; no application knob | No | Overload surfaces as rising latency, never as `429` or a queue-depth signal |
| Reachability scope | Loopback IPv4 only; IPv6 loopback and off-host addresses refused | No | Capacity beyond one host requires a bind change that the freeze policy discourages (`README.md:2`) |
| Runtime floor | Node.js 18 or newer, from `express`'s `engines` field; the manifest declares none | No | An unsupported runtime fails at `require('express')` before any listener exists |

Capacity tracking is therefore a host-level exercise with two application-level invariants: the process count per host must not exceed one, and the port must be free before each launch. Because no metric is emitted, saturation has to be inferred from probe latency or host CPU pressure — the application can report neither load nor queue depth (§5.4.1, §6.1.3).


### 6.5.4 Incident Response

No incident-response artefact exists in the repository: no alert-routing configuration, no escalation policy, no on-call rota, no runbook, no post-mortem template and no improvement tracker. The seven tracked files contain no operational document other than the Project Guide's prose, and the four product files return zero matches for `incident`, `runbook`, `postmortem`, `alert`, `todo`, `fixme`, `roadmap`, `backlog`, `known issue` and `workaround`; there is no `.github` directory, no `CHANGELOG`, and no git tag. The procedures below are therefore derived from measured runtime behaviour rather than read from a document.

Two facts shape every procedure in this sub-section. First, the failure vocabulary is nearly binary — the process either serves both contract responses or is not running — because each handler has one unconditional path (`server.js:5-6`). Second, the diagnostic vocabulary is three items: the startup line, the exit status, and whatever the runtime wrote to stderr. The startup line is not trustworthy on its own (6.5.1.2), which leaves the exit status and a socket probe as the only dependable evidence.

#### 6.5.4.1 Alert Routing

No routing exists and no destination is defined for any alert: the repository names no team, channel, webhook, ticket queue or recipient. `README.md:1-2` names the project and its purpose but no owner, and `package.json:9` records only an author string for the package.

| Routing element | Present | Evidence | Consequence |
| --- | --- | --- | --- |
| Notification channel or webhook | No | No configuration file of any kind among the seven tracked files | Delivery must use whatever tooling the host already has |
| Recipient, team or owner record | No | Two-line README; no `CODEOWNERS`; the manifest's `author` field is not an operational owner | No one is designated to receive anything |
| Alert-to-signal binding | No | No rule file, and no metrics endpoint for a rule to read (`/metrics` → `404`) | A rule would have to evaluate an external probe, not a service series |
| Dead-man or heartbeat check | No | No periodic emitter; the only periodic signal is the absence of output after the single startup line | Only a supervisor that holds the process handle can notice a silent death |
| Runbook reference in an alert | No | No runbook exists (6.5.4.3) | An alert could carry no remediation link |
| Incident record or ticket integration | No | No tracker configuration, no issue template, no exported issues | Incidents would be recorded, if at all, outside the repository |

The one routing path that functions today is the supervisor's process handle: the supervisor spawned the process, so it observes the exit status directly and needs no routed alert. That path is precisely what the false-healthy start defeats, because a bind conflict produces exit status `0`. Routing therefore has one prerequisite before it has a destination — a socket-level contract probe, as specified in 6.5.2.4 and 6.5.3.1 — and one open remediation recorded in the delivery record: attaching a listener `error` handler so an occupied port exits non-zero instead of printing a success line (`blitzy/documentation/Project Guide - b93b6c6c-….md:90,175`).

#### 6.5.4.2 Escalation Procedures

No escalation procedure, severity model, response-time commitment or hand-off path exists. Because the system exposes two observable states, the natural escalation ladder has two rungs, and both are occupied by whoever launched the process.

| Escalation trigger | Recognized by | Response the system permits | Documented owner |
| --- | --- | --- | --- |
| Port 3000 already held at launch | Kernel socket table, or a supervisor that probes rather than reading stdout | Stop the incumbent, or start the replacement only after the port is free; the failed start itself reports nothing | None recorded |
| Readiness line printed but socket not accepting | Supervisor probing immediately after the line | Treat the start as failed and reconcile the port before relaunching | None recorded |
| Termination by `SIGTERM` or `SIGINT` | Supervisor exit ledger: process ends by signal, with no shutdown output | Relaunch; there is no state to reconcile and no drain that could complete | None recorded |
| Contract probe failing while the process runs | External prober | Relaunch, and if the failure recurs restore the deployed tree from the verified revision | None recorded |
| `Cannot find module 'express'` on stderr | Supervisor stderr capture; non-zero exit before any bind | Run `npm install` in the checkout, then start again | None recorded |
| Listener reachable off-host | Off-host connect attempt succeeding where `curl exit 7` was expected | Treat as a source change and a contract break; investigate before serving the pipeline | None recorded |

Severity collapses for the same reason it does in 6.5.2.4: with no partial service, every incident is a total outage of the fixture and every remedy is a restart or a restore. Escalation beyond the launcher is a question about the consuming pipeline's own on-call arrangement, not about this repository, which records no ownership of any kind.

#### 6.5.4.3 Runbooks

No runbook file exists. The procedures below are the operational steps the observed behaviour supports, documented here so that the absent runbook has an authoritative substitute. Readiness was measured at 88 ms from spawn to the stdout line, so a startup window of a few seconds is generous; every other timing in the table follows from the contract probe.

| Scenario | Detection | Procedure | Verification |
| --- | --- | --- | --- |
| Cold start | Operator action | Confirm `node_modules` exists, confirm port 3000 is free, run `node server.js` | Readiness line, then a socket connect and both contract probes |
| Occupied port | Readiness line appears but the socket refuses, or the socket table shows a foreign `LISTEN` on `0100007F:0BB8` | Identify and stop the process holding the port, then relaunch | Readiness line, then both contract probes; note the failed start exits `0` and must not be trusted |
| Unexpected termination | Supervisor records the exit; `SIGTERM` or `SIGINT` leaves no shutdown line | Relaunch; no drain, no state and no cache to reconcile | Both contract probes |
| Contract breach | Probe returns a status, media type or body length other than `200`/`text/plain`/14 and 13 | Compare the deployed tree against the verified revision, restore it, relaunch | Full four-part assertion on both routes, not a status check |
| Missing dependency | `Cannot find module 'express'` on stderr with a non-zero exit and no listener | `npm install` in the checkout, then start again; `npm ci` cannot succeed because the tracked lockfile declares no dependency | Readiness line, then both contract probes |
| No startup output | No readiness line within the startup window, process still alive | Confirm the port state, terminate the process, relaunch | Readiness line, then both contract probes |
| Tree drift | Version-control comparison reports a difference from the verified revision | Restore the tree; there is no build or install step beyond `npm install` | `git status` clean, then both contract probes |

Every procedure shares three properties, and they are the runbook's substance: no provisioning step is required once `node_modules` exists, no state is ever reconciled because nothing is persisted, and no recovery is partial because the responses are literals. That is why seven scenarios reduce to two actions — relaunch, or restore the tree — and one assertion, the four-part contract on both routes.

#### 6.5.4.4 Post-Mortem Processes

No post-mortem process, template or record exists, and none could have been produced: the repository has ten commits across all refs, no tags, no issues, no `CHANGELOG` and no templates. A post-mortem is nonetheless constrained by what evidence survives an incident, and that constraint determines which questions can be answered at all.

| Post-mortem question | Answerable | Surviving evidence |
| --- | --- | --- |
| When did the incident begin? | Weakly | The supervisor's observation time or the caller's failure time; the process emits no timestamp of its own |
| Why did the process stop? | Partly | Exit status and signal for terminated processes; for a bind conflict, nothing — the process exits `0` with empty stderr |
| Which requests were affected? | No | No access log, no counters, no correlation header; stdout holds one line per process lifetime |
| How long was service degraded? | Only at probe granularity | Probe success and failure samples held by the supervisor |
| Was the fixture or the pipeline at fault? | Yes | The contract probe result plus a version-control comparison of the deployed tree |
| Has this failure happened before? | No | No incident record, no tag and no release marker to correlate against |

The third row is the decisive gap: request-level forensics is impossible by construction, so a post-mortem for this fixture can establish whether the process was up, whether both routes conformed, and whether the tree was unmodified, and can never establish which callers were impacted or how many requests failed. Any post-mortem written for this system should state that limitation explicitly rather than imply coverage it cannot have. The fifth row is the compensating strength: because the contract is exact, a probe result plus a tree comparison can attribute an integration failure to the fixture or to the pipeline with no ambiguity.

#### 6.5.4.5 Improvement Tracking

No improvement-tracking mechanism exists inside the repository: no `TODO`, `FIXME`, `HACK`, `XXX`, `roadmap`, `backlog`, `known issue`, `workaround` or `tech debt` marker appears in any product file, there is no `.github` directory, no issue template, no `CHANGELOG`, and `git tag -l` is empty.

| Improvement mechanism | Present | Evidence | Effect on the record |
| --- | --- | --- | --- |
| In-code markers | No | Zero matches for every marker vocabulary across the product files | No deferred work is recorded anywhere in the code |
| Issue tracker artefacts | No | No `.github` directory, no templates, no exported issues | Improvements are invisible to anyone reading the repository |
| Changelog or release notes | No | No `CHANGELOG`; `package.json:3` remains `1.0.0` although the surface changed from one catch-all route to two | A behaviour change carries no release marker |
| Version history | Ten commits, no tags | `git log --all`; `git tag -l` empty | The only baseline comparison available is against a commit id |

The single improvement record that does exist is prose in the delivery record, `blitzy/documentation/Project Guide - b93b6c6c-….md` §1.4 and §2.2: five open path-to-production items with hour estimates, one of which is the monitoring defect — "no listener `error` handler: on a held port the process prints the success line and exits 0" (1.5 h, Engineering). The other four concern the lockfile, dependency pinning, the missing contract test and response hardening. None is machine-tracked, none has an assigned individual, and none is visible from the code, so improvement tracking for this repository is necessarily external and, in practice, limited to comparing the deployed tree with the revision that was last verified.


### 6.5.5 Required Diagrams

The three diagrams below depict the monitoring architecture as it actually exists: every collection and evaluation function sits outside the repository, and every mechanism the specification asks for is drawn as an explicitly absent node. They derive from `server.js`, from the measurements recorded in 6.5.1 through 6.5.4, and from the seven-file tracked inventory.

| Diagram | What it establishes | Evidence basis |
| --- | --- | --- |
| Monitoring architecture (6.5.5.1) | The process boundary is the dividing line: one socket and one log statement inside, the whole monitoring system outside | `server.js:1-7`; `/proc` and socket-table observation |
| Alert flow (6.5.5.2) | Three questions asked from outside, one binary action, and no destination for a notification | Probes and exit-status measurements |
| Dashboard layout (6.5.5.3) | Four tiers, every panel fed externally, one panel structurally unavailable | Measured baselines in 6.5.3.2 |

#### 6.5.5.1 Monitoring Architecture

```mermaid
flowchart TD
    subgraph OUTSIDE["Outside the repository - the entire monitoring system"]
        SUP["Supervisor<br/>spawns node server.js and holds the exit handle"]
        PROBE["Synthetic prober<br/>asserts status, media type, length and body on both routes"]
        HOSTTOOL["Host tooling<br/>reads proc files for VmRSS, threads, descriptors"]
        SOCKCHK["Socket check<br/>LISTEN row 0100007F:0BB8"]
        OPS["Operator judgement<br/>no alert backend is configured"]
    end
    subgraph INSIDE["Inside the Node.js process - no instrumentation at all"]
        PROC["node server.js<br/>one event loop, 7 threads"]
        SOCK["Listening socket 127.0.0.1:3000<br/>IPv4 loopback only"]
        ROUTER["Express router<br/>two literal GET layers"]
        ROOTH["GET / handler<br/>200 text/plain, 14 bytes"]
        EVEH["GET /good-evening handler<br/>200 text/plain, 13 bytes"]
        FINAL["finalhandler<br/>404 HTML page"]
        READY["console.log in the listen callback<br/>41-byte readiness line"]
    end
    ABSENT["Absent from the repository:<br/>metrics endpoint, log shipper, tracing SDK,<br/>alert rules, dashboard definition, retention policy"]
    SUP -->|"launch"| PROC
    PROC --- SOCK
    SOCK --> ROUTER
    ROUTER -->|"slash matches"| ROOTH
    ROUTER -->|"slash good-evening matches"| EVEH
    ROUTER -->|"nothing matches"| FINAL
    READY -->|"also printed when the bind fails"| SUP
    PROBE -->|"GET / and GET /good-evening"| SOCK
    ROOTH -->|"14-byte body"| PROBE
    EVEH -->|"13-byte body"| PROBE
    HOSTTOOL -.->|"observes the process"| PROC
    SOCKCHK -.->|"confirms the bind"| SOCK
    SUP -->|"exit status, 0 on a bind conflict too"| OPS
    PROBE -->|"pass or fail sample"| OPS
    HOSTTOOL -->|"resource reading"| OPS
    OPS -.-> ABSENT
    classDef missing fill:#ffffff,stroke:#999999,stroke-dasharray: 5 5
    class ABSENT missing
```

Three features of the diagram carry the finding. The only edge leaving the process toward the supervisor is the readiness line, and it is unreliable because the same callback runs on a bind failure, so a supervisor that gates solely on stdout can record a healthy start for a process that never served. The prober's edge enters the listening socket rather than any application function, which is why its data describes the prober's view of the service and never the service's internal state. And `ABSENT` has no solid incoming edge: nothing in the application could feed a monitoring backend even if one existed.

#### 6.5.5.2 Alert Flow

```mermaid
flowchart TD
    subgraph SIGNALS["Signals available today"]
        S1["Exit status and terminating signal"]
        S2["stderr: Cannot find module express"]
        S3["Readiness line on stdout, 41 bytes"]
        S4["Probe result on both contract routes"]
        S5["Kernel socket table row"]
        S6["Host reading: VmRSS, threads, descriptors"]
    end
    subgraph EVAL["Evaluation, performed outside the repository"]
        E1{"Process alive?"}
        E2{"Readiness line seen?"}
        E3{"Both routes conform byte for byte?"}
        E4{"Listener loopback only?"}
    end
    subgraph ACTION["Action available - relaunch or restore"]
        A1["Free port 3000, then relaunch"]
        A2["Restore the tree from the verified revision, relaunch"]
        A3["Re-probe both routes"]
        A4["No action - alert closes"]
    end
    ALERTABS["Absent from the repository:<br/>routing table, notification channel,<br/>on-call rota, escalation policy"]
    S1 --> E1
    S3 --> E2
    S4 --> E3
    S5 --> E4
    S2 --> A1
    E1 -->|"no"| A1
    E2 -->|"no within the startup window"| A1
    E2 -->|"yes, but the socket refuses"| A1
    E2 -->|"yes and the socket accepts"| E3
    E3 -->|"no"| A2
    E3 -->|"yes"| A4
    E4 -->|"no, reachable off-host"| A2
    E4 -->|"yes"| A4
    A1 --> A3
    A2 --> A3
    A3 --> A4
    S6 --> CAP["Capacity review only<br/>no automated response exists"]
    E1 -.->|"nowhere to send a notification"| ALERTABS
    classDef missing fill:#ffffff,stroke:#999999,stroke-dasharray: 5 5
    class ALERTABS missing
```

The dashed edge from the first evaluation question is the whole incident-response finding: the question can be answered from outside, but the answer has no destination inside the repository, because no channel, recipient or policy is recorded in its seven files. The two branches that both lead to `Free port 3000, then relaunch` are equally instructive — a missing readiness line and a readiness line printed over a refused socket are the same failure seen at different moments, and the process reports neither of them correctly on its own.

#### 6.5.5.3 Dashboard Layout

```mermaid
flowchart TD
    subgraph ROW1["Tier 1 - service health, probe cadence"]
        P1["Up or down<br/>supervisor state"]
        P2["Readiness age<br/>time since the stdout line"]
        P3["Contract probe<br/>both routes pass or fail"]
        P4["Deployed revision<br/>matches the verified tree"]
    end
    subgraph ROW2["Tier 2 - golden signals, probe derived only"]
        P5["Request rate<br/>probe-generated traffic"]
        P6["Error rate<br/>non-200 or wrong body bytes"]
        P7["Latency p50 and p95<br/>0.236 and 0.755 ms baseline"]
        P8["Response size<br/>14 and 13 bytes, constant"]
    end
    subgraph ROW3["Tier 3 - host footprint, proc cadence"]
        P9["Resident memory<br/>66.7 MB idle, 75.8 MB loaded"]
        P10["Threads<br/>7, constant"]
        P11["Open descriptors<br/>23 total, one listener"]
        P12["CPU<br/>host tooling only"]
    end
    subgraph ROW4["Tier 4 - capacity and change, hourly"]
        P13["Peak requests per second<br/>5,814 at 10-way concurrency"]
        P14["Restart count<br/>supervisor ledger"]
        P15["Port conflicts<br/>socket-table observations"]
        P16["Service-side series<br/>unavailable"]
    end
    NOTE["Every panel is fed from outside the process:<br/>the application emits one 41-byte line and an exit status"]
    NOTE -.-> P16
    classDef missing fill:#ffffff,stroke:#999999,stroke-dasharray: 5 5
    class P16 missing
```

| Tier | Question it answers | Source of every data point | Failure it would hide |
| --- | --- | --- | --- |
| Service health | Is the fixture available, conforming and unmodified? | Supervisor state, contract probe, version control | None — this tier is the complete health picture |
| Golden signals | What does the fixture look like under test load? | Probe traffic only; the service reports no series | A prober-side fault masquerading as a service fault |
| Host footprint | Is the host the constraint? | `/proc` sampling outside the repository | Application-internal saturation, which is invisible here |
| Capacity and change | Has anything changed or saturated? | Load measurements and the supervisor ledger | Divergence from the verified baseline, which only version control detects |

The layout is complete rather than provisional at four tiers because the underlying signal set is complete at four items. The single unavailable panel is deliberate: no service-side series exists, so any panel that claimed to show one would be displaying the prober instead.


### 6.5.6 References

Every claim in this section rests on one of the repository's seven tracked files, on a measurement taken against the running process under Node.js `v22.23.5` with `express@5.3.0` and npm `11.21.3`, or on a section of this specification that establishes the same fact from another angle. No vendor documentation and no monitoring standard was used to infer repository behaviour.

**Repository files and folders**

- `server.js` — the whole runtime surface: `require('express')` (line 1), the application object (line 2), the loopback and port literals `127.0.0.1:3000` (lines 3-4), the two unconditional `res.type('text/plain').send(...)` handlers that never dereference `req` (lines 5-6), and `app.listen` whose callback writes the single readiness line (line 7). Establishes the absence of metrics, structured logging, tracing, health routes, signal handlers and per-request records, and the fact that the readiness callback ignores its argument.
- `package.json` — identity `hello_world` `1.0.0` (line 3), the placeholder `test` script that echoes and exits `1` (line 7), the author string (line 9), MIT licence (line 10), the single dependency range `"express": "^5"` (lines 11-13), an absent `main` target (line 5), and no `engines`, `start` or `bin` field. Establishes that no observability package is declared and that no lifecycle hook exists to attach a collector to.
- `package-lock.json` — `lockfileVersion` 3 with a root-only `packages` map (lines 6-11): no resolved dependency and no integrity hash. Establishes that the 65 installed packages are not represented in version control, which is why the framework version — and therefore the false-healthy bind behaviour — is unpinned.
- `README.md` — two lines naming the project `hao-backprop-test` and stating "test project for backprop integration. Do not touch!" (line 2). Establishes the fixture purpose behind every business metric in 6.5.3.3 and the unenforced freeze that makes tree-drift checking the only integrity signal.
- `test.blitzyignore.txt` — 0 bytes; an empty placeholder rather than an ignore list, so no path was excluded from the evidence base.
- Repository root `""` — seven tracked files, no code subdirectory, no configuration file, no container file, no CI workflow, no runbook and no dashboard definition; plus the untracked `node_modules/` and a root `tech_spec.md` that is byte-identical (579,637 bytes) to the tracked design authority.
- `blitzy/documentation/Technical Specifications.md` — the design authority written against predecessor commit `835878c`: its own `## 6.5 Monitoring and Observability` occupies lines 3901-4374 and is the source of the five stale claims reconciled in 6.5.1.1; its `### 3.4.3` (lines 864-870) and `### 5.4.1`/`### 5.4.2` (lines 2098-2124) record the same absence from the technology and cross-cutting angles.
- `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` — the delivery record: the observability row of its compliance matrix (line 152), its runtime-validation notes on start-up signalling (lines 120-133), the open risk "on an occupied port the process prints the success line and exits 0" (line 175), the start-up signalling work item (line 90), the troubleshooting table for occupied ports and `npm ci`, and the five-item remaining-work table in §2.2 cited in 6.5.4.5.
- `node_modules/express/lib/application.js` — the `app.listen` implementation at lines 598-605, which wraps the callback in `once()` and registers it on the socket's `error` event as well as `listening`; this is the mechanism behind the false-healthy start documented in 6.5.1.2 and 6.5.3.1. The default settings block (lines 91-99) supplies `x-powered-by` and the weak `ETag` cited as framework drift signals.
- `node_modules/express/package.json` — version `5.3.0` and the `engines` floor of Node.js 18 or newer, which is the runtime requirement recorded in 6.5.3.5.
- `node_modules/` — the resolved tree of 65 packages installed beside the checkout; establishes that a framework, not the application, produces `X-Powered-By`, `ETag`, the `404` page and the bind-failure behaviour.

**Runtime measurements against the running process**

- Startup: exactly 41 bytes on stdout (`Server running at http://127.0.0.1:3000/` plus newline) and 0 bytes on stderr, with the readiness line observed 88.0 ms after spawn.
- Log hygiene: stdout and stderr remained at 41 and 0 bytes after roughly 1,000 requests across the sequential, 10-socket and 50-socket measurement runs, establishing the absence of any per-request record.
- Contract probes: `GET /` → `200`, `text/plain; charset=utf-8`, 14 bytes, `ETag: W/"e-YP3pwjELDUytTauNEmsEOH77ook"`; `GET /good-evening` → `200`, same media type, 13 bytes, `ETag: W/"d-7fFyiNLFhmJrNT+BforqesSHNow"`.
- Absence of probe surfaces: `/health`, `/healthz`, `/readyz`, `/livez`, `/metrics`, `/status`, `/debug/vars`, `/nonexistent` and `/admin` each returned the framework `404` HTML page (144-150 bytes) carrying `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff`; no response carried `Server`, `X-Request-ID`, `traceparent` or a timing header.
- Latency and throughput over loopback with keep-alive: 200 sequential requests p50 0.236 ms, p95 0.755 ms, p99 1.042 ms, max 1.053 ms; 500 requests over 10 sockets in 86 ms (5,814 req/s, 500/500 exact) with p95 3.60 ms; 500 requests at 50-way concurrency in 117 ms (4,274 req/s, 500/500 exact) with p50 8.28 ms, p95 30.58 ms, max 89.21 ms.
- Process footprint from `/proc`: VmRSS 66,664 kB idle, 75,824 kB after the 10-socket burst and 73,004 kB after the 50-socket burst; 7 threads; 0 child processes; 23 descriptors of which 1 is the listening socket and none is a log or data file.
- Bind behaviour: a second `node server.js` while the port was held printed the 41-byte success line, wrote 0 bytes to stderr, exited with status `0`, and left the incumbent serving `GET /` with 14 bytes.
- Signal behaviour: `SIGTERM` and `SIGINT` both terminated the process by signal with no shutdown line and no change to either stream.
- Reachability: the listener appears in `/proc/net/tcp` as `0100007F:0BB8` in state `0A` (LISTEN); connections to the host address `10.11.0.25:3000` and to IPv6 `[::1]:3000` were both refused (curl exit `7`).
- Vocabulary sweeps of the four product files returned zero matches for all 31 monitoring tokens, and zero matches for `todo|fixme|hack|xxx|roadmap|backlog|tech debt|workaround|known issue|retro`; `git tag -l` is empty and `git log --all` holds ten commits.

**Cross-referenced sections of this specification**

- §2.1 — features F-001, F-002 and F-004, which define the business metrics in 6.5.3.3.
- §3.4.3 and §3.4.5 — the technology-stack absence of monitoring tools and the finding that the installed `debug` package never produces output, relied on in 6.5.2.2.
- §5.4.1, §5.4.2 and §5.4.5 — the cross-cutting observability, logging and SLA positions that 6.5.1 through 6.5.3 extend into a full monitoring treatment.
- §6.1.3 and §6.1.4 — earlier capacity measurements and restart-only recovery, used in 6.5.3.2 and 6.5.3.4.
- §6.3.2.7, §6.3.3.1 and §6.3.4.4 — the consumer contract, the framework-owned `listening`/`error` lifecycle, and the false-success bind contract that 6.5.1.2 and 6.5.4.1 corroborate from the telemetry angle.
- §6.4.2.5 and §6.4.3.5 — the absent audit trail and compliance position that 6.5.2.2 records as a logging consequence.


## 6.6 Testing Strategy

### 6.6.1 Testing Approach

**Detailed Testing Strategy is not applicable for this system.** The delivered system is seven lines of CommonJS: an Express application object, two constant `GET` handlers bound to `127.0.0.1:3000`, and a listener whose only callback writes one line to stdout (`server.js:1-7`). It ships no test file, no test framework, no dev dependency and no pipeline, and the single script a pipeline could call — `test` at `package.json:7` — is the unmodified `npm init` placeholder, so `npm test` prints `Error: no test specified` and exits `1` (verified in this checkout).

Four independent findings establish the determination. Each is decided by the code and the manifests rather than by a policy statement:

- **No test infrastructure exists to extend.** `package.json` declares one dependency and no `devDependencies` key (`package.json:11-13`). A filename sweep of the whole tree returns no `*.test.*`, `*.spec.*`, `.yml`, `.yaml`, `Makefile`, `Jenkinsfile`, `.sh`, `.toml` or `.ini` file, and only two directories exist — `blitzy` and `blitzy/documentation`, both prose. A token sweep of the four product files for `jest`, `mocha`, `vitest`, `supertest`, `describe(`, `node:test` and `coverage` returns zero matches. Constraint **C-07** records the same absence, and **C-05** makes adding a framework a deliberate change to a one-package dependency surface.
- **The behavioural surface is two literals plus framework defaults.** Both handlers ignore `req` entirely (`server.js:5-6`), so no header, path parameter, query string or body reaches application logic. There is no branch, loop, exception path, `await` or `process.env` read in the file. Everything a test can assert is either a constant in the source or an Express 5 default that assumption **A-06** makes part of the contract.
- **There is no unit-testable interface.** `server.js` exports nothing: `require('./server.js')` returns `{}` with zero keys, prints the readiness line and binds `127.0.0.1:3000` as a side effect of loading (measured, and the process then stays alive). `package.json:5` additionally points `main` at an `index.js` that is absent from the tree, a gap recorded as **F-006-RQ-003**.
- **No component calls for a heavier test tier.** There is no datastore or cache (§6.2), no outbound integration (§6.3), no identity, session or cryptographic code (§6.4), and no UI — both routes answer `text/plain`, and no HTML, template, stylesheet or static-file middleware exists.

What does remain, and what 6.6.1.3 through 6.6.1.5 specify in full, is the **basic unit-level testing approach** the fixture admits: a dependency-free, black-box contract test that spawns `node server.js` as a child process and asserts the exact status, media type and bytes of both routes, plus the framework behaviour the contract does not name, directly over loopback HTTP. 6.6.2 and 6.6.3 then describe automation and metrics for that approach as a proposed baseline, because the repository satisfies neither today.

Two constraints bound every recommendation below. The repo is frozen by instruction — `README.md:2`, "test project for backprop integration. Do not touch!" (**C-08**) — so admitting a suite is a recorded change decision, not routine work. And the delivery record prices exactly that change at 4.0 hours as **F-006-RQ-004**, "`npm test` must run an automated contract check", the only testing work it tracks.

#### 6.6.1.1 Applicability Determination

The determination is applied per test level rather than asserted wholesale, so that a future contributor cannot infer coverage the repository does not provide.

| Testing area | Applicability | Basis |
| --- | --- | --- |
| Unit testing, in-process and module level | Not available without a source change | `require('./server.js')` returns `{}` and binds the port as a load side effect (measured); no `module.exports`; `main` names an absent `index.js` |
| Unit testing, process level and black box | Applicable — the adopted baseline | Two constant contracts, two framework-default sets, one readiness line, all observable over loopback HTTP |
| Integration testing, API | Applicable in one narrow form: the loopback exchange | One listener, two literal routes, no schema, no versioning, no content negotiation, no authentication challenge |
| Integration testing, database, cache, queue | Not applicable | No driver, ORM, schema, migration, queue client or file write in the tree; §6.2 reaches the same determination |
| Integration testing, external services | Not applicable | No outbound call, SDK, webhook or broker; the only import is `express`, used as a server (`server.js:1`) |
| End-to-end testing, UI | Not applicable | No markup, stylesheet, script asset, template engine or static middleware; both routes answer `text/plain` |
| End-to-end testing, user journey | Applicable, and identical to the process-level test | The one journey is start the process, send a request, receive the constant response |
| Performance and load testing | Marginal — smoke baseline only | No target is recorded anywhere (**C-07**); measured p95 0.787 ms sequential and 5,764 req/s at 10 keep-alive sockets |
| Security testing | Limited to binding drift and inertness regressions | No authentication, authorization, TLS, session, secret or input handling to attack (§6.4, **C-04**) |
| CI/CD-integrated testing | Not present | No workflow, pipeline, hook, lint configuration or container file in the seven-file tree (§3.6.5) |

**Reconciliation with the tracked design authority.** `blitzy/documentation/Technical Specifications.md` carries its own `## 6.6 Testing Strategy` (lines 4376-4780) written against predecessor commit `835878c`, when `server.js` was a dependency-free `http` module answering every path and verb identically. Six of its findings are false at HEAD `774f3aa`, and the corrections matter because three of them change what a test must assert.

| Tracked document's claim (baseline `835878c`) | Behaviour at HEAD `774f3aa` | Evidence |
| --- | --- | --- |
| "Every request is answered identically"; assertions T-05 and T-06 require path and method independence | Only `/` and `/good-evening` answer `200`; `/nope` and `POST /` answer the framework `404`, so path and method are exactly what a test must discriminate | Probe matrix, this checkout |
| T-09: "Second instance exits `1` with `EADDRINUSE`; first instance keeps serving" | Prints the success line, writes nothing to stderr, exits `0`, and the incumbent keeps serving — a suite can pass against the wrong process | Measured twice; `node_modules/express/lib/application.js:598-605` |
| T-03 and T-07: "the response header set is exactly five headers" and "no `ETag`" | Nine headers on a `200`: `X-Powered-By`, `ETag`, `Date`, `Connection` and `Keep-Alive` beyond the four named | Response header dump |
| "The dependency graph is empty, so `npm ci` resolves nothing and cannot drift" | 65 packages resolve and install; `npm ci` aborts with `EUSAGE` | `npm ls --depth=0`; `npm ci` |
| "`server.js` is 14 lines", handlers at lines 6-10, `x-powered-by` absent | 7 lines; handlers at 5-6; listener at 7; `X-Powered-By: Express` on every response | `server.js`; observed headers |
| Suite timings of 87.5 ms and 132 ms for two assertions | A three-assertion suite measures 147.2 ms of test time, 177 ms of wall clock | TAP output; measured wall clock |

Where the tracked document and the code disagree, the code governs. The Express rewrite (`169280d`, `3134f2b`) is what invalidated the path-independence assertions, the header count and the bind-failure expectation, so the assertion inventory in 6.6.1.2 is stated for HEAD rather than inherited.

#### 6.6.1.2 Test Strategy Matrix

The matrix pairs each test level with the surface that actually exists at HEAD and the approach adopted for it. Rows marked not applicable are retained so that the absence of a tier is explicit rather than implied.

| Level | Surface available at HEAD | Adopted approach | Status today |
| --- | --- | --- | --- |
| Unit — startup | The one readiness line from the listen callback (`server.js:7`) | Assert stdout equals `Server running at http://127.0.0.1:3000/` once, stderr empty, and that the socket accepts | To be authored |
| Unit — response contract | The two handlers (`server.js:5-6`) | Assert status, media type and exact bytes for both routes over loopback HTTP | To be authored |
| Unit — route discrimination | Two `app.get` registrations plus Express defaults | Assert `404` for an unregistered path and for a non-`GET` verb on a registered path | To be authored |
| Unit — framework defaults | Express 5 router, `etag`/`fresh`, `finalhandler` | Assert `HEAD`, `OPTIONS`, `304` revalidation, and case, trailing-slash and query leniency | To be authored |
| Integration — API seam | The one loopback socket at `127.0.0.1:3000` | Exercise it with a real client against the real process; no stub and no fake | Covered by the process-level test |
| Integration — data, messaging, external | None — no artifact exists | Not written; nothing to integrate with | Not applicable |
| E2E — user journey | Start, one request, one response | Folded into the process-level test; no separate harness | Duplicated by design |
| E2E — UI | None | No browser driver, no DOM, no rendered surface | Not applicable |
| Performance smoke | Loopback latency, throughput and startup time | Baseline comparison only, never a gate; see 6.6.1.5 | Measurement only |
| Security regression | Binding, headers, absent secrets and dangerous APIs | Assert loopback-only, no credential surface, no secret in the tree | To be authored |
| CI-integrated gate | None | Design only; the placeholder script must be repointed first (6.6.2.1) | Absent |

**Contract assertion inventory.** These assertions are the complete set the system supports, each traceable to a source line or to a framework default that assumption **A-06** binds into the contract. They are the test requirements this section defines.

| ID | Assertion | Expected value at HEAD | Source |
| --- | --- | --- | --- |
| T-01 | Startup signal | 41 bytes on stdout, `Server running at http://127.0.0.1:3000/` plus newline, once per process; stderr empty | `server.js:7` |
| T-02 | `GET /` contract | `200`, `text/plain; charset=utf-8`, exactly 14 bytes `Hello, World!\n` | `server.js:5` |
| T-03 | `GET /good-evening` contract | `200`, same media type, exactly 13 bytes `Good evening\n` | `server.js:6` |
| T-04 | Media type declared, not inherited | Prefix `text/plain` on both routes; no `200` ever returns `text/html` | `server.js:5-6` |
| T-05 | Route disjointness | `/` never returns `Good evening\n`; `/good-evening` never returns `Hello, World!\n` | `server.js:5-6` |
| T-06 | Unregistered path | `404`, `text/html; charset=utf-8`, body containing `Cannot GET <path>` | Express `finalhandler` |
| T-07 | Non-`GET` verb on a registered path | `404`, not `405`; no application handler executes | Express 5 default |
| T-08 | `HEAD /` | `200`, `Content-Length: 14`, `ETag` present, empty body | Express route layer |
| T-09 | `OPTIONS /` | `200`, `Allow: GET, HEAD`, 9-byte body `GET, HEAD`, `nosniff` present | Express route layer |
| T-10 | Matching leniency | `/GOOD-EVENING`, `/good-evening/` and `/good-evening?x=1` each return `200` with the same 13 bytes and the same `ETag` | `path-to-regexp` defaults |
| T-11 | Conditional revalidation | `If-None-Match` with the route `ETag` returns `304` with no body | `etag`/`fresh` via framework |
| T-12 | Loopback-only bind | Connections to the host's own address and to `[::1]` refused (curl exit `7`) | `server.js:3`, `server.js:7` |
| T-13 | Failed-bind signalling | Second instance prints the success line, stderr empty, exit `0` — asserted as the known defect until **F-004-RQ-004** closes | `server.js:7`; `application.js:598-605` |
| T-14 | Log hygiene | stdout stays at 41 bytes and stderr at 0 after any request volume | `server.js:7` |
| T-15 | `404` reflection is inert | Encoded target echoed percent-encoded inside `<pre>`, as `text/html` with `default-src 'none'` | `finalhandler`; **F-003-RQ-004** |
| T-16 | Restart determinism | A restart reproduces both bodies byte for byte and rebinds the same endpoint; the socket is released on exit | `server.js:3-7` |

The inventory is complete rather than a sample: the two handlers plus the router's fallback account for every response the process can produce, and T-01, T-12 and T-14 cover the three non-response observables — the readiness line, the bind scope and log hygiene.

#### 6.6.1.3 Unit Testing

**Frameworks and tools.** The adopted runner is the one built into the verified runtime, so the suite adds no package, no lockfile entry and no install step, which keeps **C-05** (one declared dependency) and **C-06** (no build step) intact. Every tool below was exercised in this checkout on Node.js `v22.23.5` with npm `11.21.3`.

| Tool | Source and version | Role in the suite |
| --- | --- | --- |
| `node:test` | Built into Node.js v22.23.5 | Runner: `test`, `before`, `after`, `describe`, `it`, `mock` |
| `node:assert` | Built into Node.js | Assertions: `strictEqual`, `match`, `deepEqual` |
| `node:child_process` | Built into Node.js | Spawns `node server.js` as the system under test |
| `node:http` | Built into Node.js | Loopback client, replacing `supertest` or any HTTP client library |
| `node --test` CLI | Node.js v22.23.5 | Discovery, concurrency control, reporters, coverage thresholds |
| `npm audit` | npm 11.21.3 | Advisory scan; today it audits the empty lockfile rather than the 65 installed packages (§6.4.1.1) |

Every alternative runner is rejected on the dependency rule rather than on capability: `jest`, `mocha`, `vitest`, `supertest`, `c8`, `nyc`, `playwright` and `cypress` would each add a package to a manifest that declares exactly one, which is a change to the delivered dependency surface (**C-05**) that the freeze in `README.md:2` requires a reviewed decision to make (**C-08**).

**Test organization structure.** Discovery is by filename convention, so organization is a matter of file placement rather than registration.

| Path | Purpose | Assertions |
| --- | --- | --- |
| `test/server.contract.test.js` | The whole suite in one file: one spawn in `before`, one kill in `after` | T-01 … T-11, T-14, T-16 |
| `test/server.binding.test.js` | Optional split, admissible only under serial execution; network-boundary checks | T-12, T-13 |
| `package.json` `scripts.test` | Would have to become `node --test --test-concurrency=1` before any gate exists | Currently the failing placeholder (`package.json:7`) |

One file is the correct structure, not a simplification: every additional file that spawns the product competes for the same fixed port (6.6.2.2), and the product has one unit of behaviour to cover.

**Mocking strategy.** There is nothing to mock and no seam to stub. The tree's only import is `express` (`server.js:1`), no outbound call, clock, randomness source or third-party client exists, and the one interface a mock would normally isolate — the listener — is a side effect of module loading, so it cannot be intercepted in-process at all. Isolation is therefore achieved by **process boundary instead of by mock**: the suite spawns a real child, speaks real HTTP to it and kills it. The `node:test` `mock` and `snapshot` APIs exist in the verified runtime and would become usable only after a refactor that exports the handlers and moves `app.listen` behind a guard — the remediation already recorded as **F-006-RQ-003**.

**Code coverage requirements.** No coverage target is recorded anywhere in the repository (**C-07**). The target proposed in 6.6.3.1 is 100% of the executable lines in `server.js`, because two requests plus one startup already exercise every statement in the file. Measurement carries a caveat that any suite here must document, and it was re-verified rather than assumed:

| Coverage control | Flag on v22.23.5 | Observed behaviour in this checkout |
| --- | --- | --- |
| Runner coverage report | `--experimental-test-coverage` | Lists the test file only (`100.00` line, `92.31` funcs); `server.js` never appears |
| Include filter aimed at the product | `--test-coverage-include=server.js` | Empty table reported as `all files 100.00` — a vacuous result, not coverage |
| Empty suite | `--experimental-test-coverage` with no test files | `tests 0` plus `all files 100.00`, which is the sharpest false-green in the toolchain |
| Child-process capture | `NODE_V8_COVERAGE=<dir>` inherited by the child | Records `server.js` (4 functions, first range `0-367`, count 1) **only** when the child exits gracefully; a `SIGTERM`-killed child produced a coverage file listing the runner's file alone |

The consequence is a documentation obligation, not only a tooling one: a report showing 100% for the test file and no row for `server.js` must be read as *no product coverage*, and the file header of any added suite should say so.

**Test naming conventions.** Files follow the runner's convention (`*.test.js`, or any file under a `test/` directory, which the runner also discovers). Test titles name the contract and the assertion ID so a failure maps directly onto this section, for example `T-02 GET / returns the 14-byte greeting` and `T-06 an unregistered path returns the framework 404`. `describe` blocks group by feature ID — `F-001 root route`, `F-002 secondary route`, `F-003 route discrimination`, `F-004 listener lifecycle` — so a failing block names the feature whose contract changed.

**Test data management.** The system has no fixtures, seeds, datastore, uploads or clock dependency. Test data is the expectation table itself plus the request shapes used to probe route discrimination; teardown is a single `child.kill()` with no data to reset. Two hygiene rules follow from the fixed address (`server.js:3-4`) and are the whole of test-data discipline here: confirm `127.0.0.1:3000` is free before spawning, and never leave an orphaned child holding the port, because the next run would then assert against the wrong process (6.6.2.5).

```js
// Test data is the contract: literals in the file, no fixtures, no seeds.
const CASES = [
  { path: '/',             status: 200, type: /^text\/plain/, body: 'Hello, World!\n' },
  { path: '/good-evening', status: 200, type: /^text\/plain/, body: 'Good evening\n' },
];
```

**Example test patterns.** The pattern below is the only one available without a source change, and it was executed against this checkout: three tests, three passes, 147.2 ms of test time and 177 ms of wall clock, runner exit `0`.

```js
// before(): one spawn per file; the readiness line is the only deterministic start signal
server = spawn('node', ['server.js'], { stdio: ['ignore', 'pipe', 'pipe'] });
await new Promise((ok, fail) => { server.stdout.once('data', ok); server.once('error', fail); });
```

```js
// assertion: the whole contract of a route in one comparison
assert.strictEqual(res.body, 'Hello, World!\n');
assert.strictEqual(res.status, 200);
```

Three measured boundaries belong in any suite built on this pattern, because each one turns a real failure into a misleading result:

- **In-process import never ends.** `require('./server.js')` returns `{}`, binds the port and keeps the event loop alive; a test that imports instead of spawning hangs until the runner is forced to exit.
- **A readiness wait must watch stdout, not the clock.** Port and host are source constants (**C-01**, **C-02**), so a fixed `sleep` is simultaneously too short on a cold module load and too slow on every run; the readiness line arrives 88.1 ms after spawn in this environment.
- **The child's own exit is not observed by the assertions.** A spawn that fails to bind still prints the readiness line and exits `0` (T-13), so a suite that only waits for that line will assert against whatever else holds the port and report a pass — measured in 6.6.2.2.

#### 6.6.1.4 Integration Testing

**Service integration test approach.** The system has exactly one integration seam — the loopback TCP socket at `127.0.0.1:3000` — and no second component to integrate with. The process-level unit pattern in 6.6.1.3 already crosses that seam with a real client against a real server, so a separate integration harness would duplicate it and contend for the same port. A suite may label that file `integration` for reporting purposes; it must not spawn a second server.

**API testing strategy.** There is no API description to test against: no route table beyond the two registrations, no OpenAPI document, no schema, no status-code matrix, no content negotiation, no versioning and no authentication challenge. The API test is precisely the assertion inventory T-02 through T-11, driven with `node:http` so that no client library is added. Two properties shape it. Request bodies are irrelevant — neither handler reads `req`, and a `POST /` carrying a body is answered `404` like any other unsupported verb — so body-carrying cases belong only as input-independence checks. And the negative half of the contract is now as testable as the positive half: because the rewrite narrowed a catch-all into two routes, `404` for an unregistered path (T-06) and for a non-`GET` verb (T-07) are assertions a regression would break, whereas under the predecessor baseline every path returned the greeting.

**Database integration testing.** Not applicable. No driver, ORM, schema, migration, seed, connection string or pool exists in the tree or among the 65 installed packages, and §6.2 records the same determination. No test database is provisioned, no schema fixture is maintained, and no cleanup is needed beyond killing the child.

**External service mocking.** Not applicable. Nothing outbound exists to mock: no HTTP client, queue client, SDK or webhook sender, and the process spawns no child processes and opens no outbound socket. No contract tests, record-and-replay fixtures, sandbox credentials or service-virtualization tooling are warranted. The npm registry is consulted once, at install time, and never at runtime.

**Test environment management.** The environment is a single host with no provisioning step beyond the install. The matrix below lists the preconditions a run actually depends on and how each is satisfied or detected.

| Precondition | Requirement | Satisfied or detected by |
| --- | --- | --- |
| Runtime | Node.js 18 or newer; verified `v22.23.5` with npm `11.21.3` | Express 5's `engines` floor; the manifest declares none (**A-08**), so the version must be recorded per run |
| Dependencies | 65 packages present, `express@5.3.0` resolved from `^5` | `npm install`; `npm ci` cannot be used because it aborts `EUSAGE` against the tracked lockfile (**A-09**, **F-006-RQ-001**) |
| Port | Exclusive use of TCP `127.0.0.1:3000` for the whole run | Pre-flight connect attempt; a held port does **not** fail the spawn loudly (T-13) |
| Configuration | None — host and port are source constants | `PORT` and `HOST` are inert (**C-01**, **C-02**); tests may not relocate the service |
| Isolation | Loopback only; no container, DNS, certificate or proxy | Connections to the host address and `[::1]` refused (curl exit `7`) |
| State | Stateless; nothing persisted between runs | No cleanup beyond killing the child; a restart is invisible to the contract |
| Working tree | Tracked files equal the revision under test | `git status` clean apart from the untracked `node_modules/` and `tech_spec.md` |

#### 6.6.1.5 End-to-End Testing

**E2E test scenarios.** The repository supports one user journey — start the process, send a request, receive the constant response — so "end-to-end" and "process-level contract test" are the same test here. The scenario set below covers it completely; expected values are the ones measured in this environment.

| Scenario | Steps | Expected outcome |
| --- | --- | --- |
| E2E-01 cold start | Spawn `node server.js` with the port free | Readiness line within ~88 ms, stderr empty, socket accepting |
| E2E-02 root journey | Separate client sends `GET /` | `200`, `text/plain; charset=utf-8`, 14 bytes |
| E2E-03 secondary journey | Client sends `GET /good-evening` | `200`, same media type, 13 bytes |
| E2E-04 out-of-contract request | Client sends `GET /nope` and `POST /` | `404` HTML page in both cases, `X-Content-Type-Options: nosniff` and `Content-Security-Policy: default-src 'none'` |
| E2E-05 restart determinism | Terminate the child, spawn again, re-issue both contract requests | Byte-identical responses; port rebound; no state to reconcile |
| E2E-06 termination | Send `SIGTERM` to the child | Process ends by signal with no shutdown line and no stream change |

**UI automation approach.** Not applicable. Both routes set `text/plain` (`server.js:5-6`) and no markup, stylesheet, client script, image or static-file middleware exists, so there is no DOM and nothing for a browser driver to automate. Adding Cypress, Playwright or Selenium would break **C-05** without adding a single assertion the HTTP client cannot already make.

**Test data setup and teardown.** Setup is one spawn plus a readiness wait on stdout; teardown is `child.kill()`. There is no database to seed, no bucket to fill, no clock to freeze and no state to roll back. The single teardown risk is an orphaned child after an interrupted run: it keeps `127.0.0.1:3000` occupied, and because the next spawn then exits `0` after printing a success line, the following run silently asserts against the orphan instead of failing loudly. The `after` hook must therefore kill unconditionally and the pre-flight probe must run per file, not per session.

**Performance testing requirements.** No performance target exists in the repository (**C-07**), so performance work here can only be a smoke baseline. The measurements below were taken against this checkout over loopback with keep-alive and are informational; thresholds derived from them (6.6.3.3) must be re-baselined on the target host and kept deliberately loose.

| Metric | Measured value in this environment | Method |
| --- | --- | --- |
| Sequential `GET /` latency, n = 200 | min 0.179 ms · p50 0.291 ms · p95 0.787 ms · p99 1.447 ms · max 1.917 ms | `node:http` keep-alive loop, `process.hrtime.bigint()` |
| Throughput, 500 requests over 10 keep-alive sockets | 87 ms wall, 5,764 req/s, 500/500 exact 13-byte responses | `Promise.all` over `GET /good-evening` |
| Startup latency | 88.1 ms from spawn to the readiness line | Timed child spawn |
| Resident memory | VmRSS 79,164 kB under load, 7 threads, 26 open descriptors | `/proc/<pid>/status`, `/proc/<pid>/task`, `/proc/<pid>/fd` |
| Suite cost of the adopted pattern | 3 tests in 147.2 ms; 177 ms wall clock; 64,892 kB peak runner RSS | `node --test` plus child resource accounting |

**Cross-browser testing strategy.** Not applicable — no browser-rendered surface exists. The meaningful analogue is client and protocol diversity, worth covering only where the repository owns the behaviour: this system does own the media type and the bytes, but it inherits framing decisions from Node.js and verb handling from Express (**A-06**), so assertions on `HEAD` (T-08), `OPTIONS` (T-09) and conditional revalidation (T-11) belong in the suite because the framework default is part of the contract, while parser rejections such as `400` on malformed framing and `431` on an oversized header do not — a framework or runtime upgrade may change them without changing the contract this repository specifies.


### 6.6.2 Test Automation

No test automation exists in this repository. There is no workflow directory — the repository has no `.github/` at all despite its GitHub origin — and no `Jenkinsfile`, `*.yml`, `Makefile`, `*.sh` runner or git hook; the tree holds two directories, both documentation. The single script npm exposes is the `npm init` placeholder at `package.json:7`, so `npm test` prints `Error: no test specified` and exits `1` (verified), and `node --test` in this checkout finds no test file, reports `tests 0` and **exits `0`** — a green-looking result over no assertions.

This sub-section therefore specifies the automation design the fixture would need, constrained throughout by what is measured in 6.6.1 and by the freeze in `README.md:2` (**C-08**). Wiring it in is a change decision recorded as **F-006-RQ-004** (estimated 4.0 hours), not a routine task: it requires editing `scripts.test` in a repository whose README says not to touch it.

#### 6.6.2.1 CI/CD Integration and Automated Test Triggers

The gate is five stages ordered so that an environment fault is reported as one instead of being mistaken for a contract failure.

| Stage | Command | Pass criterion | Artifact |
| --- | --- | --- | --- |
| Pre-flight | Probe `127.0.0.1:3000`; run `node -v` and `npm -v` | Port free; runtime recorded for the report | Environment line in the log |
| Install | `npm install` | Completes with `express@5.3.0` resolved and 65 packages added | Install log |
| Static parse | `node --check server.js` | Exit `0`, no output | — |
| Contract test | `node --test --test-concurrency=1` | Exit `0` **and** test count greater than zero | TAP or spec report |
| Supply chain | `npm audit` | No advisory naming `express@5.3.0` | Audit summary |

Two stages carry qualifications that a naive pipeline gets wrong. **Install** cannot be `npm ci`: the tracked lockfile declares only the root package, so `npm ci` aborts with `npm error code EUSAGE` and 65 `Missing:` lines, which makes `npm install` the only provisioning path until **F-006-RQ-001** is closed (**A-09**). **Supply chain** is currently vacuous rather than green: `npm audit` reports `found 0 vulnerabilities` because it audits the empty lockfile, not the 65 packages that actually execute (§6.4.1.1), so the stage must run against a regenerated lockfile once one exists.

| Trigger | Command | Rationale |
| --- | --- | --- |
| Pull request to `main` | Contract test with `--test-concurrency=1`; require count > 0 | Protects both contract literals and the route split before merge |
| Push to any branch | Same as pull request | Every ref carries the same tree, so no branch needs a different gate |
| Nightly schedule | Contract test plus `npm audit` against a regenerated lockfile | Detects framework drift from the floating `^5` range (**C-10**) rather than product drift |
| Manual dispatch | `node --test --test-name-pattern` | Focused re-run of one assertion during triage |

The test-count condition is not defensive decoration. `node --test` in this checkout today exits `0` with `tests 0` (TAP `1..0`, `# duration_ms 12.5`), so a gate that reads only the exit code shows green over an empty suite — and it would keep showing green after the test file was accidentally deleted or renamed.

#### 6.6.2.2 Parallel Test Execution

Parallel execution is unsafe here for a reason more serious than contention: a losing spawn is silent. Host and port are source constants (`server.js:3-4`, **C-01**, **C-02**), so every process and every test file that spawns the product targets the same `127.0.0.1:3000`. When that port is held, Express 5 runs the listen callback on the socket's `error` event as well as on `listening` (`node_modules/express/lib/application.js:598-605`), and `server.js:7` ignores the callback's argument, so the loser prints the success line, writes nothing to stderr and exits `0`.

The consequence was measured directly rather than inferred. With an unrelated instance already listening, the three-test suite reported `ok 1`, `ok 2`, `ok 3`, `# tests 3`, `# pass 3`, exit `0` — while its own child had failed to bind and the incumbent answered every request.

| Execution mode | Configuration | Observed result |
| --- | --- | --- |
| Port free, serial | `node --test --test-concurrency=1` | 3 of 3 pass, 147.1 ms |
| Port held by another instance | same suite, unrelated process listening | 3 of 3 pass, exit `0`, incumbent served every request — a **pass against the wrong process** |
| Two files that both spawn, default concurrency | `node --test` | Unsafe by construction: one file's child loses the bind, exits `0`, and its assertions are answered by the other file's server |
| Sharded across separate hosts | `node --test --test-shard` | The only genuine parallelism, because each host owns its own loopback `:3000` |

Three rules follow. Keep every port-binding assertion in **one** test file, so no second file can contend. Set `--test-concurrency=1` in the npm script and in CI. And make each file prove ownership of the server it asserts against — after the readiness line, assert that the child's `exitCode` is still `null` and that its pid owns the listening socket — because the exit code alone cannot distinguish a bound child from a dead one.

#### 6.6.2.3 Test Reporting Requirements

| Reporter | Selection | Verified output |
| --- | --- | --- |
| TAP, the default | `node --test` | `TAP version 13`, `1..N`, `# tests`, `# pass`, `# fail`, `# duration_ms`, per-test `ok` / `not ok` |
| Spec | `--test-reporter=spec` | `ℹ tests 3`, `ℹ pass 3`, `ℹ fail 0`, `ℹ duration_ms 155.3` |
| File destination | `--test-reporter-destination=<path>` | A 28-line TAP file written for the three-test suite; process exit code still reflects the result |
| Coverage | `--experimental-test-coverage` | `file | line % | branch % | funcs % | uncovered lines` |

Reporting requirements for any suite added here: the report must carry the test count and duration and be archived per run; it may be treated as evidence only when the count is non-zero; and the run notes must state the coverage caveat, because the coverage table lists the test file (`100.00` line, `92.31` funcs) and never `server.js` (6.6.1.3). A second caveat belongs beside any timing in the report — the same three assertions measured 147.1 ms, 147.2 ms and 155.3 ms across three runs, so durations are indicative and no threshold should sit close to them.

#### 6.6.2.4 Failed Test Handling

| Outcome | Runner signal at HEAD | Meaning in this repository |
| --- | --- | --- |
| All assertions pass | Exit `0`, `# fail 0` | Contract holds for both routes and the framework defaults |
| Any assertion fails | Exit `1`, `not ok <n>` | A literal, a media type, a status or a framework default changed |
| No test file discovered | Exit `0`, `tests 0` | **Not** a pass; the gate must reject it explicitly |
| Child fails to bind | Exit `0` and `# pass 3` — indistinguishable from success | Wrong-process pass: the environment fault is invisible to the runner (6.6.2.2) |
| Child exits after the readiness line | Not reported | A dead child's assertions are answered by any surviving listener on the port |

Handling rules that follow from those measurements: the readiness wait must time out with the child's stderr quoted, so a genuine environment fault is reported as one; the `after` hook must kill the child unconditionally, since a leaked child holds the fixed port and poisons every later run; and every file must assert child liveness immediately after the readiness line, because T-13's false-success start means the runner alone can never distinguish "bound" from "exited `0` without binding". A contract failure and an environment failure demand different responses — one is a code change, the other a machine-state change — so the report must keep them distinguishable.

#### 6.6.2.5 Flaky Test Management

| Flake source | Symptom observed | Mitigation |
| --- | --- | --- |
| Fixed port already in use | Suite passes while an unrelated process serves the requests; no error surfaced | Pre-flight probe per file, `--test-concurrency=1`, child-pid ownership assertion |
| Time-based readiness waits | A fixed sleep is too short on a cold start (readiness at 88.1 ms) and wasteful after it | Wait for the readiness line on stdout; never for elapsed time |
| Latency assertions | p95 0.787 ms with a 1.917 ms max on an idle host; single-request outliers are scheduler noise | Keep thresholds far above baseline (6.6.3.3) or leave performance out of the gate |
| Runtime and framework drift | `^5` floats and no version is committed, so an install can change `404` bodies, `HEAD`/`OPTIONS` handling or matching rules (**C-10**, **A-06**) | Assert the contract plus each named framework default in T-06 … T-11; regenerate the lockfile |
| Volatile header values | `Date` changes every second; `Keep-Alive: timeout=5` is runtime-supplied | Assert presence and the two `ETag` values, never header order or header count |
| Orphaned child from an aborted run | The next spawn exits `0`, and the suite asserts against the orphan | Unconditional `kill` in `after`; pre-flight probe; assert the child's liveness |

The policy for this fixture is **no automatic retries**. The one real flake source is port ownership, and a retry after a contaminated run fails identically or, worse, passes against the wrong process — which is the failure mode a retry would hide. Quarantine is unnecessary at this scale: the suite is three assertions and roughly 150 ms, so diagnosis is always cheaper than suppression, and a flake should be treated as a defect in the harness rather than in the product.


### 6.6.3 Quality Metrics

No quality metric is defined anywhere in the repository: **C-07** records that no automated suite and no CI definition exist, no coverage, success-rate or gate threshold appears in any tracked file, and no performance target is recorded (§2.2 states the observation explicitly). The metrics below are therefore a proposed baseline sized to a seven-line, two-literals system, each stated with the measurement method that makes it observable and with the current state of the repository against it. Almost all of them are unmet today, because there is no suite to measure.

#### 6.6.3.1 Code Coverage Targets

Coverage is stated per surface rather than as one blanket figure, because the only product file is seven lines and most of them are `const` declarations.

| Coverage scope | Target | Measurement method | Caveat |
| --- | --- | --- | --- |
| `server.js` lines | 100% | `NODE_V8_COVERAGE` inherited by the child, or an in-process run after an export refactor | The built-in runner table cannot see the child (measured; 6.6.1.3) |
| `server.js` branches | 100%, vacuously | Same as above | The file contains no conditional, so any uncovered branch would itself be a finding |
| Test files | Not gated | Runner-native coverage table | Self-coverage of the suite carries no product signal |
| Repository-wide | Not applicable | — | No other executable file exists among the seven tracked files |

The target is reachable by a single run of the adopted pattern: two contract requests plus the readiness line execute every statement in `server.js`, and a gracefully exiting child reported 4 functions over the first range `0-367` when `NODE_V8_COVERAGE` was inherited. Two false-green results must be excluded from any gate that reads coverage. An empty suite reports `all files 100.00` with `tests 0`. And a filter aimed at the product — `--test-coverage-include=server.js` — renders an empty table still labelled `100.00`, which is the absence of measurement reported as a perfect score.

#### 6.6.3.2 Test Success Rate Requirements

The requirement is **100% of the contract assertions on every run, with no tolerated failures and no retries**. The rationale is structural: both contract bodies are hand-written literals (`server.js:5-6`), so there is no slow, order-dependent or stateful assertion whose flakiness a tolerance band would absorb. One failure means the fixture's only behavioural contract changed, which is exactly the event the suite exists to detect, and **F-006-RQ-004** records that the contract is currently protected by convention alone.

| Run outcome | Required disposition | Basis |
| --- | --- | --- |
| All of T-01 … T-16 pass | Contract accepted; artifact is trustworthy | Two literals plus framework defaults, all deterministic |
| Any assertion fails | Block; treat as a contract change, not a test defect | A trimmed newline still returns `200`, so only byte assertions catch it |
| Test count is zero | Block; treat as a broken harness | `node --test` exits `0` with `tests 0` (measured) |
| Spawn or readiness failure | Block; classify as environment fault and quote stderr | Ownership of port 3000 is an operational precondition |

No success-rate trend is worth tracking. The repository is a frozen fixture (**A-01**, **C-08**) with ten commits and no release cadence, so the gate is legitimately binary: the target is 100% or the build fails.

#### 6.6.3.3 Performance Test Thresholds

Thresholds exist to catch a catastrophic regression — a synchronous disk read, a blocked event loop, a lost handler — not to police microsecond noise. Each is set as a wide multiple of the baseline measured in 6.6.1.5 on this host, because no reference host is specified anywhere in the repository (**C-07**) and loopback timings vary with load and kernel.

| Metric | Measured baseline | Proposed threshold | Rationale |
| --- | --- | --- | --- |
| Sequential `GET /` p95 | 0.787 ms (max 1.917 ms) | Under 50 ms | Roughly sixty times the baseline while still catching a multi-second stall |
| Throughput at 10 keep-alive sockets | 5,764 req/s, 500/500 exact | At least 100 req/s with zero errors | Two orders of magnitude of slack for a slower CI host |
| Startup to readiness line | 88.1 ms | Under 5 s | Distinguishes a hung start from a slow module load |
| Suite wall clock | 177 ms for 3 tests | Under 30 s | Detects a hung readiness wait long before a job timeout |
| Resident memory under load | VmRSS 79,164 kB | Under 256 MB | The constant responses need no heap, so growth means a leak |

#### 6.6.3.4 Quality Gates

| Gate | Check | Threshold | Current state |
| --- | --- | --- | --- |
| Suite is non-empty | Parsed reporter output | Test count greater than zero | Red — `node --test` finds nothing and exits `0` |
| Contract holds | `node --test --test-concurrency=1` | Exit `0` with T-01 … T-16 passing | Red — no test file exists |
| Placeholder removed | `npm test` | Does not print `Error: no test specified` | Red — `package.json:7` is the placeholder |
| Source parses | `node --check server.js` | Exit `0` | Green — exit `0`, no output |
| Reproducible install | `npm ci` in a clean clone | Exit `0` | Red — `EUSAGE`, 65 missing packages |
| Supply chain | `npm audit` against a regenerated lockfile | No advisory naming `express@5.3.0` | Not measurable — the scan audits an empty graph today |
| Product coverage | `NODE_V8_COVERAGE` report | 100% of `server.js` lines | Not measurable until a suite exists |

The distinction between the green rows and the rest is worth keeping visible: the only two gates that pass today are the ones that need no test — a syntax check and a dependency scan that has nothing to scan.

#### 6.6.3.5 Security Testing Requirements

The system has no security control to test — no authentication, authorization, session, token, TLS or secret (§6.4; **C-04**) — so security testing here means **asserting that it stays inert**. Each check below detects a specific regression: a widened bind, a reflected response, a new credential surface, or a framework default silently replaced.

| Check | Method | Expected result at HEAD | Evidence |
| --- | --- | --- | --- |
| Binding stays on loopback | Connect to the host's own address and to `[::1]` on port 3000 | Connection refused, curl exit `7` in both cases | `server.js:3`, `server.js:7`; measured |
| No TLS listener appears | TLS handshake against port 3000 | Fails with `wrong version number` | Measured with `openssl s_client` |
| No credential surface | Send `Authorization` and `Cookie` headers on both routes and an unregistered path | Responses identical to the anonymous request | §6.4.1.2; `req` never dereferenced |
| No secret in the tree | Full-tree scan for key, token and credential patterns | Zero matches in the four product files | Measured grep |
| No dangerous API added | Scan `server.js` for `eval`, `Function(`, `child_process`, `vm.`, `fs.`, `process.env` | Zero matches, as today | Measured grep |
| Route-scoped rejection | `GET /server.js`, `/package.json`, `/.env` | `404` from the framework; no static serving | §6.4.2.3 |
| Reflection stays inert | `GET /%3Cscript%3E…` | `404` whose `<pre>` holds the percent-encoded, escaped target | Measured; **F-003-RQ-004** |
| Fingerprint drift | Inspect `X-Powered-By` on a `200` | Present as `Express`; a change is a framework-configuration change | Measured header dump; §6.4.3.4 |
| Advisory reality | `npm audit` against a regenerated lockfile | No advisory naming `express@5.3.0` | Current scan is vacuous (§6.4.1.1) |

Two of these belong in the regression suite as assertions rather than as one-off checks: the loopback bind (T-12) and log hygiene (T-14), because both are single-line properties of `server.js` that a future edit could silently change while every functional assertion still passed.

#### 6.6.3.6 Documentation Requirements

| Document | Required content | Location | Current state |
| --- | --- | --- | --- |
| Assertion inventory | T-01 … T-16 with expected values and source lines | This section (6.6.1.2) | Green — documented here |
| Run instruction | Exact command, port precondition, expected duration | Test file header or `README.md` | Red — `README.md` is two lines with no test guidance |
| Coverage caveat | Why `server.js` is absent from the runner's coverage table | Test file header comment | Red — no test file exists |
| Failure triage note | How to distinguish a wrong-process pass from a contract failure | Test file header or run notes | Red — no such note exists |

The documentation is deliberately small, because a test plan heavier than the code it covers obscures rather than explains. The one rule that must be written down is the pair of blind spots — no product coverage in the runner's table, and no failure signal on a lost bind — since a contributor who sees `100%` for the test file and `# pass 3` for a conflicted run will otherwise conclude the product is covered and the server is theirs.

#### 6.6.3.7 Resource Requirements for Test Execution

| Resource | Requirement | Measured value |
| --- | --- | --- |
| CPU | One core; the suite is serial by necessity (6.6.2.2) | 3 tests in 147.1-155.3 ms; 177 ms wall clock with child startup |
| Memory | Under 256 MB for runner plus child | Runner peak RSS 64,892 kB; server child VmRSS 79,164 kB, 7 threads |
| Network | Loopback only; no outbound access, no DNS, no proxy | Host address and `[::1]` refused (curl exit `7`) |
| Port | Exclusive use of TCP `127.0.0.1:3000` for the whole run | Held by the child from spawn to kill; no configuration override exists |
| Disk | None beyond the install and the reporter output | 65-package `node_modules`; no temp data, no log file |
| Runtime | Node.js 18 or newer with the built-in test runner | Verified on Node.js `v22.23.5`, npm `11.21.3`, `express@5.3.0` |

The total cost of a run is one process, one socket and about a fifth of a second, so the suite fits the smallest available CI runner or a developer laptop with no setup beyond `npm install` and a free port. Port exclusivity is the single hard constraint, and it is a resource requirement rather than a configuration detail precisely because the port cannot be changed without a source edit (**C-01**).


### 6.6.4 Required Diagrams

The three diagrams below document the test design the fixture admits: a serial, single-file suite that spawns the product as a child process, asserts two constant contracts and the framework defaults around them over loopback HTTP, and tears the child down. Each is derived from `server.js`, from the measurements in 6.6.1 and 6.6.2, and from the seven-file tracked inventory.

| Diagram | What it establishes | Evidence basis |
| --- | --- | --- |
| Test execution flow (6.6.4.1) | Three points where an environment fault must be separated from a contract failure, including the false-success bind | Measured spawn, readiness line and port-conflict behaviour |
| Test environment architecture (6.6.4.2) | One host, two processes, one socket, and every tier the specification would normally draw as absent | `npm ls`, `/proc` observation, refusal of off-host connections |
| Test data flow (6.6.4.3) | Data flows one way only: a constant expectation becomes a request and the response is compared back to it | Two literals at `server.js:5-6`, no datastore |

#### 6.6.4.1 Test Execution Flow

The flow follows the measured behaviour of the runner and the child. The port probe and the readiness wait are the two places an environment fault appears, and the child-liveness check is the third — it exists because a child that lost the bind prints the success line and exits `0`.

```mermaid
flowchart TD
    START(["Run node --test --test-concurrency=1"]) --> PREFLIGHT{"Port 127.0.0.1:3000 free?"}
    PREFLIGHT -->|"no"| ENVABORT["Abort with an environment fault<br/>free the port, then rerun"]
    PREFLIGHT -->|"yes"| SPAWN["before(): spawn node server.js"]
    SPAWN --> READY{"Readiness line on stdout<br/>within the timeout?"}
    READY -->|"no"| ENVEXIT(["Exit 1: environment fault<br/>quote the child stderr"])
    READY -->|"yes"| ALIVE{"Child exitCode still null?<br/>T-13 false-success guard"}
    ALIVE -->|"no: exited 0 without binding"| WRONG["Wrong-process risk<br/>assertions would be answered<br/>by whatever holds the port"]
    ALIVE -->|"yes: it owns port 3000"| ASSERT["Assert T-01 to T-16<br/>over loopback HTTP"]
    WRONG -.->|"must never reach this step"| ASSERT
    ASSERT --> MATCH{"Every assertion matches?"}
    MATCH -->|"yes"| TEARDOWN["after(): kill the child<br/>release port 3000"]
    MATCH -->|"no"| TEARDOWN
    TEARDOWN --> REPORT["Reporter emits TAP or spec<br/>with test count and duration"]
    REPORT --> GREEN(["Exit 0: contract holds"])
    REPORT --> RED(["Exit 1: a literal, media type,<br/>status or framework default changed"])
    classDef fault fill:#ffffff,stroke:#999999,stroke-dasharray: 5 5
    class WRONG,ENVABORT fault
```

The dashed node carries the section's central testing hazard. Because Express 5 runs the listen callback on the socket `error` event as well as on `listening` and `server.js:7` ignores the callback's argument, a losing spawn is indistinguishable from a winning one on stdout — measured as `# pass 3` with exit `0` while an unrelated instance served every request. Only the child-liveness decision separates the two, which is why teardown is drawn on both branches: a failed contract still must not leave a process holding the fixed port.

#### 6.6.4.2 Test Environment Architecture

The environment is one host, two processes and one socket. There is no container, no service to mock and no data tier, so the diagram is complete at this size; every tier the standard strategy would draw is present as an explicitly absent node.

```mermaid
flowchart LR
    subgraph HOST["Single host: no container, no provisioning, no off-host traffic"]
        subgraph RUNNER["Test runner process: node --test v22.23.5"]
            DISC["File discovery<br/>test/*.test.js"]
            HOOKS["before and after hooks<br/>spawn, liveness check, kill"]
            CLIENT["Assertion client<br/>node:http, keep-alive"]
            REPORTER["Reporter<br/>TAP default, spec optional"]
        end
        subgraph CHILD["Spawned child: node server.js"]
            LISTEN["TCP listener<br/>127.0.0.1:3000"]
            ROOTH["GET / handler<br/>200, text/plain, 14 bytes"]
            EVEH["GET /good-evening handler<br/>200, text/plain, 13 bytes"]
            FINAL["finalhandler<br/>404 HTML page"]
            READYLINE["console.log readiness line<br/>41 bytes on stdout"]
        end
        LOOP["Loopback interface 127.0.0.1"]
        MODULES["node_modules<br/>65 packages, express 5.3.0"]
    end
    ABSENT["Absent from the repository:<br/>CI workflow, container image, external service,<br/>datastore, browser driver, coverage service"]
    DISC --> HOOKS
    HOOKS -->|"spawn"| LISTEN
    READYLINE -->|"stdout data event"| HOOKS
    CLIENT -->|"HTTP/1.1 request"| LOOP
    LOOP --> LISTEN
    LISTEN --> ROOTH
    LISTEN --> EVEH
    LISTEN --> FINAL
    ROOTH -->|"14-byte body"| CLIENT
    EVEH -->|"13-byte body"| CLIENT
    MODULES -.->|"loaded at require time"| LISTEN
    CLIENT --> REPORTER
    REPORTER -.->|"no pipeline consumes it today"| ABSENT
    classDef missing fill:#ffffff,stroke:#999999,stroke-dasharray: 5 5
    class ABSENT missing
```

Three features of the diagram matter. The runner never imports the product — it only spawns it — which is why the built-in coverage table cannot see `server.js`. The child's only edge back is the 41-byte readiness line, and that line is printed on a failed bind too. And `ABSENT` has no solid incoming edge: nothing in the repository receives the report, because no CI definition exists.

#### 6.6.4.3 Test Data Flow

Data moves in one direction only. A constant expectation in the test file becomes an HTTP request, and the response is compared back against that same constant; nothing is read from or written to a datastore, so setup and teardown carry no data at all.

```mermaid
flowchart LR
    NOSTORE[("No datastore, no fixtures,<br/>no seed, no teardown data")] -.-> CASES
    CASES["In-file expectation table<br/>path, status, media type, exact bytes"] --> REQ["Request built with node:http<br/>to 127.0.0.1:3000"]
    REQ --> ROUTE{"Router matches a literal path?"}
    ROUTE -->|"slash or slash good-evening"| HANDLER["Handler writes its literal<br/>res.type then res.send"]
    ROUTE -->|"anything else"| FALLBACK["finalhandler 404 page<br/>with escaped request target"]
    HANDLER --> COMPARE{"Status, media type and bytes<br/>equal the expectation?"}
    FALLBACK --> COMPARE
    COMPARE -->|"match"| PASS(["Assertion passes"])
    COMPARE -->|"mismatch"| FAIL(["Assertion fails, runner exits 1"])
```

The comparison node is the only place where the two literals in `server.js` meet the two literals in the test file, and that symmetry is why the system needs no fixtures: the expectation *is* the data. The dotted node records the absence that makes teardown a single `kill` — there is no seeded row, uploaded object or cached entry that a failed run could leave behind.


### 6.6.5 References

Every claim in this section rests on one of the repository's seven tracked files, on a command or probe executed against this checkout under Node.js `v22.23.5` with npm `11.21.3` and `express@5.3.0`, or on a section of this specification that establishes the same fact from another angle. No testing standard and no vendor document was used to infer repository behaviour.

**Repository files and folders**

- `server.js` — the entire system under test in seven lines: `require('express')` (line 1), the application object (line 2), the loopback and port literals (lines 3-4), the two handlers that set `res.type('text/plain')` and send 14- and 13-byte literals without ever reading `req` (lines 5-6), and `app.listen` whose callback writes the 41-byte readiness line (line 7). Establishes assertion inventory T-01 … T-16, the absence of any branch or exception path, the absence of exports, and the false-success bind behaviour.
- `package.json` — identity `hello_world` `1.0.0`, `main` naming an absent `index.js` (line 5), the `npm init` placeholder `test` script that prints `Error: no test specified` and exits `1` (line 7), MIT licence (line 10), the single dependency range `"express": "^5"` (lines 11-13), and no `devDependencies`, `engines` or `start` script. Establishes the absent test tooling and constraint **C-05**.
- `package-lock.json` — `lockfileVersion` 3 with a root-only `packages` map (lines 6-11): no resolved dependency and no integrity hash. Establishes why `npm ci` fails and why the advisory scan is vacuous.
- `README.md` — two lines naming the project `hao-backprop-test` and stating "test project for backprop integration. Do not touch!" (line 2). Establishes the freeze that makes admitting a suite a recorded decision (**C-08**).
- `test.blitzyignore.txt` — verified as a 0-byte tracked file rather than an ignore list, so no path was excluded from any search performed for this section.
- Repository root `""` — seven tracked files, two documentation-only directories, no `.github/` directory, no workflow, container, hook, lint or formatter configuration, plus an untracked `node_modules/` and a root `tech_spec.md`.
- `blitzy/documentation/Technical Specifications.md` — the design authority written against predecessor commit `835878c`; its own `## 6.6 Testing Strategy` occupies lines 4376-4780 and is the source of the six stale claims reconciled in 6.6.1.1, including assertion IDs T-01 … T-09 that this section re-states for HEAD.
- `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` — the delivery record: the open item "no automated test guards the contract" (line 43), the contract-test work item priced at 4.0 h (lines 54, 89, 196), its "Not Covered" list for coverage and install reproducibility (lines 109-118), the compliance rows for automated regression tests (line 153) and the four remaining-work entries cited in 6.6.2.1.
- `node_modules/express/lib/application.js` — the `app.listen` implementation at lines 598-605, which registers the supplied callback on the socket's `error` event as well as `listening`; this is the mechanism behind the false-success start in T-13 and the wrong-process pass in 6.6.2.2.
- `node_modules/express/package.json` — version `5.3.0` and the `engines` floor of Node.js 18 or newer, the runtime requirement recorded in 6.6.3.7.
- `node_modules/` — the resolved tree of 65 packages installed beside the checkout, the dependency surface that `npm ci` cannot reproduce and `npm audit` does not scan.

**Commands and probes executed against this checkout**

- Runner behaviour: `npm test` printed `Error: no test specified` and exited `1`; `node --test` reported `TAP version 13`, `1..0`, `# tests 0`, `# duration_ms 12.5` and exited `0`; `node --check server.js` exited `0` with no output.
- Coverage mechanics: the three-test suite reported the test file at `100.00` line and `92.31` funcs with no `server.js` row; `--test-coverage-include=server.js` rendered an empty table labelled `all files 100.00`; an empty run reported `tests 0` beside `all files 100.00`; `NODE_V8_COVERAGE` on the child recorded nothing when the child was killed by `SIGTERM`, and recorded `server.js` (4 functions, first range `0-367`, count 1) when the child exited gracefully.
- The adopted pattern: a three-test `node:test` file spawning `node server.js` passed 3 of 3 in 147.1 ms, 147.2 ms and 155.3 ms across runs at 177 ms wall clock; `--test-reporter=spec` produced `ℹ tests 3` / `ℹ pass 3` / `ℹ duration_ms 155.3`; `--test-reporter-destination` wrote a 28-line TAP file with exit `0`.
- Parallel-execution hazard: with an unrelated instance holding `127.0.0.1:3000`, the same suite reported `ok 1` … `ok 3`, `# tests 3`, `# pass 3` and exit `0` while the incumbent answered every request; a second `node server.js` under the same conditions printed the success line, wrote nothing to stderr and exited `0`.
- Startup and process signals: 41 bytes on stdout with the readiness line 88.1 ms after spawn and 0 bytes on stderr; `SIGTERM` ended the process by signal with no shutdown output; `require('./server.js')` returned `{}` with zero keys, printed the readiness line and kept the event loop alive.
- Response contract: `GET /` → `200`, `text/plain; charset=utf-8`, 14 bytes, `ETag W/"e-YP3pwjELDUytTauNEmsEOH77ook"`; `GET /good-evening` → `200`, same media type, 13 bytes, `ETag W/"d-7fFyiNLFhmJrNT+BforqesSHNow"`; header set `X-Powered-By`, `Content-Type`, `Content-Length`, `ETag`, `Date`, `Connection`, `Keep-Alive`.
- Framework defaults: `GET /nope` → `404`, `text/html`, 143 bytes `Cannot GET /nope`, with `nosniff` and `default-src 'none'`; `POST /` → `404` with a 140-byte page; `HEAD /` → `200` with headers only; `OPTIONS /` → `200` with the 9-byte body `GET, HEAD`; `/GOOD-EVENING`, `/good-evening/` and `/good-evening?x=1` → `200` with the same 13 bytes and `ETag`; `If-None-Match` with the route `ETag` → `304`.
- Performance and footprint: 200 sequential keep-alive requests p50 0.291 ms, p95 0.787 ms, p99 1.447 ms, max 1.917 ms, min 0.179 ms; 500 requests over 10 sockets in 87 ms (5,764 req/s, 500/500 exact); child VmRSS 79,164 kB, 7 threads, 26 descriptors; runner peak RSS 64,892 kB.
- Security baselines: connections to the host address and to `[::1]` refused (curl exit `7`); TLS handshake failed `wrong version number`; `GET /%3Cscript%3Ealert(1)%3C/script%3E` returned a 172-byte `404` whose `<pre>` held the percent-encoded target; zero matches in the product files for `eval`, `Function(`, `child_process`, `vm.`, `fs.`, `process.env` and for secret, token, password or key patterns.
- Dependency and install state: `npm ls --depth=0` reported `express@5.3.0` as the only dependency; `npm install` added 65 packages; `npm ci` aborted with `npm error code EUSAGE`; `npm audit` reported `found 0 vulnerabilities` against the empty lockfile.

**External sources**

None. Every fact above was established from the repository, from the built-in Node.js test runner and assertion modules observed on the verified runtime, or by executing the system; no web source was consulted for this section.

**Cross-referenced sections of this specification**

- §2.1 and §2.2 — features F-001 … F-006 and their requirements, including **F-006-RQ-004** (contract test, unmet, 4.0 h), **F-004-RQ-004** (failed-bind signalling, unmet) and **F-003-RQ-004** (inert `404` reflection), the requirements the assertion inventory traces to.
- §2.6 — assumptions **A-01**, **A-02**, **A-05**, **A-06**, **A-08**, **A-09** and constraints **C-01** … **C-08**, **C-10**, cited throughout for the fixed port, the absent configuration, the one-dependency rule, the express-semantics assumption and the freeze.
- §3.2 and §3.6 — the Express surface and framework-supplied behaviour behind T-06 … T-11, and the delivery facts behind 6.6.2.1: no build step, no CI definition (§3.6.5), `npm ci` failing `EUSAGE`, and the verified runtime.
- §6.2, §6.3 and §6.4 — the database, integration and security determinations that remove the heavier test tiers in 6.6.1.1 and supply the security expectations in 6.6.3.5, including the loopback-only bind, the absent credential surface and the vacuous advisory scan.


# 7. User Interface Design

## 7.1 UI Applicability Determination

**No user interface required.**

The repository defines no user interface and ships no client-side artefact. Its whole presentation surface is two constant `text/plain` bodies produced by literal string arguments in a seven-line Express module (`server.js:5-6`). No file in the tree builds a document, styles one, or reacts to input: `req` is bound in both handlers and never read, so no request attribute — path, query string, header, cookie or body — can reach the response.

### 7.1.1 Evidence of UI Absence

| Evidence category | Finding | Source |
| --- | --- | --- |
| File inventory | Five product files totalling 991 bytes sit at the repository root, and the tree holds seven tracked files with no directory below `blitzy/documentation/` | `server.js` 367 B; `package.json` 304 B; `package-lock.json` 247 B; `README.md` 73 B; `test.blitzyignore.txt` 0 B |
| Markup and asset files | No file carries an `.html`, `.htm`, `.css`, `.scss`, `.jsx`, `.tsx`, `.vue`, `.svelte`, `.ejs`, `.hbs`, `.pug`, `.svg`, `.png`, `.ico` or `.woff` extension; no `public/`, `views/`, `static/`, `templates/` or `assets/` directory exists | depth-3 walk of the tree |
| Token sweep | 55 distinct UI tokens searched across the five product files return zero hits each — including `<html`, `<!DOCTYPE`, `<div`, `<form`, `<input`, `<button`, `<script`, `class=`, `style`, `css`, `render`, `text/html`, `static`, `favicon`, `viewport`, `aria-`, `role=`, `document.`, `window.`, `fetch(`, and the names React, Vue, Angular, Svelte, jQuery, Bootstrap, Tailwind, webpack and Vite | `grep -IoiF` over the five files |
| Framework surface used | The application calls `express()`, `app.get` twice, `res.type`, `res.send` and `app.listen` — no `app.use`, no `app.set`, no `res.render`, no `express.static` | `server.js:1-7`; §3.2.2 |
| Dependencies | One dependency, `express` `^5`, resolved to `5.3.0` and 65 packages; no front-end framework, design system, templating engine, bundler or test tool is declared | `package.json:11-13` |
| Build pipeline | No bundler, transpiler or asset step; the only script is the `npm init` placeholder that prints `Error: no test specified` and exits `1` | `package.json:6-8` |
| Declared purpose | "test project for backprop integration. Do not touch!" — an integration fixture with two assertable responses, not a product with screens | `README.md:1-2` |

### 7.1.2 Runtime Confirmation of the Render Boundary

A live instance (`node server.js`, Node.js v22.23.5, express 5.3.0) was probed with clients that ask for a document, for an asset and for a write path:

| Probe | Observed at HEAD | What it rules out |
| --- | --- | --- |
| `GET /` | `200`, `Content-Type: text/plain; charset=utf-8`, `Content-Length: 14`, body `Hello, World!` plus a newline | Any document body |
| `GET /` with `Accept: text/html, application/xhtml+xml` | Byte-identical: `200`, `text/plain`, 14 bytes | Content negotiation; a browser is never handed markup |
| `GET /good-evening` with a browser `User-Agent` | `200`, `text/plain; charset=utf-8`, 13 bytes | Any user-agent-dependent rendering path |
| `GET /index.html`, `/style.css`, `/app.js`, `/favicon.ico` | `404`, `text/html; charset=utf-8`, 145–151 bytes from the framework's final handler | A default document, a static-asset route and any served directory |
| `POST /` | `404` with the `Cannot POST /` page | Any form submission or write path |
| `HEAD /good-evening` | `200` with identical headers and no body | Body-producing behaviour beyond the two literals |

Everything a browser can display therefore originates outside this repository, from one of two sources: the user agent's built-in plain-text viewer, which renders the 14 or 13 bytes it receives in its own default monospace presentation; and Express's `finalhandler` package, whose `createHtmlDocument` function (`node_modules/finalhandler/index.js:36-51`) builds the `<!DOCTYPE html>` page with `lang="en"`, `<meta charset="utf-8">` and an `escape-html`-escaped `<pre>` message — the only markup the service can ever emit. Because the listener binds `127.0.0.1` only (`server.js:3`, `server.js:7`), even the plain-text reading path is confined to the host (§6.4).

### 7.1.3 Documentation Divergence

`blitzy/documentation/Technical Specifications.md` §7 (lines 4777–4826) reaches the same determination — "No user interface required" — but on evidence from the predecessor baseline at commit `835878c`: a five-file, dependency-free tree whose single `http.createServer` catch-all answered `200 text/plain` for every path, so probing `/index.html` or `/favicon.ico` then returned the 14-byte greeting. At HEAD those two probes return the framework's `404` HTML page, the tree carries seven tracked files, and `express ^5` is declared. The determination stands unchanged; only that record's evidence rows are stale against the current code.


## 7.2 Core UI Technologies

No UI technology is present in this repository. The technologies that do participate in what a reader sees are all supplied by another party: the client application that renders the bytes, and the framework package that produces the only HTML the service can emit.

### 7.2.1 Technology Classes and Their Determination

| Technology class | Determination | Deciding evidence |
| --- | --- | --- |
| Markup and server-side templating | None. No template file exists and Express's view subsystem is never entered: `res.render` is never called, no `view engine` is configured, and the default `views` directory the framework registers (`node_modules/express/lib/application.js:135`) does not exist in the tree | `server.js:5-6`; zero hits for `render`, `views`, `template`, `ejs`, `pug`, `handlebars` |
| Stylesheets and design system | None. No stylesheet, design-token file, icon set or font asset exists, and the browser's automatic `/favicon.ico` request is answered `404` | Token sweep; runtime probe |
| Client-side JavaScript and component frameworks | None. No `script` element, no React, Vue, Angular, Svelte or jQuery reference, and no package in the tree that could ship one | `package.json:11-13`; token sweep |
| Static asset serving | Not mounted. `express.static` is exported by the framework (`node_modules/express/lib/express.js:79`) but never imported or mounted, so `/server.js`, `/package.json`, `/index.html`, `/style.css`, `/app.js` and `/robots.txt` all return `404` | `server.js:1-7`; runtime probe |
| Build and asset pipeline | None. No bundler, transpiler, task runner, preprocessor or dev dependency; the only script is the `npm init` placeholder that exits `1` | `package.json:6-8` |
| Media types produced | `text/plain; charset=utf-8` on both routes; `text/html; charset=utf-8` only from the framework's final handler, never from application code | `server.js:5-6`; runtime probe |

### 7.2.2 Technologies That Do Participate

| Layer | Supplied by | Contribution to the visible surface |
| --- | --- | --- |
| Transport | Node.js HTTP stack, instantiated by `app.listen` (`server.js:7`) | Chunked-free framing of a 14- or 13-byte body with `Content-Length`, keep-alive for 5 s idle, `HEAD` support |
| Dispatch and body writing | Express 5 application object, its router, and `res.type`/`res.send` | Selects one of two literal handlers, sets the media type, appends `charset=utf-8`, computes `Content-Length` and a weak `ETag` (`server.js:5-6`; §3.2.3) |
| Error document | `finalhandler@2.1.1` | The `404` HTML page, including its `<html lang="en">`, `<meta charset="utf-8">` and escaped `<pre>` message (`node_modules/finalhandler/index.js:36-51`) |
| Presentation | The user agent, outside the system | Font, colour, spacing, line wrapping and chrome for the `text/plain` bytes |

Because the markup of the only HTML page comes from the framework rather than from source in this repository, the resolved Express version is part of the rendered surface: `^5` floats (`package.json:12`), the tracked lockfile pins nothing (`package-lock.json:6-11`), so a later 5.x may word, style or header the `404` page differently without any change to `server.js` (§3.2.1). Nothing in the tree renders a document on a success path, so no other presentation behaviour depends on a package at all.


## 7.3 UI Use Cases

No user-facing use case exists, and none of the features catalogued in §2.1 describes a user workflow. The use cases the system supports are contracts asserted by a programmatic caller, not tasks performed through an interface.

### 7.3.1 Use Case Inventory

| Actor and interaction | Present? | What actually happens |
| --- | --- | --- |
| End user performing a task (browse, search, submit, configure) | Absent | No task exists. The service answers two fixed paths and nothing else; no screen, field or state could carry a task |
| Navigation between views | Absent | No link, form action, or redirect anywhere; a client must already know the URL, and the only outbound hint is the startup log line |
| Programmatic consumer asserting the contract | Present | A same-host process issues `GET /` or `GET /good-evening` and compares the exact status, media type and body it receives (§2.2; §6.3) |
| Incidental human reader | Possible, not designed | A person on the host opens the URL in a browser and reads the bytes in the default plain-text viewer. No design decision accommodates this, and the loopback bind prevents off-host access (§6.4) |

### 7.3.2 Consequence for UI Design

The system's use cases are two byte-exact exchanges plus a framework-defined negative path, so there is no flow to decompose into screens, no user goal to satisfy with layout, and no error a user could recover from inside an interface. The operative acceptance criterion is response equality rather than task completion (§1.2.3; §6.6), and the sole consumer-side requirement is that the caller tolerates a framework `404` page for out-of-contract paths (§5.1.2). The absence is deliberate: `README.md:2` instructs readers not to modify the project, and the delivery record treats the dependency graph and configuration-free startup as invariants (§2.6.2).


## 7.4 UI / Backend Interaction Boundary

There is no presentation tier inside the system, so there is no boundary between a UI and a backend to specify. The only boundary is the client–server seam at the socket, which §5.1.4 catalogues as interface IF-1 and §6.3 details as the consumer-facing contract. This sub-section records what crosses that seam in presentation terms.

### 7.4.1 Boundary Definition

| Boundary property | Value in this system |
| --- | --- |
| Location | The TCP socket on `127.0.0.1:3000`. The rendering client sits outside the Node.js process but must run on the same host |
| Client → service data | Request line, headers and optional body. All of it is unread: `req` is declared in both handlers and never dereferenced (`server.js:5-6`) |
| Service → client data | Status line, seven response headers, and 14 or 13 bytes of text. No cookie, no `Location`, no script, no link |
| Content negotiation | None. The media type is fixed by `res.type('text/plain')`, so `Accept: text/html` still yields plain text |
| State carried across exchanges | None. No session, cookie, cache header or personalization; the only cross-request mechanism is the framework's weak `ETag` and its `304` revalidation (§5.1.3) |
| Error boundary | Out-of-contract requests fall through to `finalhandler`'s HTML `404`. Application code registers no error middleware and cannot raise one, since both handlers perform a single `res.send` |

The whole of the service side of that boundary is two statements:

```javascript
app.get('/', (req, res) => res.type('text/plain').send('Hello, World!\n'));
app.get('/good-evening', (req, res) => res.type('text/plain').send('Good evening\n'));
```

### 7.4.2 Render Path

```mermaid
flowchart LR
    subgraph ClientSide["Client application - not part of this repository"]
        TextViewer["Browser plain-text viewer<br/>default monospace presentation"]
        HtmlRenderer["Browser HTML renderer<br/>default error-page presentation"]
    end
    subgraph ServerSide["Node.js process started by node server.js"]
        RouterNode["Express 5 router<br/>two literal GET paths"]
        HandlerNode["Route handlers<br/>res.type text/plain then res.send"]
        FinalNode["finalhandler document builder<br/>escaped pre element"]
    end
    TextViewer -->|"HTTP/1.1 GET request"| RouterNode
    RouterNode -->|"slash or slash good-evening matches"| HandlerNode
    RouterNode -->|"no layer matches"| FinalNode
    HandlerNode -->|"200 text/plain; charset=utf-8<br/>14 or 13 bytes"| TextViewer
    FinalNode -->|"404 text/html; charset=utf-8<br/>Cannot GET path"| HtmlRenderer
```

### 7.4.3 What a UI Tier Would Have to Introduce

Nothing in the tree can be extended into a presentation layer. No route serves a document, no middleware parses a body, no view engine or views directory exists, and the sole dependency is a framework whose static and templating subsystems are never touched (§3.2.7). Adding a UI would therefore add the repository's first markup, stylesheet, client script and front-end package to a tree whose empty build step, single declared dependency and configuration-free startup are recorded constraints (§2.6), against a README instruction not to modify the project (`README.md:2`). It would also break the byte-exact contract that §2.2 and §6.3 define, because the same two URLs would have to return documents instead of literals.


## 7.5 UI Schemas

No UI schema exists. There is no view model, form schema, component state shape, route map or client-side data contract, because nothing is composed for display: the rendering input is not data at all but two string literals compiled into the process image (`server.js:5-6`).

### 7.5.1 Schema Classes and Their Determination

| Schema class | Determination | Evidence |
| --- | --- | --- |
| View model or display DTO | None. Nothing is selected, shaped, filtered or serialized before display; the handler passes a constant straight to `res.send` | `server.js:5-6` |
| Form or input schema, with validation rules | None. No input is accepted or validated, and the framework's `body-parser` exports are never mounted | Zero hits for `form`, `input`, `class=`; `POST /` → `404` |
| Client state or component state shape | None. The process holds the route table and two constants, rebuilt on every boot, and the client holds nothing because it receives no state | §5.1.1; no `localStorage`/`sessionStorage` token |
| Client data contract (JSON envelope, typed API model) | None. Both responses are bare text, `Accept: application/json` still yields `text/plain`, and no client application exists to consume either | Runtime probe; §6.3 |
| Navigation or route map | None. The two paths are independent registrations with no link between them; the startup log line is the only place a URL is published | `server.js:5-7` |
| Design tokens (colour, spacing, type scale) | None. No stylesheet or token file exists | §7.2.1 |

### 7.5.2 The Schema That Does Exist

What the system does define is a wire contract rather than a UI schema: for each of the two routes, an exact status, media type and byte body, with every unnamed behaviour — `ETag`, `HEAD`, `OPTIONS`, `404`, case and trailing-slash leniency — supplied by framework default (§2.2; §3.2.3; §6.3). That contract is the whole of the interface the repository specifies, and because it is expressed as literal bytes it is asserted by comparison rather than interpreted by a renderer.

A future interface could use the framework's own view path, but nothing for it is in place: `res.render` would have to be called, a `view engine` configured and files placed in the default `views` directory the framework registers at construction (`node_modules/express/lib/application.js:135`, with the lookup and `Failed to lookup view` branch at `:548-566`). None of those three conditions holds today, and any of them would add a template artefact and usually a second dependency to a tree that declares one (C-05, C-06).


## 7.6 Screens Required

No screen, page, layout or view is defined, and no file in the repository could render one. The closest analogues are the three HTTP surfaces a browser on the host can reach; they are listed here, with their exact responses, so the absence is verifiable rather than merely asserted.

### 7.6.1 Reachable Surfaces

| Surface | URL | What a browser displays | Determinant |
| --- | --- | --- | --- |
| Root greeting | `http://127.0.0.1:3000/` | The 14 bytes `Hello, World!` and a newline, in the client's plain-text viewer | `server.js:5` |
| Evening greeting | `http://127.0.0.1:3000/good-evening` | The 13 bytes `Good evening` and a newline, in the client's plain-text viewer | `server.js:6` |
| Framework not-found document | Any other path, including `/index.html` and `/favicon.ico` | The `finalhandler` HTML page with an escaped `<pre>Cannot GET &lt;path&gt;</pre>` message | `node_modules/finalhandler/index.js:36-51` |

The first of these, as observed on a live instance, is the entire authored surface of the system:

```
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 14
ETag: W/"e-YP3pwjELDUytTauNEmsEOH77ook"

Hello, World!
```

The third is the only markup a browser can obtain from the service, and it originates in the framework, not in this repository:

```
HTTP/1.1 404 Not Found
Content-Type: text/html; charset=utf-8
Content-Security-Policy: default-src 'none'
X-Content-Type-Options: nosniff

<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Error</title></head>
<body><pre>Cannot GET /nope</pre></body></html>
```

### 7.6.2 Screen Inventory, States and Variants

| Screen concern | Determination |
| --- | --- |
| Screen count | Two authored surfaces, each a fixed byte string, plus one framework-generated error surface. No route, controller or template produces anything else |
| Navigation between screens | None. No link, form action or redirect exists, so a reader must type the second URL; the startup log line is the only published address (`server.js:7`) |
| Screen states (loading, empty, error, success) | None authored. The success path has one state by construction, and the failure path is the framework's page |
| Responsive or device variants | None. Presentation is the client's default for `text/plain`, so the same 14 or 13 bytes reach every device |
| Authenticated or role-gated screens | None. No authentication, session or role concept exists anywhere (§6.4; C-04) |
| Localized variants | None. The bodies are English literals with no locale negotiation (`server.js:5-6`) |

Because the response to a matched path is a constant, a screen review reduces to byte comparison: any deviation is a contract failure rather than a visual one (§1.2.3). The only variability a reader can observe is the length of the framework's `404` page, which changes with the requested path — 143 bytes for `/nope`, 150 for `/favicon.ico`, 151 for `/package.json` — because the escaped path is embedded in the document.


## 7.7 User Interactions

No interaction surface exists. Both handlers ignore the request — `req` is declared and never read (`server.js:5-6`) — so no click, keystroke, query parameter, header or body can change what is returned.

### 7.7.1 Interaction Catalogue

| Interaction class | Determination | Evidence |
| --- | --- | --- |
| Input controls (fields, buttons, selects, file pickers) | None. No markup exists in which to place a control | Zero hits for `form`, `input`, `button` |
| Client events (click, submit, hover, key, focus) | None. No browser code is shipped, so no event handler exists anywhere | Zero hits for `onclick`, `addEventListener`, `window.`, `document.` |
| Navigation and linking | None. No anchor, redirect or `Location` header; the second route is reachable only by typing its URL | `server.js:5-6`; runtime probe |
| Feedback, validation and error recovery | None authored. A caller learns only that the path did not match, from the framework's `Cannot GET <path>` page; nothing explains what would have matched | `node_modules/finalhandler/index.js:36-51` |
| Write actions (create, update, delete) | None. `POST /` returns `404`, and bodies are discarded unread | Runtime probe; C-03 |
| Accessibility affordances (focus order, ARIA, roles, contrast) | None. The plain-text surface has no focusable element, landmark or role | Zero hits for `aria-`, `role=`, `viewport` |
| Session, personalization or preference | None. No cookie is set or read, and no state survives a restart | §5.1.3; C-03, C-04 |

### 7.7.2 The Only Interaction That Exists

A client can repeat a `GET`, and the only possible outcomes are the same constant bytes with `200`, or the framework's `404` page. The single variation in the exchange is conditional revalidation: a client that resends the `ETag` it received in `If-None-Match` gets `304 Not Modified` with no body, which is framework behaviour derived from the literal (`etag@1.8.1` and `fresh@2.0.0` via `res.send`, §3.2.3, §5.1.3). Both handlers are therefore idempotent by construction rather than by design intent, and no interaction can move the system into a state that a subsequent interaction would observe.


## 7.8 Visual Design Considerations

The repository specifies no visual design. Whatever a reader sees is the user agent's default rendering of the media type it received, and the two responses carry no presentation metadata beyond `Content-Type`.

### 7.8.1 Visual Design Dimensions

| Dimension | Determination | Evidence |
| --- | --- | --- |
| Typography, colour, spacing, grid | None. No stylesheet, no design tokens, no inline `style` attribute, no font asset; the client's default monospace treatment of `text/plain` is the whole visual language | Zero hits for `style`, `css`, `stylesheet`, `woff` |
| Layout and responsive behaviour | None. No viewport meta tag, breakpoint, container or layout grammar; a phone and a desktop both receive the same bytes | Zero hits for `viewport`, `layout` |
| Iconography and brand assets | None. No image, icon or font file, and the browser's automatic `/favicon.ico` request is answered with the framework's `404` page | Runtime probe; no `.svg`/`.png`/`.ico` file in tree |
| Semantics and accessibility | None authored. The only `lang` and `charset` declarations on any reachable page belong to the framework's error document — `<html lang="en">` and `<meta charset="utf-8">` — and the success paths have no structure, landmarks or text alternative to expose | `node_modules/finalhandler/index.js:40-43` |
| Internationalization | None. Bodies are English literals with no locale negotiation and no locale-dependent formatting | `server.js:5-6` |
| Presentation-affecting policy | The error document alone carries `Content-Security-Policy: default-src 'none'` and `X-Content-Type-Options: nosniff`, both framework defaults; the success responses carry no security or styling headers | Runtime probe; §3.2.3 |
| The one authored styling decision | The trailing `\n` inside each literal, which makes the bodies 14 and 13 bytes instead of 13 and 12 and gives the plain-text view a terminating line break | `server.js:5-6` |

### 7.8.2 Consequences

Because the media type is fixed in source, presentation is delegated entirely to the client: font family, size, colour, background and wrapping are chosen by the browser or terminal, so no visual requirement could be enforced by this system even if one were written. The consequences follow the recorded constraints rather than any design decision — a change freeze in `README.md:2` (C-08), one declared dependency (C-05), no build step (C-06) — and the acceptance question for these surfaces is byte equality rather than appearance (§1.2.3; §6.6). Any visual specification would first require an HTML surface, which §7.4.3 shows entails new markup, a new dependency and a break of the two-route contract.


## 7.9 References

- `server.js` — the sole executable file (7 lines, 367 B): `require('express')`, the application object, the loopback `hostname`/`port` constants, the two `app.get` handlers returning literal `text/plain` bodies, and `app.listen` with the single startup log line.
- `package.json` — the single declared dependency `express` `^5` (`:11-13`, floating range at `:12`), the `npm init` placeholder test script that exits `1` (`:6-8`), and the absence of `engines`, `type`, `start`, dev dependencies or front-end tooling.
- `package-lock.json` — `lockfileVersion` 3 with a root-only `packages` map (`:6-11`): no pinned dependency, integrity hash or resolved URL, so the framework version behind the only HTML page is unpinned.
- `README.md` — the declared purpose "test project for backprop integration. Do not touch!" and the change freeze (`:1-2`) that bounds any interface work.
- `test.blitzyignore.txt` — 0-byte file; it is not a `.blitzyignore` directive, and no `.blitzyignore` file exists anywhere in the repository.
- `blitzy/documentation/Technical Specifications.md` — §7 at lines 4777–4826, whose "No user interface required" determination is cited in §7.1.3 together with the predecessor-baseline evidence rows that no longer hold at HEAD.
- `tech_spec.md` — untracked copy at the repository root, byte-identical to the file above; read at lines 4775–4830 for the §7.1.3 comparison.
- `node_modules/finalhandler/index.js` — the only HTML the service can emit: `createHtmlDocument` at `:36-51` (`<!DOCTYPE html>`, `<html lang="en">`, `<meta charset="utf-8">`, escaped `<pre>`) and the `escape-html` requirement at `:16`.
- `node_modules/express/lib/application.js` — Express 5.3.0 defaults (`x-powered-by`, weak `etag`, `trust proxy` false at `:89-99`), the default `views` setting at `:135`, and the view lookup and `Failed to lookup view` branch at `:548-566`.
- `node_modules/express/lib/express.js` — `exports.static = require('serve-static')` at `:79`, exported by the framework but never imported or mounted by the application.
- `/` (repository root) — the complete product surface: five files totalling 991 bytes, no `public/`, `views/`, `static/`, `templates/` or `assets/` directory, and no front-end build manifest.
- `blitzy/documentation/` — the only subdirectory in the tree; contains the two Markdown records the §7.1.3 divergence refers to, and no code, asset or configuration.
- No external web sources were consulted for this section; every statement rests on repository files and runtime probes of the live listener at `127.0.0.1:3000`.

Cross-referenced specification sections: §1.2.3 (success criteria), §2.1 and §2.2 (features and contracts), §2.6.2 (constraints C-03, C-04, C-05, C-06, C-08, C-10), §3.2 (framework surface and defaults), §5.1.1–§5.1.4 (architecture, components, data flow, integration points IF-1), §6.3 (consumer-facing contract), §6.4 (security), §6.6 (testing strategy).


# 8. Infrastructure

## 8.1 Applicability Determination

**Detailed Infrastructure Architecture is not applicable for this system.** The deliverable is a host-local responder: `server.js` requires `express` (line 1), constructs the application (line 2), fixes the address and port as source constants `127.0.0.1` and `3000` (lines 3-4), registers two literal `GET` routes (lines 5-6), and binds one plaintext listener whose only callback writes one stdout line (line 7). The repository provisions nothing: a whole-tree sweep outside `node_modules` and `.git` finds no container definition, orchestrator manifest, infrastructure-as-code module, pipeline file, service unit, reverse-proxy configuration, environment file, or deploy script, and none of the five product or prose files references a cloud provider, region, credential, or resource identifier.

Four measured properties remove every reason to build infrastructure, and each is a property of the code rather than of a policy statement.

1. **One host, by construction.** `server.js:3` binds the IPv4 loopback literal, so no other machine can reach the service; a connection to the host's own routable address and one to IPv6 loopback were both refused (curl exit `7`, recorded in §6.4.1.1). Infrastructure normally exists to make a service reachable — reachability beyond one host is precluded by a source constant.
2. **No state to protect, replicate, or fail over.** Every module binding is a `const` (`server.js:1-4`), no file, datastore, or cache is opened, and the process held 22 descriptors at runtime of which one is the listening socket. A restart is therefore a total, lossless recovery.
3. **No configuration surface to parameterise.** `process.env` is never read; running with `PORT=4000 HOST=0.0.0.0` still bound `127.0.0.1:3000` and left port 4000 refused (§3.6.2). An environment that cannot be parameterised cannot be templated, promoted, or drifted.
4. **No build stage.** The source file is the artifact — no transpiler, bundler, minifier, or compile script exists, and `node --check server.js` exits `0`. Dependency provisioning is the only preparation step, and it is documented in 8.8.

### 8.1.1 Determination Tests

| Test that would justify an infrastructure architecture | What it requires | Result at HEAD `774f3aa` | Deciding evidence |
| --- | --- | --- | --- |
| Provisioned or elastic compute | Resources created and managed as code | Absent: no IaC, image, or descriptor in the tree; no cloud SDK among the 65 installed packages | Whole-tree search; `package.json:11-13` |
| More than one host, tier, region, or zone | A routable bind and a distribution mechanism | Structurally impossible: loopback-only bind | `server.js:3`, `server.js:7`; off-host connection refused |
| Per-environment configuration | Variables, files, or flags that select a tier | Absent: address and port are source constants; both are ignored as environment input | `server.js:3-4`; `PORT`/`HOST` probe |
| State needing backup, replication, or failover | A datastore, volume, cache, or write path | Absent: no driver, ORM, schema, or file I/O; all bindings `const` | `server.js:1-7`; §3.5 |
| An artifact to build, publish, version, and promote | A build step and an artifact repository | Absent: source executes as written; ten commits, zero tags | `node --check`; `git tag -l` empty |
| Operational automation | IaC, a pipeline, supervision, a scaling policy | Absent: no `.github/` directory, no script, no unit file, no restart logic | Whole-tree search; §3.6.5 |

The last row is the one an operator feels first. No green state is reachable, because the only script a pipeline could invoke is `npm test`, which prints `Error: no test specified` and exits `1` by construction (`package.json:6-8`), and any install step would have to work around `npm ci` refusing the tracked lockfile (§3.6.2).

### 8.1.2 Reconciliation with the Tracked Design Authority

The tracked document `blitzy/documentation/Technical Specifications.md` carries its own `# 8. Infrastructure` at lines 4851-5400, written against predecessor commit `835878c`, when `server.js` was a dependency-free `http` module with one catch-all handler. Its determination still holds — no infrastructure exists at either commit — but five of its premises are false at HEAD, and three of them change what an operator must provision. Where the document and the code disagree, the code governs.

| Tracked §8 premise (baseline `835878c`) | Position at HEAD `774f3aa` | Evidence |
| --- | --- | --- |
| Buildless and dependency-free, so `npm install` is a no-op | Dependency provisioning is mandatory before the first start: `express@5.3.0` plus 64 transitive packages, 566 files, 4.3 MB on disk | `package.json:12`; measured install |
| The artifact is the five-file, 913-byte tree | The artifact is the seven tracked files plus the installed `node_modules` tree, and the install is not reproducible from the lockfile | `package-lock.json:6-12`; `npm ci` exits `EUSAGE` with 65 `Missing:` lines |
| One catch-all handler answering every path | Two registered routes, a framework `404` for everything else, and therefore two bodies plus a status to assert after any deployment | `server.js:5-6`; §1.2.3 |
| About 49 MB resident and roughly 1,250 req/s on one core | 65,168 kB VmRSS idle and 5,814 req/s at 10 keep-alive sockets, 4,274 req/s at 50-way concurrency | `/proc` reading; §6.5.3.2 |
| No `start` script, so the only launch is `node server.js` | `npm start` also works, through npm's implicit `node server.js` fallback when `server.js` is at the package root | Verified launch (`> hello_world@1.0.0 start`, `> node server.js`) |

### 8.1.3 What Serves in Place of Infrastructure

Every concern an infrastructure architecture would carry is discharged by the host, the operator, the supervisor, or version control. The table is also the index for the rest of this section.

| Infrastructure concern | Substitute in this system | Documented in |
| --- | --- | --- |
| Provisioning and environment definition | A checkout of `774f3aa` on an already-running host with Node.js 18 or newer | 8.2.2 |
| Configuration management | Source constants in `server.js:3-4`; a change is a code edit, not a configuration change | 8.2.2 |
| Build and packaging | None — the dependency install is the whole preparation; no compile, bundle, or image | 8.8.1 |
| Deployment | `node server.js` or `npm start`, launched by an operator or supervisor on the host | 8.8.2 |
| Process supervision and restart | The launching shell or supervisor, outside the repository; no signal handler or restart logic exists | 8.8.2 |
| Environment promotion | Git refs alone; no environment can be told apart at runtime | 8.6.2 |
| Rollback | `git checkout <verified commit>` then relaunch; no build, no state to restore | 8.6.2 |
| Health signalling | One stdout readiness line (unreliable on a held port) plus an external four-part contract probe | 8.7 |
| Metrics, logs, tracing, alerting | External only: supervisor exit status, stderr, `/proc` readings | 8.7 |
| Cost | One existing host and operator attention; no metered resource is consumed while no cloud account exists | 8.9 |

The substitution is complete rather than partial because the system is either serving the exact contract from one host or not running at all. That is why the operating lifecycle reduces to three actions — install, start, probe — and why the sections below document verified absences, each with the smallest change that would introduce the missing capability.



## 8.2 Deployment Environment

The only deployment environment the system admits is one host running one Node.js process. Both the address constant (`server.js:3`) and the absence of any environment-selection mechanism force that conclusion: there is no variable, file, or flag by which a process could be told it is running in a development, staging, or production tier.

### 8.2.1 Target Environment Assessment

| Dimension | Finding at HEAD `774f3aa` | Evidence |
| --- | --- | --- |
| Environment type | Single host, on-premises equivalent: a developer workstation or a build/QA runner that already has Node.js installed. No cloud, hybrid, or multi-cloud tier exists or can be expressed | No IaC, cloud SDK, or credential reference in the tree; §6.4.3.5 |
| Geographic distribution | None. One host, one loopback interface, no region, zone, or replica concept | `server.js:3`; connections to the host's routable address and to IPv6 loopback refused (curl exit `7`) |
| Compute | One core is sufficient. Both handlers are synchronous with no I/O on a single event loop; measured 5,814 req/s at 10 keep-alive sockets and 4,274 req/s at 50-way concurrency | `server.js:5-6`; §6.5.3.2 |
| Memory | 65,168 kB VmRSS idle on Node.js `v22.23.5`, 7 threads, 0 child processes | `/proc/<pid>/status` at runtime |
| Storage | No writable path, no log file, no temp file. The tracked tree is seven text files; the installed dependency tree is 4.3 MB across 566 files | Tracked inventory; measured `node_modules` |
| Network | Loopback IPv4 only, TCP 3000, plaintext HTTP/1.1 (`keepAliveTimeout` 5000 ms). No inbound route, DNS name, TLS certificate, proxy, or load balancer | `server.js:3-4`; socket table row `0100007F:0BB8` |

**Resource requirements as a specification.** The footprint is measured, not declared — the repository records no sizing requirement anywhere, and `package.json` has no `engines` field (`package.json:1-14`). The figures below are the basis for the sizing guidance in 8.8.3 and the cost model in 8.9.2.

| Resource | Minimum to run | Recommended for a dedicated host | Basis |
| --- | --- | --- | --- |
| CPU | 1 core | 1 vCPU | Single-threaded event loop; no worker, cluster, or child process observed |
| Memory | ~96 MB free (65 MB RSS plus runtime headroom) | 512 MB | Measured VmRSS 65,168 kB; 512 MB is the smallest common instance class (8.9.2) |
| Disk | ~10 MB (source plus 4.3 MB installed tree) plus the Node.js installation | 1 GB | Measured `node_modules`; nothing is written at runtime |
| Network | Loopback interface only; HTTPS egress to the npm registry at install time | Same as minimum | One listening socket; egress observed only during `npm install` |

**Compliance and regulatory requirements.** None attach to the code, and that is a property of the implementation rather than of policy: the handlers never dereference `req` (`server.js:5-6`), so no header, path, query, or body is read; both bodies are source literals; nothing is persisted or transmitted off the host. There is therefore no data category a regime could govern, which §6.4.3.5 establishes in full from the security angle.

| Regime or obligation | Applicability | Basis |
| --- | --- | --- |
| Data residency and cross-border transfer | Not applicable — no data leaves the host | Loopback-only bind (`server.js:3`); off-host connection refused |
| Personal data protection (GDPR, CCPA and equivalents) | Not applicable — no personal data is accepted, derived, logged, or stored | `req` never dereferenced; single startup log line (`server.js:7`) |
| Industry regimes (PCI DSS, HIPAA, SOX) | Not applicable — no payment, health, or financial data and no audit-relevant transaction | Two literal responses (`server.js:5-6`); §6.4.3.5 |
| Licence compliance and attribution | MIT declared, with a permissive installed tree | `package.json:10`; 60 MIT, 4 ISC, 1 BSD-3-Clause among the 65 packages |
| Supply-chain attestation (SBOM, integrity pinning) | Not established | `package-lock.json` holds no `resolved` URL or `integrity` hash for any package |
| Host hardening baseline (for example CIS) | Out of repository scope — nothing in the tree to harden | No service unit, service account, firewall rule, or filesystem permission is defined |

The last row sets expectations for an operator: because the repository ships no unit file, no service account, and no bind beyond loopback, a hardening baseline applies to the host the operator chooses, never to an artefact this repository delivers.

### 8.2.2 Environment Management

**Infrastructure as Code.** No IaC approach exists, because there is nothing to declare: the deployment is a directory of seven files, an installed dependency tree, and one process launch. The absence is recorded per category so that no reader infers a tool the repository does not use.

| IaC category | Present | What a reader might otherwise assume |
| --- | --- | --- |
| Compute, network, or DNS provisioning (Terraform, CloudFormation, Pulumi, Ansible) | None | That environments can be created or recreated from the repository |
| Image or environment definition (Dockerfile, Compose, AMI recipe, Nix) | None | That a runnable image can be built (see 8.4) |
| Configuration management (`.env`, `appsettings`, `config/*.yml`, Consul, Vault) | None | That a tier can be configured without a code edit |
| Secret management (vault integration, sealed secrets, credential files) | None | That credentials exist to manage — none do (§6.4.3.2) |
| Deployment automation (pipeline, deploy script, `Makefile`, release job) | None | That a release can be produced or promoted automatically (8.6) |

**Configuration management strategy.** There is none, and the omission is structural. The only two operational values — `hostname` and `port` — are `const` literals at `server.js:3-4`; changing either is a code edit that produces a new revision, not a configuration change. Express reads `NODE_ENV` itself to decide whether an error page exposes a stack trace (`node_modules/express/lib/application.js:91`), but the application sets nothing and has no error path to vary, and the framework's `debug@4.4.3` package stays silent because no code sets `DEBUG`.

| Configuration item | Where it lives | How it is changed | Consequence |
| --- | --- | --- | --- |
| Bind address and port | `server.js:3-4` | Source edit and a new commit | A second instance on one host requires a modified copy of the file |
| Route table | `server.js:5-6` | Source edit | Paths cannot be enabled or disabled per environment |
| Dependency range | `package.json:12` (`"express": "^5"`) | Source edit; resolution happens at install | Two hosts installed on different days can run different framework versions |
| Runtime version | Host-provided; no `engines`, `.nvmrc`, or image pin | Host tooling outside the repository | An unsupported runtime fails at `require('express')` when Express 5 rejects Node.js below 18 |

**Environment promotion strategy.** No dev, staging, or production tier can be distinguished at runtime, so promotion is a version-control act rather than a deployment act. The repository holds two local branches (`QA-23-nov-branc-vm`, `main`) and five remote refs, ten commits and zero tags; a "promotion" is a checkout of a chosen commit on the target host followed by an install and a start.

| Stage | How it is represented | What distinguishes it | Evidence |
| --- | --- | --- | --- |
| Development | A working tree on a developer host | Nothing in the code; only the host differs | No configuration surface exists |
| QA / integration | A CI or QA runner checked out at a branch, e.g. `QA-branch-19-nov` | Branch name and host only; the tree and process are identical | Branch list; no environment variable is read |
| Production | Not declared anywhere | No release marker, no tag, no release process | `git tag -l` empty; `package.json:3` still `1.0.0` |

The practical consequence is that promotion carries no verification: because every stage runs the same seven lines, the only differences between a passing QA run and a production start are the host, its Node.js version, and whichever Express 5.x the registry resolved on that day.

**Backup and disaster recovery.** Nothing needs backing up, because the process persists no state: all bindings are `const`, no file is opened, and the descriptor table held 22 entries of which one was the listening socket. Recovery point objective is therefore zero by construction, and recovery time is bounded by provisioning the runtime and the dependency tree.

| Recovery objective | Target | Basis |
| --- | --- | --- |
| RPO (data loss) | 0 bytes | No datastore, cache, or file write; §3.5 |
| RTO, warm host with `node_modules` | Under 1 second to listening | Readiness line observed 88 ms after spawn; §6.5.1.2 |
| RTO, host with Node.js but no modules | About 1 second plus registry fetch | Measured install: `added 65 packages in 820ms`; §3.6.2 |
| RTO, bare host | Node.js installation, checkout, install, start | Manual; no provisioning automation exists |

The backup of record is the Git history at `origin` (`https://github.com/Sandeep01Kumar/19-nov-existing-projects-qa-test.git`), which is complete and sufficient for the source but not for the running system: the lockfile declares no dependency, so the 65-package tree that actually executes cannot be reconstructed byte-for-byte from version control, and `npm ci` refuses the tracked lockfile outright (`EUSAGE`, 65 `Missing:` lines). Restoring a lost host therefore depends on the public npm registry serving whatever `^5` resolves to at that moment.

| Failure scenario | Impact | Recovery action | Residual limitation |
| --- | --- | --- | --- |
| Host lost | Service absent | Provision host, install Node.js 18+, clone at the verified commit, `npm install`, start, probe | Restored framework version may differ from the lost one |
| Checkout lost, host intact | Service absent | Re-clone from `origin` at the verified commit, `npm install`, start | Registry availability is a single point of failure |
| Public npm registry unreachable | Service cannot be installed or restored | None inside the repository; retain a copy of `node_modules` on the host | No artifact cache, mirror, or vendored dependency exists |
| Port 3000 already held at start | Process prints the success line and exits `0`; nothing serves | Free the port, relaunch, verify the socket rather than the log line | The failed start reports success; §6.5.1.2 |
| `node_modules` removed while running | No effect on the running process; restart fails | Re-run `npm install`, then start | `npm start` fails with `Cannot find module 'express'` until installed |
| Local edits dirty the tree | Deployed bytes differ from the verified revision | `git checkout -- .`, restore the lockfile, restart, re-probe | `README.md:2` freezes the project but nothing enforces it (constraint C-09) |

Two operational details belong with recovery. First, `npm install` rewrites the tracked `package-lock.json` as a side effect, so a restore procedure must include `git checkout -- package-lock.json` to leave the tree clean against the verified commit. Second, readiness must be asserted on the socket and both contract routes, never on the stdout line alone, because a failed bind prints the same success message.



## 8.3 Cloud Services

**No cloud services are used, and none can be used without a source change.** The service is reachable only from its own host (`server.js:3`), consumes no managed resource, holds no credential, and reads no provider SDK, endpoint, region, or key. The repository contains no reference to AWS, Azure, Google Cloud, or any hosted platform, and no cloud package appears among the 65 installed dependencies — the only external service the system touches is the public npm registry, once, at install time.

| Cloud service category | Present | Why it cannot be present today |
| --- | --- | --- |
| Compute (VMs, containers, serverless) | None | Nothing is provisioned; the process is started by hand or by a host supervisor |
| Managed database, cache, or object storage | None | No data tier exists; no driver or client library is installed (§3.5) |
| Networking (load balancer, CDN, DNS, gateway, TLS termination) | None | The listener is loopback-only and plaintext; no off-host client exists to route |
| Identity, secrets, or key management | None | No credential, key, or certificate exists to store (§6.4.3.2) |
| Observability platform (APM, log service, metrics backend) | None | No telemetry is emitted; §6.5 records the absence in full |

**Why the absence is correct.** A cloud provider is chosen to supply reachability, elasticity, managed state, or operations the team does not want to run. This system needs none of them: its single consumer runs on the same machine, its load ceiling is one core, it holds no state, and its entire operational surface is a start, a probe, and a restart. Adopting a provider would add an account, a credential, a network path, and a billing surface to a fixture whose stated purpose is to sit still (`README.md:2`).

**Boundary condition for a future decision.** The determination changes only if the bind at `server.js:3` changes, and that change is not free: widening the interface would expose an unauthenticated, unencrypted, framework-fingerprinted service that carries no security header on any `200` response (§6.4.3.4), so provider selection would have to arrive together with authentication, TLS termination, and response hardening. The price references in 8.9.2 are provided for that hypothetical exercise and describe deployment options an operator may pick; they are not a statement that the system requires or uses any of them.



## 8.4 Containerization

**The system is not containerized, and containerizing it as written would produce an image that serves nothing.** No `Dockerfile`, `.dockerignore`, Compose file, or image build script exists in the tree, and no container runtime is referenced by any tracked file. The decisive obstacle is technical rather than a matter of missing configuration: `server.js:3` binds the IPv4 loopback literal, which inside a container network namespace is reachable only from within that same namespace, so publishing a host port would not expose either route. §3.6.4 records the same finding from the development-tooling angle.

| Container element | Present | Note |
| --- | --- | --- |
| Container definition (Dockerfile, Compose, Podman recipe) | None | Nothing to build; no base image, entrypoint, or health check declared |
| Base image strategy | None | No runtime pin of any kind — no `.nvmrc`, no `engines` field, no image tag |
| Image versioning and registry | None | No tag, no registry credential, no publish step; the repository has zero tags |
| Image build optimization | Not applicable | There is no build stage to optimize: source executes as written |
| Image scanning or signing | None | No scan, SBOM, or signature exists |

**What containerization would require before it could serve traffic.** Five changes, none of which the repository contains:

1. **Replace the loopback literal** at `server.js:3` with an address that accepts connections from the container's network namespace, and make the port configurable, since the port is also a constant (`server.js:4`) and `PORT` is ignored today.
2. **Resolve the dependency install at image-build time**, which requires a lockfile that resolves — `npm ci` currently aborts with `EUSAGE` and 65 `Missing:` lines, so the image build would have to use `npm install` and could not be reproducible.
3. **Add a process entrypoint and signal handling**; there is no signal handler and no graceful shutdown, so `docker stop` would rely entirely on the runtime's default termination.
4. **Add a health check that asserts the contract**, because the readiness line also prints when the bind fails (§6.5.1.2) and no `/health` route exists — `/health`, `/readyz`, and `/livez` all return the framework `404`.
5. **Harden the response path before the image leaves a private network**, since every `200` advertises `X-Powered-By: Express` and carries no security header (§6.4.3.4).

**Base-image strategy that would follow from the measured requirements.** If the five changes were made, `node:22-alpine` or `node:24-alpine` would be the smallest sensible base: the application needs only the Node.js 18+ floor that Express 5 declares (`node_modules/express/package.json`), it has no native addon (`binding.gyp` and `.node` files are absent), and the installed tree is 4.3 MB across 566 files, so a single-stage image with `NODE_ENV=production` and a copied `package.json` plus source would stay in the tens of megabytes. Pinning the tag by digest would close the same reproducibility gap the lockfile leaves open. This paragraph describes a design, not a repository state: there is no image, and no build produces one.



## 8.5 Orchestration

**No orchestration is required or present.** The system runs as exactly one Node.js process on one host, and the fixed port constant (`server.js:4`) makes that exclusivity structural: a second copy cannot bind `127.0.0.1:3000`, and when the port is held the second process prints the success line and exits `0` instead of reporting the conflict (§6.5.1.2). A scheduler has nothing to place, a replica set has nothing to keep in sync, and an autoscaler has no port to add a replica on.

| Orchestration element | Present | Consequence |
| --- | --- | --- |
| Orchestrator or scheduler (Kubernetes, ECS, Nomad, Swarm) | None | No descriptor, manifest, or task definition exists in the tree |
| Cluster architecture, control plane, node pool | None | No cluster, no node, no namespace, no service account |
| Service deployment strategy (rolling, blue-green, canary) | None | A deployment is a process restart; there is no second slot to shift traffic to |
| Auto-scaling policy and metrics source | None | No metrics endpoint exists (`/metrics` → `404`) and no port could accept a replica |
| Resource requests, limits, quotas, probes | None | No memory or CPU limit is declared; the manifest has no `engines` field either |
| Service discovery, ingress, mesh | None | The address is a loopback constant; no name resolution or routing exists |

**Self-healing is discharged by the host, and only partly.** There is no restart policy, no liveness probe, no readiness gate, and no replica controller inside the repository. What replaces them is whatever supervisor the operator wraps around `node server.js`, together with a synthetic probe asserting both contract routes; §6.5.4.1 records that the supervisor's process handle is the only routing path that functions today.

**What orchestration would require before it had anything to schedule.** The same five changes containerization needs (8.4), plus a source of truth for replica count and resource limits. The strongest argument against making them for this fixture is that scale buys nothing measurable: the observable ceiling is one event loop on one core (5,814 req/s at 10 keep-alive sockets, 4,274 req/s at 50-way concurrency, §6.5.3.2), and no consumer of the fixture exists off-host. §5.5.2 reaches the same conclusion from the scalability angle: the system scales by starting more copies on more hosts, and it cannot scale beyond one host without first acquiring the security controls it deliberately lacks.



## 8.6 CI/CD Pipeline

**No CI/CD pipeline exists.** The repository has no `.github/` directory at all — hence no GitHub Actions workflow despite the GitHub-hosted origin — and no `.gitlab-ci.yml`, `Jenkinsfile`, `azure-pipelines.yml`, build script, or deploy script anywhere in the tree. The structural consequence is that no green state is reachable: the only script a pipeline could invoke is `npm test`, which prints `Error: no test specified` and exits `1` by construction (`package.json:6-8`), and any install step would have to work around `npm ci` refusing the tracked lockfile.

### 8.6.1 Build Pipeline

| Pipeline element | Present | What exists instead |
| --- | --- | --- |
| Source control trigger (push, pull request, tag) | None | Nothing fires on any event; no workflow file, no webhook configuration, no branch protection |
| Build environment definition | None | Whatever machine an operator uses; Node.js `v22.23.5` with npm `11.21.3` is the only verified combination |
| Dependency resolution step | Manual | `npm install`, which resolves `^5` and rewrites the tracked lockfile as a side effect |
| Artifact generation and storage | None | The source tree is the artifact; no `npm pack`, no publish, no registry, no image |
| Quality gate | None | One command works and no step invokes it: `node --check server.js` exits `0` |

**Source control.** The origin is `https://github.com/Sandeep01Kumar/19-nov-existing-projects-qa-test.git`; history is ten commits across all refs with zero tags. Branches present are `QA-23-nov-branc-vm` (checked out at `774f3aa`) and `main` locally, plus `origin/main`, `origin/QA-24-nov-win-vm`, `origin/QA-branch-19-nov`, and two `origin/blitzy-*` documentation branches. No repository hook, commit hook, or protected-path rule is defined, so the freeze stated in `README.md:2` ("Do not touch!") is enforced by nothing (constraint C-09).

**Build environment requirements.** Node.js 18 or newer is mandatory, imposed by Express 5's `engines` field rather than by the project, which declares none; Node.js `v22.23.5` is in Maintenance LTS with End-of-Life on 30 April 2027, and Node.js 24 is the current Maintenance LTS line [web]. npm 7 or newer is required for the `lockfileVersion: 3` format in `package-lock.json:4`. No compiler, native toolchain, or system library is needed: the installed tree contains no `binding.gyp` and no `.node` binary, and no package runs an install-time lifecycle script.

**Dependency management.** One declared dependency (`"express": "^5"` at `package.json:12`) resolves to `express@5.3.0` plus 64 transitive packages — 65 packages, 566 files, 4.3 MB — and none of that resolution is recorded in the lockfile, whose `packages` map holds only the root entry (`package-lock.json:6-12`). Two operational consequences follow, and both are reproducible: `npm ci` aborts with `npm run`-blocking `EUSAGE` and 65 `Missing:` lines, while `npm install` succeeds and rewrites the tracked lockfile, so every install either fails or dirties version control. `npm audit --json` reports zero vulnerabilities with `metadata.dependencies.total` of `0` — it audits the empty graph, not the tree that executes.

**Artifact generation and storage.** None, and none is needed: the artifact is the seven tracked files plus the installed `node_modules` tree. The manifest is not shaped for publication to a registry either — it has no `files`, `repository`, `bin`, or `exports` field, `main` names an absent `index.js` (`package.json:5`), and no `private` flag guards against an accidental publish.

**Minimum viable pipeline.** The pipeline the repository can support today is small, and each stage exists because a verified defect requires it. It is a design, not a delivered artefact.

| Stage | Command or check | Gate it introduces | Defect it closes |
| --- | --- | --- | --- |
| 1. Checkout | Clone at a named commit | Deterministic source input | Deployed tree drift (8.2.2) |
| 2. Runtime setup | Install Node.js 22.x; assert `node -v` is 18 or newer | Declared runtime floor | Undeclared `engines`, silent load failure on an old runtime |
| 3. Install | `npm install`, then `git checkout -- package-lock.json` until a lockfile is committed | Reproducible install | `npm ci` refusing the tracked lockfile |
| 4. Static gate | `node --check server.js` | Parse failure blocks the build | Any syntax regression in the only source file |
| 5. Contract test | Spawn `node server.js`, assert `200` + `text/plain` + exactly 14 and 13 bytes on the two routes and `404` elsewhere | Behavioural regression gate | A trimmed newline or a dropped `res.type('text/plain')` passing unnoticed |
| 6. Advisory scan | `npm audit` against a committed lockfile | Known-vulnerability gate | The vacuous clean result of auditing an empty graph |

Stage 5 is the gate that matters and the only one that does not yet exist in any form: the response bodies are literals, so a single exchange verifies the entire contract, yet nothing in the repository performs that exchange automatically. The delivery record prices the work at 4.0 hours for the contract guard, 2.0 hours for a committed lockfile, and 1.5 hours for dependency pinning and the runtime floor — 7.5 of the 11.5 hours of outstanding production work.

### 8.6.2 Deployment Pipeline

| Deployment element | Present | How deployment actually happens |
| --- | --- | --- |
| Deployment strategy | None | Recreate only: the running process is stopped and a new one started on the same fixed port |
| Environment promotion workflow | None | A manual checkout of a chosen commit on the target host, then install, start, probe |
| Rollback procedure | None automated | `git checkout <verified commit>`, reinstall if needed, restart, re-probe |
| Post-deployment validation | None automated | Manual four-part assertion on both routes plus a socket check (§6.5.3.1) |
| Release management | None | Version fixed at `1.0.0`, zero tags, no changelog, no release object |

**Deployment strategy.** No blue-green, canary, or rolling strategy is possible on this system: a single fixed port admits one process, there is no second slot to shift traffic to, and no proxy exists that could split traffic between two slots. The only strategy available is stop-then-start, and its blast radius is the whole service. This is consistent with the runtime rather than a limitation of tooling — the process holds no state, so a restart needs no drain and no reconciliation.

**Environment promotion workflow.** Promotion moves a commit, not an artefact: checkout the commit on the target host, confirm `node_modules` is present or run `npm install`, confirm port 3000 is free, start the process, then assert the contract. Because no stage can be distinguished at runtime (8.2.2), the recorded branch or commit is the only evidence of what a host is running, and only a version-control comparison on that host can confirm it.

**Rollback procedures.** Rollback is a source checkout plus a restart, with three properties worth stating plainly. It is fast, because no build runs and readiness follows the bind by 88 ms. It is complete, because no state is migrated. It is also unverifiable unless the previous commit's dependencies are still installable, since the lockfile cannot reconstruct them and the restored host will resolve `^5` afresh.

| Rollback trigger | Action | Verification |
| --- | --- | --- |
| Contract probe fails on either route | Stop the process, `git checkout` the last verified commit, restart | Both routes return `200`, `text/plain`, exactly 14 and 13 bytes |
| Framework drift after an install | Restore previous tree, reinstall from a retained `node_modules`, restart | Header set and `404` page match the recorded baseline |
| Port conflict at start | Free port 3000, restart | A `LISTEN` row for `0100007F:0BB8`, then both probes |
| Tree modified in place | `git checkout -- .`, restore `package-lock.json`, restart | `git status` clean against the verified commit, then both probes |

**Post-deployment validation.** The four assertions that constitute a valid deployment are status (`200` on both routes, `404` elsewhere), media type (`text/plain`), body bytes (exactly 14 and 13, including the trailing newline), and reachability scope (loopback only; an off-host connection must still be refused). A validation that accepts only `200` would pass against a process whose body or media type had drifted.

**Release management.** There is no release process: `package.json:3` has been `1.0.0` since the first commit although the module changed from a catch-all `http` handler to two Express routes, `git tag -l` is empty, no `CHANGELOG` exists, and the manifest carries no `repository` field. The only release identifier available is a commit hash, which is why every procedure in this section refers to a verified commit rather than a version number.



## 8.7 Infrastructure Monitoring

**No infrastructure monitoring exists inside the repository, and none can be derived from the process's own output.** The application emits one line in its lifetime — the readiness banner in the listen callback (`server.js:7`) — and nothing per request; stdout stayed at exactly 41 bytes and stderr at 0 bytes through roughly 1,000 requests. A sweep of the product files for 31 monitoring tokens (`metric`, `prometheus`, `opentelemetry`, `health`, `probe`, `alert`, `dashboard`, `slo`, and others) returns zero matches. §6.5 documents the full monitoring and observability position; this sub-section records what falls to the host, because that is where every infrastructure signal is produced.

| Monitoring function | Where it can be discharged | Basis in the repository |
| --- | --- | --- |
| Process liveness | Host supervisor or process table | No liveness route; `/livez` returns the framework `404` |
| Service readiness and contract integrity | External probe on the same host | Two literal routes (`server.js:5-6`); the readiness line also prints on a failed bind |
| Resource consumption | `/proc/<pid>/status`, `/proc/<pid>/task`, `/proc/<pid>/fd` | The process exposes no gauge of its own |
| Socket and port state | `/proc/net/tcp` row `0100007F:0BB8` | Bind is a source constant (`server.js:3-4`) |
| Cost | Not applicable — no metered resource is consumed | No cloud account, egress, or managed service |
| Security events | Host audit tooling only | No audit log, no access record, no authentication event (§6.4.2.5) |
| Compliance evidence | Host and pipeline records | No retention, archive, or control record in the tree (§6.4.3.5) |

**Resource monitoring baselines.** The values below were measured on the running process at Node.js `v22.23.5` and are the thresholds a host monitor should watch against; they are the only infrastructure measurements the system admits.

| Signal | Measured baseline | Watch condition | Source |
| --- | --- | --- | --- |
| Resident memory | 65,168 kB idle; 75,824 kB after a 10-socket burst | Sustained rise above ~96 MB suggests connection churn or a leak | `/proc/<pid>/status` VmRSS |
| Threads and children | 7 threads, 0 child processes, constant | Any change means the runtime's shape has changed | `/proc/<pid>/task` |
| Open descriptors | 22 total, of which 1 is the listening socket | A rising count indicates leaked or stalled connections | `/proc/<pid>/fd` |
| Service latency | p50 0.236 ms, p95 0.755 ms sequential; p95 30.58 ms at 50-way concurrency | Warn above 100 ms p95 for three minutes | External probe timings (§6.5.3.2) |
| Throughput ceiling | 5,814 req/s at 10 keep-alive sockets; 4,274 req/s at 50-way | Expectation is per host, not per replica | Load measurement (§6.5.3.2) |
| Startup readiness | 88 ms from spawn to the stdout line | No line within a few seconds means a failed start | Supervisor capture |
| Process exit status | `0` on a clean bind **and** on a port conflict | Any `0` exit must be corroborated by a socket probe | Kernel socket table |

**Performance metrics collection.** Nothing is collected by the application, so the collection model is external by necessity: a synthetic prober issuing both contract requests, plus host sampling from `/proc`. A Prometheus-style scrape is impossible today — `GET /metrics` returns the framework `404` — and no instrumentation package exists among the 65 installed dependencies. The metric set worth collecting is correspondingly small: request count and latency per route, unmatched-request count, resident memory, thread count, descriptor count, and a bind-conflict counter that the process cannot produce at all because a conflict exits `0` with an empty stderr.

**Cost monitoring and optimization.** No cost monitoring is required, because no metered resource is consumed: the process binds loopback, makes no outbound call, and runs on a host that already exists. If the service were ever placed on a metered host (8.9.2), the only two charges to watch would be instance hours and the storage attached to it, both capped by a workload that uses one core, under 100 MB of RAM, and about 10 MB of disk. §8.9.3 records the optimization posture that follows.

**Security monitoring.** Nothing is monitored at the application layer: no authentication event exists to alert on, no request record is written, and no intrusion-detection hook is present. Host auditing is the only available source, and the two host-level invariants worth continuous checking are that the listener remains loopback-only (an off-host connection must still be refused) and that the deployed tree still matches the verified commit, since `README.md:2` freezes the project but nothing enforces the freeze. §6.4.3.5 catalogues the corresponding compliance gaps.

**Compliance auditing.** No audit trail, retention policy, or control record exists in the repository. An auditor working from the delivered artefact can establish only three things: the source at a named commit, the response contract observed from an external probe, and the absence of any data category requiring protection. That is the complete audit surface, and it is why 8.2.1 can state that every regulatory obligation follows the host and the consuming pipeline rather than the code.



## 8.8 Minimal Build and Distribution Requirements

Because the infrastructure determination is negative, the minimal build and distribution requirement is what remains in scope. It has four parts: nothing is compiled, one dependency install must happen, one command launches the process, and the artifact is identified by commit.

### 8.8.1 Build Steps and Artifact

There is no build step. The source file executes as written — no transpiler, bundler, minifier, or compile script exists anywhere in the tree, and the only static gate that works is the runtime's own parser.

| Build stage | Command | Verified result |
| --- | --- | --- |
| Syntax gate | `node --check server.js` | Exit `0`, no output — the entire static gate the project has |
| Manifest check | `node -p "JSON.stringify(require('./package.json').dependencies)"` | `{"express":"^5"}` |
| Dependency provisioning | `npm install` | `added 65 packages`; `express@5.3.0` resolved from `^5` |
| Compile, bundle, package | None | The tracked `server.js` is the deployed file |

**Artifact definition.** The deployable artifact is the seven tracked files at a named commit plus the installed dependency tree produced on the target host:

| Artifact component | Content | Size |
| --- | --- | --- |
| Application source | `server.js` (7 lines, 367 bytes) | Under 1 KB |
| Manifest and lockfile | `package.json` (14 lines), `package-lock.json` (13 lines, no resolved dependency) | Under 1 KB |
| Documentation and placeholder | `README.md`, `blitzy/documentation/` (2 files), `test.blitzyignore.txt` (0 bytes) | Prose only, not required at runtime |
| Installed dependencies | 65 packages, 566 files, `express@5.3.0` at the root | 4.3 MB |

Nothing stamps a version into the artifact: `package.json:3` is `1.0.0` at every commit, no build step interpolates a hash or build time, and `git tag -l` is empty. The commit hash is therefore the only artifact identifier, and it is also the only value a post-deployment check can compare against.

### 8.8.2 Distribution and Installation

**Distribution channels.** One channel exists — a Git checkout from `https://github.com/Sandeep01Kumar/19-nov-existing-projects-qa-test.git` — and three that a Node.js project would normally use are absent: no publication to the npm registry despite a publishable manifest, no packaged tarball, and no container image. A secondary channel is a directory copy of the checkout including its `node_modules`, which is the only way to move a known-good dependency tree between hosts given the lockfile cannot reproduce it.

| Distribution step | Command | Notes |
| --- | --- | --- |
| 1. Prerequisite | Install Node.js 18 or newer, npm 7 or newer | Express 5 enforces the runtime floor; `lockfileVersion: 3` requires npm 7+ |
| 2. Fetch | `git clone <origin>` then `git checkout <verified commit>` | The only channel; no registry, tarball, or image path exists |
| 3. Install | `npm install` | `npm ci` cannot be used: `EUSAGE`, 65 `Missing:` lines |
| 4. Restore lockfile | `git checkout -- package-lock.json` | `npm install` rewrites the tracked lockfile as a side effect |
| 5. Verify port | Confirm TCP `127.0.0.1:3000` is free | Both address and port are source constants |
| 6. Launch | `node server.js`, or `npm start` via npm's implicit fallback | Both verified; `npm start` adds an npm wrapper process |
| 7. Validate | Assert `200` + `text/plain` + 14 bytes on `/`, `200` + 13 bytes on `/good-evening`, `404` elsewhere | A status-only assertion would miss body and media-type drift |

**Runtime prerequisites and limits.** The verified combination is Node.js `v22.23.5` with npm `11.21.3` on Windows Server 2025; Linux and macOS were not exercised by the delivery record, and nothing in the code is platform-specific — no native addon, no shell invocation, no filesystem access. Node.js 22 is in Maintenance LTS with End-of-Life on 30 April 2027, and Node.js 24 is the current Maintenance LTS line, so the runtime floor warrants a planned upgrade inside that window [web].

**Operating procedure.** Start with `node server.js` and capture stdout and stderr separately. Treat the readiness line as advisory and confirm the socket, because a bind failure prints the same line and exits `0`. Stop with `SIGTERM` to the recorded PID — never by image name, since other Node.js processes may share the host — and expect the socket to be released on exit; both `SIGTERM` and `SIGINT` terminate the process with no shutdown output and no state to reconcile.

**Maintenance.** The only recurring task is dependency currency, and it carries a caveat: re-running `npm install` resolves `^5` afresh, so a patch-level upgrade can change framework defaults (the `404` body, `ETag`, `OPTIONS`, matching leniency) with no source change. Any reinstall must be followed by the four-part contract assertion, and the previous working tree plus its `node_modules` should be retained so the change can be reversed.

### 8.8.3 Resource Sizing Guidelines

Sizing follows from three measured facts: one synchronous event loop, 65,168 kB of resident memory idle, and a 4.3 MB installed dependency tree with no writable path. The guidance below covers the three shapes the system could be run in; only the first is the delivered state.

| Deployment shape | Compute | Memory | Storage and network |
| --- | --- | --- | --- |
| Developer workstation or shared runner (delivered) | Any existing core | ~96 MB free (65 MB RSS plus headroom) | ~10 MB checkout plus the shared Node.js installation; loopback only |
| Dedicated VM or small cloud instance | 1 vCPU | 512 MB | 1 GB disk; HTTPS egress to the npm registry at install only |
| Container, after the bind change in 8.4 | 1 vCPU | 256–512 MB | ~50–100 MB image; no persistent volume; loopback inside the namespace |

| Sizing dimension | Guidance | Basis |
| --- | --- | --- |
| Instances per host | Exactly one; treat port 3000 as exclusive | `server.js:4`; a second instance exits `0` without serving |
| Concurrency | No application limit; saturation appears as latency, never as rejection | No rate limiter, queue, or concurrency control |
| Throughput expectation | Plan per host at approximately 4,000–5,800 req/s | Measured 5,814 req/s at 10 sockets, 4,274 req/s at 50-way |
| Scaling beyond one host | Requires a bind change plus the security controls the system lacks | §5.5.2; `server.js:3` |

Memory is the only figure that grows: the two measured samples were 65,168 kB idle and 75,824 kB after a 10-socket burst, and the growth tracks connection churn rather than retained state, so a 512 MB host leaves ample headroom and 1 GB is generous rather than necessary. Disk is effectively static, since the process opens no file for writing and the descriptor table shows no log or data file.



## 8.9 External Dependencies and Cost Estimates

### 8.9.1 External Dependency Inventory

The system has five external dependencies at install or run time, and none of them is a service the application calls while serving a request. The distinction matters for infrastructure planning: four are provisioning-time inputs, one is a human, and the request path depends on nothing outside the process.

| Dependency | Role | Version and status | Impact if unavailable |
| --- | --- | --- | --- |
| Node.js runtime | Executes the only source file | 18 or newer required by `express@5.3.0`; no pin declared by the project; `v22.23.5` verified (Maintenance LTS, EOL 30 Apr 2027) | `require('express')` fails at load on an older runtime, before any bind |
| npm CLI | Installs dependencies, runs the scripts block | 7 or newer for `lockfileVersion: 3`; `11.21.3` verified | No install path, since the lockfile cannot drive `npm ci` either |
| Public npm registry | Sole source of `express` and its 64 transitive packages | `^5` resolving to `5.3.0` at install time; no mirror, cache, or vendored copy in the tree | A host cannot be built or restored; a running host is unaffected |
| Git and the GitHub origin | Source of record and the only distribution channel | `https://github.com/Sandeep01Kumar/19-nov-existing-projects-qa-test.git`; 10 commits, 0 tags | No checkout to deploy and no reproducible source identity |
| Operator or host supervisor | Starts, stops, restarts, and probes the process | No restart policy, signal handler, or health route exists in the repository | A terminated process stays down; a failed start is indistinguishable from a healthy one |

Three absences are as load-bearing as the entries above: there is no database driver, no message broker, no identity provider, no DNS dependency, no TLS certificate authority, no SMTP relay, and no secrets store — and the installed tree confirms it, containing routing and response helpers only. Licence exposure is correspondingly small: 60 MIT, 4 ISC, and 1 BSD-3-Clause package among the 65, with no copyleft obligation, and the project itself declares MIT at `package.json:10` although it ships no `LICENSE` file.

### 8.9.2 Cost Estimates

**Cost of the delivered deployment: zero recurring spend.** No metered resource is consumed — no cloud account, no managed service, no egress beyond the one-time install, no storage beyond the checkout. The real cost of this system is engineering attention, and it is finite and already quantified: 34.5 of 46.0 hours of project work completed, with 11.5 hours of production work outstanding, of which 7.5 hours are the pipeline gates in 8.6.1.

**Indicative hosting options if the service were ever placed on a metered host.** These are list prices retrieved 30 November 2026 for Linux, on-demand or pay-as-you-go, computed at 730 hours per month; they describe a hypothetical target, not a resource the system uses.

| Option | Monthly list price | What the price includes | Excluded from the price |
| --- | --- | --- | --- |
| Existing workstation or CI runner | $0 incremental | Everything — the host is already provisioned and paid for | Operator attention |
| Google Cloud `e2-micro`, `us-central1` | $6.11 (free within Always Free limits) | 2 shared vCPU, 1 GiB [web] | Persistent disk and egress |
| AWS Lightsail Nano 0.5 GB | $3.50 IPv6-only, $5.00 with public IPv4 | 2 vCPU, 512 MB, 20 GB SSD, 1 TB transfer bundled [web] | Nothing material for this workload |
| AWS EC2 `t4g.nano`, `us-east-1` | $3.07 | 2 vCPU, 0.5 GiB, Graviton2 [web] | EBS volume, snapshots, egress |
| Azure `B1s`, East US | $7.59 | 1 vCPU, 1 GiB [web] | Managed disk and egress |

Annualized, the metered options run from roughly $37 to $91 per year at list price, before storage. That figure is small enough that compute is not the decision variable: if the bind were ever widened, the costs that would dominate are the ones this table does not price — a load balancer or reverse proxy, TLS certificate management, log retention, and the engineering time to add the authentication and hardening the service lacks (§6.4.3.4). A monthly estimate for an internet-facing version of this fixture would be governed by those components, not by the instance.

### 8.9.3 Cost Optimization and Maintenance Implications

| Optimization already in force | Effect | Basis |
| --- | --- | --- |
| No managed services of any kind | Zero recurring line items, no idle capacity to pay for | No cloud resource exists |
| Loopback-only bind | No ingress, load balancer, NAT gateway, or egress charge | `server.js:3`; off-host connection refused |
| One instance per host | The smallest possible footprint; no idle replica | Fixed port constant (`server.js:4`) |
| No log, metric, or trace shipping | No storage or ingestion bill | Single startup line; §6.5.2 |
| Smallest viable instance class | 512 MB covers the measured 65–76 MB resident footprint with headroom | Measured VmRSS; 8.8.3 |

Two apparent optimizations are not available and should not be attempted. Right-sizing below 512 MB saves nothing worth the risk, because the Node.js runtime plus the 65-package tree is the floor and the process reports no memory ceiling of its own. And horizontal scaling on one host is impossible in practice: replicas would need distinct ports, which requires editing the source that `README.md:2` asks not to touch.

**Maintenance calendar implied by the dependencies.** Four recurring obligations, none of them automated inside the repository:

| Obligation | Deadline or cadence | Consequence of missing it |
| --- | --- | --- |
| Node.js major upgrade | Before 30 April 2027 (Node.js 22 End-of-Life); Node.js 24 is the current Maintenance LTS line [web] | Unsupported runtime with no security patches; the project declares no `engines` floor to warn anyone |
| Dependency refresh and advisory scan | Each time the tree is reinstalled, against a committed lockfile | `npm audit` on the current lockfile reports a clean result while auditing an empty graph |
| Contract re-verification | After every install, source change, or restart | A framework patch can change `404`, `ETag`, or matching behaviour with no source change |
| Tree-drift check | Before each integration window | `README.md:2` freezes the project, but nothing enforces it; a trimmed body still returns `200` |



## 8.10 Required Diagrams

The four diagrams below depict the infrastructure as it actually is: one host, one process, one loopback socket, and every provisioning or operational mechanism the specification would normally draw shown as an explicitly absent node. Each is derived from `server.js`, from the tracked seven-file inventory, and from measurements taken against the running process.

| Diagram | What it establishes | Evidence basis |
| --- | --- | --- |
| Infrastructure architecture (8.10.1) | The host boundary contains the whole deployment; only the source and the dependency install cross it | `server.js:1-7`; `package.json:12`; measured install |
| Deployment workflow (8.10.2) | Seven manual steps, three failure branches, and no automation anywhere | Verified commands; `npm ci` refusal; port-conflict behaviour |
| Environment promotion flow (8.10.3) | Promotion moves a commit, not an artifact, and no stage is distinguishable at runtime | Branch list; absence of configuration |
| Network architecture (8.10.4) | Reachability is decided by one address literal before any request is parsed | `server.js:3`; off-host and IPv6 refusals |

### 8.10.1 Infrastructure Architecture

```mermaid
flowchart TD
    subgraph EXT["Outside the host - provisioning time only"]
        ORIGIN["GitHub origin<br/>10 commits, 0 tags"]
        REGISTRY["Public npm registry<br/>express ^5 resolves to 5.3.0, 65 packages"]
    end
    subgraph HOST["Target host - the entire deployment"]
        TREE["Checkout at a verified commit<br/>7 tracked files plus 4.3 MB node_modules"]
        subgraph APPPROC["One Node.js process, v22.23.5"]
            APP["Express application<br/>7 lines, no exports"]
            SOCK["TCP listener 127.0.0.1:3000<br/>plaintext HTTP/1.1"]
            ROOT["GET / - 200 text/plain, 14 bytes"]
            EVE["GET /good-evening - 200 text/plain, 13 bytes"]
            MISS["framework 404 page"]
            LOG["one stdout line per boot, 41 bytes"]
        end
        CLIENT["Local client on the same host"]
        SUPERVISOR["Operator or host supervisor<br/>start, restart, probe"]
    end
    ABSENT["Absent from the repository<br/>cloud account, container image, orchestrator,<br/>pipeline, IaC module, TLS terminator,<br/>load balancer, database, metrics backend"]
    ORIGIN -->|"git clone"| TREE
    REGISTRY -->|"npm install"| TREE
    TREE --> APP
    SUPERVISOR -->|"node server.js"| APP
    APP --- SOCK
    SOCK --> ROOT
    SOCK --> EVE
    SOCK --> MISS
    APP --> LOG
    CLIENT -->|"loopback request"| SOCK
    ROOT -->|"14-byte body"| CLIENT
    EVE -->|"13-byte body"| CLIENT
    SUPERVISOR -.->|"no provisioning automation exists"| ABSENT
    classDef missing fill:#ffffff,stroke:#999999,stroke-dasharray: 5 5
    class ABSENT missing
```

Only two edges cross the host boundary, and both belong to provisioning: the clone and the install. Nothing crosses it while the process serves, which is why there is no firewall rule to write, no ingress to configure, and no certificate to renew. The dashed edge from the supervisor to `ABSENT` is the section's finding in one line — every function an infrastructure architecture would automate is performed by a person or a host tool that the repository does not describe.

### 8.10.2 Deployment Workflow

```mermaid
flowchart TD
    C0["Commit at a verified revision"] --> S1["Checkout on the target host"]
    S1 --> S2{"Node.js 18 or newer present?"}
    S2 -->|"no"| F1["Install Node.js 18 or newer<br/>manually, no provisioning automation"]
    S2 -->|"yes"| S3["npm install<br/>npm ci refuses the tracked lockfile"]
    F1 --> S3
    S3 --> S4["node --check server.js<br/>the only static gate, exit 0"]
    S4 --> S5{"TCP 127.0.0.1:3000 free?"}
    S5 -->|"no"| F2["Free the port<br/>a held port exits 0 and prints success"]
    S5 -->|"yes"| S6["node server.js or npm start"]
    F2 --> S6
    S6 --> S7{"Both routes return 200, text/plain,<br/>exactly 14 and 13 bytes?"}
    S7 -->|"no"| F3["git checkout previous verified revision<br/>then restart"]
    F3 --> S6
    S7 -->|"yes"| S8["Deployment accepted<br/>record commit, retain stdout capture"]
    S8 -.->|"no CI trigger, artifact, gate, or promotion job exists"| ABS["Absent: automated pipeline"]
    classDef missing fill:#ffffff,stroke:#999999,stroke-dasharray: 5 5
    class ABS missing
```

Every step is performed by an operator, and three of the branches exist because of verified defects rather than hypothetical risk: the install step cannot use `npm ci`, the port check is required because a conflict reports success, and the contract assertion is required because a trimmed body or a dropped media type would still return `200`. The loop from `F3` back to `S6` is the rollback procedure in 8.6.2, expressed as the single action the system permits.

### 8.10.3 Environment Promotion Flow

```mermaid
flowchart LR
    subgraph SRC["Version control - the only promotion mechanism"]
        DEV["Working tree on a developer host"]
        QA["QA branch checkout<br/>QA-branch-19-nov, QA-24-nov-win-vm"]
        MAIN["main"]
    end
    subgraph TARGET["Target host - identical bytes at every stage"]
        CO["git checkout a commit"]
        INST["npm install"]
        RUN["node server.js on 127.0.0.1:3000"]
        PROBE["four-part contract probe"]
    end
    NOENV["No environment distinction exists<br/>no config file, no environment variable,<br/>no tag, no release object"]
    DEV -->|"commit"| QA
    QA -->|"commit or merge"| MAIN
    MAIN --> CO
    CO --> INST
    INST --> RUN
    RUN --> PROBE
    PROBE -->|"pass"| ACCEPT["Stage accepted<br/>identified by commit hash only"]
    DEV -.-> NOENV
    PROBE -.->|"no staging or production tier to promote into"| NOENV
    classDef missing fill:#ffffff,stroke:#999999;stroke-dasharray: 5 5
    class NOENV missing
```

The promotion path carries no verification of its own, so the only thing that distinguishes a QA run from a later start is the host, its Node.js version, and whichever Express 5.x the registry resolved that day. That is why 8.2.2 recommends retaining a known-good `node_modules` alongside the commit, and why the contract probe rather than the branch name is the evidence a stage is working.

### 8.10.4 Network Architecture

```mermaid
flowchart LR
    subgraph OFFHOST["Off-host network - unreachable by design"]
        REMOTE["Client on another machine"]
    end
    subgraph HOSTNET["Host network namespace"]
        ROUTABLE["Host routable address<br/>10.11.0.25:3000"]
        IPV6["IPv6 loopback ::1:3000"]
        subgraph LOOP["Loopback interface 127.0.0.1"]
            PORT["TCP port 3000<br/>plaintext HTTP/1.1, keep-alive 5 s"]
            SRV["Express application<br/>two routes, no TLS, no authentication"]
        end
        LOCALC["Any local process, any local user"]
    end
    NOPATH["Absent: DNS name, TLS certificate,<br/>reverse proxy, load balancer, firewall rule,<br/>service mesh, outbound egress"]
    REMOTE -.->|"connection refused, curl exit 7"| PORT
    ROUTABLE -.->|"refused: the bind is 127.0.0.1"| PORT
    IPV6 -.->|"refused, curl exit 7"| PORT
    LOCALC -->|"cleartext request, no credentials"| PORT
    PORT --> SRV
    SRV -->|"200 with X-Powered-By, no security header"| LOCALC
    SRV -.->|"no outbound call of any kind"| NOPATH
    classDef missing fill:#ffffff,stroke:#999999,stroke-dasharray: 5 5
    class NOPATH missing
```

The asymmetry is the whole network architecture. Crossing from off-host into the loopback interface fails at the kernel before any request is parsed, which is the control the system genuinely relies on and the reason no TLS certificate, DNS entry, or load balancer exists. Crossing from any local process into the same socket succeeds without credentials, which is the control the system does not have; §6.4.1.1 records that trade-off in full, and it is the first thing to change if the service ever needs to be reached from another host.



## 8.11 References

Every claim in this section rests on one of the repository's seven tracked files, on a command executed against the checkout or the running process, on a section of this specification that establishes the same fact from another angle, or on dated vendor pricing and release-schedule pages for the hypothetical hosting figures in 8.9.2. No vendor documentation was used to infer repository behaviour.

**Repository files and folders**

- `server.js` — the whole deployment: `require('express')` (line 1), the application object (line 2), the loopback and port constants `127.0.0.1` / `3000` (lines 3-4), the two literal `GET` handlers (lines 5-6), and the plaintext listener whose callback writes the single readiness line (line 7). Establishes the loopback-only boundary, the absence of configuration, signal handling, health routes and telemetry, and the two contract bodies a deployment must assert.
- `package.json` — identity `hello_world` `1.0.0` (line 3), `main` naming an absent `index.js` (line 5), the placeholder `test` script that exits `1` (lines 6-8), author (line 9), MIT licence (line 10), the single dependency range `"express": "^5"` (line 12), and no `engines`, `start`, `files`, `bin`, `repository` or `private` field. Establishes the missing runtime floor, the absent publication metadata, and the one dependency to provision.
- `package-lock.json` — `lockfileVersion` 3 (line 4) with a root-only `packages` map (lines 6-12): no resolved dependency, no `integrity` hash, no `resolved` URL. Establishes why `npm ci` cannot run, why installs are not reproducible, why an advisory scan is vacuous, and why a lost host cannot be rebuilt byte-for-byte.
- `README.md` — two lines naming the project `hao-backprop-test` and stating "test project for backprop integration. Do not touch!" (line 2). Establishes the intended purpose and the unenforced change freeze (constraint C-09).
- `test.blitzyignore.txt` — 0 bytes; a placeholder rather than an ignore list, so no path was excluded from the evidence base.
- Repository root `""` — seven tracked files, no code subdirectory, no `.github/`, no `.gitignore`, no container file, no IaC module, no service unit, no `LICENSE`, no `SECURITY.md`; ten commits, zero tags, and the local and remote branch set quoted in 8.2.2 and 8.6.1.
- `blitzy/documentation/Technical Specifications.md` — the design authority, whose own `# 8. Infrastructure` occupies lines 4851-5400 and specifies predecessor commit `835878c`; its premises are reconciled in 8.1.2. Its §6.5 (lines 3901-4374) and §6.4 (lines 3521-3900) supply the monitoring, security and compliance positions cross-referenced throughout.
- `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` — the delivery record: the five open path-to-production items and their hour estimates (§1.4, lines 39-45; §2.2, lines 83-92), the prerequisites and start/stop/verify procedure (§9, lines 230-341), the PowerShell command and port references (Appendices A and B, lines 346-369), the version table (Appendix D, lines 383-390), and the environment-variable reference (Appendix E, lines 392-403).
- `node_modules/express/package.json` — version `5.3.0` and the `engines` floor of Node.js 18 or newer, the runtime requirement recorded in 8.2.1 and 8.9.1.
- `node_modules/express/lib/application.js` — the default settings that decide observable behaviour without configuration: `x-powered-by` (line 94), `etag: weak` (line 95), `NODE_ENV` default (line 91), and `trust proxy` (line 99).
- `node_modules/` — the installed tree: 65 packages, 566 files, 4.3 MB, `express` itself 104 KB, licences 60 MIT / 4 ISC / 1 BSD-3-Clause, no native addon. Grounds the sizing, cost and licence statements in 8.8 and 8.9.
- `tech_spec.md` (repository root, untracked) — byte-identical copy of `blitzy/documentation/Technical Specifications.md`, confirmed by identical MD5 and size (579,637 bytes).

**Commands and measurements executed against the checkout and the running process**

- `node server.js` on Node.js `v22.23.5` with `express@5.3.0`: stdout 41 bytes (`Server running at http://127.0.0.1:3000/`), stderr 0 bytes, VmRSS 65,168 kB, 7 threads, 0 child processes, 22 open descriptors, one `LISTEN` row `0100007F:0BB8` in `/proc/net/tcp`, exit status `143` on `SIGTERM` with the socket released afterwards.
- `GET /` → `200` in 5.9 ms and `GET /good-evening` → `200` in 0.96 ms on the first exchange, consistent with the p50 0.236 ms / p95 0.755 ms sequential baseline in §6.5.3.2.
- `npm start` → npm's implicit `node server.js` fallback: `> hello_world@1.0.0 start`, `> node server.js`, the same readiness line, and `200` from `GET /`.
- `du -sh node_modules` → 4.3 MB; `find node_modules -type f | wc -l` → 566; `ls node_modules | wc -l` → 65; `du -sh node_modules/express` → 104 KB.
- `npm audit --json` → `vulnerabilities: {}` with `metadata.dependencies.total` of `0`, confirming the scan covers the empty lockfile rather than the installed tree.
- Whole-tree search excluding `node_modules` and `.git` for `Dockerfile*`, `*docker-compose*`, `*.tf`, `*.tfvars`, `Procfile`, `*.yaml`, `*.yml`, `.env*`, `*.toml`, `*.conf`, `*.service`, `*.ini` → no matches; `ls .github` → absent.
- `git remote -v` → `origin https://github.com/Sandeep01Kumar/19-nov-existing-projects-qa-test.git`; `git rev-list --all --count` → 10; `git tag -l | wc -l` → 0; `git branch -a` → `QA-23-nov-branc-vm`, `main`, `origin/main`, `origin/QA-24-nov-win-vm`, `origin/QA-branch-19-nov`, and two `origin/blitzy-*` branches; `git ls-tree -r --name-only HEAD` → the seven tracked paths; `git status --porcelain` → only the untracked `node_modules/` and `tech_spec.md`.
- `node -e` on `node_modules/express/package.json` → `express 5.3.0 {"node":">= 18"} MIT`; `node -v` → `v22.23.5`; `npm -v` → `11.21.3`.

**External sources**

- [web] Node.js Release Working Group schedule and nodejs.org previous-releases — established that Node.js 22 is in Maintenance LTS with End-of-Life on 30 April 2027, that Node.js 24 is the current Maintenance LTS line (End-of-Life 30 April 2028), and that Node.js 26 became Active LTS on 28 October 2026; used for the runtime floor guidance in 8.2.1, 8.8.2 and 8.9.3, retrieved 30 November 2026.
- [web] Google Cloud general-purpose VM pricing and Free Tier documentation — established the `e2-micro` rate of $0.008376428/hour ($6.11/month at 730 hours) in `us-central1` and its eligibility for the Always Free allowance.
- [web] AWS Lightsail bundle documentation and pricing page — established the Nano 0.5 GB bundle at $5.00/month with a public IPv4 address ($3.50 IPv6-only), including 20 GB SSD and 1 TB transfer.
- [web] AWS EC2 on-demand price data for `us-east-1` and Vantage instance pages — established `t4g.nano` at $0.0042/hour ($3.07/month) and `t4g.micro` at $0.0084/hour ($6.13/month), excluding EBS and egress.
- [web] Azure Retail Prices API for `Standard_B1s` in `eastus` — established $0.0104/hour ($7.59/month) for Linux pay-as-you-go.

**Cross-referenced sections of this specification**

- §1.2 and §1.3 — the current system description, limitations and scope boundaries that 8.1 and 8.2 build on.
- §3.5 and §3.6 — the absent data tier and the development, deployment and containerization findings that 8.1.2, 8.2 and 8.4 reconcile against HEAD.
- §5.5 — architectural assumptions A-01 through A-12 and the scalability ceilings quoted in 8.5 and 8.8.3.
- §6.4 — the security architecture, loopback control matrix, response-hardening gaps and compliance position relied on in 8.2.1, 8.3, 8.4 and 8.7.
- §6.5 — the monitoring and observability determination, measured performance baselines, host-level practices, alert thresholds and runbook that 8.7 and 8.10 reference rather than restate.



# 9. Appendices

## 9.1 Additional Technical Information

This appendix collects, in reference form, the technical facts the earlier sections establish in scattered places, and adds the few that no earlier section needed: the git object identifiers of the tracked tree, the response body digests an asserting client can compare against, the complete focus of the resolved dependency tree, an operator-facing command and variable reference, and the identifier index for the whole document. Everything below is a consolidation or a directly observed measurement; no new architectural claim is introduced, and every figure traces to a tracked file, a whole-tree search, a probe executed against this checkout on Node.js `v22.23.5`, or a named earlier section.

### 9.1.1 Provenance Tiers and Appendix Map

Four tiers of evidence support the whole specification. Separating them matters here because several of the strongest claims are negative: an absence is only as good as the scope of the search behind it, so each tier states that scope.

| Evidence tier | What it establishes | Where it is used |
| --- | --- | --- |
| Direct reading of the seven tracked files | Literal content: the single import, the address constants, the two handlers, the manifest keys, the lockfile shape, the README freeze | §2.1, §5.1, §9.1.2, §9.2 |
| Whole-tree search of every tracked file and every ref | Absence: no datastore, route table, container, IaC, pipeline, test file, linter or telemetry artefact anywhere | §2.6, §6.1–§6.6, §8.1, §9.1.7 |
| Runtime probes on Node.js `v22.23.5` with `express@5.3.0` | Behaviour: both contracts, framework fallbacks, bind conflict, signals, reachability, latency and memory | §4.1, §6.5, §6.6, §9.1.3, §9.1.4 |
| Earlier sections of this specification | Determinations and identifier namespaces reused here without re-derivation | §1.2, §2.1, §2.6, §4.1, §5.3, §6.6, §9.1.5 |

No external source is introduced in this appendix. The only external facts it restates are Express 5's Node.js 18 runtime floor — observed directly in `node_modules/express/package.json` and recorded in §3.1 and §3.2 — and `lockfileVersion` 3's npm 7 requirement, already stated in §2.1.6 and §3.3.

```mermaid
flowchart TD
    Appendix["9. Appendices - consolidated reference"]
    Appendix --> Sec1["1. Introduction: purpose, context, scope, success criteria"]
    Appendix --> Sec2["2. Product Requirements: F-001 to F-006, 28 requirements, A-01 to A-09, C-01 to C-10"]
    Appendix --> Sec3["3. Technology Stack: JavaScript on Node.js, Express 5, one declared dependency"]
    Appendix --> Sec4["4. Process Flowchart: WF-01 to WF-07, branches owned by the framework"]
    Appendix --> Sec5["5. System Architecture: one process, ADR-001 to ADR-008, IF-1 to IF-6"]
    Appendix --> Sec6["6. System Components Design: services, data, integration, security, monitoring, testing"]
    Appendix --> Sec7["7. User Interface Design: no user interface surface exists"]
    Appendix --> Sec8["8. Infrastructure: no IaC, no container, no pipeline"]
    Sec2 --> IdxNode["9.1.5 identifier namespaces"]
    Sec3 --> DepNode["9.1.4 runtime and dependency facts"]
    Sec4 --> BehNode["9.1.3 request and response behaviour"]
    Sec6 --> CapNode["9.1.7 capability status matrix"]
    Sec8 --> CapNode
    Sec6 --> GlossNode["9.2 glossary and 9.3 acronyms"]
```

### 9.1.2 Tracked Artefact Inventory and Git Object Identifiers

The repository is seven tracked files totalling 616,359 bytes. Five of them are the product — 991 bytes across 35 newline characters — and two are documentation. The blob identifiers below come from `git ls-tree -r -l HEAD` and make the inventory checkable without a checkout: any content change produces a different hash.

| Path | Bytes (lines) | Git blob | Role |
| --- | --- | --- | --- |
| `server.js` | 367 (7) | `31d8378` | The only executable file: import, application object, two constants, two routes, one listener with its startup log |
| `package.json` | 304 (13 newlines, 14 content lines, no final newline) | `b85f0a3` | Package identity, `main` naming an absent `index.js`, placeholder `test` script, one dependency range |
| `package-lock.json` | 247 (13) | `3c71221` | `lockfileVersion` 3 with a root-only `packages` map — no resolved package and no integrity hash |
| `README.md` | 73 (2) | `e0ab551` | Project title `hao-backprop-test` and the change-freeze instruction |
| `test.blitzyignore.txt` | 0 (0) | `e69de29` | Empty placeholder; not an ignore list, so it excluded no path from any search |
| `blitzy/documentation/Technical Specifications.md` | 579,637 (5,761) | `9c7b5df` | The design authority written against predecessor commit `835878c`; documents the raw-`http` baseline, not the current code |
| `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` | 35,731 | `e028e85` | The delivery record: runtime validation, compliance matrix, open production items and their estimate |
| **Tracked total** | **616,359** | 7 blobs | Two directories, both documentation-only |

Four properties of that table carry weight. Every entry is mode `100644`: no file carries the executable bit and none has an interpreter directive, so the service starts only through an explicit `node server.js` invocation (§3.6). `test.blitzyignore.txt` hashes to `e69de29bb2d1d6434b8b29ae775ad8c2e48c5391`, git's canonical empty blob, which proves the emptiness is stored rather than incidental to the working copy. `package.json` is the one file without a terminating newline, which is why it reports 13 newline characters but 14 content lines. And `HEAD` is `774f3aa`, the merge of pull request #2: six commits are reachable from it, ten exist across all refs, no tag exists, and the nine refs — two local branches and seven remote-tracking refs — all carry this same tree (§3.6.3).

Two artefacts sit in the checkout but in no commit: `node_modules/`, the 65-package install produced by `npm install`, and `tech_spec.md`, an untracked working copy byte-identical to the tracked `Technical Specifications.md`. Neither is part of the delivered tree, and neither is required to describe it.

### 9.1.3 Consolidated Request and Response Behaviour Matrix

Every outcome below was observed on this checkout against a process started with `node server.js`. The `Settled by` column is the most useful entry in each row: it separates what this repository specifies from what it inherits, and only the first is the fixture's contract.

| Request shape | Observed outcome | Settled by | Recorded in |
| --- | --- | --- | --- |
| `GET /` | `200`, `text/plain; charset=utf-8`, `Content-Length: 14`, body `Hello, World!` + newline | Application, `server.js:5` | §2.1.2, §9.1.3 |
| `GET /good-evening` | `200`, same media type, `Content-Length: 13`, body `Good evening` + newline | Application, `server.js:6` | §2.1.3, §9.1.3 |
| `/Good-Evening`, `/good-evening/`, `/good-evening?x=1` | `200` with the same 13 bytes and the same `ETag` | Express 5 matching defaults (`caseSensitive` and `strict` off) | §2.1.3, §6.6.1.2 |
| `HEAD` on either path | `200`, identical headers, empty body, `Content-Length` still 14 or 13 | Express route layer | §4.1.1, §6.6.1.2 |
| `OPTIONS` on either path | `200`, `Allow: GET, HEAD`, 9-byte body `GET, HEAD` | Express generated responder | §4.1.1, §6.6.1.2 |
| `GET` with matching `If-None-Match` | `304 Not Modified`, no body, validator echoed | `etag`/`fresh` inside `res.send` | §5.1.3, §6.6.1.2 |
| Any unregistered path | `404`, `text/html; charset=utf-8`, 143 bytes for `/nope`, `Content-Security-Policy: default-src 'none'`, `X-Content-Type-Options: nosniff`, body `<pre>Cannot GET /nope</pre>` | Express `finalhandler` | §2.1.4, §4.1.1 |
| `POST /` or any other verb on a registered path | `404`, 140 bytes, `Cannot POST /`; never `405` | Express 5 default | §2.1.4, §4.1.1 |
| Malformed framing: bad request line, duplicate `Content-Length`, `TE` with `CL` | `400`, application never entered | Node.js HTTP parser | §4.1.1, §6.4 |
| Header line beyond the parser limit | `431 Request Header Fields Too Large` | Node.js HTTP parser | §6.4 |
| TLS handshake against port 3000 | Fails with `wrong version number` | No TLS listener exists | §6.4, §6.6.3.5 |
| Connection to the host address or to `[::1]` | Refused in both cases | Bind literal `127.0.0.1`, `server.js:3` | §6.1, §6.6.3.5 |
| Second `node server.js` while port 3000 is held | Startup success line printed, stderr empty, exit `0` — a false success | `app.listen` routing the `error` event into the same callback, `server.js:7` | §4.1.1, §6.6.2.2 |
| `SIGTERM`, `SIGINT` | Exit `143`, exit `130`; no shutdown line, socket released by the kernel | OS default disposition, no handler in the tree | §4.1.1, §6.6 |

An accepted response carries the same header set every time. Only one of those headers is set by this repository's code, which is why a consumer should assert the application's own properties and treat the rest as runtime-supplied.

| Header | Observed value | Emitted by |
| --- | --- | --- |
| `X-Powered-By` | `Express` | Express application setting, left at its enabled default |
| `Content-Type` | `text/plain; charset=utf-8` | Application's `res.type('text/plain')`, with the charset suffix appended by the framework |
| `Content-Length` | `14` for `/`, `13` for `/good-evening` | Framework, computed from the `res.send` payload |
| `ETag` | `W/"e-YP3pwjELDUytTauNEmsEOH77ook"` and `W/"d-7fFyiNLFhmJrNT+BforqesSHNow"` | Framework, weak validator derived from the body |
| `Date`, `Connection`, `Keep-Alive` | Current time; `keep-alive`; `timeout=5` | Node.js HTTP stack |

Two body digests make the byte assertions checkable without a copy of the literals: `md5 bea8252ff4e80f41719ea13cdf007273` for the 14-byte root body and `md5 fbd4309eb57f3d71a573201934425d10` for the 13-byte secondary body, both measured on this checkout. Neither is a checksum the service publishes; they are recorded here so that a report can compare bodies without transcribing them.

### 9.1.4 Verified Runtime, Toolchain and Dependency Facts

The values below describe the environment in which every behavioural claim in this specification was verified. None of them is declared by the repository, which is the point of listing them: the manifest pins nothing, declares no runtime floor and commits no resolved dependency.

| Attribute | Observed value | Declared by the repository? |
| --- | --- | --- |
| Node.js | `v22.23.5` | No — no `engines`, no `.nvmrc`, no `.tool-versions` |
| npm | `11.21.3` | No — no `packageManager` field |
| Engine and libraries | V8 `12.4.254.21-node.57`, libuv `1.51.0`, OpenSSL `3.5.9` | No — OpenSSL is bundled and unused, since no TLS listener exists |
| ABI and platform | `NODE_MODULE_VERSION` `127`; `linux` / `x64` | No — no native addon exists to constrain the ABI |
| Lockfile format | `lockfileVersion` 3, requiring npm 7 or newer to interpret | Yes — `package-lock.json:4` |
| Framework | `express` `5.3.0` resolved from the `^5` range, `engines` `node >= 18` | Range only — `package.json:12`; the resolved version exists only on disk |
| Dependency tree | 65 top-level packages: 28 direct dependencies of `express` plus 37 transitive | No — the tracked lockfile resolves none of them |
| Licence mix | 60 MIT, 4 ISC, 1 BSD-3-Clause (`qs`) | No — no licence inventory is committed |
| Native code and install scripts | No `.node` binary, no `binding.gyp`, zero `preinstall`/`install`/`postinstall` scripts | No |

The concrete consequence of that table is the install asymmetry recorded throughout the specification: `npm install` resolves `express@5.3.0` and 65 packages and succeeds, while `npm ci` aborts with `npm error code EUSAGE` and `Missing: express@5.3.0 from lock file` because the tracked lockfile holds only the root entry. Installing also rewrites `package-lock.json`, which is why the delivery record commits the unpopulated form deliberately (§5.3.3, ADR-005) and why `git checkout -- package-lock.json` is part of the documented workflow. `npm audit` inherits the same blindness: it scans an empty graph and reports `found 0 vulnerabilities`, a result that describes no package (§6.4).

### 9.1.5 Identifier Namespace Index

Nine namespaces are used across the document. A reader following a cross-reference into a late section needs one place that says what each prefix means and where its definitions live.

| Namespace | Pattern and range in use | Meaning | Defined in |
| --- | --- | --- | --- |
| Feature | `F-001` … `F-006` | The six capabilities catalogued for the current baseline: five delivered, one proposed | §2.1 |
| Functional requirement | `F-00n-RQ-00m` — 28 in total across the six features | Testable requirement attached to a feature | §2.2 |
| Assumption | `A-01` … `A-09` | Conditions taken as true about how the fixture is used | §2.6.1 |
| Constraint | `C-01` … `C-10` | Hard properties of the baseline that a change would break | §2.6.2 |
| Architecture decision record | `ADR-001` … `ADR-008` | Decisions reconstructed from the code and the commits, none written in the repository | §5.3 |
| Workflow | `WF-01` … `WF-07` | The complete set of processes: four that produce intended effect, two exits, one tooling | §4.1.1 |
| External interface | `IF-1` … `IF-6` | The six boundaries at which the system meets a caller, the kernel, the registry or nothing at all | §5.1.4 |
| Test assertion | `T-01` … `T-16` | The complete set of assertions a conformance suite could make | §6.6.1.2 |
| End-to-end scenario | `E2E-01` … `E2E-06` | The one supported journey, split into six observable steps | §6.6.1.5 |

The feature namespace is the most frequently cross-referenced, so its contents and recorded status are restated here.

| Feature ID | Name | Status | Requirements recorded as unsatisfied |
| --- | --- | --- | --- |
| `F-001` | Fixed Root Response Contract | Completed | None |
| `F-002` | Fixed Secondary Response Contract | Completed | None |
| `F-003` | Path-Scoped Route Discrimination and Framework Fallback | Completed | None |
| `F-004` | Loopback Listener Bootstrap and Startup Signal | Completed | `F-004-RQ-004` — a failed bind must be reported, and is not |
| `F-005` | Package Manifest Identity and Dependency Declaration | Completed | None |
| `F-006` | Reproducible Install, Runtime Declaration and Delivery Verification | Proposed — nothing in the tree implements it | All four of its requirements: committed lockfile, declared runtime floor, package entry point, automated contract test |

`F-006` and `F-004-RQ-004` are the only recorded deficiencies. Neither has a remediation plan in the tree — no `TODO`, `FIXME`, `roadmap` or issue reference appears in any tracked source or manifest file — and the delivery record prices the combined work at 11.5 hours, of which the contract test alone is 4.0 hours.

### 9.1.6 Command, Endpoint and Environment-Variable Reference

The commands below are the complete operational surface of the repository: there is no build, no migration, no seed and no release step.

| Purpose | Command |
| --- | --- |
| Provision the checkout (the only install path that works) | `npm install` |
| Confirm the resolution | `npm ls --depth=0` — expects `hello_world@1.0.0` └── `express@5.3.0` |
| Restore the tracked lockfile after installing | `git checkout -- package-lock.json` |
| Static gate (the entire static gate) | `node --check server.js` — exit `0`, no output |
| Start the service | `node server.js`, or `npm start`, which npm resolves to the same command because no `start` script exists |
| Assert the root contract | `curl -sS -D - http://127.0.0.1:3000/` — `200`, `text/plain`, 14 bytes |
| Assert the secondary contract | `curl -sS -o /dev/null -w '%{http_code} %{size_download}\n' http://127.0.0.1:3000/good-evening` — `200 13` |
| Stop the service | Send `SIGINT`/`SIGTERM`; exit is `130`/`143` and the socket releases immediately |

| Variable | Status | Observed behaviour |
| --- | --- | --- |
| `PORT` | Ignored | With `PORT=4999` the process still binds `127.0.0.1:3000`; nothing listens on 4999 |
| `HOST` | Ignored | With `HOST=0.0.0.0` the bind stays on `127.0.0.1` |
| `NODE_ENV` | Not read | Express reads it for its own default settings, but the application never consults it and no behaviour here branches on it |
| `NODE_PATH` | Honoured by Node, not the application | Resolves `express` when a copy of `server.js` runs from another directory, which is the only way to start a second instance |

There is no configuration file, no secret, no credential and no `.env` file: `process.env` appears nowhere in `server.js`, and a run with a minimal environment boots and serves both routes. The fixed endpoint is `http://127.0.0.1:3000/`, IPv4 loopback only, HTTP/1.1 with the framework's five-second keep-alive.

### 9.1.7 Consolidated Capability Status Matrix

Each area reduces to present or absent, with no partial implementation anywhere. Read as a whole, the matrix is the shortest complete answer to what this repository does, and the index to the section that proves each row.

| Capability area | Status | Decisive evidence | Recorded in |
| --- | --- | --- | --- |
| Fixed root response contract | Present | `server.js:5`; 14 bytes, `text/plain`, verified | §2.1.2 |
| Fixed secondary response contract | Present | `server.js:6`; 13 bytes, `text/plain`, verified | §2.1.3 |
| Path discrimination and framework fallback | Present | Two `app.get` registrations; unregistered path returns the framework `404` | §2.1.4 |
| Loopback listener and startup signal | Present | `server.js:3-4`, `server.js:7`; one 41-byte line per boot | §2.1.5 |
| Manifest identity and dependency declaration | Present | `package.json:1-14`; `express` `^5`, resolved to `5.3.0` | §2.1.6 |
| Reproducible install, runtime floor, contract test | Absent | `npm ci` fails `EUSAGE`; no `engines`; `npm test` exits `1` by design | §2.1.7, §3.6 |
| Configuration surface | Absent | Host and port are source constants; `PORT` and `HOST` inert | §2.6.2, §5.3.6 |
| Persistence, cache, filesystem I/O | Absent | No driver, ORM, schema or `fs` call; no data descriptor at runtime | §3.5, §6.2 |
| Authentication, authorization, sessions, TLS | Absent | No auth code, no session, no security header; TLS handshake fails | §6.4 |
| Outbound integration, messaging, queues | Absent | No client library, broker or SDK in the tree | §3.4, §6.3 |
| Service discovery, load balancing, autoscaling | Absent | One process per host, loopback only, fixed port | §6.1 |
| Metrics, tracing, log aggregation, alerting | Absent | Sole telemetry is the one startup line; no per-request output | §6.5 |
| Health and readiness endpoints | Absent | `/health`, `/ready`, `/metrics` are all framework `404` | §6.5 |
| Automated test suite, runner, CI gate | Absent | No test file, no workflow; `npm test` is the placeholder | §3.6, §6.6 |
| Containers, orchestration, IaC, pipelines | Absent | No `Dockerfile`, manifest, `.tf` file or workflow anywhere | §8.1 |
| User interface | Absent | `text/plain` only; no markup, template, stylesheet or static middleware | §7.1 |
| Graceful shutdown and signal handling | Absent | `SIGINT` exits `130`, `SIGTERM` `143`, no drain and no log line | §6.5 |
| Library entry point | Absent | `main` names an absent `index.js`; the module exports nothing | §2.1.5 |

### 9.1.8 Units, Notation and Measurement Provenance

File sizes are the byte counts reported by `wc -c` and line counts are newline counts, both for the files at `HEAD`; `package.json` is the one file whose two counts differ, for the reason given in §9.1.2. Git identifiers are the first seven characters of the object hashes from `git ls-tree`. Body digests are MD5 sums of the complete response bodies, trailing newline included.

Latency and throughput figures are milliseconds and requests per second measured over loopback with keep-alive, using curl's timers or `process.hrtime.bigint()` in a client loop; the current baseline is p50 0.291 ms, p95 0.787 ms and max 1.917 ms over 200 sequential requests, 5,764 req/s over 10 keep-alive sockets, 88.1 ms from spawn to readiness line, and VmRSS 79,164 kB under load (§6.6.1.5). Memory figures are the `VmRSS` values from `/proc/<pid>/status`, quoted without conversion. None of these is a requirement: constraint `C-07` records that the repository states no performance, availability, throughput or capacity objective anywhere, so every figure in this document is a baseline for comparison rather than a target to meet, and two measurement campaigns taken under different load shapes legitimately disagree (§6.6.3.3).

Notation conventions: `§` prefixes a cross-reference to a numbered section; identifiers such as `F-001-RQ-002`, `A-06` and `C-07` follow the namespaces indexed in §9.1.5; "framework default" means behaviour supplied by Express 5 or by Node.js rather than by `server.js`, which §9.1.3 separates row by row; and "contract" means the two status/media-type/body triples in `F-001` and `F-002`, not a document.

## 9.2 Glossary

The terms below are defined as this specification uses them, in the context of this repository, and each definition cites the file, line or measurement that fixes the meaning. Where general industry usage and this repository's usage diverge, the definition follows the repository: a reader who assumes the conventional sense of words such as "handler", "route", "health check" or "cache" would overestimate what the system contains. Acronym expansions are collected separately in 9.3 rather than repeated here.

### 9.2.1 Repository, Artefact and Governance Terms

| Term | Definition as used in this document | Evidence |
| --- | --- | --- |
| Fixture (test fixture) | A copy of a system kept deliberately unmodified so another system's behaviour can be exercised against it. It is the repository's only stated role and the reason every absence in §9.1.7 is recorded as deliberate rather than as a defect | `README.md:2`; `A-01` |
| Change freeze | The instruction "Do not touch!" at `README.md:2`. It is a policy statement, not a control: no hook, branch rule, check or pipeline enforces it, which is why a change such as admitting a test suite is recorded as a decision rather than a routine edit | `C-08`; §6.6.2 |
| Baseline | The tracked state a claim is measured against. It is `HEAD` = commit `774f3aa`, the merge of pull request #2, carrying the seven-file tree in §9.1.2. The specification distinguishes it from the predecessor baseline `835878c`, whose raw-`http` design is documented in the tracked design authority but no longer exists in the code | `git ls-tree -r HEAD`; §2.6.3 |
| Requirement version | The label that makes an `F-XXX` identifier unambiguous. Version 1.0 covers baseline `835878c` — one catch-all handler, zero dependencies — and version 2.0 covers `774f3aa` — six features, 28 requirements, one dependency. IDs must be read with a version, never across versions | §2.6.3 |
| Tracked tree | The seven files git carries at `HEAD`, totalling 616,359 bytes, all mode `100644`. It excludes `node_modules/` and the root `tech_spec.md`, which exist in the checkout but in no commit | §9.1.2 |
| Working tree | The files as checked out, as opposed to the committed objects. It is clean apart from those two untracked artefacts, so no probe in this document altered the repository | `git status --porcelain` |
| Blob | A git object holding one file's exact content. The seven blobs of the tree, with identifiers, are listed in §9.1.2; `test.blitzyignore.txt` is git's canonical empty blob `e69de29` | §9.1.2 |
| Ref | A git reference — a local or remote-tracking branch. Nine exist (two local, seven remote-tracking); no tag exists, and all refs carry the same tree, so no branch holds code the working tree lacks | §3.6.3; `git for-each-ref` |
| Absence proof | A whole-tree search over every tracked file, and over every ref, showing that a named capability has no artefact anywhere. It is stronger than the absence of a familiar filename, and it is the evidence form behind §6.1–§6.6, §7.1 and §8.1 | §6.1, §8.1 |
| Non-applicability determination | An explicit statement that a specification area has no subject in this repository, recorded with the evidence that settles it and with whatever practice substitutes for it. Sections 6.1 through 6.6, 7.1 and 8.1 each open with one | §6.1, §6.6.1.1, §7.1, §8.1 |
| Architecture decision record (ADR) | A statement of a decision, the alternatives genuinely available, and the consequence accepted. The eight here (`ADR-001` … `ADR-008`) are reconstructed from the code and the commits; none is written in the repository | §5.3 |
| Requirement gap | A requirement recorded as unsatisfied. Exactly two areas qualify: `F-004-RQ-004`, a failed bind must be reported, and the whole of `F-006`, the delivery-quality feature | §2.1.7, §9.1.5 |
| Path-to-production item | The delivery record's name for work needed to operate the service reliably rather than to finish its scope. Five exist — reproducible install, dependency pinning, contract test, start-up signalling, response hardening — priced at 11.5 hours in total, and none changes the delivered behaviour | `Project Guide` §2.2 |
| Backprop integration | The consuming pipeline named in `README.md:2`. It is defined nowhere else: the repository records no client, no configuration and no contract document, so every property of that integration lies outside this evidence base | `README.md:2`; §4.1.2 |

### 9.2.2 Runtime, Framework and Protocol Terms

| Term | Definition as used in this document | Evidence |
| --- | --- | --- |
| Handler | A function registered against a method and path. This system has exactly two, both anonymous arrows that ignore their request argument, set `text/plain` and send one string literal | `server.js:5-6` |
| Route layer | One registration inside the Express router. Two layers exist, `/` and `/good-evening`, evaluated in registration order; the first match ends the walk. No routing table, pattern, parameter or wildcard is used | `server.js:5-6`; §5.1.2 |
| Middleware | Express's mechanism for functions mounted with `app.use` to run ahead of routes. Nothing is mounted: no parser, logger, session, CORS or `helmet`-style middleware appears anywhere in the tree | §3.2, §5.1.1 |
| Framework default | Behaviour supplied by Express 5 or Node.js rather than by `server.js`: the `404` page, `HEAD` and `OPTIONS` handling, matching leniency, `ETag` and `304`, the `charset=utf-8` suffix, `X-Powered-By`, parser rejections and keep-alive. Assumption `A-06` makes these part of the contract while the framework version stays unpinned | `A-06`; §9.1.3 |
| Framework fallback | The path a request takes when no route layer matches: Express's `finalhandler` composes an HTML page naming the method and the escaped, percent-encoded target, and returns `404`. It is the only route by which caller input reaches a response body | §4.1.1, `T-06` |
| Response contract | The two assertable triples: `200` / `text/plain` / 14 bytes `Hello, World!` plus newline for `GET /`, and `200` / `text/plain` / 13 bytes `Good evening` plus newline for `GET /good-evening`. Because both bodies are literals, one successful request per route verifies the contract completely | `server.js:5-6`; `A-02` |
| Byte-exact | Identical in every byte, including the single trailing newline — 14 bytes on `/`, 13 on `/good-evening`. A trimmed body still returns `200`, so byte comparison is the only assertion that catches the regression | §6.6.3.2 |
| Media type | The part of `Content-Type` before the charset parameter. Both routes declare `text/plain` explicitly, which is what prevents Express from answering `text/html` | `server.js:5-6`; `T-04` |
| Charset parameter | The `; charset=utf-8` suffix the framework appends to the declared type, so the header value is `text/plain; charset=utf-8`. A consumer asserts the media type prefix, not the whole string | §2.1.2 |
| Loopback address | `127.0.0.1`, the host's own IPv4 stack. It is the only address the listener binds, which makes the fixture unreachable from any other machine and is the system's entire security control | `server.js:3`; `ADR-007` |
| Listener (bind) | The TCP socket created by `app.listen(port, hostname, cb)`. Binding is the act of claiming the address; there is exactly one such socket per process, and a second process cannot share it | `server.js:7`; §6.1 |
| Readiness line | The single line `Server running at http://127.0.0.1:3000/` — 41 bytes with its newline — written to stdout from the listen callback. It is the only positive startup signal, the only application-emitted telemetry, and the only deterministic start signal a test can wait on | `server.js:7`; `T-01` |
| False-success start | The observed failure mode in which a second instance on a held port prints the readiness line, writes nothing to stderr and exits `0`. It occurs because Express 5 routes the socket `error` event into the same callback and the callback ignores its argument, and it is recorded as unmet requirement `F-004-RQ-004` | §4.1.1, §6.6.2.2 |
| Side-effect module | A module whose `require` performs work instead of returning a value. Requiring `server.js` returns `{}`, prints the readiness line and binds the port, so the module cannot be imported for inspection without starting a server | `server.js` has no `module.exports`; §6.6.1.1 |
| CommonJS | The module system implied by the absent `"type"` field in the manifest, under which `require()` resolves synchronously. It is load-bearing: the single import at `server.js:1` depends on it | `server.js:1`; `package.json` |
| Lockfile drift | The divergence between a manifest that declares `express` `^5` and a tracked lockfile whose `packages` map holds only the root entry. Its observable consequence is that `npm ci` aborts with `EUSAGE` and 65 `Missing:` lines while `npm install` succeeds | `package.json:11-13`; `package-lock.json:6-11`; `F-006-RQ-001` |
| Placeholder script | The unmodified `npm init` default `test` script — `echo "Error: no test specified" && exit 1` — which is unrelated to the code's health and fails by design | `package.json:7` |
| Validator and revalidation | The weak `ETag` the framework derives from each body inside `res.send`, and the `304 Not Modified` reply it produces when a client echoes that validator in `If-None-Match`. It is the system's only cache-adjacent mechanism | §5.1.3; `T-11` |
| Keep-alive | The runtime's reuse of an idle TCP connection, advertised as `Keep-Alive: timeout=5`. It is the only connection-level state the system holds | §5.1.3 |
| Body digest | An MD5 sum over a complete response body including its trailing newline, recorded in §9.1.3 so a report can compare bytes without transcribing them. It is a documentation convenience, not something the service emits | §9.1.3 |

### 9.2.3 Delivery, Assurance and Operations Terms

| Term | Definition as used in this document | Evidence |
| --- | --- | --- |
| Contract probe | An external request asserting all four properties of a route — status, media type, `Content-Length` where applicable, and the exact bytes — rather than the status code alone. A status-only probe is weak here because the framework answers `404` for paths the contract excludes, so both halves must be asserted | §6.6.1.2, §6.6.3.5 |
| Assertion inventory | The complete set of assertions the system supports, `T-01` … `T-16`, each traceable to a source line or a framework default. It is complete rather than a sample because two handlers plus the router's fallback account for every response the process can produce | §6.6.1.2 |
| Wrong-process pass | A green test run whose assertions were answered by a different process holding the fixed port, while the spawned child had actually failed to bind and exited `0`. It is measured, not hypothetical, and it is why a suite must assert child liveness after the readiness line | §6.6.2.2 |
| Smoke baseline | A measurement used only to detect catastrophic regression, with thresholds set as wide multiples of an observed value. No performance target exists in the repository, so this is the only kind of performance check it admits | `C-07`; §6.6.3.3 |
| Telemetry surface | The complete set of signals the system emits: the readiness line, the exit status, absence of stderr output, framework protocol rejections, and TCP reachability. Five classes, none produced by an instrumentation call | §6.5 |
| Runbook | The operational procedures that substitute for an absent runbook file: port conflict, unexpected exit, wrong response, silent start, restart. Each reduces to relaunch and re-assert the contract | §6.5 |
| Rollback | Restoring the checkout to the baseline commit and relaunching. It is complete rather than partial because nothing is persisted, so there is no state to restore beyond the source tree | §5.4.6, §8.1 |
| Measurement campaign | One set of probes executed in a single session against one checkout on one host. Two campaigns are compared in §6.6.3.3; their figures differ because load shape and host state differed, and neither is a target | §6.6.3.3 |
| Quality gate | A check that must pass before an artefact is accepted. Only two are green today — the syntax check and an advisory scan that has nothing to scan — because no test, install or coverage gate can pass against the current tree | §6.6.3.4 |
| Provenance tier | One of the four evidence classes in §9.1.1 that separates direct readings from whole-tree absence proofs, runtime probes and reused earlier sections, so that a claim's strength can be judged | §9.1.1 |
| Evidence boundary | The line this document draws between behaviour the repository specifies — two handlers, a bind, one log line — and behaviour it inherits — parsing, headers, validators, fallbacks, bind-error reporting. Only the first is the fixture's contract; the second changes with an unpinned runtime and framework | §4.3, §9.1.3; `A-06` |

## 9.3 Acronyms

Every abbreviation below is expanded in the sense this document uses it, and the third column names where it arises so that a reader who meets an unfamiliar initialism in an earlier section can resolve it without leaving the appendix. Where the specification states a concept in prose rather than by its initialism — the content-security header on the framework `404`, the advisory class an audit would report — the placement column says so, and the expansion is given for the reader's benefit rather than to imply the letters appear. Acronyms belonging to reference stacks that were searched for and not found — cloud providers, front-end frameworks, mobile and desktop toolchains, containers and infrastructure-as-code — are deliberately omitted, because expanding them here would assert a presence the evidence contradicts (§3.1, §3.2, §8.1).

### 9.3.1 Network, Protocol and Interface Acronyms

| Acronym | Expansion | Where it arises in this document |
| --- | --- | --- |
| API | Application Programming Interface | The two fixed exchanges are the entire API: no schema, no versioning, no content negotiation and no authentication challenge (§6.3) |
| ASCII | American Standard Code for Information Interchange | Both contract bodies are pure ASCII, and `text/plain` without a charset parameter would default to US-ASCII (§2.1.2) |
| CORS | Cross-Origin Resource Sharing | Absent — no `Access-Control-*` header appears on any response (§6.4) |
| CSP | Content Security Policy | Present only on the framework `404`, as `Content-Security-Policy: default-src 'none'`; no `200` response carries one (§2.1.4, §9.1.3) |
| DNS | Domain Name System | Not used — clients address the literal `127.0.0.1`, so no name resolution occurs (§6.3) |
| HTTP | Hypertext Transfer Protocol | The only protocol spoken, over the Node.js stack that `app.listen` instantiates (§3.2) |
| HTTP/1.1 | Hypertext Transfer Protocol, version 1.1 | Default framing with keep-alive; `HEAD`, `OPTIONS` and conditional requests all follow it (§4.1.1, §9.1.3) |
| HTTPS | Hypertext Transfer Protocol Secure | Absent — there is no TLS listener, and a TLS handshake against port 3000 fails (§6.4) |
| IP | Internet Protocol | The bind is an IPv4 address literal; the process resolves and contacts nothing (§5.1) |
| IPv4 | Internet Protocol, version 4 | Family of the loopback bind `127.0.0.1:3000` (§5.1.4) |
| IPv6 | Internet Protocol, version 6 | Its loopback form `[::1]` is not bound, so those connections are refused (§2.1.5, §6.6.3.5) |
| TCP | Transmission Control Protocol | The transport beneath the single listening socket on port 3000 (§6.1) |
| TLS | Transport Layer Security | Absent — plaintext loopback only; the absence is recorded as constraint `C-04` and `C-09` (§6.4) |
| URI | Uniform Resource Identifier | A caller needs only the request target: no credential, payload, query parameter or prior state changes a response (§2.1.2) |
| URL | Uniform Resource Locator | The only URL in the tree is the readiness line `http://127.0.0.1:3000/` (§2.1.5, §5.1.4) |
| W3C | World Wide Web Consortium | Cited in §6.5 for the trace-context correlation convention that the responses do not carry |

### 9.3.2 Language, Runtime and Packaging Acronyms

| Acronym | Expansion | Where it arises in this document |
| --- | --- | --- |
| ABI | Application Binary Interface | `NODE_MODULE_VERSION` 127 in the verified runtime; no native addon exists to constrain it (§9.1.4) |
| CLI | Command-Line Interface | The application parses no arguments; `node` and `npm` are the only commands it involves (§9.1.6) |
| CSS | Cascading Style Sheets | Absent — no stylesheet, static asset or template exists (§7.1) |
| DOM | Document Object Model | Absent — there is no browser-executed surface to hold one (§6.6.1.5, §7.1) |
| ES | ECMAScript | `ES2015` is the syntax floor: `const`, arrow functions and a template literal in the startup line (§3.1) |
| HTML | Hypertext Markup Language | Served only by the framework `404`; both contract bodies are `text/plain` (§2.1.4) |
| JS | JavaScript | The only implementation language, executed directly by Node.js with no build step (§3.1) |
| JSON | JavaScript Object Notation | The format of `package.json` and `package-lock.json` (§3.1) |
| MIT | Massachusetts Institute of Technology (the MIT License) | The licence identifier declared at `package.json:10` (§2.1.6) |
| npm | Node package manager (conventional expansion) | Used for the manifest, the lockfile and script execution, never to build or serve (§3.6) |
| ORM | Object-Relational Mapper | None present, because no driver, schema or data tier exists (§3.5, §6.2) |
| SDK | Software Development Kit | None installed — no metrics, tracing or client library of any kind (§3.4, §6.5) |
| TAP | Test Anything Protocol | The default reporter of `node --test`, the proposed built-in runner (§6.6.2.3) |
| UTF-8 | Unicode Transformation Format, 8-bit | The charset the framework appends, making the header `text/plain; charset=utf-8` (§9.1.3) |
| V8 | Not an acronym — the name of the JavaScript engine bundled with Node.js | Version `12.4.254.21-node.57` in the verified runtime (§9.1.4) |
| VM | Virtual Machine | Appears only in branch names such as `QA-24-nov-win-vm`; no virtualised artefact exists in the tree (§3.6.3) |

### 9.3.3 Delivery, Operations and Assurance Acronyms

| Acronym | Expansion | Where it arises in this document |
| --- | --- | --- |
| ADR | Architecture Decision Record | `ADR-001` … `ADR-008`, all reconstructed from code and commits rather than written down (§5.3) |
| CD | Continuous Delivery, or Continuous Deployment | Absent together with CI: no pipeline definition exists (§8.6) |
| CI | Continuous Integration | Absent — no workflow, hook or runner configuration appears in the tree (§3.6, §8.6) |
| CI/CD | Continuous Integration / Continuous Delivery | The collective name for the absent pipeline tier examined in §8.6 |
| CPU | Central Processing Unit | Observed only from outside the process, because the application reports no utilisation of its own (§6.5) |
| CVE | Common Vulnerabilities and Exposures | The advisory identifier class an `npm audit` would report; today's scan reads the empty lockfile and therefore describes no package (§6.4) |
| DR | Disaster Recovery | A restart-only substitute: nothing is persisted, so there is nothing to recover (§5.4.6) |
| E2E | End-to-End | The test tier that collapses into a process-level test: `E2E-01` … `E2E-06` (§6.6.1.5) |
| EOL | End of Life | Node.js 22 reaches end of life on 2027-04-30, a status the manifest does not enforce (§3.1, §8.2) |
| fd | File descriptor | A test child held 26 open under load, one of them the listening socket; no log or data file is ever opened (§6.6.1.5) |
| IaC | Infrastructure as Code | Absent — no Terraform, CloudFormation, Pulumi or Ansible artefact exists (§8.1) |
| KPI | Key Performance Indicator | Recorded per indicator in §1.2.3, where each is shown to be unmeasurable by this system |
| LTS | Long-Term Support | Node.js 22 is in Maintenance LTS during the verified period (§3.1, §8.2) |
| QA | Quality Assurance | Appears only in branch names such as `QA-23-nov-branc-vm`; no QA artefact exists in the tree (§3.6.3) |
| RPO | Recovery Point Objective | Not applicable — no state is held, so no data loss is possible (§5.4.6) |
| RSS | Resident Set Size | Reported as `VmRSS`: 79,164 kB under load in the measured child (§6.6.1.5) |
| RTO | Recovery Time Objective | Not recorded; recovery is one process start plus port availability (§5.4.6) |
| SLA | Service-Level Agreement | None recorded anywhere, and §5.1.4 states why no objective can be expressed (§5.1.4) |
| SLI | Service-Level Indicator | None recorded, and no series exists from which one could be computed (§6.5) |
| SLO | Service-Level Objective | None recorded; constraint `C-07` states the same absence (§2.6.2, §6.5) |

### 9.3.4 Security and Data Acronyms

| Acronym | Expansion | Where it arises in this document |
| --- | --- | --- |
| ACL | Access Control List | A rejected alternative to loopback binding as the reachability control (§5.3.5) |
| HSTS | HTTP Strict Transport Security | Absent, consistently with the absence of a TLS listener (§6.4) |
| MFA | Multi-Factor Authentication | Absent — no identity, credential or session exists to protect (§6.4.1) |
| mTLS | mutual Transport Layer Security | A rejected alternative to loopback binding for caller authentication (§5.3.5) |
| PII | Personally Identifiable Information | Neither stored nor logged: no datastore exists and no per-request record is written (§6.4) |
| RBAC | Role-Based Access Control | Absent — the system cannot distinguish callers, so no role or permission model applies (§6.4.2) |
| XSS | Cross-Site Scripting | The risk class the framework `404` neutralises by percent-encoding and HTML-escaping the requested target, which keeps the reflection inert (§2.1.4, `F-003-RQ-004`) |

## 9.4 References

Every figure, identifier and definition in this appendix rests on one of the repository's seven tracked files, on a command executed against this checkout at `HEAD` under Node.js `v22.23.5` with npm `11.21.3` and `express@5.3.0`, on a probe run against a process started from `server.js`, or on a named earlier section of this specification. No external source was consulted for the appendices: the only two external facts restated here — Express 5's Node.js 18 floor and `lockfileVersion` 3's npm 7 requirement — are observed locally in `node_modules/express/package.json` and recorded in §2.1.6 and §3.3, and the latency, throughput and memory figures in §9.1.8 are restated from §6.6.1.5 rather than measured anew.

**Repository files and folders**

- `server.js` — 367 bytes, 7 lines, blob `31d8378`. The entire runtime surface: `require('express')` (line 1), the application object (line 2), the loopback and port constants (lines 3-4), the two handlers that set `res.type('text/plain')` and send the 14- and 13-byte literals without reading `req` (lines 5-6), and `app.listen` whose callback writes the 41-byte readiness line (line 7). Establishes the present rows of §9.1.7, every application-settled row of §9.1.3, and the definitions of handler, route layer, readiness line and side-effect module in §9.2.2.
- `package.json` — 304 bytes, 13 newline characters, 14 content lines, no final newline, blob `b85f0a3`. Identity `hello_world` `1.0.0`, `main` naming an absent `index.js` (line 5), the placeholder `test` script that prints `Error: no test specified` and exits `1` (line 7), MIT licence (line 10), and the single dependency range `"express": "^5"` (lines 11-13), with no `engines`, `type`, `start` script or `devDependencies`. Establishes the dependency and tooling facts in §9.1.4, the placeholder-script and lockfile-drift glossary entries, and the MIT and npm expansions in §9.3.2.
- `package-lock.json` — 247 bytes, 13 lines, blob `3c71221`. `lockfileVersion` 3 (line 4) with a root-only `packages` map (lines 6-11): no resolved package, no integrity hash, no `node_modules` entry. Establishes the install asymmetry in §9.1.4 and the lockfile-drift definition.
- `README.md` — 73 bytes, 2 lines, blob `e0ab551`. Title `# hao-backprop-test` and the sentence "test project for backprop integration. Do not touch!". Establishes the fixture determination, the change-freeze definition and the backprop-integration entry.
- `test.blitzyignore.txt` — 0 bytes, blob `e69de29` (git's canonical empty blob). Confirms the file is a placeholder rather than an ignore list, so no path was excluded from any search behind this document.
- `blitzy/documentation/Technical Specifications.md` — 579,637 bytes, 5,761 lines, blob `9c7b5df`. The design authority written against predecessor commit `835878c`; it documents the raw-`http` baseline and is cited in §9.1.2 and §9.2.1 as the source of the predecessor comparison, not as a description of the current code.
- `blitzy/documentation/Project Guide - b93b6c6c-04b9-4db7-803c-a0844e8d5c58.md` — 35,731 bytes, blob `e028e85`. The delivery record behind the `path-to-production item` entry in §9.2.1 and the open-item pricing restated in §9.1.5.
- Repository root `""` and the `blitzy/`, `blitzy/documentation/` folders — seven tracked files, two documentation-only directories, all entries mode `100644`, no executable bit, no interpreter directive. Establishes the inventory in §9.1.2 and the whole-tree absence findings in §9.1.7.
- `node_modules/` — the untracked 65-package install produced by `npm install`; the resolved tree inventoried in §9.1.4, not part of any commit.
- `node_modules/express/package.json` — version `5.3.0` and `engines` `node >= 18`, the runtime floor restated in §9.1.4 and §9.3.
- `node_modules/express/lib/application.js` — the `app.listen` implementation that registers the supplied callback on the socket's `error` event as well as `listening`; the mechanism behind the false-success start defined in §9.2.2 and tabulated in §9.1.3.
- `tech_spec.md` (untracked, repository root) — a working copy byte-identical to the tracked `Technical Specifications.md`; recorded in §9.1.2 so the inventory of the delivered tree stays exact.

**Git evidence**

- `git ls-tree -r -l HEAD` — the seven blob identifiers, byte sizes and mode bits in §9.1.2.
- `git ls-files` — the seven tracked paths, establishing that `node_modules/` and `tech_spec.md` are untracked.
- `git log --oneline --all` and `git rev-list --count` — six commits reachable from `HEAD` (`774f3aa`, the merge of pull request #2) and ten across all refs, including predecessor commits `835878c`, `169280d` and `3134f2b`.
- `git for-each-ref` and `git tag -l` — nine refs (two local branches, seven remote-tracking) and no tags, the basis of the `ref` entry in §9.2.1.
- `git status --porcelain` — a working tree clean apart from the untracked `node_modules/` and `tech_spec.md`, confirming no probe in this document altered the repository.

**Commands and probes executed against this checkout**

- Toolchain: `node -v` → `v22.23.5`; `npm -v` → `11.21.3`; `process.versions` → V8 `12.4.254.21-node.57`, libuv `1.51.0`, OpenSSL `3.5.9`, `NODE_MODULE_VERSION` `127`; `uname -sm` → `Linux x86_64`. These populate §9.1.4.
- Dependency inspection: `npm ls --depth=0` → `hello_world@1.0.0` └── `express@5.3.0`; `ls node_modules | wc -l` → 65; a per-package `package.json` scan → 60 MIT, 4 ISC, 1 BSD-3-Clause, no `.node` binary, no `binding.gyp`, zero install lifecycle scripts; `Object.keys(require('express/package.json').dependencies).length` → 28 direct dependencies.
- Install and gate behaviour: `npm test` → `Error: no test specified`, exit `1`; `npm ci --dry-run` → `npm error code EUSAGE`, `Missing: express@5.3.0 from lock file`, `Missing: accepts@2.0.0 from lock file`; `node --check server.js` → exit `0`, no output.
- Runtime probes with the process started as `node server.js`: stdout exactly 41 bytes `Server running at http://127.0.0.1:3000/` and 0 bytes on stderr; `GET /` → `200`, `X-Powered-By: Express`, `text/plain; charset=utf-8`, `Content-Length: 14`, `ETag W/"e-YP3pwjELDUytTauNEmsEOH77ook"`, body md5 `bea8252ff4e80f41719ea13cdf007273`; `GET /good-evening` → `200`, 13 bytes, `ETag W/"d-7fFyiNLFhmJrNT+BforqesSHNow"`, body md5 `fbd4309eb57f3d71a573201934425d10`; `/Good-Evening`, `/good-evening/` and `/good-evening?x=1` → `200`, 13 bytes; `GET /nope` → `404`, `text/html; charset=utf-8`, 143 bytes, `Content-Security-Policy: default-src 'none'`, `X-Content-Type-Options: nosniff`, body `<pre>Cannot GET /nope</pre>`; `POST /` → `404`, 140 bytes; `HEAD /` → `200`, `Content-Length: 14`, no body; `OPTIONS /` → `200`, `Allow: GET, HEAD`, 9-byte body `GET, HEAD`; a matching `If-None-Match` → `304`.
- Lifecycle probes: a second `node server.js` on the held port printed the success line, wrote nothing to stderr and exited `0`; `PORT=4999 HOST=0.0.0.0 node server.js` produced the same bind and the same false success; `SIGTERM` ended the incumbent with exit `143`, no shutdown line, and the socket was released.
- Measurement helpers: `wc -c` and `wc -l` for the byte and newline counts in §9.1.2, and `md5sum` for the body digests in §9.1.3.

**Cross-referenced sections of this specification**

- §1.2.3 — the key performance indicators behind the KPI entry in §9.3.3 and the "no measurable objective" position in §9.1.8.
- §2.1 and §2.2 — features `F-001` … `F-006` and their 28 requirements, restated in §9.1.5 and §9.1.7.
- §2.6 — assumptions `A-01` … `A-09`, constraints `C-01` … `C-10`, and the version 1.0 / 2.0 requirement baselines behind the `requirement version` entry in §9.2.1.
- §3.1, §3.3, §3.5 and §3.6 — language and runtime choices, the lockfile discussion, the absent data tier and the tooling surface, the basis of §9.1.4 and of the ES, JS, JSON, npm and ORM entries.
- §4.1 — workflows `WF-01` … `WF-07`, the branch attribution in §9.1.3, and the false-success and termination behaviour.
- §5.1 — components, interfaces `IF-1` … `IF-6` and the data flows restated in §9.1.3 and §9.1.5.
- §5.3 and §5.4.6 — `ADR-001` … `ADR-008` (including the unpopulated-lockfile and loopback-only decisions) and the disaster-recovery, RPO and RTO positions.
- §6.1 through §6.6 — the service, data, integration, security, monitoring and testing determinations gathered into §9.1.7, and the assertion inventory `T-01` … `T-16`, scenario set `E2E-01` … `E2E-06`, tooling, quality gates and measured baselines used throughout §9.1.3, §9.1.4 and §9.2.3.
- §7.1 and §8.1, §8.2, §8.6 — the absent user interface, the absent infrastructure artefacts, the runtime support status and the absent pipeline behind the UI, IaC, CI and CD entries.

**Web sources**

- None. No web source was consulted for this appendix; the external facts it restates are the two recorded in §2.1.6, §3.1 and §3.3 from the resolved package metadata and the lockfile format already discussed there.

