import * as claude from './claude.js';
import * as openai from './openai.js';
import * as ollama from './ollama.js';
import * as gemini from './gemini.js';

const providers = {
  claude,
  openai,
  ollama,
  gemini
};

export function getProvider(name) {
  const p = providers[name];
  if (!p) throw new Error(`Unknown provider: ${name}. Supported: ${Object.keys(providers).join(', ')}`);
  return p;
}

export function listProviders() {
  return Object.keys(providers);
}
