import assert from 'node:assert/strict';
import { allowed,createGame,edges,isInterstateSegment,interstateRouteMarkers,move,roadMapSegments,roll,spaces } from '../lib/game.ts';
import {blackDotLocationIds,placedMapLabels,roadColors} from '../lib/map-display.ts';
const route=['mesquite','mesquite-las-vegas-1','mesquite-las-vegas-2','mesquite-las-vegas-3','mesquite-las-vegas-4','las-vegas'];
const segments=roadMapSegments.filter(s=>route.includes(s.a)&&route.includes(s.b));
assert.equal(segments.length,5);
assert.equal(roadColors.Freeway,'#1769aa');
for(let i=1;i<route.length;i++){
  const [a,b]=[route[i-1],route[i]];
  const segment=segments.find(s=>s.a===a&&s.b===b);
  assert.ok(segment);
  assert.equal(segment.road,'Freeway');
  assert.ok(segment.estimatedMinutes!>=15&&segment.estimatedMinutes!<=20);
  assert.ok(isInterstateSegment(a,b));
  assert.ok(edges.some(e=>e.a===a&&e.b===b&&e.road==='Freeway'));
  assert.ok(blackDotLocationIds.has(b));
  const p=spaces[b];
  assert.ok(p.x>=0&&p.x<=920&&p.y>=0&&p.y<=1110);
}
assert.ok(interstateRouteMarkers.some(m=>m.route==='15'&&route.includes(m.a)&&route.includes(m.b)));
for(const id of ['mesquite','las-vegas']) assert.ok(placedMapLabels.some(label=>label.location===id&&label.id===id));
const game=createGame(1,0),driver=game.players[0];
game.phase='roll';driver.pos='mesquite';driver.road='Freeway';roll(game,6);
for(const to of route.slice(1)){assert.ok(allowed(game).some(e=>e.to===to));move(game,to);}
assert.equal(driver.pos,'las-vegas');assert.equal(game.left,1);
console.log('Passed: 5 playable Mesquite–Las Vegas I-15 freeway intervals, labels, markers, cone dots and ordinary vehicle movement.');
