---
"@bbob/parser": patch
---

Preserve the original casing, attributes, and closing tags of BBCode excluded by `onlyAllowTags`, even when `caseFreeTags` is enabled. Disallowed closing tags no longer close surrounding allowed tags. Fixes [#346](https://github.com/JiLiZART/BBob/issues/346).
