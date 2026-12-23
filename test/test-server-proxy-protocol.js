'use strict';

// PROXY protocol (server option `proxyProtocol: true`).
//
// Regression: a client that reset its TCP connection before the PROXY header
// had been read crashed the process. The socket had no 'error' listener until
// the header arrived and the Client was created, so the ECONNRESET was an
// unhandled 'error' event. A port scanner can trigger this at will.

const assert = require('assert');
const net = require('net');

const { Client, Server } = require('../lib/index.js');
const { fixtureKey, mustCall } = require('./common.js');

const hostKey = fixtureKey('ssh_host_ecdsa_key').raw;

function listen(onConnection) {
  return new Promise((resolve) => {
    const server = new Server({ hostKeys: [hostKey], proxyProtocol: true },
                              onConnection);
    server.listen(0, 'localhost', () => resolve(server));
  });
}

// Connects, writes `data` (if any), then resets the connection (TCP RST).
function connectAndReset(port, data) {
  return new Promise((resolve) => {
    const sock = net.connect(port, 'localhost', () => {
      if (data)
        sock.write(data);
      setTimeout(() => sock.resetAndDestroy(), 100);
    });
    sock.on('error', () => {});
    sock.on('close', () => setTimeout(resolve, 100));
  });
}

const PROXY_V1 = 'PROXY TCP4 203.0.113.7 10.0.0.1 51234 22\r\n';

async function resetsDoNotCrash() {
  let connections = 0;
  const server = await listen((conn) => {
    ++connections;
    conn.on('error', () => {});
  });
  const { port } = server.address();

  const stages = [
    ['before sending anything', null],
    ['partway through the PROXY header', 'PROXY TCP4 203.0.113.7 '],
    ['after the PROXY header', PROXY_V1],
    ['after the SSH identification', `${PROXY_V1}SSH-2.0-Test\r\n`],
  ];
  for (const [desc, data] of stages) {
    await connectAndReset(port, data);
    // Reaching the next stage means the process survived this one.
    assert(server.address(), `server stopped after a reset ${desc}`);
  }
  // Only the last stage gets far enough for a 'connection' event.
  assert.strictEqual(connections, 1, `connections: ${connections}`);
  server.close();
}

async function proxiedLoginWorks() {
  const server = await listen(mustCall((conn, info) => {
    assert.strictEqual(info.ip, '203.0.113.7', `ip: ${info.ip}`);
    assert.strictEqual(info.port, 51234, `port: ${info.port}`);
    assert(info.proxyAddress, 'missing proxyAddress');
    conn.on('authentication', mustCall((ctx) => ctx.accept()))
        .on('ready', mustCall(() => conn.end()));
  }));
  const { port } = server.address();

  await new Promise((resolve, reject) => {
    const sock = net.connect(port, 'localhost', () => {
      sock.write(PROXY_V1);
      const client = new Client();
      client.on('ready', mustCall(() => client.end()))
            .on('close', resolve)
            .on('error', reject)
            .connect({ sock, username: 'proxied', hostVerifier: () => true });
    });
  });
  server.close();
}

(async () => {
  await resetsDoNotCrash();
  await proxiedLoginWorks();
})().catch((err) => {
  console.error(err);
  // A listening server would keep the process (and test.js) waiting.
  process.exit(1);
});
