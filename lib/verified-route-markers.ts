import data from './verified-route-markers.json';
import {projectRoadPoint,roadMapSegments,type RoadMapSegment} from './game';

type RouteKind='US'|'SR';
type Point={x:number;y:number};
type Definition={kind:string;number:number;anchor:number[];routeId:string;segment:string[];offset:number[];label?:string};
export type VerifiedRouteMarker={
  id:string; label:string; kind:RouteKind; number:number; routeId:string;
  anchor:Point; officialAnchor:Point; position:Point; segment:RoadMapSegment;
  width:number; height:number; scale:number;
};
function nearestOnRoad(point:Point,segment:RoadMapSegment):{point:Point;distance:number}|null {
  let best:{point:Point;distance:number}|null=null;
  for(let i=1;i<segment.points.length;i++){
    const a=segment.points[i-1],b=segment.points[i],dx=b.x-a.x,dy=b.y-a.y;
    const t=Math.max(0,Math.min(1,((point.x-a.x)*dx+(point.y-a.y)*dy)/(dx*dx+dy*dy||1)));
    const candidate={x:a.x+t*dx,y:a.y+t*dy};
    const distance=Math.hypot(candidate.x-point.x,candidate.y-point.y);
    if(!best||distance<best.distance)best={point:candidate,distance};
  }
  return best;
}
export function buildVerifiedRouteMarkers(regional=false,segments:ReadonlyArray<RoadMapSegment>=roadMapSegments):VerifiedRouteMarker[] {
  const definitions=(regional?data.regional:data.statewide) as Definition[];
  const scale=regional?.43:1;
  return definitions.flatMap((definition,index)=>{
    if(definition.kind!=='US'&&definition.kind!=='SR')return [];
    const kind=definition.kind as RouteKind,road=kind==='US'?'Highway':'State road',officialAnchor=projectRoadPoint(definition.anchor as [number,number]);
    const candidates=segments.filter(segment=>segment.road===road);
    const exact=candidates.find(segment=>(segment.a===definition.segment[0]&&segment.b===definition.segment[1])||(segment.b===definition.segment[0]&&segment.a===definition.segment[1]));
    // Keep the verified board segment when possible. A future junction may
    // split or rename it. In that case, match only the same road color very
    // close to the official centerline; never attach a sign to a distant road.
    let match=exact?nearestOnRoad(officialAnchor,exact):null,segment=exact;
    if(!match||match.distance>.42){
      match=null;segment=undefined;
      for(const candidate of candidates){
        const location=nearestOnRoad(officialAnchor,candidate);
        if(location&&location.distance<=.25&&(!match||location.distance<match.distance)){
          match=location;segment=candidate;
        }
      }
    }
    if(!match||!segment||match.distance>.42)return [];
    const anchor=match.point,position={x:anchor.x+definition.offset[0],y:anchor.y+definition.offset[1]};
    const label=definition.label??(`${kind}-${definition.number}`);
    return [{id:`${regional?'regional':'statewide'}-${label}-${index}`,label,kind,number:definition.number,routeId:definition.routeId,
      anchor,officialAnchor,position,segment,width:(definition.number>=100?17.5:16.2)*scale,height:8.6*scale,scale}];
  });
}
export const statewideVerifiedRouteMarkers=buildVerifiedRouteMarkers();
export const regionalVerifiedRouteMarkers=buildVerifiedRouteMarkers(true);
