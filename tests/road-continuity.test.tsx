import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {spaces,roadMapSegments} from '../lib/game';
import {paintedRoadSegments,destinationMarkerPositions,roadColors,roadDotPosition} from '../lib/map-display';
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
const html=renderToStaticMarkup(<SaltLakeRegionalMap game={null} mine={false} busy={false} moves={[]} alternateMoves={[]} zoom={1} clickMapDot={()=>{}} onDestination={()=>{}} onCone={()=>{}}/>);
assert.ok(html.lastIndexOf('data-road-casing="true"')<html.indexOf('data-road-centerline="true"'),'All pale road casing strokes must paint before colored centerlines');
assert.equal((html.match(/data-road-centerline="true"/g)??[]).length,regionalRoads.length);
assert.equal((html.match(/data-road-casing="true"/g)??[]).length,regionalRoads.length);
console.log('Continuous visual endpoints verified for all '+paintedRoadSegments.length+' statewide and '+regionalRoads.length+' regional road segments; all pale casings render before colored centerlines.');
