// Centralizes safe API error responses.
export function errorHandler(error, request, response, next) {
  void next;
  const status = error.status && error.status >= 400 && error.status < 600 ? error.status : 500;
  const code = typeof error.code === 'string' && /^[A-Z0-9_-]{2,40}$/i.test(error.code)
    ? error.code
    : 'INTERNAL_SERVER_ERROR';
  const cause = error.cause;
  const causeMessage = cause instanceof Error
    ? cause.message
    : cause && typeof cause === 'object' && typeof cause.message === 'string'
      ? cause.message
      : undefined;
  console.error('[api error]', {
    method: request.method,
    path: request.path,
    status,
    code,
    message: error.message,
    cause: causeMessage,
  });
  const message = status >= 500 ? 'The server returned an error.' : error.message;
  response.status(status).json({ message, code });
}
