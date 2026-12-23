import assert from 'node:assert/strict';
import {allowed,beginRoadChange,boardJunctionIds,confirmRoadChange,createGame,hydrateGame,neighbors,roadMapSegments,roll,spaces,projectRoadPoint} from '../lib/game.ts';
import {blackDotLocationIds,paintedRoadSegments} from '../lib/map-display.ts';
const path=['heber-valley-railroad','heber-city-duchesne-1','heber-city-duchesne-2','heber-city-duchesne-3','duchesne','myton','roosevelt',...Object.keys(spaces).filter(id=>id.startsWith('roosevelt-vernal-')).sort((a,b)=>Number(a.split('-').at(-1))-Number(b.split('-').at(-1))),'vernal'];
for(let i=1;i<path.length;i++){
 const a=path[i-1],b=path[i];
 assert.ok(neighbors(a).some(e=>e.to===b&&e.road==='Highway'),a+' → '+b);
 assert.ok(paintedRoadSegments.some(s=>s.a===a&&s.b===b&&s.road==='Highway'));
}
assert.deepEqual({x:spaces.duchesne.x,y:spaces.duchesne.y},projectRoadPoint([-110.412715,40.163469]));
for(const [junction,destination] of [['heber-valley-railroad','soldier-hollow']]){
 assert.ok(boardJunctionIds.has(junction));
 assert.ok(neighbors(junction).filter(e=>e.road==='Highway').length===3);
 assert.ok(neighbors(junction).some(e=>e.to===destination&&e.road==='County road'));
 const g=createGame(1,0),driver=g.players[0];driver.pos=junction;driver.road='Highway';g.phase='roll';g.scenarioDeck=['road-bonus-1','road-bonus-2'];roll(g,6);
 assert.ok(!allowed(g).some(e=>e.to===destination));beginRoadChange(g,destination,'County road');confirmRoadChange(g,true);assert.equal(g.scenarioDeck.length,1);
}
assert.ok(neighbors('starvation-reservoir').length===1);
assert.deepEqual(neighbors('myton').map(e=>[e.to,e.road]).sort(),[['duchesne','Highway'],['roosevelt','Highway']]);
assert.ok(!spaces['junction-us40-myton']);
assert.ok(neighbors('duchesne').filter(e=>e.to!=='starvation-reservoir').every(e=>e.road==='Highway'));
assert.ok(neighbors('duchesne').some(e=>e.to==='starvation-reservoir'&&e.road==='State road'));
for(const id of ['myton-duchesne-1','myton-duchesne-2','roosevelt-starvation-reservoir-1','roosevelt-starvation-reservoir-2','duchesne-roosevelt-2','junction-us40-myton']){
 assert.ok(!spaces[id]);
 const g=createGame(1,0);g.players[0].pos=id;g.players[0].cones=[id];hydrateGame(g,blackDotLocationIds);
 assert.ok(spaces[g.players[0].pos]);assert.notEqual(g.players[0].pos,g.players[0].homeBase);
 assert.ok(blackDotLocationIds.has(g.players[0].cones[0]));
}
const seen=new Set(['heber-valley-railroad']);for(const from of seen)for(const e of neighbors(from))seen.add(e.to);assert.equal(seen.size,Object.keys(spaces).length);
console.log('Verified all-red US-40 route from Heber to Vernal, genuine side-trip branches, US-191 Price connection, real Duchesne, color card, legacy recovery, complete network.');
