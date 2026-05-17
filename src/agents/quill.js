import { readFileSync, existsSync } from 'fs';
import { getProvider } from '../providers/index.js';
import { getAgentProvider } from '../config.js';
import { writeOutput, printGenerated } from '../core/output-writer.js';
import { t } from '../core/i18n.js';
import chalk from 'chalk';
import ora from 'ora';
import { join } from 'path';

export async function run(type, options = {}) {
  const agentName = 'quill';
  const providerName = getAgentProvider(agentName, options.provider);
  const color = t(`${agentName}.color`, 'yellow');
  const c = chalk[color] || chalk.hex(color) || chalk.yellow;
  const spinner = ora({ text: c(`[${t(`${agentName}.name`, 'Quill')}] Schreibe ${type}...`), color }).start();

  try {
    const promptPath = (await import('../core/plugin-registry.js')).getAgent(agentName)?.promptPath;
    let systemPrompt = '';
    if (promptPath && existsSync(promptPath)) {
      systemPrompt = readFileSync(promptPath, 'utf-8');
    }

    let imageHint = '';
    if (options.image && existsSync(options.image)) {
      imageHint = `Beschreibe dieses Bild: ${options.image}\n`;
      try {
        const { readFileSync } = await import('fs');
        const base64 = readFileSync(options.image, 'base64');
        imageHint += `[Base64-Data: ${base64.slice(0, 200)}...]`;
      } catch {
        // ignore
      }
    }

    const userPrompt = `Typ: ${type}\n` +
      `Business: ${options.business || ''}\n` +
      `Sprache: ${options.lang || 'de'}\n` +
      `Tone of Voice: ${options.tone || 'professionell'}\n` +
      imageHint;

    const provider = getProvider(providerName);
    const result = await provider.chat(systemPrompt, userPrompt);

    const outDir = options.output || './output/copy';
    const filePath = join(outDir, `${type}.md`);
    writeOutput(filePath, result);

    spinner.succeed(c(`[${t(`${agentName}.name`, 'Quill')}] ${type} fertig.`));
    printGenerated(filePath);
    return filePath;
  } catch (err) {
    spinner.fail(c(`[${t(`${agentName}.name`, 'Quill')}] Fehler: ${err.message}`));
    throw err;
  }
}
