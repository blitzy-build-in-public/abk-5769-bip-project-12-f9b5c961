# nodejs-hello-endpoint

## What this is

A minimal Node.js tutorial API with exactly one endpoint, `GET /hello`, which returns the 11-byte plain-text body `Hello world` to the calling HTTP client. It runs on the Node.js runtime with no build step and no third-party dependencies.

## Prerequisites

Node.js **22.x** — verified on v22.23.5. The runtime is the only requirement, and it is worth reading here in prose because the `engines` field in `package.json` only warns on a mismatch; npm does not refuse to run. Nothing else is needed: no database, no Docker, no build tool, nothing to install.

`node --version` is the first command of the flow this README documents, and the one that confirms the runtime before anything else runs:

```bash
node --version
```

It must print v22.x; on the machine this README was verified on it prints v22.23.5. `npm start`, the `curl` calls and `npm test` follow, in that order.

## Run it

From the project root:

```bash
npm start
```

The transcript is five lines, four of them npm's:

```text

> nodejs-hello-endpoint@1.0.0 start
> node src/server.js

Server listening on http://127.0.0.1:3000
```

npm prints the blank line, the two banner lines prefixed with `>` that name the package and the script it runs, and the second blank line. The last line is the application's own startup log, and it is the line to watch for: that single line is the acceptance signal that the process is listening, so compare it and ignore the banner, which npm prints for any script regardless of what the script does.

**There is no install step.** The manifest declares no dependency, so `npm start` and `npm test` are the only two scripts the project defines, and both work from a clean checkout with nothing to fetch.

If port 3000 is already in use, start on another port:

```bash
PORT=3001 npm start
```

The startup line then reads `Server listening on http://127.0.0.1:3001`, and the `curl` URLs below use 3001 in place of 3000.

## Environment variables

| Variable | Default | Meaning |
|----------|---------|---------|
| `HOST` | `127.0.0.1` | The interface the server binds. The default is loopback, so the tutorial does not publish an unauthenticated port to the local network. It is passed to `server.listen` explicitly, because omitting the host makes Node bind the wildcard address and expose the service to every network the machine is attached to (CWE-1327). |
| `PORT` | `3000` | The port the server binds. A value is accepted only when the raw string matches `/^\d+$/` and the number it yields is at most `65535`; `3000abc`, `80.9`, `-1` and `70000` are rejected rather than read as a port. `0` asks the operating system for an ephemeral port, and the startup log reports the port actually bound, read back from `server.address()`. |

Both values are read from `process.env` inside the bootstrap, and the base URL for local use is `http://127.0.0.1:3000`.

A port that cannot be used is refused with one sentence on stderr, an exit code of 1 and no stack trace. A value that is not a port:

```bash
PORT=abc npm start
```

npm prints the same four-line banner it prints for a successful start — the blank line, the two `>` lines naming the package and the script it runs, and the second blank line — and stops there. The line the application itself writes to stderr, and the only output after the banner, is:

```text
Invalid PORT "abc": expected an integer from 0 to 65535.
```

The value is interpolated through `JSON.stringify`, which is why it appears quoted. A port already taken by another process produces the same banner and exit code, with this line from the application:

```text
Port 3000 on 127.0.0.1 is already in use. Set PORT to a free port and try again.
```

## The endpoint contract

| Method | Path | Status | `Content-Type` | `Content-Length` | Body |
|--------|------|--------|----------------|------------------|------|
| `GET` | `/hello` | `200` | `text/plain; charset=utf-8` | `11` | `Hello world` |
| `HEAD` | `/hello` | `200` | `text/plain; charset=utf-8` | `11` (no body sent) | none |
| Any other method (`POST`, `PUT`, `DELETE`, …) | `/hello` | `405` | `text/plain; charset=utf-8` | `18` | `Method Not Allowed` |
| Any other method | Any other path | `404` | `text/plain; charset=utf-8` | `9` | `Not Found` |

The `405` row additionally sends `Allow: GET, HEAD`.

Three facts a caller needs:

