import preset from '@bbob/preset-vue';
import { render } from "../src";

describe('@bbob/vue2 render', () => {

  const createElement = (tagName, props, children) => {
    return { tagName, props, children }
  }

  test.each([
    undefined,
    { onlyAllowTags: [] },
    { onlyAllowTags: ['iframe'] },
    { onlyAllowTags: ['iframe', 'div', 'svg', 'a', 'img'] },
  ])('keeps unsupported tags as text with options %j', (options) => {
    const source = '[iframe srcdoc="<script>alert(1)</script>"][/iframe]' +
      '[div onclick="window.PWNED=1"]x[/div][svg onload=alert(2)][/svg]' +
      '[a href=javascript:alert(3)]z[/a][IMG onerror=alert(4)]x[/IMG]';
    const h = jest.fn(createElement);

    expect(render(h, source, [preset()], options).join('')).toBe(source);
    expect(h).not.toHaveBeenCalled();
  });

  test('an extended preset controls the output of custom tags', () => {
    const forum = preset.extend(tags => ({
      ...tags,
      badge: node => ({ tag: 'span', attrs: {}, content: node.content }),
    }));
    const [badge] = render(createElement, '[badge onclick=bad]new[/badge]', [forum()]);

    expect(badge.tagName).toBe('span');
    expect(badge.children).toEqual(['new']);
    expect(badge.props.domProps).not.toHaveProperty('onclick');
  });

  test('render simple b tag', () => {
    const html = render(createElement, '[b]bolded text[/b]');

    expect(html).toStrictEqual([
      {
        "children": ["bolded", " ", "text"],
        "props": { "class": undefined, "domProps": {}, "key": 0, "style": undefined },
        "tagName": "b"
      }
    ])
  })
  test('render self closed b tag', () => {
    const html = render(createElement, '[b][/b]');

    expect(html).toStrictEqual([
      {
        "children": null,
        "props": { "class": undefined, "domProps": {}, "key": 0, "style": undefined },
        "tagName": "b"
      }
    ])
  })
  test('render simple text nodes', () => {
    const html = render(createElement, 'some example words');

    expect(html).toStrictEqual([
      "some", " ", "example", " ", "words"
    ])
  })
})
