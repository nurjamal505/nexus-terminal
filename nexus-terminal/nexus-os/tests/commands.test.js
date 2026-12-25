import test from 'node:test';
import assert from 'node:assert/strict';
import { execute, COMMAND_NAMES } from '../src/commands.js';
import { FileSystem } from '../src/filesystem.js';
import { History, complete } from '../src/terminal.js';

const ctx = () => ({ fs: new FileSystem(), history: [], unlock() {} });
const run = (cmd, c = ctx()) => execute(cmd, c);

test('every listed command runs without an error', () => {
  const args = { cat: ' welcome.txt', mkdir: ' d', touch: ' f' };
  for (const name of COMMAND_NAMES) assert.ok(run(name + (args[name] ?? '')).every(l => l.cls !== 'err'), name);
});
test('invalid and inherited names are rejected', () => {
  for (const c of ['nope', 'constructor', '__proto__']) assert.match(run(c)[0].text, /not found/);
});
test('missing arguments', () => assert.match(run('cat')[0].text, /Usage/));
test('cat on directory', () => assert.match(run('cat /docs')[0].text, /Is a directory/));
test('markup stays plain text', () => assert.equal(run('echo "<img src=x onerror=alert(1)>"')[0].text, '<img src=x onerror=alert(1)>'));
test('quoted directory', () => {
  const c = ctx(); run('mkdir "my projects"', c); run('cd "my projects"', c);
  assert.equal(c.fs.cwd, '/home/visitor/my projects');
});
test('history keeps draft and skips repeats', () => {
  const h = new History(); h.add('ls'); h.add('ls'); h.add('pwd');
  assert.equal(h.items.length, 2);
  assert.equal(h.up('dra'), 'pwd'); assert.equal(h.up('pwd'), 'ls');
  assert.equal(h.down('ls'), 'pwd'); assert.equal(h.down('pwd'), 'dra');
});
test('tab completion', () => {
  const fs = new FileSystem();
  assert.equal(complete('neo', fs).value, 'neofetch');
  assert.equal(complete('cat wel', fs).value, 'cat welcome.txt');
});
