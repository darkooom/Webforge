import chalk from 'chalk';
import { t } from './core/i18n.js';

const TIPS = [
  'Tipp: Tippe "audit https://example.com" um eine Website zu checken.',
  'Tipp: "generate hero" erstellt eine Hero-Komponente mit HTML/CSS/JS.',
  'Tipp: Nutze --provider ollama für lokale KI ohne API-Key.',
  'Tipp: "seo für https://deine-seite.de" generiert ein SEO-Paket.',
  'Tipp: Füge --lang en hinzu für Englische Ausgaben.',
  'Tipp: Erstelle eine brand.json für konsistente Design-Tokens.',
  'Tipp: "exit" oder "quit" beendet die Session.',
  'Forgey sagt: "Jede Komponente sollte accessible sein! ♿"',
  'Forgey sagt: "Semantic HTML5 rockt! 🚀"',
  'Forgey sagt: "BEM-Klassen sind dein Freund. 🔨"',
  'Forgey sagt: "Teste auf Kontrast! 👁️"',
  'Forgey sagt: "ARIA-Labels nicht vergessen! 🏷️"',
  'Forgey sagt: "Mobile First denken! 📱"',
  'Forgey sagt: "Custom Properties statt Hardcoded Colors! 🎨"',
];

const MASCOT = [
  '         ╭─────────╮',
  '        ╱  ◠‿◠    ╲',
  '       │  ═══════  │',
  '        ╲    │    ╱',
  '         ╰───┴───╯',
  '             │',
  '        ┌────┴────┐',
  '        │  Forgey │',
  '        └─────────┘',
];

const LOGO_LINES = [
  '  ██╗    ██╗███████╗██████╗ ███████╗ ██████╗ ██████╗  ██████╗ ███████╗',
  '  ██║    ██║██╔════╝██╔══██╗██╔════╝██╔═══██╗██╔══██╗██╔════╝ ██╔════╝',
  '  ██║ █╗ ██║█████╗  ██████╔╝█████╗  ██║   ██║██████╔╝██║  ███╗█████╗  ',
  '  ██║███╗██║██╔══╝  ██╔══██╗██╔══╝  ██║   ██║██╔══██╗██║   ██║██╔══╝  ',
  '  ╚███╔███╔╝███████╗██████╔╝██║     ╚██████╔╝██║  ██║╚██████╔╝███████╗',
  '   ╚══╝╚══╝ ╚══════╝╚═════╝ ╚═╝      ╚═════╝ ╚═╝  ╚═╝ ╚═════╝ ╚══════╝',
];

const COLORS = {
  primary: '#FF6B35',
  secondary: '#4ECDC4',
  accent: '#FFE66D',
  dark: '#2D3436',
};

let tipInterval = null;

export function clearScreen() {
  console.clear();
}

export function drawLine(color = 'gray') {
  const c = chalk[color] || chalk.hex(color) || chalk.gray;
  const width = process.stdout.columns || 80;
  console.log(c('─'.repeat(width)));
}

export function drawBox(title, content, color = 'cyan') {
  const c = chalk[color] || chalk.hex(color) || chalk.cyan;
  const lines = content.split('\n');
  const maxWidth = Math.max(title.length + 4, ...lines.map(l => l.length + 2));
  const top = c(`╭─${'─'.repeat(maxWidth)}─╮`);
  const titleLine = c(`│`) + ' ' + chalk.bold(title) + ' '.repeat(maxWidth - title.length - 1) + c('│');
  const sep = c(`├─${'─'.repeat(maxWidth)}─┤`);
  const body = lines.map(l => c('│') + ' ' + l + ' '.repeat(Math.max(0, maxWidth - l.length - 1)) + c('│'));
  const bottom = c(`╰─${'─'.repeat(maxWidth)}─╯`);
  console.log([top, titleLine, sep, ...body, bottom].join('\n'));
}

export function printLogo() {
  console.log('');
  for (const line of LOGO_LINES) {
    console.log(chalk.hex(COLORS.primary)(line));
  }
  console.log('');
}

