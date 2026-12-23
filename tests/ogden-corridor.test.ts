import assert from 'node:assert/strict';
import {spaces,neighbors,createGame,hydrateGame,boardJunctionIds,projectRoadPoint,roll,reachableRoadMoves,moveTo,destinations} from '../lib/game';
import {numberedBlackDots,blackDotLocationIds,placedMapLabels,destinationMarkerPositions,resolveMapLabelPosition,paintedRoadSegments,roadDotPosition} from '../lib/map-display';
import data from '../lib/ogden-corridor.json';
const i84='interstate-access-ogden--ogden-park-city-1--1',i15='interstate-access-ogden--ogden-logan-1--1',us89='ogden-park-city-1';
const path=(ids:string[],road:string)=>{for(let i=1;i<ids.length;i++)assert.ok(neighbors(ids[i-1]).some(e=>e.to===ids[i]&&e.road===road),ids[i-1]+' '+ids[i])};
path(['lagoon','kaysville','junction-i15-sr108',i84,i15,'ogden-logan-1','brigham-city','tremonton'],'Freeway');
path([i84,us89,'ogden-echo-2','echo','coalville','ogden-park-city-5'],'Freeway');
path(['brigham-city','ogden-logan-2','logan'],'Highway');
path(['ogden','weber-state',us89],'Highway');
assert.equal(neighbors('weber-state').length,2);
assert.ok(neighbors('weber-state').every(e=>e.road==='Highway'));
assert.ok(!neighbors('ogden').some(e=>e.to===us89),'US-89 must pass through the destination, not bypass it');
const weberMarker=destinationMarkerPositions.get('weber-state')!;
assert.ok(weberMarker.y>roadDotPosition(i15).y&&weberMarker.y<roadDotPosition(us89).y,'Weber State is between dots 546 and 192');
assert.equal(numberedBlackDots.get('space:'+i15)?.number,546);
assert.equal(numberedBlackDots.get('space:'+us89)?.number,192);
const weberSegments=paintedRoadSegments.filter(s=>s.a==='weber-state'||s.b==='weber-state');
assert.equal(weberSegments.length,2);
for(const s of weberSegments){
 assert.equal(s.road,'Highway');
 assert.deepEqual(s.a==='weber-state'?s.points[0]:s.points.at(-1),{x:weberMarker.x,y:weberMarker.y});
}
for(const [from,to] of [['ogden',us89],[us89,'ogden']]){
 const trip=createGame(2,0);trip.players[0].pos=from;trip.players[0].road='Highway';trip.players[0].cards=[destinations.find(d=>d.hub==='weber-state')!.id];trip.phase='roll';roll(trip,4);
 const target=reachableRoadMoves(trip).find(e=>e.to===to)!;assert.equal(target.cost,2);assert.ok(target.path.includes('weber-state'));
 const deck=trip.scenarioDeck.length;moveTo(trip,to);assert.equal(trip.players[0].pos,to);assert.equal(trip.scenarioDeck.length,deck);assert.equal(trip.left,2);
}

path(['kaysville','cherry-hill','lagoon'],'County road');
const cherry=destinationMarkerPositions.get('cherry-hill')!,lagoon=destinationMarkerPositions.get('lagoon')!;
assert.ok(Math.hypot(cherry.x-lagoon.x,cherry.y-lagoon.y)<=19,'Both neighboring parks must remain adjacent');
assert.ok(boardJunctionIds.has(i84)&&boardJunctionIds.has(us89));
assert.deepEqual({x:spaces['cherry-hill'].x,y:spaces['cherry-hill'].y},projectRoadPoint(data.points.cherry as [number,number]));
assert.equal(numberedBlackDots.get('hub:brigham-city')?.number,13);
for(const id of ['layton','interstate-access-ogden--hill-aerospace-museum--1','interstate-access-ogden-logan-1--ogden-logan-2--1','ogden-echo-1','ogden-park-city-2','ogden-park-city-3','ogden-park-city-4']){
 assert.ok(!spaces[id]);const g=createGame(1,0);g.players[0].pos=id;g.players[0].cones=[id];hydrateGame(g,blackDotLocationIds);assert.ok(spaces[g.players[0].pos]);assert.ok(blackDotLocationIds.has(g.players[0].cones[0]));
}
for(const id of ['ogden','brigham-city','layton','farmington','kaysville']){
 const l=placedMapLabels.find(l=>l.id===id)!;assert.ok(l);assert.ok(Math.hypot(l.x-l.anchorX,l.y-l.anchorY)<=27.01,id+' label should be close to town');
}
for(const id of ['cherry-hill','weber-state','hill-aerospace-museum','lagoon'])assert.ok(destinationMarkerPositions.has(id));
const cherryLabel=placedMapLabels.find(l=>l.id==='destination-25-cherry-hill')!;
// Former admin label position overlapped Kaysville after the destination moved.
assert.deepEqual(resolveMapLabelPosition(cherryLabel,{x:513.958944281525,y:367.25814031872926}),{x:cherryLabel.x,y:cherryLabel.y});
for(const id of ['golden-spike','spiral-jetty']){const marker=destinationMarkerPositions.get(id)!;for(const dot of blackDotLocationIds){const p=spaces[dot];assert.ok(Math.hypot(marker.x-p.x,marker.y-p.y)>=10.49,id+' must not obscure numbered dot '+dot);}}
assert.ok(spaces.logan.x<spaces.usu.x-3);
assert.ok(Math.hypot(spaces.logan.x-spaces.usu.x,spaces.logan.y-spaces.usu.y)>=11.19);
assert.ok(neighbors('logan').some(e=>e.to==='usu'));
console.log('Northern Wasatch Front: one I-15/I-84 corridor, red US-91 and US-89, correctly located Cherry Hill, nearby labels, and save migration.');
