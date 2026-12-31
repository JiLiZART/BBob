# @bbob/vue3

[![install size](https://packagephobia.now.sh/badge?p=@bbob/vue3)](https://packagephobia.now.sh/result?p=@bbob/vue3) [![Known Vulnerabilities](https://snyk.io/test/github/JiLiZART/bbob/badge.svg?targetFile=packages%2Fbbob-vue3%2Fpackage.json)](https://snyk.io/test/github/JiLiZART/bbob?targetFile=packages%2Fbbob-vue3%2Fpackage.json)

Render BBCode as Vue 3 virtual nodes with a component or a render function.

## Install

```sh
npm install @bbob/vue3 @bbob/preset-vue
```

## Usage

Import the component locally in a single-file component.

```vue
<script setup>
import { ref } from 'vue'
import { Component as BBCode } from '@bbob/vue3'
import presetVue from '@bbob/preset-vue'

const message = ref('Hello [b]Ada[/b]')
const plugins = [presetVue()]
const options = { onlyAllowTags: ['b', 'i'] }
</script>

<template>
  <BBCode container="p" :plugins="plugins" :options="options">{{ message }}</BBCode>
</template>
```

The component reads text from its default slot. Here it renders a paragraph with **Ada** in bold.
`container` defaults to `span`. The `options` prop forwards parser settings, so this example leaves tags other than `[b]` and `[i]` as text.

## Global registration

To use `<bbob-bbcode>` throughout the app, register the default export on the app before mounting it.

```js
import { createApp } from 'vue'
import VueBbob from '@bbob/vue3'
import App from './App.vue'

createApp(App).use(VueBbob).mount('#app')
```

## Render functions

`render(h, source, plugins, options)` returns children for a Vue render function. Import `h` from Vue 3.

```js
import { h } from 'vue'
import { render } from '@bbob/vue3'
import presetVue from '@bbob/preset-vue'

const plugins = [presetVue()]

export default {
  render() {
    return h('p', render('Hello [i]again[/i]', plugins))
  },
}
```
