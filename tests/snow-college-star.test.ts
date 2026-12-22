import assert from 'node:assert/strict';
import {allowed,createGame,destinationHubs,destinations,hydrateGame,move,neighbors,roadMapSegments,roll,spaces,projectRoadPoint,edgeKey,hubs} from '../lib/game';
import {blackDotLocationIds,numberedBlackDots,destinationHubIds,paintedRoadSegments} from '../lib/map-display';
const star='snow-college',old='ephraim';
assert.ok(!spaces[old]);assert.ok(!hubs.some(([id])=>id===old));assert.ok(!numberedBlackDots.has('hub:'+old));
assert.ok(destinationHubIds.has(star)&&destinations.some(d=>destinationHubs(d).includes(star)));
assert.deepEqual({x:spaces[star].x,y:spaces[star].y},projectRoadPoint([-111.5806727,39.3605453]));
const expected=[['ephraim-thistle-1','Highway'],['ephraim-wilberg-mine-1','County road'],['manti','Highway'],['salina-ephraim-1','Highway']].sort();
assert.deepEqual(neighbors(star).map(e=>[e.to,e.road]).sort(),expected);
for(const [id,road] of expected){
 const s=roadMapSegments.find(s=>s.a===star&&s.b===id||s.a===id&&s.b===star)!;
 assert.equal(s.road,road);
 assert.ok(paintedRoadSegments.some(p=>p.a===s.a&&p.b===s.b&&p.road===road));
 assert.deepEqual(s.a===star?s.points[0]:s.points.at(-1),{x:spaces[star].x,y:spaces[star].y});
}
const game=createGame(1,0);game.players[0].pos='manti';game.players[0].road='Highway';game.phase='roll';roll(game,3);
assert.ok(allowed(game).some(e=>e.to===star));move(game,star);assert.equal(game.players[0].pos,star);assert.equal(game.left,2);
const legacy=createGame(2,0);legacy.players[0].pos=old;legacy.players[0].cones=[old];legacy.players[1].cones=[edgeKey(old,star)];legacy.coneToMove=old;hydrateGame(legacy,blackDotLocationIds);
assert.equal(legacy.players[0].pos,star);assert.ok(legacy.players.every(p=>p.cones.every(dot=>blackDotLocationIds.has(dot))));
assert.equal(new Set(legacy.players.flatMap(p=>p.cones)).size,2);assert.equal(legacy.coneToMove,legacy.players[0].cones[0]);
const visited=new Set(['manti']);for(const id of visited)for(const edge of neighbors(id))visited.add(edge.to);assert.equal(visited.size,Object.keys(spaces).length);
console.log('Snow College star replaces Ephraim #442, three red US89 and one county approaches preserved, one move and old saves recover.');
