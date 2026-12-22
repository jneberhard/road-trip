import assert from 'node:assert/strict';
import {boardJunctionIds,createGame,displayJunctionIds,hydrateGame,neighbors,spaces} from '../lib/game';
import {blackDotLocationIds,destinationHubIds,destinationMarkerPositions,numberedBlackDots} from '../lib/map-display';
const junction='junction-sr95-sr276-halls-crossing',removed='hanksville-natural-bridges-7';
assert.ok(!spaces[removed]);
assert.equal(numberedBlackDots.get('space:'+junction)?.number,564);
assert.ok(boardJunctionIds.has(junction)&&!displayJunctionIds.has(junction));
assert.equal(neighbors(junction).length,3);
assert.ok(neighbors(junction).some(e=>e.to==='hanksville-natural-bridges-6'));
assert.equal(numberedBlackDots.get('hub:kayenta')?.number,60);
assert.ok(!displayJunctionIds.has('kayenta'));
for(const id of ['natural-bridges','dark-canyon','bears-ears','valley-of-the-gods','goosenecks','monument-valley']){
 const marker=destinationMarkerPositions.get(id)!;
 assert.equal(marker.anchorX,spaces[id].x);
 assert.equal(marker.anchorY,spaces[id].y);
 for(const dot of Object.values(spaces).filter(s=>!destinationHubIds.has(s.id))){
  assert.ok(Math.hypot(marker.x-dot.x,marker.y-dot.y)>=10.49,id+' clearance from '+dot.id);
 }
}
const game=createGame(1,0);game.players[0].pos=removed;game.players[0].cones=[removed];hydrateGame(game,blackDotLocationIds);
assert.equal(game.players[0].pos,junction);assert.ok(blackDotLocationIds.has(game.players[0].cones[0]));
console.log('Natural Bridges, Dark Canyon, Bears Ears, Valley of the Gods, Goosenecks and Monument Valley clear of every road dot; #474 merged, #60 round.');
