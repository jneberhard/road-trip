import {projectRoadPoint,spaces,neighbors,destinations,destinationHubs} from './game';
import {destinationMarkerPositions,placedMapLabels,roadDotPosition,blackDotLocationIds,type MapLabel} from './map-display';

// U.S. Census TIGERweb county extent for Utah county FIPS 49035:
// https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/State_County/MapServer/1/query?where=STATE%3D%2749%27%20AND%20COUNTY%3D%27035%27&returnExtentOnly=true&outSR=4326&f=json
const northwest=projectRoadPoint([-112.260216,40.921848]);
const southeast=projectRoadPoint([-111.553188,40.414169]);
const countyExtent={x:northwest.x,y:northwest.y,width:southeast.x-northwest.x,height:southeast.y-northwest.y};
// Slightly inset the statewide portal toward the northwest, exposing the
// southeastern Utah County/Heber routes. The separate regional view still
// covers the full original county extent and neighboring access roads.
export const saltLakeDetailArea={...countyExtent,width:countyExtent.width-8,height:countyExtent.height-6};
export const saltLakeDetailCenter={x:saltLakeDetailArea.x+saltLakeDetailArea.width/2,y:saltLakeDetailArea.y+saltLakeDetailArea.height/2};
const pad=10;
export const saltLakePreviewBounds={x:countyExtent.x-pad,y:countyExtent.y-pad,width:countyExtent.width+pad*2,height:countyExtent.height+pad*2};
export const saltLakeDetailViewBox=`${saltLakePreviewBounds.x} ${saltLakePreviewBounds.y} ${saltLakePreviewBounds.width} ${saltLakePreviewBounds.height}`;
export function insideSaltLakeDetailArea(point:{x:number;y:number}):boolean {
  const {x,y,width,height}=saltLakeDetailArea;
  return point.x>=x&&point.x<=x+width&&point.y>=y&&point.y<=y+height;
}

type Box={left:number;right:number;top:number;bottom:number};
function overlap(a:Box,b:Box){return Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));}
const abbreviated:Record<string,string>={
  'slc-airport':'SLC Airport',
  'bingham-canyon-mine':'Bingham Canyon Mine',
  'this-is-the-place':'This Is the Place',
  'living-planet-aquarium':'Living Planet Aquarium',
};
export type SaltLakeDetailLabel={x:number;y:number;anchorX:number;anchorY:number;text:string;fontSize:number;color?:string};
// The statewide labels may be offset far from a congested star. Lay out a
// separate compact set only for the county preview/pinned view. Leader lines
// preserve the link to the marker; the original board labels stay unchanged.
function buildCountyLabels(labels:MapLabel[],regional=false):Map<string,SaltLakeDetailLabel>{
  const result=new Map<string,SaltLakeDetailLabel>();
  const local=labels.filter(label=>spaces[label.location]&&(regional?saltLakeRegionalIds.has(label.location):insideSaltLakeDetailArea(spaces[label.location])));
  const anchors=local.map(label=>({...label,anchor:regional?saltLakeRegionalPoint(label.location):destinationMarkerPositions.get(label.location)??spaces[label.location]}));
  const markerBoxes=anchors.map(({anchor,color})=>{const r=color?(regional?3.6:7):(regional?1.6:2);return {left:anchor.x-r,right:anchor.x+r,top:anchor.y-r,bottom:anchor.y+r};});
  const occupied:Box[]=[];
  const bounds=regional?saltLakeRegionalBounds:saltLakePreviewBounds;
  // More important places get first choice of compact label positions.
  for(const {anchor,...label} of anchors.sort((a,b)=>Number(b.location==='salt-lake-city')-Number(a.location==='salt-lake-city')||Number(!!b.color)-Number(!!a.color))){
    const text=abbreviated[label.location]??label.text,fontSize=regional?(label.color?1.9:2.55):(label.color?2.4:3.2),width=Math.max(8,text.length*fontSize*.55+1.4),height=fontSize+1.5;
    let best:{x:number;y:number;box:Box;score:number}|undefined;
    for(const radius of [6,9,12,15,18,22,27,33,40]){
      for(let i=0;i<16;i++){
        const angle=i*Math.PI/8,x=Math.max(bounds.x+width/2,Math.min(bounds.x+bounds.width-width/2,anchor.x+Math.cos(angle)*radius)),y=Math.max(bounds.y+height/2,Math.min(bounds.y+bounds.height-height/2,anchor.y+Math.sin(angle)*radius));
        const box={left:x-width/2,right:x+width/2,top:y-height/2,bottom:y+height/2};
        const score=radius+occupied.reduce((n,b)=>n+200*overlap(b,box),0)+markerBoxes.reduce((n,b)=>n+10*overlap(b,box),0);
        if(!best||score<best.score)best={x,y,box,score};
      }
    }
    if(best){occupied.push(best.box);result.set(label.id,{x:best.x,y:best.y,anchorX:anchor.x,anchorY:anchor.y,text,fontSize,color:label.color});}
  }
  return result;
}
export const saltLakeDetailLabels=buildCountyLabels(placedMapLabels);

