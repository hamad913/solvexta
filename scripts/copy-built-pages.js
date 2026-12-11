// Moves Vite's page build output into clean public routes.
import { cpSync, rmSync, readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const frontendDirectory = resolve(import.meta.dirname, '../frontend');
const generatedPagesDirectory = resolve(frontendDirectory, 'dist/src/pages');
const outputDirectory = resolve(frontendDirectory, 'dist');

if (existsSync(generatedPagesDirectory)) {
  cpSync(generatedPagesDirectory, outputDirectory, { recursive: true });
  rmSync(resolve(outputDirectory, 'src'), { recursive: true, force: true });
}
