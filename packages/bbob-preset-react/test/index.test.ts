import bbob from '@bbob/core';
import preset from '../src'

const instance = bbob(preset())

const createTag = (content: string[], style: Record<string, string>) => {
  return {
    "attrs": { "style": style },
    "content": content,
    "tag": "span",
    "end": undefined,
    "start": undefined,
  }
}

describe('@bbob/preset-react', () => {
  test('is a function', () => {
    expect(preset).toBeInstanceOf(Function)
  })

  test('is parses [b] tag correctly', () => {
    const res = instance.process('[b]bold[/b]')
    const tags = [...res.tree]

    expect(tags).toEqual([createTag(["bold"], { fontWeight: 'bold' })]);
  });
  test('is parses [i] tag correctly', () => {
    const res = instance.process('[i]italic[/i]')
    const tags = [...res.tree]

    expect(tags).toEqual([createTag(["italic"], { fontStyle: 'italic' })]);
  });
  test('is parses [u] tag correctly', () => {
    const res = instance.process('[u]underline[/u]')
    const tags = [...res.tree]

    expect(tags).toEqual([createTag(["underline"], { textDecoration: 'underline' })]);
  });
  test('is parses [s] tag correctly', () => {
    const res = instance.process('[s]strike[/s]')
    const tags = [...res.tree]

    expect(tags).toEqual([createTag(["strike"], { textDecoration: 'line-through' })]);
  });
  test('is parses [color] tag correctly', () => {
    const res = instance.process('[color=#ff0000]This text should be red[/color]')
    const tags = [...res.tree]

    expect(tags).toEqual([createTag(["This", " ", "text", " ", "should", " ", "be", " ", "red"], { color: '#ff0000' })]);
  });

  test('GHSA-69g8-5v35-g33w: [img] drops non allow-listed attributes', () => {
    const res = bbob(preset()).process('[img width=10 onerror="alert(1)" onLoad="alert(1)"]x[/img]', {
      render: (content) => String(content),
    })
    const [img] = [...res.tree] as { tag: string, attrs: Record<string, unknown> }[]

    expect(img.tag).toBe('img')
    expect(img.attrs).toEqual({ width: '10', src: 'x' })
  });

  test('[img] maps class to className and style string to object', () => {
    const res = bbob(preset()).process(
      '[img class="a b" id="pic" style="font-size: 10px; -webkit-box-flex: 1; --gap: 2px; color:red" data-foo="bar" onerror="alert(1)"]x[/img]',
      { render: (content) => String(content) },
    )
    const [img] = [...res.tree] as { tag: string, attrs: Record<string, unknown> }[]

    expect(img.attrs).toEqual({
      className: 'a b',
      id: 'pic',
      style: { fontSize: '10px', WebkitBoxFlex: '1', '--gap': '2px', color: 'red' },
      'data-foo': 'bar',
      src: 'x',
    })
  });
});

test('uses React props for aligned blocks and code languages', () => {
  const { tree } = instance.process('[center][code=js]foo[/code][/center]')
  expect([...tree]).toMatchObject([{
    attrs: { style: { textAlign: 'center' } },
    content: [{ attrs: { className: 'language-js' } }],
  }])
})
