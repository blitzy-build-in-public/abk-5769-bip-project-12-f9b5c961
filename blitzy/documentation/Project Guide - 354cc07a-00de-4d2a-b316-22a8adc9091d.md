# 1. Executive Summary

A five-file, zero-dependency Node.js service delivering one HTTP endpoint, with an automated contract suite and a complete operator manual.

## 1.1 Project Overview

A single-process Node.js HTTP server exposing exactly one endpoint, `GET /hello`, which returns the 11-octet ASCII string `Hello world` over a real TCP connection. It is a tutorial-grade artifact with a production-shaped contract: one route, three fallthrough responses, no dependencies, no build step, no database, no credentials and no user interface.

Node.js 22.x is the only runtime requirement, and npm exposes `npm start` and `npm test`. Its readers are a developer learning the request path and a reviewer verifying it with curl or the suite. Scope is five files in two directories: `src/server.js`, `tests/hello.test.js`, `package.json`, `README.md`, `.gitignore`.

## 1.2 Completion Status

The contract, listen address, both failure paths, the five-case suite and the manual are delivered: 56 of 65 scoped hours, 86% complete. The remaining 9 hours refine named requirements rather than add capability.

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'pie1': '#5B39F3', 'pie2': '#FFFFFF', 'pieStrokeColor': '#B23AF2', 'pieOuterStrokeColor': '#B23AF2'}}}%%
pie title Project Completion — 86% Complete
    "Completed Work (56h)" : 56
    "Remaining Work (9h)" : 9
```

| Metric | Value |
|---|---|
| Total Hours | 65h |
| Completed Hours (Baseline: Human with agentic-assist) | 56h |
| Remaining Hours | 9h |

Scope-limited calculation: 56 ÷ (56 + 9) = 86.15%, reported as **86% complete**.

## 1.3 Key Accomplishments

- **One endpoint contract** — `GET /hello` returns `200`, `text/plain; charset=utf-8`, `Content-Length: 11` and the exact body `Hello world`.
- **Complete routing surface** — `HEAD /hello`, `405` with `Allow: GET, HEAD` for other methods, `404` for every other path.
- **One header policy** — a single header-set definition feeds the framed writer and the raw CONNECT reply.
- **Safe listen address** — loopback by default, an empty `HOST` treated as unset, the wildcard only by explicit opt-in.
- **Legible failures** — one stderr sentence and exit code 1 for an invalid or busy port, no stack trace.
- **Automated suite** — five cases pinning all four rows, the query string, CONNECT and aborted clients.
- **Manual and hygiene** — README with transcripts, contract and commands; five tracked files, no lockfile.

## 1.4 Critical Unresolved Issues

7 of the 34 scoped requirements still carry an opening, and none of them blocks the endpoint from running.

| Issue | Impact | Owner | ETA |
|---|---|---|---|
| The module is 136 lines / 68 code lines against the "roughly fifty lines of source" the plan sets | A reader meets more code than promised; no behavioural effect | Maintainer | 2h |
| `node --test` exits 0 with `# tests 0` when the suite file is renamed or deleted | A release could ship on a gate that ran no assertion | Maintainer | 1.5h |
| A rejecting `after()` hook is recorded as `hookFailed` without a non-zero exit code | A leaked socket does not fail the gate | Maintainer | 1h |
| `engines.node` is `"22.x"`, admitting 22.0.0–22.11.x although the target is 22.12.0 or later | A reader on an older 22.x satisfies the manifest but misses the floor | Maintainer | 1h |
| An unresolvable `HOST` prints Node's raw stack trace instead of one sentence | Loud rather than legible failure; the trace names the checkout path | Maintainer | 0.5h |
| The three status codes and two CONNECT reason phrases are inline literals, not named constants | Nuance against the named-constant guideline; no byte difference | Maintainer | 1h |
| The bootstrap — startup line, both failure sentences, ephemeral-port read-back — has no automated case | Those sentences could change without a test failing | Maintainer | 2h |

## 1.5 Access Issues

No access issues identified: Node.js 22.x, npm, curl and a loopback port were available, and the project holds no credential or external service.

## 1.6 Recommended Next Steps

1. **[High]** Make a zero-test run fail the gate (1.5h).
2. **[Medium]** Automate the startup line and both failure sentences (2h).
3. **[Medium]** Reconcile the module with the source budget, or record the deviation (2h).
4. **[Medium]** Align `engines.node` with the 22.12.0 floor (1h).
5. **[Low]** Name the status and reason-phrase constants; surface a failing teardown hook (2h).

# 2. Project Hours Breakdown

Hours are estimated from the delivered artifact and what it was exercised against: 56 hours complete across eight components, 9 hours remaining across seven items, 65 hours total.

