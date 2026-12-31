# @bbob/core

[![install size](https://packagephobia.now.sh/badge?p=@bbob/core)](https://packagephobia.now.sh/result?p=@bbob/core) [![Known Vulnerabilities](https://snyk.io/test/github/JiLiZART/bbob/badge.svg?targetFile=packages%2Fbbob-core%2Fpackage.json)](https://snyk.io/test/github/JiLiZART/bbob?targetFile=packages%2Fbbob-core%2Fpackage.json)

Build a BBCode processing pipeline with a parser, ordered plugins and a renderer. Use `@bbob/html` directly if you only need the resulting HTML string.

## Install

```sh
npm install @bbob/core @bbob/html
```

## Usage

Replace each `[note]` with an HTML element and record how many notes the post contains.

```js
import bbob from '@bbob/core'
import { render } from '@bbob/html'

function notes(tree) {
  let count = 0
  tree.match({ tag: 'note' }, node => {
    count++
    return { tag: 'aside', attrs: {}, content: node.content }
  })
  tree.messages.push({ count })
  return tree
}

const processor = bbob([notes])
const result = processor.process('[note]Save first[/note]', { render })

console.log(result.html)     // <aside>Save first</aside>
console.log(result.messages) // [{ count: 1 }]
console.log(result.tree[0].tag) // aside
```

## Processing options

- Pass a `render` function when supplying options to `process`. Plugins run when a renderer is present, and reading `result.html` calls it.
- Pass parser options such as `onlyAllowTags` directly to `process`, or supply a custom `parser`.
- Use `skipParse: true` with an array of existing nodes. Traversal updates the tree in place, so `result.raw` can share changes with `result.tree`.
- Pass application data through `data`. A plugin receives it as `(tree, { data })`.

Use `tree.walk(callback)` to visit every node, including strings, or `tree.match(pattern, callback)` to select nodes by their fields. Return the replacement or the original node from each callback. Return the tree from the plugin.
