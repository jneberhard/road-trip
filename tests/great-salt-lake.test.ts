import assert from 'node:assert/strict';
import greatSaltLake from '../lib/great-salt-lake-shoreline.json';
import {mappedLakes,projectRoadPoint,spaces} from '../lib/game';
import {lakeLabelPositions} from '../lib/map-water';
function inWater([x,y]:number[]){
 let inside=false;
 for(const ring of greatSaltLake.rings)for(let i=1;i<ring.length;i++){
  const [ax,ay]=ring[i-1],[bx,by]=ring[i];
  if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
 }
 return inside;
}
assert.ok(greatSaltLake.rings.reduce((n,r)=>n+r.length,0)>800);
for(const ring of greatSaltLake.rings)assert.deepEqual(ring[0],ring.at(-1));
for(const p of [greatSaltLake.labelCenter,greatSaltLake.northArmLabelCenter,greatSaltLake.southArmLabelCenter])assert.ok(inWater(p));
assert.ok(!inWater([-112.21,40.99]),'Antelope Island remains land');
assert.ok(!inWater([-112.34,41.16]),'Fremont Island remains land');
const drawn=mappedLakes.find(l=>l.name==='Great Salt Lake')!;
assert.deepEqual(drawn.rings,greatSaltLake.rings.map(r=>r.map(p=>projectRoadPoint(p as [number,number]))));
const p=projectRoadPoint(greatSaltLake.labelCenter as [number,number]);
const label=lakeLabelPositions.find(l=>l.name==='Great Salt Lake')!;
assert.equal(label.x,p.x);assert.equal(label.y,p.y);
assert.ok(spaces['antelope-island']&&spaces['spiral-jetty'],'Preserve destinations');
console.log('Passed: mapped Great Salt Lake north and south arms, accurate island land, lake label and preserved destination positions.');
