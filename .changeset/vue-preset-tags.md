---
"@bbob/types": patch
"@bbob/core": patch
"@bbob/preset-vue": patch
"@bbob/vue2": patch
"@bbob/vue3": patch
---

Keep unsupported BBCode as text in Vue 2 and Vue 3 with the Vue preset, even when callers pass an empty or broader `onlyAllowTags` list. Use `presetVue.extend()` to register custom tags. Update the renderer, preset and core together.
