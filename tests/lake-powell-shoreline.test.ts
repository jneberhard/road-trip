import assert from 'node:assert/strict';
import lake from '../lib/lake-powell-shoreline.json';
import sanJuan from '../lib/san-juan-river.json';
import {mappedLakes,projectRoadPoint} from '../lib/game';

function inWater([x,y]:number[]){
  let inside=false;
  for(const ring of lake.rings)for(let i=1;i<ring.length;i++){
    const [ax,ay]=ring[i-1],[bx,by]=ring[i];
    if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
  }
  return inside;
}
assert.ok(lake.rings.length>=3);
assert.ok(lake.rings.reduce((n,r)=>n+r.length,0)>1000);
for(const ring of lake.rings)assert.deepEqual(ring[0],ring.at(-1));
assert.ok(inWater(lake.labelCenter),'Label is inside the wide main water body');
assert.ok(inWater(sanJuan.coordinates.at(-1)!),'San Juan River flows into mapped Lake Powell');
const rendered=mappedLakes.find(w=>w.name==='Lake Powell')!;
assert.equal(rendered.rings.length,lake.rings.length);
assert.deepEqual(rendered.rings[0][0],projectRoadPoint(lake.rings[0][0] as [number,number]));
console.log('Passed: valid generalized USGS Lake Powell shoreline; label and San Juan confluence lie in mapped water.');
