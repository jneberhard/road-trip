import cards from './cards.json';
import {destinationStarRadius} from './destination-marker';
import {boardBounds} from './map-bounds';
import {lakeLabelPositions} from './map-water';
import blackDotNumberIds from './black-dot-number-ids.json';
import { bookCliffsShape, destinationHubs, destinations, homeBases, hubs, mountainShapes, projectRoadPoint, riverLabels, roadMapSegments, spaces, stateLabels, boardJunctionIds, type RoadMapSegment } from './game';

export const hiddenTerrainLabels = new Set(['Tushar Mountains', 'Pavant Range', 'Wasatch Plateau', 'Wasatch Range']);
// Compensate for map zoom so vehicles and their active-player rings retain
// the larger on-screen size they have at the fit-to-board view.
export function playerCarScale(active:boolean,regional=false,zoom=1){
  return (regional ? 1.3 : active ? .88 : .64) / Math.max(1,zoom);
}
export const roadDotRadius = 1.45;
export const roadDotColor = '#17221c';
export const availableMoveColor = '#ffda27';
export const availableMoveOutline = '#806006';
export const roadColors = { Freeway: '#287fbe', Highway: '#d44444', 'State road': '#27834d', 'County road': '#565b53' } as const;
// Use one styling rule for both the player and admin statewide maps.
const statewideRoadWidths = {Freeway:2.3,Highway:1.8,'State road':1.5,'County road':.9} as const;
const regionalRoadWidths = {Freeway:1.3,Highway:1.05,'State road':.85,'County road':.65} as const;
export function roadStrokeWidth(segment:Pick<RoadMapSegment,'road'>&{visuallyExaggerated?:boolean},regional=false){
  // The regional map is a different scale. Every interstate within either
  // view uses its own single width, regardless of route or special spurs.
  if(regional)return regionalRoadWidths[segment.road];
  return segment.road!=='Freeway'&&segment.visuallyExaggerated?1.9:statewideRoadWidths[segment.road];
}
export const destinationColor = (type: string) => type === 'easy' ? '#2478cc' : type === 'hard' ? '#d54b3f' : '#318b57';
export const cityLabels = new Set(['salt-lake-city','ogden','logan','brigham-city','tremonton','i84-idaho-border','i84-sr30-junction','malad-city','pocatello','preston','garden-city','park-valley','oasis','provo','orem','spanish-fork','nephi','fillmore','delta','salina','richfield','price','green-river','moab','blanding','bluff','monticello','vernal','roosevelt','duchesne','heber-city','park-city','tooele','cedar-city','parowan','panguitch','circleville','bryce-canyon','kanab','st-george','mesquite','las-vegas','grand-junction','evanston','rock-springs','cortez','page','grand-canyon','grand-canyon-south-rim','jacob-lake','ely','coalville','milford','hanksville','torrey','escalante','cisco','vernon','simpson-springs','thistle']);
// Smaller towns appear only at closer zoom, using existing real map hubs.
export const detailedTownIds = new Set([
  'west-wendover','echo','grantsville','farmington','kaysville','layton','sandy','draper','lehi','payson',
  'scipio','ephraim','manti','cove-fort','beaver','boulder','loa','hurricane','enterprise','fairfield','goshen','jericho',
  'scofield','myton','dinosaur','mountain-view','manila','dutch-john','kayenta','cannonville','meadow','lava-hot-springs',
]);
// Keep a sparse set of geographic anchors at the fit-to-screen scale.
export const overviewMapLabelIds = new Set<string>([
  ...homeBases, 'pocatello', 'logan', 'ogden', 'salt-lake-city', 'provo',
  'park-city', 'price', 'vernal', 'moab', 'richfield', 'cedar-city', 'st-george',
  'kanab', 'suu', 'fort-kanab', 'grand-staircase', 'cortez', 'page', 'ely', 'evanston', 'mesquite', 'las-vegas', 'grand-junction', 'garden-city',
]);
export const destinationHubIds = new Set(destinations.flatMap(destination => destinationHubs(destination)));
type DestinationMarker = { hub: string; x: number; y: number; anchorX: number; anchorY: number };
const destinationMarkerSeeds: DestinationMarker[] = destinations.flatMap(destination => destinationHubs(destination).map(hub => {
  const anchor = spaces[hub];
  return { hub, x: anchor.x, y: anchor.y, anchorX: anchor.x, anchorY: anchor.y };
}));
for (let pass = 0; pass < 100; pass++) {
  let moved = false;
  for (let i = 0; i < destinationMarkerSeeds.length; i++) for (let j = i + 1; j < destinationMarkerSeeds.length; j++) {
    const a = destinationMarkerSeeds[i], b = destinationMarkerSeeds[j];
    if (a.hub === 'yuba-i15-exit' || b.hub === 'yuba-i15-exit') continue;
    const dx = b.x - a.x, dy = b.y - a.y, distance = Math.hypot(dx, dy), minimum = 9;
    if (distance >= minimum) continue;
    const angle = i * 2.399963229728653 + j * .7548776662466927, ux = distance > 1e-3 ? dx / distance : Math.cos(angle), uy = distance > 1e-3 ? dy / distance : Math.sin(angle), push = (minimum - distance) * .51;
    a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push; moved = true;
  }
  if (!moved) break;
}
// Keep original marker clearance for the existing cone/black-dot locations.
// Spread only the enlarged visual stars; their road anchors and game IDs do not move.
const displayMarkerSeeds = destinationMarkerSeeds.map(marker => ({...marker}));
// At Bonneville the real Access Road is very close to I-80 at board scale,
// and the radius-8 destination star would completely conceal the turnoff.
// Enlarge only the cartographic north/south separation of this one-move
// spur. The game's actual junction, destination, route geometry and travel
// time stay fixed. This is a local schematic expansion, not a new road.
const bonnevilleDestination = 'bonneville-salt-flats';
const bonnevilleSpur = roadMapSegments.find(segment => segment.a === 'junction-i80-bonneville' && segment.b === bonnevilleDestination);
const bonnevilleJunction = bonnevilleSpur ? spaces[bonnevilleSpur.a] : undefined;
const bonnevilleMarker = displayMarkerSeeds.find(marker => marker.hub === bonnevilleDestination);
if (bonnevilleJunction && bonnevilleMarker) {
  bonnevilleMarker.y = bonnevilleJunction.y - (8 * 2 + 7);
}

