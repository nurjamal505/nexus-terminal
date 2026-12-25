import { parse } from './parser.js';
import { line, clip } from './utils.js';

export const HELP = {
  help: 'List commands', ls: 'List files (-a shows hidden)', cd: 'Change directory', pwd: 'Show current directory',
  cat: 'Show file contents', mkdir: 'Create directories', touch: 'Create empty files', echo: 'Print text',
  clear: 'Clear the screen', history: 'Show command history', neofetch: 'System card', tree: 'Show a directory tree',
  fortune: 'Developer quote', cowsay: 'A cow says your message', coffee: 'Brew coffee', hack: 'Pretend hacking (harmless)',
  date: 'Date and time', quest: 'Riddle game: quest, then quest <answer>'
};
const QUOTES = ['Make it work, then make it clear.', 'A bug is a test you have not written yet.', 'Read the error message twice.'];
const need = (args, usage) => { if (!args.length) throw new Error(`Missing argument. Usage: ${usage}`); };

function tree(node, prefix = '', out = []) {
  const items = [...node.children].filter(([n]) => !n.startsWith('.'));
  items.forEach(([name, child], i) => {
    if (out.length >= 200) return;
    const last = i === items.length - 1;
    out.push(line(`${prefix}${last ? '└── ' : '├── '}${name}${child.type === 'dir' ? '/' : ''}`, child.type === 'dir' ? 'dir' : ''));
    if (child.type === 'dir') tree(child, prefix + (last ? '    ' : '│   '), out);
  });
  return out;
}

const commands = {
  help: () => Object.entries(HELP).map(([n, d]) => line(`${n.padEnd(10)}${d}`)),
  pwd: (_, { fs }) => [line(fs.cwd)],
  ls(args, { fs }) {
    const all = args.includes('-a');
    const paths = args.filter(a => a !== '-a');
    return (paths.length ? paths : ['.']).flatMap(p => fs.list(p, all).map(([n, node]) =>
      node.type === 'dir' ? line(n + '/', 'dir') : line(n)));
  },
  cd(args, { fs }) {
    if (args.length > 1) throw new Error('Too many arguments. Quote names that contain spaces.');
    fs.cd(args[0] === '~' ? undefined : args[0]); return [];
  },
  cat(args, { fs }) { need(args, 'cat <file>'); return args.map(a => line(fs.read(a))); },
  mkdir(args, { fs }) { need(args, 'mkdir <name>'); args.forEach(a => fs.create(a, 'dir')); return []; },
  touch(args, { fs }) { need(args, 'touch <name>'); args.forEach(a => fs.create(a, 'file')); return []; },
  echo: (args) => [line(args.join(' '))],
  clear: () => [{ clear: true }],
  history: (_, { history }) => history.map((h, i) => line(`${String(i + 1).padStart(4)}  ${h}`)),
  tree: (args, { fs }) => {
    const node = fs.get(args[0] ?? '.');
    if (node.type !== 'dir') throw new Error(`${args[0]}: Not a directory`);
    return [line(fs.resolve(args[0]), 'accent'), ...tree(node)];
  },
  neofetch: (_, { fs }) => [line(`  /\\_/\\    visitor@nexus\n ( N X )   OS: NEXUS OS 1.0.0\n  \\___/    Shell: nxsh (virtual)\n           Directory: ${fs.cwd}\n           Storage: browser memory`, 'accent')],
  fortune: () => [line(QUOTES[Math.floor(Math.random() * QUOTES.length)], 'accent')],
  cowsay(args) {
    const msg = (args.join(' ') || 'Moo.').slice(0, 60);
    const bar = '-'.repeat(msg.length + 2);
    return [line(` ${bar}\n< ${msg} >\n ${bar}\n   \\  ^__^\n    \\ (oo)\\_______\n      (__)\\       )\\/\\\n          ||----w |\n          ||     ||`)];
  },
  coffee: () => [line('     ( (\n      ) )\n   ........\n   |      |]\n   \\      /\n    `----\'\nBrewing complete.', 'accent')],
  hack: () => ['Simulation only: no network is used.', '[##--------] scanning pretend mainframe', '[######----] guessing imaginary password', '[##########] ACCESS GRANTED to absolutely nothing'].map(t => line(t, 'ok')),
  date: () => [line(new Date().toString())],
  quest(args, ctx) {
    if (!args.length) return [line('Riddle: I have a root but no leaves you can rake, and branches called folders. What am I?\nAnswer with: quest <word>', 'accent')];
    if (args.join(' ').toLowerCase().includes('tree')) { ctx.unlock('Quest complete'); return [line('Correct.', 'ok')]; }
    return [line('Not quite. Think about one of the commands.')];
  },
  // Secret commands (not listed in help)
  xyzzy: (_, ctx) => { ctx.unlock('Magic word'); return [line('A hollow voice says: "Well explored."', 'ok')]; },
  sudo: (_, ctx) => { ctx.unlock('Nice try'); return [line('visitor is not in the sudoers file. The penguin has been informed.', 'err')]; }
};

export const COMMAND_NAMES = Object.keys(HELP);

export function execute(input, ctx) {
  try {
    const [name, ...args] = parse(input);
    if (name === undefined) return [];
    if (!Object.hasOwn(commands, name)) throw new Error(`${name}: command not found. Type help.`);
    const out = commands[name](args, ctx);
    if (ctx.fs.cwd.endsWith('/.vault')) ctx.unlock('Hidden directory');
    return out.map(l => l.clear ? l : line(clip(l.text), l.cls));
  } catch (error) {
    return [line(error.message, 'err')];
  }
}
