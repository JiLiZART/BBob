// Run against built package exports, outside Jest's source aliases.
import assert from 'node:assert/strict'
import html from '@bbob/html'
import preset from '@bbob/preset-html5'

assert.equal(
  html('[url=https://example.com]Docs[/url]', preset()),
  '<a href="https://example.com">Docs</a>',
)
