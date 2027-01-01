import html from '@bbob/html'
import preset from '../src'

test.each([
  ['[url fakeUnique=fakeUnique]T[/url]', '<a href="T">T</a>'],
  ['[url a=b hidden]T[/url]', '<a href="T">T</a>'],
  ['[url=https://example.org/]T[/url]', '<a href="https://example.org/">T</a>'],
])('renders %s', (input, expected) => {
  expect(html(input, preset())).toBe(expected)
})
