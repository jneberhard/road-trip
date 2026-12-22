import assert from 'node:assert/strict';
import {allowed,roadChangeOptions,createGame,roll,move,neighbors,spaces,roadMapSegments,projectRoadPoint} from '../lib/game';
import {blackDotLocationIds,roadDotPosition} from '../lib/map-display';
import {saltLakeRegionalIds,saltLakeRegionalPoint} from '../lib/slc-detail';
import route from '../lib/temple-square-north.json';
const street='junction-slc-400w-sr268',freeway='junction-i15-sr268',north='junction-i215-i15-north';
assert.ok(neighbors('temple-square').some(e=>e.to==='salt-lake-city'));
for(const [a,b,type] of [['temple-square',street,'County road'],[street,freeway,'State road'],[freeway,north,'Freeway']]){
 assert.ok(neighbors(a).some(e=>e.to===b&&e.road===type),a+' → '+b);
 assert.ok(neighbors(b).some(e=>e.to===a&&e.road===type),b+' → '+a);
 assert.ok(saltLakeRegionalIds.has(a)&&saltLakeRegionalIds.has(b));
}
for(const id of [street,freeway]){assert.ok(blackDotLocationIds.has(id));assert.ok(roadDotPosition(id));assert.ok(saltLakeRegionalPoint(id));}
for(const [id,coord] of [[street,route.state[0]],[freeway,route.freeway[0]]] as const){const p=projectRoadPoint(coord as [number,number]);assert.ok(Math.hypot(spaces[id].x-p.x,spaces[id].y-p.y)<.001);}
const g=createGame(2,0);g.players[0].pos='temple-square';g.players[0].road='County road';g.players[0].cards=[];g.phase='roll';roll(g,3);assert.ok(allowed(g).some(e=>e.to===street));move(g,street);assert.equal(g.players[0].pos,street);assert.ok(roadChangeOptions(g).some(e=>e.to===freeway&&e.road==='State road'));assert.equal(g.left,2);
const northbound=createGame(1,0);northbound.players[0].pos=freeway;northbound.players[0].road='Freeway';northbound.phase='roll';roll(northbound,3);assert.ok(allowed(northbound).some(e=>e.to===north));
console.log('Temple Square now has northbound local street exit, green SR-268 connector and blue I-15 northbound link, preserving the south route.');
