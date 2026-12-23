import assert from 'node:assert/strict';
import {allowed,roadChangeOptions,createGame,roll,move,neighbors,spaces,projectRoadPoint,hydrateGame} from '../lib/game';
import {blackDotLocationIds,roadDotPosition} from '../lib/map-display';
import {saltLakeRegionalIds,saltLakeRegionalPoint} from '../lib/slc-detail';
import route from '../lib/temple-square-north.json';
const street='junction-slc-400w-sr268',freeway='junction-i15-sr268',north='junction-i215-i15-north';
assert.ok(neighbors('temple-square').some(e=>e.to==='salt-lake-city'));
assert.ok(!spaces[street],'Retire the redundant short 400 West dot');
for(const [a,b,type] of [['temple-square',freeway,'State road'],[freeway,north,'Freeway']]){
 assert.ok(neighbors(a).some(e=>e.to===b&&e.road===type),a+' → '+b);
 assert.ok(neighbors(b).some(e=>e.to===a&&e.road===type),b+' → '+a);
 assert.ok(saltLakeRegionalIds.has(a)&&saltLakeRegionalIds.has(b));
}
assert.ok(blackDotLocationIds.has(freeway));assert.ok(roadDotPosition(freeway));assert.ok(saltLakeRegionalPoint(freeway));
const point=projectRoadPoint(route.freeway[0] as [number,number]);assert.ok(Math.hypot(spaces[freeway].x-point.x,spaces[freeway].y-point.y)<.001);
const g=createGame(2,0);g.players[0].pos='temple-square';g.players[0].road=null;g.players[0].cards=[1];g.phase='roll';roll(g,3);assert.ok(allowed(g).some(e=>e.to===freeway));move(g,freeway);assert.equal(g.players[0].pos,freeway);assert.ok(roadChangeOptions(g).some(e=>e.to===north&&e.road==='Freeway'));assert.equal(g.left,2);
const northbound=createGame(1,0);northbound.players[0].pos=freeway;northbound.players[0].road='Freeway';northbound.phase='roll';roll(northbound,3);assert.ok(allowed(northbound).some(e=>e.to===north));
const legacy=createGame(1,0);legacy.players[0].pos=street;legacy.players[0].cones=[street];hydrateGame(legacy,blackDotLocationIds);assert.equal(legacy.players[0].pos,freeway);assert.ok(blackDotLocationIds.has(legacy.players[0].cones[0]));
console.log('Temple Square retains direct green SR-268 connector and blue I-15 northbound link, with one fewer downtown dot.');
