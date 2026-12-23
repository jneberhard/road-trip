import assert from 'node:assert/strict';
import {spaces,neighbors,roadMapSegments,isInterstateSegment} from '../lib/game';
import {boardBounds} from '../lib/map-bounds';
import {numberedBlackDots,paintedRoadSegments} from '../lib/map-display';
const junction='junction-i80-us191';
const chain=['flaming-gorge','flaming-gorge-i80-1','flaming-gorge-i80-2','flaming-gorge-i80-3',junction];
for(let i=1;i<chain.length;i++){
 const a=chain[i-1],b=chain[i];
 const road=neighbors(a).find(e=>e.to===b);
 assert.equal(road?.road,'Highway',a+' -> '+b);
 const segment=paintedRoadSegments.find(s=>s.a===a&&s.b===b)!;
 assert.ok(segment&&segment.road==='Highway');
 assert.ok(segment.estimatedMinutes!>=15&&segment.estimatedMinutes!<=20);
 for(const p of segment.points)assert.ok(p.x>=boardBounds.x&&p.x<=boardBounds.x+boardBounds.width&&p.y>=boardBounds.y&&p.y<=boardBounds.y+boardBounds.height);
 assert.ok(numberedBlackDots.has('space:'+b),b+' visible numbered dot');
}
assert.equal(neighbors(junction).length,3);
for(const id of ['evanston-rock-springs-5','rock-springs']){
 assert.equal(neighbors(junction).find(e=>e.to===id)?.road,'Freeway');
 assert.ok(isInterstateSegment(junction,id));
}
assert.ok(!roadMapSegments.some(s=>s.a==='evanston-rock-springs-5'&&s.b==='rock-springs'),'no parallel I-80 bypass');
console.log('Flaming Gorge US-191 real highway to I-80 junction: red, four moves, connected blue exits, numbered dots and actual bounds verified.');
