/**
 * @jest-environment jsdom
 */
import { h } from 'vue';
import preset from '@bbob/preset-vue';
import { render } from '@testing-library/vue3';

import Component from '../src/Component';

const renderBBCode = (input, options) => {
  const { html } = render(Component, {
    props: {
      plugins: [preset()],
      options,
    },
    slots: {
      default: input
    }
  })

  return html()
}

describe('@bbob/vue3', () => {
  test('renders unsupported BBCode as literal slot text by default', () => {
    const source = '[iframe srcdoc="<script>alert(1)</script>"][/iframe][div onclick="window.PWNED=1"]x[/div]';
    const { container } = render({
      render() {
        return h(Component, { plugins: [preset()] }, { default: () => source });
      },
    });

    expect(container.querySelector('iframe, script, [onclick]')).toBeNull();
    expect(container.textContent).toBe(source);
  });

  test('[b]bolded text[/b]', () => {
    const html = renderBBCode('[b]bolded text[/b]');

    expect(html).toBe('<span><span style="font-weight: bold;">bolded text</span></span>')
  });

  test('[i]italicized text[/i]', () => {
    const html = renderBBCode('[i]italicized text[/i]');

    expect(html).toBe('<span><span style="font-style: italic;">italicized text</span></span>')
  });

  test('[u]underlined text[/u]', () => {
    const html = renderBBCode('[u]underlined text[/u]');

    expect(html).toBe('<span><span style="text-decoration: underline;">underlined text</span></span>')
  });

  test('[s]strikethrough text[/s]', () => {
    const html = renderBBCode('[s]strikethrough text[/s]');

    expect(html).toBe('<span><span style="text-decoration: line-through;">strikethrough text</span></span>')
  });

  test('[url]https://en.wikipedia.org[/url]', () => {
    const html = renderBBCode('[url]https://en.wikipedia.org[/url]');

    expect(html).toBe('<span><a href="https://en.wikipedia.org">https://en.wikipedia.org</a></span>')
  });

  test('[b]Testing[/b][hr]', () => {
    const html = renderBBCode('[b]Testing[/b][hr]');

    expect(html).toBe(`<span><span style="font-weight: bold;">Testing</span>
<hr></span>`)
  });

  test('render empty <slot></slot>', () => {
    const { html } = render(Component, {
      props: {
        plugins: [preset()],
      }
    })

    expect(html()).toBe('')
  })

  describe('options.onlyAllowTags', () => {
    test('render "[Super Feature] and [i]super[/i]" when only [i] allowed', () => {
      const html = renderBBCode('[Super Feature] and [i]super[/i]', { onlyAllowTags: ['i'] });

      expect(html).toBe('<span>[Super Feature] and <span style="font-style: italic;">super</span></span>')
    });
  });
})

test('passes nested content to custom Vue components as a default slot', () => {
  const Badge = {
    setup(_, { slots }) {
      return () => h('mark', slots.default());
    },
  };
  const custom = preset.extend(tags => ({
    ...tags,
    badge: node => ({ tag: Badge, attrs: {}, content: node.content }),
  }));
  const warnHandler = jest.fn();
  const { container } = render(Component, {
    props: { plugins: [custom()] },
    slots: { default: '[badge]Hello [b]world[/b][/badge]' },
    global: { config: { warnHandler } },
  });

  expect(container.querySelector('mark').textContent).toBe('Hello world');
  expect(container.querySelector('mark span').textContent).toBe('world');
  expect(warnHandler).not.toHaveBeenCalled();
});
