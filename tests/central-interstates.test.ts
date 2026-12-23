import assert from 'node:assert/strict';
import {createGame,roll,spaces,neighbors,reachableRoadMoves,moveTo,hydrateGame,roadChangeOptions,destinationHubs,isInterstateSegment,roadMapSegments,homeBases} from '../lib/game';
import {numberedBlackDots,blackDotLocationIds,destinationMarkerPositions,roadDotPosition,paintedRoadSegments,destinationHubIds} from '../lib/map-display';
const byNumber=(n:number)=>[...numberedBlackDots].find(([_,m])=>m.number===n)?.[0].split(':').at(-1)!;
const i15=['meadow-lava-tubes','fillmore',...([69,544,549,383,376,378,6,530,531,116,45,24].map(byNumber))];
const i70=['junction-i15-i70','fremont-indian',byNumber(123),byNumber(406),byNumber(539),'salina','salina-green-river-1'];
for(const path of [i15,i70]){
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i];
  assert.ok(neighbors(a).some(e=>e.to===b&&e.road==='Freeway'),a+'→'+b);
  assert.ok(isInterstateSegment(a,b));
  assert.ok(roadMapSegments.some(s=>s.road==='Freeway'&&[s.a,s.b].includes(a)&&[s.a,s.b].includes(b)));
  assert.ok(blackDotLocationIds.has(b)||destinationHubIds.has(b)||homeBases.includes(b as typeof homeBases[number]),b+' visible');
 }
 for(let i=1;i<path.length-1;i++){
  assert.deepEqual(neighbors(path[i]).filter(e=>e.road==='Freeway').map(e=>e.to).sort(),[path[i-1],path[i+1]].sort(),path[i]+' no parallel freeway bypass');
 }
 for(const direction of [path,[...path].reverse()]){
  for(let start=0;start<direction.length-1;start++){
   const g=createGame(2,0);g.players[0].pos=direction[start];g.players[0].road='Freeway';g.players[0].cards=[1];g.phase='roll';roll(g,6);
   const expected=direction.slice(start+1,start+7);
   for(let n=0;n<expected.length;n++){
    const target=reachableRoadMoves(g).find(e=>e.to===expected[n]);
    assert.ok(target,expected[n]+' highlighted from '+direction[start]);
    assert.equal(target.cost,n+1);
    assert.deepEqual(target.path,expected.slice(0,n+1));
   }
   const deck=g.scenarioDeck.length;
   moveTo(g,expected.at(-1)!);
   assert.equal(g.players[0].pos,expected.at(-1));assert.equal(g.scenarioDeck.length,deck);
  }
 }
}
assert.equal(byNumber(62),undefined);assert.equal(byNumber(550),undefined);
assert.equal(byNumber(539),'richfield');
assert.ok(!spaces['interstate-access-richfield--richfield-cove-fort-1--1']);
assert.ok(!spaces['yuba-state-park']);
assert.ok(destinationHubs(30).includes('nephi-salina-1'));
const sr28=['nephi','sr28-nephi-yuba-1','junction-sr28-yuba','yuba-state-park-salina-1','salina-ephraim-1'];
for(let n=1;n<sr28.length;n++)assert.deepEqual(neighbors(sr28[n-1]).filter(e=>e.to===sr28[n]).map(e=>e.road),['State road']);
const g=createGame(2,0);g.players[0].pos='nephi';g.players[0].road='Freeway';g.phase='roll';roll(g,4);
assert.ok(roadChangeOptions(g).some(e=>e.to===sr28[1]&&e.road==='State road'));
for(const old of ['interstate-access-nephi--nephi-salina-1--1','yuba-state-park','interstate-access-richfield--richfield-cove-fort-1--1']){
 const legacy=createGame(1,0);legacy.players[0].pos=old;legacy.players[0].cones=[old];hydrateGame(legacy,blackDotLocationIds);
 assert.ok(spaces[legacy.players[0].pos]);assert.ok(blackDotLocationIds.has(legacy.players[0].cones[0]));
}
const star=destinationMarkerPositions.get('nephi-salina-1')!;
for(const dot of blackDotLocationIds){const p=roadDotPosition(dot);assert.ok(Math.hypot(star.x-p.x,star.y-p.y)>=9.5,dot+' must not be hidden by Yuba star');}
for(const id of [...i15,...i70])for(const seg of paintedRoadSegments.filter(s=>s.a===id||s.b===id)){
 const pt=destinationMarkerPositions.get(id)??roadDotPosition(id),end=seg.a===id?seg.points[0]:seg.points.at(-1)!;
 assert.deepEqual(end,{x:pt.x,y:pt.y});
}
console.log('All central I-15 and I-70 dots highlight in exact order in both directions, green SR-28, retired #62/#550, single #539 and saved-game migration verified.');
