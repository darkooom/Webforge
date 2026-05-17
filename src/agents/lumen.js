import fetch from 'node-fetch';
import * as cheerio from 'cheerio';
import { getProvider } from '../providers/index.js';
import { getAgentProvider } from '../config.js';
import { writeOutput, printGenerated, parseFileBlocks } from '../core/output-writer.js';
import { t } from '../core/i18n.js';
import chalk from 'chalk';
import ora from 'ora';
import { join } from 'path';

export async function run(url, options = {}) {
  const agentName = 'lumen';
  const providerName = getAgentProvider(agentName, options.provider);
  const color = t(`${agentName}.color`, 'magenta');
  const c = chalk[color] || chalk.hex(color) || chalk.magenta;
  const spinner = ora({ text: c(`[${t(`${agentName}.name`, 'Lumen')}] Analysiere ${url}...`), color }).start();

  try {
    const res = await fetch(url, { timeout: 15000 });
    const html = await res.text();
    const $ = cheerio.load(html);
    const existingTitle = $('title').text();
    const existingMeta = $('meta[name="description"]').attr('content') || '';

    spinner.text = c(`[${t(`${agentName}.name`, 'Lumen')}] Generiere SEO-Paket mit ${providerName}...`);

    const { readFileSync, existsSync } = await import('fs');
    const promptPath = (await import('../core/plugin-registry.js')).getAgent(agentName)?.promptPath;
    let systemPrompt = '';
    if (promptPath && existsSync(promptPath)) {
      systemPrompt = readFileSync(promptPath, 'utf-8');
    }

    const userPrompt = `URL: ${url}\n` +
      `Sprache: ${options.lang || 'de'}\n` +
      `Business-Typ: ${options.business || 'Unbekannt'}\n` +
      `Bestehender Titel: ${existingTitle}\n` +
      `Bestehende Meta-Description: ${existingMeta}\n\n` +
      `Generiere alle angeforderten Dateien. Beginne jede Datei mit "=== DATEI: dateiname.ext ===".`;

    const provider = getProvider(providerName);
    const result = await provider.chat(systemPrompt, userPrompt);

    const outDir = options.output || './output/seo';
    const files = parseFileBlocks(result);
    const generated = [];
    if (Object.keys(files).length === 0) {
      const fallbackPath = join(outDir, 'seo-report.md');
      writeOutput(fallbackPath, result);
      generated.push(fallbackPath);
    } else {
      for (const [filename, content] of Object.entries(files)) {
        const filePath = join(outDir, filename);
        writeOutput(filePath, content);
        generated.push(filePath);
      }
    }

    spinner.succeed(c(`[${t(`${agentName}.name`, 'Lumen')}] SEO-Paket fertig.`));
    printGenerated(generated);
    return generated;
  } catch (err) {
    spinner.fail(c(`[${t(`${agentName}.name`, 'Lumen')}] Fehler: ${err.message}`));
    throw err;
  }
}
