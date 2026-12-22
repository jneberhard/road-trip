import assert from 'node:assert/strict';
import {
 allowed, boardJunctionIds, createGame, neighbors, projectRoadPoint, roadChangeOptions,
 roadMapSegments, roll, spaces,
} from '../lib/game';

const route=['evanston',...Object.keys(spaces).filter(id=>id.startsWith('evanston-garden-city-')).sort((a,b)=>Number(a.split('-').at(-1))-Number(b.split('-').at(-1))),'garden-city'];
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
const marina='junction-us89-bear-lake-marina';
assert.ok(boardJunctionIds.has(marina));
assert.ok(neighbors('garden-city').some(edge=>edge.to===marina&&edge.road==='Highway'));
assert.ok(neighbors(marina).some(edge=>edge.to==='bear-lake'&&edge.road==='County road'));
assert.ok(!spaces['junction-bear-lake-marina-legacy']);
const anchor=projectRoadPoint([-111.400653,41.960862]);
assert.ok(Math.hypot(anchor.x-spaces[marina].x,anchor.y-spaces[marina].y)<.03);
const game=createGame(1,0);
game.players[0].pos='garden-city';
game.players[0].road='State road';
game.phase='roll';
roll(game,4);
assert.ok(!allowed(game).some(edge=>edge.to===marina));
assert.ok(roadChangeOptions(game).some(edge=>edge.to===marina&&edge.road==='Highway'));
console.log('Passed Evanston → Bear Lake: five State road moves, real Garden City and US-89 marina junctions, County road access to destination, mandatory card on color changes.');
