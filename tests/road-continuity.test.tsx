import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {spaces,roadMapSegments} from '../lib/game';
import {paintedRoadSegments,destinationMarkerPositions,roadColors,roadDotPosition,roadDotDisplayPositions,roadDotRadius,roadDotColor,roadStrokeWidth} from '../lib/map-display';
import {saltLakeRegionalIds,saltLakeRegionalPoint} from '../lib/slc-detail';
import {regionalRoads,SaltLakeRegionalMap} from '../components/salt-lake-regional-map';
for(const segment of paintedRoadSegments){
 for(const [id,p] of [[segment.a,segment.points[0]],[segment.b,segment.points.at(-1)!]] as const){
  const marker=destinationMarkerPositions.get(id)??roadDotPosition(id);
  assert.ok(Math.hypot(marker.x-p.x,marker.y-p.y)<.001,id+' statewide endpoint');
 }
 assert.ok(segment.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
}
assert.equal(paintedRoadSegments.length,roadMapSegments.length);
for(const segment of regionalRoads)for(const [id,p] of [[segment.a,segment.points[0]],[segment.b,segment.points.at(-1)!]] as const){
 const marker=saltLakeRegionalIds.has(id)?saltLakeRegionalPoint(id):spaces[id];
 assert.ok(Math.hypot(marker.x-p.x,marker.y-p.y)<.001,id+' regional endpoint');
}
// Every visible regular marker is the common center of every joining road.
for(const [id,point] of roadDotDisplayPositions){
 const roads=paintedRoadSegments.filter(s=>s.a===id||s.b===id);
 assert.ok(roads.length,id+' must be on a road');
 for(const road of roads){const p=road.a===id?road.points[0]:road.points.at(-1)!;assert.ok(Math.hypot(point.x-p.x,point.y-p.y)<.001,id+' centered exactly');}
}
assert.equal(roadDotRadius,1.45);
assert.equal(roadColors.Freeway,'#287fbe');
assert.deepEqual([...new Set(paintedRoadSegments.filter(s=>s.road==='Freeway').map(s=>roadStrokeWidth(s)))],[2.3]);
assert.deepEqual([...new Set(regionalRoads.filter(s=>s.road==='Freeway').map(s=>roadStrokeWidth(s,true)))],[1.3]);
assert.equal(roadStrokeWidth({road:'Freeway',visuallyExaggerated:true}),2.3);
const html=renderToStaticMarkup(<SaltLakeRegionalMap game={null} mine={false} busy={false} moves={[]} alternateMoves={[]} zoom={1} clickMapDot={()=>{}} onDestination={()=>{}} onCone={()=>{}}/>);
assert.ok(html.lastIndexOf('data-road-casing="true"')<html.indexOf('data-road-centerline="true"'),'All pale road casing strokes must paint before colored centerlines');
assert.equal((html.match(/data-road-centerline="true"/g)??[]).length,regionalRoads.length);
assert.equal((html.match(/data-road-casing="true"/g)??[]).length,regionalRoads.length);
const freewayLines=html.match(/<polyline[^>]*data-road-type="Freeway"[^>]*>/g)??[];
assert.equal(freewayLines.length,regionalRoads.filter(s=>s.road==='Freeway').length);
for(const line of freewayLines){assert.match(line,/stroke="#287fbe"/);assert.match(line,/stroke-width="1.3"/);}
const dots=html.match(/<circle[^>]*data-regular-road-dot="true"[^>]*>/g)??[];
assert.ok(dots.length>0);
for(const dot of dots){assert.match(dot,/r="1.45"/);assert.ok(dot.includes('fill="'+roadDotColor+'"'));assert.match(dot,/stroke="none"/);}
console.log('Continuous visual endpoints verified for all '+paintedRoadSegments.length+' statewide and '+regionalRoads.length+' regional road segments; all pale casings render before colored centerlines.');
