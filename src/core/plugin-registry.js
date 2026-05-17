import { readdirSync, existsSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const agentsDir = join(__dirname, '..', 'agents');
const promptsDir = join(__dirname, '..', '..', 'prompts');

const registeredAgents = new Map();
const registeredLocales = new Map();

export function discoverAgents() {
  if (!existsSync(agentsDir)) return;
  const files = readdirSync(agentsDir).filter(f => f.endsWith('.js'));
  for (const file of files) {
    const name = file.replace('.js', '');
    const promptPath = join(promptsDir, `${name}.md`);
    const prompt = existsSync(promptPath) ? readFileSync(promptPath, 'utf-8') : '';
    registeredAgents.set(name, { modulePath: join(agentsDir, file), promptPath, prompt });
  }
}

export function getAgent(name) {
  return registeredAgents.get(name);
}

export function listAgents() {
  return Array.from(registeredAgents.keys());
}

export function registerLocale(lang, data) {
  registeredLocales.set(lang, data);
}

export function getLocale(lang) {
  return registeredLocales.get(lang);
}

export function loadExternalPlugins() {
  try {
    const cwd = process.cwd();
    const nodeModules = join(cwd, 'node_modules');
    if (!existsSync(nodeModules)) return;
    const pkgs = readdirSync(nodeModules);
    for (const pkg of pkgs) {
      const pkgJsonPath = join(nodeModules, pkg, 'package.json');
      if (!existsSync(pkgJsonPath)) continue;
      const pkgJson = JSON.parse(readFileSync(pkgJsonPath, 'utf-8'));
      if (pkgJson.webforge) {
        const entry = join(nodeModules, pkg, pkgJson.webforge.entry || 'index.js');
        if (existsSync(entry)) {
          import(entry).then(mod => {
            if (mod.default && typeof mod.default.register === 'function') {
              mod.default.register({
                registerAgent: (name, opts) => {
                  registeredAgents.set(name, { ...opts, external: true });
                },
                registerLocale: (lang, opts) => {
                  if (opts.translations) registerLocale(lang, opts.translations);
                },
                registerCommand: () => {}
              });
            }
          }).catch(() => {});
        }
      }
    }
  } catch {
    // ignore plugin loading errors
  }
}