- None of the bodies ends with a newline or a carriage return, none is quoted, and none is wrapped in JSON, HTML or any other envelope. `Hello world` is eleven octets: `Hello`, one space, `world`.
- Path matching is exact and case-sensitive, with the query string dropped: `/hello?x=1` is served, while `/hello/` (trailing slash) and `/HELLO` are different pathnames and receive the `404` row.
- `HEAD` keeps `Content-Length: 11` while Node suppresses the body, so a client learns the size of the representation a `GET` would return.

## Verify it

With the server running from `npm start`, this command shows the whole response:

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

The `Date` value varies with each response. `Date`, `Connection` and `Keep-Alive` are added by the Node.js runtime; the application sets exactly two headers here — `Content-Type` and `Content-Length` — and a third, `Allow`, on the `405` response.

Two more commands make the contract machine-checkable instead of a matter of reading. The status code and the number of body octets together rule out a trailing newline that a visual check would miss:

```bash
curl -s -o /dev/null -w '%{http_code} %{size_download}\n' http://127.0.0.1:3000/hello
```

```text
200 11
```

And the body character for character, with nothing after the `d`:

```bash
curl -s http://127.0.0.1:3000/hello | od -An -c
```

```text
   H   e   l   l   o       w   o   r   l   d
```

The other rows behave the same way: `curl -i -X POST http://127.0.0.1:3000/hello` returns the status line `HTTP/1.1 405 Method Not Allowed` with `Allow: GET, HEAD` and the body `Method Not Allowed`; `curl -i http://127.0.0.1:3000/goodbye` returns `HTTP/1.1 404 Not Found` with the body `Not Found`; and `curl -I http://127.0.0.1:3000/hello` returns the `200` headers with no body.

## Test it

```bash
npm test
```

That runs `node --test` with no arguments. The runner discovers `tests/hello.test.js` through the `*.test.js` pattern, so no configuration file, no path argument and no test framework is involved. Its summary reports these counts, in this order:

```text
# tests 5
# suites 1
# pass 5
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms <varies>
```

An interactive terminal shows the same counts from the spec reporter, with `ℹ` in place of `#`.

The five cases pin the whole contract: `GET /hello` returning the exact body `Hello world`, `GET /hello` with a query string, `HEAD /hello` returning the headers and no body, `POST /hello` returning `405` with `Allow: GET, HEAD`, and an unserved path returning `404` with `Not Found`. The suite binds port 0, so the operating system picks a free port and it runs happily beside a development server still holding 3000.

A body mismatch fails loudly: `node:assert/strict` prints the expected and actual strings side by side, so a mismatch shows what the endpoint actually returned instead of the contract.

## How a request becomes a response

1. `npm start` runs `node src/server.js`.
2. The module detects that it was started directly (`require.main === module`) and calls the bootstrap, which resolves `HOST` and `PORT` and calls `server.listen`.
3. The socket's `'request'` event invokes `requestListener(req, res)`.
4. The listener derives the pathname from `req.url.split('?')[0]` and compares it to `/hello`.
5. The matching branch calls `sendText`, which sets `Content-Type` and `Content-Length` with `res.writeHead` and writes the body with `res.end`.
6. Node frames the bytes back down the socket to the waiting client.

The request body is never read, so a payload sent to this endpoint is never buffered. The exported `requestListener` and `createServer` pair is the seam where a route table, a middleware chain or a framework adapter would later attach without changing the contract or the tests that pin it.

## Project layout

```text
/
├── src/
│   └── server.js          # The application: requestListener, createServer, sendText, bootstrap
├── tests/
│   └── hello.test.js      # Five node:test cases pinning the endpoint contract
├── .gitignore             # Keeps node_modules, npm debug logs and .env out of the tree
├── package.json           # Manifest: name, scripts start/test, main, engines.node 22.x
└── README.md              # Prerequisites, commands, contract, curl output, request walkthrough
```

## What is not here

The request named one endpoint, so this project has no web framework, no second route (`/`, `/health`, `/version` or a default document), no build step or TypeScript, no linter or formatter configuration, no lockfile, no database or persistence, no authentication, no TLS, no rate limiting, no request-body parsing or JSON handling, no CORS headers, cookies or content negotiation, no static file serving, no request or access logging beyond the single startup line, no CI pipeline and no Dockerfile, and no OpenAPI document. Each of them would be built, tested and maintained for a requirement this project does not have.

