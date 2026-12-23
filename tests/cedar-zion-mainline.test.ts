import assert from 'node:assert/strict';
import {spaces,neighbors,createGame,roll,reachableRoadMoves,moveTo,roadChangeOptions,isInterstateSegment,hydrateGame,projectRoadPoint} from '../lib/game';
import {numberedBlackDots,paintedRoadSegments,blackDotLocationIds} from '../lib/map-display';
import {statewideVerifiedRouteMarkers} from '../lib/verified-route-markers';
import cedar from '../lib/cedar-i15-mainline.json';
const access='interstate-access-parowan-cedar-city-1--cedar-city--1',south='st-george-cedar-city-2',north='parowan-cedar-city-1',junction='zion-kanab-2';
assert.deepEqual({x:spaces.suu.x,y:spaces.suu.y},projectRoadPoint(cedar.suuInterstate as [number,number]));
assert.deepEqual({x:spaces[access].x,y:spaces[access].y},projectRoadPoint(cedar.northJunction as [number,number]));
for(const [a,b] of [[south,'suu'],['suu',access],[access,north],[north,'parowan']]){
 assert.ok(neighbors(a).some(e=>e.to===b&&e.road==='Freeway'));assert.ok(isInterstateSegment(a,b));
 assert.ok(paintedRoadSegments.some(s=>s.a===a&&s.b===b&&s.road==='Freeway'));
}
assert.ok(neighbors('suu').some(e=>e.to==='cedar-city-enterprise-1'&&e.road==='State road'));
for(const [from,to] of [[south,'parowan'],['parowan',south]]){
 const g=createGame(2,0);g.players[0].pos=from;g.players[0].road='Freeway';g.players[0].cards=[];g.phase='roll';roll(g,4);
 const through=reachableRoadMoves(g).find(e=>e.to===to)!;assert.equal(through.cost,4);
 const before=g.scenarioDeck.length;moveTo(g,to);assert.equal(g.players[0].pos,to);assert.equal(g.scenarioDeck.length,before);
}
assert.equal(numberedBlackDots.get('space:'+junction)?.number,464);
assert.deepEqual({x:spaces[junction].x,y:spaces[junction].y},projectRoadPoint([-112.68111972409415,37.223228589864966]));
assert.deepEqual(neighbors(junction).map(e=>[e.to,e.road]).sort(),[['junction-us89-hancock','Highway'],['panguitch-kanab-3','Highway'],['zion-kanab-1','State road']]);
for(const [a,b] of [['zion','zion-kanab-1'],['zion-kanab-1',junction]])assert.ok(neighbors(a).some(e=>e.to===b&&e.road==='State road'));
assert.ok(statewideVerifiedRouteMarkers.some(m=>m.label==='SR-9'&&m.segment.a==='zion-kanab-1'&&m.segment.b===junction));
assert.ok(!spaces['panguitch-kanab-4']);
const legacy=createGame(1,0);legacy.players[0].pos='panguitch-kanab-4';hydrateGame(legacy,blackDotLocationIds);assert.equal(legacy.players[0].pos,junction);
const g=createGame(2,0);g.players[0].pos='zion';g.players[0].road='State road';g.players[0].cards=[];g.phase='roll';roll(g,4);
assert.equal(reachableRoadMoves(g).find(e=>e.to===junction)?.cost,2);moveTo(g,junction);
assert.ok(roadChangeOptions(g).some(e=>e.road==='Highway'&&e.to==='junction-us89-hancock'));
assert.ok(!reachableRoadMoves(g).some(e=>e.to==='junction-us89-hancock'));
console.log('Continuous blue I-15 both directions Cedar–Parowan, real green SR-9 to Mount Carmel dot 464, red US-89 at actual junction and correct cards.');
