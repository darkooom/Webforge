import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { homedir } from 'os';
import { join, dirname } from 'path';

const GLOBAL_CONFIG_DIR = join(homedir(), '.webforge');
const GLOBAL_CONFIG_PATH = join(GLOBAL_CONFIG_DIR, 'config.json');
const LOCAL_CONFIG_PATH = join(process.cwd(), 'webforge.config.json');

const defaults = {
  defaultProvider: 'claude',
  defaultLang: 'de',
  agents: {
    scout: 'ollama',
    forge: 'claude',
    lumen: 'claude',
    quill: 'gemini'
  },
  ollama: {
    model: 'llama3.2',
    host: 'http://localhost:11434'
  }
};

function loadJson(path) {
  if (!existsSync(path)) return {};
  try {
    return JSON.parse(readFileSync(path, 'utf-8'));
  } catch {
    return {};
  }
}

function deepMerge(target, source) {
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      target[key] = target[key] || {};
      deepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

export function getConfig() {
  let config = { ...defaults };
  config = deepMerge(config, loadJson(GLOBAL_CONFIG_PATH));
  config = deepMerge(config, loadJson(LOCAL_CONFIG_PATH));
  return config;
}

export function setConfig(key, value) {
  if (!existsSync(GLOBAL_CONFIG_DIR)) {
    mkdirSync(GLOBAL_CONFIG_DIR, { recursive: true });
  }
  let config = loadJson(GLOBAL_CONFIG_PATH);
  const parts = key.split('.');
  let current = config;
  for (let i = 0; i < parts.length - 1; i++) {
    current[parts[i]] = current[parts[i]] || {};
    current = current[parts[i]];
  }
  current[parts[parts.length - 1]] = value;
  writeFileSync(GLOBAL_CONFIG_PATH, JSON.stringify(config, null, 2), 'utf-8');
}

export function getAgentProvider(agentName, override) {
  if (override) return override;
  const config = getConfig();
  return config.agents?.[agentName] || config.defaultProvider;
}

export function getGlobalConfigPath() {
  return GLOBAL_CONFIG_PATH;
}
