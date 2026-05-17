#!/usr/bin/env node
import { bootstrap } from '../src/core/bootstrap.js';
import { registerCommands } from '../src/cli.js';
import { startRepl } from '../src/repl.js';

await bootstrap();

const args = process.argv.slice(2);

if (args.length === 0) {
  await startRepl();
} else {
  await registerCommands();
}
