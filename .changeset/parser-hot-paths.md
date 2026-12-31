---
"@bbob/parser": patch
---

Speed up the parser 1.6–2.3x and make it linear on inputs that used to be quadratic: deeply nested unclosed tags, many distinct tag names, and open brackets that never close.
