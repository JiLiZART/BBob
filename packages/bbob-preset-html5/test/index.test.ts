import html, { render } from '@bbob/html'
import core from '@bbob/core'

import preset from '../src'

const parse = (input: string) => {
  const tree = core(preset()).process(input, { render })

  return html(input, preset())
};

describe('@bbob/preset-html5', () => {
  test.each([true, false])('preserves disallowed tags with caseFreeTags=%s', (caseFreeTags) => {
    const options = { caseFreeTags, onlyAllowTags: ['b'] };
    const bold = '<span style="font-weight: bold;">Test</span>';

    expect(html('[Test] [b]Test[/b]', preset(), options)).toBe(`[Test] ${bold}`);
    expect(html('[Foo=bar][/foo] [b]Test[/b]', preset(), options)).toBe(`[Foo=bar][/foo] ${bold}`);
  });

  test('a disallowed closing tag leaves the surrounding tag open', () => {
    expect(html('[b]before[/Foo]after[/b]', preset(), { onlyAllowTags: ['b'] }))
      .toBe('<span style="font-weight: bold;">before[/Foo]after</span>');
  });

  test('[b]bolded text[/b]', () => {
    const input = '[b]bolded text[/b]';
    const result = '<span style="font-weight: bold;">bolded text</span>';
    expect(parse(input)).toBe(result);
  });

  test('[i]italicized text[/i]', () => {
    const input = '[i]italicized text[/i]';
    const result = '<span style="font-style: italic;">italicized text</span>';
    expect(parse(input)).toBe(result);
  });

  test('[u]underlined text[/u]', () => {
    const input = '[u]underlined text[/u]';
    const result = '<span style="text-decoration: underline;">underlined text</span>';
    expect(parse(input)).toBe(result);
  });

  test('[s]strikethrough text[/s]', () => {
    const input = '[s]strikethrough text[/s]';
    const result = '<span style="text-decoration: line-through;">strikethrough text</span>';
    expect(parse(input)).toBe(result);
  });

  test.each([
    ['[url fakeUnique=fakeUnique]T[/url]', '<a href="T">T</a>'],
    ['[url a=b hidden]T[/url]', '<a href="T">T</a>'],
    ['[url=https://example.org/]T[/url]', '<a href="https://example.org/">T</a>'],
  ])('renders %s', (input, expected) => {
    expect(html(input, preset())).toBe(expected)
  })

  test('[url]https://en.wikipedia.org[/url]', () => {
    const input = '[url]https://en.wikipedia.org[/url]';
    const result = '<a href="https://en.wikipedia.org">https://en.wikipedia.org</a>';

    expect(parse(input)).toBe(result);
  });

  test('[url=http://step.pgc.edu/]ECAT[/url]', () => {
    const input = '[url=http://step.pgc.edu/]ECAT[/url]';
    const result = '<a href="http://step.pgc.edu/">ECAT</a>';

    expect(parse(input)).toBe(result);
  });

  test('[img]https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Go-home-2.svg/100px-Go-home-2.svg.png[/img]', () => {
    const input = '[img]https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Go-home-2.svg/100px-Go-home-2.svg.png[/img]';
    const result = '<img src="https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Go-home-2.svg/100px-Go-home-2.svg.png"/>';

    expect(parse(input)).toBe(result);
  });

  test('[img]https://tw.greywool.com/i/e3Ph5.png[/img]', () => {
    const input = '[img]https://tw.greywool.com/i/e3Ph5.png[/img]';
    const result = '<img src="https://tw.greywool.com/i/e3Ph5.png"/>';

    expect(parse(input)).toBe(result);
  });

  test('[img width="100" height="50" alt="Lubeck city gate" title="This is one of the medieval city gates of Lubeck"]https://www.bbcode.org/images/lubeck_small.jpg[/img]', () => {
    const input = '[img width="100" height="50" alt="Lubeck city gate" title="This is one of the medieval city gates of Lubeck"]https://www.bbcode.org/images/lubeck_small.jpg[/img]';
    const result = '<img width="100" height="50" alt="Lubeck city gate" title="This is one of the medieval city gates of Lubeck" src="https://www.bbcode.org/images/lubeck_small.jpg"/>';

    expect(parse(input)).toBe(result);
  });

  describe('GHSA-69g8-5v35-g33w: img drops non allow-listed attributes', () => {
    test('event handler', () => {
      expect(parse('[img onerror="alert(1)"]x[/img]')).toBe('<img src="x"/>');
    });

    test('event handler with onlyAllowTags', () => {
      expect(html('[img onerror="alert(1)"]x[/img]', preset(), { onlyAllowTags: ['img'] }))
        .toBe('<img src="x"/>');
    });

    test('keeps width, drops onerror', () => {
      expect(parse('[img width=10 onerror="alert(1)"]x[/img]')).toBe('<img width="10" src="x"/>');
    });

    test('keeps class, id, style and data-* attributes', () => {
      expect(parse('[img class="a b" id="pic" style="width: 10px" data-foo="bar" onerror="alert(1)"]x[/img]'))
        .toBe('<img class="a b" id="pic" style="width: 10px" data-foo="bar" src="x"/>');
    });

    test('drops malformed data-* names', () => {
      expect(parse('[img data-="1" data-a/onerror="alert(1)" data-a>b="1"]x[/img]')).not.toMatch(/onerror|data-/);
    });

    test('invalid attribute name', () => {
      expect(parse('[img "x"=1]x[/img]')).toBe('<img src="x"/>');
    });

    test('user supplied src attr does not override content', () => {
      expect(parse('[img src="y" onload="alert(1)"]x[/img]')).toBe('<img src="x"/>');
    });
  });

  test.each([
    ['[spoiler]text[/spoiler]', 'Spoiler'],
    ['[spoiler title=title]text[/spoiler]', 'title'],
    ['[spoiler title="   "]text[/spoiler]', 'Spoiler'],
    ['[spoiler title="<b>secret</b>"]text[/spoiler]', '&lt;b&gt;secret&lt;/b&gt;'],
    ['[spoiler title="Plot twist" open=true]text[/spoiler]', 'Plot twist'],
  ])('renders %s as a closed disclosure', (input, title) => {
    expect(parse(input)).toBe(`<details><summary>${title}</summary>text</details>`);
  });

  test('preserves formatting inside a spoiler', () => {
    expect(parse('[spoiler]A [b]secret[/b][/spoiler]')).toBe(
      '<details><summary>Spoiler</summary>A <span style="font-weight: bold;">secret</span></details>'
    );
  });

  test.each([
    ['[center]Hi[/center]', '<div style="text-align: center;">Hi</div>'],
    ['[left]Hi[/left]', '<div style="text-align: left;">Hi</div>'],
    ['[right]Hi[/right]', '<div style="text-align: right;">Hi</div>'],
    ['[pre]a  b[/pre]', '<pre>a  b</pre>'],
    ['[th onclick=bad]Head[/th]', '<th>Head</th>'],
    ['[ul][li]A[/li][/ul]', '<ul><li>A</li></ul>'],
    ['[ol][*]A[*]B[/ol]', '<ol><li>A</li><li>B</li></ol>'],
    ['[spoiler=Hint]Text[/spoiler]', '<details><summary>Hint</summary>Text</details>'],
    ['[code=js]a < b[/code]', '<pre class="language-js">a &lt; b</pre>'],
    ['[youtube]abcdef12345[/youtube]', '<a href="https://www.youtube.com/watch?v=abcdef12345">abcdef12345</a>'],
    ['[youtube]bad/id[/youtube]', '<span>bad/id</span>'],
  ])('renders %s', (input, expected) => {
    expect(html(input, preset())).toBe(expected)
  })

  test('[quote="author"]quoted text[/quote]', () => {
    const input = '[quote="author"]quoted text[/quote]';
    const result = '<blockquote><cite>author</cite><p>quoted text</p></blockquote>';

    expect(parse(input)).toBe(result);
  });

  test('[code]monospaced text[/code]', () => {
    const input = '[code]monospaced text[/code]';
    const result = '<pre>monospaced text</pre>';

    expect(parse(input)).toBe(result);
  });

  test('[style size="15px"]Large Text[/style]', () => {
    const input = '[style size="15px"]Large Text[/style]';
    const result = '<span style="font-size:15px;">Large Text</span>';

    expect(parse(input)).toBe(result);
  });

  test('[style color="red"]Red Text[/style]', () => {
    const input = '[style color="red"]Red Text[/style]';
    const result = '<span style="color:red;">Red Text</span>';

    expect(parse(input)).toBe(result);
  });

  test('[color="red"]Red Text[/color]', () => {
    const input = '[color="red"]Red Text[/color]';
    const result = '<span style="color: red;">Red Text</span>';

    expect(parse(input)).toBe(result);
  });

  test(`[list][*]Entry 1[/list]`, () => {
    const input = `[list][*]Entry 1[*]Entry 2[/list]`;
    const result = '<ul><li>Entry 1</li><li>Entry 2</li></ul>';

    expect(parse(input)).toBe(result);
  });

  test(`[LIST][*]Entry 1[/LIST] with caseFreeTags`, () => {
    const input = `[LIST][*]Entry 1[*]Entry 2[/LIST]`;
    const result = '<ul><li>Entry 1</li><li>Entry 2</li></ul>';

    expect(html(input, preset(), { caseFreeTags: true })).toBe(result);
  });

  test(`[list]*Entry 1[/list]`, () => {
    const input = `
    [list]
    *Entry 1
    *Entry 2
    [/list]`;
    const result = `
    <ul>
    <li>Entry 1
    </li><li>Entry 2
    </li></ul>`;

    expect(parse(input)).toBe(result);
  });

  test.each([
    ['[list][*]5 * 3 = 15[/list]', '<ul><li>5 * 3 = 15</li></ul>'],
    ['[list][*]price *tax free[/list]', '<ul><li>price *tax free</li></ul>'],
    ['[list]*5 * 3 = 15\n*two[/list]', '<ul><li>5 * 3 = 15\n</li><li>two</li></ul>'],
  ])('keeps an asterisk in the middle of a line: %j', (input, result) => {
    expect(parse(input)).toBe(result);
  });

  test.each([
    ['[list]*one[/list]', '<ul><li>one</li></ul>'],
    ['[list]\r\n*one\r\n\t *two[/list]', '<ul>\r\n<li>one\r\n\t </li><li>two</li></ul>'],
    ['[list] *Entry 1 *Entry 2 [/list]', '<ul> <li>Entry 1 </li><li>Entry 2 </li></ul>'],
    ['[list]*5 *3[/list]', '<ul><li>5 </li><li>3</li></ul>'],
    ['[list]*a *b[list][*]5 * 3[/list][/list]', '<ul><li>a </li><li>b<ul><li>5 * 3</li></ul></li></ul>'],
    ['[list][*]one\n*two[/list]', '<ul><li>one\n</li><li>two</li></ul>'],
    ['[list]*one[list]*inner[/list]*two[/list]', '<ul><li>one<ul><li>inner</li></ul></li><li>two</li></ul>'],
  ])('starts an item with an asterisk: %j', (input, result) => {
    expect(parse(input)).toBe(result);
  });

  test.each([
    ['[list][b]Title[/b] text[*]one[/list]', '<ul><span style="font-weight: bold;">Title</span> text<li>one</li></ul>'],
    ['[list][img]a.png[/img] text[/list]', '<ul><img src="a.png"/> text</ul>'],
    ['[list][hr]text[/list]', '<ul><hr/>text</ul>'],
    ['[list][list][*]a[/list] text[/list]', '<ul><ul><li>a</li></ul> text</ul>'],
    ['[ul][li]A[/li][li]B[/li][/ul]', '<ul><li>A</li><li>B</li></ul>'],
    ['[ol]\n[li]A[/li]\n[li]B[/li]\n[/ol]', '<ol>\n<li>A</li>\n<li>B</li>\n</ol>'],
  ])('keeps content after a closed tag out of that tag: %j', (input, result) => {
    expect(parse(input)).toBe(result);
  });

  test.each([
    ['[list][*]a [b]c[/b] d[*]e[/list]', '<ul><li>a <span style="font-weight: bold;">c</span> d</li><li>e</li></ul>'],
    ['[list][li]A[/list]', '<ul><li>A</li></ul>'],
    ['[list][li]A[*]B[/list]', '<ul><li>A</li><li>B</li></ul>'],
    ['[list][li]A [b]c[/b] d[/list]', '<ul><li>A <span style="font-weight: bold;">c</span> d</li></ul>'],
    ['[list][b]A[/list]', '<ul><span style="font-weight: bold;">A</span></ul>'],
  ])('keeps content in an item or tag that is still open: %j', (input, result) => {
    expect(parse(input)).toBe(result);
  });

  test('[list=1][/list]', () => {
    const input = `[list=1][/list]`;
    const result = `<ol type="1"></ol>`;

    expect(parse(input)).toBe(result);
  });

  test('[list=A][/list]', () => {
    const input = `[list=A][/list]`;
    const result = `<ol type="A"></ol>`;

    expect(parse(input)).toBe(result);
  });

  test('[size=20]test 20[/size]', () => {
    const input = '[size=20]test 20[/size]';
    const result = '<span style="font-size: 2em;">test 20</span>';
    expect(parse(input)).toBe(result);
  });

  test('[size=15]test 15[/size]', () => {
    const input = '[size=15]test 15[/size]';
    const result = '<span style="font-size: 1.5em;">test 15</span>';
    expect(parse(input)).toBe(result);
  });

  test(`[table][/table]`, () => {
    const input = `[table][tr][td]table 1[/td][td]table 2[/td][/tr][tr][td]table 3[/td][td]table 4[/td][/tr][/table]`;
    const result = `<table><tr><td>table 1</td><td>table 2</td></tr><tr><td>table 3</td><td>table 4</td></tr></table>`;

    expect(parse(input)).toBe(result);
  });
});
