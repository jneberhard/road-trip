import assert from 'node:assert/strict';
import {allowed,boardJunctionIds,createGame,hydrateGame,move,neighbors,roadMapSegments,roll,spaces,projectRoadPoint,edgeKey,destinations,destinationHubs} from '../lib/game';
import {blackDotLocationIds,paintedRoadSegments} from '../lib/map-display';
const junction='junction-sr12-sr63',west='bryce-canyon-panguitch-1',destination='bryce-canyon';
assert.deepEqual({x:spaces[junction].x,y:spaces[junction].y},projectRoadPoint([-112.15245,37.69255]));
assert.ok(boardJunctionIds.has(junction));assert.ok(blackDotLocationIds.has(junction));
assert.ok(blackDotLocationIds.has(west),'retain legacy numbered west dot');
assert.deepEqual(neighbors(junction).map(e=>e.to).sort(),['cannonville',destination,west].sort());
assert.ok(neighbors(junction).every(e=>e.road==='State road'));
assert.equal(neighbors(destination).length,1);assert.equal(neighbors(destination)[0].to,junction);
assert.ok(destinations.some(d=>destinationHubs(d).includes(destination)));
for(const [a,b] of [['cannonville',junction],[junction,west],[west,'junction-us89-sr12'],[junction,destination]]){
 assert.ok(paintedRoadSegments.some(s=>s.a===a&&s.b===b&&s.road==='State road'));
 const segment=roadMapSegments.find(s=>s.a===a&&s.b===b)!;
 assert.ok(segment.estimatedMinutes!<=20);
 assert.ok(Math.hypot(segment.points[0].x-spaces[a].x,segment.points[0].y-spaces[a].y)<.5);
 assert.ok(Math.hypot(segment.points.at(-1)!.x-spaces[b].x,segment.points.at(-1)!.y-spaces[b].y)<.5);
}
const g=createGame(1,0);g.players[0].pos='cannonville';g.players[0].road='State road';g.phase='roll';roll(g,5);
assert.ok(allowed(g).some(e=>e.to===junction));move(g,junction);move(g,west);move(g,'junction-us89-sr12');assert.equal(g.players[0].pos,'junction-us89-sr12');assert.equal(g.left,2);
const legacy=createGame(1,0);legacy.players[0].pos=west;legacy.players[0].cones=[edgeKey('cannonville',destination)];hydrateGame(legacy,blackDotLocationIds);assert.equal(legacy.players[0].pos,west);assert.ok(blackDotLocationIds.has(legacy.players[0].cones[0]));
console.log('Verified SR-12 through route, real SR-63 Bryce spur turnoff, retained old dot and destination, same-color movement without detouring through Bryce, old cone recovery.');
