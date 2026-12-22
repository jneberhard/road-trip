import assert from 'node:assert/strict';
import {
  allowed, beginRoadChange, boardJunctionIds, changeRoad, confirmRoadChange, createGame, edges, endTurn, hydrateGame,
  keepCardPrivate, move, neighbors, playChangeRoadCard, resolveScenario, roadDotCount, roadMapSegments, roll, spaces,
} from '../lib/game.ts';

const junction='junction-crescent';
const outbound=neighbors(junction).find(edge=>edge.road==='Highway')!;
assert.ok(outbound);
assert.equal(neighbors(junction).filter(edge=>edge.road==='Freeway').length,2);
for(const id of ['junction-i15-i70','junction-i70-cove-fort','junction-us191-sr211','junction-i15-us6','junction-i15-sr108']){
  assert.ok(boardJunctionIds.has(id),id);
  assert.ok(neighbors(id).length>=3,id);
  for(const edge of neighbors(id)){
    const segment=roadMapSegments.find(s=>s.a===edge.a&&s.b===edge.b&&s.road===edge.road);
    assert.ok(segment,id);
    const point=(segment.a===id?segment.points[0]:segment.points.at(-1))!;
    assert.ok(Math.hypot(point.x-spaces[id].x,point.y-spaces[id].y)<.5,id);
  }
}
for(const edge of edges)assert.ok(roadMapSegments.some(s=>s.a===edge.a&&s.b===edge.b&&s.road===edge.road));
for(const minutes of [16,36,53,70,88,116,145]){
  const interval=minutes/roadDotCount(minutes);
  assert.ok(interval>=15&&interval<=20,`${minutes} min / ${roadDotCount(minutes)} dots`);
}
assert.equal(roadDotCount(4),1,'Keep real, short connectors playable');

function gameAtJunction(humans=1){
 const game=createGame(humans,0);
 game.players[0].pos=junction;game.players[0].road='Freeway';
 game.phase='roll';game.scenarioDeck=['road-bonus-1','road-bonus-2'];game.scenarioDiscard=[];
 roll(game,4);
 return game;
}
{
 const g=gameAtJunction(2),driver=g.players[0];
 assert.ok(!allowed(g).some(e=>e.to===outbound.to),'Cannot drive on a new color without a card');
 assert.throws(()=>move(g,outbound.to));
 beginRoadChange(g,outbound.to,'Highway');
 confirmRoadChange(g,false);
 assert.equal(g.scenarioDeck.length,2);assert.equal(driver.road,'Freeway');
 beginRoadChange(g,outbound.to,'Highway');
 confirmRoadChange(g,true);
 assert.equal(g.scenarioDeck.length,1);
 assert.equal(g.turn,1);assert.equal(driver.pos,junction);assert.equal(g.pendingScenario,null);
 endTurn(g);
 assert.equal(g.turn,0);assert.equal(g.phase,'event');assert.equal(g.pendingScenario,'road-bonus-1');
 assert.throws(()=>roll(g,4));assert.throws(()=>move(g,outbound.to));
 resolveScenario(g,undefined);
 roll(g,4);
 assert.equal(g.left,6);assert.ok(allowed(g).some(e=>e.to===outbound.to));
 move(g,outbound.to);assert.equal(driver.pos,outbound.to);
}
{
 const g=gameAtJunction(),driver=g.players[0];
 driver.hand=['change-road-1'];
 g.scenarioDeck=['change-road-2'];
 playChangeRoadCard(g,'change-road-1','Highway');
 assert.equal(g.phase,'card-reveal');assert.equal(g.scenarioDeck.length,0);
 assert.throws(()=>move(g,outbound.to));
 keepCardPrivate(g,'change-road-2');
 assert.equal(g.phase,'move');assert.equal(g.left,4);
 move(g,outbound.to);assert.equal(driver.pos,outbound.to);
}
{
 const g=gameAtJunction();g.scenarioDeck=[];
 assert.throws(()=>changeRoad(g,'Highway'),/No scenario cards/);
 assert.equal(g.players[0].road,'Freeway');
 g.players[0].hand=['change-road-1'];
 assert.throws(()=>playChangeRoadCard(g,'change-road-1','Highway'),/No scenario cards/);
 assert.deepEqual(g.players[0].hand,['change-road-1']);
}
{
 const g=gameAtJunction();
 g.players[0].pos='cisco-moab-1';hydrateGame(g);
 assert.notEqual(g.players[0].pos,g.players[0].homeBase);
 assert.ok(spaces[g.players[0].pos]);
}
{
 const g=gameAtJunction();
 g.players[0].road=null;
 move(g,outbound.to);
 assert.equal(g.scenarioDeck.length,2,'Picking a first road color does not draw');
}
console.log('Passed: junction geometry, road colors, drive-time spacing, old position recovery, and mandatory card draws.');

for (const [a, b] of [
  ['ogden-park-city-1', 'ogden-park-city-2'], // I-84 in Weber Canyon
  ['park-city-salt-lake-city-1', 'park-city-salt-lake-city-2'], // I-80 in Parleys Canyon
  ['richfield-cove-fort-1', 'richfield-cove-fort-2'], // I-70 west of Richfield
  ['salt-lake-city-spanish-fork-1', 'salt-lake-city-spanish-fork-2'], // I-15
  ['salt-lake-city-snowbird-1','interstate-access-salt-lake-city-snowbird-1--salt-lake-city-snowbird-2--1'], // I-215/I-15
]) {
  assert.equal(neighbors(a).find(edge => edge.to===b)?.road,'Freeway');
  assert.equal(roadMapSegments.find(segment=>segment.a===a&&segment.b===b)?.road,'Freeway');
}
const oldA='park-city',oldB='park-city-salt-lake-city-1';
const access=neighbors(oldA).find(edge=>edge.to.startsWith('interstate-access-'+oldA+'--'+oldB))!.to;
assert.ok(boardJunctionIds.has(access));
assert.deepEqual(new Set(neighbors(access).map(edge=>edge.road)),new Set(['State road','Freeway']));
const oldSave=createGame(1,0),oldDriver=oldSave.players[0];
oldDriver.pos=oldA;oldDriver.road='State road';oldDriver.cones=[oldA+'|'+oldB];
oldSave.phase='move';oldSave.left=3;oldSave.roadChoicePending=true;oldSave.roadChangeDot=oldB;oldSave.roadChangeType='State road';
hydrateGame(oldSave);
assert.equal(oldDriver.pos,oldA);
assert.equal(oldSave.roadChoicePending,false);
assert.ok(edges.some(edge=>[edge.a,edge.b].sort().join('|')===oldDriver.cones[0]));
oldDriver.pos=access;oldDriver.cones=[];
const interstate=neighbors(access).find(edge=>edge.road==='Freeway')!;
assert.ok(!allowed(oldSave).some(edge=>edge.to===interstate.to));
beginRoadChange(oldSave,interstate.to,'Freeway');
const cardsBefore=oldSave.scenarioDeck.length;
confirmRoadChange(oldSave,true);
assert.equal(oldSave.scenarioDeck.length,cardsBefore-1);