// The portal covers every statewide location actually inside the county box,
// including a destination star moved slightly into the box for legibility.
export function saltLakePortalContainsLocation(id:string):boolean {
  const space=spaces[id];
  return !!space&&(insideSaltLakeDetailArea(space)||insideSaltLakeDetailArea(destinationMarkerPositions.get(id)??space));
}


// Include every immediately adjoining entry/exit road space so a driver can
// leave the county during their turn without the map silently dropping moves.
const countyIds=Object.keys(spaces).filter(saltLakePortalContainsLocation);
const countyAndExits=new Set([...countyIds,...countyIds.flatMap(id=>neighbors(id).map(edge=>edge.to))]);
const countyPoints=[...countyAndExits].flatMap(id=>[spaces[id],destinationMarkerPositions.get(id)??spaces[id]]);
const padding=6;
const regionalMinX=Math.min(saltLakePreviewBounds.x,...countyPoints.map(p=>p.x))-padding;
const regionalMinY=Math.min(saltLakePreviewBounds.y,...countyPoints.map(p=>p.y))-padding;
const regionalMaxX=Math.max(saltLakePreviewBounds.x+saltLakePreviewBounds.width,...countyPoints.map(p=>p.x))+padding;
const regionalMaxY=Math.max(saltLakePreviewBounds.y+saltLakePreviewBounds.height,...countyPoints.map(p=>p.y))+padding;
export const saltLakeRegionalBounds={x:regionalMinX,y:regionalMinY,width:regionalMaxX-regionalMinX,height:regionalMaxY-regionalMinY};
export const saltLakeRegionalViewBox=`${saltLakeRegionalBounds.x} ${saltLakeRegionalBounds.y} ${saltLakeRegionalBounds.width} ${saltLakeRegionalBounds.height}`;
function inRegionalBounds(point:{x:number;y:number}) {
  const {x,y,width,height}=saltLakeRegionalBounds;
  return point.x>=x&&point.x<=x+width&&point.y>=y&&point.y<=y+height;
}
export const saltLakeRegionalIds=new Set(Object.keys(spaces).filter(id=>countyAndExits.has(id)||inRegionalBounds(spaces[id])||inRegionalBounds(destinationMarkerPositions.get(id)??spaces[id])));

// Smaller regional stars use their own cartographic displacement: true road
// anchor coordinates stay in the graph and tiny leaders connect the icon.
const regionalMarkerSeeds=destinations.flatMap(d=>destinationHubs(d)).filter(id=>saltLakeRegionalIds.has(id)).map(id=>({id,x:spaces[id].x,y:spaces[id].y}));
// Reserve the small county city/junction symbols in addition to other stars.
// Temple Square and downtown's airport/university sites are especially close
// to the Salt Lake City travel node; each must remain independently visible.
const regionalDestinationIds=new Set(regionalMarkerSeeds.map(marker=>marker.id));
const reservedHubs=Object.values(spaces).filter(space=>(space.hub||blackDotLocationIds.has(space.id))&&saltLakeRegionalIds.has(space.id)&&!regionalDestinationIds.has(space.id)).map(space=>({...space,...roadDotPosition(space.id)}));
for(let pass=0;pass<80;pass++){
  let moved=false;
  for(let i=0;i<regionalMarkerSeeds.length;i++)for(let j=i+1;j<regionalMarkerSeeds.length;j++){
    const a=regionalMarkerSeeds[i],b=regionalMarkerSeeds[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),minimum=7.2;
    if(d>=minimum-.001)continue;
    const angle=i*2.399963+j*.754878,ux=d>.001?dx/d:Math.cos(angle),uy=d>.001?dy/d:Math.sin(angle),push=(minimum-d)*.51;
    a.x-=ux*push;a.y-=uy*push;b.x+=ux*push;b.y+=uy*push;moved=true;
  }
  for(const marker of regionalMarkerSeeds)for(const hub of reservedHubs){
    const dx=marker.x-hub.x,dy=marker.y-hub.y,d=Math.hypot(dx,dy),minimum=hub.id==='salt-lake-city'?6:4.7;
    if(d>=minimum-.001)continue;
    const ux=d>.001?dx/d:1,uy=d>.001?dy/d:0;
    marker.x+=ux*(minimum-d)*1.01;marker.y+=uy*(minimum-d)*1.01;moved=true;
  }
  if(!moved)break;
}
export const saltLakeRegionalMarkerPositions=new Map(regionalMarkerSeeds.map(({id,x,y})=>[id,{x,y}]));
export function saltLakeRegionalPoint(id:string){return saltLakeRegionalMarkerPositions.get(id)??roadDotPosition(id);}

// The existing compact placement algorithm is also used in the separate
// regional illustration. Let its smaller marker footprint and larger
// canvas fit county towns plus nearby boundary labels without inherited
// statewide offsets.
export const saltLakeRegionalLabels=buildCountyLabels(placedMapLabels,true);