## 2.1 Completed Work Detail

| Component | Hours | Description |
|---|---|---|
| Manifest and working-tree hygiene | 2h | `package.json` with the two scripts, `main` and `engines.node` `22.x` and no dependency fields; `.gitignore` covering `node_modules/`, `npm-debug.log*` and `.env`. |
| Routing and response writer | 12h | The five module constants, the single header-set definition, the framed writer, the request listener and the server factory; four routing rows, query-string rule, exact case-sensitive matching, length-delimited framing. |
| CONNECT handling and socket resilience | 5h | A CONNECT answer rendered from the shared header object onto a bare socket — `405` with `Allow` on `/hello`, `404` elsewhere, no tunnel — with a socket error guard so an aborted client cannot end the process. |
| Bootstrap, listen address and failure paths | 7h | `HOST`/`PORT` resolution with the loopback default, the port accept rule, both exact stderr sentences with exit code 1, the address-in-use path with a rethrow of every other error, and the startup line read back from the bound socket with IPv6 bracketing. |
| Contract test suite | 8h | Five named cases pinning all four rows and the query-string rule, CONNECT sub-cases over a raw socket, aborted-client resilience, and a port-0 fixture that rejects on a bind failure and detaches its guard once bound. |
| Operator manual | 7h | Ten README sections: prerequisites, the five-line startup transcript, the four-command flow, the contract table, the verification commands with the `200 11` and byte checks, both failure transcripts, the request walkthrough, the layout and the exclusions. |
| Contract and security verification | 12h | The four rows exercised over curl, `fetch`, a raw socket and a browser; the failure matrix; injection, traversal, CRLF, oversize and unicode probes; unbuffered-body and framing proofs; concurrency, determinism and log-policy proofs. |
| Release consolidation on the combined tree | 3h | Static gates on both sources, the whole-package gate, seam checks, and end-to-end smoke points across every row and failure path. |
| **Total** | **56h** | Matches Completed Hours in Section 1.2. |

## 2.2 Remaining Work Detail

| Category | Hours | Priority |
|---|---|---|
| Source-budget reconciliation against the module-size target (136 lines / 68 code lines vs "roughly fifty") | 2h | Medium |
| Named constants for the three status codes and the two CONNECT reason phrases | 1h | Low |
| Runtime-floor alignment: `engines.node` to `>=22.12.0 <23`, README restatement, re-verification | 1h | Medium |
| Suite self-guard so a missing or renamed test file fails the gate instead of reporting `# tests 0` | 1.5h | High |
| Surface a rejecting `after()` hook in the run's exit code | 1h | Low |
| One-sentence refusal for an unresolvable `HOST`, with the decision recorded against the rethrow requirement | 0.5h | Low |
| Automated coverage of the bootstrap: startup line, invalid-port sentence, address-in-use sentence | 2h | Medium |
| **Total** | **9h** | Matches Remaining Hours in Section 1.2 and Section 7. |

## 2.3 Hours Calculation and Confidence

- **Completed hours** = the sum of Section 2.1 = 56h.
- **Remaining hours** = the sum of Section 2.2 = 9h.
- **Total project hours** = 56h + 9h = 65h.
- **Completion** = 56 ÷ 65 = 86.15%, reported as 86%.

Confidence: **high** on the completed hours — every component traces to code, tests and exercised behaviour that can be re-read and re-run. **High** on five of the seven remaining items, which are small, fully specified edits with a single re-run of `npm test` to prove them. **Medium** on the source-budget reconciliation (2h), because the outcome may be a recorded decision rather than a refactor, and on the suite self-guard (1.5h), whose mechanism depends on the runner's discovery output.

# 3. Test Results

Run from the repository root on Node.js v22.23.5 with npm 11.21.3. `npm test` executes `node --test`, which discovers `tests/hello.test.js`, and exits 0.

