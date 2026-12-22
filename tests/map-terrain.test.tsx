import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {TerrainRelief} from '../components/map-terrain';
import {MapLakePolygons,MapLakeLabels} from '../components/map-water';
import {mountainShapes,projectRoadPoint,riverShapes,riverLabels} from '../lib/game';
import {lakeLabelPositions} from '../lib/map-water';
import mountainRanges from '../lib/utah-mountain-ranges.json';
import canyonFeatures from '../lib/canyon-features.json';
import sanJuan from '../lib/san-juan-river.json';
import {boardBounds} from '../lib/map-bounds';

const terrain=renderToStaticMarkup(<svg><TerrainRelief/></svg>);
assert.equal((terrain.match(/data-terrain-kind="mountain"/g)||[]).length,mountainShapes.length+mountainRanges.length);
assert.equal((terrain.match(/data-terrain-kind="canyon"/g)||[]).length,canyonFeatures.length);
for(const name of ['Wasatch Range','Uinta Mountains','La Sal Mountains','Nine Mile Canyon','Grand Canyon','Zion Canyon'])
  assert.ok(terrain.includes(`data-terrain-name="${name}"`),name);
for(const feature of [...mountainRanges,...canyonFeatures]){
  const {x,y}=projectRoadPoint(feature.center as [number,number]);
  assert.ok(x>=boardBounds.x&&x<=boardBounds.x+boardBounds.width&&y>=boardBounds.y&&y<=boardBounds.y+boardBounds.height,feature.name);
  assert.ok(feature.source.startsWith('https://'),feature.name);
}
const water=renderToStaticMarkup(<svg><MapLakePolygons/><MapLakeLabels/></svg>);
for(const lake of ['Great Salt Lake','Utah Lake','Bear Lake','Lake Powell','Sevier Lake','Flaming Gorge Reservoir','Lake Mead']){
  assert.ok(water.includes(`data-lake="${lake}"`),lake);
  assert.ok(water.includes(`data-lake-label="${lake}"`),lake);
}
assert.equal(lakeLabelPositions.length,7);
const river=riverShapes.find(shape=>shape.name==='San Juan River')!;
assert.ok(river.points.length>200);
assert.equal(river.points.length,sanJuan.coordinates.length);
assert.ok(riverLabels.some(label=>label.name==='San Juan River'));
assert.deepEqual(river.points.at(-1),projectRoadPoint(sanJuan.coordinates.at(-1) as [number,number]));
console.log('Passed: geographically referenced mountain/canyon artwork, mapped lakes and labels, verified San Juan River line.');
