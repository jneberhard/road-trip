import assert from 'node:assert/strict';
import {spaces,neighbors,destinations,destinationHubs,createGame,roll,move,chooseDestination,answer} from '../lib/game';
import {destinationMarkerPositions,numberedBlackDots,paintedRoadSegments,placedMapLabels} from '../lib/map-display';
import {destinationStarColorForType} from '../components/destination-star';
assert.equal(destinations.length,80);
assert.deepEqual(destinationHubs(37),['canyonlands','canyonlands-needles']);
const needles='canyonlands-needles',end='junction-sr211-needles';
assert.ok(spaces[needles].hub);
assert.ok(spaces[needles].y>spaces.moab.y&&spaces[needles].y>spaces.canyonlands.y);
assert.ok(spaces[needles].x<spaces['newspaper-rock'].x);
const chain=['junction-us191-sr211','newspaper-rock',end,needles];
for(let i=1;i<chain.length;i++){
 const a=chain[i-1],b=chain[i];
 const road=neighbors(a).find(e=>e.to===b);
 assert.equal(road?.road,i===3?'County road':'State road');
 const segment=paintedRoadSegments.find(s=>s.a===a&&s.b===b)!;
 assert.ok(segment&&segment.road===road?.road);
}
assert.equal(numberedBlackDots.get('space:junction-us191-sr211')?.number,617);
assert.ok(numberedBlackDots.has('space:'+end));
assert.ok(!numberedBlackDots.has('hub:'+needles)&&!numberedBlackDots.has('space:'+needles));
assert.equal(neighbors(needles).length,1);
assert.ok(destinationMarkerPositions.has(needles));
assert.equal(destinationStarColorForType('hard',37),'#27834d');
assert.ok(placedMapLabels.find(l=>l.id==='destination-37-canyonlands-needles')?.text.includes('Needles'));
// A driver with Canyonlands card can reach the Needles and play the very
// same card, without adding a separate collectible or changing the deck.
const game=createGame(1,0);const player=game.players[0];
player.cards=[37];player.pos=end;player.road='County road';game.phase='roll';roll(game,4);move(game,needles);
assert.equal(game.phase,'destination-choice');
assert.equal(game.pendingDestination,37);
chooseDestination(game,true);assert.equal(game.pending,37);
answer(game,true);assert.ok(player.visited.includes(37));
console.log('Needles alternate Canyonlands star and real SR-211/1291 access validated; same card can be collected there.');