| Area / Category | Framework | Tests | Passed | Failed | Coverage | What This Proves |
|---|---|---|---|---|---|---|
| Endpoint contract — `GET /hello`, with and without a query string | `node:test` + `node:assert/strict` | 2 | 2 | 0 | Not measured — no coverage tool is in scope; every response branch is pressed by a named case | The endpoint answers `200` with `text/plain; charset=utf-8`, `Content-Length: 11` and the exact 11-octet body, and `/hello?x=1` addresses the same endpoint |
| Row 2 — `HEAD /hello` | `node:test` + `node:assert/strict` | 1 | 1 | 0 | Not measured — same basis | `HEAD` keeps `Content-Length: 11` and sends no body, so a client learns the representation's size without transferring it |
| Row 3 — every other method on `/hello`, including a raw `CONNECT` and a client that aborts one | `node:test` + `node:assert/strict`, `node:net` for the raw exchange | 1 | 1 | 0 | Not measured — same basis | Other methods get `405` with `Allow: GET, HEAD` and the 18-octet body; a `CONNECT` gets the same reply on a bare socket; an aborted `CONNECT` leaves the server answering |
| Row 4 — unserved paths, path variants, non-GET methods on an unserved path, `CONNECT` elsewhere | `node:test` + `node:assert/strict`, `node:net` for the raw exchange | 1 | 1 | 0 | Not measured — same basis | Every other path is `404 Not Found` with the 9-octet body regardless of method, and matching is exact and case-sensitive (`/hello/`, `/HELLO`, `/helloXYZ` all fall through) |
| Static sanity of both sources | `node --check` | 2 | 2 | 0 | Not applicable | Both files parse cleanly; this is the project's compile gate |
| **Total** | — | **5 cases + 2 parses** | **7** | **0** | — | `# tests 5 / # suites 1 / # pass 5 / # fail 0 / # cancelled 0 / # skipped 0 / # todo 0`, exit 0 |

**Not Covered.** These capabilities were delivered but are exercised by no test, and each is worth a human's attention before release:

- **The bootstrap.** The startup line, the invalid-port sentence, the address-in-use sentence and the ephemeral-port read-back have no automated case; each was exercised by running the process by hand.
- **A missing suite.** Renaming or deleting `tests/hello.test.js` makes `node --test` exit 0 with `# tests 0`, so a green gate can mean nothing ran.
- **A failing teardown.** A rejecting `after()` hook is reported as `hookFailed` while the run still exits 0, so a leaked socket does not fail the gate.
- **Runtime-only listen variants.** An IPv6 `HOST`, an explicitly wildcard `HOST` and a hostname `HOST` are verified by running the server, not by a case.
- **Request targets outside the route rule.** Absolute-form and percent-encoded targets answer `404` by design and are pinned by no case.
- **Absent by design, therefore untestable:** TLS, authentication, authorisation, rate limiting, request-body parsing, CORS and cookies, static assets and a favicon, health and metrics endpoints, graceful shutdown, clustering and multi-worker operation.
- **Nothing at the delivery layer:** the repository carries no build pipeline, container file or deployment automation, so no such artifact exists to exercise.

# 4. Runtime Validation & UI Verification

Every line below was observed on a server started from this checkout (`PORT=<port> HOST=127.0.0.1 npm start`) and driven by curl, a raw `node:net` socket, and a headless Chrome client.

- ✅ **Boot and startup** — the transcript is exactly five lines, four of them npm's, ending `Server listening on http://127.0.0.1:20790`; stderr is empty and the bound address is the only listener.
- ✅ **Row 1 — `GET /hello`** — `200`, `text/plain; charset=utf-8`, `Content-Length: 11`, body `Hello world`; a query string (`/hello?x=1`) answers `200` with the same 11 octets; `curl -w` prints `200 11` and `od -An -c` shows eleven characters with nothing after the `d`.
- ✅ **Row 2 — `HEAD /hello`** — `200` with `Content-Length: 11` and zero body octets.
- ✅ **Row 3 — other methods** — `POST`, `PUT`, `DELETE`, `TRACE` and `PROPFIND` on `/hello` answer `405` with `Allow: GET, HEAD`, `Content-Length: 18` and `Method Not Allowed`.
- ✅ **CONNECT** — a raw `CONNECT /hello` receives the exact 132-byte `405` reply with `Allow`, and `CONNECT /goodbye` or an authority-form target receives the 95-byte `404` reply; nothing is tunnelled and the socket is closed.
- ✅ **Row 4 — unserved paths** — `/goodbye`, `/hello/`, `/HELLO`, `/helloXYZ`, `/` and `/favicon.ico` all answer `404` with `Content-Length: 9` and `Not Found`.
- ✅ **Listen address** — the default binds `127.0.0.1:3000`; overrides take effect; `PORT=0` reports the OS-assigned port; an empty `HOST` stays on loopback; `HOST=::1` prints a bracketed, parseable URL; `HOST=0.0.0.0` binds the wildcard only because it was set explicitly.
- ✅ **Failure paths** — six malformed or out-of-range `PORT` values (`abc`, `80.9`, `-1`, `70000`, `3000abc`, empty) and a second start on a held port each print their one sentence on stderr and exit 1 with no stack trace.
- ✅ **Aborted-client resilience** — a client resetting a `CONNECT` mid-reply leaves the process serving `200 Hello world` with stderr still empty.
- ✅ **Browser delivery** — Chrome renders `Hello world` as plain UTF-8 text with no trailing newline; the body is 11 octets on the wire; the only console entry is the expected `favicon.ico` 404.