for (let pass = 0; pass < 150; pass++) {
  let moved = false;
  for (let i = 0; i < displayMarkerSeeds.length; i++) for (let j = i + 1; j < displayMarkerSeeds.length; j++) {
    const a = displayMarkerSeeds[i], b = displayMarkerSeeds[j];
    const dx = b.x - a.x, dy = b.y - a.y, distance = Math.hypot(dx, dy), minimum = 8 * 2 + 1.2;
    if (distance >= minimum - .001) continue;
    const angle = i * 2.399963229728653 + j * .7548776662466927;
    const ux = distance > 1e-3 ? dx / distance : Math.cos(angle), uy = distance > 1e-3 ? dy / distance : Math.sin(angle);
    const push = (minimum - distance) * .51;
    a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push; moved = true;
  }
  if (!moved) break;
}
// Enlarge the dense southeastern destination clusters schematically so
// neither a star nor its hit target obscures a separate numbered road dot.
// True geographic anchors and movement never change. Pick the closest free
// half-unit position, with a 10.5-unit circle clearance to every road space
// and the existing 17.2-unit separation between destination stars.
const southeasternClearanceIds=['natural-bridges','dark-canyon','bears-ears','valley-of-the-gods','goosenecks','monument-valley','hill-aerospace-museum','weber-state','golden-spike','spiral-jetty','blanding','uvu','byu','utah-tech','snow-canyon','nephi-salina-1'];
const southeasternRoadDots=Object.values(spaces).filter(s=>!destinationHubIds.has(s.id));
for(const id of southeasternClearanceIds){
  const marker=displayMarkerSeeds.find(m=>m.hub===id)!;
  const anchor=spaces[id];
  const localDots=southeasternRoadDots.filter(p=>Math.abs(p.x-anchor.x)<=41&&Math.abs(p.y-anchor.y)<=41);
  const otherMarkers=displayMarkerSeeds.filter(m=>m.hub!==id&&Math.abs(m.x-anchor.x)<=48&&Math.abs(m.y-anchor.y)<=48);
  let best:{x:number;y:number;distance:number}|undefined;
  for(let dx=-30;dx<=30;dx+=.5)for(let dy=-30;dy<=30;dy+=.5){
    const x=anchor.x+dx,y=anchor.y+dy,distance=Math.hypot(dx,dy);
    if(best&&distance>=best.distance)continue;
    if(id==='hill-aerospace-museum'&&dx>0)continue;
    if(id==='weber-state'&&dx<0)continue;
    if(id==='uvu'&&dx>0)continue;
    if(id==='byu'&&dx<0)continue;
    if(id==='utah-tech'&&dy<0)continue;
    if(id==='snow-canyon'&&dx>0)continue;
    if(localDots.some(p=>Math.hypot(p.x-x,p.y-y)<10.5))continue;
    if(otherMarkers.some(p=>Math.hypot(p.x-x,p.y-y)<8*2+1.25))continue;
    best={x,y,distance};
  }
  if(best){marker.x=best.x;marker.y=best.y;}
}
// Lagoon and Cherry Hill are neighboring parks. Lay out the pair together
// so their stars are close but distinct, just above the Salt Lake County portal.
const pairedParks=['cherry-hill','lagoon'] as const;
const northPortal=projectRoadPoint([-112.260216,40.921848]).y;
const parkGap=destinationStarRadius*2+1.0;
const parkDotGap=destinationStarRadius+roadDotRadius+.55;
const parkCandidates=pairedParks.map(id=>{
 const anchor=spaces[id],options:{x:number;y:number;distance:number}[]=[];
 const localDots=southeasternRoadDots.filter(p=>Math.abs(p.x-anchor.x)<35&&Math.abs(p.y-anchor.y)<35);
 const otherStars=displayMarkerSeeds.filter(m=>!pairedParks.includes(m.hub as typeof pairedParks[number])&&Math.abs(m.x-anchor.x)<44&&Math.abs(m.y-anchor.y)<44);
 for(let dx=-19;dx<=19;dx+=.5)for(let dy=-19;dy<=19;dy+=.5){
  const x=anchor.x+dx,y=anchor.y+dy,distance=Math.hypot(dx,dy);
  if(distance>19||y+destinationStarRadius>northPortal-1)continue;
  if(id==='cherry-hill'&&(x<spaces.kaysville.x+2||y<anchor.y-7))continue;
  if(localDots.some(p=>Math.hypot(x-p.x,y-p.y)<parkDotGap))continue;
  if(otherStars.some(m=>Math.hypot(x-m.x,y-m.y)<parkGap))continue;
  options.push({x,y,distance});
 }
 return options.sort((a,b)=>a.distance-b.distance).slice(0,500);
});
let parkPair:{cherry:typeof parkCandidates[number][number];lagoon:typeof parkCandidates[number][number];score:number}|undefined;
for(const cherry of parkCandidates[0])for(const lagoon of parkCandidates[1]){
 const distance=Math.hypot(cherry.x-lagoon.x,cherry.y-lagoon.y);
 if(distance<parkGap||distance>parkGap+3)continue;
 const score=cherry.distance+lagoon.distance+2*(distance-parkGap)+Math.max(0,cherry.y-lagoon.y+1)*4+Math.max(0,cherry.x-lagoon.x)*.5;
 if(!parkPair||score<parkPair.score)parkPair={cherry,lagoon,score};
}
if(parkPair)for(const [id,p] of [['cherry-hill',parkPair.cherry],['lagoon',parkPair.lagoon]] as const){const marker=displayMarkerSeeds.find(m=>m.hub===id)!;marker.x=p.x;marker.y=p.y;}
export const destinationMarkerPositions = new Map(displayMarkerSeeds.map(marker => [marker.hub, marker]));
// Paint the actual road course with cartographic spacing enlarged locally at
// Bonneville only; the branch visibly ends at the same purple destination
// marker rendered by both player and admin maps. Freeways still stack above
// overlapping local road casings, so I-80 remains blue through the junction.
type PaintedRoadSegment = RoadMapSegment & { visuallyExaggerated?: boolean };
// Snap the visual ends to the exact playable marker center. Preserve the
// routed road shape; only taper the short end offsets needed for continuity.
export function connectRoadEndpoints(segment: RoadMapSegment,start:{x:number;y:number},end:{x:number;y:number}): RoadMapSegment {
  const da={x:start.x-segment.points[0].x,y:start.y-segment.points[0].y};
  const db={x:end.x-segment.points.at(-1)!.x,y:end.y-segment.points.at(-1)!.y};
  if(Math.hypot(da.x,da.y)<1e-8&&Math.hypot(db.x,db.y)<1e-8)return segment;
  const cumulative=[0];for(let i=1;i<segment.points.length;i++)cumulative.push(cumulative[i-1]+Math.hypot(segment.points[i].x-segment.points[i-1].x,segment.points[i].y-segment.points[i-1].y));
  const length=cumulative.at(-1)??0;
  const startSpan=Math.min(length/2,Math.max(4,Math.hypot(da.x,da.y)*1.5));
  const endSpan=Math.min(length/2,Math.max(4,Math.hypot(db.x,db.y)*1.5));
  const points=segment.points.map((p,i)=>{const a=i===0?1:Math.max(0,1-cumulative[i]/(startSpan||1)),b=i===segment.points.length-1?1:Math.max(0,1-(length-cumulative[i])/(endSpan||1));return{x:p.x+a*da.x+b*db.x,y:p.y+a*da.y+b*db.y}});
  points[0]={x:start.x,y:start.y};points[points.length-1]={x:end.x,y:end.y};
  return {...segment,points};
}
function legibleRoadSegment(segment: RoadMapSegment): PaintedRoadSegment {
  if (segment !== bonnevilleSpur || !bonnevilleJunction) {
    return connectRoadEndpoints(segment,destinationMarkerPositions.get(segment.a)??roadDotPosition(segment.a),destinationMarkerPositions.get(segment.b)??roadDotPosition(segment.b));
  }
  const marker = destinationMarkerPositions.get(bonnevilleDestination);
  const anchor = spaces[bonnevilleDestination];
  if (!marker || !anchor || bonnevilleJunction.y === anchor.y) return segment;
  const scaleY = (marker.y - bonnevilleJunction.y) / (anchor.y - bonnevilleJunction.y);
  const points = segment.points.map(point => ({
    x: point.x + (marker.x - anchor.x) * Math.max(0, Math.min(1, (point.y - bonnevilleJunction.y) / (anchor.y - bonnevilleJunction.y))),
    y: bonnevilleJunction.y + (point.y - bonnevilleJunction.y) * scaleY,
  }));
  points[0] = roadDotPosition(bonnevilleSpur!.a);
  points[points.length - 1] = {x: marker.x, y: marker.y};
  return {...segment, points, visuallyExaggerated: true};
}


