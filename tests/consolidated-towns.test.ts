import assert from 'node:assert/strict';
import {createGame,hydrateGame,neighbors,roadMapSegments,spaces,isInterstateSegment} from '../lib/game';
import {blackDotLocationIds,destinationHubIds,numberedBlackDots,placedMapLabels} from '../lib/map-display';
for(const [town,star,number,count] of [['cedar-city','suu',437,3],['kanab','fort-kanab',438,3],['escalante','grand-staircase',439,3],['farmington','lagoon',440,3]] as const){
 assert.ok(!spaces[town]&&destinationHubIds.has(star));
 assert.ok(![...numberedBlackDots.values()].some(x=>x.number===number));
 assert.ok(placedMapLabels.some(l=>l.id===town&&l.location===star));
 assert.equal(neighbors(star).length,count);
 for(const e of neighbors(star)){
  const segment=roadMapSegments.find(s=>s.a===e.a&&s.b===e.b&&s.road===e.road)!;
  const end=segment.a===star?segment.points[0]:segment.points.at(-1)!;
  assert.deepEqual(end,{x:spaces[star].x,y:spaces[star].y});
 }
 const legacy=createGame(1,0);legacy.players[0].pos=town;legacy.players[0].cones=[town];hydrateGame(legacy,blackDotLocationIds);
 assert.equal(legacy.players[0].pos,star);assert.ok(blackDotLocationIds.has(legacy.players[0].cones[0]));
}
assert.ok(isInterstateSegment('st-george-cedar-city-2','suu'));
assert.ok(neighbors('fort-kanab').every(e=>e.road==='Highway'));
const seen=new Set(['suu']);for(const id of seen)for(const e of neighbors(id))seen.add(e.to);assert.equal(seen.size,Object.keys(spaces).length);
console.log('Cities 437–440 merged into their stars, labels, road colors and old saved positions preserved.');