**Never exercised at runtime.** TLS and HTTPS, authentication and authorisation, rate limiting, request-body parsing, graceful `SIGTERM` draining, clustering, and any container or deployment artifact: none of these exists in the deliverable, by design, so none was driven. No outbound integration exists to exercise — the only integration is the inbound HTTP conversation. The application has no user interface of its own; the browser check above verifies that the HTTP response reaches a browser client intact, not that a screen exists.

# 5. Compliance & Quality Review

Each deliverable is mapped below to the quality and compliance benchmark it is held to, with its status as the code stands. Three benchmarks are partly met, and each is carried into the remaining work with an estimate.

## 5.1 Compliance Matrix

| Deliverable | Benchmark | Status | Progress |
|---|---|---|---|
| `package.json` manifest | Two scripts, `main`, `engines.node` `22.x`, no dependency fields, no `type` field | ✅ Pass | Complete |
| Routing and matching | Four rows, query string dropped, exact and case-sensitive matching, every request answered | ✅ Pass | Complete |
| Response writing and header policy | One header-set definition, one `writeHead` call site, `Content-Length` in octets, never chunked | ✅ Pass | Complete |
| CONNECT handling | `405` with `Allow` on `/hello`, `404` elsewhere, no tunnel, aborted client cannot end the process | ✅ Pass | Complete |
| Listen address and validation | Loopback default, empty `HOST` not treated as the wildcard, `/^\d+$/` and ≤65535 accept rule, both sentences with exit 1 | ✅ Pass | Complete |
| Log policy | One stdout startup line, two stderr failure sentences, no per-request log | ✅ Pass | Complete |
| Contract test suite | Five named cases, literal expected values, port-0 fixture, teardown | ✅ Pass | Complete |
| Test-gate integrity | A run that discovers no test must not report success; a failing teardown must fail the gate | ⚠ Partial | Gap — 2.5h |
| Code style and interface documentation | Strict mode, `const`, `node:` prefixes, named declarations, comments naming arguments and returns, every emitted fixed value a named constant | ⚠ Partial | Status codes and reason phrases are inline literals — 1h |
| Teachability and source budget | Five files, units separated, roughly fifty lines of source | ⚠ Partial | 136 lines / 68 code lines — 2h |
| Operator manual | Prerequisites, run, contract, verify, test, walkthrough, layout, exclusions | ✅ Pass | Complete |
| Security posture and dependency hygiene | Loopback default, no request body read, no user value reaching a sink, no third-party code, five tracked files | ✅ Pass | Complete |

## 5.2 AAP & Rule Divergences and Gaps

No user-specified rules were supplied for this project, so the only source of requirements is the plan itself; the eight rows below are the complete set of departures from it. None blocks release, and five need nothing from a maintainer.

| What the AAP/Rule Required | What Was Delivered Instead | Why It Diverged | Impact | Remediation |
|---|---|---|---|---|
| Five files with "roughly fifty lines of source" and the units separated | `src/server.js` is 136 lines, 68 of them code | The CONNECT answer and the specified bootstrap are both required capabilities and cannot be removed; the module already shares its header set and keeps one comment block per unit | Teachability only; no behavioural effect | Reconcile or record the deviation — 2h |
| One private helper, and every response written through the framed writer | Two private helpers, and the CONNECT reply rendered onto a bare socket from the same header object | A `CONNECT` reaches a listener with a bare socket and no response object, so the shared header set must be serialised by hand | None: one header definition, one `writeHead` caller, byte output unchanged | Nothing |
| Resolve the host with the nullish operator (`??`) | `process.env.HOST \|\| '127.0.0.1'` (`src/server.js:97`) | `??` lets a set-but-empty `HOST` reach `listen`, which binds the wildcard and publishes an unauthenticated port to every attached network | Behaviour changes only for `HOST=''`, which now stays on loopback | Nothing |
| The documented wire response carries the runtime's `Date` and `Connection` headers | The CONNECT reply carries only `Content-Type`, `Content-Length` and, on the `405`, `Allow` | The application writes that message itself; adding either header would leave the fixed application header set | None: the reply is length-delimited and the socket closes | Nothing |
| The built-in modules the code imports are `node:http`, `node:test`, `node:assert/strict` and global `fetch` | `tests/hello.test.js` also requires `node:net` | `fetch` cannot send `CONNECT`, and the reply arrives on a bare socket | None: a runtime built-in, no package, no install step, `package.json` untouched | Nothing |
| Five files created on an empty checkout | `README.md` was rewritten over a two-line placeholder that already existed in the initial commit | No change can alter a file's creation history; the delivered content meets every documentation requirement | None | Nothing |
| `engines.node` `22.x`, matching the plan | `"22.x"`, which is `>=22.0.0 <23.0.0`, while the project targets 22.12.0 or later | The X-range pins the major line rather than a floor, and `engines` is advisory in npm | A reader on 22.0–22.11 satisfies the manifest but misses the floor | Pin the range and restate it in the manual — 1h |
| Every fixed value the application emits is a named constant | Bodies and header values are constants; `200`, `404`, `405` and the two CONNECT reason phrases are inline literals | The plan's constants table binds bodies and header values only, and its component text passes status codes as arguments | No byte difference; a consistency nuance for maintainers | Declare these five as module constants — 1h |

