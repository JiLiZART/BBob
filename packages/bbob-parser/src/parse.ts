import type { NodeContent, ParseOptions } from "@bbob/types";

import { CLOSE_BRAKET, OPEN_BRAKET, TagNode, } from "@bbob/plugin-helper";

import { createLexer } from "./lexer.js";

import { Token, TYPE_ATTR_NAME, TYPE_ATTR_VALUE, TYPE_NEW_LINE, TYPE_SPACE, TYPE_TAG, TYPE_WORD } from "./Token.js";

import { NodeList } from "./NodeList.js";

const createList = <Type>() => new NodeList<Type>();

function parse(input: string, opts: ParseOptions = {}) {
  const options = opts;
  const openTag = options.openTag || OPEN_BRAKET;
  const closeTag = options.closeTag || CLOSE_BRAKET;
  const allowed = options.onlyAllowTags || [];
  // With exactTagNames the list is matched as given, against the node name
  // the tag gets, and it applies even when empty.
  const exactTagNames = !!options.exactTagNames;
  // A Set keeps the per-tag allow check O(1) however long the allow list is.
  const onlyAllowTags = new Set(
    exactTagNames
      ? allowed
      : allowed.filter(Boolean).map((tag) => tag.toLowerCase()),
  );
  const hasAllowList = exactTagNames || onlyAllowTags.size > 0;
  const caseFreeTags = options.caseFreeTags || false;
  // Shared, never mutated by the callees: avoids allocating a fresh options
  // object on every toString()/toTagStart()/toTagEnd() call.
  const tagOpts = { openTag, closeTag };

  let tokenizer: ReturnType<typeof createLexer> | null = null;

  /**
   * Result AST of nodes
   * @private
   * @type {NodeList}
   */
  const nodes = createList<TagNode>();
  /**
   * Temp buffer of nodes that's nested to another node
   * @private
   */
  const nestedNodes = createList<TagNode>();
  /**
   * Array that new nodes are appended to: the content of the innermost open
   * nested tag, or the root list. Tracked on push/flush of `nestedNodes`, so the
   * per-token append is a plain push instead of a stack lookup plus type checks.
   * @private
   */
  let content = nodes.ref() as NodeContent[];
  /**
   * Temp buffer of nodes [tag..]...[/tag]
   * @private
   * @type {NodeList}
   */
  let activeTagNode: TagNode | null = null;
  /**
   * Temp buffer of tag attributes
   * @private
   * @type {NodeList}
   */
  let activeTagNodesAttrName: string | null = null;

  /**
   * Cache for nested tags checks
   */
  const nestedTagsMap = new Set<string>();
  /**
   * Whether any name in `nestedTagsMap` begins with the open braket. Lets the
   * text-token path skip building a "[value]" string that could never match.
   */
  let nestedTagsMayStartWithBraket = false;

  function getValue(tokenValue: string) {
    return caseFreeTags ? tokenValue.toLowerCase() : tokenValue;
  }

  function isTokenNested(token: Token) {
    const tokenValue = token.getValue();
    const value = getValue(tokenValue);
    const { isTokenNested } = tokenizer || {};

    if (!nestedTagsMap.has(value) && typeof isTokenNested === "function") {
      if (isTokenNested(value)) {
        nestedTagsMap.add(value);

        if (value.charCodeAt(0) === OPEN_BRAKET.charCodeAt(0)) {
          nestedTagsMayStartWithBraket = true;
        }

        return true;
      }
    }

    return nestedTagsMap.has(value);
  }

  /**
   * @private
   */
  function isTagNested(tagName: string) {
    return Boolean(nestedTagsMap.has(getValue(tagName)));
  }

  /**
   * Flushes temp tag nodes and its attributes buffers
   * @private
   */
  function activeTagNodeFlush() {
    if (activeTagNode) {
      activeTagNode = null;
      activeTagNodesAttrName = null;
    }
  }

  /**
   * @private
   */
  function nestedPush(node: TagNode) {
    nestedNodes.push(node);
    content = node.content as NodeContent[];
  }

  /**
   * @private
   */
  function nestedFlush() {
    nestedNodes.flush();

    const parent = nestedNodes.last();

    content = (parent ? parent.content : nodes.ref()) as NodeContent[];
  }

  /**
   * @private
   * @param {Token} token
   */
  function tagHandleStart(token: Token) {
    activeTagNodeFlush();

    const tagNode = TagNode.create(getValue(token.getValue()), {}, [], { from: token.getStart(), to: token.getEnd() });
    const isNested = isTokenNested(token);

    // Named attributes and flags may also have identical keys and values.
    // Keep this distinction out of the public, enumerable attribute map.
    const separator = input[token.getStart() + 1 + token.getValue().length];
    if (separator === " " || separator === "\t") {
      Object.defineProperty(tagNode.attrs, Symbol.for("@bbob/namedAttrs"), { value: true });
    }

    activeTagNode = tagNode;

    if (isNested) {
      nestedPush(tagNode);
    } else {
      content.push(tagNode);
    }
  }

  /**
   * @private
   * @param {Token} token
   */
  function tagHandleEnd(token: Token) {
    const lastNestedNode = nestedNodes.last();
    const tagName = getValue(token.getValue().slice(1));

    activeTagNodeFlush();

    if (lastNestedNode && lastNestedNode.tag === tagName) {
      nestedFlush();
      lastNestedNode.setEnd({ from: token.getStart(), to: token.getEnd() });
      content.push(lastNestedNode);
      return;
    }

    content.push(token.toString(tagOpts));
    if (isTagNested(tagName) && typeof options.onError === "function") {
      const tag = token.getValue();
      const line = token.getLine();
      const column = token.getColumn();

      options.onError({
        tagName: tag,
        lineNumber: line,
        columnNumber: column,
      });
    }
  }

  /**
   * Attribute tokens only mean something right after their tag token
   * @private
   * @param {Token} token
   */
  function attrHandle(token: Token, type: number) {
    if (!activeTagNode) {
      return;
    }

    const tokenValue = token.getValue();

    if (type === TYPE_ATTR_NAME) {
      activeTagNodesAttrName = tokenValue;

      if (tokenValue) {
        activeTagNode.attr(tokenValue, "");
      }
    } else if (type === TYPE_ATTR_VALUE) {
      if (activeTagNodesAttrName) {
        activeTagNode.attr(activeTagNodesAttrName, tokenValue);
        activeTagNodesAttrName = null;
      } else {
        activeTagNode.attr(tokenValue, tokenValue);
      }
    }
  }

  /**
   * @private
   * @param {Token} token
   */
  function onToken(token: Token) {
    const type = token.type;

    // Text is by far the most common token, so it is checked first and costs
    // one push.
    if (type === TYPE_WORD || type === TYPE_SPACE || type === TYPE_NEW_LINE) {
      // `token.toString()` yields "[value]", so this can only match a tag
      // name that literally starts with "[" — possible in principle with a
      // custom openTag, never in practice. Building that string for every
      // text token inside a tag is pure waste, so only do it when the
      // nested-tag set actually holds such a name.
      if (activeTagNode && nestedTagsMayStartWithBraket && isTagNested(token.toString())) {
        activeTagNode.append(token.getValue());
      } else {
        content.push(token.getValue());
      }
    } else if (type === TYPE_TAG) {
      const allowName = exactTagNames ? getValue(token.getName()) : token.getName().toLowerCase();

      if (hasAllowList && !onlyAllowTags.has(allowName)) {
        // Keep the original spelling and attributes without changing the nesting stack.
        activeTagNodeFlush();
        content.push(input.slice(token.getStart(), token.getEnd()));
        return;
      }

      // [tag]
      if (token.isStart()) {
        tagHandleStart(token);
      } else {
        // [/tag]
        tagHandleEnd(token);
      }
    } else {
      attrHandle(token, type);
    }
  }

  const lexer = opts.createTokenizer ? opts.createTokenizer : createLexer;

  tokenizer = lexer(input, {
    onToken,
    openTag,
    closeTag,
    onlyAllowTags: options.onlyAllowTags,
    contextFreeTags: options.contextFreeTags,
    caseFreeTags: options.caseFreeTags,
    enableEscapeTags: options.enableEscapeTags,
    whitespaceInTags: options.whitespaceInTags,
  });

  tokenizer.tokenize();

  // handles situations where we opened tag, but forget to close them
  // for ex [q]test[/q][u]some[/u][q]some [u]some[/u] // forgot to close [/q]
  // so we need to flush nested content to nodes array
  //
  // Every tag still on the stack is unclosed, so all of them dissolve into the
  // root list in document order: opening tag as text, then its content. Walking
  // the stack outermost-first writes each item once; unwinding it innermost-first
  // would re-copy the inner content at every level, which is quadratic in depth.
  const unclosed = nestedNodes.ref();
  const result = nodes.ref() as NodeContent[];

  for (let i = 0; i < unclosed.length; i++) {
    const node = unclosed[i];
    const nodeContent = node.content;

    result.push(node.toTagStart(tagOpts));

    if (Array.isArray(nodeContent)) {
      for (let j = 0; j < nodeContent.length; j++) {
        result.push(nodeContent[j]);
      }
    }
  }

  return nodes.ref();
}

export { parse };
export default parse;
