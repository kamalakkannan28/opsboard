import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { canTransition } from '../src/utils/transitions.js';

// These cases are rejected before any database call, so no MongoDB is needed.
let server;
before(() => (server = app.listen(0)));
after(() => server.close());

test('status transitions follow the workflow', () => {
  assert.ok(canTransition('open', 'investigating'));
  assert.ok(canTransition('resolved', 'open'));
  assert.ok(!canTransition('open', 'resolved'));
  assert.ok(!canTransition('open', undefined));
});

test('rejects an incident without required fields', async () => {
  const res = await request(server).post('/api/incidents').send({});
  assert.equal(res.status, 400);
  assert.match(res.body.message, /Title is required/);
});

test('rejects an invalid id', async () => {
  const res = await request(server).delete('/api/incidents/abc');
  assert.equal(res.status, 400);
});

test('rejects malformed JSON', async () => {
  const res = await request(server).post('/api/incidents').type('json').send('{bad');
  assert.equal(res.status, 400);
});

test('returns 404 for unknown routes', async () => {
  const res = await request(server).get('/nope');
  assert.equal(res.status, 404);
});
