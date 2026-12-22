import assert from 'node:assert/strict';
import lakeMead from '../lib/lake-mead-shoreline.json';
import colorado from '../lib/colorado-river.json';
import {mappedLakes,riverShapes,riverLabels,projectRoadPoint} from '../lib/game';
import {boardBounds,boardViewBox} from '../lib/map-bounds';
import {lakeLabelPositions} from '../lib/map-water';
function inside(p:number[]){
 let contained=false;
 for(const ring of lakeMead.rings)for(let i=1;i<ring.length;i++){
  const [ax,ay]=ring[i-1],[bx,by]=ring[i], [x,y]=p;
  if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)contained=!contained;
 }
 return contained;
}
assert.equal(boardViewBox,'100 90 820 1020','Do not expand the board');
for(const ring of lakeMead.rings){
 assert.deepEqual(ring[0],ring.at(-1));
 for(const p of ring){const {x,y}=projectRoadPoint(p as [number,number]);assert.ok(x>=boardBounds.x&&x<=boardBounds.x+boardBounds.width&&y>=boardBounds.y&&y<=boardBounds.y+boardBounds.height,'Lake Mead is already within board extent');}
}
assert.ok(inside(lakeMead.labelCenter));
const end=colorado.coordinates.at(-1)!;
assert.deepEqual(end,colorado.anchors.lakeMeadEnd);
assert.ok(inside(end),'Colorado displayed course meets Lake Mead rather than extending beyond it');
assert.ok(inside(colorado.anchors.lakeMeadEntrance));
const grandCanyon=[-112.112,36.104];assert.ok(colorado.coordinates.some(p=>Math.hypot(p[0]-grandCanyon[0],p[1]-grandCanyon[1])<.02),'River passes real Grand Canyon reach');
assert.ok(riverLabels.some(l=>l.name==='Colorado River · Grand Canyon'));
assert.ok(lakeLabelPositions.some(l=>l.name==='Lake Mead'));
assert.equal(mappedLakes.find(l=>l.name==='Lake Mead')?.rings.length,lakeMead.rings.length);
assert.deepEqual(riverShapes.find(r=>r.name==='Colorado River')?.points.at(-1),projectRoadPoint(end as [number,number]));
console.log('Passed: actual Colorado mainstem through Grand Canyon, terminates within mapped Lake Mead, original board bounds retained.');
