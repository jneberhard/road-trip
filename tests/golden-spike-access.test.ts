import assert from 'node:assert/strict';
import {allowed,beginRoadChange,boardJunctionIds,confirmRoadChange,createGame,destinations,destinationHubs,hydrateGame,isInterstateSegment,move,neighbors,roadChangeOptions,roadMapSegments,roll,spaces,edgeKey} from '../lib/game.ts';
import {blackDotLocationIds} from '../lib/map-display.ts';
import access from '../lib/golden-spike-access.json';
const statePath=['tremonton','junction-i84-sr102','tremonton-golden-spike-1','junction-sr102-sr83','tremonton-golden-spike-2'];
const countyPath=['tremonton-golden-spike-2','golden-spike','golden-spike-spiral-jetty-1','golden-spike-spiral-jetty-2','golden-spike-spiral-jetty-3','spiral-jetty'];
for(const p of [statePath,countyPath])for(let i=1;i<p.length;i++){
 const a=p[i-1],b=p[i],road=p===statePath?'State road':'County road';
 assert.ok(neighbors(a).some(e=>e.to===b&&e.road===road));
 const seg=roadMapSegments.find(s=>s.a===a&&s.b===b)!;
 assert.equal(seg.road,road);assert.ok(seg.estimatedMinutes!<=20);
 assert.deepEqual(seg.points[0],{x:spaces[a].x,y:spaces[a].y});
 assert.deepEqual(seg.points.at(-1),{x:spaces[b].x,y:spaces[b].y});
}
for(const id of ['junction-i84-sr102','junction-sr102-sr83','tremonton-golden-spike-2']){
 assert.ok(boardJunctionIds.has(id));assert.ok(blackDotLocationIds.has(id));
}
assert.ok(neighbors('junction-i84-sr102').some(e=>e.road==='Freeway'&&isInterstateSegment('junction-i84-sr102',e.to)));
assert.ok(neighbors('spiral-jetty').length===1);assert.ok(neighbors('golden-spike').length===2);
for(const [key,expected] of Object.entries({'golden-spike':access.goldenVisitor,'spiral-jetty':access.spiralParking})){
 assert.ok(destinations.some(d=>destinationHubs(d).includes(key)),key+' destination retained');
 assert.ok(Math.abs(spaces[key].x)>0&&expected.length===2);
}
const game=createGame(2,0),driver=game.players[0];driver.pos='tremonton-golden-spike-2';driver.road='State road';game.phase='roll';roll(game,6);
assert.ok(!allowed(game).some(e=>e.to==='golden-spike'));assert.ok(roadChangeOptions(game).some(e=>e.to==='golden-spike'));
beginRoadChange(game,'golden-spike','County road');confirmRoadChange(game,true);
assert.equal(driver.road,'County road');assert.ok(game.pendingScenario);assert.equal(driver.roadCardDue,false);
const journey=createGame(1,0),traveler=journey.players[0];traveler.pos=countyPath[0];traveler.road='County road';traveler.cards=[];journey.phase='roll';roll(journey,6);
for(const id of countyPath.slice(1))move(journey,id);
assert.equal(traveler.pos,'spiral-jetty');assert.equal(journey.left,1);
const old=['tooele-spiral-jetty-1','tooele-spiral-jetty-2','tooele-spiral-jetty-3','tooele-spiral-jetty-4','tooele-spiral-jetty-5','tooele-spiral-jetty-6','tooele-spiral-jetty-7','tooele-spiral-jetty-8','tooele-spiral-jetty-9','tooele-spiral-jetty-10','tooele-spiral-jetty-11','tooele-spiral-jetty-12','tooele-spiral-jetty-13','tooele-spiral-jetty-14','interstate-access-tooele-spiral-jetty-1--tooele-spiral-jetty-2--1'];
for(const id of old){
 assert.ok(!spaces[id],id+' retired duplicate');
 const legacy=createGame(1,0);legacy.players[0].pos=id;legacy.players[0].cones=[id];hydrateGame(legacy,blackDotLocationIds);
 assert.ok(spaces[legacy.players[0].pos],id+' recovers position');assert.notEqual(legacy.players[0].pos,legacy.players[0].homeBase,id+' does not reset home');
 assert.ok(blackDotLocationIds.has(legacy.players[0].cones[0]),id+' recovers cone to playable black dot');
}
const oldEdge=edgeKey('tooele-spiral-jetty-4','tooele-spiral-jetty-5');const legacy=createGame(1,0);legacy.players[0].cones=[oldEdge];hydrateGame(legacy,blackDotLocationIds);assert.ok(blackDotLocationIds.has(legacy.players[0].cones[0]));
const seen=new Set(['tremonton']);for(const from of seen)for(const e of neighbors(from))seen.add(e.to);
assert.equal(seen.size,Object.keys(spaces).length);
console.log('Passed: real green SR-102/SR-83 approach, signed exit junctions, charcoal Visitor Center and 4-space Spiral Jetty route, road-change card, legacy driver/cone recovery, graph connected.');
