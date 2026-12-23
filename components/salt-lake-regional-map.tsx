import slcBelt from '../lib/slc-i215-belt.json';
import slcBangerter from '../lib/slc-bangerter.json';
import {useMemo} from 'react';
import cards from '../lib/cards.json';
import us89Reference from '../lib/slc-us89-reference.json';
import {colors,displayJunctionIds,destinations,destinationHubs,homeBases,interstateRouteMarkers,mappedLakes,projectRoadPoint,roadMapSegments,spaces,type Edge,type Game,type Road} from '../lib/game';
import {blackDotLocationIds,destinationHubIds,numberedBlackDots,roadColors,roadStrokeWidth,availableMoveColor,availableMoveOutline,roadDotRadius,roadDotColor,roadDotHitRadius,connectRoadEndpoints,playerCarScale} from '../lib/map-display';
import {saltLakeDetailArea,saltLakeRegionalBounds,saltLakeRegionalIds,saltLakeRegionalLabels,saltLakeRegionalPoint,saltLakeRegionalViewBox,saltLakePortalContainsLocation} from '../lib/slc-detail';
import {DestinationStar,destinationStarColorForType} from './destination-star';
import {RoadRouteMarkerLayer} from './road-route-marker-layer';
import {ItineraryTargetRing} from './itinerary-target-ring';

type Props={
  game:Game|null;
  mine:boolean;
  busy:boolean;
  moves:Array<Edge&{to:string}>;
  alternateMoves:Array<Edge&{to:string}>;
  zoom:number;
  clickMapDot:(id:string)=>void;
  onDestination:(id:number)=>void;
  onCone:(id:string)=>void;
  highlightedLocations?:ReadonlySet<string>;
};
const region=saltLakeRegionalBounds;
const nearbyRoads=roadMapSegments.filter(segment=>{
  const points=segment.points,left=Math.min(...points.map(p=>p.x)),right=Math.max(...points.map(p=>p.x)),top=Math.min(...points.map(p=>p.y)),bottom=Math.max(...points.map(p=>p.y));
  return right>=region.x&&left<=region.x+region.width&&bottom>=region.y&&top<=region.y+region.height;
});
export const regionalRoads=(['County road','State road','Highway','Freeway'] as Road[]).flatMap(road=>nearbyRoads.filter(segment=>segment.road===road)).map(segment=>connectRoadEndpoints(segment,saltLakeRegionalIds.has(segment.a)?saltLakeRegionalPoint(segment.a):spaces[segment.a],saltLakeRegionalIds.has(segment.b)?saltLakeRegionalPoint(segment.b):spaces[segment.b]));
const us89Paths=us89Reference.paths.map(path=>path.map(point=>projectRoadPoint(point as [number,number])));
const us89Label=projectRoadPoint([-111.894,40.69]);
const countyDestinations=destinations.flatMap(d=>destinationHubs(d).map(id=>({id,card:d.id,type:d.type}))).filter(d=>saltLakeRegionalIds.has(d.id));
const regionDots=Object.values(spaces).filter(s=>saltLakeRegionalIds.has(s.id)&&!destinationHubIds.has(s.id));
// Keep road shields readable next to their precise official anchors.
// The regional place names/stars do not move in response to labels.
type ShieldBox={left:number;right:number;top:number;bottom:number};
const shieldBox=(x:number,y:number,w:number,h:number):ShieldBox=>({left:x-w/2,right:x+w/2,top:y-h/2,bottom:y+h/2});
const shieldOverlap=(a:ShieldBox,b:ShieldBox)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
const reservedShieldBoxes:ShieldBox[]=[
 ...[...saltLakeRegionalLabels.values()].map(label=>shieldBox(label.x,label.y,Math.max(8,label.text.length*label.fontSize*.56+2),label.fontSize+1.7)),
 ...countyDestinations.map(({id})=>{const p=saltLakeRegionalPoint(id);return shieldBox(p.x,p.y,7.2,7.2)}),
 ...regionDots.map(s=>{const p=saltLakeRegionalPoint(s.id);return shieldBox(p.x,p.y,3.5,3.5)}),
 shieldBox(us89Label.x,us89Label.y,7,4),
];
const regionalHighwayShields=([
 {ref:'I-15',anchors:slcBelt.shields.i15,color:roadColors.Freeway},
 {ref:'I-215',anchors:slcBelt.shields.i215,color:roadColors.Freeway},
 {ref:'SR-154',anchors:[slcBangerter.shield],color:roadColors['State road']}
]).flatMap(({ref,anchors,color})=>anchors.map((anchor,index)=>{
 const p=projectRoadPoint(anchor as [number,number]);let best:{x:number;y:number;score:number;box:ShieldBox}|undefined;
 for(const radius of [4,6,8,10,12,15])for(let i=0;i<16;i++){
  const angle=i*Math.PI/8,x=Math.max(region.x+4.5,Math.min(region.x+region.width-4.5,p.x+Math.cos(angle)*radius)),y=Math.max(region.y+2.5,Math.min(region.y+region.height-2.5,p.y+Math.sin(angle)*radius));
  const box=shieldBox(x,y,8.8,4.7),score=radius+reservedShieldBoxes.reduce((n,b)=>n+200*shieldOverlap(box,b),0);
  if(!best||score<best.score)best={x,y,score,box};
 }
 const position=best!;reservedShieldBoxes.push(position.box);
 return {key:ref+index,ref,p,x:position.x,y:position.y,color};
}));
const keyAction=(event:React.KeyboardEvent,action:()=>void)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();action();}};

