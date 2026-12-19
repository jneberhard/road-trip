import assert from 'node:assert/strict';
import {
  allowed, answer, botTurn, chooseDestination, createGame, destinations, homeBases, move, neighbors,
  roadChangeOptions, roll, spaces,
} from '../lib/game.ts';

const open=[homeBases[0] as string], reached=new Set(open);
for (const id of open) for (const {to} of neighbors(id)) if(!reached.has(to)){reached.add(to);open.push(to);}
assert.equal(reached.size,Object.keys(spaces).length);

for(let humans=1;humans<=8;humans++)for(let bots=0;bots<=8-humans;bots++){
  const g=createGame(humans,bots);
  assert.equal(g.players.length,humans+bots);
  assert.equal(new Set(g.players[0].cards).size,3);
}
assert.throws(()=>createGame(8,1));

const g=createGame(1,0), p=g.players[0];
p.pos='junction-crescent';p.road='Freeway';g.phase='roll';
roll(g,4);
assert.ok(allowed(g).every(e=>e.road==='Freeway'));
assert.ok(roadChangeOptions(g).some(e=>e.road==='Highway'));
const coneNeighbor=neighbors('junction-crescent').find(edge=>edge.road==='Freeway')!;
p.cones=[coneNeighbor.to];g.phase='roll';
roll(g,3);assert.ok(!allowed(g).some(e=>e.to===coneNeighbor.to));
g.phase='roll';roll(g,5);assert.ok(allowed(g).some(e=>e.to===coneNeighbor.to));
move(g,coneNeighbor.to);assert.equal(p.pos,coneNeighbor.to);

p.cones=[];
const destination=destinations[0],start=neighbors(destination.hub)[0];
p.cards=[destination.id];p.pos=start.to;p.road=start.road;g.phase='roll';
roll(g,6);move(g,destination.hub);chooseDestination(g,true);answer(g,true);
assert.deepEqual(p.visited,[destination.id]);
const returnStart=neighbors(p.homeBase)[0];
p.pos=returnStart.to;p.road=returnStart.road;g.phase='roll';roll(g,6);move(g,p.homeBase);
assert.equal(g.phase,'won');assert.throws(()=>move(g,returnStart.to));

// Full games exercise the same road-change rules with actual moves and cards.
let seed=19026;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(let i=0;i<12;i++){
 const g=createGame(1,2);g.players.forEach(p=>p.bot=true);let turns=0;
 while(g.phase!=='won'&&turns++<5000)botTurn(g);
 assert.equal(g.phase,'won',`simulation ${i} failed`);
}
console.log(`Passed: ${reached.size} connected spaces, all player mixes, cone rules, trivia, and 12 full AI games.`);
