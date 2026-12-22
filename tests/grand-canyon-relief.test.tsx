import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {grandCanyonBankSites,grandCanyonReliefPoints,TerrainRelief} from '../components/map-terrain';
import {projectRoadPoint,riverShapes} from '../lib/game';
import {boardBounds} from '../lib/map-bounds';
import colorado from '../lib/colorado-river.json';
const mainstem=riverShapes.find(r=>r.name==='Colorado River')!.points;
const start=mainstem.findIndex(p=>p.x===grandCanyonReliefPoints[0].x&&p.y===grandCanyonReliefPoints[0].y);
assert.ok(start>=0);
assert.deepEqual(grandCanyonReliefPoints,mainstem.slice(start,start+grandCanyonReliefPoints.length),'relief follows the exact existing geographic Colorado River course');
assert.deepEqual(grandCanyonReliefPoints[0],projectRoadPoint(colorado.anchors.glenCanyonDam as [number,number]));
assert.deepEqual(grandCanyonReliefPoints.at(-1),projectRoadPoint(colorado.anchors.lakeMeadEntrance as [number,number]));
assert.ok(grandCanyonReliefPoints.length>250);
assert.ok(grandCanyonBankSites.length>=7);
for(const site of grandCanyonBankSites){
  assert.ok(Number.isFinite(site.angle));
  assert.ok(site.x>=boardBounds.x&&site.x<=boardBounds.x+boardBounds.width&&site.y>=boardBounds.y&&site.y<=boardBounds.y+boardBounds.height);
  assert.ok(grandCanyonBankSites.every(other=>other===site||Math.hypot(site.x-other.x,site.y-other.y)>=29));
}
const svg=renderToStaticMarkup(<svg><TerrainRelief/></svg>);
assert.ok(svg.includes('data-grand-canyon-relief="true"'));
assert.ok(svg.includes('data-grand-canyon-ribbon="true"'));
assert.equal((svg.match(/data-grand-canyon-bank="true"/g)||[]).length,grandCanyonBankSites.length);
console.log('Grand Canyon layered river-following ribbon:',grandCanyonReliefPoints.length,'real projected Colorado vertices and',grandCanyonBankSites.length,'spaced bank strata graphics.');
