# @bbob/preset-html5

Map BBCode tags to HTML elements. Pair this preset with `@bbob/html` to produce a string.

## Install

```sh
npm install @bbob/preset-html5 @bbob/html
```

## Usage

```js
import html from '@bbob/html'
import presetHTML5 from '@bbob/preset-html5'

const plugin = presetHTML5()
console.log(html('[quote]Read [url=https://example.com]this[/url][/quote]', plugin))
// <blockquote><p>Read <a href="https://example.com">this</a></p></blockquote>

console.log(html('[list=1][*]One[*]Two[/list]', plugin))
// <ol type="1"><li>One</li><li>Two</li></ol>
```

## Tag examples

| BBCode | Result |
| --- | --- |
| `[b]Bold[/b]`, `[i]Italic[/i]`, `[u]Underline[/u]`, `[s]Strike[/s]` | Styled spans |
| `[color=red]Alert[/color]`, `[size=15]Large[/size]` | Red text and text sized to `1.5em` |
| `[style color=red size=20px]Alert[/style]` | A span with both styles |
| `[img alt="Map"]map.png[/img]` | An image with alternative text |
| `[list][*]Tea[*]Coffee[/list]` | An unordered list |
| `[code]let x = 1[/code]` | A `<pre>` block |

To display literal BBCode inside `[code]`, pass `{ contextFreeTags: ['code'] }` as the third argument to `html`.

## Spoilers

Write `[spoiler]text[/spoiler]` to hide content until the reader opens **Spoiler**.
Use `[spoiler title=title]text[/spoiler]` to change the label. Quote labels with spaces, as in
`[spoiler title="Plot twist"]The [b]butler[/b] did it.[/spoiler]`.

Spoilers use native HTML `<details>` and `<summary>` elements and require no CSS or JavaScript.

## Customize a tag

```js
import html from '@bbob/html'
import presetHTML5 from '@bbob/preset-html5'

const semantic = presetHTML5.extend(tags => ({
  ...tags,
  b: node => ({ tag: 'strong', attrs: {}, content: node.content }),
}))

console.log(html('[b]Important[/b]', semantic()))
// <strong>Important</strong>
```

The preset leaves unrecognized tags in the tree. Use `onlyAllowTags` to restrict accepted tags and sanitize untrusted output before displaying it as HTML.
