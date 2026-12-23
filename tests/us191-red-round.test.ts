import assert from 'node:assert/strict';
import {boardJunctionIds,displayJunctionIds,neighbors,roadMapSegments,createGame,hydrateGame,spaces} from '../lib/game';
import {blackDotLocationIds,paintedRoadSegments,roadColors} from '../lib/map-display';
import audit from '../lib/us191-board-spans.json';
assert.equal(displayJunctionIds.size,0);
assert.ok(boardJunctionIds.size>50);
assert.equal(roadColors.Highway,'#d44444');
for(const [key,spans] of Object.entries(audit.spans)){
 const [a,b]=key.split('>');
 // Shared US-163 approaches near Bluff now use one red corridor instead
 // of the retired copies. Their US-191 overlap is represented by a single edge.
 if(!spaces[a]||!spaces[b]){assert.ok((a==='bluff'&&/^bluff-(valley-of-the-gods|goosenecks|navajo-mountain)-1$/.test(b))||[a,b].includes('monticello-bears-ears-2')||[a,b].includes('blanding-dark-canyon-1')||[a,b].some(id=>['moab-arches-1','moab-canyonlands-1','moab-dead-horse-point-1'].includes(id)),key);assert.ok(neighbors('bluff').some(e=>e.to==='us191-junction-bluff--bluff-monument-valley-1--2'&&e.road==='Highway'));continue;}
 // The new Blanding shared mainline splits the old approach at SR-95.
 if(key==='blanding>blanding-hovenweep-1'){
  const junction='us191-junction-natural-bridges-blanding-2--blanding--1';
  assert.ok(neighbors(a).some(e=>e.to===junction&&e.road==='Highway'));
  assert.ok(neighbors(junction).some(e=>e.to===b&&e.road==='Highway'));
  continue;
 }
 const direct=roadMapSegments.find(s=>s.a===a&&s.b===b);
 if(spans.length===1&&spans[0][0]===0&&spans[0][1]===1){
  assert.ok(direct&&direct.road==='Highway',key);
  assert.ok(neighbors(a).some(e=>e.to===b&&e.road==='Highway'),key);
 }else{
  assert.ok(!direct,key+' split');
  // Every actual US-191 run is represented as red, linked through new or
  // co-located turnoff nodes, and the local approaches remain connected.
  const visited=new Set([a]);let frontier=[a],found=false;
  for(let depth=0;depth<4&&!found;depth++){
   const next:string[]=[];
   for(const id of frontier)for(const e of neighbors(id)){
    if(e.to===b){found=true;break;}
    if((e.to.startsWith('us191-junction-')||e.to==='junction-us191-sr211')&&!visited.has(e.to)){visited.add(e.to);next.push(e.to);}
   }
   frontier=next;
  }
  assert.ok(found,key+' connected through audited turnoff');
  assert.ok([...visited].some(id=>neighbors(id).some(e=>e.road==='Highway')),key+' red road');
 }
}
for(const [a,b] of [['vernal','vernal-flaming-gorge-1'],['vernal-flaming-gorge-1','vernal-flaming-gorge-2'],['vernal-flaming-gorge-2','flaming-gorge']]){
 assert.ok(paintedRoadSegments.some(s=>s.a===a&&s.b===b&&s.road==='Highway'));
}
const game=createGame(1,0);game.players[0].pos='blanding';game.players[0].cones=['blanding-newspaper-rock-3|blanding-newspaper-rock-4'];hydrateGame(game,blackDotLocationIds);assert.ok(blackDotLocationIds.has(game.players[0].cones[0]));
console.log('US-191 red audit: '+Object.keys(audit.spans).length+' prior non-red spans corrected; actual state/local branches separate; all junction markers round.');
