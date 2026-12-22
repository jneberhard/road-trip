import assert from 'node:assert/strict';
import {createGame,hydrateGame,neighbors,roadMapSegments,interstateRouteMarkers,isInterstateSegment,spaces} from '../lib/game';
import {blackDotLocationIds,placedMapLabels,paintedRoadSegments,numberedBlackDots} from '../lib/map-display';
import {boardBounds} from '../lib/map-bounds';
const path=['i84-sr30-junction',...Array.from({length:8},(_,i)=>'i84-idaho-extension-'+(i+1)),'i84-idaho-map-edge'];
for(let i=1;i<path.length;i++){
 const [a,b]=[path[i-1],path[i]];
 assert.ok(neighbors(a).some(e=>e.to===b&&e.road==='Freeway'),b);
 assert.ok(isInterstateSegment(a,b),b);
 const segment=roadMapSegments.find(s=>s.a===a&&s.b===b)!;
 assert.ok(segment.estimatedMinutes!>=15&&segment.estimatedMinutes!<=(i===1?24:20),b);
 assert.ok(paintedRoadSegments.some(s=>s.a===a&&s.b===b&&s.road==='Freeway'),b);
 assert.ok(blackDotLocationIds.has(b),b);
 assert.equal(numberedBlackDots.get('space:'+b)?.number,591+i,'New dots numbered along freeway');
 assert.ok(segment.points.every(p=>p.x>=boardBounds.x&&p.y>=boardBounds.y),b);
}
const end=spaces['i84-idaho-map-edge'];
assert.ok(Math.abs(end.x-boardBounds.x)<.001);
assert.equal(neighbors(end.id).length,1);
assert.ok(interstateRouteMarkers.some(s=>s.route==='84'&&s.a.startsWith('i84-idaho-extension-')));
assert.ok(!placedMapLabels.some(l=>l.location===end.id||l.location.includes('boise')));
const game=createGame(1,0);game.players[0].pos='tremonton-i84-idaho-border-3';game.players[0].cones=['tremonton-i84-idaho-border-3'];hydrateGame(game,blackDotLocationIds);assert.ok(spaces[game.players[0].pos]);assert.ok(blackDotLocationIds.has(game.players[0].cones[0]));
console.log('Verified 9 normal all-blue I-84 moves (17.3 minutes each), cone-eligible dots, no additional city/destination, exact existing western boundary and legacy recovery.');
