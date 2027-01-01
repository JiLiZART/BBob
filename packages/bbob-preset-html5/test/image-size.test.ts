import html from '@bbob/html'
import preset from '../src'

test.each([
  ['[img=30]test.png[/img]', '<img width="30" src="test.png"/>'],
  ['[img=300x200]map.png[/img]', '<img width="300" height="200" src="map.png"/>'],
  ['[img=30px]test.png[/img]', '<img src="test.png"/>'],
  ['[img=0]test.png[/img]', '<img src="test.png"/>'],
])('renders %s', (input, expected) => {
  expect(html(input, preset())).toBe(expected)
})
