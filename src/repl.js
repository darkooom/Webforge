import readline from 'readline';
import chalk from 'chalk';
import { t } from './core/i18n.js';
import { getConfig } from './config.js';
import { getProvider } from './providers/index.js';
import {
  printWelcome,
  printAgentStart,
  printMessage,
  printTip,
  printStatusBar,
  printSuccess,
  printError,
  printDivider,
  drawBox,
  promptStyle,
  startTips,
  stopTips,
} from './ui.js';

const AGENT_COMMANDS = {
  scout: {
    keywords: ['audit', 'check', 'prüf', 'analys', 'accessibility', 'a11y', 'seo check', 'review'],
    fn: async (input, providerName) => {
      const url = extractUrl(input);
      if (!url) {
        printError('Keine URL erkannt. Beispiel: "audit https://example.com"');
        return;
      }
      const { run } = await import('./agents/scout.js');
      await run(url, { provider: providerName, output: './output' });
    }
  },
  lumen: {
    keywords: ['meta', 'seo', 'sitemap', 'schema', 'robots', 'search engine', 'google'],
    fn: async (input, providerName) => {
      const url = extractUrl(input);
      if (!url) {
        printError('Keine URL erkannt. Beispiel: "seo für https://example.com"');
        return;
      }
      const { run } = await import('./agents/lumen.js');
      await run(url, { provider: providerName, lang: 'de', output: './output/seo' });
    }
  },
  forge: {
    keywords: ['generate', 'gen', 'erstell', 'bau', 'code', 'component', 'komponente', 'html', 'css', 'hero', 'navbar', 'footer', 'button', 'card', 'section'],
    fn: async (input, providerName) => {
      const type = extractComponentType(input);
      if (!type) {
        printError('Keine Komponente erkannt. Beispiel: "generate hero" oder "erstell mir einen Navbar"');
        return;
      }
      const { run } = await import('./agents/forge.js');
      await run(type, { provider: providerName, output: `./output/components/${type}` });
    }
  },
  quill: {
    keywords: ['copy', 'text', 'schreib', 'headline', 'überschrift', 'about', 'beschreibung', 'alt text', 'werbetext'],
    fn: async (input, providerName) => {
      const type = extractCopyType(input) || 'headline';
      const { run } = await import('./agents/quill.js');
      await run(type, { provider: providerName, lang: 'de', output: './output/copy' });
    }
  }
};

function extractUrl(input) {
  const match = input.match(/https?:\/\/[^\s]+/i);
  return match ? match[0] : null;
}

function extractComponentType(input) {
  const types = ['hero', 'navbar', 'footer', 'button', 'card', 'section', 'header', 'modal', 'form', 'gallery'];
  const lower = input.toLowerCase();
  for (const t of types) {
    if (lower.includes(t)) return t;
  }
  const match = lower.match(/(?:generat|erstell|bau|code).+?([a-z]+)/);
  return match ? match[1] : null;
}

function extractCopyType(input) {
  const types = ['headline', 'about', 'alt', 'cta', 'description', 'slogan'];
  const lower = input.toLowerCase();
  for (const t of types) {
    if (lower.includes(t)) return t;
  }
  return null;
}

function detectAgent(input) {
  const lower = input.toLowerCase();
  for (const [agent, data] of Object.entries(AGENT_COMMANDS)) {
    for (const kw of data.keywords) {
      if (lower.includes(kw.toLowerCase())) return agent;
    }
  }
  return null;
}

async function askOrchestrator(input, providerName) {
  try {
    const systemPrompt = `Du bist der Webforge-Orchestrator. Ein Nutzer hat folgende Anfrage: "${input}"

Wähle den passenden Agenten aus: scout (audit/website-check), lumen (seo/meta), forge (code/component), quill (text/copy).
Antworte NUR mit einem JSON-Objekt:
{"agent": "NAME", "reason": "KURZE BEGRÜNDUNG"}
`;
    const provider = getProvider(providerName);
    const result = await provider.chat(systemPrompt, input);
    const jsonMatch = result.match(/\{[^}]+\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return parsed.agent;
    }
  } catch (err) {
    // Fallback to manual selection
  }
  return null;
}

