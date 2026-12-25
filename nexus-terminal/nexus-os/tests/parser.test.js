import test from 'node:test';
import assert from 'node:assert/strict';
import { parse } from '../src/parser.js';

test('normal command and extra spaces', () => assert.deepEqual(parse('  echo   Hello  World  '), ['echo', 'Hello', 'World']));
test('quotes preserve spaces', () => {
  assert.deepEqual(parse('echo "a   b"'), ['echo', 'a   b']);
  assert.deepEqual(parse("cat 'my file.txt'"), ['cat', 'my file.txt']);
});
test('escaped quotes', () => assert.deepEqual(parse('echo "say \\"hi\\""'), ['echo', 'say "hi"']));
test('empty input', () => assert.deepEqual(parse('   '), []));
test('unmatched quote', () => assert.throws(() => parse('echo "oops'), /Unmatched/));
