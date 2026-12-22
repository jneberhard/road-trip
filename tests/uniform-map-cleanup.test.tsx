import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {roadDotLabel,roadDotPreviewAt,RoadDotHoverCard} from '../components/road-dot-hover-card';
import {spaces,neighbors,roadMapSegments,createGame,hydrateGame} from '../lib/game';
import {blackDotLocationIds,destinationMarkerPositions,paintedRoadSegments,numberedBlackDots,roadDotRadius,roadDotColor} from '../lib/map-display';
import {destinationStarRadius} from '../lib/destination-marker';
assert.equal(roadDotRadius,1.3);assert.equal(roadDotColor,'#17221c');assert.equal(destinationStarRadius,7.2);
const h=roadDotPreviewAt('fillmore',100,200,800,600)!;
assert.equal(h.heading,'Home base');
const dot=roadDotPreviewAt('milford-baker-6',100,200,800,600)!;
assert.equal(dot.heading,'Dot #209');assert.equal(h.x,dot.x);assert.equal(h.y,dot.y);
for(const p of [h,dot])assert.match(renderToStaticMarkup(<RoadDotHoverCard preview={p}/>),/role="tooltip" class="road-dot-hover-card"/);
const route=(ids:string[],road:string)=>{for(let i=1;i<ids.length;i++)assert.ok(neighbors(ids[i-1]).some(e=>e.to===ids[i]&&e.road===road),ids.slice(i-1,i+1).join(' -> '))};
route(['tooele-dugway-1','junction-sr73-faust','camp-floyd','spanish-fork-camp-floyd-4','spanish-fork-camp-floyd-3','interstate-access-spanish-fork-camp-floyd-2--spanish-fork-camp-floyd-3--1'],'State road');
route(['beaver-fillmore-2','meadow-lava-tubes','fillmore'],'Freeway');
route(['junction-i15-i70','cove-fort-salina-1','interstate-access-richfield--richfield-cove-fort-1--1','salina'],'Freeway');
route(['interstate-access-richfield--richfield-cove-fort-1--1','richfield'],'State road');
route(['ely-baker-3','milford-baker-6','baker-delta-1'],'Highway');
route(['milford-baker-5','baker','milford-baker-6'],'State road');
route(['sr95-junction-natural-bridges--natural-bridges-rainbow-bridge-1--1','sr95-junction-natural-bridges--natural-bridges-rainbow-bridge-1--2','natural-bridges-blanding-1','natural-bridges-blanding-2','us191-junction-natural-bridges-blanding-2--blanding--1'],'State road');
route(['us191-junction-bluff--bluff-monument-valley-1--2','bluff-monument-valley-1','bluff-monument-valley-2','bluff-navajo-mountain-4','bluff-navajo-mountain-5','bluff-navajo-mountain-6','monument-valley'],'Highway');
route(['bluff-monument-valley-2','goosenecks'],'State road');
assert.ok(blackDotLocationIds.has('bluff-monument-valley-2'));
for(const id of ['meadow','junction-i70-cove-fort','cove-fort','cove-fort-salina-2','page-monument-valley-7','fairfield']){
 assert.ok(!spaces[id],id);const g=createGame(1,0);g.players[0].pos=id;hydrateGame(g,blackDotLocationIds);assert.ok(spaces[g.players[0].pos],id+' save recovers');
}
for(const segment of paintedRoadSegments)for(const [id,p] of [[segment.a,segment.points[0]],[segment.b,segment.points.at(-1)!]] as const){
 const marker=destinationMarkerPositions.get(id);if(marker)assert.ok(Math.hypot(marker.x-p.x,marker.y-p.y)<.001,id+' road connects to star');
}
console.log('Uniform road circles and hover cards; smaller stars; real SR73/145, I15/I70, SR95, US163 and Great Basin junctions; old saves and displaced star connectors verified.');
