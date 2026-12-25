export const HOME = '/home/visitor';
const SEED = {
  home: { visitor: {
    'welcome.txt': 'Welcome to NEXUS OS. Type help to begin, or try quest.',
    'about.txt': 'A virtual terminal that lives entirely in browser memory.',
    projects: { 'project1.txt': 'Project Aurora: build a parser.', 'project2.txt': 'Project Helix: map the file tree.' } } },
  docs: { 'commands.txt': 'Run help for the command list.', 'manual.txt': 'Paths may be absolute (/docs) or relative (../docs).' },
  system: { 'version.txt': 'NEXUS OS 1.0.0', 'status.txt': 'All systems nominal.' },
  secret: { 'classified.txt': 'Some files hide from plain ls. Look closer here.',
    '.vault': { 'key.txt': 'You found the vault. The magic word is xyzzy.' } }
};

export class FileSystem {
  constructor() { this.root = this.#build(SEED); this.cwd = HOME; this.created = 0; }
  // Maps avoid clashes with names such as "__proto__".
  #build(value) {
    if (typeof value === 'string') return { type: 'file', content: value };
    return { type: 'dir', children: new Map(Object.entries(value).map(([k, v]) => [k, this.#build(v)])) };
  }
  // ".." pops a segment; popping at root does nothing, so nothing escapes "/".
  resolve(path = '.') {
    const parts = [];
    for (const p of (path.startsWith('/') ? path : `${this.cwd}/${path}`).split('/')) {
      if (p === '..') parts.pop(); else if (p && p !== '.') parts.push(p);
    }
    return '/' + parts.join('/');
  }
  get(path) {
    let node = this.root;
    for (const p of this.resolve(path).split('/').filter(Boolean)) {
      node = node.type === 'dir' ? node.children.get(p) : undefined;
      if (!node) throw new Error(`${path}: No such file or directory`);
    }
    if (path.endsWith('/') && node.type !== 'dir') throw new Error(`${path}: Not a directory`);
    return node;
  }
  list(path = '.', all = false) {
    const node = this.get(path);
    if (node.type !== 'dir') return [[path, node]];
    return [...node.children].filter(([n]) => all || !n.startsWith('.')).sort(([a], [b]) => a.localeCompare(b));
  }
  cd(path = HOME) {
    if (this.get(path).type !== 'dir') throw new Error(`${path}: Not a directory`);
    this.cwd = this.resolve(path);
  }
  read(path) {
    const node = this.get(path);
    if (node.type !== 'file') throw new Error(`${path}: Is a directory`);
    return node.content;
  }
  create(path, type) {
    const full = this.resolve(path), cut = full.lastIndexOf('/');
    const name = full.slice(cut + 1), parent = this.get(full.slice(0, cut) || '/');
    if (parent.type !== 'dir') throw new Error(`${path}: Parent is not a directory`);
    if (!name || parent.children.has(name)) throw new Error(`${path}: Already exists`);
    if (name.length > 100) throw new Error('Name is longer than 100 characters');
    if (type === 'file' && path.endsWith('/')) throw new Error(`${path}: A file name cannot end with /`);
    if (this.created >= 500) throw new Error('Virtual disk is full');
    parent.children.set(name, type === 'dir' ? { type, children: new Map() } : { type, content: '' });
    this.created++;
  }
}
