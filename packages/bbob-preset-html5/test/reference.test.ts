import html from '@bbob/html'
import preset from '../src'

test.each([
  ['[center]Hi[/center]', '<div style="text-align: center;">Hi</div>'],
  ['[left]Hi[/left]', '<div style="text-align: left;">Hi</div>'],
  ['[right]Hi[/right]', '<div style="text-align: right;">Hi</div>'],
  ['[pre]a  b[/pre]', '<pre>a  b</pre>'],
  ['[th onclick=bad]Head[/th]', '<th>Head</th>'],
  ['[ul][li]A[/li][/ul]', '<ul><li>A</li></ul>'],
  ['[ol][*]A[*]B[/ol]', '<ol><li>A</li><li>B</li></ol>'],
  ['[spoiler=Hint]Text[/spoiler]', '<details><summary>Hint</summary>Text</details>'],
  ['[code=js]a < b[/code]', '<pre class="language-js">a &lt; b</pre>'],
  ['[youtube]abcdef12345[/youtube]', '<a href="https://www.youtube.com/watch?v=abcdef12345">abcdef12345</a>'],
  ['[youtube]bad/id[/youtube]', '<span>bad/id</span>'],
])('renders %s', (input, expected) => {
  expect(html(input, preset())).toBe(expected)
})
