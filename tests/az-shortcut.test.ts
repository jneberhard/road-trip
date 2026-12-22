import assert from 'node:assert/strict';
import {neighbors,roadMapSegments,spaces,projectRoadPoint,boardJunctionIds,createGame,hydrateGame} from '../lib/game';
import {blackDotLocationIds,numberedBlackDots} from '../lib/map-display';
import data from '../lib/az-us160-shortcut.json';
const east='natural-bridges-rainbow-bridge-13',west='junction-us89-us160-tuba-city',rainbow='natural-bridges-rainbow-bridge-14',south='page-grand-canyon-south-rim-4';
assert.equal(numberedBlackDots.get('space:'+east)?.number,325);
assert.equal(numberedBlackDots.get('space:'+rainbow)?.number,326);
assert.equal(numberedBlackDots.get('space:'+south)?.number,179);
assert.deepEqual({x:spaces[east].x,y:spaces[east].y},projectRoadPoint(data.eastJunction as [number,number]));
assert.deepEqual({x:spaces[rainbow].x,y:spaces[rainbow].y},projectRoadPoint([-110.795223,36.580669]));
assert.deepEqual({x:spaces[west].x,y:spaces[west].y},projectRoadPoint(data.westJunction as [number,number]));
const path=[east,'us160-tuba-city-1','us160-tuba-city-2',west,south];
for(let i=1;i<path.length;i++)assert.ok(neighbors(path[i-1]).some(e=>e.to===path[i]&&e.road==='Highway'));
const main=roadMapSegments.filter(s=>s.a===east&&s.b==='us160-tuba-city-1'||s.a.startsWith('us160-tuba-city-'));
assert.equal(main.length,3);assert.ok(main.every(s=>s.road==='Highway'&&s.estimatedMinutes!>=15&&s.estimatedMinutes!<=20));
assert.ok(boardJunctionIds.has(east)&&boardJunctionIds.has(rainbow)&&boardJunctionIds.has(west));
assert.ok(neighbors(east).some(e=>e.to===rainbow&&e.road==='State road'));
assert.ok(neighbors(rainbow).some(e=>e.to==='natural-bridges-rainbow-bridge-15'&&e.road==='County road'));
for(const id of ['page-kayenta-4','page-monument-valley-4']){
 assert.ok(!spaces[id]);const g=createGame(1,0);g.players[0].pos=id;g.players[0].cones=[id];hydrateGame(g,blackDotLocationIds);assert.equal(g.players[0].pos,rainbow);assert.ok(blackDotLocationIds.has(g.players[0].cones[0]));
}
console.log('Three red US160 moves via Tuba City to US89; shared real #325 and #326 junctions, true Rainbow Bridge branch and old save recovery verified.');

const navajo='bluff-navajo-mountain-7';
assert.equal(numberedBlackDots.get('space:'+navajo)?.number,362);
assert.deepEqual({x:spaces[navajo].x,y:spaces[navajo].y},projectRoadPoint([-110.270443,36.85489]));
assert.ok(boardJunctionIds.has(navajo));assert.ok(neighbors(navajo).some(e=>e.to==='bluff-navajo-mountain-8'&&e.road==='County road'));
assert.ok(neighbors(navajo).some(e=>e.to==='bluff-navajo-mountain-6'&&e.road==='Highway'));assert.ok(neighbors('bluff-navajo-mountain-6').some(e=>e.to==='monument-valley'&&e.road==='Highway'));
assert.ok(neighbors(navajo).some(e=>e.to==='kayenta'&&e.road==='Highway'));
for(const id of ['monument-valley-kayenta-1','page-monument-valley-8','natural-bridges-rainbow-bridge-8'])assert.ok(!spaces[id]);
console.log('Dot 362 is the single US-163 Navajo Mountain turnoff; redundant road dots removed.');
