# @bbob/preset

Group BBCode tag handlers into a reusable plugin. A handler decides which element, attributes and children replace a parsed tag.

## Install

```sh
npm install @bbob/preset @bbob/html
```

## Usage

```js
import { createPreset } from '@bbob/preset'
import html from '@bbob/html'

const notices = createPreset({
  note(node, core, options) {
    return {
      tag: 'aside',
      attrs: { class: options.className },
      content: node.content,
    }
  },
})

const plugin = notices({ className: 'tip' })
console.log(html('[note]Save your work[/note]', plugin))
// <aside class="tip">Save your work</aside>
```

`createPreset(handlers)` returns a factory. Call it to get the plugin you pass to a renderer.
Each handler receives the parsed node, core helpers such as `core.render`, and the factory's options.
The factory merges options across calls, so subsequent calls can affect earlier plugins from the same factory.

## Extend a preset

Use `.extend()` to create another factory. Spread the existing handlers to keep them, then add or override individual tags.

```js
import { createPreset } from '@bbob/preset'
import html from '@bbob/html'

const base = createPreset({
  b: node => ({ tag: 'strong', attrs: {}, content: node.content }),
})

const article = base.extend(tags => ({
  ...tags,
  highlight: node => ({ tag: 'mark', attrs: {}, content: node.content }),
}))

console.log(html('[highlight][b]New[/b][/highlight]', article()))
// <mark><strong>New</strong></mark>
```

Keeping `node.content` lets the preset process nested tags. By default, tags without a matching handler stay in the tree.

To restrict parsing to registered handlers and escape text in `@bbob/html`, use `createPreset(tags, undefined, { onlyAllowTags: true, escapeHTML: true })`. Extensions inherit these defaults. Core combines the tag names from all participating presets before parsing. Explicit per-call options take precedence, including `onlyAllowTags: []` for unrestricted parsing.
