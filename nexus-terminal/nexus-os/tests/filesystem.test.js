import test from 'node:test';
import assert from 'node:assert/strict';
import { FileSystem } from '../src/filesystem.js';

test('creates directories and files', () => {
  const fs = new FileSystem();
  fs.create('my projects', 'dir'); fs.create('my projects/a.txt', 'file');
  assert.equal(fs.read('my projects/a.txt'), ''); assert.equal(fs.created, 2);
  assert.throws(() => fs.create('my projects', 'dir'), /Already exists/);
});
test('navigates relative and absolute paths', () => {
  const fs = new FileSystem();
  fs.cd('projects'); assert.equal(fs.cwd, '/home/visitor/projects');
  fs.cd('../../../docs'); assert.equal(fs.cwd, '/docs');
  fs.cd(); assert.equal(fs.cwd, '/home/visitor');
});
test('cannot traverse above root', () => assert.equal(new FileSystem().resolve('/../../..//docs/./'), '/docs'));
test('reads files and rejects bad targets', () => {
  const fs = new FileSystem();
  assert.match(fs.read('welcome.txt'), /Welcome/);
  assert.throws(() => fs.read('nope'), /No such/);
  assert.throws(() => fs.read('/docs'), /Is a directory/);
  assert.throws(() => fs.cd('welcome.txt'), /Not a directory/);
});
