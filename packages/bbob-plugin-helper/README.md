# @bbob/plugin-helper

Utilities for reading BBCode attributes, identifying nodes and building trees for BBob plugins.

## Install

```sh
npm install @bbob/plugin-helper @bbob/parser
```

## Usage

Read the shorthand value in `[url=...]` with `getUniqAttr`. For named attributes like `[quote author="Ada"]`, read `node.attrs.author` directly.

```js
import { parse } from '@bbob/parser'
import { getUniqAttr, isTagNode, TagNode } from '@bbob/plugin-helper'

for (const node of parse('See [url=https://example.com]Docs[/url]')) {
  if (isTagNode(node) && TagNode.isOf(node, 'url')) {
    console.log(getUniqAttr(node.attrs)) // https://example.com
  }
}
```

## Build BBCode from nodes

```js
import { TagNode } from '@bbob/plugin-helper'

const bold = TagNode.create('b', {}, ['Hello'])
const quote = TagNode.create('quote', {}, [bold])
quote.attr('author', 'Ada')

console.log(quote.attr('author')) // Ada
console.log(quote.toString()) // [quote author="Ada"][b]Hello[/b][/quote]
```

`TagNode.create(tag, attrs, content)` accepts an array of text and nested nodes.
With `null` content, `toString()` emits just the opening tag.
Use `@bbob/html` with a preset to convert BBCode into HTML.

## Escape an attribute value

Use `escapeAttrValue` when writing a quoted HTML attribute by hand. It escapes HTML characters, strips control characters and rewrites certain URL schemes. For example, `escapeAttrValue('data:a&b')` returns `data%3Aa&amp;b`. The deprecated `escapeHTML` helper is an alias.

Pass raw values to `attrValue` or `@bbob/html` to avoid double escaping. For text nodes, use the HTML renderer's `escapeHTML: true` option. That option preserves ordinary text such as `data:` and line breaks.