/** A dedicated regional illustration, using the exact same game-space IDs and
 * audited road centerlines as the statewide map. Never a zoomed DOM/SVG copy. */
export function SaltLakeRegionalMap({game,mine,busy,moves,alternateMoves,zoom,clickMapDot,onDestination,onCone,highlightedLocations}:Props){
  const occupied=useMemo(()=>new Set(game?.players.flatMap(p=>p.cones)),[game]);
  const available=new Set(moves.map(edge=>edge.to));
  const alternate=new Map(alternateMoves.map(edge=>[edge.to,edge.road]));
  const conePhase=!!game&&mine&&!busy&&(game.phase==='cones'||game.phase==='relocate');
  const movePhase=!!game&&mine&&!busy&&game.phase==='move';
  function markerAction(id:string,card?:number){
    if(conePhase&&blackDotLocationIds.has(id)&&!occupied.has(id)){onCone(id);return;}
    if(movePhase&&(available.has(id)||alternate.has(id))){clickMapDot(id);return;}
    if(card!==undefined)onDestination(card);
  }
  function markerState(id:string){
    const selectable=conePhase&&blackDotLocationIds.has(id)&&!occupied.has(id);
    const reachable=movePhase&&available.has(id);
    const other=movePhase?alternate.get(id):undefined;
    return {selectable,reachable,other,active:selectable||reachable||!!other};
  }
  function renderDot(space:typeof regionDots[number]){
        const {id}=space,{x,y}=saltLakeRegionalPoint(id),{selectable,reachable,other,active}=markerState(id),base=homeBases.includes(id as typeof homeBases[number]),number=numberedBlackDots.get(`${space.hub?'hub':'space'}:${id}`)?.number;
        const fill=reachable?availableMoveColor:other?roadColors[other]:selectable?'#fff5d4':roadDotColor;
        const label=selectable?`Place cone at ${space.name}`:reachable?`Drive to ${space.name}`:other?`Switch to ${other} toward ${space.name}`:`${number?'Dot '+number+': ':''}${space.name}`;
        return <g key={id} data-map-location={id} data-regional-location={id} data-move-target={reachable||other?id:undefined} role={active?'button':undefined} tabIndex={active?0:undefined} aria-label={label} onKeyDown={event=>{if(active)keyAction(event,()=>markerAction(id));}} onClick={()=>markerAction(id)} style={{cursor:active?'pointer':'default'}}>
          <circle cx={x} cy={y} r={Math.min(active?2.5:1.75,roadDotHitRadius(id))} fill="transparent" pointerEvents="all"/>
          {displayJunctionIds.has(id)&&!active&&!base?<rect x="-1.15" y="-1.15" width="2.3" height="2.3" rx=".18" transform={`translate(${x},${y}) rotate(45)`} fill={fill} stroke="#fffdf8" strokeWidth=".25" pointerEvents="none"/>:<circle cx={x} cy={y} data-regular-road-dot={active?undefined:'true'} data-move-dot={reachable||other?'true':undefined} r={active?1.7:roadDotRadius} fill={fill} stroke={selectable?'#d85f3c':reachable?availableMoveOutline:other?roadColors[other]:'none'} strokeWidth={active ? .32 : 0} pointerEvents="none"/>}
        </g>;
      }
  return <svg data-salt-lake-regional-map="true" role="group" aria-label="Interactive Salt Lake County road map" viewBox={saltLakeRegionalViewBox} className="slc-regional-svg" style={{width:`${zoom*100}%`,maxWidth:'none'}}>
    <rect {...region} fill="#e9efe8"/>
    <g aria-hidden="true" pointerEvents="none">
      {mappedLakes.filter(lake=>lake.name==='Great Salt Lake').map(lake=><path key={lake.name} d={lake.rings.map(ring=>ring.length?'M'+ring.map(p=>`${p.x},${p.y}`).join('L')+'Z':'').join(' ')} fill="#add3e4" fillRule="evenodd" stroke="#8db7c5" strokeWidth=".45"/>)}
      <rect {...saltLakeDetailArea} rx=".6" stroke="#809283" strokeWidth=".25" fill="#fffdf5" fillOpacity=".55" strokeDasharray="1.4 1"/>
    </g>
    <g aria-label="US-89 geographic reference (not a playable route)" pointerEvents="none">
      {us89Paths.map((path,i)=><polyline key={i} data-us89-reference="true" points={path.map(p=>`${p.x},${p.y}`).join(' ')} stroke="#a98672" strokeWidth=".4" strokeDasharray="1.2 .8" fill="none" opacity=".85"/>)}
      <g transform={`translate(${us89Label.x},${us89Label.y})`}><rect x="-3.3" y="-1.65" width="6.6" height="3.3" rx=".5" fill="#efe3d9" stroke="#a98672" strokeWidth=".25"/><text fontSize="1.65" textAnchor="middle" dominantBaseline="middle" fill="#805b43" fontWeight="700">US-89</text></g>
      <text x={region.x+2} y={region.y+region.height-1.3} fontSize="1.55" fontWeight="650" fill="#805b43">Dashed US-89 = reference, not a playable road</text>
    </g>
    <g aria-label="Real road centerlines">
      <g data-road-casings="true" pointerEvents="none">{regionalRoads.map((segment,i)=><polyline key={i} data-road-casing="true" points={segment.points.map(p=>`${p.x},${p.y}`).join(' ')} fill="none" stroke="#fffdf6" strokeWidth={roadStrokeWidth(segment,true)+.6} strokeLinejoin="round" strokeLinecap="round"/>)}</g>
      {regionalRoads.map((segment,i)=>{
        const points=segment.points.map(p=>`${p.x},${p.y}`).join(' '),width=roadStrokeWidth(segment,true);
        return <g key={`${segment.a}-${segment.b}-${i}`} data-regional-road={segment.road} data-road-from={segment.a} data-road-to={segment.b} pointerEvents="none">
          <polyline data-road-centerline="true" data-road-type={segment.road} data-road-from={segment.a} data-road-to={segment.b} points={points} fill="none" stroke={roadColors[segment.road]} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round"/>
        </g>;
      })}
      {interstateRouteMarkers.filter(m=>m.route!=='15'&&m.route!=='215'&&saltLakeRegionalIds.has(m.a)&&saltLakeRegionalIds.has(m.b)).map((m,i)=>{
        const a=spaces[m.a],b=spaces[m.b],x=(a.x+b.x)/2+m.offsetX*.5,y=(a.y+b.y)/2+m.offsetY*.5;
        return <g key={i} transform={`translate(${x},${y}) scale(.72)`} pointerEvents="none"><rect x="-3.3" y="-1.9" width="6.6" height="3.8" rx=".7" fill={roadColors.Freeway} stroke="#fff" strokeWidth=".27"/><text textAnchor="middle" dominantBaseline="middle" fontWeight="700" fontSize="1.9" fill="#fff">I-{m.route}</text></g>;
      })}
    </g>
    {/* These labels sit on verified UDOT centerlines, not generated
        endpoint midpoints that can drift onto the wrong highway. */}
    <g aria-label="Salt Lake interstate and Bangerter route shields" pointerEvents="none">
      {regionalHighwayShields.map(({key,ref,p,x,y,color})=>
        <g key={key} data-regional-interstate-shield={ref} data-road-anchor-x={p.x} data-road-anchor-y={p.y}>
          <line x1={p.x} y1={p.y} x2={x} y2={y} stroke={color} strokeWidth=".4"/>
          <g transform={`translate(${x},${y}) scale(${ref.startsWith("I-")?.72:1})`}><rect x="-3.9" y="-1.85" width="7.8" height="3.7" rx=".7" fill={color} stroke="#fff" strokeWidth=".27"/><text textAnchor="middle" dominantBaseline="middle" fontWeight="700" fontSize="1.8" fill="#fff">{ref}</text></g>
        </g>
      )}
    </g>
    <RoadRouteMarkerLayer visible regional/>
    <g aria-label="Playable travel spaces">
      {regionDots.filter(space=>!markerState(space.id).active&&(blackDotLocationIds.has(space.id)||homeBases.includes(space.id as typeof homeBases[number]))).map(renderDot)}
    </g>
    <g aria-label="Destination stars">
      {countyDestinations.map(({id,card,type})=>{
        const a=spaces[id],p=saltLakeRegionalPoint(id),{reachable,other,active}=markerState(id),name=cards.find(c=>c.id===card)?.name??a.name;
        return <g key={`${id}-${card}`} data-map-location={id} data-regional-location={id} data-move-target={reachable||other?id:undefined} role="button" tabIndex={0} aria-label={reachable?`Drive to ${name}`:other?`Switch road toward ${name}`:name} onClick={()=>markerAction(id,card)} onKeyDown={event=>keyAction(event,()=>markerAction(id,card))} style={{cursor:'pointer'}}>
          {Math.hypot(p.x-a.x,p.y-a.y)>.4&&<line x1={a.x} y1={a.y} x2={p.x} y2={p.y} stroke={destinationStarColorForType(type,card)} strokeWidth=".45" opacity=".8" pointerEvents="none"/>}
          <circle cx={p.x} cy={p.y} r={active?3.6:3.25} fill="transparent" pointerEvents="all"/>
          <g transform={`translate(${p.x},${p.y}) scale(.39)`} pointerEvents="none"><DestinationStar x={0} y={0} type={type} destinationId={card} moveAvailable={reachable} highlight={!reachable&&other?roadColors[other]:undefined}/></g>
          <title>{name}</title>
        </g>;
      })}
    </g>
    {/* Eligible movement/cone targets always stack above neighboring stars so
        clicking a crowded downtown road dot remains easy and unambiguous. */}
    <g aria-label="Available travel spaces">{regionDots.filter(space=>markerState(space.id).active).map(renderDot)}</g>
    <g pointerEvents="none" className="slc-regional-labels" aria-label="Local place names">
      {[...saltLakeRegionalLabels].map(([id,label])=><g key={id}>{Math.hypot(label.x-label.anchorX,label.y-label.anchorY)>4&&<line x1={label.anchorX} y1={label.anchorY} x2={label.x} y2={label.y} stroke={label.color??'#74867b'} strokeWidth=".2" opacity=".8"/>}<text x={label.x} y={label.y} fontSize={label.fontSize} fill={label.color??'#253e35'} textAnchor="middle" dominantBaseline="middle">{label.text}</text></g>)}
      <text x={region.x+2} y={region.y+3} fontSize="1.65" fill="#637d81" fontWeight="700">GREAT SALT LAKE</text>
    </g>
    <g pointerEvents="none" aria-label="Player cones and cars">
      {game?.players.flatMap((p,i)=>p.cones.filter(id=>saltLakeRegionalIds.has(id)).map(id=>{const {x,y}=saltLakeRegionalPoint(id);return <g key={`${i}-${id}`} transform={`translate(${x},${y})`}><circle r="1.65" fill="#d96132" stroke="#fffdf6" strokeWidth=".3"/><path d="M0-1.1 L.9 .9 H-.9Z" fill="#fff9ec"/></g>}))}
      {game?.players.flatMap((p,i)=>p.cones.filter(id=>id.includes('|')).map(id=>{const [a,b]=id.split('|');if(!spaces[a]||!spaces[b]||!saltLakeRegionalIds.has(a)&&!saltLakeRegionalIds.has(b))return null;const x=(spaces[a].x+spaces[b].x)/2,y=(spaces[a].y+spaces[b].y)/2;return <g key={`${i}-${id}`} transform={`translate(${x},${y})`}><circle r="1.65" fill="#d96132" stroke="#fffdf6" strokeWidth=".3"/><path d="M0-1.1 L.9 .9 H-.9Z" fill="#fff9ec"/></g>}))}
      {game?.players.map((p,i)=>{if(!saltLakeRegionalIds.has(p.pos))return null;const point=saltLakeRegionalPoint(p.pos),current=game.turn===i,offset=(i-(game.players.length-1)/2)*.8;return <g key={i} data-regional-driver={i} transform={`translate(${point.x+offset/zoom},${point.y}) scale(${playerCarScale(current,true,zoom)})`}><title>{p.name}: {spaces[p.pos].name}</title>{current&&<circle r="2.65" fill="#fffdf8" stroke={colors[i%colors.length]} strokeWidth=".38" opacity=".95"/>}<rect x="-1.1" y="-1.7" width="2.2" height="3.4" rx=".55" fill={colors[i%colors.length]} stroke="#fffdf8" strokeWidth=".35"/><rect x="-.65" y="-.75" width="1.3" height="1.2" rx=".2" fill="#fffdf8"/><path d="M-1.2-1V1 M1.2-1V1" stroke="#182823" strokeWidth=".35"/></g>})}
    </g>
    {highlightedLocations&&[...highlightedLocations].filter(id=>saltLakeRegionalIds.has(id)).map(id=>{const p=saltLakeRegionalPoint(id);return <ItineraryTargetRing key={id} id={id} x={p.x} y={p.y} regional/>})}
    <g pointerEvents="none">
      <text x={region.x+region.width-1.2} y={region.y+region.height-1.2} textAnchor="end" fontSize="1.25" fill="#597064">Real road geometry · OSM/OSRM, UGRC · not for navigation</text>
    </g>
  </svg>;
}