**Source budget (2h).** The module carries roughly twice the "roughly fifty lines" the plan sets for a reader to hold in one sitting: 136 lines, 68 of them non-comment code. The growth is not incidental. The `CONNECT` answer is what makes the two fallthrough rows true for every method the runtime delivers, and it costs a listener function plus its registration; the bootstrap — port validation, two failure sentences, the rethrow, the listen callback — is specified component by component. Deleting either to reach the figure would remove a required capability. What remains is a decision the maintainer owns: restructure the bootstrap behind a helper to get closer, or record the deviation against the size target in the project's own documentation.

**Runtime floor (1h).** `package.json` declares `"node": "22.x"`, which is equivalent to `>=22.0.0 <23.0.0`, while the project is verified on v22.23.5 and targets 22.12.0 or later. npm treats `engines` as advisory — it warns rather than refuses — so a reader on Node 22.5.x satisfies the manifest and still runs below the intended floor, with nothing in the flow telling them so. Tightening the range to `>=22.12.0 <23` and repeating that floor in `README.md`'s Prerequisites closes it in a single edit, after which `node --check` and `npm test` confirm nothing else moved.

**Emitted-value constants (1h).** The plan asks that every fixed value the application emits be a named constant, and the constants table it publishes lists five — the content type, the three bodies and the `Allow` value — all of them present at `src/server.js:10-22` and the only source of body and header bytes. The status codes passed to the writer (`200`, `404`, `405`) and the two reason phrases in the `CONNECT` reply (`src/server.js:73`) are inline literals: the plan's component description countenances that, its style clause reads against it. Declaring these five as module constants and using them at the call sites removes the ambiguity at no behavioural cost; the suite pins the wire values either way.

**Accepted, needing nothing from a maintainer.** The `process.env.HOST || '127.0.0.1'` default, the CONNECT reply's header set, `node:net` in the suite and the `README.md` history are each required by a higher requirement or are facts about the repository that no code change can alter; they are recorded here so the reader is not surprised by them, and each carries "Nothing" as its remediation.

# 6. Risk Assessment

| Risk | Category | Severity | Probability | Mitigation | Status |
|---|---|---|---|---|---|
| The automated gate can report success over zero tests if the suite file is renamed or deleted | Technical | Medium | Medium | Add a case-count guard so a run that discovers nothing fails (1.5h) | Open |
| `engines.node` `"22.x"` is advisory and broader than the 22.12.0 floor, so a wrong runtime warns at most | Operational | Low | Medium | Tighten the range and restate the floor in the manual (1h) | Open |
| The CONNECT reply is hand-rendered, so the header set has a second consumer | Technical | Low | Low | Both writers consume one header-set definition; the suite pins both replies, and the CONNECT assertions cover status, content type, length, `Allow` and body | Mitigated — monitor |
| An unresolvable `HOST` reaches Node's raw stack trace, which names the checkout path if stderr is aggregated | Operational | Low | Low | Guard the resolution before `listen`, or keep stderr out of shared log sinks (0.5h) | Accepted |
| No TLS, authentication or rate limiting: any `HOST` override publishes an unauthenticated plaintext endpoint to every attached network | Security | High | Low | Loopback default, explicit opt-in for the wildcard, and the manual states the exclusions; run only on a trusted host | Accepted by design |
| Unconsumed large request bodies raise resident memory by a few megabytes per transfer before plateauing, with no cap | Operational | Low | Low | No body is ever read, and the plateau is the V8 steady state; size for that or front the service with a proxy that limits bodies | Accepted by design |
| Parser-level `400`/`431` replies come from the runtime's HTTP parser, so their shape follows the Node version | Integration | Low | Low | Re-run `npm test` and the contract checks after any runtime upgrade; the engine line is pinned to 22.x | Monitor |
| The repository has no pipeline, so the only automated gate is a command someone must remember to run | Operational | Medium | High | Run `npm test` before every release; wiring a pipeline is a repository decision outside the project's stated scope | Open |

