import fetch from 'node-fetch';
import * as cheerio from 'cheerio';
import { getProvider } from '../providers/index.js';
import { getAgentProvider } from '../config.js';
import { writeOutput, printGenerated } from '../core/output-writer.js';
import { t } from '../core/i18n.js';
import chalk from 'chalk';
import ora from 'ora';

export async function run(url, options = {}) {
  const agentName = 'scout';
  const providerName = getAgentProvider(agentName, options.provider);
  const color = t(`${agentName}.color`, 'cyan');
  const c = chalk[color] || chalk.hex(color) || chalk.cyan;
  const spinner = ora({ text: c(`[${t(`${agentName}.name`, 'Scout')}] Fetching ${url}...`), color }).start();

  try {
    const res = await fetch(url, { timeout: 15000 });
    const html = await res.text();
    const $ = cheerio.load(html);

    const title = $('title').text();
    const metaDesc = $('meta[name="description"]').attr('content') || '';
    const h1s = $('h1').map((i, el) => $(el).text().trim()).get();
    const h2s = $('h2').map((i, el) => $(el).text().trim()).get();
    const imgs = $('img').map((i, el) => ({ src: $(el).attr('src'), alt: $(el).attr('alt') })).get();
    const ogTags = {};
    $('meta[property^="og:"]').each((i, el) => {
      ogTags[$(el).attr('property')] = $(el).attr('content');
    });

    spinner.text = c(`[${t(`${agentName}.name`, 'Scout')}] Analysiere mit ${providerName}...`);

    const promptPath = (await import('../core/plugin-registry.js')).getAgent(agentName)?.promptPath;
    const { readFileSync, existsSync } = await import('fs');
    let systemPrompt = '';
    if (promptPath && existsSync(promptPath)) {
      systemPrompt = readFileSync(promptPath, 'utf-8');
    }

    const userPrompt = `URL: ${url}\n\n` +
      `Titel: ${title}\n` +
      `Meta Description: ${metaDesc}\n\n` +
      `H1:\n${h1s.join('\n')}\n\n` +
      `H2:\n${h2s.join('\n')}\n\n` +
      `Bilder (Alt-Texte):\n${imgs.map(i => `- ${i.src}: ${i.alt || '(fehlt)'}`).join('\n')}\n\n` +
      `OG Tags: ${JSON.stringify(ogTags, null, 2)}`;

    const provider = getProvider(providerName);
    const result = await provider.chat(systemPrompt, userPrompt);

    const outDir = options.output || './output';
    const date = new Date().toISOString().split('T')[0];
    const filePath = `${outDir}/audit-${date}.md`;
    writeOutput(filePath, result);

    spinner.succeed(c(`[${t(`${agentName}.name`, 'Scout')}] Audit fertig.`));
    printGenerated(filePath);
    return filePath;
  } catch (err) {
    spinner.fail(c(`[${t(`${agentName}.name`, 'Scout')}] Fehler: ${err.message}`));
    throw err;
  }
}
