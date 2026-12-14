import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-phase2';

const { default: app } = await import('../src/app.js');
const { default: User } = await import('../src/models/User.js');
const { verifyToken } = await import('../src/utils/jwt.js');

const usersById = new Map();
const usersByEmail = new Map();
let nextId = 1;

const origFindOne = User.findOne;
const origCreate = User.create;
const origFindById = User.findById;

let server;
let baseUrl;

function makeQuery(result) {
  const query = {
    select() {
      return query;
    },
    then(resolve, reject) {
      return Promise.resolve(result).then(resolve, reject);
    },
  };
  return query;
}

before(async () => {
  User.findOne = ({ email }) => makeQuery(usersByEmail.get(email) || null);
  User.findById = (id) => makeQuery(usersById.get(String(id)) || null);
  User.create = async (data) => {
    const doc = new User(data);
    await doc.validate();
    const salt = await bcrypt.genSalt(4);
    doc.password = await bcrypt.hash(doc.password, salt);
    doc._id = String(nextId++);
    doc.createdAt = new Date();
    doc.updatedAt = new Date();
    usersById.set(String(doc._id), doc);
    usersByEmail.set(doc.email, doc);
    return doc;
  };

  server = app.listen(0);
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  User.findOne = origFindOne;
  User.create = origCreate;
  User.findById = origFindById;

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

beforeEach(() => {
  usersById.clear();
  usersByEmail.clear();
  nextId = 1;
});

test('User model validates fields, defaults role to member, and strips password in toJSON', async () => {
  const user = new User({
    name: '  Alice Dev  ',
    email: '  ALICE@Example.COM ',
    password: 'password123',
  });

  await user.validate();
  assert.equal(user.name, 'Alice Dev');
  assert.equal(user.email, 'alice@example.com');
  assert.equal(user.role, 'member');

  const json = user.toJSON();
  assert.equal(json.password, undefined);
  assert.equal(json.__v, undefined);

  const invalidRoleUser = new User({
    name: 'Bob',
    email: 'bob@example.com',
    password: 'password123',
    role: 'superadmin',
  });
  await assert.rejects(() => invalidRoleUser.validate(), /Role must be either member or admin/);
});

test('POST /api/auth/register validates input, prevents admin self-assignment, and returns JWT', async () => {
  const badRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'not-an-email', password: '123' }),
  });
  assert.equal(badRes.status, 400);
  const badBody = await badRes.json();
  assert.equal(badBody.success, false);

  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Kartik',
      email: 'Kartik@Example.com',
      password: 'secret123',
      role: 'admin',
    }),
  });
  assert.equal(res.status, 201);
  const body = await res.json();

  assert.equal(body.success, true);
  assert.equal(body.message, 'Registration successful');
  assert.equal(body.data.user.email, 'kartik@example.com');
  assert.equal(body.data.user.role, 'member');
  assert.equal(body.data.user.password, undefined);
  assert.equal(typeof body.data.token, 'string');

  const decoded = verifyToken(body.data.token);
  assert.equal(decoded.role, 'member');

  // Duplicate email check
  const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Kartik 2',
      email: 'kartik@example.com',
      password: 'secret123',
    }),
  });
  assert.equal(dupRes.status, 409);
  const dupBody = await dupRes.json();
  assert.equal(dupBody.success, false);
  assert.equal(dupBody.message, 'Email is already registered');
});

test('POST /api/auth/login verifies credentials and rejects invalid login', async () => {
  await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Sam',
      email: 'sam@example.com',
      password: 'mypassword',
    }),
  });

  const missingRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'sam@example.com' }),
  });
  assert.equal(missingRes.status, 400);

  const wrongRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'sam@example.com', password: 'wrongpassword' }),
  });
  assert.equal(wrongRes.status, 401);
  const wrongBody = await wrongRes.json();
  assert.equal(wrongBody.success, false);
  assert.equal(wrongBody.message, 'Invalid credentials');

  const okRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'sam@example.com', password: 'mypassword' }),
  });
  assert.equal(okRes.status, 200);
  const okBody = await okRes.json();
  assert.equal(okBody.success, true);
  assert.equal(okBody.message, 'Login successful');
  assert.equal(okBody.data.user.email, 'sam@example.com');
  assert.equal(okBody.data.user.password, undefined);
  assert.equal(typeof okBody.data.token, 'string');
});

test('GET /api/auth/me requires Bearer token and returns safe user profile', async () => {
  const noAuthRes = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(noAuthRes.status, 401);

  const badAuthRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: 'Bearer invalid.token.here' },
  });
  assert.equal(badAuthRes.status, 401);

  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Maya',
      email: 'maya@example.com',
      password: 'password123',
    }),
  });
  const regBody = await regRes.json();

  const meRes = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${regBody.data.token}` },
  });
  assert.equal(meRes.status, 200);
  const meBody = await meRes.json();
  assert.equal(meBody.success, true);
  assert.equal(meBody.data.user.email, 'maya@example.com');
  assert.equal(meBody.data.user.password, undefined);
});
