import html, { render } from '@bbob/html'
import { createPreset } from '@bbob/preset'
import preset from '../src'

describe('HTML5 preset defaults', () => {
  const bold = '<span style="font-weight: bold;">hello</span>'

  test.each([
    '[script]text[/script]',
    '[iframe src=https://example.com/frame][/iframe]',
    '[form][/form][base][link rel=stylesheet]',
    '[STYLE]text[/STYLE]',
    '[IMG src=x]',
  ])('keeps %s as text alongside formatted content', input => {
    expect(html(input + '[b]hello[/b]', preset())).toBe(input + bold)
  })

  test('escapes raw text even inside unknown and supported tags', () => {
    expect(html('[foo title="<x>"][b]hello[/b]<img src=x onerror="x">[/foo]', preset()))
      .toBe('[foo title="&lt;x&gt;"]' + bold + '&lt;img src=x onerror="x"&gt;[/foo]')
    expect(html('[code]<b>&\n</b>[/code]', preset())).toBe('<pre>&lt;b&gt;&amp;\n&lt;/b&gt;</pre>')
  })

  test('escapes text and attribute values exactly once', () => {
    expect(html('[url]https://example.com/?a&b[/url][img]a&b[/img]', preset()))
      .toBe('<a href="https://example.com/?a&amp;b">https://example.com/?a&amp;b</a><img src="a&amp;b"/>')
  })

  test('combines participating presets and respects extensions', () => {
    const extended = preset.extend(tags => ({
      ...tags,
      strong: node => ({ ...node, tag: 'strong', attrs: {} }),
    }))
    const extra = createPreset({ mark: node => ({ ...node, tag: 'mark', attrs: {} }) },
      undefined, { onlyAllowTags: true })
    expect(html('[strong]a[/strong][mark]b[/mark][foo]', [extended(), extra()]))
      .toBe('<strong>a</strong><mark>b</mark>[foo]')
    expect(html('[strong]a[/strong]', preset())).toBe('[strong]a[/strong]')
    expect(html('[foo]', preset.extend(() => ({}))())).toBe('[foo]')
  })

  test('explicit options override defaults for one call only', () => {
    const plugin = preset()
    expect(html('[b]hello[/b]<x>', plugin, { onlyAllowTags: ['i'] })).toBe('[b]hello[/b]&lt;x&gt;')
    expect(html('[foo]x[/foo]<x>', plugin, { onlyAllowTags: [] })).toBe('<foo>x</foo>&lt;x&gt;')
    expect(html('[foo]<x>', plugin, { escapeHTML: false })).toBe('[foo]<x>')
    expect(html('[foo]<x>', plugin)).toBe('[foo]&lt;x&gt;')
  })

  test('preserves generic rendering and nonparticipating presets', () => {
    expect(html('[foo]<x>[/foo]', [])).toBe('<foo><x></foo>')
    expect(html('[foo]<x>[/foo]', createPreset({})())).toBe('<foo><x></foo>')
    expect(render('<x>')).toBe('<x>')
    expect(render('<x>', { escapeHTML: true })).toBe('&lt;x&gt;')
  })
})
