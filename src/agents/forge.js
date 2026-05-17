import { readFileSync, existsSync } from 'fs';
import { getProvider } from '../providers/index.js';
import { getAgentProvider } from '../config.js';
import { writeOutput, printGenerated } from '../core/output-writer.js';
import { t } from '../core/i18n.js';
import chalk from 'chalk';
import ora from 'ora';
import { join } from 'path';

export async function run(type, options = {}) {
  const agentName = 'forge';
  const providerName = getAgentProvider(agentName, options.provider);
  const color = t(`${agentName}.color`, 'orange');
  const c = chalk[color] || chalk.hex(color) || chalk.hex('#FF6B35');
  const spinner = ora({ text: c(`[${t(`${agentName}.name`, 'Forge')}] Generiere ${type}...`), color }).start();

  try {
    const promptPath = (await import('../core/plugin-registry.js')).getAgent(agentName)?.promptPath;
    let systemPrompt = '';
    if (promptPath && existsSync(promptPath)) {
      systemPrompt = readFileSync(promptPath, 'utf-8');
    }

    let brandTokens = '';
    if (options.tokens && existsSync(options.tokens)) {
      brandTokens = readFileSync(options.tokens, 'utf-8');
    }

    const userPrompt = `Generiere eine ${type}-Komponente.\n` +
      (brandTokens ? `Design-Tokens:\n${brandTokens}\n\n` : '');

    const provider = getProvider(providerName);
    const result = await provider.chat(systemPrompt, userPrompt);

    const outDir = options.output || `./output/components/${type}`;
    const generated = [];

    const htmlMatch = result.match(/```html\n?([\s\S]*?)\n?```/);
    const cssMatch = result.match(/```css\n?([\s\S]*?)\n?```/);
    const jsMatch = result.match(/```js\n?([\s\S]*?)\n?```/);

    if (htmlMatch) {
      const p = join(outDir, `${type}.html`);
      writeOutput(p, htmlMatch[1].trim());
      generated.push(p);
    }
    if (cssMatch) {
      const p = join(outDir, `${type}.css`);
      writeOutput(p, cssMatch[1].trim());
      generated.push(p);
    }
    if (jsMatch) {
      const p = join(outDir, `${type}.js`);
      writeOutput(p, jsMatch[1].trim());
      generated.push(p);
    }

    if (generated.length === 0) {
      const p = join(outDir, `${type}.md`);
      writeOutput(p, result);
      generated.push(p);
    }

    spinner.succeed(c(`[${t(`${agentName}.name`, 'Forge')}] ${type} fertig.`));
    printGenerated(generated);
    return generated;
  } catch (err) {
    spinner.fail(c(`[${t(`${agentName}.name`, 'Forge')}] Fehler: ${err.message}`));
    throw err;
  }
}
