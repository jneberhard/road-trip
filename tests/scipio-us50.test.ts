import assert from 'node:assert/strict';
import {createGame,hydrateGame,neighbors,roadMapSegments,spaces,edgeKey,boardJunctionIds} from '../lib/game';
import {blackDotLocationIds,numberedBlackDots} from '../lib/map-display';
const exit='interstate-access-nephi-salina-3--nephi-salina-4--1';
const midpoint='scipio-salina-1';
for(const id of ['nephi-salina-4','nephi-salina-5','salina-meadow-lava-tubes-1','salina-meadow-lava-tubes-2','salina-meadow-lava-tubes-3','interstate-access-salina-meadow-lava-tubes-3--salina-meadow-lava-tubes-4--1']){
 assert.ok(!spaces[id],id);
 assert.ok(!blackDotLocationIds.has(id),id);
}
assert.equal(numberedBlackDots.get('space:'+midpoint)?.number,384);
assert.equal(numberedBlackDots.get('space:'+exit)?.number,549);
assert.deepEqual(neighbors(midpoint).map(e=>[e.to,e.road]).sort(),[['salina','Highway'],['scipio','Highway']]);
const through=roadMapSegments.filter(s=>[s.a,s.b].includes(midpoint));
assert.equal(through.length,2);
assert.ok(Math.abs(through.reduce((n,s)=>n+s.estimatedMinutes!,0)-34.05166667)<.01);
assert.ok(through.every(s=>s.estimatedMinutes!>=15&&s.estimatedMinutes!<=20));
assert.ok(boardJunctionIds.has(exit));
assert.equal(neighbors(exit).filter(e=>e.road==='Freeway').length,3);
assert.ok(neighbors(exit).some(e=>e.to==='scipio'&&e.road==='Highway'));
const g=createGame(2,0);
g.players[0].pos='nephi-salina-4';g.players[0].cones=['nephi-salina-4','salina-meadow-lava-tubes-2'];
g.players[1].pos='salina-meadow-lava-tubes-3';g.players[1].cones=[edgeKey('nephi-salina-3','nephi-salina-4'),'salina-meadow-lava-tubes-1'];
hydrateGame(g,blackDotLocationIds);
assert.ok(g.players.every(p=>spaces[p.pos]&&p.pos!==p.homeBase));
const restored=g.players.flatMap(p=>p.cones);
assert.equal(new Set(restored).size,4);
assert.ok(restored.every(id=>blackDotLocationIds.has(id)));
console.log('Passed: two US-50 moves, one midpoint #384, 34-min routed drive, retained interchange, and migrated positions/cones.');
