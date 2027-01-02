/* eslint-disable no-plusplus,no-lonely-if */
import {
  getUniqAttr,
  isStringNode,
  isTagNode,
  N,
  TagNode,
} from "@bbob/plugin-helper";

import type { BBobPluginOptions, PresetTagsDefinition, NodeContent, TagNodeTree, TagNodeObject } from "@bbob/types";

const isStartsWith = (node: string, type: string) => node[0] === type;

const styleAttrs = (attrs?: Record<string, unknown>) => {
  const values = attrs || {}

  return Object.keys(values)
    .reduce<string[]>((acc, key: "color" | "size") => {
      const value = values[key];

      if (typeof value === "string") {
        if (key === "color") {
          return acc.concat(`color:${value};`);
        }

        if (key === "size") {
          return acc.concat(`font-size:${value};`);
        }
      }

      return acc;
    }, [])
    .join(" ");
};

export const toListNodes = (content?: TagNodeTree) => {
  if (content && Array.isArray(content)) {
    // without line breaks or [*], '*' is the only item separator
    const isInline = !content.some((node) =>
      isTagNode(node) ? TagNode.isOf(node, "*") : String(node).endsWith(N)
    );
    // otherwise '*' opens an item only when no text precedes it on the same line
    let isItemStart = true;

    return content.reduce<NodeContent[]>((acc, node) => {
      const listItem = acc[acc.length - 1];
      const canOpenItem = isItemStart;

      if (isInline || !isStringNode(node) || String(node).endsWith(N)) {
        isItemStart = true;
      } else if (String(node).trim()) {
        isItemStart = false;
      }

      // *Entry
      if (canOpenItem && isStringNode(node) && isStartsWith(String(node), "*")) {
        // from '*Entry' to 'Entry'
        const content = String(node).slice(1)

        acc.push(TagNode.create("li", {}, [content]));

        return acc
      }

      // { tag: '*', attrs: {}, content: [] }
      if (isTagNode(node) && TagNode.isOf(node, "*")) {
        acc.push(TagNode.create("li", {}, []));

        return acc
      }

      // the parser sets 'end' only on closed tags, [hr] never holds content
      if (!isTagNode(listItem) || listItem.end || TagNode.isOf(listItem, "hr")) {
        acc.push(node);
        return acc
      }

      if (listItem && isTagNode(listItem) && Array.isArray(listItem.content)) {
        listItem.content = listItem.content.concat(node);

        return acc
      }

      acc.push(node);

      return acc
    }, []);
  }

  return content
};

const renderUrl = (node: TagNodeObject, render: BBobPluginOptions["render"]) =>
  getUniqAttr(node.attrs)
    ? getUniqAttr(node.attrs)
    : render(node.content || []);

const toNode = (
  tag: string,
  attrs: Record<string, unknown>,
  content?: TagNodeTree
) => TagNode.create(tag, attrs, content);

const IMG_ALLOWED_ATTRS = ["width", "height", "alt", "title", "class", "id", "style"];

// strict name pattern: attr names come from user input and are rendered unescaped
const isAllowedImgAttr = (name: string) =>
  IMG_ALLOWED_ATTRS.includes(name) || /^data-[a-z0-9_-]+$/i.test(name);

const toStyle = (style: string) => ({ style });

const toEm = (value: unknown) => `${Number(value) / 10}em`;

export const defineStyleNode = (tag: string, style: string) => (node: TagNodeObject) => toNode(tag, toStyle(style), node.content)

export const defaultTags = (function createTags() {
  const tags: PresetTagsDefinition<string> = {
    center: defineStyleNode("div", "text-align: center;"),
    left: defineStyleNode("div", "text-align: left;"),
    right: defineStyleNode("div", "text-align: right;"),
    b: defineStyleNode("span", "font-weight: bold;"),
    i: defineStyleNode("span", "font-style: italic;"),
    u: defineStyleNode("span", "text-decoration: underline;"),
    s: defineStyleNode("span", "text-decoration: line-through;"),
    url: (node, { render }) =>
        toNode(
            "a",
            {
              href: renderUrl(node, render),
            },
            node.content
        ),
    img: (node, { render }) => {
      const source: Record<string, unknown> = node.attrs || {};
      const attrs: Record<string, unknown> = {};

      // allow-list only: attr names come from user input (GHSA-69g8-5v35-g33w)
      Object.keys(source).filter(isAllowedImgAttr).forEach((name) => {
        attrs[name] = source[name];
      });

      const size = getUniqAttr(source);
      const dimensions = typeof size === "string" && /^([1-9]\d*)(?:x([1-9]\d*))?$/i.exec(size);

      if (dimensions) {
        attrs.width ??= dimensions[1];
        if (dimensions[2]) {
          attrs.height ??= dimensions[2];
        }
      }

      attrs.src = render(node.content);

      return toNode("img", attrs, null);
    },
    quote: (node) => {
      const author = getUniqAttr(node.attrs);
      const paragraph = toNode("p", {}, node.content);
      return toNode("blockquote", {}, author ? [toNode("cite", {}, [String(author)]), paragraph] : [paragraph]);
    },
    youtube: (node, { render }) => {
      const id = render(node.content).trim();
      return /^[a-zA-Z0-9_-]{11}$/.test(id)
        ? toNode("a", { href: `https://www.youtube.com/watch?v=${id}` }, [id])
        : toNode("span", {}, node.content);
    },
    spoiler: ({ attrs, content }) => {
      const label = attrs?.title ?? getUniqAttr(attrs);
      const title = typeof label === "string" && label.trim() ? label : "Spoiler";
      const summary = toNode("summary", {}, [title]);

      const body = Array.isArray(content) ? content : [content ?? null];
      return toNode("details", {}, [summary, ...body]);
    },
    pre: (node) => toNode("pre", {}, node.content),
    code: (node) => {
      const lang = getUniqAttr(node.attrs);
      const attrs = typeof lang === "string" && /^[a-z0-9_+-]+$/i.test(lang)
        ? { class: `language-${lang}` }
        : {};
      return toNode("pre", attrs, node.content);
    },
    style: (node) =>
        toNode("span", toStyle(styleAttrs(node.attrs)), node.content),
    hr: () => toNode("hr", {}, null),
    table: (node) => toNode("table", {}, node.content),
    tr: (node) => toNode("tr", {}, node.content),
    th: (node) => toNode("th", {}, node.content),
    li: (node) => toNode("li", {}, node.content),
    ul: (node) => toNode("ul", {}, toListNodes(node.content)),
    ol: (node) => toNode("ol", {}, toListNodes(node.content)),
    td: (node) => toNode("td", {}, node.content),
    // Lists consume these markers before walking their children.
    "*": (node) => toNode("li", {}, node.content),
    list: (node) => {
      const type = getUniqAttr(node.attrs);

      return toNode(
          type ? "ol" : "ul",
          type ? { type } : {},
          toListNodes(node.content)
      );
    },
    color: (node) =>
        toNode("span", toStyle(`color: ${getUniqAttr(node.attrs)};`), node.content),
    size: (node) =>
        toNode("span", toStyle(`font-size: ${toEm(getUniqAttr(node.attrs))};`), node.content),
  }

  return tags
})();

export default defaultTags;
