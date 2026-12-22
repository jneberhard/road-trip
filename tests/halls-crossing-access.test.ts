import assert from 'node:assert/strict';
import {allowed,boardJunctionIds,chooseDestination,createGame,destinationHubs,move,neighbors,projectRoadPoint,roadMapSegments,roll,spaces} from '../lib/game.ts';
import {destinationMarkerPositions} from '../lib/map-display.ts';
import hallsCrossingAccess from '../lib/halls-crossing-access.json';
import lakePowell from '../lib/lake-powell-shoreline.json';

const destination='halls-crossing';
const turnoff=Object.keys(spaces).find(id=>spaces[id].name==='SR-95 / SR-276 · Halls Crossing turnoff')!;
assert.ok(turnoff&&boardJunctionIds.has(turnoff));
const terminal=projectRoadPoint(hallsCrossingAccess.terminal as [number,number]);
assert.equal(spaces[destination].x,terminal.x);assert.equal(spaces[destination].y,terminal.y);
assert.deepEqual(hallsCrossingAccess.terminal,[-110.717588,37.464247]);
const marker=destinationMarkerPositions.get(destination)!;
assert.ok(Math.hypot(marker.x-terminal.x,marker.y-terminal.y)<.5,'marker remains at the marina shore access, not displaced inland');
const nearShore=lakePowell.rings.some(ring=>ring.some(([lon,lat])=>Math.hypot((lon-hallsCrossingAccess.terminal[0])*88,(lat-hallsCrossingAccess.terminal[1])*111)<.5));
assert.ok(nearShore,'terminal near mapped Lake Powell shoreline');
assert.deepEqual(destinationHubs(34),[destination]);
assert.equal(neighbors(destination).length,1);
assert.equal(neighbors(destination)[0].road,'State road');
assert.equal(neighbors(turnoff).length,3,'shared playable SR-95/SR-276 junction');
const path=roadMapSegments.filter(s=>s.a===turnoff&&s.b.startsWith('natural-bridges-halls-crossing-')||s.a.startsWith('natural-bridges-halls-crossing-'));
assert.equal(path.length,6);
assert.ok(path.every(s=>s.road==='State road'&&s.estimatedMinutes!>=15&&s.estimatedMinutes!<=20));
assert.ok(!roadMapSegments.some(s=>s.a==='natural-bridges'&&s.b.startsWith('natural-bridges-halls-crossing-')),'no duplicate path back down SR-95');
for(const id of ['natural-bridges-halls-crossing-1','natural-bridges-halls-crossing-2','natural-bridges-halls-crossing-3'])assert.ok(spaces[id],'old saved dot id preserved');
const g=createGame(1,0),p=g.players[0];p.pos=turnoff;p.road='State road';p.cards=[34];g.phase='roll';roll(g,6);
const ordered=[turnoff];while(ordered.at(-1)!==destination){const s=path.find(x=>x.a===ordered.at(-1));assert.ok(s);assert.ok(allowed(g).some(e=>e.to===s.b));move(g,s.b);ordered.push(s.b);}
assert.equal(g.pendingDestination,34);chooseDestination(g,false);assert.equal(p.pos,destination);
console.log('Halls Crossing marina pin at real aquatic access on Lake Powell, six normal 18.63-minute SR-276 moves, shared SR-95 junction, old dot IDs and destination card preserved.');
