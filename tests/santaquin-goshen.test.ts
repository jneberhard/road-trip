import assert from 'node:assert/strict';
import {
  allowed,beginRoadChange,boardJunctionIds,confirmRoadChange,createGame,hydrateGame,
  isInterstateSegment,move,neighbors,displayJunctionIds,projectRoadPoint,roadChangeOptions,roadMapSegments,roll,spaces,
} from '../lib/game';
import {blackDotLocationIds,numberedBlackDots,destinationHubIds} from '../lib/map-display';
import data from '../lib/santaquin-goshen-us6.json';

const a='spanish-fork-nephi-1',b='goshen-movie-set';
assert.ok(boardJunctionIds.has(a));
assert.ok(!displayJunctionIds.has(a),'User requested round marker for intermediate I-15 dot 116');
assert.ok(numberedBlackDots.get('space:'+a)?.number===116,'Preserve old Dot 116, now at the real interchange');
assert.ok(!numberedBlackDots.has('hub:goshen'),'Retire redundant dot 443');
assert.ok(!spaces.goshen&&destinationHubIds.has(b),'The Goshen destination is the sole playable star');
const exit=projectRoadPoint(data.freewayExit as [number,number]);
assert.deepEqual({x:spaces[a].x,y:spaces[a].y},exit);
const highways=neighbors(a).filter(edge=>edge.to===b);
assert.equal(highways.length,1);assert.equal(highways[0].road,'Highway');
assert.equal(neighbors(b).filter(edge=>edge.to===a).length,1);
const freeway=neighbors(a).filter(edge=>edge.road==='Freeway');
assert.ok(freeway.some(edge=>edge.to==='interstate-access-nephi--nephi-goshen-1--2'));assert.ok(freeway.some(edge=>edge.to==='payson'));
assert.equal(freeway.length,2,'Single I-15 mainline through the shared exit');
for(const edge of freeway) assert.ok(isInterstateSegment(a,edge.to));
assert.ok(!spaces['junction-i15-santaquin-parallel']);
const road=roadMapSegments.find(segment=>segment.a===a&&segment.b===b)!;
assert.equal(road.road,'Highway');assert.ok(road.estimatedMinutes!>=data.minutes,'Include short site access in one move');
assert.ok(road.estimatedMinutes!>10&&road.estimatedMinutes!<18);
assert.deepEqual(road.points[0],{x:spaces[a].x,y:spaces[a].y});
assert.deepEqual(road.points.at(-1),{x:spaces[b].x,y:spaces[b].y});
for(const edge of freeway){
 const segment=roadMapSegments.find(item=>item.a===edge.a&&item.b===edge.b)!;
 assert.deepEqual(segment.a===a?segment.points[0]:segment.points.at(-1),{x:spaces[a].x,y:spaces[a].y});
}
const game=createGame(2,0);const driver=game.players[0];game.phase='roll';driver.pos=a;driver.road='Freeway';roll(game,6);
assert.ok(!allowed(game).some(edge=>edge.to===b));
assert.ok(roadChangeOptions(game).some(edge=>edge.to===b&&edge.road==='Highway'));
beginRoadChange(game,b,'Highway');confirmRoadChange(game,true);
assert.equal(driver.road,'Highway');assert.ok(game.pendingScenario);assert.equal(driver.roadCardDue,false);
const collect=createGame(1,0);const g=collect.players[0];g.pos=a;g.road='Highway';collect.phase='roll';roll(collect,4);move(collect,b);assert.equal(g.pos,b);assert.equal(collect.left,3);
const legacy=createGame(1,0);legacy.players[0].pos=a;legacy.players[0].cones=[a,'nephi|payson'];hydrateGame(legacy);
assert.equal(legacy.players[0].pos,a);assert.equal(legacy.players[0].cones[0],a);assert.equal(legacy.players[0].cones[1],['nephi','interstate-access-nephi--nephi-goshen-1--1'].sort().join('|'));
assert.equal(neighbors(b).length,3);
assert.ok(neighbors(b).some(e=>e.to==='goshen-vernon-1'&&e.road==='County road'));
assert.ok(neighbors(b).some(e=>e.to==='nephi-goshen-1'&&e.road==='County road'));
const old=createGame(2,0);old.players[0].pos='goshen';old.players[0].cones=['goshen'];old.players[1].cones=['goshen|goshen-movie-set'];old.coneToMove='goshen';
hydrateGame(old,blackDotLocationIds);
assert.equal(old.players[0].pos,b);assert.ok(old.players.every(p=>p.cones.every(dot=>blackDotLocationIds.has(dot))));
assert.equal(new Set(old.players.flatMap(p=>p.cones)).size,2);
assert.equal(old.coneToMove,old.players[0].cones[0]);
console.log('Passed: Dot 116 real Exit 244, redundant Dot 443 retired, one red US-6 move to Goshen Movie Set star, both county approaches retained, old cones and driver positions safely recovered.');
