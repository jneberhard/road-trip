import assert from 'node:assert/strict';
import {allowed,beginRoadChange,confirmRoadChange,createGame,displayJunctionIds,hydrateGame,isInterstateSegment,neighbors,projectRoadPoint,roadMapSegments,roll,spaces,edgeKey} from '../lib/game';
import {blackDotLocationIds,numberedBlackDots,paintedRoadSegments} from '../lib/map-display';
const exit='interstate-access-panguitch-parowan-2--panguitch-parowan-3--1',parowan='parowan';
for(const [id,number,point] of [[exit,537,[-112.687893,38.072481]],[parowan,28,[-112.823899,37.862359]]] as [string,number,[number,number]][]){
 assert.deepEqual({x:spaces[id].x,y:spaces[id].y},projectRoadPoint(point));
 assert.ok(blackDotLocationIds.has(id));assert.equal(numberedBlackDots.get((id===parowan?'hub:':'space:')+id)?.number,number);
 assert.ok(!displayJunctionIds.has(id),'show normal round dot');
 assert.equal(neighbors(id).filter(e=>e.road==='Freeway').length,2);
}
const mainline=['interstate-access-parowan-cedar-city-1--cedar-city--1','parowan-cedar-city-1',parowan,'panguitch-parowan-3',exit,'beaver'];
for(let i=1;i<mainline.length;i++){
 const [a,b]=[mainline[i-1],mainline[i]];
 assert.ok(isInterstateSegment(a,b));assert.ok(neighbors(a).some(e=>e.to===b&&e.road==='Freeway'));
 assert.ok(paintedRoadSegments.some(s=>s.a===a&&s.b===b&&s.road==='Freeway'));
 const seg=roadMapSegments.find(s=>s.a===a&&s.b===b)!;assert.deepEqual(seg.points[0],{x:spaces[a].x,y:spaces[a].y});assert.deepEqual(seg.points.at(-1),{x:spaces[b].x,y:spaces[b].y});
}
assert.ok(neighbors(exit).some(e=>e.to==='panguitch-parowan-2'&&e.road==='State road'));
assert.ok(neighbors(parowan).some(e=>e.to==='parowan-cedar-breaks-1'&&e.road==='County road'));
const g=createGame(1,0);g.players[0].pos=exit;g.players[0].road='Freeway';g.phase='roll';g.scenarioDeck=['road-bonus-1','road-bonus-2'];roll(g,4);
assert.ok(!allowed(g).some(e=>e.to==='panguitch-parowan-2'));beginRoadChange(g,'panguitch-parowan-2','State road');confirmRoadChange(g,true);assert.equal(g.scenarioDeck.length,1);
for(const [old,next] of [['cedar-city-beaver-2',exit],['cedar-city-beaver-1',parowan],['interstate-access-parowan--parowan-cedar-city-1--1',parowan]]){
 assert.ok(!spaces[old]);const legacy=createGame(1,0);legacy.players[0].pos=old;legacy.players[0].cones=[old];hydrateGame(legacy,blackDotLocationIds);assert.equal(legacy.players[0].pos,next);assert.ok(blackDotLocationIds.has(legacy.players[0].cones[0]));
}
const seen=new Set(['cedar-city']);for(const from of seen)for(const e of neighbors(from))seen.add(e.to);assert.equal(seen.size,Object.keys(spaces).length);
console.log('Dot 537 single round real Exit 95, Dot 28 single round Parowan Exit78, redundant 66/65/536 removed, blue I15 shared, green SR20, old save recovery.');
