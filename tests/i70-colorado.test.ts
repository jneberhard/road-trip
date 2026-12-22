import assert from 'node:assert/strict';
import { allowed,boardJunctionIds,createGame,destinationHubs,destinations,edges,isInterstateSegment,interstateRouteMarkers,move,neighbors,projectRoadPoint,roadMapSegments,roll,spaces } from '../lib/game.ts';
import {blackDotLocationIds,placedMapLabels,roadColors} from '../lib/map-display.ts';

const route=['junction-i70-cisco','junction-i70-cisco-grand-junction-1','junction-i70-cisco-grand-junction-2','grand-junction'];
assert.ok(boardJunctionIds.has(route[0]));
const west=neighbors(route[0]).find(e=>e.road==='Freeway'&&!route.includes(e.to));
assert.ok(west,'Existing I-70 remains connected');
assert.ok(isInterstateSegment(route[0],west.to));
assert.equal(neighbors(route[0]).find(e=>e.to==='cisco')?.road,'County road','Cisco access leaves freeway');
assert.equal(roadColors.Freeway,'#287fbe');
for(let i=1;i<route.length;i++){
 const [a,b]=[route[i-1],route[i]];
 const seg=roadMapSegments.find(s=>s.a===a&&s.b===b);
 assert.ok(seg);
 assert.equal(seg.road,'Freeway');
 assert.ok(seg.estimatedMinutes!>=15&&seg.estimatedMinutes!<=20);
 assert.ok(isInterstateSegment(a,b));
 assert.ok(edges.some(e=>e.a===a&&e.b===b&&e.road==='Freeway'));
 assert.ok(blackDotLocationIds.has(b));
 for(const point of seg.points)assert.ok(point.x>=0&&point.x<=920&&point.y>=0&&point.y<=1110,'No map expansion');
}
assert.ok(spaces['grand-junction'].x>projectRoadPoint([-109.05,39.1]).x,'Endpoint east of Utah-Colorado line');
assert.ok(interstateRouteMarkers.some(m=>m.route==='70'&&route.includes(m.a)&&route.includes(m.b)));
const cityLabel=placedMapLabels.find(l=>l.location==='grand-junction'&&l.id==='grand-junction');
assert.ok(cityLabel);
assert.ok(cityLabel.x+70<=920,'Grand Junction name stays inside the original east edge at overview scale');
assert.ok(!destinations.some(d=>destinationHubs(d).includes('grand-junction')),'Endpoint is a normal city space, not new destination card');
const game=createGame(1,0),driver=game.players[0];
game.phase='roll';driver.pos=west.to;driver.road='Freeway';roll(game,6);
for(const to of route){assert.ok(allowed(game).some(e=>e.to===to));move(game,to);}
assert.equal(driver.pos,'grand-junction');assert.equal(game.left,2);
console.log('Passed: I-70 Colorado continuation, existing mainline and Cisco access, 3 playable 19-minute blue intervals, city label, route shield, unchanged viewBox.');