const overlapsDestination = (x: number, y: number, dotRadius: number) => destinationMarkerSeeds.some(marker => { const position = marker; return Math.hypot(x - position.x, y - position.y) < dotRadius + 2 + .4; });
export const hiddenHubDots = new Set(hubs.filter(([id,,x,y]) => { return !boardJunctionIds.has(id) && !destinationHubIds.has(id) && overlapsDestination(x, y, 1.2); }).map(([id]) => id));
const blackDotPositions: { x: number; y: number; r: number; id?:string }[] = [];
const visibleBlackDotPositions: { x: number; y: number; r: number }[] = [];
const manuallyRemovedBlackDotIds = new Set(['hub:layton','space:salina-meadow-lava-tubes-5','space:page-monument-valley-1','space:page-monument-valley-4','space:kanab-the-wave-1','space:bluff-goosenecks-1','space:bluff-monument-valley-3','space:torrey-hanksville-1','space:price-scofield-1','space:duchesne-roosevelt-1','space:myton-duchesne-2','space:four-corners-kayenta-2']);
export const hiddenBlackDots = new Set<string>(manuallyRemovedBlackDotIds);
export const numberedBlackDots = new Map<string, { number: number; name: string }>();
const blackDotNumberEntries = blackDotNumberIds as Array<[string, number]>;
const blackDotNumberById = new Map(blackDotNumberEntries);
let nextBlackDotNumber = Math.max(0, ...blackDotNumberEntries.map(([, number]) => number)) + 1;
const minimumVisibleDotGap = 1.8;
function registerBlackDot(id: string, x: number, y: number, r: number, name: string) {
  if (manuallyRemovedBlackDotIds.has(id)) return;
  const visibleRadius = Math.min(r, 1.2);
  const location=id.slice(id.indexOf(':')+1);
  if (!boardJunctionIds.has(location)&&(overlapsDestination(x, y, visibleRadius) || visibleBlackDotPositions.some(dot => Math.hypot(x - dot.x, y - dot.y) < visibleRadius + dot.r + minimumVisibleDotGap))) { hiddenBlackDots.add(id); return; }
  visibleBlackDotPositions.push({ x, y, r: visibleRadius });
  blackDotPositions.push({ x, y, r, id:location });
  numberedBlackDots.set(id, { number: blackDotNumberById.get(id) ?? nextBlackDotNumber++, name });
}
for (const marker of displayMarkerSeeds) { blackDotPositions.push({ x: marker.x, y: marker.y, r: destinationStarRadius }); }
// Register new extension dots after the original dots so existing dot numbers remain stable.
const isNewIdahoExtensionDot=(id:string)=>id==='i84-idaho-map-edge'||id.startsWith('i84-idaho-extension-');
const isExtensionDot=(id:string)=>isNewIdahoExtensionDot(id)||id==='las-vegas'||id==='grand-junction'||id==='junction-i70-cisco'||id==='junction-i80-bonneville'||id==='junction-us89-bear-lake-marina'||id.startsWith('evanston-garden-city-')||id.startsWith('junction-i70-cisco-grand-junction-')||id.startsWith('mesquite-las-vegas-')||id.startsWith('price-nine-mile-canyon-1-nine-mile-canyon-');
for (const [id,name,x,y] of [...hubs].sort((a,b) => Number(cityLabels.has(b[0])) - Number(cityLabels.has(a[0])))) if (!isExtensionDot(id) && !destinationHubIds.has(id) && (!homeBases.includes(id as typeof homeBases[number])||id==='richfield') && !hiddenHubDots.has(id)) { registerBlackDot(`hub:${id}`, x, y, 2.4, name); }
for (const space of Object.values(spaces).filter(space => !space.hub && !destinationHubIds.has(space.id) && !isExtensionDot(space.id))) { registerBlackDot(`space:${space.id}`, space.x, space.y, 2.05, space.name); }
for(const space of Object.values(spaces).filter(space=>isExtensionDot(space.id)&&!isNewIdahoExtensionDot(space.id))) registerBlackDot((space.hub?'hub:':'space:')+space.id,space.x,space.y,space.hub?2.4:2.05,space.name);
// Register the new Idaho dots last so existing extension-dot numbers stay stable.
const idahoDotOrder=(id:string)=>id==='i84-idaho-map-edge'?Infinity:Number(id.split('-').at(-1));
for(const space of Object.values(spaces).filter(space=>isNewIdahoExtensionDot(space.id)).sort((a,b)=>idahoDotOrder(a.id)-idahoDotOrder(b.id))) registerBlackDot('space:'+space.id,space.x,space.y,2.05,space.name);
export const blackDotLocationIds = new Set([...numberedBlackDots.keys()].map(id => id.slice(id.indexOf(':') + 1)).filter(id=>!homeBases.includes(id as typeof homeBases[number])));

