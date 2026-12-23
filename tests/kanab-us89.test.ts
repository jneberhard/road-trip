import assert from 'node:assert/strict';
import {allowed,beginRoadChange,boardJunctionIds,confirmRoadChange,createGame,hydrateGame,move,neighbors,projectRoadPoint,roadChangeOptions,roadMapSegments,roll,spaces} from '../lib/game.ts';

// OSRM/OpenStreetMap verified exit geometry and road route refs:
// US-89: Panguitch–Kanab, Panguitch–Circleville, Kanab–Page.
// SR-12: west at -112.376927,37.751101; SR-20: -112.412306,37.965202.
const branches=[
 ['junction-us89-sr12',[-112.376927,37.751101],'State road'],
 ['junction-us89-sr20',[-112.412306,37.965202],'State road'],
 ['junction-us89-hancock',[-112.568316,37.14525],'County road'],
 ['zion-kanab-2',[-112.68111972409415,37.223228589864966],'State road'],
 ['junction-us89-house-rock',[-111.976752,37.126364],'County road'],
] as const;
for(const [id,point,road] of branches){
 assert.ok(boardJunctionIds.has(id));
 const position=projectRoadPoint([point[0],point[1]]);
 assert.ok(Math.hypot(position.x-spaces[id].x,position.y-spaces[id].y)<.3);
 const edges=neighbors(id);assert.equal(edges.filter(e=>e.road==='Highway').length,2);
 const branch=edges.filter(e=>e.road===road);assert.equal(branch.length,1);
 for(const e of edges){
  const seg=roadMapSegments.find(s=>s.a===id&&s.b===e.to||s.b===id&&s.a===e.to)!;
  const end=seg.a===id?seg.points[0]:seg.points.at(-1)!;
  assert.equal(end.x,spaces[id].x);assert.equal(end.y,spaces[id].y);
 }
 const game=createGame(2,0);game.phase='roll';game.players[0].pos=id;game.players[0].road='Highway';roll(game,6);
 assert.equal(allowed(game).length,2);assert.ok(roadChangeOptions(game).some(e=>e.to===branch[0].to));
 beginRoadChange(game,branch[0].to,road);confirmRoadChange(game,true);assert.ok(game.pendingScenario);assert.equal(game.players[0].roadCardDue,false);
}
const paths=[
 ['fort-kanab','kanab-page-1','kanab-page-2','junction-us89-house-rock','kanab-page-3','kanab-page-4','glen-canyon-dam'],
 ['fort-kanab','junction-us89-hancock','zion-kanab-2','panguitch-kanab-3','panguitch-kanab-2','panguitch-kanab-1','junction-us89-sr12','panguitch','junction-us89-sr20','panguitch-circleville-1','circleville']
];
for(const path of paths){
 const game=createGame(1,0);const player=game.players[0];player.pos=path[0];player.road='Highway';player.cards=[];game.phase='roll';roll(game,6);
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],edge=neighbors(a).find(e=>e.to===b);assert.equal(edge?.road,'Highway');
  const seg=roadMapSegments.find(s=>s.a===a&&s.b===b||s.a===b&&s.b===a)!;
  assert.equal(seg.road,'Highway');assert.ok(seg.estimatedMinutes!<=21);
  // Reset roll before the next test move if all six spaces were consumed.
  if(game.phase==='roll')roll(game,6);
  assert.ok(allowed(game).some(e=>e.to===b));move(game,b);
 }
 assert.equal(player.pos,path.at(-1));
}
assert.ok(neighbors('glen-canyon-dam').every(e=>e.road==='Highway'));
for(const obsolete of ['kanab-the-wave-1','kanab-the-wave-2','kanab-the-wave-3','kanab-the-wave-4','panguitch-parowan-1','kanab-coral-pink-sand-dunes-1']){
 const save=createGame(1,0);save.players[0].pos=obsolete;hydrateGame(save);assert.ok(spaces[save.players[0].pos]);assert.notEqual(save.players[0].pos,save.players[0].homeBase);
}
const seen=new Set(['fort-kanab']);for(const from of seen)for(const e of neighbors(from))seen.add(e.to);
assert.equal(seen.size,Object.keys(spaces).length);
console.log('Passed: red US-89 from Kanab to Glen Canyon Dam and Circleville, four actual red/green or red/charcoal shared junctions, mandatory turnoff cards, exact branch joins, old-save recovery, and all spaces connected.');