async function manualSelect() {
  const { default: inquirer } = await import('inquirer');
  const answers = await inquirer.prompt([{
    type: 'list',
    name: 'agent',
    message: 'Welchen Agenten möchtest du nutzen?',
    choices: [
      { name: 'Scout — Website auditen', value: 'scout' },
      { name: 'Forge — Code generieren', value: 'forge' },
      { name: 'Lumen — SEO & Meta', value: 'lumen' },
      { name: 'Quill — Texte schreiben', value: 'quill' },
      { name: 'Abbrechen', value: null }
    ]
  }]);
  return answers.agent;
}

export async function startRepl() {
  printWelcome();
  startTips();

  const config = getConfig();
  printStatusBar(config);

  let isProcessing = false;
  let shouldExit = false;

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: promptStyle()
  });

  async function processLine(line) {
    const input = line.trim();
    if (!input) {
      rl.prompt();
      return;
    }

    if (input === 'exit' || input === 'quit' || input === 'bye') {
      shouldExit = true;
      stopTips();
      rl.close();
      return;
    }

    if (input === 'help' || input === 'hilfe') {
      drawBox('Forgey hilft dir!', [
        'Kommandos:',
        '  audit <url>      – Website auditen (Scout)',
        '  generate <type>  – Komponente bauen (Forge)',
        '  seo <url>        – SEO-Paket generieren (Lumen)',
        '  copy <type>      – Texte schreiben (Quill)',
        '',
        '  tipps            – Zufälligen Tipp anzeigen',
        '  status           – Aktuelle Config anzeigen',
        '  exit / quit      – Beenden',
      ].join('\n'), 'cyan');
      rl.prompt();
      return;
    }

    if (input === 'tipps' || input === 'tipp') {
      printTip();
      rl.prompt();
      return;
    }

    if (input === 'status') {
      const currentConfig = getConfig();
      printMessage('Forgey', `Provider: ${currentConfig.defaultProvider} | Sprache: ${currentConfig.defaultLang || 'de'}`, 'cyan');
      rl.prompt();
      return;
    }

    const providerName = config.defaultProvider;
    let agent = detectAgent(input);

    if (!agent) {
      printMessage('Forgey', 'Ich bin mir nicht sicher welcher Agent passt... Ich frage mal kurz nach! 🔮', '#4ECDC4');
      agent = await askOrchestrator(input, providerName);
      if (!agent) {
        agent = await manualSelect();
        if (!agent) {
          rl.prompt();
          return;
        }
      }
      if (agent) {
        printMessage('Forgey', `Ich denke ${t(`${agent}.name`, agent)} passt am besten! ✨`, '#4ECDC4');
      }
    }

    printDivider();
    printAgentStart(agent);

    try {
      await AGENT_COMMANDS[agent].fn(input, providerName);
      printDivider();
      printMessage('Forgey', 'Fertig! Was gibt\'s als Nächstes? 🎉', '#4ECDC4');
    } catch (err) {
      printDivider();
      printError(err.message);
      printMessage('Forgey', 'Ups, da ist was schiefgelaufen. Versuch es nochmal! 🛠️', '#4ECDC4');
    }

    printStatusBar(config);
    rl.prompt();
  }

  rl.on('line', (line) => {
    if (isProcessing) return;
    isProcessing = true;
    processLine(line).finally(() => {
      isProcessing = false;
    });
  });

  rl.on('close', () => {
    stopTips();
    if (!shouldExit) {
      console.log(chalk.gray('\n👋 Bis bald! Forgey verabschiedet sich. 🔨'));
    } else {
      console.log(chalk.hex('#4ECDC4')('\n🔨 Forgey sagt: "Bis zum nächsten Mal!"'));
    }
    process.exit(0);
  });

  rl.prompt();
}
