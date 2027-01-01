import html from '@bbob/html'
import preset from '../src'

test('wraps code through an intermediate child handler', () => {
  const wrapped = preset.extend(tags => ({
    ...tags,
    code: node => ({
      tag: 'pre',
      attrs: {},
      content: [{ tag: 'innerCode', attrs: {}, content: node.content }],
    }),
    innerCode: node => ({ tag: 'code', attrs: {}, content: node.content }),
  }))
  expect(html('[code]a < b[/code]', wrapped(), { onlyAllowTags: ['code'] }))
    .toBe('<pre><code>a &lt; b</code></pre>')
})
