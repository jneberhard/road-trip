import assert from 'node:assert/strict';
import {boardJunctionIds,createGame,displayJunctionIds,hydrateGame,neighbors,projectRoadPoint,roadMapSegments,spaces} from '../lib/game';
import {blackDotLocationIds,destinationHubIds,numberedBlackDots,paintedRoadSegments} from '../lib/map-display';
const old='dutch-john',gorge='flaming-gorge',fork='vernal-dinosaur-nm-1',myton='myton';
assert.ok(!spaces[old]&&destinationHubIds.has(gorge));
assert.ok(![...numberedBlackDots.values()].some(x=>x.number===444));
assert.deepEqual(neighbors(gorge).map(e=>[e.to,e.road]).sort(),[['flaming-gorge-i80-1','Highway'],['us191-junction-flaming-gorge--flaming-gorge-manila-1--1','Highway'],['vernal-flaming-gorge-2','Highway']]);
assert.ok(neighbors('us191-junction-flaming-gorge--flaming-gorge-manila-1--1').some(e=>e.to==='flaming-gorge-manila-1'&&e.road==='State road'));
assert.ok(neighbors('manila').some(e=>e.to==='dutch-john-mountain-view-5'));
assert.ok(neighbors('dutch-john-mountain-view-5').some(e=>e.to==='manila'));
for(const id of ['dutch-john-mountain-view-1','dutch-john-mountain-view-2','dutch-john-mountain-view-3','dutch-john-mountain-view-4','manila-dutch-john-1','manila-dutch-john-2']) assert.ok(!spaces[id]);
assert.equal(numberedBlackDots.get('space:'+fork)?.number,366);
assert.deepEqual({x:spaces[fork].x,y:spaces[fork].y},projectRoadPoint([-109.345591,40.369839]));
assert.deepEqual(neighbors(fork).map(e=>[e.to,e.road]).sort(),[['dinosaur-nm','State road'],['vernal','Highway'],['vernal-dinosaur-1','Highway']]);
for(const [a,b] of [['vernal',fork],[fork,'vernal-dinosaur-1'],['vernal-dinosaur-1','dinosaur']]){
 assert.ok(neighbors(a).some(e=>e.to===b&&e.road==='Highway'));
 assert.ok(paintedRoadSegments.some(s=>s.a===a&&s.b===b&&s.road==='Highway'));
}
assert.ok(!spaces['junction-us40-myton']);
assert.equal(numberedBlackDots.get('hub:'+myton)?.number,56);
assert.equal(neighbors(myton).length,2);
assert.deepEqual({x:spaces[myton].x,y:spaces[myton].y},projectRoadPoint([-110.075083,40.193353]));
assert.equal(numberedBlackDots.get('space:hanksville-green-river-2')?.number,218);
assert.ok(boardJunctionIds.has('hanksville-green-river-2')&&!displayJunctionIds.has('hanksville-green-river-2'));
for(const id of [fork,myton,gorge,'manila'])for(const e of neighbors(id)){
 const s=roadMapSegments.find(s=>s.a===e.a&&s.b===e.b&&s.road===e.road)!;
 const p=s.a===id?s.points[0]:s.points.at(-1)!;
 assert.ok(Math.hypot(p.x-spaces[id].x,p.y-spaces[id].y)<.5);
}
const game=createGame(2,0);game.players[0].pos=old;game.players[1].pos='junction-us40-myton';game.players[0].cones=[old];game.players[1].cones=['junction-us40-myton'];hydrateGame(game,blackDotLocationIds);
assert.equal(game.players[0].pos,gorge);assert.equal(game.players[1].pos,myton);assert.ok(game.players.every(p=>p.cones.every(id=>blackDotLocationIds.has(id))));
const reached=new Set([myton]);for(const id of reached)for(const e of neighbors(id))reached.add(e.to);assert.equal(reached.size,Object.keys(spaces).length);
console.log('Flaming Gorge #444, US-40 red, #366 SR-149 junction, #56 Myton consolidation and #218 round verified.');
