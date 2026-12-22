import assert from 'node:assert/strict';
import {spaces,neighbors,roadMapSegments,projectRoadPoint,createGame,hydrateGame,roll,reachableRoadMoves,moveTo,roadChangeOptions} from '../lib/game';
import {numberedBlackDots,blackDotLocationIds,paintedRoadSegments,roadDotPosition} from '../lib/map-display';
import sr95 from '../lib/sr95-shared-corridor.json';
import goosenecks from '../lib/goosenecks-us163.json';
const north='sr95-junction-natural-bridges--natural-bridges-rainbow-bridge-1--2',west='natural-bridges-rainbow-bridge-3',south='bluff-monument-valley-2';
const link=(a:string,b:string,road:string)=>assert.ok(neighbors(a).some(e=>e.to===b&&e.road===road),a+' → '+b);
for(const [id,num,location] of [[north,622,sr95.junction],[west,319,goosenecks.valley[12]]] as const){
 assert.equal(numberedBlackDots.get('space:'+id)?.number,num);
 assert.ok(blackDotLocationIds.has(id));
 const p=projectRoadPoint(location as [number,number]);assert.ok(Math.hypot(p.x-spaces[id].x,p.y-spaces[id].y)<.001);
 const point=roadDotPosition(id);
 for(const seg of paintedRoadSegments.filter(r=>r.a===id||r.b===id)){
  const p=seg.a===id?seg.points[0]:seg.points.at(-1)!;assert.ok(Math.hypot(p.x-point.x,p.y-point.y)<.001);
 }
}
link(north,'dark-canyon','County road');link(north,'monticello-bears-ears-7','County road');link('monticello-bears-ears-7','monticello-bears-ears-8','County road');link('monticello-bears-ears-8','bears-ears','County road');
link(north,'natural-bridges','State road');link(north,'natural-bridges-rainbow-bridge-2','State road');
link('natural-bridges-rainbow-bridge-2',west,'State road');link(west,'valley-of-the-gods','County road');link(west,'natural-bridges-rainbow-bridge-4','State road');link('natural-bridges-rainbow-bridge-4',south,'State road');
assert.equal(neighbors('valley-of-the-gods').length,1);
const g=createGame(2,0);g.players[0].pos=west;g.players[0].road='State road';g.phase='roll';roll(g,4);assert.ok(roadChangeOptions(g).some(e=>e.to==='valley-of-the-gods'));assert.ok(reachableRoadMoves(g).some(e=>e.to===south));
const county=createGame(2,0);county.players[0].pos=west;county.players[0].road='County road';county.players[0].cards=[1,2,3];county.phase='roll';roll(county,3);moveTo(county,'valley-of-the-gods');assert.equal(county.players[0].pos,'valley-of-the-gods');
for(const id of ['natural-bridges-rainbow-bridge-5','natural-bridges-rainbow-bridge-6']){assert.ok(!spaces[id]);const saved=createGame(1,0);saved.players[0].pos=id;hydrateGame(saved,blackDotLocationIds);assert.ok(spaces[saved.players[0].pos]);}
console.log('622 and 319 rooted at real SR-95 and SR-261 forks; both destination accesses and direct play verified.');
const mex='bluff-kayenta-2';
assert.equal(numberedBlackDots.get('space:'+mex)?.number,137);
const mexPoint=projectRoadPoint([-109.574586,36.930458]);assert.ok(Math.hypot(mexPoint.x-spaces[mex].x,mexPoint.y-spaces[mex].y)<.001);
link('bluff-kayenta-1',mex,'Highway');link(mex,'bluff-kayenta-3','Highway');link(mex,'four-corners-kayenta-1','Highway');
const sr95j='us191-junction-natural-bridges-blanding-2--blanding--1',hoven='us191-junction-blanding-hovenweep-1--blanding-hovenweep-2--1';
link('blanding',sr95j,'Highway');link(sr95j,'blanding-hovenweep-1','Highway');link('blanding-hovenweep-1',hoven,'Highway');link(hoven,'bluff','Highway');
link('bluff-navajo-mountain-7','kayenta','Highway');link('kayenta','natural-bridges-rainbow-bridge-10','Highway');
for(const id of ['blanding-bluff-1','natural-bridges-rainbow-bridge-9','four-corners-kayenta-2','four-corners-kayenta-3','four-corners-kayenta-4']){
 assert.ok(!spaces[id],id+' removed');const saved=createGame(1,0);saved.players[0].pos=id;hydrateGame(saved,blackDotLocationIds);assert.ok(spaces[saved.players[0].pos]);
}
assert.ok(![...numberedBlackDots.values()].some(d=>[135,320,322].includes(d.number)));
console.log('137 true Mexican Water junction; 135, 320 and 322 consolidated onto connected mainlines.');
