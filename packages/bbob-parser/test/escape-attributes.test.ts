import { parse } from '../src';

test('escapes delimiters inside attributes without changing source offsets', () => {
  const start = '[tooltip message="this is \\[b\\]Text\\[/b\\] message"]';
  expect(parse(start + 'ok[/tooltip]', { enableEscapeTags: true })).toMatchObject([{
    tag: 'tooltip',
    attrs: { message: 'this is [b]Text[/b] message' },
    content: ['ok'],
    start: { from: 0, to: start.length },
  }]);
  expect(parse('{tip text="a\\}b"}', { openTag: '{', closeTag: '}', enableEscapeTags: true }))
    .toMatchObject([{ attrs: { text: 'a}b' } }]);
});

test('distinguishes escaped backslashes from escaped closing delimiters', () => {
  const input = '[tip text="a\\\\"]x[/tip]';
  expect(parse(input, { enableEscapeTags: true }))
    .toMatchObject([{ attrs: { text: 'a\\' }, content: ['x'] }]);
  expect(parse(input)).toMatchObject([{ attrs: { text: 'a\\\\' } }]);
});

test('skips repeated escaped delimiters and resumes at the next tag', () => {
  const escaped = '\\[\\]'.repeat(1024);
  const input = '[tip text="' + escaped + '"]ok[/tip][b]next[/b]';
  expect(parse(input, { enableEscapeTags: true })).toMatchObject([
    { tag: 'tip', attrs: { text: '[]'.repeat(1024) }, content: ['ok'] },
    { tag: 'b', content: ['next'] },
  ]);
});

test('finishes an unterminated tag when every closing delimiter is escaped', () => {
  const input = '[tip text="' + '\\]'.repeat(1024) + '\\';
  expect(parse(input, { enableEscapeTags: true }).join(''))
    .toBe('[tip text="' + ']'.repeat(1024) + '\\');
});