export function printMascot() {
  for (const line of MASCOT) {
    console.log(chalk.hex(COLORS.secondary)(line));
  }
}

export function printWelcome() {
  clearScreen();
  printLogo();
  console.log(chalk.hex(COLORS.secondary)('           ╭─────────────────────────────────────────╮'));
  console.log(chalk.hex(COLORS.secondary)('          ╱  ◠‿◠                                    ╲'));
  console.log(chalk.hex(COLORS.secondary)('         │  ═══════    Willkommen bei Webforge!     │'));
  console.log(chalk.hex(COLORS.secondary)('          ╲    │      Dein AI-Partner für Webdesign ╱'));
  console.log(chalk.hex(COLORS.secondary)('           ╰───┴───╯────────────────────────────────╯'));
  console.log(chalk.hex(COLORS.secondary)('               │'));
  console.log(chalk.hex(COLORS.secondary)('          ┌────┴────┐'));
  console.log(chalk.hex(COLORS.secondary)('          │ Forgey  │'));
  console.log(chalk.hex(COLORS.secondary)('          └─────────┘'));
  console.log('');
}

export function typewriter(text, color = 'white', delay = 15) {
  return new Promise(resolve => {
    const c = chalk[color] || chalk.hex(color) || chalk.white;
    let i = 0;
    const interval = setInterval(() => {
      process.stdout.write(c(text[i]));
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        process.stdout.write('\n');
        resolve();
      }
    }, delay);
  });
}

export function printMessage(sender, text, color = 'white') {
  const c = chalk[color] || chalk.hex(color) || chalk.white;
  const prefix = sender === 'Forgey' ? chalk.hex(COLORS.secondary)('⚒ Forgey') : chalk.bold(c(sender));
  console.log(`${prefix}: ${text}`);
}

export function printAgentStart(agentName) {
  const color = t(`${agentName}.color`, 'cyan');
  const c = chalk[color] || chalk.hex(color) || chalk.cyan;
  const name = t(`${agentName}.name`, agentName);
  const icon = {
    scout: '🔍',
    forge: '⚒',
    lumen: '💡',
    quill: '📝',
  }[agentName] || '✨';
  console.log('');
  drawBox(`${icon} ${name}`, t(`${agentName}.description`, ''), color);
}

export function printTip() {
  const tip = TIPS[Math.floor(Math.random() * TIPS.length)];
  const c = chalk.hex(COLORS.accent);
  console.log(c(`💡 ${tip}`));
}

export function startTips() {
  if (tipInterval) clearInterval(tipInterval);
  tipInterval = setInterval(() => {
    console.log('');
    printTip();
    console.log('');
  }, 60000);
}

export function stopTips() {
  if (tipInterval) {
    clearInterval(tipInterval);
    tipInterval = null;
  }
}

export function printStatusBar(config) {
  const items = [
    chalk.gray('│'),
    chalk.hex(COLORS.primary)(`Provider: ${config.defaultProvider}`),
    chalk.gray('│'),
    chalk.hex(COLORS.secondary)(`Sprache: ${config.defaultLang || 'de'}`),
    chalk.gray('│'),
    chalk.hex(COLORS.accent)(`help: "hilfe" oder "tipps"`),
    chalk.gray('│'),
  ];
  console.log('');
  console.log(chalk.gray('─'.repeat(process.stdout.columns || 80)));
  console.log('  ' + items.join(' ') + '  ');
  console.log(chalk.gray('─'.repeat(process.stdout.columns || 80)));
}

export function printSuccess(message) {
  console.log(chalk.green(`✓ ${message}`));
}

export function printError(message) {
  console.log(chalk.red(`✗ ${message}`));
}

export function printInfo(message) {
  console.log(chalk.blue(`ℹ ${message}`));
}

export function printDivider() {
  console.log('');
  drawLine('gray');
  console.log('');
}

export function promptStyle() {
  return chalk.bold.hex(COLORS.primary)('webforge ') + chalk.gray('›') + ' ';
}
