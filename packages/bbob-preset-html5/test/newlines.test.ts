import html from '@bbob/html'
import preset from '../src'

test('retains newlines across inline formatting', () => {
  expect(html('First\n[b]Second[/b]\n\nThird', preset()))
    .toBe('First\n<span style="font-weight: bold;">Second</span>\n\nThird')
})
