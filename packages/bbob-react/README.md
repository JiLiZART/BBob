# @bbob/react

[![install size](https://packagephobia.now.sh/badge?p=@bbob/react)](https://packagephobia.now.sh/result?p=@bbob/react) [![Known Vulnerabilities](https://snyk.io/test/github/JiLiZART/bbob/badge.svg?targetFile=packages%2Fbbob-react%2Fpackage.json)](https://snyk.io/test/github/JiLiZART/bbob?targetFile=packages%2Fbbob-react%2Fpackage.json)

Render a BBCode string as React elements. Use the component for a wrapper element or `render` for an array of React nodes.

## Install

In a React project, install the renderer and its preset.

```sh
npm install @bbob/react @bbob/preset-react
```

## Usage

```jsx
import BBCode from '@bbob/react'
import presetReact from '@bbob/preset-react'

const plugins = [presetReact()]
const options = { onlyAllowTags: ['b', 'i', 'url'] }

export default function Post({ text = 'Hello [b]Ada[/b]' }) {
  return (
    <BBCode
      container="article"
      componentProps={{ className: 'post' }}
      plugins={plugins}
      options={options}
    >
      {text}
    </BBCode>
  )
}
```

This renders an `article` with the class `post` and **Ada** in bold. The default container is `span`. Use a block container for lists and quotes.

The component parses each string child separately and passes other React children through. Keep opening and closing BBCode tags in the same string.

## Render without a wrapper

```jsx
import { render } from '@bbob/react'
import presetReact from '@bbob/preset-react'

const plugins = [presetReact()]

export default function Heading() {
  return <h2>{render('Welcome [i]back[/i]', plugins)}</h2>
}
```

`render(source, plugins, options)` accepts the same plugins and parser options as the component. See `@bbob/preset-react` for custom tag handlers.

## Display line breaks

Browsers collapse newlines in normal text. Use the wrapper's `whiteSpace` style to display them without inserting HTML into the input.

```jsx
<BBCode componentProps={{ style: { whiteSpace: 'pre-line' } }} plugins={[presetReact()]}>
  {'First line\n[b]Second line[/b]'}
</BBCode>
```

Choose `pre-wrap` instead to preserve indentation and repeated spaces too.
