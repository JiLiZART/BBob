# @bbob/preset-vue

Map BBCode to elements for `@bbob/vue2` and `@bbob/vue3`. The preset extends the HTML5 tag set with Vue style objects for formatting such as bold, italic and font size.

## Install

Choose the renderer for your Vue application.

```sh
# Vue 3
npm install @bbob/preset-vue @bbob/vue3

# Vue 2
npm install @bbob/preset-vue @bbob/vue2
```

## Usage

Pass `[presetVue()]` as the component's `plugins` prop. This Vue 3 example renders **Ready** in bold.

```vue
<script setup>
import { Component as BBCode } from '@bbob/vue3'
import presetVue from '@bbob/preset-vue'

const plugins = [presetVue()]
const message = 'Status: [b]Ready[/b]'
</script>

<template>
  <BBCode :plugins="plugins">{{ message }}</BBCode>
</template>
```

For Vue 2, import `Component` from `@bbob/vue2` and register it in the parent component's `components` option.

## Add a tag in either version

Replace the plugin array with one built from an extended preset.

```js
import presetVue from '@bbob/preset-vue'

const forum = presetVue.extend(tags => ({
  ...tags,
  badge: node => ({
    tag: 'span',
    attrs: { class: 'badge', style: { fontWeight: 'bold' } },
    content: node.content,
  }),
}))

const plugins = [forum()]
```

`[badge]New [i]today[/i][/badge]` now renders a bold span with class `badge`. The original handlers still process nested tags, so *today* is italic.