export function SaltLakePortal({open,game,moves,alternateMoves}:Pick<Props,'game'|'moves'|'alternateMoves'>&{open:()=>void}){
  const center={x:saltLakeDetailArea.x+saltLakeDetailArea.width/2,y:saltLakeDetailArea.y+saltLakeDetailArea.height/2};
  const driverHere=!!game&&saltLakePortalContainsLocation(game.players[game.turn]?.pos??'');
  const moveHere=[...moves,...alternateMoves].some(edge=>saltLakePortalContainsLocation(edge.to));
  const status=driverHere?'Active driver here':moveHere?'Move available here':'Click to open map';
  return <g data-slc-square="true" role="button" tabIndex={0} aria-label={`Open Salt Lake County map. ${status}`} onClick={open} onKeyDown={event=>keyAction(event,open)} className="slc-portal" style={{cursor:'zoom-in'}}>
    <rect {...saltLakeDetailArea} rx="2.5" fill="#f8faf3" stroke={driverHere||moveHere?'#d85f3c':'#52745f'} strokeWidth={driverHere||moveHere?2.2:1.25}/>
    <rect x={saltLakeDetailArea.x+3} y={saltLakeDetailArea.y+3} width={saltLakeDetailArea.width-6} height={saltLakeDetailArea.height-6} rx="1.5" fill="none" stroke="#a3b8a5" strokeDasharray="3 2" pointerEvents="none"/>
    <text x={center.x} y={center.y-5} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#254f3b" pointerEvents="none">Salt Lake</text>
    <text x={center.x} y={center.y+7} textAnchor="middle" fontSize="5.5" fontWeight="700" fill={driverHere||moveHere?'#b84d28':'#52745f'} pointerEvents="none">{status}</text>
    <path d={`M${center.x-5} ${center.y+13}h10v8h-10z M${center.x-3} ${center.y+19}l6-6 M${center.x} ${center.y+13}h3v3`} fill="none" stroke="#52745f" strokeWidth="1" strokeLinecap="round" pointerEvents="none"/>
  </g>;
}
