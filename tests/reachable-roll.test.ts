import assert from 'node:assert/strict';
import {createGame,roll,reachableRoadMoves,moveTo,neighbors,spaces,allowed,roadChangeOptions,destinations,type Game} from '../lib/game';
const ready=(pos:string,road:Game['players'][number]['road'],value:number)=>{const game=createGame(2,0);game.players[0].pos=pos;game.players[0].road=road;game.players[0].cards=[1,2,3];game.phase='roll';roll(game,value);return game};
const g=ready('fillmore','Freeway',4);
const targets=reachableRoadMoves(g);
assert.ok(targets.some(t=>t.cost===4));
assert.ok(targets.every(t=>t.cost<=4&&t.path.length===t.cost&&t.road==='Freeway'));
for(const target of targets){let prev=g.players[0].pos;for(const id of target.path){assert.ok(neighbors(prev).some(e=>e.to===id&&e.road==='Freeway'));prev=id;}}
const fourth=targets.find(t=>t.cost===4)!;
assert.ok(!allowed(g).some(e=>e.to===fourth.to));
moveTo(g,fourth.to);assert.equal(g.players[0].pos,fourth.to);assert.equal(g.left,0);assert.equal(g.turn,1);
const two=ready('fillmore','Freeway',4);const second=reachableRoadMoves(two).find(t=>t.cost===2)!;moveTo(two,second.to);assert.equal(two.players[0].pos,second.to);assert.equal(two.left,2);assert.equal(two.turn,0);
const limited=ready('fillmore','Freeway',2);assert.throws(()=>moveTo(limited,fourth.to),/yellow dot/);
const cone=ready('fillmore','Freeway',4);cone.players[1].cones=[second.path[0]];assert.ok(!reachableRoadMoves(cone).some(t=>t.path.includes(second.path[0])));cone.players[0].passCount=1;assert.ok(reachableRoadMoves(cone).some(t=>t.path.includes(second.path[0])));moveTo(cone,second.to);assert.equal(cone.players[0].passCount,0);
const first=ready('junction-i15-sr268',null,4);
for(const target of reachableRoadMoves(first)){let prev=first.players[0].pos;for(const id of target.path){assert.ok(neighbors(prev).some(e=>e.to===id&&e.road===target.road));prev=id;}}
const temple=ready('temple-square','County road',4);const northbound=reachableRoadMoves(temple);assert.ok(northbound.some(t=>t.to==='salt-lake-city'));assert.ok(!northbound.some(t=>t.to==='junction-i15-sr268'));assert.ok(roadChangeOptions(temple).some(e=>e.to==='junction-i15-sr268'&&e.road==='State road'));moveTo(temple,'salt-lake-city');assert.ok(roadChangeOptions(temple).some(e=>e.to==='junction-i15-sr268'&&e.road==='Freeway'));
const star=ready('fillmore','Freeway',4);const starId=destinations.find(d=>d.hub==='meadow-lava-tubes')!.id;star.players[0].cards=[starId];
const past=reachableRoadMoves(star).find(t=>t.path.includes('meadow-lava-tubes')&&t.to!=='meadow-lava-tubes')!;
assert.ok(past);moveTo(star,past.to);assert.equal(star.players[0].pos,past.to);assert.notEqual(star.phase,'destination-choice');
const finish=ready('fillmore','Freeway',4);finish.players[0].cards=[starId];moveTo(finish,'meadow-lava-tubes');assert.equal(finish.phase,'destination-choice');assert.equal(finish.pendingDestination,starId);
console.log('Same-color range highlights, direct 4th-dot moves, remaining allowance, free first road, road-switch junctions, cone restrictions, and passing destination stars verified.');