# 7. Visual Project Status

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'pie1': '#5B39F3', 'pie2': '#FFFFFF', 'pieStrokeColor': '#B23AF2', 'pieOuterStrokeColor': '#B23AF2'}}}%%
pie title Project Hours Breakdown
    "Completed Work (56h)" : 56
    "Remaining Work (9h)" : 9
```

| Status | Hours | Share |
|---|---|---|
| Completed Work | 56h | 86% |
| Remaining Work | 9h | 14% |
| **Total** | **65h** | **100%** |

| Remaining Work by Priority | Hours |
|---|---|
| High | 1.5h |
| Medium | 5h |
| Low | 2.5h |
| **Total** | **9h** |

# 8. Summary & Recommendations

**What is delivered and proven.** One HTTP endpoint with a complete routing surface: `GET /hello` answers `200` with `text/plain; charset=utf-8`, `Content-Length: 11` and the exact bytes `Hello world`; `HEAD` returns the same headers with no body; every other method on `/hello` answers `405` with `Allow: GET, HEAD`, including `CONNECT`, which arrives on a bare socket; and every other path answers `404` with `Not Found`. The listen address is overridable, defaults to loopback, treats an empty `HOST` as unset and validates the port before binding, refusing a bad value with one sentence and exit code 1. A five-case suite pins the whole contract and reports 5 passing with exit 0. Each of these was exercised over curl, `fetch`, a raw socket and a browser, and each failure path was reproduced on a running process.

**What remains.** Nine hours across seven items, none of which changes what the endpoint does. The single High item is gate integrity: `node --test` exits 0 when it discovers no test at all, so a renamed or deleted suite would report green. The Medium items automate the three bootstrap sentences, reconcile the module with the source budget the plan sets, and align the declared runtime floor. With 56 of 65 hours complete, the project stands at **86%** of its scoped work.

**Success metrics observed.** Body length exactly 11 octets with no trailing newline; `200 11` from a status-and-size probe; both failure sentences byte-exact with exit code 1 and no stack trace; the sole listener on the loopback address unless a wildcard is explicitly requested; five of five suite cases passing; zero declared dependencies and nothing fetched at any point.

**Production readiness.** The artifact is ready to run, teach from and verify — its contract is pinned from both the implementation and the tests, and its documentation reproduces the output a reader will see. It is deliberately not a hardened service: there is no TLS, authentication, rate limiting, persistence or access log, and no pipeline or deployment artifact, so it belongs on a trusted host and behind a boundary of the operator's choosing. Release readiness is conditional on the one High item — making a zero-test run fail — plus the runtime-floor alignment, which together are 2.5 hours of work.

# 9. Development Guide

### Prerequisites

- **Node.js 22.x** (verified on v22.23.5). npm ships with it; no other tool, database, service or credential is needed. Confirm the runtime first, because `engines` only warns:

```bash
node --version   # must print v22.x
npm --version    # 11.21.3 on the verified machine
```

- **No install step.** `package.json` declares no dependency, so there is nothing to fetch and no `npm ci`. Running `npm install` anyway prints `up to date, audited 1 package` and `found 0 vulnerabilities` and writes a `package-lock.json` that is not part of the delivered tree.

### Environment setup

There is no environment file and nothing to configure. Two optional variables control the listen address:

```bash
export PORT=3001        # default 3000; must match /^\d+$/ and be <= 65535
export HOST=127.0.0.1   # default 127.0.0.1; an empty value is treated as unset
```

### Static check

```bash
node --check src/server.js
node --check tests/hello.test.js
```

Both exit 0 with no output. This is the project's compile gate — there is no build step.

### Start the server

```bash
npm start
```

The transcript is five lines; the last is the application's own and is the signal that it is listening:

```text

> nodejs-hello-endpoint@1.0.0 start
> node src/server.js

Server listening on http://127.0.0.1:3000
```

To run it on another port, or to report the port the OS assigns: `PORT=3001 npm start`, or `PORT=0 npm start`. To bypass npm's banner entirely: `node src/server.js`.

### Verify the endpoint

```bash
curl -i http://127.0.0.1:3000/hello
```

```text
HTTP/1.1 200 OK
Content-Type: text/plain; charset=utf-8
Content-Length: 11
Date: <RFC 1123 timestamp>
Connection: keep-alive
Keep-Alive: timeout=5

Hello world
```

The `Date`, `Connection` and `Keep-Alive` headers are added by the runtime. Two further checks make the contract machine-readable — the status with the exact octet count, and the bytes themselves:

```bash
curl -s -o /dev/null -w '%{http_code} %{size_download}\n' http://127.0.0.1:3000/hello
# 200 11

