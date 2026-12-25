import { COMMAND_NAMES } from './commands.js';

// History navigation that keeps the unfinished draft.
export class History {
  constructor(items = []) { this.items = items; this.reset(); }
  reset() { this.index = this.items.length; this.draft = ''; }
  add(cmd) {
    if (cmd.trim() && cmd !== this.items.at(-1)) this.items.push(cmd);
    this.items.splice(0, this.items.length - 100);
    this.reset();
  }
  up(current) {
    if (this.index === this.items.length) this.draft = current;
    if (this.index > 0) this.index--;
    return this.items[this.index] ?? current;
  }
  down(current) {
    if (this.index >= this.items.length) return current;
    this.index++;
    return this.items[this.index] ?? this.draft;
  }
}

export function complete(input, fs) {
  const token = input.match(/(?:"[^"]*|'[^']*|[^\s"']*)$/)[0];
  const head = input.slice(0, input.length - token.length);
  const raw = token.replace(/^["']/, '');
  const cut = raw.lastIndexOf('/') + 1;
  const dir = raw.slice(0, cut), part = raw.slice(cut);
  let names;
  try {
    names = head.trim()
      ? fs.list(dir || '.', part.startsWith('.')).map(([n, node]) => n + (node.type === 'dir' ? '/' : ''))
      : COMMAND_NAMES;
  } catch { return { value: input, matches: [] }; }
  const matches = names.filter(n => n.startsWith(part));
  if (!matches.length) return { value: input, matches };
  let common = matches[0];
  for (const m of matches) while (!m.startsWith(common)) common = common.slice(0, -1);
  let word = dir + common;
  if (/[\s"']/.test(word) || /^["']/.test(token)) {
    word = `"${word.replace(/(["\\])/g, '\\$1')}`;
    if (matches.length === 1 && !common.endsWith('/')) word += '"';
  }
  return { value: head + word, matches };
}