// One distinct rendered circle per numbered location. True neighboring
// intersections remain separate game spaces, but at this board scale a
// sub-pixel separation is not readable. Spread only the still-crowded
// circles by a tiny amount and use the same display point for their roads,
// hit targets, map labels and player markers on both maps.
export const roadDotMinimumDisplayGap=3.8;
const dotDisplayIds=[...new Set([...blackDotLocationIds,...homeBases.filter(id=>!destinationHubIds.has(id))])];
const dotDisplayList=dotDisplayIds.map(id=>({id,x:spaces[id].x,y:spaces[id].y}));
// The Sundance intersection lies close to the Mount Timpanogos star at board
// scale. Separate the visible junction slightly rather than relocating the
// mountain to the wrong side of its canyon. All painted roads use this dot.
for(const [dotId,starId] of [['spanish-fork-mount-timpanogos-2','mount-timpanogos'],['interstate-access-parowan-cedar-city-1--cedar-city--1','suu']]){
 const dot=dotDisplayList.find(dot=>dot.id===dotId),star=destinationMarkerPositions.get(starId);
 if(dot&&star){
  const dx=dot.x-star.x,dy=dot.y-star.y,d=Math.hypot(dx,dy);
  if(d>0&&d<10.5){dot.x=star.x+dx*10.5/d;dot.y=star.y+dy*10.5/d;}
 }
}
for(let pass=0;pass<100;pass++){
 let changed=false;
 for(let i=0;i<dotDisplayList.length;i++)for(let j=i+1;j<dotDisplayList.length;j++){
  const a=dotDisplayList[i],b=dotDisplayList[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
  if(d>=roadDotMinimumDisplayGap-.0005)continue;
  const angle=(i*2.399963229728653+j*.7548776662466927),ux=d>.00001?dx/d:Math.cos(angle),uy=d>.00001?dy/d:Math.sin(angle);
  const shift=(roadDotMinimumDisplayGap-d)*.51;
  a.x-=ux*shift;a.y-=uy*shift;b.x+=ux*shift;b.y+=uy*shift;changed=true;
 }
 if(!changed)break;
}
export const roadDotDisplayPositions=new Map(dotDisplayList.map(({id,x,y})=>[id,{x,y}]));
export function roadDotPosition(id:string){return roadDotDisplayPositions.get(id)??spaces[id]??{x:0,y:0}}
const roadDotHitRadii=new Map(dotDisplayList.map(p=>[p.id,Math.min(7,...dotDisplayList.filter(q=>q.id!==p.id).map(q=>Math.max(roadDotRadius+.1,Math.hypot(p.x-q.x,p.y-q.y)/2-.05))) ]));
export function roadDotHitRadius(id:string){return roadDotHitRadii.get(id)??7}

for(const dot of blackDotPositions)if(dot.id){const p=roadDotPosition(dot.id);dot.x=p.x;dot.y=p.y;}

export const paintedRoadSegments: PaintedRoadSegment[] = [
  ...roadMapSegments.filter(segment => segment.road === 'County road').map(legibleRoadSegment),
  ...roadMapSegments.filter(segment => segment.road === 'State road').map(legibleRoadSegment),
  ...roadMapSegments.filter(segment => segment.road === 'Highway').map(legibleRoadSegment),
  ...roadMapSegments.filter(segment => segment.road === 'Freeway').map(legibleRoadSegment),
];


export type MapLabel = { id: string; text: string; x: number; y: number; anchorX: number; anchorY: number; location: string; priority: number; home?: boolean; color?: string; detail?: boolean };
type LabelBox = { left: number; right: number; top: number; bottom: number };
const labelRoadSegments = paintedRoadSegments.flatMap(route => route.points.slice(1).map((point,i) => ({ a: route.points[i], b: point })));
const fixedMapLabels: LabelBox[] = [...stateLabels.map(label => ({ x: label.x, y: label.y, text: label.name })), ...riverLabels.map(label => ({ x: label.x, y: label.y, text: label.name })), ...[{ x: bookCliffsShape.label.x, y: bookCliffsShape.label.y, text: bookCliffsShape.name }, ...mountainShapes.filter(shape => !hiddenTerrainLabels.has(shape.name)).map(shape => ({ x: shape.label.x, y: shape.label.y + 28, text: shape.name }))], ...lakeLabelPositions.map(lake=>({x:lake.x,y:lake.y,text:lake.name}))].map(label => ({ left: label.x - label.text.length * 3.5 - 3, right: label.x + label.text.length * 3.5 + 3, top: label.y - 10, bottom: label.y + 4 }));
for (const [text,point] of [['SALT FLATS',[-113.73,40.81]]] as const) {
  const p = projectRoadPoint([point[0], point[1]]), width = text.length * 3.5 + 3;
  fixedMapLabels.push({ left: p.x - width, right: p.x + width, top: p.y - 10, bottom: p.y + 4 });
}
const seeds: MapLabel[] = hubs.filter(([id]) => ((cityLabels.has(id)||detailedTownIds.has(id)) && !destinationHubIds.has(id)) || homeBases.includes(id as typeof homeBases[number])).map(([id,text,x,y]) => ({ id, text, x:roadDotPosition(id)?.x??x, y:roadDotPosition(id)?.y??y, anchorX:roadDotPosition(id)?.x??x, anchorY:roadDotPosition(id)?.y??y, location: id, priority: homeBases.includes(id as typeof homeBases[number]) ? 0 : detailedTownIds.has(id)?3:2, detail:detailedTownIds.has(id), home: homeBases.includes(id as typeof homeBases[number]) }));
// Retain useful town names even though their adjacent destination star
// is now the single playable marker.
for(const [id,location,text] of [['garden-city','bear-lake','Garden City'],['orem','uvu','Orem'],['cedar-city','suu','Cedar City'],['kanab','fort-kanab','Kanab'],['escalante','grand-staircase','Escalante'],['farmington','lagoon','Farmington'],['heber-city','heber-valley-railroad','Heber City'],['meadow','meadow-lava-tubes','Meadow'],['cove-fort','junction-i15-i70','Cove Fort'],['fairfield','camp-floyd','Fairfield'],['layton','junction-i15-sr108','Layton']]){
 const point=id==='orem'?destinationMarkerPositions.get(location)??spaces[location]:spaces[location];
 seeds.push({id,text,location,x:point.x,y:point.y,anchorX:point.x,anchorY:point.y,priority:detailedTownIds.has(id)?3:2,detail:detailedTownIds.has(id)});
}
for (const destination of destinations) for (const hub of destinationHubs(destination)) {
  const point = destinationMarkerPositions.get(hub) ?? spaces[hub];
  const name = hub==='dark-canyon'?'Dark Canyon':destination.id === 30 ? 'Yuba Lake · Yuba - SP' : destination.id === 41 ? `Grand Canyon · ${hub === 'grand-canyon' ? 'North Rim' : 'South Rim'}` : destination.id === 37 ? (hub==='canyonlands-needles'?'Canyonlands · Needles':'Canyonlands · Island in the Sky') : cards.find(card => card.id === destination.id)?.name ?? `Destination ${destination.id}`;
  seeds.push({ id: `destination-${destination.id}-${hub}`, text: name, x: point.x, y: point.y, anchorX: point.x, anchorY: point.y, location: hub, priority: 1, color: destinationColor(destination.type) });
}
function intersectsRoad(box: LabelBox) {
  return labelRoadSegments.some(({a,b}) => {
    const minX = box.left - 3, maxX = box.right + 3, minY = box.top - 3, maxY = box.bottom + 3;
    if (Math.max(a.x,b.x) < minX || Math.min(a.x,b.x) > maxX || Math.max(a.y,b.y) < minY || Math.min(a.y,b.y) > maxY) return false;
    let t0 = 0, t1 = 1; const dx = b.x - a.x, dy = b.y - a.y;
    for (const [p,q] of [[-dx,a.x-minX],[dx,maxX-a.x],[-dy,a.y-minY],[dy,maxY-a.y]]) {
      if (p === 0) { if (q < 0) return false; continue; }
      const r = q / p;
      if (p < 0) { if (r > t1) return false; t0 = Math.max(t0,r); } else { if (r < t0) return false; t1 = Math.min(t1,r); }
    }
    return true;
  });
}
function labelBox(x: number, y: number, text: string, detail=false): LabelBox {
  const width = Math.max(12, text.length * (detail?2.35:3.15) + 4);
  return { left: x - width / 2, right: x + width / 2, top: y - 4.5, bottom: y + 2 };
}
export function mapLabelLines(text:string):string[]{
  if(text==='Timpanogos Cave')return ['Timpanogos','Cave'];
  if(text==='Mt. Timpanogos Hike')return ['Mt. Timpanogos','Hike'];
  return [text];
}
export function destinationLabelBox(x: number, y: number, text: string): LabelBox {
  const lines=mapLabelLines(text);
  // Destination text is 3.6px, with a halo and measured compact line boxes.
  const width = Math.max(12, Math.max(...lines.map(line=>line.length)) * 2.1 + 4);
  const halfHeight=lines.length===2?5.7:3.2;
  return { left: x - width / 2, right: x + width / 2, top: y - halfHeight, bottom: y + halfHeight };
}
export const placedMapLabels: MapLabel[] = [];
const placedBoxes: LabelBox[] = [];
// Reserve these requested placements before automatically arranging nearby labels.
const pinnedLabelDirections: Record<string, 'west' | 'above' | 'below'> = {
  'grand-canyon': 'west',
  'grand-canyon-south-rim': 'west',
  'hole-in-rock': 'below',
  'navajo-mountain': 'above',
  'rainbow-bridge': 'above',
};
for (const seed of seeds) {
  const direction = pinnedLabelDirections[seed.location];
  if (!direction) continue;
  const box = destinationLabelBox(seed.x, seed.y, seed.text);
  const label = {
    ...seed,
    x: direction === 'west' ? seed.anchorX - (box.right - box.left) / 2 - 12 : seed.anchorX,
    y: seed.anchorY + (direction === 'above' ? -12 : direction === 'below' ? 12 : 0),
  };
  placedMapLabels.push(label);
  placedBoxes.push(destinationLabelBox(label.x, label.y, label.text));
}
function overlaps(a: LabelBox, b: LabelBox, padding = 2) {
  return a.left < b.right + padding && a.right > b.left - padding && a.top < b.bottom + padding && a.bottom > b.top - padding;
}
const nearbyTimpanogosLabels=new Set(['timpanogos-cave','mount-timpanogos','soldier-hollow']);
const saltLakePortalLabelNW=projectRoadPoint([-112.260216,40.921848]),saltLakePortalLabelSE=projectRoadPoint([-111.553188,40.414169]);
const saltLakePortalLabelBox={left:saltLakePortalLabelNW.x,right:saltLakePortalLabelSE.x-8,top:saltLakePortalLabelNW.y,bottom:saltLakePortalLabelSE.y-6};
// These neighboring destination names share a very crowded corridor. Reserve
// compact labels before city and other destination text are packed.
for(const seed of seeds.filter(s=>nearbyTimpanogosLabels.has(s.location)&&s.color)){
 const b=destinationLabelBox(0,0,seed.text),hw=b.right,hh=b.bottom;
 let best:{label:MapLabel;box:LabelBox;score:number}|undefined;
 for(let dx=-42;dx<=42;dx+=.5)for(let dy=-30;dy<=30;dy+=.5){
  const label={...seed,x:seed.anchorX+dx,y:seed.anchorY+dy},box=destinationLabelBox(label.x,label.y,label.text);
  const gap=Math.hypot(Math.max(0,box.left-seed.anchorX,seed.anchorX-box.right),Math.max(0,box.top-seed.anchorY,seed.anchorY-box.bottom));
  if(gap<7.9||gap>21.5)continue;
  if(overlaps(box,saltLakePortalLabelBox,1)||box.left<boardBounds.x+2||box.right>boardBounds.x+boardBounds.width-2||placedBoxes.some(other=>overlaps(box,other)))continue;
  const starConflicts=blackDotPositions.filter(dot=>Math.hypot(Math.max(0,box.left-dot.x,dot.x-box.right),Math.max(0,box.top-dot.y,dot.y-box.bottom))<dot.r+.6).length;
  const score=starConflicts*100000+gap*4+Math.hypot(dx,dy)*.35+Number(intersectsRoad(box))*3;
  if(!best||score<best.score)best={label,box,score};
 }
 if(best){placedMapLabels.push(best.label);placedBoxes.push(best.box);}
}
// Reserve nearby labels for requested crowded Wasatch Front towns before
// packing destination names, rather than pushing their names far away.
const nearbyTownIds=new Set(['lehi','fairfield','brigham-city','ogden','layton','farmington','kaysville','draper','cortez','orem','provo','garden-city']);
// Cortez's geographic point is correct. Its label was previously pushed
// below the Colorado–New Mexico border by the collision solver. Reserve
// the label before destination text and do not accept a saved placement
// that crosses either of Colorado's Four Corners borders.
const coloradoSouthwest=projectRoadPoint([-109.045,37]);
function cortezLabelInColorado(box:LabelBox){
  return box.left>=coloradoSouthwest.x+2&&box.bottom<=coloradoSouthwest.y-2&&
    box.right<=boardBounds.x+boardBounds.width-2&&box.top>=boardBounds.y+2;
}
for(const townSeed of seeds.filter(seed=>nearbyTownIds.has(seed.id)).sort((a,b)=>a.priority-b.priority || Number(b.id==='farmington')-Number(a.id==='farmington'))){
  const northTown=['brigham-city','ogden','layton','farmington','kaysville'].includes(townSeed.id);
  const candidates=(northTown||townSeed.id==='cortez'?[7,10,12,15,18,21,24,27]:[7,10,12,15,18,21]).flatMap(distance=>Array.from({length:16},(_,i)=>{
    const angle=i*Math.PI/8,label={...townSeed,x:townSeed.anchorX+Math.cos(angle)*distance,y:townSeed.anchorY+Math.sin(angle)*distance};
    const box=labelBox(label.x,label.y,label.text,label.detail);
    const dotConflicts=blackDotPositions.filter(dot=>overlaps(box,{left:dot.x-dot.r,right:dot.x+dot.r,top:dot.y-dot.r,bottom:dot.y+dot.r},1)).length;
    const fixedConflicts=fixedMapLabels.filter(other=>overlaps(box,other)).length;
    const score=dotConflicts*10000+fixedConflicts*100+placedBoxes.filter(other=>overlaps(box,other)).length*100000+distance+Number(intersectsRoad(box))*(townSeed.id==='cortez'?100:5)+(northTown?Math.abs(label.y-townSeed.anchorY)*1.2:0);
    return {label,box,score};
  })).filter(candidate=>townSeed.id!=='cortez'||(cortezLabelInColorado(candidate.box)&&candidate.label.y<townSeed.anchorY)).sort((a,b)=>a.score-b.score);
  placedMapLabels.push(candidates[0].label);placedBoxes.push(candidates[0].box);
}
// Keep a destination's text edge within 22 map units of its marker. Roads
// are a soft constraint so a busy junction cannot send its name far away.
const destinationCandidates = new Map<number, { label: MapLabel; box: LabelBox; score: number }[]>();

for (const seed of seeds.filter(seed => seed.color).sort((a,b) => Number(nearbyTimpanogosLabels.has(b.location))-Number(nearbyTimpanogosLabels.has(a.location))||a.text.localeCompare(b.text))) {
  if (pinnedLabelDirections[seed.location]||nearbyTimpanogosLabels.has(seed.location)&&placedMapLabels.some(l=>l.id===seed.id)) continue;
  const halfWidth = (destinationLabelBox(0, 0, seed.text).right - destinationLabelBox(0, 0, seed.text).left) / 2;
  const candidates: { label: MapLabel; box: LabelBox; score: number }[] = [];
  for (const gap of (seed.location==='soldier-hollow'?[9,11,13,15,17,19,21]:[11, 15, 19, 21])) {
    const offsets = [
      ...[-1, 1].flatMap(side => [0, -halfWidth / 2, halfWidth / 2].map(dx => [dx, side * (gap + 3)])),
      ...[-1, 1].flatMap(side => (seed.location==='soldier-hollow'?[0,-5,5,-8,8,-12,12]:[0,-8,8]).map(dy => [side * (halfWidth + gap), dy])),
    ];
    for (const [dx, dy] of offsets) {
      const label = { ...seed, x: seed.anchorX + dx, y: seed.anchorY + dy }, box = destinationLabelBox(label.x, label.y, label.text);
      if(pairedParks.includes(seed.location as typeof pairedParks[number])&&box.bottom>northPortal-1)continue;
      if(nearbyTimpanogosLabels.has(seed.location)&&overlaps(box,saltLakePortalLabelBox,1))continue;
      if (box.left < boardBounds.x+2 || box.right > boardBounds.x+boardBounds.width-2 || box.top < boardBounds.y+2 || box.bottom > 1085) continue;
      const dotConflicts = blackDotPositions.filter(dot => overlaps(box, { left: dot.x - dot.r, right: dot.x + dot.r, top: dot.y - dot.r, bottom: dot.y + dot.r })).length;
      const geographyConflicts = fixedMapLabels.filter(other => overlaps(box, other)).length;
      const preferredSide = (seed.location === 'monument-valley'||seed.location==='dark-canyon') ? dx > 0 : seed.location === 'halls-crossing' || seed.location === 'coyote-gulch' || seed.text.startsWith('Snow College') ? dx < 0 : true;
      const score = dotConflicts * 10000 + geographyConflicts * 100 + Number(intersectsRoad(box)) * 20 + gap + Math.abs(dx) * .05 + Number(!preferredSide) * 5 + (nearbyTimpanogosLabels.has(seed.location)?Math.hypot(dx,dy)*.45:0);
      candidates.push({ label, box, score });
    }
  }
  const score = (candidate: typeof candidates[number]) => candidate.score + placedBoxes.filter(other => overlaps(candidate.box, other)).length * 1000000;
  const best = candidates.sort((a,b) => score(a) - score(b))[0];
  if (best) {
    destinationCandidates.set(placedMapLabels.length, candidates);
    placedMapLabels.push(best.label); placedBoxes.push(best.box);
  }
}
// Revisit crowded clusters so an earlier name can make room for a later one.
for (let pass = 0; pass < 12; pass++) {
  let changed = false;
  for (const [index, candidates] of destinationCandidates) {
    const score = (candidate: typeof candidates[number]) => candidate.score + placedBoxes.filter((other, otherIndex) => otherIndex !== index && overlaps(candidate.box, other)).length * 1000000;
    const best = candidates.reduce((a,b) => score(a) <= score(b) ? a : b);
    if (best.label.x !== placedMapLabels[index].x || best.label.y !== placedMapLabels[index].y) changed = true;
    placedMapLabels[index] = best.label;
    placedBoxes[index] = best.box;
  }
  if (!changed) break;
}
for (const seed of [...seeds].filter(seed => !seed.color && !nearbyTownIds.has(seed.id)).sort((a,b) => a.priority - b.priority || a.text.localeCompare(b.text))) {
  let best: { label: MapLabel; box: LabelBox; score: number } | undefined;
  const allAngles = Array.from({ length: 16 }, (_,i) => i * Math.PI / 8), preferredAngle = seed.id === 'grand-junction' ? Math.PI : seed.id === 'blanding' || seed.location === 'monument-valley' ? 0 : seed.location === 'navajo-mountain' ? -Math.PI / 2 : seed.location === 'hole-in-rock' ? Math.PI / 2 : seed.location === 'coyote-gulch' || seed.location === 'halls-crossing' || seed.id === 'salina' || seed.text.startsWith('Snow College') ? Math.PI : undefined;
  const preferredAngles = preferredAngle === undefined ? [] : [preferredAngle, preferredAngle - Math.PI / 8, preferredAngle + Math.PI / 8];
  const angles = [...preferredAngles, ...allAngles.filter(angle => !preferredAngles.some(preferred => Math.abs(angle - preferred) < .001 || Math.abs(Math.abs(angle - preferred) - Math.PI * 2) < .001))], distances = seed.detail?[7,10,14,19,25,33,42,54,68,86,108]:[7,10,14,19,25,33,42,54,68,86,108,134,164,198,235];
  for (const distance of distances) for (const angle of angles) {
    const x = seed.x + Math.cos(angle) * distance, y = seed.y + Math.sin(angle) * distance;
    if (x < boardBounds.x+25 || x > 890 || y < boardBounds.y+15 || y > 1080 || (seed.id === 'ogden' && y >= seed.anchorY) || (seed.id === 'grand-junction' && x > boardBounds.x+boardBounds.width-70) || ((seed.id === 'blanding' || seed.location === 'monument-valley') && x <= seed.anchorX + 17) || (seed.location === 'halls-crossing' && x >= seed.anchorX - 17) || (seed.location === 'coyote-gulch' && (x >= seed.anchorX - 17 || Math.abs(y - seed.anchorY) > 8)) || (seed.location === 'navajo-mountain' && (y >= seed.anchorY - 17 || Math.abs(x - seed.anchorX) > 8)) || (seed.location === 'hole-in-rock' && (y <= seed.anchorY + 17 || Math.abs(x - seed.anchorX) > 8))) continue;
    const candidate = { ...seed, x, y }, box = labelBox(x,y,seed.text,seed.detail), dotConflict = blackDotPositions.some(dot => box.left < dot.x + dot.r + 2 && box.right > dot.x - dot.r - 2 && box.top < dot.y + dot.r + 2 && box.bottom > dot.y - dot.r - 2);
    if (box.left<boardBounds.x+2 || box.right>boardBounds.x+boardBounds.width-2 || box.top<boardBounds.y+2 || box.bottom>boardBounds.y+boardBounds.height-12 || dotConflict || (!seed.detail && intersectsRoad(box)) || fixedMapLabels.some(other => box.left < other.right && box.right > other.left && box.top < other.bottom && box.bottom > other.top) || placedBoxes.some(other => box.left < other.right + 2 && box.right > other.left - 2 && box.top < other.bottom + 2 && box.bottom > other.top - 2)) continue;
    const score=distance+(seed.detail&&intersectsRoad(box)?8:0);
    if (!best || score < best.score) best = { label: candidate, box, score };
  }
  if (best) { placedMapLabels.push(best.label); placedBoxes.push(best.box); }
}

// Shared edits remain in storage. Respect a saved destination label when it is
// near its star and does not collide with a larger marker. Otherwise display the
// newly collision-aware automatic layout rather than covering a star with text.
export function resolveMapLabelPosition(label: MapLabel, saved?: {x: number; y: number}, otherSaved?: Record<string,{x:number;y:number}>): {x: number; y: number} {
  if (!saved) return {x: label.x, y: label.y};
  if (!label.color) { if(nearbyTownIds.has(label.id)&&Math.hypot(saved.x-label.anchorX,saved.y-label.anchorY)>24)return {x:label.x,y:label.y}; const box=labelBox(saved.x,saved.y,label.text,label.detail); if(label.id==='cortez'&&!cortezLabelInColorado(box))return {x:label.x,y:label.y}; return box.left>=boardBounds.x+2&&box.right<=boardBounds.x+boardBounds.width-2&&box.top>=boardBounds.y+2&&box.bottom<=boardBounds.y+boardBounds.height-8?saved:{x:label.x,y:label.y}; }
  const box = destinationLabelBox(saved.x,saved.y,label.text);
  const gap = Math.hypot(Math.max(0,box.left-label.anchorX,label.anchorX-box.right),Math.max(0,box.top-label.anchorY,label.anchorY-box.bottom));
  const conflicts = displayMarkerSeeds.some(marker => {
    const dx = Math.max(0,box.left-marker.x,marker.x-box.right);
    const dy = Math.max(0,box.top-marker.y,marker.y-box.bottom);
    return Math.hypot(dx,dy) < destinationStarRadius + 1;
  });
  const conflictsWithNames = placedMapLabels.some(other => {
    if (other.id === label.id || (!other.color&&!nearbyTownIds.has(other.id))) return false;
    const otherBox=(x:number,y:number)=>other.color?destinationLabelBox(x,y,other.text):labelBox(x,y,other.text,other.detail);
    const fallback = otherBox(other.x,other.y);
    const otherPosition = otherSaved?.[other.id];
    return overlaps(box,fallback) || !!otherPosition && overlaps(box,otherBox(otherPosition.x,otherPosition.y));
  });
  const withinBounds=box.left>=boardBounds.x&&box.right<=boardBounds.x+boardBounds.width&&box.top>=boardBounds.y&&box.bottom<=boardBounds.y+boardBounds.height;
  return withinBounds && !conflicts && !conflictsWithNames && gap <= (nearbyTimpanogosLabels.has(label.location)?14:26) && (!nearbyTimpanogosLabels.has(label.location)||!overlaps(box,saltLakePortalLabelBox,1)) ? saved : {x: label.x,y: label.y};
}
