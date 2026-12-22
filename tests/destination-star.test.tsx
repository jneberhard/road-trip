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
  assert.equal(destinationStarRadius,7.2,'10% smaller than the former 8-unit radius');
  assert.ok(points?.includes('0.000,-7.200'));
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

import {stateParkDestinationIds,nationalParkDestinationIds,destinationStarColorForType} from '../lib/destination-marker';
assert.equal(stateParkDestinationIds.size,15);
for(const id of stateParkDestinationIds)for(const state of [{},{highlight:'#e26b40'},{highlight:'#1769aa'},{home:true}]){
 const markup=renderToStaticMarkup(<DestinationStar x={0} y={0} type="hard" destinationId={id} {...state}/>);
 assert.match(markup,/<polygon[^>]*fill="#d44444"/);
}
assert.match(renderToStaticMarkup(<DestinationLegendIcon type="state-park"/>),/<polygon[^>]*fill="#d44444"/);
assert.equal(destinationStarColorForType('education',73),'#ffd529');
for(const id of [7,28,46,48,49,57,68])assert.equal(destinationStarColorForType('hard',id),'#7737b6');
console.log('Passed: 15 state park destination stars stay red in all movement states; legend and other categories unchanged.');

assert.deepEqual([...nationalParkDestinationIds],[8,35,36,37,38,39,40,41,42,43,44,45,52,61,62,63]);
for(const id of nationalParkDestinationIds){
 assert.ok(!stateParkDestinationIds.has(id));
 for(const state of [{},{highlight:'#e26b40'},{highlight:'#1769aa'},{home:true}]){
  const markup=renderToStaticMarkup(<DestinationStar x={0} y={0} type="hard" destinationId={id} {...state}/>);
  assert.match(markup,/<polygon[^>]*fill="#27834d"/);
 }
}
assert.match(renderToStaticMarkup(<DestinationLegendIcon type="national-site"/>),/<polygon[^>]*fill="#27834d"/);
console.log('Passed: all 16 national park and monument cards stay green, including each Grand Canyon location; state parks and education retain their colors.');

const reachableStar=renderToStaticMarkup(<DestinationStar x={0} y={0} destinationId={13} moveAvailable/>);
assert.match(reachableStar,/data-star-move-dot="true"[^>]*fill="#ffda27"/);
assert.ok(reachableStar.indexOf("data-destination-star")<reachableStar.indexOf("data-star-move-dot"));
assert.ok(!renderToStaticMarkup(<DestinationStar x={0} y={0} destinationId={13}/>).includes("data-star-move-dot"));
