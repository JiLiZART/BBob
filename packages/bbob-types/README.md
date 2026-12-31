# @bbob/types

Shared TypeScript definitions for the BBob parser, plugins and presets. Use `import type` so the imports disappear from compiled JavaScript.

## Install

```sh
npm install --save-dev @bbob/types
```

## Usage

Type a plugin that replaces a placeholder in text nodes, including text inside nested tags.

```ts
import type { BBobPluginFunction, ParseOptions } from '@bbob/types'

export const options: ParseOptions = {
  onlyAllowTags: ['b', 'i'],
  onError: ({ tagName, lineNumber }) => console.warn(tagName, lineNumber),
}

export const personalize: BBobPluginFunction = tree =>
  tree.walk(node =>
    typeof node === 'string' ? node.replace('@reader', 'Ada') : node
  )
```

With `@bbob/html` and `@bbob/preset-html5` installed, save the code above in `plugins.ts` and use it in another module.

```ts
import html from '@bbob/html'
import presetHTML5 from '@bbob/preset-html5'
import { options, personalize } from './plugins.js'

console.log(html('Hi [b]@reader[/b]', [personalize, presetHTML5()], options))
// Hi <span style="font-weight: bold;">Ada</span>
```

## Choosing a type

| Type | Use it for |
| --- | --- |
| `NodeContent` | One tag, string, number or null |
| `TagNodeTree` | One node or an array of nodes |
| `BBobPlugins` | One plugin function or an array of them |
| `BBobCoreOptions` | Parser settings plus processing options such as `data` and `skipParse` |
| `PresetTagsDefinition` | A map of tag names to handler functions |
