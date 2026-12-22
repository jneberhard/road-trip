import assert from 'node:assert/strict';
import {allowed,boardJunctionIds,createGame,displayJunctionIds,hydrateGame,move,neighbors,projectRoadPoint,roadMapSegments,roll,spaces} from '../lib/game';
import {blackDotLocationIds,destinationHubIds,numberedBlackDots} from '../lib/map-display';
const fork='ephraim-wilberg-mine-4',mine='wilberg-mine',west='ephraim-wilberg-mine-3',east='price-wilberg-mine-2';
const swell='san-rafael-swell',removed='green-river-san-rafael-swell-4',canyonlands='junction-us191-sr211';
assert.equal(numberedBlackDots.get('space:'+fork)?.number,334);
assert.deepEqual({x:spaces[fork].x,y:spaces[fork].y},projectRoadPoint([-111.097294,39.254367]));
assert.deepEqual(neighbors(fork).map(e=>[e.to,e.road]).sort(),[[west,'County road'],[east,'State road'],[mine,'State road']].sort());
assert.deepEqual(neighbors(mine).map(e=>e.to),[fork]);
assert.ok(boardJunctionIds.has(fork)&&!displayJunctionIds.has(fork)&&blackDotLocationIds.has(fork));
assert.ok(destinationHubIds.has(mine)&&destinationHubIds.has(swell));
assert.ok(!spaces[removed]);assert.ok(![...numberedBlackDots.values()].some(x=>x.number===499));
const swellNeighbors=neighbors(swell);assert.equal(swellNeighbors.length,1);assert.equal(swellNeighbors[0].road,'County road');
assert.equal(numberedBlackDots.get('space:'+canyonlands)?.number,512);
assert.ok(boardJunctionIds.has(canyonlands)&&!displayJunctionIds.has(canyonlands)&&blackDotLocationIds.has(canyonlands));
for(const [id,number] of [['duchesne',38],['echo',41],['vernal',5],['price',8],['green-river',9],['moab',10],['hanksville',30],['bluff',12],['myton',56],['grantsville',42],['tooele',23],['heber-city',4],['vernon',37]] as const){
 assert.equal(numberedBlackDots.get('hub:'+id)?.number,number);
 assert.ok(!displayJunctionIds.has(id)&&blackDotLocationIds.has(id));
}
for(const id of [fork,mine,swell,canyonlands,'duchesne','echo'])for(const e of neighbors(id)){
 const segment=roadMapSegments.find(s=>s.a===e.a&&s.b===e.b&&s.road===e.road)!;
 assert.ok(segment&&segment.estimatedMinutes!>0);
 const end=segment.a===id?segment.points[0]:segment.points.at(-1)!;
 assert.ok(Math.hypot(end.x-spaces[id].x,end.y-spaces[id].y)<.5,id);
 console.log(id,e.to,e.road,segment.estimatedMinutes?.toFixed(2));
}
const game=createGame(1,0);game.players[0].pos=fork;game.players[0].road='State road';game.phase='roll';roll(game,3);
assert.ok(allowed(game).some(e=>e.to===mine));move(game,mine);assert.equal(game.players[0].pos,mine);assert.equal(game.left,2);
const legacy=createGame(1,0);legacy.players[0].pos=removed;legacy.players[0].cones=[removed];legacy.coneToMove=removed;hydrateGame(legacy,blackDotLocationIds);
assert.equal(legacy.players[0].pos,swell);assert.ok(blackDotLocationIds.has(legacy.players[0].cones[0]));assert.equal(legacy.coneToMove,legacy.players[0].cones[0]);
const visited=new Set([fork]);for(const id of visited)for(const edge of neighbors(id))visited.add(edge.to);assert.equal(visited.size,Object.keys(spaces).length);
console.log('Wilberg fork #334, San Rafael #499 consolidation, and round #512 verified; all spaces connected.');
