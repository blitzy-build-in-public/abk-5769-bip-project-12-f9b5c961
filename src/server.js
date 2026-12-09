'use strict';

// The runtime's own HTTP server is the whole stack: the project declares no dependency.
const http = require('node:http');

// Every body and header value the application emits is declared here, so none appears as a
// literal inside a branch.

// Content-Type sent on every response, the error paths included.
const TEXT_PLAIN = 'text/plain; charset=utf-8';

// Body of the 200 response for /hello: 11 octets, no trailing newline.
const HELLO_BODY = 'Hello world';

// Body of the 404 response for any other path: 9 octets.
const NOT_FOUND_BODY = 'Not Found';

// Body of the 405 response for an unsupported method on /hello: 18 octets.
const METHOD_NOT_ALLOWED_BODY = 'Method Not Allowed';

// Value of the Allow header a 405 must carry (RFC 9110 §15.5.6).
const ALLOWED_METHODS = 'GET, HEAD';

// textHeaders(body, extraHeaders = {}) returns one response's header set — the Content-Type and
// octet Content-Length both writers share, then any extra header — so the policy has a single
// definition here and a header added to it reaches the success, error and CONNECT replies alike.
function textHeaders(body, extraHeaders = {}) {
  return { 'Content-Type': TEXT_PLAIN, 'Content-Length': Buffer.byteLength(body, 'utf8'), ...extraHeaders };
}

// sendText(res, statusCode, body, extraHeaders = {}) writes one complete plain-text response from
// the shared header policy; it is the module's only caller of writeHead, and extraHeaders carries the
// 405's Allow and nothing else.
// It returns undefined once the response is written.
function sendText(res, statusCode, body, extraHeaders = {}) {
  // Content-Length counts octets, not characters, so the message is length-delimited, never chunked.
  res.writeHead(statusCode, textHeaders(body, extraHeaders));
  res.end(body);
}

// requestListener(req, res) decides the response for one request: 200 for GET or HEAD on /hello,
// 405 with Allow for any other method there, 404 for every other path. Exported as the seam a route
// table, middleware chain or framework adapter would wrap, and so the suite can drive it over a socket.
// It returns undefined, the response being written to res.
function requestListener(req, res) {
  // A query string addresses the same endpoint; the match is exact and case-sensitive, so /hello/
  // and /HELLO fall through to 404.
  const pathname = req.url.split('?')[0];
  if (pathname !== '/hello') {
    sendText(res, 404, NOT_FOUND_BODY);
    return;
  }
  // HEAD takes the same call as GET: the runtime drops the body and keeps the headers.
  if (req.method === 'GET' || req.method === 'HEAD') {
    sendText(res, 200, HELLO_BODY);
    return;
  }
  sendText(res, 405, METHOD_NOT_ALLOWED_BODY, { Allow: ALLOWED_METHODS });
}

// connectListener(req, socket) answers a CONNECT request, which the runtime routes to the server's
// 'connect' event with a bare socket rather than to requestListener: it applies the same two
// pathname rules and renders the shared header policy into the socket, the head bytes it is handed
// being ignored because nothing is tunnelled. It returns undefined, the socket having been ended.
function connectListener(req, socket) {
  // The runtime hands this socket over, so its errors are the application's from then on: a client
  // that hangs up before the reply is written makes the write fail, and without a listener of its own
  // that arrives as an unhandled 'error' event and takes the process down (CWE-248), so it is destroyed.
  socket.on('error', () => socket.destroy());

  // A query string addresses the same endpoint, as in requestListener, and only /hello is served.
  const onHelloPath = req.url.split('?')[0] === '/hello';
  const statusLine = onHelloPath ? '405 Method Not Allowed' : '404 Not Found';
  const body = onHelloPath ? METHOD_NOT_ALLOWED_BODY : NOT_FOUND_BODY;
  // The header set sendText hands writeHead, rendered as a raw block: a bare socket has no response
  // object to write head on. Content-Length counts octets, so the reply is length-delimited.
  const headers = textHeaders(body, onHelloPath ? { Allow: ALLOWED_METHODS } : {});
  const headerBlock = Object.entries(headers).map(([name, value]) => `${name}: ${value}\r\n`).join('');

  // The socket is ended rather than kept open, so no caller waits on it.
  socket.end(`HTTP/1.1 ${statusLine}\r\n${headerBlock}\r\n${body}`);
}

// createServer() returns a fresh, unstarted http.Server around requestListener, with the CONNECT
// answer attached. Exported so the suite binds an ephemeral port while the entry point binds HOST/PORT.
function createServer() {
  const server = http.createServer(requestListener);
  server.on('connect', connectListener);
  return server;
}

// main() starts the server when this module runs as a program: it resolves the listen address from
// the environment, refuses a port it cannot use with one sentence on stderr, and reports the bound URL.
function main() {
  // A set-but-empty HOST is treated as unset: an empty host makes listen bind the wildcard address,
  // publishing the server to every attached network (CWE-1327).
  const host = process.env.HOST || '127.0.0.1';
  const rawPort = process.env.PORT ?? '3000';

  // Only digits that fit a port are accepted: parseInt would read "3000abc" as 3000 and bind a port
  // the operator never asked for, so the shape is checked before the range.
  if (!/^\d+$/.test(rawPort) || Number(rawPort) > 65535) {
    process.stderr.write(`Invalid PORT ${JSON.stringify(rawPort)}: expected an integer from 0 to 65535.\n`);
    process.exitCode = 1;
    return;
  }

  const port = Number(rawPort);
  const server = createServer();

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      process.stderr.write(`Port ${port} on ${host} is already in use. Set PORT to a free port and try again.\n`);
      process.exitCode = 1;
      return;
    }

    // Rethrow anything else: a failure this handler does not understand must not be swallowed.
    throw error;
  });

  // The host is passed explicitly because omitting it binds the wildcard address, publishing an
  // unauthenticated server to every network the host is attached to (CWE-1327).
  server.listen(port, host, () => {
    // Read the bound socket back so an ephemeral or overridden port is reported as it is.
    const address = server.address();
    const shownHost = address.address.includes(':') ? `[${address.address}]` : address.address;
    process.stdout.write(`Server listening on http://${shownHost}:${address.port}\n`);
  });
}

if (require.main === module) {
  main();
}

module.exports = { createServer, requestListener };
