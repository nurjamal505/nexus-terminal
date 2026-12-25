import { FileSystem } from './filesystem.js';
import { execute, HELP } from './commands.js';
import { History, complete } from './terminal.js';
import { uptime } from './utils.js';

const $ = (id) => document.getElementById(id);
const el = (tag, text = '', cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });
// Storage can be blocked or corrupted, so every access is guarded.
const load = (key) => { try { const v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; } catch { return []; } };
const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* memory only */ } };

const fs = new FileSystem();
const history = new History(load('nexus-history'));
const found = new Set(load('nexus-found'));
const open = new Set(['/', '/home', '/home/visitor']);
const started = Date.now();
let executed = 0;

const input = $('input'), output = $('output');
function print(text, cls = '') {
  output.append(el('div', text, `line ${cls}`));
  while (output.childElementCount > 500) output.firstChild.remove();
  output.scrollTop = output.scrollHeight;
}
function unlock(name) {
  if (found.has(name)) return;
  found.add(name); save('nexus-found', [...found]);
  print(`Discovery unlocked: ${name}`, 'ok');
}
function show(path) {
  $('preview-name').textContent = path;
  $('preview-text').textContent = fs.read(path) || '(empty file)';
}
function branch(name, node, path) {
  if (node.type === 'file') {
    const b = el('button', `📄 ${name}`, 'file');
    b.onclick = () => show(path);
    return b;
  }
  const d = el('details');
  d.open = open.has(path);
  d.append(el('summary', `📁 ${name}`, path === fs.cwd ? 'current' : ''));
  d.ontoggle = () => d.open ? open.add(path) : open.delete(path);
  for (const [n, child] of fs.list(path)) d.append(branch(n, child, `${path === '/' ? '' : path}/${n}`));
  // Hidden folders appear in the explorer only while you are inside them.
  for (const [n, child] of node.children) {
    const hidden = `${path === '/' ? '' : path}/${n}`;
    if (n.startsWith('.') && child.type === 'dir' && `${fs.cwd}/`.startsWith(`${hidden}/`)) d.append(branch(n, child, hidden));
  }
  return d;
}
function refresh() {
  $('tree').replaceChildren(branch('/', fs.root, '/'));
  $('cwd').textContent = $('stat-dir').textContent = fs.cwd;
  $('prompt').textContent = `visitor@nexus:${fs.cwd}$`;
  $('stat-cmd').textContent = executed;
  $('stat-files').textContent = fs.created;
  $('stat-found').textContent = `${found.size}/4`;
}
function run(cmd) {
  print(`${$('prompt').textContent} ${cmd}`, 'echo');
  if (cmd.trim()) { executed++; history.add(cmd); save('nexus-history', history.items); }
  for (const l of execute(cmd, { fs, history: history.items, unlock })) {
    if (l.clear) output.replaceChildren(); else print(l.text, l.cls);
  }
  // Open every folder on the way to the current directory.
  let path = '';
  for (const part of fs.cwd.split('/').filter(Boolean)) open.add(path += `/${part}`);
  refresh();
  input.focus({ preventScroll: true });
}

input.addEventListener('keydown', (e) => {
  if (e.isComposing) return;
  if (e.key === 'Enter') { const v = input.value; input.value = ''; run(v); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); input.value = history.up(input.value); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); input.value = history.down(input.value); }
  else if (e.ctrlKey && e.key.toLowerCase() === 'l') { e.preventDefault(); output.replaceChildren(); }
  else if (e.key === 'Tab' && !e.shiftKey && input.value) {
    e.preventDefault();
    const { value, matches } = complete(input.value, fs);
    input.value = value;
    if (matches.length > 1) print(matches.join('  '), 'dir');
  }
});
$('clear').onclick = () => { output.replaceChildren(); input.focus(); };
for (const cmd of ['help', 'ls', 'tree', 'neofetch', 'fortune', 'coffee', 'quest', 'hack']) {
  const b = el('button', cmd); b.onclick = () => run(cmd); $('quick').append(b);
}
for (const [n, d] of Object.entries(HELP)) $('reference').append(el('dt', n), el('dd', d));
const tick = () => { $('clock').textContent = new Date().toLocaleString(); $('uptime').textContent = uptime(Date.now() - started); };
setInterval(tick, 1000); tick();
refresh();
['Booting NEXUS kernel... ok', 'Mounting virtual file system... ok', 'Welcome, visitor. Type help to begin.'].forEach(t => print(t, 'ok'));
input.focus({ preventScroll: true });
