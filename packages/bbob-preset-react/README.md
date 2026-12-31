# @bbob/preset-react

Use the HTML5 tag set with `@bbob/react`. The preset supplies React style objects for formatting tags and converts image `class` attributes to `className`.

## Install

```sh
npm install @bbob/preset-react @bbob/react
```

## Usage

```jsx
import BBCode from '@bbob/react'
import presetReact from '@bbob/preset-react'

const plugins = [presetReact()]

export default function Status() {
  return <BBCode plugins={plugins}>{'[color=green][b]Online[/b][/color]'}</BBCode>
}
```

The example renders **Online** in green. Call `presetReact()` once to create the plugin and reuse it across components.

## Add a tag

```jsx
import { render } from '@bbob/react'
import presetReact from '@bbob/preset-react'

const forum = presetReact.extend(tags => ({
  ...tags,
  badge: node => ({
    tag: 'span',
    attrs: { className: 'badge', style: { fontWeight: 'bold' } },
    content: node.content,
  }),
}))

export default function Badge() {
  return <>{render('[badge]New [i]today[/i][/badge]', [forum()])}</>
}
```

`attrs` becomes React props. Keeping `node.content` and spreading `tags` lets the nested `[i]` handler render *today* in italics. If you use `onlyAllowTags`, include both `badge` and `i`.
