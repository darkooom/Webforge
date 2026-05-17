import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import chalk from 'chalk';

export function ensureDir(dirPath) {
  if (!existsSync(dirPath)) {
    mkdirSync(dirPath, { recursive: true });
  }
}

export function writeOutput(filePath, content) {
  ensureDir(dirname(filePath));
  writeFileSync(filePath, content, 'utf-8');
}

export function printGenerated(paths) {
  if (!Array.isArray(paths)) paths = [paths];
  for (const p of paths) {
    console.log(chalk.green('✓ Generated:'), p);
  }
}

export function parseFileBlocks(text) {
  const files = {};
  const regex = /===\s*DATEI:\s*(.+?)\s*===([\s\S]*?)(?=\n===\s*DATEI:|\n===\s*FILE:|$)/gi;
  let match;
  while ((match = regex.exec(text)) !== null) {
    const filename = match[1].trim();
    let content = match[2].trim();
    if (content.startsWith('```')) {
      content = content.replace(/^```[\w]*\n?/, '').replace(/\n?```$/, '');
    }
    files[filename] = content;
  }
  return files;
}
