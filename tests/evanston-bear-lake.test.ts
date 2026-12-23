import assert from 'node:assert/strict';
import {
 allowed, boardJunctionIds, createGame, neighbors, projectRoadPoint, roadChangeOptions,hydrateGame,reachableRoadMoves,moveTo,
 roadMapSegments, roll, spaces,
} from '../lib/game';
import {blackDotLocationIds,numberedBlackDots,destinationMarkerPositions,paintedRoadSegments,placedMapLabels} from '../lib/map-display';

const route=['evanston',...Object.keys(spaces).filter(id=>id.startsWith('evanston-garden-city-')).sort((a,b)=>Number(a.split('-').at(-1))-Number(b.split('-').at(-1))),'bear-lake'];
assert.equal(route.length-1,5);
let minutes=0;
for(let index=1;index<route.length;index++){
 const a=route[index-1],b=route[index];
 assert.ok(neighbors(a).some(edge=>edge.to===b&&edge.road==='State road'));
 const segment=roadMapSegments.find(item=>item.a===a&&item.b===b);
 assert.ok(segment);
 assert.equal(segment.road,'State road');
 assert.ok(segment.estimatedMinutes!>=15&&segment.estimatedMinutes!<=20);
 minutes+=segment.estimatedMinutes!;
 const first=segment.points[0],last=segment.points.at(-1)!;
 assert.ok(Math.hypot(first.x-spaces[a].x,first.y-spaces[a].y)<.01);
 assert.ok(Math.hypot(last.x-spaces[b].x,last.y-spaces[b].y)<.01);
}
assert.ok(minutes>80&&minutes<85);
const star='bear-lake',north='garden-city-preston-1',west='logan-garden-city-2',south='evanston-garden-city-4';
assert.ok(boardJunctionIds.has(star));
assert.deepEqual(neighbors(star).map(edge=>[edge.to,edge.road]).sort(),[[south,'State road'],[north,'Highway'],[west,'Highway']]);
const anchor=projectRoadPoint([-111.39341326795423,41.9466589824647]);
assert.deepEqual({x:spaces[star].x,y:spaces[star].y},anchor);
const marker=destinationMarkerPositions.get(star)!;
assert.ok(Math.hypot(marker.x-anchor.x,marker.y-anchor.y)<.1);
assert.ok(!blackDotLocationIds.has(star));
assert.ok(![...numberedBlackDots.values()].some(dot=>[554,587].includes(dot.number)));
for(const segment of paintedRoadSegments.filter(s=>s.a===star||s.b===star))assert.deepEqual(segment.a===star?segment.points[0]:segment.points.at(-1),{x:marker.x,y:marker.y});
for(const retired of ['garden-city','junction-us89-bear-lake-marina','junction-bear-lake-marina-legacy','logan-bear-lake-1','logan-bear-lake-2','logan-bear-lake-3']){
 assert.ok(!spaces[retired]);
 const g=createGame(1,0);g.players[0].pos=retired;hydrateGame(g,blackDotLocationIds);
 assert.ok(spaces[g.players[0].pos]);
 if(retired==='garden-city'||retired.includes('junction-'))assert.equal(g.players[0].pos,star);
}
assert.ok(placedMapLabels.some(l=>l.id==='garden-city'&&l.location===star));
const game=createGame(1,0);game.players[0].pos=star;game.players[0].road='State road';game.phase='roll';roll(game,4);
assert.ok(!allowed(game).some(edge=>edge.to===north));
assert.ok(roadChangeOptions(game).some(edge=>edge.to===north&&edge.road==='Highway'));
const red=createGame(2,0);red.players[0].pos=west;red.players[0].road='Highway';red.players[0].cards=[];red.phase='roll';roll(red,4);
const through=reachableRoadMoves(red).find(t=>t.to===north)!;assert.equal(through.cost,2);assert.deepEqual(through.path,[star,north]);
const deck=red.scenarioDeck.length;moveTo(red,north);assert.equal(red.players[0].pos,north);assert.equal(red.scenarioDeck.length,deck);
console.log('Evanston to Bear Lake: five green road moves, one red/green destination-star junction at Garden City, no duplicate marina dot or county route, and correct movement rules.');