curl -s http://127.0.0.1:3000/hello | od -An -c
#    H   e   l   l   o       w   o   r   l   d
```

The other rows, from the same running server:

```bash
curl --head http://127.0.0.1:3000/hello          # 200, Content-Length: 11, no body
curl -si -X POST http://127.0.0.1:3000/hello     # 405, Allow: GET, HEAD, Method Not Allowed
curl -si http://127.0.0.1:3000/goodbye           # 404, Not Found
curl -si http://127.0.0.1:3000/hello/            # 404, Not Found (matching is exact)
```

A `CONNECT` cannot be sent by curl as a useful probe; drive it from a raw socket instead:

```bash
node -e "const net=require('node:net');const s=net.connect(3000,'127.0.0.1',()=>s.write('CONNECT /hello HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n'));s.on('data',d=>process.stdout.write(d));s.on('close',()=>{})"
# HTTP/1.1 405 Method Not Allowed with Allow: GET, HEAD and Content-Length: 18
```

### Run the tests

```bash
npm test
```

```text
# tests 5
# suites 1
# pass 5
# fail 0
# cancelled 0
# skipped 0
# todo 0
```

An interactive terminal shows the same counts prefixed `ℹ` instead of `#`. The suite binds port 0, so it runs while a development server holds 3000. A body mismatch fails loudly: the strict assertion prints the expected and actual strings side by side.

### Example usage

From any HTTP client on the same host:

```bash
curl http://127.0.0.1:3000/hello
# Hello world
```

```javascript
const body = await fetch('http://127.0.0.1:3000/hello').then((r) => r.text());
// 'Hello world' — 11 characters, no trailing newline
```

A browser shows the same response as plain UTF-8 text.

### Troubleshooting

| Symptom | Cause | Resolution |
|---|---|---|
| `Invalid PORT "abc": expected an integer from 0 to 65535.` and exit 1 | The value is not a whole number in range; the shape is checked before the range, so `3000abc` is refused rather than read as 3000 | Pass digits only, `0`–`65535`. `0` asks the OS for a free port and the startup line reports it. |
| `Port 3000 on 127.0.0.1 is already in use. Set PORT to a free port and try again.` and exit 1 | Something else holds the port | `PORT=3001 npm start`, or stop the other process. |
| The server is unreachable from another machine | It binds loopback by default, by design | Set `HOST` explicitly to a routable address — and accept that the endpoint is then reachable by anyone who can route to it. |
| `HOST=::1` prints a bracketed URL such as `http://[::1]:3001` | An IPv6 literal must be bracketed to be a valid URL | Copy the printed URL as-is. |
| A mistyped `HOST` fails with a Node stack trace and exit 1 | `HOST` is passed through unvalidated by design, and any error other than an address in use is rethrown | Correct the hostname; the trace's last line names the resolution error. |
| `npm test` prints `# tests 0` | The suite file is missing or renamed | Restore `tests/hello.test.js`; a zero-test run still exits 0, so check the count, not only the exit code. |
| `curl -I` prints a progress meter | `-I` reads the keep-alive connection noisily | Use `curl --head` for a quiet header-only request. |

# 10. Appendices

Reference tables for the commands, ports, files, versions, environment inputs and vocabulary this project uses.

## A. Command Reference

| Purpose | Command | Expected result |
|---|---|---|
| Confirm the runtime | `node --version` | `v22.x` |
| Confirm npm | `npm --version` | `11.21.3` on the verified machine |
| Parse-check the application | `node --check src/server.js` | exit 0, no output |
| Parse-check the suite | `node --check tests/hello.test.js` | exit 0, no output |
| Start via npm | `npm start` | five-line transcript ending `Server listening on http://127.0.0.1:3000` |
| Start on another port | `PORT=3001 npm start` | the startup line names port 3001 |
| Start with an OS-assigned port | `PORT=0 npm start` | the startup line names the assigned port |
| Start without npm's banner | `node src/server.js` | one startup line on stdout |
| Run the contract suite | `npm test` | `# tests 5 / # pass 5 / # fail 0`, exit 0 |
| Run one case | `node --test --test-name-pattern="exact body"` | the matching case only |
| Fetch the endpoint | `curl -i http://127.0.0.1:3000/hello` | `200`, the contract headers, `Hello world` |
| Status and size check | `curl -s -o /dev/null -w '%{http_code} %{size_download}\n' http://127.0.0.1:3000/hello` | `200 11` |
| Byte check | `curl -s http://127.0.0.1:3000/hello \| od -An -c` | eleven characters, nothing after the `d` |
| Header-only request | `curl --head http://127.0.0.1:3000/hello` | `200`, `Content-Length: 11`, no body |
| Method rejection | `curl -si -X POST http://127.0.0.1:3000/hello` | `405`, `Allow: GET, HEAD`, `Method Not Allowed` |
| Unserved path | `curl -si http://127.0.0.1:3000/goodbye` | `404`, `Not Found` |
| Invalid port path | `PORT=abc npm start` | one stderr sentence, exit 1 |
| Address-in-use path | a second `npm start` on a held port | one stderr sentence, exit 1 |
| Confirm a port is free | `ss -ltn \| grep :3000` | no row when free |

