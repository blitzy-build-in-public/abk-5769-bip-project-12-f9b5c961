'use strict';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const net = require('node:net');

const { createServer } = require('../src/server');

// The expected values below are written out as literals rather than imported from the server
// module, so these assertions pin the endpoint contract instead of restating the implementation.
describe('hello endpoint contract', () => {
  let server;
  let baseUrl;

  // Port 0 lets the operating system pick a free port, so the suite never collides with a
  // development server holding 3000 or with a parallel run; the port is read back once bound. The
  // bind-failure listener is detached once the port is bound, so a later server error is not
  // absorbed by a hook that has already settled and instead surfaces as a failure.
  before(() => new Promise((resolve, reject) => {
    const onBindError = (error) => reject(error);
    server = createServer();
    server.once('error', onBindError);
    server.listen(0, '127.0.0.1', () => {
      server.removeListener('error', onBindError);
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  }));

  after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  // CONNECT cannot be sent with fetch: the runtime answers that method on the server's own
  // 'connect' event rather than through a request, so its reply arrives on the bare socket and is
  // collected here until the server ends it.
  function exchange(requestText) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      const socket = net.connect({ port: server.address().port, host: '127.0.0.1' }, () => {
        socket.write(requestText);
      });
      socket.setTimeout(5000, () => socket.destroy(new Error('the server did not end the reply')));
      socket.on('data', (chunk) => chunks.push(chunk));
      socket.on('error', reject);
      socket.on('close', () => resolve(Buffer.concat(chunks).toString('utf8')));
    });
  }

  it('GET /hello returns 200 and the exact body Hello world', async () => {
    const response = await fetch(`${baseUrl}/hello`);
    const body = await response.text();

    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.headers.get('content-type'), 'text/plain; charset=utf-8');
    assert.strictEqual(response.headers.get('content-length'), '11');
    assert.strictEqual(body, 'Hello world');
    assert.strictEqual(Buffer.byteLength(body, 'utf8'), 11);
  });

  it('GET /hello with a query string still returns the body', async () => {
    const response = await fetch(`${baseUrl}/hello?name=world`);
    const body = await response.text();

    assert.strictEqual(response.status, 200);
    assert.strictEqual(body, 'Hello world');
  });

  it('HEAD /hello returns the headers and no body', async () => {
    const response = await fetch(`${baseUrl}/hello`, { method: 'HEAD' });
    const body = await response.text();

    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.headers.get('content-type'), 'text/plain; charset=utf-8');
    assert.strictEqual(response.headers.get('content-length'), '11');
    assert.strictEqual(body, '');
  });

  it('POST /hello returns 405 with an Allow header', async () => {
    const response = await fetch(`${baseUrl}/hello`, { method: 'POST' });
    const body = await response.text();

    assert.strictEqual(response.status, 405);
    assert.strictEqual(response.headers.get('allow'), 'GET, HEAD');
    assert.strictEqual(response.headers.get('content-type'), 'text/plain; charset=utf-8');
    assert.strictEqual(response.headers.get('content-length'), '18');
    assert.strictEqual(body, 'Method Not Allowed');

    // CONNECT gets the same row even though the runtime routes it to the server's 'connect' event
    // rather than to a request: the reply is the 405 with the Allow hint and the 18-octet body.
    const connectReply = await exchange('CONNECT /hello HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n');

    assert.ok(connectReply.startsWith('HTTP/1.1 405 Method Not Allowed\r\n'));
    assert.ok(connectReply.includes('Content-Type: text/plain; charset=utf-8'));
    assert.ok(connectReply.includes('Content-Length: 18'));
    assert.ok(connectReply.includes('Allow: GET, HEAD'));
    assert.ok(connectReply.endsWith('\r\n\r\nMethod Not Allowed'));

    // A client that sends CONNECT and then hangs up before reading the reply — the shape a probe
    // that gives up leaves behind — must not take the process with it, so the endpoint still
    // answers afterwards. The reset is the abrupt hang-up, since a plain close leaves the failure
    // to a race the case would sometimes miss; the client's own error is that abort, so it is
    // absorbed rather than failing the case.
    const abortingSocket = net.connect({ port: server.address().port, host: '127.0.0.1' }, () => {
      abortingSocket.write('CONNECT /hello HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n');
      abortingSocket.resetAndDestroy();
    });
    abortingSocket.on('error', () => abortingSocket.destroy());

    const responseAfterAbort = await fetch(`${baseUrl}/hello`);
    const bodyAfterAbort = await responseAfterAbort.text();

    assert.strictEqual(responseAfterAbort.status, 200);
    assert.strictEqual(bodyAfterAbort, 'Hello world');
  });

  it('an unserved path returns 404 with Not Found', async () => {
    const response = await fetch(`${baseUrl}/goodbye`);
    const body = await response.text();

    assert.strictEqual(response.status, 404);
    assert.strictEqual(response.headers.get('content-type'), 'text/plain; charset=utf-8');
    assert.strictEqual(response.headers.get('content-length'), '9');
    assert.strictEqual(body, 'Not Found');

    // The match is exact, so a trailing slash makes a different pathname that the endpoint does
    // not serve.
    const trailingSlashResponse = await fetch(`${baseUrl}/hello/`);
    const trailingSlashBody = await trailingSlashResponse.text();

    assert.strictEqual(trailingSlashResponse.status, 404);
    assert.strictEqual(trailingSlashBody, 'Not Found');

    // The match is case-sensitive, so an upper-case spelling of the path is not the endpoint.
    const upperCaseResponse = await fetch(`${baseUrl}/HELLO`);
    const upperCaseBody = await upperCaseResponse.text();

    assert.strictEqual(upperCaseResponse.status, 404);
    assert.strictEqual(upperCaseBody, 'Not Found');

    // A path that merely begins with /hello is not the endpoint either, which a prefix
    // comparison would wrongly serve.
    const prefixedResponse = await fetch(`${baseUrl}/helloXYZ`);
    const prefixedBody = await prefixedResponse.text();

    assert.strictEqual(prefixedResponse.status, 404);
    assert.strictEqual(prefixedBody, 'Not Found');

    // Any method on an unserved path gets the same 404, so the pathname is decided before the
    // method.
    const postResponse = await fetch(`${baseUrl}/goodbye`, { method: 'POST' });
    const postBody = await postResponse.text();

    assert.strictEqual(postResponse.status, 404);
    assert.strictEqual(postBody, 'Not Found');

    // HEAD is answered by the same fallthrough, so an unserved path is a 404 for that method too.
    const headResponse = await fetch(`${baseUrl}/goodbye`, { method: 'HEAD' });
    const headBody = await headResponse.text();

    assert.strictEqual(headResponse.status, 404);
    assert.strictEqual(headResponse.headers.get('content-length'), '9');
    assert.strictEqual(headBody, '');

    // An unserved path is a 404 for CONNECT too, so no method is left unanswered; that reply
    // carries no Allow header, since the path is what fell through rather than the method.
    const connectReply = await exchange('CONNECT /goodbye HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n');

    assert.ok(connectReply.startsWith('HTTP/1.1 404 Not Found\r\n'));
    assert.ok(connectReply.includes('Content-Length: 9'));
    assert.strictEqual(connectReply.includes('Allow:'), false);
    assert.ok(connectReply.endsWith('\r\n\r\nNot Found'));
  });
});
