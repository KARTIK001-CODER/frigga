import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';

const { default: app } = await import('../src/app.js');
const { validateEnv } = await import('../src/config/env.js');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/health returns server running and accurate database status', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  const body = await res.json();

  assert.equal(body.server, 'running');
  assert.equal(typeof body.database, 'string');
  assert.ok(['connected', 'disconnected', 'connecting', 'disconnecting'].includes(body.database));

  if (body.database === 'connected') {
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
  } else {
    assert.equal(res.status, 503);
    assert.equal(body.success, false);
    assert.equal(body.status, 'degraded');
  }
});

test('unknown routes return 404 error', async () => {
  const res = await fetch(`${baseUrl}/api/does-not-exist`);
  const body = await res.json();

  assert.equal(res.status, 404);
  assert.equal(body.success, false);
  assert.match(body.message, /Route not found/);
});

test('centralized error handling returns 500 for thrown errors', async () => {
  const res = await fetch(`${baseUrl}/api/__test_error__`);
  const body = await res.json();

  assert.equal(res.status, 500);
  assert.equal(body.success, false);
  assert.equal(body.message, 'Test error');
});

test('malformed JSON body returns 400 error', async () => {
  const res = await fetch(`${baseUrl}/api/health`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"bad": ',
  });
  const body = await res.json();

  assert.equal(res.status, 400);
  assert.equal(body.success, false);
});

test('validateEnv warns on missing variables and rejects invalid PORT', () => {
  const prevMongo = process.env.MONGODB_URI;
  const prevJwt = process.env.JWT_SECRET;
  const prevPort = process.env.PORT;

  try {
    delete process.env.MONGODB_URI;
    delete process.env.JWT_SECRET;
    process.env.PORT = '5000';

    const warnings = [];
    const result = validateEnv({ warn: (msg) => warnings.push(msg) });
    assert.equal(result.env.port, 5000);
    assert.equal(warnings.length, 2);

    process.env.PORT = 'not-a-port';
    assert.throws(() => validateEnv({ warn: () => {} }), /Invalid PORT/);
  } finally {
    if (prevMongo !== undefined) process.env.MONGODB_URI = prevMongo;
    else delete process.env.MONGODB_URI;

    if (prevJwt !== undefined) process.env.JWT_SECRET = prevJwt;
    else delete process.env.JWT_SECRET;

    if (prevPort !== undefined) process.env.PORT = prevPort;
    else delete process.env.PORT;
  }
});
