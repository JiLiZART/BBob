/* eslint-disable no-plusplus,no-param-reassign */
import {
  OPEN_BRAKET,
  CLOSE_BRAKET,
  QUOTEMARK,
  BACKSLASH,
  SLASH,
  SPACE,
  TAB,
  EQ,
  N,
} from '@bbob/plugin-helper';
import type { LexerOptions, LexerTokenizer } from "@bbob/types";

import {
  Token, TYPE_ATTR_NAME, TYPE_ATTR_VALUE, TYPE_NEW_LINE, TYPE_SPACE, TYPE_TAG, TYPE_WORD,
} from './Token.js';
import { trimChar, unquote } from './utils.js';

// for cases <!-- -->
const EM = '!';

// Char codes for the reserved/structural characters. Comparing numeric codes
// avoids allocating 1-char strings on every character in the hot scan loops.
const CODE_QUOTEMARK = QUOTEMARK.charCodeAt(0);
const CODE_BACKSLASH = BACKSLASH.charCodeAt(0);
const CODE_SPACE = SPACE.charCodeAt(0);
const CODE_TAB = TAB.charCodeAt(0);
const CODE_EQ = EQ.charCodeAt(0);
const CODE_N = N.charCodeAt(0);
const CODE_SLASH = SLASH.charCodeAt(0);
const CODE_EM = EM.charCodeAt(0);

export function createTokenOfType(type: number, value: string, r = 0, cl = 0, p = 0, e = 0) {
  return new Token(type, value, r, cl, p, e);
}

const TAG_STATE_NAME = 0;
const TAG_STATE_ATTR = 1;
const TAG_STATE_VALUE = 2;

const END_POS_OFFSET = 2;  // length + start position offset

/**
 * Number of distinct tag names `isTokenNested` resolves with a plain buffer
 * search before it indexes every closing tag of the buffer in one pass.
 * Real documents use a handful of tag names and never get there; an input made
 * of thousands of distinct names would otherwise cost one buffer scan per name.
 */
const NESTED_SCAN_LIMIT = 16;

const isWhiteSpaceCode = (code: number) => code === CODE_SPACE || code === CODE_TAB;
const validAttrName = (code: number) => !(code === CODE_EQ || isWhiteSpaceCode(code));
const isSpecialCode = (code: number) => code === CODE_EQ || code === CODE_SPACE || code === CODE_TAB;
// Both trimChar and unquote only ever act on quotemarks, so an unquoted value
// (the common case) can skip them entirely.
const unq = (val: string) => (
  val.indexOf(QUOTEMARK) === -1 ? val : unquote(trimChar(val, QUOTEMARK))
);

function findNameEnd(source: string, start: number) {
  let end = start;
  while (end < source.length && validAttrName(source.charCodeAt(end))) {
    end++;
  }
  return end;
}

function findAttributeValueEnd(source: string, start: number, singleValue: boolean) {
  let inQuotes = false;
  for (let i = start; i < source.length; i++) {
    const code = source.charCodeAt(i);
    if (code === CODE_QUOTEMARK && source.charCodeAt(i - 1) !== CODE_BACKSLASH) {
      inQuotes = !inQuotes;
      // A closing quote ends the value unless '=' or whitespace follows it.
      if (!inQuotes && !isSpecialCode(source.charCodeAt(i + 1))) {
        return i;
      }
    }

    if (!inQuotes && !singleValue && isWhiteSpaceCode(code)) {
      return i;
    }
  }
  return source.length;
}

