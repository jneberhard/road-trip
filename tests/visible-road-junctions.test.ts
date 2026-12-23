import assert from 'node:assert/strict';
import {spaces,neighbors,boardJunctionIds,homeBases,createGame,roll,reachableRoadMoves,moveTo,roadChangeOptions,beginRoadChange,confirmRoadChange,isInterstateSegment} from '../lib/game';
import {blackDotLocationIds,destinationHubIds,numberedBlackDots,roadDotPosition,paintedRoadSegments,destinationMarkerPositions} from '../lib/map-display';
const zionExit='interstate-access-hurricane--hurricane-enterprise-1--1',enterpriseExit='interstate-access-hurricane-enterprise-1--hurricane-enterprise-2--1';
assert.equal(numberedBlackDots.get('space:'+zionExit)?.number,516);
assert.equal(numberedBlackDots.get('space:'+enterpriseExit)?.number,515);
for(const id of [zionExit,enterpriseExit]){
 assert.equal(neighbors(id).filter(e=>e.road==='Freeway').length,2);
 assert.equal(neighbors(id).filter(e=>e.road==='State road').length,1);
}
const route=['st-george',enterpriseExit,zionExit,'st-george-cedar-city-1','st-george-cedar-city-2'];
for(let i=1;i<route.length;i++){assert.ok(neighbors(route[i-1]).some(e=>e.to===route[i]&&e.road==='Freeway'));assert.ok(isInterstateSegment(route[i-1],route[i]));}
assert.ok(!neighbors('st-george').some(e=>e.to==='st-george-cedar-city-1'||e.to===zionExit));
for(const path of [route,[...route].reverse()]){
 const g=createGame(2,0);const p=g.players[0];p.pos=path[0];p.road='Freeway';p.cards=[];g.phase='roll';roll(g,4);
 const move=reachableRoadMoves(g).find(e=>e.to===path.at(-1))!;assert.deepEqual(move.path,path.slice(1));const deck=g.scenarioDeck.length;
 moveTo(g,move.to);assert.equal(p.pos,path.at(-1));assert.equal(g.scenarioDeck.length,deck);
}
const turning=createGame(2,0);turning.players[0].pos=zionExit;turning.players[0].road='Freeway';turning.phase='roll';roll(turning,4);
assert.ok(roadChangeOptions(turning).some(e=>e.to==='hurricane'&&e.road==='State road'));
beginRoadChange(turning,'hurricane','State road');const deck=turning.scenarioDeck.length;confirmRoadChange(turning,true);assert.equal(turning.scenarioDeck.length,deck-1);
// Every actual branch/color-transition has a visible travel circle, or a
// destination star that counts as that same space, not an invisible node.
for(const id of Object.keys(spaces)){
 const e=neighbors(id);
 if(new Set(e.map(x=>x.to)).size>=3||new Set(e.map(x=>x.road)).size>=2){
  assert.ok(boardJunctionIds.has(id),id);
  assert.ok(destinationHubIds.has(id)||blackDotLocationIds.has(id)||homeBases.includes(id as typeof homeBases[number]),id+' visible marker');
 }
}
for(const id of [enterpriseExit,zionExit,'interstate-access-parowan-cedar-city-1--cedar-city--1']){
 const marker=roadDotPosition(id);
 for(const s of paintedRoadSegments.filter(s=>s.a===id||s.b===id))assert.deepEqual(s.a===id?s.points[0]:s.points.at(-1),{x:marker.x,y:marker.y});
}
for(const id of ['utah-tech','snow-canyon','suu']){
 const star=destinationMarkerPositions.get(id)!;
 for(const dot of new Set([...blackDotLocationIds,...homeBases])){
  const p=roadDotPosition(dot);assert.ok(Math.hypot(star.x-p.x,star.y-p.y)>=9.5,id+' must not obscure junction '+dot);
 }
}
for(const n of [1,2,3,5,6])assert.ok(!spaces['page-monument-valley-'+n]);
console.log('All branch and color-transition junctions visible; I15 north/south must pass Exit 16, SR9 switch occurs only when turning, no extra cards through interstate.');
