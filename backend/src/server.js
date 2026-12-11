// Starts the HTTP server.
import { app } from './app.js';
import { env } from './config/env.js';

app.listen(env.port, () => {
  process.stdout.write(`SOLVEXTA API listening on http://localhost:${env.port}\n`);
});
