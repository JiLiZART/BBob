# @bbob/vue2

[![install size](https://packagephobia.now.sh/badge?p=@bbob/vue2)](https://packagephobia.now.sh/result?p=@bbob/vue2) [![Known Vulnerabilities](https://snyk.io/test/github/JiLiZART/bbob/badge.svg?targetFile=packages%2Fbbob-vue2%2Fpackage.json)](https://snyk.io/test/github/JiLiZART/bbob?targetFile=packages%2Fbbob-vue2%2Fpackage.json)

Render BBCode as Vue 2 virtual nodes with a component or a render function.

## Install

```sh
npm install @bbob/vue2 @bbob/preset-vue
```

## Usage

Import the component locally in a single-file component.

```vue
<script>
import { Component as BBCode } from '@bbob/vue2'
import presetVue from '@bbob/preset-vue'

export default {
  components: { BBCode },
  data() {
    return {
      message: 'Hello [b]Ada[/b]',
      plugins: [presetVue()],
      options: { onlyAllowTags: ['b', 'i'] },
    }
  },
}
</script>

<template>
  <BBCode container="p" :plugins="plugins" :options="options">{{ message }}</BBCode>
</template>
```

The component reads text from its default slot. Here it renders a paragraph with **Ada** in bold.
`container` defaults to `span`. The `options` prop forwards parser settings, so this example leaves tags other than `[b]` and `[i]` as text.

## User-authored BBCode

With `presetVue()`, unsupported tags and their attributes stay visible as text. An empty `onlyAllowTags` list keeps the preset defaults. A nonempty list can only narrow the preset's tags. Use `presetVue.extend()` to add a trusted callback for a custom tag.

For untrusted posts, use a small list such as `['b', 'i']`. The preset does not validate link destinations. Validate URL schemes before enabling `[url]`, and avoid rendering untrusted input without a preset.

## Global registration

To use `<bbob-bbcode>` throughout the app, register the default export before creating the root Vue instance.

```js
import Vue from 'vue'
import VueBbob from '@bbob/vue2'

Vue.use(VueBbob)
```

## Render functions

`render(h, source, plugins, options)` returns children for a Vue render function. Vue 2 passes `h` to the component’s render method.

```js
import { render } from '@bbob/vue2'
import presetVue from '@bbob/preset-vue'

const plugins = [presetVue()]

export default {
  render(h) {
    return h('p', render(h, 'Hello [i]again[/i]', plugins))
  },
}
```
