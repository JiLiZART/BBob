# @bbob/web

## 4.6.0

### Patch Changes

- [`b91cb9c`](https://github.com/JiLiZART/BBob/commit/b91cb9ca77e7322ebd449bc5b892507689fe28a8) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Prevent unknown BBCode and raw HTML text from creating arbitrary HTML elements with the HTML5 preset. Presets can now supply a default tag list and request HTML text escaping. Explicit caller options take precedence. Update these packages together to apply both protections.

- [#351](https://github.com/JiLiZART/BBob/pull/351) [`433ace3`](https://github.com/JiLiZART/BBob/commit/433ace3d746ed389bc2612126126e38dc43f0e58) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Expand the package README with installation steps, usage examples, and guidance on common options.

- Updated dependencies [[`b91cb9c`](https://github.com/JiLiZART/BBob/commit/b91cb9ca77e7322ebd449bc5b892507689fe28a8), [`617d43c`](https://github.com/JiLiZART/BBob/commit/617d43cd2c84e1012a95e35c4c60b36de30092e5), [`1320562`](https://github.com/JiLiZART/BBob/commit/1320562b5881d7a2ea4c571374ed4c3a16054e1a), [`9dc8873`](https://github.com/JiLiZART/BBob/commit/9dc887307980c286fa3ab071456222ac1f799b09), [`b1fd6fe`](https://github.com/JiLiZART/BBob/commit/b1fd6fe609b18bd07928f29756eb7e5cc54e62f8), [`b964f8d`](https://github.com/JiLiZART/BBob/commit/b964f8d0efd70dcfaf4afdb3edad6f55c77c255d), [`433ace3`](https://github.com/JiLiZART/BBob/commit/433ace3d746ed389bc2612126126e38dc43f0e58), [`58f6104`](https://github.com/JiLiZART/BBob/commit/58f61040bac56f679c210d9faac4bcf6c1d0cef5)]:
  - @bbob/types@4.6.0
  - @bbob/core@4.6.0
  - @bbob/html@4.6.0
  - @bbob/preset-html5@4.6.0
  - @bbob/plugin-helper@4.6.0

## 4.5.0

### Minor Changes

- [#269](https://github.com/JiLiZART/BBob/pull/269) [`3f40805`](https://github.com/JiLiZART/BBob/commit/3f408059c1ab96a3021a96cedcf07363182ae06d) Thanks [@JiLiZART](https://github.com/JiLiZART)! - Add `@bbob/angular` standalone component and `@bbob/wc` web component. Export `BBobHTMLOptions` type from `@bbob/html`. `@bbob/html` now drops `on*` event-handler attributes and malformed attribute names when rendering.

### Patch Changes

- Updated dependencies [[`3f40805`](https://github.com/JiLiZART/BBob/commit/3f408059c1ab96a3021a96cedcf07363182ae06d), [`5de1d25`](https://github.com/JiLiZART/BBob/commit/5de1d2551f0c38f78c4463f15b488b85dfa8c424), [`5116e5c`](https://github.com/JiLiZART/BBob/commit/5116e5cdbc8ca74fb0bdcead68cdd886582639c2)]:
  - @bbob/html@4.5.0
  - @bbob/core@4.5.0
  - @bbob/plugin-helper@4.5.0
  - @bbob/preset-html5@4.5.0
  - @bbob/types@4.5.0
