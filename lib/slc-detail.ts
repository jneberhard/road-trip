import {projectRoadPoint,spaces} from './game';
import {destinationMarkerPositions,placedMapLabels,type MapLabel} from './map-display';

// U.S. Census TIGERweb county extent for Utah county FIPS 49035:
// https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/State_County/MapServer/1/query?where=STATE%3D%2749%27%20AND%20COUNTY%3D%27035%27&returnExtentOnly=true&outSR=4326&f=json
const northwest=projectRoadPoint([-112.260216,40.921848]);
const southeast=projectRoadPoint([-111.553188,40.414169]);
export const saltLakeDetailArea={x:northwest.x,y:northwest.y,width:southeast.x-northwest.x,height:southeast.y-northwest.y};
export const saltLakeDetailCenter={x:saltLakeDetailArea.x+saltLakeDetailArea.width/2,y:saltLakeDetailArea.y+saltLakeDetailArea.height/2};
const pad=10;
export const saltLakePreviewBounds={x:saltLakeDetailArea.x-pad,y:saltLakeDetailArea.y-pad,width:saltLakeDetailArea.width+pad*2,height:saltLakeDetailArea.height+pad*2};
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
function buildCountyLabels(labels:MapLabel[]):Map<string,SaltLakeDetailLabel>{
  const result=new Map<string,SaltLakeDetailLabel>();
  const local=labels.filter(label=>spaces[label.location]&&insideSaltLakeDetailArea(spaces[label.location]));
  const anchors=local.map(label=>({...label,anchor:destinationMarkerPositions.get(label.location)??spaces[label.location]}));
  const markerBoxes=anchors.map(({anchor,color})=>{const r=color?7:2;return {left:anchor.x-r,right:anchor.x+r,top:anchor.y-r,bottom:anchor.y+r};});
  const occupied:Box[]=[];
  const bounds=saltLakePreviewBounds;
  // More important places get first choice of compact label positions.
  for(const {anchor,...label} of anchors.sort((a,b)=>Number(b.location==='salt-lake-city')-Number(a.location==='salt-lake-city')||Number(!!b.color)-Number(!!a.color))){
    const text=abbreviated[label.location]??label.text,fontSize=label.color?2.8:3.2,width=Math.max(8,text.length*fontSize*.55+1.4),height=fontSize+1.5;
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