## B. Port Reference

| Port | Role |
|---|---|
| 3000 | The documented default for `npm start` when `PORT` is unset. |
| Any free port 0–65535 | An accepted `PORT` value; it must match `/^\d+$/` and not exceed 65535. |
| `0` | Asks the operating system for an ephemeral port; the startup line reports the port actually bound. |
| Port 0 in the test suite | `listen(0)` inside the suite's fixture, so tests never collide with a development server or a parallel run. |

The server binds `127.0.0.1` unless `HOST` names another interface. It has no other network surface: no outbound call, no health or metrics path, no static handler.

## C. Key File Locations

| Path | Role |
|---|---|
| `src/server.js` | The whole application: five module constants, the header-set definition, the framed writer, the request listener, the CONNECT listener, the server factory, the bootstrap and the exports. |
| `tests/hello.test.js` | The `hello endpoint contract` suite: five cases, the port-0 fixture and the raw-socket helper for CONNECT. |
| `package.json` | Manifest: name, version, `private`, description, `main`, the `start` and `test` scripts, `engines.node` `22.x`. |
| `README.md` | The manual: what it is, prerequisites, run, environment variables, contract, verify, test, request walkthrough, layout, exclusions. |
| `.gitignore` | Keeps `node_modules/`, `npm-debug.log*` and `.env` out of the tree. |

## D. Technology Versions

| Component | Version | Notes |
|---|---|---|
| Node.js | 22.x (`engines.node`), verified on v22.23.5 | Language, `node:http`, `node:test`, `node:assert/strict`, global `fetch`, `node:net`. |
| npm | 11.21.3 | Exposes `npm start` and `npm test`; installs nothing. |
| JavaScript | CommonJS, as shipped with Node 22 | No `type` field in the manifest; `require.main === module` separates "run me" from "import me". |
| Third-party packages | none | No `dependencies`, no `devDependencies`, no lockfile, no `node_modules`. |
| curl | 8.18.0 on the verified host; any conforming client works | Used for the documented verification commands. |
| od | uutils 0.10.0 on the verified host; any `od` accepting `-An -c` works | Used for the byte-level body check. |

## E. Environment Variable Reference

| Variable | Default | Accept rule | Effect |
|---|---|---|---|
| `HOST` | `127.0.0.1` | Passed through unvalidated; an empty or unset value means the default | The interface the server binds. Loopback keeps an unauthenticated process off the network; a wildcard address publishes it to every attached network. |
| `PORT` | `3000` | Must match `/^\d+$/` and be an integer from 0 to 65535 | The port the server binds. `0` asks the operating system for a free port. A rejected value prints `Invalid PORT "<value>": expected an integer from 0 to 65535.` and exits 1. |

No other environment variable is read, no `.env` file is loaded, and the project holds no secret or credential.

## G. Glossary

| Term | Meaning in this project |
|---|---|
| **Endpoint** | The single HTTP resource, `GET /hello`, addressed by an exact, case-sensitive pathname. |
| **Octet** | A byte. `Content-Length` is counted in octets, which is why it is computed with `Buffer.byteLength`. |
| **Length-delimited** | A message whose size is stated in `Content-Length`, so the client knows where it ends without waiting for a close; never sent with `Transfer-Encoding`. |
| **`Allow` header** | The list of methods a resource supports, required on a `405`; here `GET, HEAD`. |
| **Row** | One line of the routing table: `GET /hello`, `HEAD /hello`, any other method on `/hello` (`405`), any other path (`404`). |
| **Bare socket** | The raw connection the runtime hands a `CONNECT` listener — it has no response object, so the reply is written by hand. |
| **Loopback** | The `127.0.0.1` interface, reachable only from the host itself; the default bind, and the mitigation for binding an unrestricted address (CWE-1327). |
| **Wildcard bind** | Binding `0.0.0.0` or `::`, which exposes the port on every interface the host has. Available only by setting `HOST` explicitly. |
| **Ephemeral port** | A port the operating system assigns on request (`PORT=0`, or `listen(0)` in the suite). |
| **`engines`** | The manifest field naming the supported runtime; npm treats it as advisory, warning rather than refusing. |
| **TAP / `node:test`** | The built-in test runner and its output format, whose `# tests` / `# pass` / `# fail` counts the suite reports. |
