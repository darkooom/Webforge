import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const localesDir = join(__dirname, '..', '..', 'locales');

const loadedLocales = new Map();
let currentLang = 'de';
let fallbackLang = 'en';

export function setLanguage(lang) {
  currentLang = lang;
}

export function getLanguage() {
  return currentLang;
}

function loadLocale(lang) {
  if (loadedLocales.has(lang)) return loadedLocales.get(lang);
  const path = join(localesDir, `${lang}.json`);
  if (!existsSync(path)) return {};
  const data = JSON.parse(readFileSync(path, 'utf-8'));
  loadedLocales.set(lang, data);
  return data;
}

export function t(key, defaultValue = '') {
  const parts = key.split('.');
  let current = loadLocale(currentLang);
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = current[part];
    } else {
      current = undefined;
      break;
    }
  }
  if (current !== undefined) return current;

  current = loadLocale(fallbackLang);
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = current[part];
    } else {
      current = undefined;
      break;
    }
  }
  return current !== undefined ? current : defaultValue;
}
