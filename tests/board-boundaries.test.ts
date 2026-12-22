import assert from 'node:assert/strict';
import {createGame,edges,hydrateGame,neighbors,roadMapSegments,spaces} from '../lib/game.ts';
import {boardBounds,boardViewBox} from '../lib/map-bounds';
import {blackDotLocationIds,placedMapLabels} from '../lib/map-display.ts';
const retired=(id:string)=>id.includes('boise');
assert.ok(!Object.keys(spaces).some(retired));
assert.ok(!edges.some(e=>retired(e.a)||retired(e.b)));
assert.ok(!roadMapSegments.some(e=>retired(e.a)||retired(e.b)));
assert.ok(!placedMapLabels.some(l=>retired(l.id)));
assert.ok(![...blackDotLocationIds].some(retired));
assert.equal(boardViewBox,'100 90 820 1020');
for(const s of roadMapSegments)for(const p of s.points){assert.ok(p.x>=boardBounds.x&&p.x<=boardBounds.x+boardBounds.width&&p.y>=boardBounds.y&&p.y<=boardBounds.y+boardBounds.height,`${s.a}/${s.b}: playable geometry outside board`);}
const west=spaces['las-vegas'].x,north=spaces['pocatello'].y;
const idahoExtension=(id:string)=>id==='i84-idaho-map-edge'||id.startsWith('i84-idaho-extension-');
for(const p of Object.values(spaces).filter(p=>!idahoExtension(p.id))){assert.ok(p.x>=west-1e-7,p.id);assert.ok(p.y>=north-1e-7,p.id);}
for(const s of roadMapSegments.filter(s=>!idahoExtension(s.b)))for(const p of s.points){assert.ok(p.x>=west-1e-7,s.a);assert.ok(p.y>=north-1e-7,s.a);}
const connected=new Set(['las-vegas']),queue=['las-vegas'];
for(const id of queue)for(const e of neighbors(id))if(!connected.has(e.to)){connected.add(e.to);queue.push(e.to);}
assert.equal(connected.size,Object.keys(spaces).length);
const game=createGame(2,0);
game.players[0].pos='boise';
game.players[0].road='Freeway';game.players[0].cones=['i84-idaho-border-boise-2','i84-idaho-border-boise-3'];
game.players[1].pos='i84-idaho-border-boise-13';
const preserved=[...blackDotLocationIds].slice(0,2);game.players[1].cones=preserved;
game.phase='relocate';game.coneToMove='i84-idaho-border-boise-2';
hydrateGame(game,blackDotLocationIds);
assert.ok(game.players.every(p=>p.pos==='i84-sr30-junction'));
assert.deepEqual(game.players[1].cones,preserved);
assert.equal(game.players[0].cones.length,2);
assert.ok(game.players[0].cones.every(id=>blackDotLocationIds.has(id)));
assert.equal(new Set(game.players.flatMap(p=>p.cones)).size,4);
assert.equal(game.coneToMove,game.players[0].cones[0]);
assert.equal(game.phase,'relocate');
assert.ok(game.log[0].includes('Boise'));
const recovered=JSON.stringify(game);hydrateGame(game,blackDotLocationIds);assert.equal(JSON.stringify(game),recovered);
console.log('Passed: Boise removed; Las Vegas westernmost named city; Pocatello northernmost named city; only I-84 extension reaches western map edge; all remaining spaces connected; old drivers and cones recovered.');
