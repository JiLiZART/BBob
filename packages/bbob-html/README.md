# @bbob/html

[![install size](https://packagephobia.now.sh/badge?p=@bbob/html)](https://packagephobia.now.sh/result?p=@bbob/html) [![Known Vulnerabilities](https://snyk.io/test/github/JiLiZART/bbob/badge.svg?targetFile=packages%2Fbbob-html%2Fpackage.json)](https://snyk.io/test/github/JiLiZART/bbob?targetFile=packages%2Fbbob-html%2Fpackage.json)

Convert BBCode to an HTML string. The preset decides how tags translate to HTML elements.

## Install

```sh
npm install @bbob/html @bbob/preset-html5
```

## Usage

```js
import html from '@bbob/html'
import presetHTML5 from '@bbob/preset-html5'

const plugins = [presetHTML5()]
const source = 'Read [url=https://example.com]the guide[/url]'

console.log(html(source, plugins))
// Read <a href="https://example.com">the guide</a>

console.log(html(source, plugins, { stripTags: true }))
// Read the guide
```

`html(source, plugins, options)` accepts one plugin or an array applied in order.
The third argument also accepts parser options.

```js
import html from '@bbob/html'
import presetHTML5 from '@bbob/preset-html5'

const result = html('[B]Yes[/B] [i]Maybe[/i]', presetHTML5(), {
  onlyAllowTags: ['b'],
  caseFreeTags: true,
})

console.log(result)
// <span style="font-weight: bold;">Yes</span> [i]Maybe[/i]
```

## Render an existing tree

If you already use `@bbob/parser`, pass its result to `html(tree, plugins, { skipParse: true })`.
Plugins can modify the array in place. For a tree whose tags are already HTML elements, the named export `render` skips parsing and plugins entirely.

```js
import { render } from '@bbob/html'

console.log(render([{ tag: 'strong', attrs: {}, content: ['Hello'] }]))
// <strong>Hello</strong>
```

## User-provided content

The HTML5 preset enables `escapeHTML` and restricts parsed BBCode to its registered tags. For example, `[foo]<b>[/foo]` produces `[foo]&lt;b&gt;[/foo]`. The renderer escapes text even with `stripTags: true`.

Without a participating preset, the renderer still writes arbitrary tag names and raw text. Use only trusted trees with `render` or `skipParse`, which bypass parser restrictions. Setting `escapeHTML: false` permits raw HTML. An explicit `onlyAllowTags` replaces the preset list and `[]` allows all tags. Use trusted plugins and sanitize output as needed, especially for custom tags and user-controlled styles.

## Display line breaks

BBob keeps newline characters in text. Browsers normally collapse them into spaces. Apply `white-space: pre-line` to the element containing the rendered HTML to show each line break.

```css
.post {
  white-space: pre-line;
}
```

Use `pre-wrap` to preserve repeated spaces and indentation too. A nested `<pre>` keeps its own whitespace rules.
