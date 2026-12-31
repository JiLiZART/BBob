---
"@bbob/types": patch
"@bbob/parser": patch
"@bbob/core": patch
"@bbob/preset": patch
"@bbob/html": patch
"@bbob/preset-html5": patch
"@bbob/angular": patch
"@bbob/wc": patch
---

Prevent unknown BBCode and raw HTML text from creating arbitrary HTML elements with the HTML5 preset. Presets can now supply a default tag list and request HTML text escaping. Explicit caller options take precedence. Update these packages together to apply both protections.
