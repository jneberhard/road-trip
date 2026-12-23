import assert from 'node:assert/strict';
import {allowed,createGame,hydrateGame,move,neighbors,projectRoadPoint,roadMapSegments,roll,spaces} from '../lib/game';
import {blackDotLocationIds,destinationMarkerPositions,destinationHubIds,numberedBlackDots,placedMapLabels} from '../lib/map-display';
import data from '../lib/road-map-data.json';
const railroad='heber-valley-railroad',soldier='soldier-hollow';
assert.deepEqual({x:spaces[railroad].x,y:spaces[railroad].y},projectRoadPoint(data.locations['heber-city'] as [number,number]));
assert.ok(destinationHubIds.has(railroad));
assert.ok(spaces[soldier].x<spaces[railroad].x);
assert.ok(destinationMarkerPositions.get(soldier)!.x<destinationMarkerPositions.get(railroad)!.x);
assert.ok(placedMapLabels.some(l=>l.id==='heber-city'&&l.location===railroad));
assert.deepEqual(neighbors(railroad).map(e=>[e.to,e.road]).sort(),[['heber-city-duchesne-1','Highway'],['heber-city-mirror-lake-1','County road'],['park-city','Highway'],[soldier,'County road'],['spanish-fork-mount-timpanogos-2','Highway']]);
const road=roadMapSegments.find(s=>s.a===railroad&&s.b===soldier)!;
assert.ok(road.estimatedMinutes!>0&&road.estimatedMinutes!<20);
for(const id of ['heber-city','junction-us40-us189','heber-city-heber-valley-railroad-1']){
 assert.ok(!spaces[id]);
 const legacy=createGame(1,0);legacy.players[0].pos=id;legacy.players[0].cones=[id];hydrateGame(legacy,blackDotLocationIds);
 assert.equal(legacy.players[0].pos,railroad);assert.ok(blackDotLocationIds.has(legacy.players[0].cones[0]));
}
for(const n of [4,559,480])assert.ok(![...numberedBlackDots.values()].some(d=>d.number===n));
const game=createGame(1,0);game.players[0].pos=railroad;game.players[0].road='County road';game.phase='roll';roll(game,3);
assert.ok(allowed(game).some(e=>e.to===soldier));move(game,soldier);assert.equal(game.players[0].pos,soldier);assert.equal(game.left,2);
const seen=new Set([railroad]);for(const id of seen)for(const e of neighbors(id))seen.add(e.to);assert.equal(seen.size,Object.keys(spaces).length);
console.log('Railroad replaces Heber center, both US40 directions preserved, Soldier Hollow one move west; three old spaces migrate.');
