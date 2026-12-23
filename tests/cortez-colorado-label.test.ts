import assert from 'node:assert/strict';
import {neighbors,projectRoadPoint,spaces} from '../lib/game';
import {numberedBlackDots,placedMapLabels,roadDotPosition,resolveMapLabelPosition,paintedRoadSegments} from '../lib/map-display';
// USGS GNIS 179044 locates Cortez near 37.349 N, 108.586 W.
// The board's existing OSM data correctly uses the city center.
const expected=projectRoadPoint([-108.5859265,37.3488827]);
assert.ok(Math.hypot(spaces.cortez.x-expected.x,spaces.cortez.y-expected.y)<1);
const boundary=projectRoadPoint([-109.045,37]),dot=roadDotPosition('cortez');
assert.equal(numberedBlackDots.get('hub:cortez')?.number,33);
assert.ok(dot.x>boundary.x&&dot.y<boundary.y);
const label=placedMapLabels.find(l=>l.id==='cortez')!;
assert.ok(label);
assert.ok(Math.hypot(label.x-dot.x,label.y-dot.y)<=27.01);
assert.ok(label.y<dot.y);
const halfWidth=(label.text.length*3.15+4)/2;
assert.ok(label.x-halfWidth>boundary.x&&label.y+2<boundary.y);
const previous={x:dot.x,y:dot.y+54};
assert.ok(previous.y>boundary.y);
assert.deepEqual(resolveMapLabelPosition(label,previous),{x:label.x,y:label.y});
assert.deepEqual(resolveMapLabelPosition(label,{x:boundary.x+1,y:dot.y}),{x:label.x,y:label.y});
assert.equal(neighbors('cortez').length,3);
assert.ok(neighbors('cortez').some(e=>e.to.startsWith('monticello-cortez-')&&e.road==='Highway'));
assert.ok(neighbors('cortez').some(e=>e.to.startsWith('cortez-four-corners-')&&e.road==='Highway'));
assert.ok(neighbors('cortez').some(e=>e.to.startsWith('cortez-mesa-verde-')&&e.road==='County road'));
for(const segment of paintedRoadSegments.filter(s=>s.a==='cortez'||s.b==='cortez')){
 const point=segment.a==='cortez'?segment.points[0]:segment.points.at(-1)!;
 assert.deepEqual(point,{x:dot.x,y:dot.y});
}
console.log('Cortez #33 and its roads remain correctly located, label stays inside Colorado and nearby, old New Mexico label placements rejected.');