export function createLexer(buffer: string, options: LexerOptions = {}): LexerTokenizer {
  let row = 0;
  let prevCol = 0;
  let col = 0;
  // Cursor into `buffer`. Kept in a local instead of a CharGrabber so the main
  // loop reads and moves it without a method call per step.
  let pos = 0;

  let contextFreeTag = '';
  // `[/tag]` form of the active context free tag, lowercased once when it opens.
  let contextFreeEndTag = '';
  // Token count is far smaller than char count; grow on demand rather than
  // reserving one slot per character.
  const tokens: Token[] = [];
  const openTag = options.openTag || OPEN_BRAKET;
  const closeTag = options.closeTag || CLOSE_BRAKET;
  const escapeTags = !!options.enableEscapeTags;
  const noSpaceInTags = options.whitespaceInTags === false;
  const contextFreeTags = (options.contextFreeTags || [])
    .filter(Boolean)
    .map((tag) => tag.toLowerCase());
  const caseFreeTags = options.caseFreeTags || false;
  const nestedMap = new Map<string, boolean>();
  const onToken = options.onToken || null;
  const bufferLen = buffer.length;

  // Structural delimiters are single characters (the char-by-char scan assumes
  // this); cache their codes for numeric comparison in the hot loops.
  const openTagCode = openTag.charCodeAt(0);
  const closeTagCode = closeTag.charCodeAt(0);

  const isCharReservedCode = (code: number) => code === closeTagCode
    || code === openTagCode || code === CODE_QUOTEMARK || code === CODE_BACKSLASH
    || code === CODE_SPACE || code === CODE_TAB || code === CODE_EQ
    || code === CODE_N || code === CODE_EM;
  const isCharTokenCode = (code: number) => code !== openTagCode
    && code !== CODE_SPACE && code !== CODE_TAB && code !== CODE_N;
  const isEscapableCode = (code: number) => (code === openTagCode
    || code === closeTagCode || code === CODE_BACKSLASH);
  const setupContextFreeTag = (name: string, isClosingTag?: boolean) => {
    // Runs for every tag token, but can only ever do anything when
    // contextFreeTags is configured. With none, `contextFreeTag` stays '' for
    // the whole parse, so skip the toLowerCase() alloc and the isTokenNested
    // buffer scan that every tag would otherwise pay for.
    if (contextFreeTags.length === 0) {
      return;
    }

    if (contextFreeTag !== '' && isClosingTag) {
      contextFreeTag = '';
    }

    // Gate the cheap array membership test before the buffer-scanning
    // isTokenNested: a tag not in contextFreeTags can never open one.
    const tagName = name.toLowerCase()

    if (contextFreeTag === '' && contextFreeTags.includes(tagName) && isTokenNested(name)) {
      contextFreeTag = tagName;
      contextFreeEndTag = toEndTag(tagName).toLowerCase();
    }
  };
  const toEndTag = (tagName: string) => `${openTag}${SLASH}${tagName}${closeTag}`

  // Position of the first closeTag at or after the last searched position.
  // The cursor only moves forward, so a hit stays the answer until the cursor
  // passes it, and a miss stays a miss for the rest of the buffer. Without this
  // every openTag re-scanned the buffer up to the next closeTag (twice), which
  // is quadratic for input like "[a[a[a...".
  let closeIdx = -1;
  let closeExhausted = false;

  // An odd run of backslashes escapes the delimiter immediately after it.
  function isEscaped(index: number) {
    let escaped = false;
    for (let i = index - 1; i >= 0 && buffer.charCodeAt(i) === CODE_BACKSLASH; i--) {
      escaped = !escaped;
    }
    return escaped;
  }

  function findDelimiter(source: string, delimiter: string, from: number, offset = 0) {
    let index = source.indexOf(delimiter, from);
    while (escapeTags && index !== -1 && isEscaped(offset + index)) {
      // Resume past the match, even for consecutive escaped delimiters.
      index = source.indexOf(delimiter, index + 1);
    }
    return index;
  }

  function unescapeAttribute(value: string) {
    let result = '';
    for (let i = 0; i < value.length; i++) {
      if (value.charCodeAt(i) === CODE_BACKSLASH && isEscapableCode(value.charCodeAt(i + 1))) {
        i++;
      }
      result += value[i];
    }
    return result;
  }

  function attributeValue(value: string) {
    const needsUnescaping = escapeTags && value.includes(BACKSLASH);
    return unq(needsUnescaping ? unescapeAttribute(value) : value);
  }

  function findCloseTag(from: number) {
    if (closeExhausted) {
      return -1;
    }

    if (closeIdx < from) {
      closeIdx = findDelimiter(buffer, closeTag, from);
      closeExhausted = closeIdx === -1;
    }

    return closeIdx;
  }

  /**
   * Emits newly created token to subscriber
   *
   * @param {number} type - 1 - word, 2 - tag, 3 - attr-name, 4 - attr-value, 5 - space, 6 - new-line
   * @param {string} value - token value
   * @param {number} startPos - start position
   * @param {number} endPos - end position
   */
  function emitToken(type: number, value: string, startPos = 0, endPos = 0) {
    const token = new Token(type, value, row, prevCol, startPos, endPos);

    if (onToken !== null) {
      onToken(token);
    }

    prevCol = col;
    tokens.push(token);
  }

  /**
   * Tokenizes the name and attributes of `[tag attr=value ...]`.
   * Runs with the cursor on the first char after openTag.
   *
   * Scans `tagStr` with a local index: every attribute char used to go through
   * a grabber method plus a predicate closure allocated per attribute.
   *
   * @param {string} tagStr - tag body, everything between openTag and closeTag
   */
  function stateAttrs(tagStr: string) {
    const startPos = pos;
    const len = tagStr.length;

    pos += len;

    // Only the tag name (part before the first '=') is needed here; slice it out
    // instead of split()-ing the whole tag string into an array.
    const eqIdx = tagStr.indexOf(EQ);
    const tagName = eqIdx === -1 ? tagStr : tagStr.slice(0, eqIdx);
    const isEndTag = tagStr.charCodeAt(0) === CODE_SLASH;
    const isSingleAttrTag = tagName.indexOf(SPACE) === -1;
    // in cases when we have [url=someval]GET[/url] and we don't need to parse all
    const isSingleValueTag = !isEndTag && isSingleAttrTag

    let tagMode = TAG_STATE_NAME;
    let i = 0;

    while (i < len) {
      const start = i;

      if (tagMode === TAG_STATE_VALUE) {
        i = findAttributeValueEnd(tagStr, start, isSingleValueTag);
        const value = tagStr.substring(start, i);

        // the scanned chars plus the one that ended the value
        i++;
        col += i - start;

        emitToken(TYPE_ATTR_VALUE, attributeValue(value));

        if (tagStr.charCodeAt(i - 1) === CODE_QUOTEMARK) {
          prevCol++;
        }

        tagMode = i === len ? TAG_STATE_NAME : TAG_STATE_ATTR;
      } else {
        i = findNameEnd(tagStr, start);
        const name = tagStr.substring(start, i);

        if (tagMode === TAG_STATE_ATTR) {
          const isEnd = i === len;
          const isValue = isEnd || tagStr.charCodeAt(i) !== CODE_EQ;

          i++;
          col += i - start;

          if (isValue) {
            emitToken(TYPE_ATTR_VALUE, attributeValue(name));
          } else {
            emitToken(TYPE_ATTR_NAME, name);
          }

          if (isEnd) {
            tagMode = TAG_STATE_NAME;
          } else {
            tagMode = isValue ? TAG_STATE_ATTR : TAG_STATE_VALUE;
          }
        } else {
          col += i - start;

          emitToken(TYPE_TAG, name, startPos + start - 1, startPos + len + 1);

          setupContextFreeTag(name);

          i++;
          col++;
          prevCol++;

          if (isSingleValueTag || tagStr.indexOf(EQ, i) === -1) {
            tagMode = TAG_STATE_VALUE;
          } else {
            tagMode = TAG_STATE_ATTR;
          }
        }
      }
    }

    // skip closeTag
    pos++;
    col++;
  }

  /**
   * Runs with the cursor on an openTag that may start a tag. Emits either the
   * tag tokens, or the openTag itself as a word when it turns out not to be one.
   */
  function stateTag() {
    const openPos = pos;
    const nextCode = openPos + 1 < bufferLen ? buffer.charCodeAt(openPos + 1) : -1;

    // skip openTag
    pos++;
    col++;

    // A reserved char right after openTag can never start a tag: bail out
    // before looking at the rest.
    if (isCharReservedCode(nextCode) || pos === bufferLen) {
      emitToken(TYPE_WORD, buffer[openPos]);

      return;
    }

    // detect case where we have '[My word [tag][/tag]' or we have '[My last line word'
    const closePos = findCloseTag(pos);
    // tag body: everything between openTag and closeTag
    const substr = closePos > pos ? buffer.substring(pos, closePos) : '';

    if (
      substr.length === 0
      || findDelimiter(substr, openTag, 0, pos) !== -1
      // Only pay for the space scan when whitespace is actually restricted.
      || (noSpaceInTags && substr.indexOf(SPACE) >= 0)
    ) {
      emitToken(TYPE_WORD, buffer[openPos]);

      return;
    }

    // [/myTag]
    const isClosingTag = substr.charCodeAt(0) === CODE_SLASH;

    // [url] or [/url], no attributes: `substr` already holds exactly the tag
    // name, consume it directly instead of re-scanning char by char.
    if (isClosingTag || substr.indexOf(EQ) === -1) {
      const consumed = substr.length + 1; // name + closeTag

      pos += consumed;
      col += consumed;

      emitToken(TYPE_TAG, substr, openPos, openPos + substr.length + END_POS_OFFSET);

      setupContextFreeTag(substr, isClosingTag);

      return;
    }

    stateAttrs(substr);
  }

  function stateWord() {
    const currCode = buffer.charCodeAt(pos);

    if (currCode === CODE_N) {
      emitToken(TYPE_NEW_LINE, N);

      pos++;
      col = 0;
      prevCol = 0;
      row++;

      return;
    }

    if (isWhiteSpaceCode(currCode)) {
      // Same direct scan as the word path below.
      const start = pos;
      let end = start + 1;

      while (end < bufferLen && isWhiteSpaceCode(buffer.charCodeAt(end))) {
        end++;
      }

      pos = end;
      col += end - start;

      emitToken(TYPE_SPACE, buffer.substring(start, end));

      return;
    }

    if (currCode === openTagCode) {
      if (contextFreeTag) {
        // Inside a context free tag only its own closing tag is a tag.
        const foundTag = buffer.substring(pos, pos + contextFreeEndTag.length);

        if (foundTag.toLowerCase() === contextFreeEndTag) {
          stateTag();

          return;
        }
      } else if (findCloseTag(pos) !== -1) {
        stateTag();

        return;
      }

      emitToken(TYPE_WORD, buffer[pos]);

      pos++;
      col++;
      prevCol++;

      return;
    }

    if (escapeTags && currCode === CODE_BACKSLASH) {
      const nextCode = pos + 1 < bufferLen ? buffer.charCodeAt(pos + 1) : -1;

      // skip the \ without emitting anything
      pos++;
      col++;

      if (isEscapableCode(nextCode)) {
        // skip past the [, ] or \ as well
        pos++;
        col++;

        emitToken(TYPE_WORD, buffer[pos - 1]);

        return;
      }

      emitToken(TYPE_WORD, BACKSLASH);

      return;
    }

    // Hottest loop of the lexer (every plain word). Scan the buffer directly,
    // so the per-char test is inlined into this one call site.
    const start = pos;
    let end = start + 1; // current char is already known to be a word char

    if (escapeTags) {
      // a backslash may start an escape, so it ends the word
      while (end < bufferLen && isCharTokenCode(buffer.charCodeAt(end))
        && buffer.charCodeAt(end) !== CODE_BACKSLASH) {
        end++;
      }
    } else {
      while (end < bufferLen && isCharTokenCode(buffer.charCodeAt(end))) {
        end++;
      }
    }

    pos = end;
    col += end - start;

    emitToken(TYPE_WORD, buffer.substring(start, end));
  }

  function tokenize() {
    while (pos < bufferLen) {
      stateWord();
    }

    return tokens;
  }

  let lowercaseBuffer: string | null = null;
  // Names of every closing tag in the buffer, built on demand.
  let closingTagNames: Set<string> | null = null;
  let nestedScans = 0;

  /**
   * Collects the name of every `[/name]` in `source` in a single pass.
   * Names holding an openTag are left out, the caller searches for those.
   */
  function collectClosingTagNames(source: string, open: string, close: string) {
    const names = new Set<string>();
    const prefix = open + SLASH;
    let closeAt = -1;
    let start = source.indexOf(prefix);

    while (start !== -1) {
      const nameStart = start + prefix.length;

      if (closeAt < nameStart) {
        closeAt = source.indexOf(close, nameStart);

        if (closeAt === -1) {
          break;
        }
      }

      const nextOpen = source.indexOf(open, nameStart);

      if (nextOpen === -1 || nextOpen >= closeAt) {
        names.add(source.substring(nameStart, closeAt));
      }

      start = source.indexOf(prefix, start + 1);
    }

    return names;
  }

  function isTokenNested(tokenValue: string) {
    // Key the cache by the raw tag name: building the `[/name]` form on every
    // call allocated a string per tag token, when only a cache miss needs it.
    const cached = nestedMap.get(tokenValue);

    if (cached !== undefined) {
      return cached;
    }

    let source = buffer;
    let needle = toEndTag(tokenValue);

    if (caseFreeTags) {
      if (!lowercaseBuffer) lowercaseBuffer = buffer.toLowerCase();

      source = lowercaseBuffer;
      needle = needle.toLowerCase();
    }

    let status: boolean | null = null;

    // The one-pass index answers exactly what the search does, but only for
    // single char delimiters and a name that holds neither of them.
    if (++nestedScans > NESTED_SCAN_LIMIT && needle.length === tokenValue.length + 3) {
      const open = needle[0];
      const close = needle[needle.length - 1];
      const name = needle.slice(2, -1);

      if (name.indexOf(open) === -1 && name.indexOf(close) === -1) {
        if (closingTagNames === null) {
          closingTagNames = collectClosingTagNames(source, open, close);
        }

        status = closingTagNames.has(name);
      }
    }

    if (status === null) {
      status = source.indexOf(needle) > -1;
    }

    nestedMap.set(tokenValue, status);

    return status;
  }

  return {
    tokenize,
    isTokenNested,
  };
}
