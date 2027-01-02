---
"@bbob/preset-html5": patch
---

Keep content that follows a closed tag or `[hr]` in a list out of that tag. `[ul][li]A[/li][li]B[/li][/ul]` now renders two sibling items, and text after a closed tag placed before the first `[*]` stays outside it.
