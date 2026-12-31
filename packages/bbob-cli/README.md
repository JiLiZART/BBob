# @bbob/cli

[![install size](https://packagephobia.now.sh/badge?p=@bbob/cli)](https://packagephobia.now.sh/result?p=@bbob/cli) [![Known Vulnerabilities](https://snyk.io/test/github/JiLiZART/bbob/badge.svg?targetFile=packages%2Fbbob-cli%2Fpackage.json)](https://snyk.io/test/github/JiLiZART/bbob?targetFile=packages%2Fbbob-cli%2Fpackage.json)

Convert BBCode on standard input to HTML on standard output using `@bbob/preset-html5`.

## Install

```sh
npm install --global @bbob/cli
```

## Usage

```sh
printf '%s' '[i]Text[/i]' | bbob
# <span style="font-style: italic;">Text</span>
```

To try it without a global installation, pipe the same input to `npx @bbob/cli`.

## Convert a file

```sh
printf '%s' '[url=https://example.com]Docs[/url]' > post.bbcode
bbob < post.bbcode > post.html
cat post.html
# <a href="https://example.com">Docs</a>
```

The command reads UTF-8 input until the stream ends, then writes the converted document.
Use shell redirection for file paths. In an interactive terminal on macOS or Linux, press Ctrl+D on an empty line to end input.

For custom tags, parser options or plain text output, use `@bbob/html` in JavaScript.
