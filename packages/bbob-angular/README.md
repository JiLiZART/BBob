# @bbob/angular

[![install size](https://packagephobia.now.sh/badge?p=@bbob/angular)](https://packagephobia.now.sh/result?p=@bbob/angular) [![Known Vulnerabilities](https://snyk.io/test/github/JiLiZART/bbob/badge.svg?targetFile=packages%2Fbbob-angular%2Fpackage.json)](https://snyk.io/test/github/JiLiZART/bbob?targetFile=packages%2Fbbob-angular%2Fpackage.json)

Render BBCode in Angular 22+ with the standalone `BBCodeComponent`. It converts the source to HTML and binds it to the component's host element.

## Install

```sh
npm install @bbob/angular @bbob/preset-html5
```

## Usage

Import the component in the parent and bind a string to `source`. The example renders a link and leaves tags outside the allowlist as text.

```ts
import { Component } from '@angular/core'
import { BBCodeComponent } from '@bbob/angular'
import presetHTML5 from '@bbob/preset-html5'

@Component({
  selector: 'app-root',
  imports: [BBCodeComponent],
  template: `
    <bbob-bbcode
      [source]="message"
      [plugins]="plugins"
      [options]="options"
    ></bbob-bbcode>
  `,
})
export class AppComponent {
  message = 'Read [url=https://example.com]the guide[/url]'
  plugins = [presetHTML5()]
  options = { onlyAllowTags: ['url', 'quote'] }
}
```

## Inputs

| Input     | Type                   | Default | Description                                       |
|-----------|------------------------|---------|---------------------------------------------------|
| `source`  | `string`               | `''`    | BBCode string to render                           |
| `plugins` | `BBobPlugins`          | `[]`    | BBob plugins, e.g. `[preset()]`                   |
| `options` | `BBobHTMLOptions`      |         | Options passed to `@bbob/html`                    |
| `trusted` | `boolean`              | `false` | Bypass Angular's HTML sanitizer (see below)       |

## Sanitization

The rendered HTML goes through Angular's `DomSanitizer` by default. The sanitizer strips `style`
attributes, so tags that render as inline styles in `@bbob/preset-html5` (`[b]`, `[i]`, `[color]`, ...)
lose their styling.

Leave `trusted` off for user content. Setting `[trusted]="true"` bypasses Angular's sanitizer for
the entire result. Only use it when you trust the source and all generated markup.
The component escapes raw HTML before parsing, but plugins can still generate elements and URLs.

## Keep bold text with sanitization enabled

Replace the preset in the example above with a handler that uses a semantic element.
Include `b` in the allowlist.

```ts
const semantic = presetHTML5.extend(tags => ({
  ...tags,
  b: node => ({ tag: 'strong', attrs: {}, content: node.content }),
}))
```

Define `semantic` after the imports, then set `plugins = [semantic()]` and
`options = { onlyAllowTags: ['b', 'url', 'quote'] }` in the component.
`[b]Important[/b]` now produces `<strong>Important</strong>` without an inline style.
