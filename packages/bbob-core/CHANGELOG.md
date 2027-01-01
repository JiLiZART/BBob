# Change Log

## 4.6.0

### Patch Changes

- [`b91cb9c`](https://github.com/JiLiZART/BBob/commit/b91cb9ca77e7322ebd449bc5b892507689fe28a8) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Prevent unknown BBCode and raw HTML text from creating arbitrary HTML elements with the HTML5 preset. Presets can now supply a default tag list and request HTML text escaping. Explicit caller options take precedence. Update these packages together to apply both protections.

- [#351](https://github.com/JiLiZART/BBob/pull/351) [`433ace3`](https://github.com/JiLiZART/BBob/commit/433ace3d746ed389bc2612126126e38dc43f0e58) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Expand the package README with installation steps, usage examples, and guidance on common options.

- [`58f6104`](https://github.com/JiLiZART/BBob/commit/58f61040bac56f679c210d9faac4bcf6c1d0cef5) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Keep unsupported BBCode as text in Vue 2 and Vue 3 with the Vue preset, even when callers pass an empty or broader `onlyAllowTags` list. Use `presetVue.extend()` to register custom tags. Update the renderer, preset and core together.

- Updated dependencies [[`b91cb9c`](https://github.com/JiLiZART/BBob/commit/b91cb9ca77e7322ebd449bc5b892507689fe28a8), [`ecae257`](https://github.com/JiLiZART/BBob/commit/ecae25730d19fbcd3e456fd38d0f197c125999db), [`1320562`](https://github.com/JiLiZART/BBob/commit/1320562b5881d7a2ea4c571374ed4c3a16054e1a), [`640aad6`](https://github.com/JiLiZART/BBob/commit/640aad6f211d9fc008d1c57d9acd37f0514710f7), [`d3f00a1`](https://github.com/JiLiZART/BBob/commit/d3f00a18739be6aa576580d88c5700d5b49f9c29), [`433ace3`](https://github.com/JiLiZART/BBob/commit/433ace3d746ed389bc2612126126e38dc43f0e58), [`748de4c`](https://github.com/JiLiZART/BBob/commit/748de4cad2d9cb2042a697065c07864f85220637), [`60ccbbf`](https://github.com/JiLiZART/BBob/commit/60ccbbf862269fcf64bf3a2a2e483ef59a0463c0), [`58f6104`](https://github.com/JiLiZART/BBob/commit/58f61040bac56f679c210d9faac4bcf6c1d0cef5)]:
  - @bbob/types@4.6.0
  - @bbob/parser@4.6.0
  - @bbob/plugin-helper@4.6.0

## 4.5.0

### Patch Changes

- [#339](https://github.com/JiLiZART/BBob/pull/339) [`5de1d25`](https://github.com/JiLiZART/BBob/commit/5de1d2551f0c38f78c4463f15b488b85dfa8c424) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Fixes [#315](https://github.com/JiLiZART/BBob/issues/315): with `caseFreeTags: true` the parser now emits lowercase tag names, so `[LIST][*]test[/LIST]` is rendered by presets the same as `[list][*]test[/list]`

  **Behavior note:** with `caseFreeTags: true`, tag names in the AST are now lowercase (`[LIST]` produces `tag: 'list'`). Plugins that matched on the original casing, e.g. `node.tag === 'LIST'`, need to compare against lowercase. Without the flag nothing changes.

- Updated dependencies [[`5de1d25`](https://github.com/JiLiZART/BBob/commit/5de1d2551f0c38f78c4463f15b488b85dfa8c424), [`7307f54`](https://github.com/JiLiZART/BBob/commit/7307f54b0b07518e10eb8141f898aead05fb3acc)]:
  - @bbob/parser@4.5.0
  - @bbob/plugin-helper@4.5.0
  - @bbob/types@4.5.0

## 4.4.1

### Patch Changes

- [#331](https://github.com/JiLiZART/BBob/pull/331) [`a969027`](https://github.com/JiLiZART/BBob/commit/a9690275894f49c394f69fbc2c158da7e6f62be2) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Improves type generation regression from 4.4.0

- Updated dependencies [[`a969027`](https://github.com/JiLiZART/BBob/commit/a9690275894f49c394f69fbc2c158da7e6f62be2)]:
  - @bbob/plugin-helper@4.4.1
  - @bbob/parser@4.4.1
  - @bbob/types@4.4.1

## 4.4.0

### Minor Changes

- [#327](https://github.com/JiLiZART/BBob/pull/327) [`22bf163`](https://github.com/JiLiZART/BBob/commit/22bf163562b643806f3339334e920464885992e4) Thanks [@JiLiZART](https://github.com/JiLiZART)! - PNPM updated to `11.9.0` version

  Minimal Node version set to `22.x`

  Example for React updated to new versions of deps

  For errors `C1` and `C2` used `ERRORS.md` file, instead of inlined error messages.

  `ESlint` migrated to 10.x version

  `TypeScript` migrated to 6.x version

- [#318](https://github.com/JiLiZART/BBob/pull/318) [`151af27`](https://github.com/JiLiZART/BBob/commit/151af2772aff9a97cae019c9c862f2edbc8acfe5) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Increased performance of `@bbob/parser`

  - Replaced all array searches `[].indexOf` to instant condition comparsion `char === EQ || char === SPACE`
  - Increased performance of nested tokens detection `isTokenNested`
  - Removed redundant object in `CharGrabber`

- [#316](https://github.com/JiLiZART/BBob/pull/316) [`6221374`](https://github.com/JiLiZART/BBob/commit/6221374c99ca1d438a54895cf7c7ac07d461cad7) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Fixes case where parsing `[LIST][*]test[/LIST]` with `caseFreeTags: true` can't parse tag

- [#310](https://github.com/JiLiZART/BBob/pull/310) [`7fe4a1a`](https://github.com/JiLiZART/BBob/commit/7fe4a1aaa353aef3b2d28fc58fea8194202f8aca) Thanks [@FrenchGithubUser](https://github.com/FrenchGithubUser)! - Adds support to `[size=20]text[/size]` tag

### Patch Changes

- [`89e4c22`](https://github.com/JiLiZART/BBob/commit/89e4c2285741e50875b0ecc04fee732518768db3) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Fixes CVE GHSA-p4wh-gqrq-q2wq

  `escapeAttrValue` function now remove ASCII `tab/newline/CR` and ignore other control chars when resolving a URL scheme

- Updated dependencies [[`89e4c22`](https://github.com/JiLiZART/BBob/commit/89e4c2285741e50875b0ecc04fee732518768db3), [`22bf163`](https://github.com/JiLiZART/BBob/commit/22bf163562b643806f3339334e920464885992e4), [`151af27`](https://github.com/JiLiZART/BBob/commit/151af2772aff9a97cae019c9c862f2edbc8acfe5), [`6221374`](https://github.com/JiLiZART/BBob/commit/6221374c99ca1d438a54895cf7c7ac07d461cad7), [`7fe4a1a`](https://github.com/JiLiZART/BBob/commit/7fe4a1aaa353aef3b2d28fc58fea8194202f8aca)]:
  - @bbob/parser@4.4.0
  - @bbob/plugin-helper@4.4.0
  - @bbob/types@4.4.0

## 4.3.1

### Patch Changes

- [#281](https://github.com/JiLiZART/BBob/pull/281) [`322f88a`](https://github.com/JiLiZART/BBob/commit/322f88ad423c87252bda10c7dfd8677c8d6c9ced) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Now `@bbob/parser` correctly parses tags like

  ```html
  [url=javascript:alert('XSS ME');]TEXT[/url]
  ```

  to correct attributes

  ```json
  {
    "tag": "url",
    "attrs": {
      "javascript:alert('XSS ME')": "javascript:alert('XSS ME')"
    },
    "content": ["TEXT"],
    "start": {
      "from": 0,
      "to": 38
    },
    "end": {
      "from": 38,
      "to": 42
    }
  }
  ```

  Fixes #300

- Updated dependencies [[`322f88a`](https://github.com/JiLiZART/BBob/commit/322f88ad423c87252bda10c7dfd8677c8d6c9ced)]:
  - @bbob/parser@4.3.1
  - @bbob/plugin-helper@4.3.1
  - @bbob/types@4.3.1

## 4.3.0

### Minor Changes

- [#280](https://github.com/JiLiZART/BBob/pull/280) [`9a69869`](https://github.com/JiLiZART/BBob/commit/9a6986965e986f8ea1f3217439ee639733a72e01) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Now all file protocol urls will be escaped like `file://some/path/to/file` will be converted to `file%3A//some/path/to/file`

- [`24c9655`](https://github.com/JiLiZART/BBob/commit/24c9655e2be9c24ff7552e927b6d32b1782e0a96) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Add support `width` and `height` and `alt` for `[img]` tag

- [#272](https://github.com/JiLiZART/BBob/pull/272) [`0566241`](https://github.com/JiLiZART/BBob/commit/0566241e2315cae0879ecb3ab467c83e99f0cc49) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Added `whitespaceInTags` parsing option (true by default) with this option you can disable parsing `[tags with spaces]` it will be considered as text

  ```js
  import html5 from "@bbob/preset-html5";
  import parse from "@bbob/html";

  const html = parse("[b]lorem[/b] [foo bar] [i]ipsum[/i]", html5(), {
    whitespaceInTags: false,
  });

  console.log(html); // <b>lorem </b> [foo bar] <i>ipsum</i>
  ```

### Patch Changes

- [#291](https://github.com/JiLiZART/BBob/pull/291) [`0edd490`](https://github.com/JiLiZART/BBob/commit/0edd490a245bf50d1cac21645be905287081fae3) Thanks [@longnguyen2004](https://github.com/longnguyen2004)! - fix: proper module resolution in all cases (Node CJS, Node ESM, bundler)

  Allow usages of this library in ESM scenarios (Vite SSR, pure Node using ESM) by fixing incorrect exports of the ESM output (use correct .mjs extension, separate types files for CJS and ESM output, package.json fixes)

  Fixes #232, #214, #135

- [#294](https://github.com/JiLiZART/BBob/pull/294) [`40041a0`](https://github.com/JiLiZART/BBob/commit/40041a06806c1ded21435f102c4c0838e372fce5) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Now `React` preset `@bbob/preset-react` supports `color` tag

  ```js
  import preset from "@bbob/preset-react";
  import { render } from "@bbob/react";

  const html = render(
    "[color=#ff0000]This text should be red[/color]",
    preset()
  );
  ```

- [#297](https://github.com/JiLiZART/BBob/pull/297) [`29f909a`](https://github.com/JiLiZART/BBob/commit/29f909a589bd7b7ac67ec2003b3c7138ce5898cc) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Now `@bbob/parser` correctly parses nested tags like

  ```html
  Hello World[u]Wrong underline[u] This is another text [u]and this, too[/u]
  ```

  to

  ```html
  Hello World[u]Wrong underline[u] This is another text <u>and this, too</u>
  ```

  Fixes #296, #295

- [#290](https://github.com/JiLiZART/BBob/pull/290) [`e943184`](https://github.com/JiLiZART/BBob/commit/e943184294c42e35e161d4c5775aa22731fa2c5a) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Now `@bbob/parser` in context free tags mode correctly parses

  code like

  ```html
  [code][codeButton]text[/codeButton][/code]
  ```

  will be parsed correctly to

  ```html
  <code>[codeButton]text[/codeButton]</code>
  ```

  Fixes #289

- Updated dependencies [[`9a69869`](https://github.com/JiLiZART/BBob/commit/9a6986965e986f8ea1f3217439ee639733a72e01), [`24c9655`](https://github.com/JiLiZART/BBob/commit/24c9655e2be9c24ff7552e927b6d32b1782e0a96), [`0edd490`](https://github.com/JiLiZART/BBob/commit/0edd490a245bf50d1cac21645be905287081fae3), [`40041a0`](https://github.com/JiLiZART/BBob/commit/40041a06806c1ded21435f102c4c0838e372fce5), [`29f909a`](https://github.com/JiLiZART/BBob/commit/29f909a589bd7b7ac67ec2003b3c7138ce5898cc), [`e943184`](https://github.com/JiLiZART/BBob/commit/e943184294c42e35e161d4c5775aa22731fa2c5a), [`0566241`](https://github.com/JiLiZART/BBob/commit/0566241e2315cae0879ecb3ab467c83e99f0cc49)]:
  - @bbob/parser@4.3.0
  - @bbob/types@4.3.0
  - @bbob/plugin-helper@4.3.0

## 4.2.0

### Minor Changes

- [#251](https://github.com/JiLiZART/BBob/pull/251) [`ccab54a`](https://github.com/JiLiZART/BBob/commit/ccab54a4547b67d0ea61644e36ca57fdbe8c6491) Thanks [@JiLiZART](https://github.com/JiLiZART)! - New option flag `caseFreeTags` has been added

  This flag allows to parse case insensitive tags like `[h1]some[/H1]` -> `<h1>some</h1>`

  ```js
  import html from "@bbob/html";
  import presetHTML5 from "@bbob/preset-html5";

  const processed = html(`[h1]some[/H1]`, presetHTML5(), {
    caseFreeTags: true,
  });

  console.log(processed); // <h1>some</h1>
  ```

  Also now you can pass `caseFreeTags` to `parse` function

  ```js
  import { parse } from "@bbob/parser";

  const ast = parse("[h1]some[/H1]", {
    caseFreeTags: true,
  });
  ```

  BREAKING CHANGE: `isTokenNested` function now accepts string `tokenValue` instead of `token`

  Changed codecov.io to coveralls.io for test coverage

### Patch Changes

- [#267](https://github.com/JiLiZART/BBob/pull/267) [`8a9cfd6`](https://github.com/JiLiZART/BBob/commit/8a9cfd67c0f1a9fe6cc8cd74b68b7cdf3d393841) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Fix types for BbobCoreOptions

- Updated dependencies [[`ccab54a`](https://github.com/JiLiZART/BBob/commit/ccab54a4547b67d0ea61644e36ca57fdbe8c6491), [`8a9cfd6`](https://github.com/JiLiZART/BBob/commit/8a9cfd67c0f1a9fe6cc8cd74b68b7cdf3d393841)]:
  - @bbob/parser@4.2.0
  - @bbob/types@4.2.0
  - @bbob/plugin-helper@4.2.0

## 4.1.1

### Patch Changes

- [#248](https://github.com/JiLiZART/BBob/pull/248) [`27c8c4b`](https://github.com/JiLiZART/BBob/commit/27c8c4b869bc0e26905e1b4555036ac65baaa1c6) Thanks [@GetPastTheMonkey](https://github.com/GetPastTheMonkey)! - Removed `defaultProps` and
  Warning for deprecated defaultProps
- Updated dependencies [[`27c8c4b`](https://github.com/JiLiZART/BBob/commit/27c8c4b869bc0e26905e1b4555036ac65baaa1c6)]:
  - @bbob/parser@4.1.1
  - @bbob/plugin-helper@4.1.1
  - @bbob/types@4.1.1

## 4.1.0

### Minor Changes

- [#246](https://github.com/JiLiZART/BBob/pull/246) [`4084874`](https://github.com/JiLiZART/BBob/commit/40848747d4c52a3752ff3803f7643072e916631e) Thanks [@Alteras1](https://github.com/Alteras1)! - feat: Add start and end positions of tag nodes

### Patch Changes

- Updated dependencies [[`4084874`](https://github.com/JiLiZART/BBob/commit/40848747d4c52a3752ff3803f7643072e916631e)]:
  - @bbob/plugin-helper@4.1.0
  - @bbob/parser@4.1.0
  - @bbob/types@4.1.0

## 4.0.3

### Patch Changes

- [#242](https://github.com/JiLiZART/BBob/pull/242) [`16ad521`](https://github.com/JiLiZART/BBob/commit/16ad5216dbdb58f15baa79a7f4596e6281043f5f) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Added `vue3` and `react` examples in `examples` folder

  For `vue2` and `vue3` plugins you can use now `<bbob-bbcode>`, `<BBobBBCode>` and `<BBCode>` tags

- Updated dependencies [[`16ad521`](https://github.com/JiLiZART/BBob/commit/16ad5216dbdb58f15baa79a7f4596e6281043f5f)]:
  - @bbob/parser@4.0.3
  - @bbob/plugin-helper@4.0.3
  - @bbob/types@4.0.3

## 4.0.2

### Patch Changes

- [#238](https://github.com/JiLiZART/BBob/pull/238) [`7f931ee`](https://github.com/JiLiZART/BBob/commit/7f931eee9a6cf9022e14459f265e8c49ffefdb2a) Thanks [@rda-wimi](https://github.com/rda-wimi)! - fix(#237): Ensure types definitions presence in published packages

## 4.0.1

### Patch Changes

- [`dd7696c`](https://github.com/JiLiZART/BBob/commit/dd7696ca4bc5122563d897048f46ca6a16f21de6) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Fixes problem where `@bbob/html@4.0.0` depends on `@bbob/core@3.0.2` instead of `^4.0.0`

- Updated dependencies [[`dd7696c`](https://github.com/JiLiZART/BBob/commit/dd7696ca4bc5122563d897048f46ca6a16f21de6)]:
  - @bbob/parser@4.0.1
  - @bbob/plugin-helper@4.0.1
  - @bbob/types@4.0.1

## 4.0.0

### Major Changes

- [#185](https://github.com/JiLiZART/BBob/pull/185) [`8797f7f`](https://github.com/JiLiZART/BBob/commit/8797f7f363a34b6a53578e0b2f50033cbb6a7eeb) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Now BBob supports Typescript with typings

### Minor Changes

- [#233](https://github.com/JiLiZART/BBob/pull/233) [`270f564`](https://github.com/JiLiZART/BBob/commit/270f5645f8c5b536d61883998a8dc4854f296f37) Thanks [@JiLiZART](https://github.com/JiLiZART)! - ** BREAKING CHANGE **

  `TagNode.create` method now by default pass `null` to content instead of empty array `[]`

  ```js
  // new behavior
  TagNode.create("img").toString(); // -> [img]
  // old behavior
  TagNode.create("img", {}, []).toString(); // -> [img][/img]
  ```

  Migrate all calls of `TagNode.create('test-tag')` to `TagNode.create('test-tag', {}, [])

- [#199](https://github.com/JiLiZART/BBob/pull/199) [`3575982`](https://github.com/JiLiZART/BBob/commit/3575982b280cc45c9cedaf7a059491a324c1b514) Thanks [@JiLiZART](https://github.com/JiLiZART)! - All build processes and CI actions now using PNPM as default Package Manager

### Patch Changes

- Updated dependencies [[`05246b2`](https://github.com/JiLiZART/BBob/commit/05246b2aea846e7cec41fa62aebc41a717208ec5), [`270f564`](https://github.com/JiLiZART/BBob/commit/270f5645f8c5b536d61883998a8dc4854f296f37), [`8797f7f`](https://github.com/JiLiZART/BBob/commit/8797f7f363a34b6a53578e0b2f50033cbb6a7eeb), [`3575982`](https://github.com/JiLiZART/BBob/commit/3575982b280cc45c9cedaf7a059491a324c1b514)]:
  - @bbob/parser@4.0.0
  - @bbob/plugin-helper@4.0.0

## 3.0.2

### Patch Changes

- [#191](https://github.com/JiLiZART/BBob/pull/191) [`0c78831`](https://github.com/JiLiZART/BBob/commit/0c78831372b02216c9be5d95cd8b857c18f81540) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Now HTML5 Preset supports `color` tag

  ```
  [color="red"]Red Text[/color]
  ```

  Also fixes bug with case insensitive tags in `onlyAllowTags`
  Now you can pas `h1` and `H1` and they will be treated as same tags

- Updated dependencies [[`0c78831`](https://github.com/JiLiZART/BBob/commit/0c78831372b02216c9be5d95cd8b857c18f81540)]:
  - @bbob/parser@3.0.2

## 3.0.0

### Major Changes

- [#182](https://github.com/JiLiZART/BBob/pull/182) [`49065d2`](https://github.com/JiLiZART/BBob/commit/49065d239b69e054b360596353d5b810282d259d) Thanks [@JiLiZART](https://github.com/JiLiZART)! - # Vue3 support

  Now you can use `@bbob` parser in `vue3`

  Example usage

  ```shell
  npm i @bbob/vue3 @bbob/preset-vue
  ```

  ```js
  import { defineComponent } from "vue";
  import VueBbob from "@bbob/vue3";

  Vue.use(VueBbob);
  ```

  ```html
  <template>
    <div class="vue3">
      <h2>Generated vue3 here</h2>
      <bbob-bbcode container="div" :plugins="plugins">{{ bbcode }}</bbob-bbcode>
    </div>
  </template>
  <script>
    import { defineComponent } from "vue";
    import preset from "@bbob/preset-vue";

    export default defineComponent({
      name: "App",
      data() {
        return {
          bbcode: "Text [b]bolded[/b] and [i]Some Name[/i]",
          plugins: [preset()],
        };
      },
    });
  </script>
  ```

### Patch Changes

- Updated dependencies [[`49065d2`](https://github.com/JiLiZART/BBob/commit/49065d239b69e054b360596353d5b810282d259d)]:
  - @bbob/parser@3.0.0

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [2.9.0](https://github.com/JiLiZART/bbob/compare/v2.8.3...v2.9.0) (2023-01-29)

**Note:** Version bump only for package @bbob/core

## [2.8.3](https://github.com/JiLiZART/bbob/compare/v2.8.2...v2.8.3) (2022-12-18)

### Bug Fixes

- remove gitHead from package.json ([2b3ffa9](https://github.com/JiLiZART/bbob/commit/2b3ffa93233decdb3f2c93e91bd93582525f9210))

## [2.8.2](https://github.com/JiLiZART/bbob/compare/v2.8.1...v2.8.2) (2022-11-28)

**Note:** Version bump only for package @bbob/core

## [2.8.1](https://github.com/JiLiZART/bbob/compare/v2.8.0...v2.8.1) (2022-05-24)

**Note:** Version bump only for package @bbob/core

# [2.8.0](https://github.com/JiLiZART/bbob/compare/v2.7.0...v2.8.0) (2021-11-28)

### Features

- update core deps ([#120](https://github.com/JiLiZART/bbob/issues/120)) ([da6709d](https://github.com/JiLiZART/bbob/commit/da6709d43799304e62d51cd03921e261308db80f))

### BREAKING CHANGES

- now we use swc.rs as main bundler and transpiler instead of babel

  - jest now uses swc
  - rollup now uses swc

- feat: benchmark now separate package with `npm start` and colored output

  - benchmark as separate package with error throw if package drops performance

- feat: all lerna packages now using scripts/pkg-task

- feat(github): publish to npm and github registry

  - when release was created this action automaticly publish packages to npm and github

- feat(github): move all from Travis CI to Github Actions

  - code analysis and tests now using github actions

- test: increase tests coverage
  - add more tests for @bbob/react, @bbob/vue2 and @bbob/parser

## [2.7.1](https://github.com/JiLiZART/bbob/compare/v2.7.0...v2.7.1) (2021-11-04)

**Note:** Version bump only for package @bbob/core

# [2.7.0](https://github.com/JiLiZART/bbob/compare/v2.5.8...v2.7.0) (2021-05-19)

### Features

- support for vue2 ([#88](https://github.com/JiLiZART/bbob/issues/88)) ([cbccbaf](https://github.com/JiLiZART/bbob/commit/cbccbaf896e675ce70273234577544b7861859f6))
- **parser:** rewrite lexer to make it faster ([#50](https://github.com/JiLiZART/bbob/issues/50)) ([772d422](https://github.com/JiLiZART/bbob/commit/772d422d770b0f7716a86ac82c10eb3baaf77828))

## [2.6.2](https://github.com/JiLiZART/bbob/compare/v2.5.8...v2.6.2) (2020-12-16)

### Features

- **parser:** rewrite lexer to make it faster ([#50](https://github.com/JiLiZART/bbob/issues/50)) ([772d422](https://github.com/JiLiZART/bbob/commit/772d422d770b0f7716a86ac82c10eb3baaf77828))

## [2.6.1](https://github.com/JiLiZART/bbob/compare/v2.5.8...v2.6.1) (2020-12-15)

### Features

- **parser:** rewrite lexer to make it faster ([#50](https://github.com/JiLiZART/bbob/issues/50)) ([772d422](https://github.com/JiLiZART/bbob/commit/772d422d770b0f7716a86ac82c10eb3baaf77828))

# [2.6.0](https://github.com/JiLiZART/bbob/compare/v2.5.8...v2.6.0) (2020-12-10)

### Features

- **parser:** rewrite lexer to make it faster ([#50](https://github.com/JiLiZART/bbob/issues/50)) ([772d422](https://github.com/JiLiZART/bbob/commit/772d422d770b0f7716a86ac82c10eb3baaf77828))

## [2.5.8](https://github.com/JiLiZART/bbob/compare/v2.5.7...v2.5.8) (2020-07-08)

**Note:** Version bump only for package @bbob/core

## [2.5.7](https://github.com/JiLiZART/bbob/compare/v2.5.6...v2.5.7) (2020-07-05)

**Note:** Version bump only for package @bbob/core

## [2.5.6](https://github.com/JiLiZART/bbob/compare/v2.5.5...v2.5.6) (2020-04-12)

**Note:** Version bump only for package @bbob/core

## [2.5.5](https://github.com/JiLiZART/bbob/compare/v2.5.4...v2.5.5) (2020-03-25)

### Features

- **core:** allow to pass dynamic data in options for render ([#59](https://github.com/JiLiZART/bbob/issues/59)) ([0b74be7](https://github.com/JiLiZART/bbob/commit/0b74be78304f8206f1b36627206fb517924e08e4))

<a name="2.5.4"></a>

## [2.5.4](https://github.com/JiLiZART/bbob/compare/v2.4.1...v2.5.4) (2019-09-25)

**Note:** Version bump only for package @bbob/core

<a name="2.5.3"></a>

## [2.5.3](https://github.com/JiLiZART/bbob/compare/v2.4.1...v2.5.3) (2019-08-11)

**Note:** Version bump only for package @bbob/core

<a name="2.5.2"></a>

## [2.5.2](https://github.com/JiLiZART/bbob/compare/v2.4.1...v2.5.2) (2019-06-30)

**Note:** Version bump only for package @bbob/core

<a name="2.5.1"></a>

## [2.5.1](https://github.com/JiLiZART/bbob/compare/v2.4.1...v2.5.1) (2019-06-18)

**Note:** Version bump only for package @bbob/core

<a name="2.5.0"></a>

# [2.5.0](https://github.com/JiLiZART/bbob/compare/v2.4.1...v2.5.0) (2019-06-17)

**Note:** Version bump only for package @bbob/core

<a name="2.4.0"></a>

# [2.4.0](https://github.com/JiLiZART/bbob/compare/v2.3.4...v2.4.0) (2019-03-29)

### Features

- **core:** add tree.messages array and tree.options ([cd2b6fd](https://github.com/JiLiZART/bbob/commit/cd2b6fd))

<a name="2.3.4"></a>

## [2.3.4](https://github.com/JiLiZART/bbob/compare/v2.3.2...v2.3.4) (2019-03-29)

**Note:** Version bump only for package @bbob/core

<a name="2.3.3"></a>

## [2.3.3](https://github.com/JiLiZART/bbob/compare/v2.3.2...v2.3.3) (2019-03-29)

**Note:** Version bump only for package @bbob/core

<a name="2.3.2"></a>

## [2.3.2](https://github.com/JiLiZART/bbob/compare/v2.3.1...v2.3.2) (2019-03-09)

**Note:** Version bump only for package @bbob/core

<a name="2.3.1"></a>

## [2.3.1](https://github.com/JiLiZART/bbob/compare/v2.3.0...v2.3.1) (2019-03-04)

**Note:** Version bump only for package @bbob/core

<a name="2.2.0"></a>

# 2.2.0 (2018-10-11)

### Bug Fixes

- **core:** string walk api test error ([bdd8bbd](https://github.com/JiLiZART/bbob/commit/bdd8bbd))

### Features

- **core:** add helper function to plugin api ([e189a39](https://github.com/JiLiZART/bbob/commit/e189a39))
- **core:** implement plugin api ([ee047e8](https://github.com/JiLiZART/bbob/commit/ee047e8))
- **core:** raw tree property support ([bdfd3f6](https://github.com/JiLiZART/bbob/commit/bdfd3f6))
- new [@bbob](https://github.com/bbob)/html api ([#4](https://github.com/JiLiZART/bbob/issues/4)) ([575c1bb](https://github.com/JiLiZART/bbob/commit/575c1bb))

<a name="2.1.0"></a>

## 2.1.0 (2018-10-07)

- feat(core): raw tree property support ([bdfd3f6](https://github.com/JiLiZART/bbob/commit/bdfd3f6))

<a name="2.0.2"></a>

## [2.0.2](https://github.com/JiLiZART/bbob/compare/@bbob/core@2.0.1...@bbob/core@2.0.2) (2018-10-07)

### Bug Fixes

- **core:** string walk api test error ([bdd8bbd](https://github.com/JiLiZART/bbob/commit/bdd8bbd))

<a name="2.0.1"></a>

## [2.0.1](https://github.com/JiLiZART/bbob/compare/@bbob/core@2.0.0...@bbob/core@2.0.1) (2018-09-23)

**Note:** Version bump only for package @bbob/core

<a name="1.1.0"></a>

# [1.1.0](https://github.com/JiLiZART/bbob/compare/@bbob/core@1.0.6...@bbob/core@1.1.0) (2018-08-09)

### Features

- **core:** add helper function to plugin api ([e189a39](https://github.com/JiLiZART/bbob/commit/e189a39))
- **core:** implement plugin api ([ee047e8](https://github.com/JiLiZART/bbob/commit/ee047e8))

<a name="1.0.6"></a>

## [1.0.6](https://github.com/JiLiZART/bbob/compare/@bbob/core@1.0.5...@bbob/core@1.0.6) (2018-07-13)

**Note:** Version bump only for package @bbob/core

<a name="1.0.5"></a>

## [1.0.5](https://github.com/JiLiZART/bbob/compare/@bbob/core@1.0.4...@bbob/core@1.0.5) (2018-07-11)

**Note:** Version bump only for package @bbob/core

<a name="1.0.4"></a>

## [1.0.4](https://github.com/JiLiZART/bbob/compare/@bbob/core@1.0.3...@bbob/core@1.0.4) (2018-07-10)

**Note:** Version bump only for package @bbob/core

<a name="1.0.3"></a>

## [1.0.3](https://github.com/JiLiZART/bbob/compare/@bbob/core@1.0.2...@bbob/core@1.0.3) (2018-07-10)

**Note:** Version bump only for package @bbob/core
