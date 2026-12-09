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

// sendText(res, statusCode, body, extraHeaders = {}) writes one complete plain-text response.
// It is the only place in the module that calls writeHead, so Content-Type and Content-Length
// cannot drift between the success and error paths; extraHeaders exists for the Allow header
// the 405 response carries and nothing else.
// It returns undefined once the response is written.
function sendText(res, statusCode, body, extraHeaders = {}) {
  // Content-Length counts octets, which is why it is measured rather than taken from the
  // string's length; the message is length-delimited and never chunked.
  res.writeHead(statusCode, {
    'Content-Type': TEXT_PLAIN,
    'Content-Length': Buffer.byteLength(body, 'utf8'),
    ...extraHeaders,
  });
  res.end(body);
}

// requestListener(req, res) decides the response for one request: 200 for GET or HEAD on
// /hello, 405 with Allow for any other method there, 404 for every other path. Exported as the
// seam a route table, middleware chain or framework adapter would wrap, and so the test suite
// can drive it over a real socket.
// It returns undefined, the response being written to res.
function requestListener(req, res) {
  // A query string addresses the same endpoint. The match on the path itself is exact and
  // case-sensitive, so /hello/ and /HELLO fall through to 404.
  const pathname = req.url.split('?')[0];

  if (pathname !== '/hello') {
    sendText(res, 404, NOT_FOUND_BODY);
    return;
  }

  // HEAD is answered through the same call as GET: the runtime drops the body and keeps the
  // headers, so a HEAD client learns the size of the representation it would receive.
  if (req.method === 'GET' || req.method === 'HEAD') {
    sendText(res, 200, HELLO_BODY);
    return;
  }

  sendText(res, 405, METHOD_NOT_ALLOWED_BODY, { Allow: ALLOWED_METHODS });
}

// connectListener(req, socket) answers a CONNECT request, which the runtime routes to the
// server's 'connect' event with the bare socket rather than to requestListener: it applies the
// same two pathname rules and writes the reply onto the socket itself, the head bytes it is
// handed being ignored because nothing is tunnelled.
// It returns undefined, the response having been written to socket and the socket ended.
function connectListener(req, socket) {
  // The runtime hands this socket over with the 'connect' event, so its errors are the application's
  // from that point on: a client that hangs up before the reply is written makes the write fail, and
  // without a listener of its own that failure arrives as an unhandled 'error' event and takes the
  // process down (CWE-248). A socket that has failed has nothing left to answer, so it is destroyed.
  socket.on('error', () => socket.destroy());

  // A query string addresses the same endpoint, as in requestListener, and only /hello is served.
  const pathname = req.url.split('?')[0];
  const onHelloPath = pathname === '/hello';
  const statusLine = onHelloPath ? '405 Method Not Allowed' : '404 Not Found';
  const body = onHelloPath ? METHOD_NOT_ALLOWED_BODY : NOT_FOUND_BODY;
  // A 405 carries Allow (RFC 9110 §15.5.6); a 404 carries no header beyond the two below.
  const allowHeader = onHelloPath ? `Allow: ${ALLOWED_METHODS}\r\n` : '';

  // Content-Length counts octets, measured as in sendText, so the reply is length-delimited; the
  // socket is then ended rather than kept open, so no caller waits on it.
  socket.end(
    `HTTP/1.1 ${statusLine}\r\n`
    + `Content-Type: ${TEXT_PLAIN}\r\n`
    + `Content-Length: ${Buffer.byteLength(body, 'utf8')}\r\n`
    + allowHeader
    + '\r\n'
    + body,
  );
}

// createServer() returns a fresh, unstarted http.Server around requestListener, with the CONNECT
// answer attached so that method reaches the routing table's replies too. Exported so the test
// suite can bind an ephemeral port while the documented entry point binds HOST and PORT.
function createServer() {
  const server = http.createServer(requestListener);
  server.on('connect', connectListener);
  return server;
}

// main() starts the server when this module runs as a program: it resolves the listen address
// from the environment, refuses a port it cannot use with one sentence on stderr, and reports
// the address the socket actually bound.
function main() {
  // A set-but-empty HOST is treated as unset: an empty host makes listen bind the wildcard
  // address, publishing the server to every attached network (CWE-1327).
  const host = process.env.HOST || '127.0.0.1';
  const rawPort = process.env.PORT ?? '3000';

  // Only digits that fit a port are accepted. parseInt would read "3000abc" as 3000 and bind a
  // port the operator never asked for, so the shape is checked before the range.
  if (!/^\d+$/.test(rawPort) || Number(rawPort) > 65535) {
    process.stderr.write(
      `Invalid PORT ${JSON.stringify(rawPort)}: expected an integer from 0 to 65535.\n`,
    );
    process.exitCode = 1;
    return;
  }

  const port = Number(rawPort);
  const server = createServer();

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      process.stderr.write(
        `Port ${port} on ${host} is already in use. Set PORT to a free port and try again.\n`,
      );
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
