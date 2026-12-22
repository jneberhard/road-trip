import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {destinationStarRadius} from '../lib/destination-marker';
import {DestinationStar,DestinationLegendIcon,destinationStarColor} from '../components/destination-star';

for (const state of [{}, {highlight:'#e26b40'}, {highlight:'#1769aa'}, {home:true}]) {
  const markup=renderToStaticMarkup(<svg><DestinationStar x={20} y={30} {...state}/></svg>);
  assert.match(markup, /translate\(20,30\)/);
  assert.match(markup, /data-destination-star="true"/);
  assert.equal(destinationStarColor,'#7737b6');
  assert.match(markup, /fill="#7737b6"/);
  const points=markup.match(/<polygon[^>]+points="([^"]+)"/)?.[1];
  assert.equal(points?.split(' ').length,10);
  assert.equal(destinationStarRadius,8,'approximately double the former 4.2-unit radius');
  assert.ok(points?.includes('0.000,-8.000'));
  if ('highlight' in state) assert.ok(markup.includes(`stroke="${state.highlight}"`));
}
console.log('Passed: five-point purple star remains purple when reachable, switching road colors, or home.');

for (const state of [{}, {highlight:'#e26b40'}, {highlight:'#1769aa'}, {home:true}]) {
 const markup=renderToStaticMarkup(<svg><DestinationStar x={20} y={30} type="education" {...state}/></svg>);
 assert.match(markup,/<polygon[^>]*fill="#ffd529"/);
}
assert.match(renderToStaticMarkup(<DestinationLegendIcon type="education"/>), /<polygon[^>]*fill="#ffd529"/);
assert.match(renderToStaticMarkup(<DestinationStar x={20} y={30} type="education"/>), /<polygon[^>]*stroke="#76550a"/);
console.log('Passed: educational yellow stars stay yellow in all movement states and in the legend.');
