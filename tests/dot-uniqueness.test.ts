import assert from 'node:assert/strict';
import {spaces,neighbors,homeBases,createGame,hydrateGame} from '../lib/game';
import {numberedBlackDots,blackDotLocationIds,roadDotDisplayPositions,roadDotMinimumDisplayGap,roadDotHitRadius,destinationHubIds} from '../lib/map-display';
import numbers from '../lib/black-dot-number-ids.json';
const mappings=numbers as [string,number][];
assert.equal(new Set(mappings.map(d=>d[0])).size,mappings.length);
assert.equal(new Set(mappings.map(d=>d[1])).size,mappings.length,'Saved dot numbers unique');
assert.equal(new Set([...numberedBlackDots.values()].map(d=>d.number)).size,numberedBlackDots.size,'Visible dot numbers unique');
const dots=[...roadDotDisplayPositions];
let closest=Infinity;
for(let i=0;i<dots.length;i++)for(let j=i+1;j<dots.length;j++){
 const [a,p]=dots[i],[b,q]=dots[j],distance=Math.hypot(p.x-q.x,p.y-q.y);closest=Math.min(closest,distance);
 assert.ok(distance>=roadDotMinimumDisplayGap-.002,a+' and '+b+' overlap visually');
 assert.ok(roadDotHitRadius(a)+roadDotHitRadius(b)<=distance+.001,a+' and '+b+' hit areas overlap');
}
const turn538='interstate-access-hanksville-green-river-3--hanksville-green-river-4--1',turn622='sr95-junction-natural-bridges--natural-bridges-rainbow-bridge-1--2',turn617='junction-us191-sr211';
for(const [id,n] of [[turn538,538],[turn622,622],[turn617,617]] as const){
 assert.equal(numberedBlackDots.get('space:'+id)?.number,n);
 assert.ok(blackDotLocationIds.has(id));
}
const r=(a:string,b:string,type:string)=>assert.ok(neighbors(a).some(e=>e.to===b&&e.road===type),a+' '+b);
r('hanksville-green-river-3',turn538,'State road');r('salina-green-river-5',turn538,'Freeway');r(turn538,'green-river','Freeway');
r('junction-sr95-sr276-halls-crossing',turn622,'State road');r(turn622,'natural-bridges','State road');r(turn622,'natural-bridges-blanding-1','State road');
r('moab-monticello-2',turn617,'Highway');r(turn617,'monticello','Highway');r(turn617,'newspaper-rock','State road');
for(const id of ['hanksville-green-river-4','green-river-san-rafael-swell-1','green-river-san-rafael-swell-2','green-river-san-rafael-swell-3','sr95-junction-natural-bridges--natural-bridges-rainbow-bridge-1--1','natural-bridges-rainbow-bridge-1','us191-junction-blanding-newspaper-rock-3--blanding-newspaper-rock-4--1','moab-monticello-3','interstate-access-spanish-fork-nephi-1--nephi--1','interstate-access-salt-lake-city--salt-lake-city-snowbird-1--1','natural-bridges-rainbow-bridge-7','st-george-hurricane-1','hurricane-enterprise-1']){
 assert.ok(!spaces[id],id+' was consolidated');
 const g=createGame(1,0);g.players[0].pos=id;g.players[0].cones=[id];hydrateGame(g,blackDotLocationIds);assert.ok(spaces[g.players[0].pos],id+' driver recovered');assert.ok(blackDotLocationIds.has(g.players[0].cones[0]),id+' cone recovered');
}
console.log('Audited '+numberedBlackDots.size+' unique numbered dots and '+dots.length+' visible regular markers; closest separation '+closest.toFixed(2)+' board units, no overlapping hover targets. #538, #622 and #617 are singular rooted junctions.');
