import assert from 'node:assert/strict';
import shoreline from '../lib/bear-lake-shoreline.json';
import {projectRoadPoint, roadMapSegments, spaces} from '../lib/game';

const rings=shoreline.rings;
assert.equal(rings.length,1);
const ring=rings[0];
assert.ok(ring.length>100);
assert.deepEqual(ring[0],ring.at(-1));
assert.ok(ring.every(([lon,lat])=>lon>-111.5&&lon<-111.2&&lat>41.8&&lat<42.2));
const projected=ring.map(point=>projectRoadPoint(point as [number,number]));
type Point={x:number,y:number};
function inLake(p:Point){
 let odd=false;
 for(let i=1;i<projected.length;i++){
  const {x:a,y:b}=projected[i-1],{x:c,y:d}=projected[i];
  if((b>p.y)!==(d>p.y)&&p.x<(c-a)*(p.y-b)/(d-b)+a)odd=!odd;
 }
 return odd;
}
function shorelineDistance(p:Point){
 let min=Infinity;
 for(let i=1;i<projected.length;i++){
  const a=projected[i-1],b=projected[i],dx=b.x-a.x,dy=b.y-a.y;
  const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));
  min=Math.min(min,Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy));
 }
 return min;
}
assert.ok(inLake(projectRoadPoint([-111.33,41.99])),'Known water center appears in lake');
for(const id of ['garden-city','bear-lake','junction-us89-bear-lake-marina']){
 assert.ok(!inLake(spaces[id]),id+' is on dry land');
 assert.ok(shorelineDistance(spaces[id])<3,id+' stays close to shore');
}
// Compare the real shoreline with the mapped road segments around the lake.
// The small tolerance accounts for board-scale simplification of both datasets.
for(const route of roadMapSegments.filter(r=>[r.a,r.b].some(id=>id.startsWith('evanston-garden-city')||id.startsWith('garden-city-preston')||id.startsWith('logan-bear-lake')||['garden-city','bear-lake','junction-us89-bear-lake-marina'].includes(id)))){
 for(let i=1;i<route.points.length;i++){
  const a=route.points[i-1],b=route.points[i],count=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/.003));
  for(let n=0;n<=count;n++){
   const p={x:a.x+(b.x-a.x)*n/count,y:a.y+(b.y-a.y)*n/count};
   assert.ok(!inLake(p)||shorelineDistance(p)<.02,'Road extends into Bear Lake: '+route.a+' → '+route.b);
  }
 }
}
console.log('Passed Bear Lake shoreline: closed OSM water polygon, destination/road junctions on dry land and no meaningful lake/road overlap.');
