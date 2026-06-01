'use strict';

const common = require('../common');
const fixtures = require('../common/fixtures');
if (!common.hasCrypto) common.skip('missing crypto');

const assert = require('node:assert');
const https = require('node:https');
const WebSocketServer = require('../common/websocket-server');

const server = https.createServer({
  key: fixtures.readKey('agent1-key.pem'),
  cert: fixtures.readKey('agent1-cert.pem'),
});
new WebSocketServer({ server });

async function connect(options) {
  await new Promise((resolve, reject) => {
    const ws = new WebSocket(`wss://localhost:${server.address().port}`, options);
    ws.addEventListener('open', common.mustCall(() => {
      ws.close();
      resolve();
    }));
    ws.addEventListener('error', reject);
  });
}

async function rejectsUnauthorized() {
  await assert.rejects(new Promise((resolve, reject) => {
    const ws = new WebSocket(`wss://localhost:${server.address().port}`);
    ws.addEventListener('open', common.mustNotCall());
    ws.addEventListener('error', common.mustCall(reject));
  }));
}

(async function main() {
  await new Promise((resolve) => server.listen(0, resolve));

  await connect({ rejectUnauthorized: false });
  await rejectsUnauthorized();
})().finally(common.mustCall(() => server.close()));
