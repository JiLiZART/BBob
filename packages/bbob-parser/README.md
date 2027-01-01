# @bbob/parser

[![install size](https://packagephobia.now.sh/badge?p=@bbob/parser)](https://packagephobia.now.sh/result?p=@bbob/parser) [![Known Vulnerabilities](https://snyk.io/test/github/JiLiZART/bbob/badge.svg?targetFile=packages%2Fbbob-parser%2Fpackage.json)](https://snyk.io/test/github/JiLiZART/bbob?targetFile=packages%2Fbbob-parser%2Fpackage.json)

Parse BBCode into an abstract syntax tree (AST). Use the tree to inspect or transform a post before choosing how to display it.

## Install

```sh
npm install @bbob/parser
```

## Usage

```js
import { parse } from '@bbob/parser'

const [quote] = parse('[quote author="Ada"]Hello [b]Sam[/b][/quote]')

console.log(quote.tag)            // quote
console.log(quote.attrs.author)   // Ada
console.log(quote.content[2].tag) // b
console.log(quote.content[2].content) // ['Sam']
```

The root is an array. Text and whitespace can be separate entries, and tags can contain more tags.
Here the children are `"Hello"`, `" "` and a bold tag. Use `start` and `end` on a tag to find its opening and closing delimiters in the source. A standalone tag can lack an `end`.

For shorthand attributes such as `[url=https://example.com]`, use `getUniqAttr(node.attrs)` from `@bbob/plugin-helper` to read the value.

## Control which tags are parsed

```js
import { parse } from '@bbob/parser'

const nodes = parse('[B]Title[/B] [code][b]example[/b][/code]', {
  caseFreeTags: true,
  onlyAllowTags: ['b', 'code'],
  contextFreeTags: ['code'],
  onError: ({ tagName, lineNumber, columnNumber }) => {
    console.warn(tagName, lineNumber, columnNumber)
  },
})

console.log(nodes[0].tag) // b
console.log(nodes[2].content.join('')) // [b]example[/b]
```

- `caseFreeTags` normalizes tag names to lowercase.
- A nonempty `onlyAllowTags` list leaves other tags as text.
- `contextFreeTags` preserves BBCode inside the listed tags as literal text.
- `enableEscapeTags: true` lets you escape delimiters in text and attribute values. For example, `[tip text="\[b\]"]` gives the literal value `[b]`. Double the backslashes in a JavaScript string literal.
- `openTag` and `closeTag` change the delimiters, for example to `{` and `}`.

## Render the tree

With `posthtml-render` installed, you can serialize the original tag names directly.

```js
import { parse } from '@bbob/parser'
import { render } from 'posthtml-render'

console.log(render(parse('[quote]Hello[/quote]'))) // <quote>Hello</quote>
```

To translate BBCode such as `[quote]` into HTML such as `<blockquote>`, use `@bbob/html` with `@bbob/preset-html5`.

## Normalize line endings

The lexer emits a newline token for LF (`\n`). CR (`\r`) stays in the surrounding text, including the CR in a Windows CRLF pair. The `isEOL` helper also matches only LF.

If your input mixes line endings, normalize it before parsing.

```js
import { parse } from '@bbob/parser'

const source = 'A\r\nB\rC'
const nodes = parse(source.replace(/\r\n?/g, '\n'))
// ['A', '\n', 'B', '\n', 'C']
```

Tag offsets then refer to the normalized string. Keep the original line endings if you need offsets into the original input.
