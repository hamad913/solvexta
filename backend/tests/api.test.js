// Tests the public API health and shared enquiry validation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../src/app.js';
import { env } from '../src/config/env.js';
import { articleSubmissionSchema } from '../../shared/schemas/article-submission.schema.js';

async function startServer() {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => resolve(server));
  });
}

test('health endpoint returns ok', async () => {
  const server = await startServer();
  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
  await new Promise((resolve) => server.close(resolve));
});

test('content security policy allows the configured Supabase origin', async () => {
  const server = await startServer();
  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/health`);
  const policy = response.headers.get('content-security-policy');
  const connectDirective = policy.split(';').map((directive) => directive.trim()).find((directive) => directive.startsWith('connect-src '));
  assert.ok(connectDirective.includes("'self'"));
  if (env.supabaseUrl) assert.ok(connectDirective.includes(new URL(env.supabaseUrl).origin));
  assert.ok(!connectDirective.includes('*'));
  await new Promise((resolve) => server.close(resolve));
});

test('enquiry endpoint rejects invalid payload', async () => {
  const server = await startServer();
  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ selectedServiceIds: [] }),
  });
  assert.equal(response.status, 422);
  await new Promise((resolve) => server.close(resolve));
});

test('article submission endpoint rejects invalid content before persistence', async () => {
  const server = await startServer();
  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/articles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ authorName: 'A', title: 'Too short' }),
  });
  assert.equal(response.status, 422);
  await new Promise((resolve) => server.close(resolve));
});

test('article submissions require consent and a substantive article', () => {
  const validArticle = {
    authorName: 'Taylor Writer',
    authorEmail: 'taylor@example.com',
    title: 'A considered approach to useful automation',
    summary: 'A practical look at how teams can reduce repetitive work and make more room for thoughtful improvements.',
    body: 'A useful article needs enough detail to help readers understand the problem and consider a practical next step. '.repeat(4),
    publicationConsent: true,
  };
  assert.equal(articleSubmissionSchema.safeParse(validArticle).success, true);
  assert.equal(articleSubmissionSchema.safeParse({ ...validArticle, publicationConsent: false }).success, false);
  assert.equal(articleSubmissionSchema.safeParse({ ...validArticle, body: 'Not enough content' }).success, false);
});

test('article submission honeypot rejects automated submissions', async () => {
  const server = await startServer();
  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/articles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ website: 'https://spam.example' }),
  });
  assert.equal(response.status, 400);
  await new Promise((resolve) => server.close(resolve));
});

test('admin queues require administrator authentication', async () => {
  const server = await startServer();
  const address = server.address();
  const [articlesResponse, contactsResponse] = await Promise.all([
    fetch(`http://127.0.0.1:${address.port}/api/admin/articles`),
    fetch(`http://127.0.0.1:${address.port}/api/admin/contacts`),
  ]);
  assert.equal(articlesResponse.status, 401);
  assert.equal(contactsResponse.status, 401);
  assert.deepEqual(await contactsResponse.json(), {
    message: 'Authentication required.',
    code: 'AUTHENTICATION_REQUIRED',
  });
  await new Promise((resolve) => server.close(resolve));
});

test('admin API allows the local Vite origin used by the dev server', async () => {
  const server = await startServer();
  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/health`, {
    headers: { Origin: 'http://127.0.0.1:5173' },
  });
  assert.equal(response.headers.get('access-control-allow-origin'), 'http://127.0.0.1:5173');
  await new Promise((resolve) => server.close(resolve));
});
