# @bbob/wc

[![install size](https://packagephobia.now.sh/badge?p=@bbob/wc)](https://packagephobia.now.sh/result?p=@bbob/wc) [![Known Vulnerabilities](https://snyk.io/test/github/JiLiZART/bbob/badge.svg?targetFile=packages%2Fbbob-wc%2Fpackage.json)](https://snyk.io/test/github/JiLiZART/bbob?targetFile=packages%2Fbbob-wc%2Fpackage.json)

Render BBCode inside a `<bb-code>` custom element. The element reads its text content and writes the result to an open shadow root.

## Install

```sh
npm install @bbob/wc
```

## Usage

Import the package once in your browser entry point to register the element.

```js
import '@bbob/wc'
```

The `html5` attribute enables the bundled HTML5 preset. The second example displays just the text `Hello Ada` without formatting.

```html
<bb-code html5>Hello [b]Ada[/b]</bb-code>
<bb-code html5 options='{"stripTags":true}'>Hello [b]Ada[/b]</bb-code>
```

## Attributes

| Attribute | Description                                                   |
|-----------|---------------------------------------------------------------|
| `html5`   | Enable `@bbob/preset-html5`                                   |
| `use`     | Space-separated names of plugins/presets registered with `BBCodeElement.define` |
| `options` | JSON string of `@bbob/html` options, e.g. `{"stripTags":true}` |

## Update the source

```js
const el = document.querySelector('bb-code')
el.textContent = 'Updated [i]today[/i]'
el.render()
```

Call `render()` after changing text on a connected element. Assigning `el.options` or `el.plugins` triggers a render automatically.

## Custom plugins and presets

Register plugins by name to reuse them in markup. Install `@bbob/preset-html5` separately to import and extend its factory.

```js
import BBCodeElement from '@bbob/wc'
import presetHTML5 from '@bbob/preset-html5'

const forum = presetHTML5.extend(tags => ({
  ...tags,
  highlight: node => ({ tag: 'mark', attrs: {}, content: node.content }),
}))

BBCodeElement.define('forum', forum())
BBCodeElement.define('upper', tree =>
  tree.walk(node => typeof node === 'string' ? node.toUpperCase() : node)
)
```

```html
<bb-code use="forum upper">[highlight]new[/highlight]</bb-code>
```

This renders `<mark>NEW</mark>` in the shadow root. Plugins run in order, starting with `html5`, then the names in `use`, then the `plugins` property. Unknown names are skipped. Registering a plugin refreshes connected elements.

## Configure one element

```js
const el = document.querySelector('bb-code')
el.options = { onlyAllowTags: ['b', 'i'] }
el.plugins = [tree => tree.walk(node => node === 'Ada' ? 'Grace' : node)]
```

The element escapes source text before parsing. Use trusted plugins and restrict accepted tags when displaying user content.
