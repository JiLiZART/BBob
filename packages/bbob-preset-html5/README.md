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
| `[img=30]map.png[/img]` | A 30-pixel-wide image with automatic height |
| `[img=300x200]map.png[/img]` | An image 300 pixels wide and 200 pixels high |
| `[img alt="Map"]map.png[/img]` | An image with alternative text |
| `[list][*]Tea[*]Coffee[/list]` | An unordered list |
| `[code]let x = 1[/code]` | A `<pre>` block |

To display literal BBCode inside `[code]`, pass `{ contextFreeTags: ['code'] }` as the third argument to `html`.

## Additional tags

- `[left]`, `[center]` and `[right]` align a block of text.
- `[ul]` and `[ol]` accept `[li]Item[/li]` or `[*]Item`. Use `[th]` for a table header cell.
- `[quote=Ada]` includes an attribution. `[spoiler=Hint]` sets a summary.
- `[pre]` preserves whitespace. `[code=js]` adds the class `language-js` to the preformatted block for use with a highlighter.
- `[youtube]abcdef12345[/youtube]` links to the video. A link keeps the page from loading a third-party player on every view. To embed a player, override the handler with `extend` and validate the 11-character video ID before appending it to a fixed embed URL.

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

The parser preserves unrecognized BBCode as text. The HTML renderer escapes text nodes by default. Extensions inherit both defaults and contribute their own handlers. Use `caseFreeTags: true` to match lowercase handlers regardless of input casing.

An explicit `onlyAllowTags` replaces the preset list. Include only names with trusted handlers. An empty array restores unrestricted tag rendering, and `escapeHTML: false` permits raw HTML. Reserve these overrides for trusted input. The preset does not sanitize CSS.

## Wrap a tag in another element

Preset handlers run on a parent before its children. Returning a new `code` child from the `code` handler calls that handler again on every visit until the stack overflows. Give the child a different name and translate it on the next visit.

```js
import html from '@bbob/html'
import presetHTML5 from '@bbob/preset-html5'

const wrapped = presetHTML5.extend(tags => ({
  ...tags,
  code: node => ({
    tag: 'pre',
    attrs: {},
    content: [{ tag: 'innerCode', attrs: {}, content: node.content }],
  }),
  innerCode: node => ({ tag: 'code', attrs: {}, content: node.content }),
}))

console.log(html('[code]a < b[/code]', wrapped(), { onlyAllowTags: ['code'] }))
// <pre><code>a &lt; b</code></pre>
```

The allowlist applies to the source. It keeps `[innerCode]` private to the transformation. Add any other input tags you want to support.
