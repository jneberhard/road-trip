import assert from 'node:assert/strict';
import {homeBases,spaces,neighbors,roadMapSegments,createGame,hydrateGame,roll,moveTo,reachableRoadMoves,isInterstateSegment,destinations} from '../lib/game';
import {destinationMarkerPositions,roadDotPosition,paintedRoadSegments,placedMapLabels,blackDotLocationIds} from '../lib/map-display';
import {saltLakeDetailArea,insideSaltLakeDetailArea,saltLakePortalContainsLocation} from '../lib/slc-detail';
import {statewideVerifiedRouteMarkers} from '../lib/verified-route-markers';
const north='spanish-fork-timpanogos-cave-2',south='spanish-fork-timpanogos-cave-1',sundance='spanish-fork-mount-timpanogos-2';
assert.equal(neighbors('uvu').filter(e=>e.road==='Freeway').length,2);
for(const id of [north,south])assert.ok(isInterstateSegment(id,'uvu'));
assert.equal(neighbors('uvu').find(e=>e.to==='byu')?.road,'Highway');
assert.ok(spaces.byu.x>spaces.uvu.x);
assert.equal(neighbors('byu').find(e=>e.to===sundance)?.road,'Highway');
assert.equal(neighbors(sundance).find(e=>e.to==='heber-valley-railroad')?.road,'Highway');
assert.equal(neighbors(sundance).find(e=>e.to==='mount-timpanogos')?.road,'State road');
assert.ok(neighbors('heber-valley-railroad').some(e=>e.to==='soldier-hollow'));
for(const id of ['uvu','byu','heber-valley-railroad']){
 const marker=destinationMarkerPositions.get(id)!;
 assert.ok(marker);
 for(const segment of paintedRoadSegments.filter(s=>s.a===id||s.b===id))assert.deepEqual(segment.a===id?segment.points[0]:segment.points.at(-1),{x:marker.x,y:marker.y});
 assert.ok(!saltLakePortalContainsLocation(id));
}
assert.ok(saltLakeDetailArea.width<75&&saltLakeDetailArea.height<65);
for(const segment of roadMapSegments.filter(s=>s.road==='Highway'&&[s.a,s.b].some(id=>id===sundance)))
 assert.ok(segment.points.every(p=>!insideSaltLakeDetailArea(p)));
assert.ok(statewideVerifiedRouteMarkers.some(m=>m.label==='US-189'));
assert.ok(placedMapLabels.some(l=>l.id==='orem'&&l.location==='uvu'));
for(const id of ['orem','provo']){
 const label=placedMapLabels.find(l=>l.id===id)!;assert.ok(Math.hypot(label.x-label.anchorX,label.y-label.anchorY)<=21.01);
}
for(const id of ['uvu','byu','mount-timpanogos']){
 const marker=destinationMarkerPositions.get(id)!;
 for(const dot of new Set([...blackDotLocationIds,...homeBases])){
  const p=roadDotPosition(dot);assert.ok(Math.hypot(p.x-marker.x,p.y-marker.y)>=9.55,id+' must not cover '+dot);
 }
}
for(const id of ['orem','salt-lake-city-spanish-fork-3','spanish-fork-mount-timpanogos-1']){
 assert.ok(!spaces[id]);const g=createGame(1,0);g.players[0].pos=id;hydrateGame(g,blackDotLocationIds);assert.ok(spaces[g.players[0].pos]);
}
const g=createGame(2,0);g.players[0].pos=north;g.players[0].road='Freeway';g.players[0].cards=[destinations.find(d=>d.hub==='uvu')!.id];g.phase='roll';roll(g,4);
const through=reachableRoadMoves(g).find(t=>t.to===south)!;assert.deepEqual(through.path,['uvu',south]);assert.equal(through.cost,2);
const red=createGame(2,0);red.players[0].pos='uvu';red.players[0].road='Highway';red.players[0].cards=[];red.phase='roll';roll(red,4);
assert.equal(reachableRoadMoves(red).find(t=>t.to==='byu')?.cost,1);
const end=reachableRoadMoves(red).find(t=>t.to==='heber-valley-railroad')!;assert.deepEqual(end.path,['byu',sundance,'heber-valley-railroad']);assert.equal(end.cost,3);
const deck=red.scenarioDeck.length;moveTo(red,end.to);assert.equal(red.players[0].pos,end.to);assert.equal(red.scenarioDeck.length,deck);assert.equal(red.left,1);
console.log('UVU through-stop on blue I-15, BYU one red move east, US-189 to Heber, SR-92 access, small Salt Lake box and old saves verified.');
