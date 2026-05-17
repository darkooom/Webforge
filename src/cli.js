import { Command } from 'commander';
import { getConfig } from './config.js';
import { setLanguage, t } from './core/i18n.js';
import { listAgents, getAgent } from './core/plugin-registry.js';
import chalk from 'chalk';
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

function loadPrompt(agentName) {
  const p = join(__dirname, '..', 'prompts', `${agentName}.md`);
  if (existsSync(p)) return readFileSync(p, 'utf-8');
  const agent = getAgent(agentName);
  return agent?.prompt || '';
}

function getAgentColor(name) {
  const color = t(`${name}.color`, 'white');
  return chalk[color] || chalk.hex(color) || chalk.white;
}

const program = new Command();

program
  .name('webforge')
  .description('AI-powered CLI for web designers — multi-agent, provider-agnostic')
  .version('0.1.0')
  .option('--lang <lang>', 'Set language (de, en)', (val) => { setLanguage(val); return val; });

// Config command
program
  .command('config')
  .description('Manage Webforge configuration')
  .argument('<action>', 'Action: set, show')
  .argument('[key]', 'Config key (e.g. provider, agents.scout)')
  .argument('[value]', 'Config value')
  .action((action, key, value) => {
    if (action === 'show') {
      const config = getConfig();
      console.log(chalk.bold('Current config:'));
      console.log(JSON.stringify(config, null, 2));
    } else if (action === 'set') {
      if (!key || value === undefined) {
        console.error(chalk.red('Usage: webforge config set <key> <value>'));
        process.exit(1);
      }
      let parsedValue = value;
      try { parsedValue = JSON.parse(value); } catch {}
      setConfig(key, parsedValue);
      console.log(chalk.green(`Config updated: ${key} = ${JSON.stringify(parsedValue)}`));
    } else {
      console.error(chalk.red(`Unknown config action: ${action}`));
      process.exit(1);
    }
  });

// Audit command
program
  .command('audit')
  .description('Run the Scout agent to audit a website')
  .argument('<url>', 'URL to audit')
  .option('--provider <provider>', 'Override AI provider')
  .option('--output <dir>', 'Output directory', './output')
  .action(async (url, options) => {
    const { run } = await import('./agents/scout.js');
    await run(url, options);
  });

// Meta command
program
  .command('meta')
  .description('Run the Lumen agent to generate SEO metadata')
  .argument('<url>', 'Target URL')
  .option('--provider <provider>', 'Override AI provider')
  .option('--lang <lang>', 'Language', 'de')
  .option('--business <type>', 'Business type')
  .option('--output <dir>', 'Output directory', './output/seo')
  .action(async (url, options) => {
    const { run } = await import('./agents/lumen.js');
    await run(url, options);
  });

// Generate command
program
  .command('generate')
  .description('Run the Forge agent to generate a UI component')
  .argument('<type>', 'Component type (e.g. hero, navbar, footer)')
  .option('--provider <provider>', 'Override AI provider')
  .option('--tokens <path>', 'Path to brand tokens JSON')
  .option('--output <dir>', 'Output directory')
  .action(async (type, options) => {
    const { run } = await import('./agents/forge.js');
    await run(type, options);
  });

// Copy command
program
  .command('copy')
  .description('Run the Quill agent to generate copy')
  .argument('<type>', 'Copy type (e.g. headline, about, alt)')
  .option('--provider <provider>', 'Override AI provider')
  .option('--business <name>', 'Business name')
  .option('--lang <lang>', 'Language', 'de')
  .option('--tone <tone>', 'Tone of voice')
  .option('--image <path>', 'Image path (for alt text)')
  .option('--output <dir>', 'Output directory', './output/copy')
  .action(async (type, options) => {
    const { run } = await import('./agents/quill.js');
    await run(type, options);
  });

// Run command (free mode)
program
  .command('run')
  .description('Free mode — let Webforge choose the best agent for your prompt')
  .argument('<prompt>', 'Your prompt')
  .option('--provider <provider>', 'Override AI provider')
  .option('--lang <lang>', 'Language', 'de')
  .action(async (promptText, options) => {
    const providerName = options.provider || getConfig().defaultProvider;
    const { getProvider } = await import('./providers/index.js');
    const provider = getProvider(providerName);
    const systemPrompt = `Du bist Webforge, ein multi-agent CLI-Tool. Wähle basierend auf dem Prompt den passenden Agenten aus: scout (Audit), lumen (SEO), forge (Code), quill (Text).\nAntworte mit dem Namen des Agenten und einer kurzen Begründung.`;
    const result = await provider.chat(systemPrompt, promptText);
    console.log(chalk.bold('Gewählter Agent:'));
    console.log(result);
  });

// Dynamic agent commands (Convention-based)
for (const agentName of listAgents()) {
  if (['scout', 'lumen', 'forge', 'quill'].includes(agentName)) continue;
  const c = getAgentColor(agentName);
  program
    .command(agentName)
    .description(`${c(t(`${agentName}.description`, `Run the ${agentName} agent`))}`)
    .argument('<args...>', 'Arguments')
    .option('--provider <provider>', 'Override AI provider')
    .action(async (args, options) => {
      const agent = getAgent(agentName);
      if (!agent) {
        console.error(chalk.red(`Agent ${agentName} not found.`));
        process.exit(1);
      }
      if (agent.external) {
        console.log(c(`Running external agent: ${agentName}`));
        return;
      }
      const mod = await import(agent.modulePath);
      if (mod.run) {
        await mod.run(args.join(' '), options);
      } else {
        console.error(chalk.red(`Agent ${agentName} does not export a run function.`));
      }
    });
}

export async function registerCommands() {
  await program.parseAsync(process.argv);
}
