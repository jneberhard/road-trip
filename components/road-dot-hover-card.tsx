import {homeBases,spaces} from '../lib/game';
import {destinationHubIds,numberedBlackDots} from '../lib/map-display';

export type RoadDotPreview={location:string;heading:string;x:number;y:number};
export function roadDotLabel(id:string){
 const space=spaces[id];
 if(!space||destinationHubIds.has(id))return null;
 const info=numberedBlackDots.get(`${space.hub?'hub':'space'}:${id}`);
 return {heading:info?`Dot #${info.number}`:homeBases.includes(id as typeof homeBases[number])?'Home base':'Road space',name:info?.name??space.name};
}
export function roadDotPreviewAt(id:string,x:number,y:number,width:number,height:number):RoadDotPreview|null{
 const space=spaces[id];
 if(!space||destinationHubIds.has(id))return null;
 const info=numberedBlackDots.get((space.hub?'hub:':'space:')+id);
 if(!info)return null;
 // Use CSS-pixel positioning, not the SVG's zoomed coordinate system.
 // Flip above the pointer near the bottom edge and clamp to the screen.
 const maxWidth=Math.min(105,width-16);
 const left=Math.max(8,Math.min(width-maxWidth-8,x+15));
 const top=Math.max(8,Math.min(height-42,y+17));
 return {location:id,heading:`Dot #${info.number}`,x:left,y:top};
}
export function RoadDotHoverCard({preview}:{preview:RoadDotPreview}){
 return <aside role="tooltip" className="road-dot-hover-card" style={{left:preview.x,top:preview.y}} data-road-dot-hover={preview.location}>
   <strong>{preview.heading}</strong>
 </aside>;
}
