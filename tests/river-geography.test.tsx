import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import colorado from '../lib/colorado-river.json';
import green from '../lib/green-river.json';
import sanJuan from '../lib/san-juan-river.json';
import price from '../lib/price-river.json';
import sevier from '../lib/sevier-river.json';
import flamingGorge from '../lib/flaming-gorge-shoreline.json';
import sevierLake from '../lib/sevier-lake.json';
import {projectRoadPoint,riverShapes,riverLabels} from '../lib/game';
import {MapRiverLines,MapLakePolygons} from '../components/map-water';

const equalPoint=(a:number[],b:number[])=>a[0]===b[0]&&a[1]===b[1];
const atVertex=(line:number[][],p:number[])=>line.some(v=>equalPoint(v,p));
const km=(a:number[],b:number[])=>111.2*Math.hypot((a[0]-b[0])*Math.cos((a[1]+b[1])*Math.PI/360),a[1]-b[1]);
const rivers=[colorado,green,sanJuan,price,sevier];
for(const river of rivers){
  assert.ok(river.coordinates.length>100,river.name+' uses detailed mapped geometry');
  const rendered=riverShapes.find(r=>r.name===river.name)!;
  assert.deepEqual(rendered.points,river.coordinates.map(p=>projectRoadPoint(p as [number,number])),river.name+' must not be manipulated by game spaces');
  for(let i=1;i<river.coordinates.length;i++)assert.ok(km(river.coordinates[i-1],river.coordinates[i])<15,`${river.name} unnaturally long jump at ${i}`);
  assert.ok(riverLabels.some(x=>x.name===river.name),river.name+' labeled');
}
assert.deepEqual(green.coordinates.at(-1),colorado.confluences.green);
assert.ok(atVertex(colorado.coordinates,green.coordinates.at(-1)!),'Green joins Colorado at actual Canyonlands confluence');
assert.deepEqual(sanJuan.coordinates.at(-1),colorado.confluences.sanJuan);
assert.ok(atVertex(colorado.coordinates,sanJuan.coordinates.at(-1)!),'San Juan joins Colorado inside Lake Powell');
assert.deepEqual(price.coordinates.at(-1),green.priceConfluence);
assert.ok(atVertex(green.coordinates,price.coordinates.at(-1)!),'Price joins Green exactly');
for(const [name,p] of Object.entries(colorado.anchors))assert.ok(atVertex(colorado.coordinates,p),name);
for(const [name,p] of Object.entries(price.anchors))assert.ok(atVertex(price.coordinates,p),name);
const markup=renderToStaticMarkup(<svg><MapRiverLines/><MapLakePolygons/></svg>);
assert.equal((markup.match(/data-river="/g)||[]).length,5);
assert.ok(markup.indexOf('aria-label="Rivers"')<markup.indexOf('aria-label="Lakes and reservoirs"'));
assert.ok(markup.includes('aria-label="Rivers" pointer-events="none"'));
console.log('Passed: five mapped rivers; exact Green, San Juan, and Price confluences; no artificial route snapping, all labels, and water beneath reservoir surfaces.');
// Reservoir and dry lakebed geometry must agree with the actual mapped channel.

function inPolygon([x,y]:number[],rings:number[][][]):boolean{
  let inside=false;
  for(const ring of rings)for(let i=1;i<ring.length;i++){
    const [ax,ay]=ring[i-1],[bx,by]=ring[i];
    if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
  }
  return inside;
}
assert.ok(green.coordinates.filter(p=>inPolygon(p,flamingGorge.rings)).length>25,'Green River passes through Flaming Gorge mapped reservoir');
assert.ok(inPolygon(flamingGorge.labelCenter,flamingGorge.rings),'Flaming Gorge label placed on water');
assert.ok(inPolygon(sevierLake.labelCenter,sevierLake.rings),'Sevier Lake label placed on mapped playa');
assert.deepEqual(sevier.coordinates.at(-1),sevier.mouth);
const closest=sevierLake.rings[0].slice(1).reduce((best,b,i)=>{
  const a=sevierLake.rings[0][i],p=sevier.mouth;
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));
  return Math.min(best,km(p,[a[0]+t*dx,a[1]+t*dy]));
},Infinity);
assert.ok(closest<0.01,'Sevier River terminates at the mapped lakebed shoreline');
console.log('Passed: Green River passes through Flaming Gorge Reservoir; Sevier terminates at actual intermittent lakebed.');
