import test from 'node:test';
import assert from 'node:assert/strict';
import { errorHandler } from '../src/middleware/error-handler.js';

test('logs a Supabase cause object without exposing it in the API response', () => {
  const logged = [];
  const originalError = console.error;
  const error = new Error('The enquiry could not be saved.');
  error.code = '42501';
  error.cause = {
    code: '42501',
    message: 'permission denied for table project_enquiries',
  };
  const response = {
    statusCode: undefined,
    body: undefined,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  console.error = (...args) => logged.push(args);
  try {
    errorHandler(error, { method: 'POST', path: '/api/enquiries' }, response, () => {});
  } finally {
    console.error = originalError;
  }

  assert.equal(response.statusCode, 500);
  assert.deepEqual(response.body, {
    message: 'The server returned an error.',
    code: '42501',
  });
  assert.equal(logged[0][1].cause, 'permission denied for table project_enquiries');
});
