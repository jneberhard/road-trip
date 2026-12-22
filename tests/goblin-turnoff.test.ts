import assert from 'node:assert/strict';
import {allowed,beginRoadChange,boardJunctionIds,confirmRoadChange,createGame,hydrateGame,neighbors,roadMapSegments,roll,spaces,projectRoadPoint,destinations,destinationHubs,edgeKey} from '../lib/game';
import {blackDotLocationIds,numberedBlackDots,paintedRoadSegments} from '../lib/map-display';
import access from '../lib/goblin-valley-access.json';
const turn='hanksville-green-river-2',boundary='junction-goblin-valley-sr303',dest='goblin-valley';
assert.deepEqual({x:spaces[turn].x,y:spaces[turn].y},projectRoadPoint(access.turnoff as [number,number]));
assert.equal(numberedBlackDots.get('space:'+turn)?.number,218);assert.ok(boardJunctionIds.has(turn));assert.ok(blackDotLocationIds.has(turn));
assert.deepEqual(neighbors(turn).map(e=>[e.to,e.road]).sort(),[['hanksville-green-river-1','State road'],['hanksville-green-river-3','State road'],[boundary,'County road']].sort());
assert.deepEqual(neighbors(boundary).map(e=>[e.to,e.road]).sort(),[[turn,'County road'],[dest,'State road']].sort());
assert.equal(neighbors(dest).length,1);assert.ok(destinations.some(d=>destinationHubs(d).includes(dest)));
assert.deepEqual({x:spaces[dest].x,y:spaces[dest].y},projectRoadPoint(access.parkOverlook as [number,number]));
for(const [a,b,road] of [[turn,boundary,'County road'],[boundary,dest,'State road']]){
 const seg=roadMapSegments.find(s=>s.a===a&&s.b===b)!;assert.equal(seg.road,road);
 assert.ok(paintedRoadSegments.some(s=>s.a===a&&s.b===b&&s.road===road));
 assert.ok(seg.estimatedMinutes!<=20);
 assert.ok(Math.hypot(seg.points[0].x-spaces[a].x,seg.points[0].y-spaces[a].y)<.5);
 assert.ok(Math.hypot(seg.points.at(-1)!.x-spaces[b].x,seg.points.at(-1)!.y-spaces[b].y)<.5);
}
const g=createGame(1,0);g.players[0].pos=turn;g.players[0].road='State road';g.phase='roll';g.scenarioDeck=['road-bonus-1','road-bonus-2'];roll(g,5);
assert.ok(!allowed(g).some(e=>e.to===boundary));beginRoadChange(g,boundary,'County road');confirmRoadChange(g,true);assert.equal(g.scenarioDeck.length,1);
for(const id of ['green-river-goblin-valley-1','green-river-goblin-valley-2','green-river-goblin-valley-3']){
 assert.ok(!spaces[id]);const old=createGame(1,0);old.players[0].pos=id;old.players[0].cones=[id];hydrateGame(old,blackDotLocationIds);assert.ok(spaces[old.players[0].pos]);assert.ok(blackDotLocationIds.has(old.players[0].cones[0]));
}
const legacy=createGame(1,0);legacy.players[0].cones=[edgeKey('green-river','green-river-goblin-valley-1')];hydrateGame(legacy,blackDotLocationIds);assert.ok(blackDotLocationIds.has(legacy.players[0].cones[0]));
const visited=new Set(['hanksville']);for(const id of visited)for(const e of neighbors(id))visited.add(e.to);assert.equal(visited.size,Object.keys(spaces).length);
console.log('Dot 218 moved to real SR24/Temple Mountain junction, green both ways, county access/actual SR303 boundary, Goblin overlook star and saved games valid.');
