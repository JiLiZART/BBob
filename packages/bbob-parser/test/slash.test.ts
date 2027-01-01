import { parse } from '../src';

test('keeps malformed slash tags literal without disrupting balanced tags', () => {
  expect(parse('[b]one[b/]two[/b][i]three[/i]')).toMatchObject([
    { tag: 'b', content: ['one', '[b/]', 'two'] },
    { tag: 'i', content: ['three'] },
  ]);
  expect(parse('[url=https://example.org/]x[/url]')).toMatchObject([
    { tag: 'url', attrs: { 'https://example.org/': 'https://example.org/' } },
  ]);
});
