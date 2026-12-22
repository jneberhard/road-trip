import {memo} from 'react';
import {mountainShapes,projectRoadPoint} from '../lib/game';
import {hiddenTerrainLabels} from '../lib/map-display';
import mountainRanges from '../lib/utah-mountain-ranges.json';
import canyonFeatures from '../lib/canyon-features.json';
import coloradoRiver from '../lib/colorado-river.json';

type Point={x:number;y:number};
const pointInRing=(point:Point,ring:Point[])=>{
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[i],b=ring[j];
    if((a.y>point.y)!==(b.y>point.y)&&point.x<(b.x-a.x)*(point.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
  }
  return inside;
};

// Small shaded peaks stay upright on the map while their positions follow
// each real mapped ridge. The illustration is schematic, not a contour map.
function MountainPeak({x,y,size,snow=false}:Point&{size:number;snow?:boolean}){
  return <g transform={`translate(${x},${y}) scale(${size/20})`}>
    <path d="M-12 8 -3-6 0-3 7-11 15 8Z" fill="#c9cdb8" stroke="#9ca38a" strokeWidth=".75" strokeLinejoin="round"/>
    <path d="M-10 8 -1-11 11 8Z" fill="#b6bfaa" stroke="#879984" strokeWidth=".85" strokeLinejoin="round"/>
    <path d="M-1-11 3 8H11Z" fill="#8b9b86" opacity=".7"/>
    <path d="M-1-11 -4-5 -1-6 1-4 3-6Z" fill={snow?"#f2f0e5":"#dce0ce"}/>
    <path d="M-3-6 -6 0 -2-2M7-11 9-5 6-6" fill="none" stroke="#e5e8da" strokeWidth=".8" strokeLinecap="round"/>
  </g>;
}
function rangePeaks(points:Point[],fallback:Point) {
  const minX=Math.min(...points.map(p=>p.x)),maxX=Math.max(...points.map(p=>p.x));
  const minY=Math.min(...points.map(p=>p.y)),maxY=Math.max(...points.map(p=>p.y));
  const peaks:Point[]=[];
  for(let y=minY+9;y<maxY;y+=21)for(let x=minX+9+(Math.round(y)%2)*5;x<maxX;x+=23){
    if(pointInRing({x,y},points))peaks.push({x,y});
  }
  return peaks.length?peaks:[fallback];
}
function CanyonSymbol({feature}:{feature:(typeof canyonFeatures)[number]}){
  const {x,y}=projectRoadPoint(feature.center as [number,number]);
  const scaleX=feature.length/30,scaleY=feature.width/12;
  return <g data-terrain-kind="canyon" data-terrain-name={feature.name} transform={`translate(${x},${y}) rotate(${feature.angle}) scale(${scaleX},${scaleY})`} opacity=".78">
    <title>{`${feature.name} · stylized canyon relief`}</title>
    {feature.kind==='amphitheater'?<>
      <path d="M-14-8Q-5-2 0 8Q5-2 14-8L10-10Q0-6-10-10Z" fill="#d6ad8a" stroke="#b78765" strokeWidth=".85"/>
      <path d="M-11-7Q0-1 0 5Q4-2 11-7M-8-7Q0-3 0 1Q3-3 8-7" fill="none" stroke="#a57454" strokeWidth="1.1" strokeLinecap="round"/>
      <path d="M-12-6 -8-3 -5-4 -1 5 2 1 5 3 11-6" fill="none" stroke="#e4c7a8" strokeWidth="1.3"/>
    </>:<>
      <path d="M-17-7 -12-9 -6-5 1-9 8-5 16-7 18-2 12 2 6 0 1 4 -5 1 -12 5 -17 2Z" fill="#e5c5a9" stroke="#bf916d" strokeWidth=".65" strokeLinejoin="round"/>
      <path d="M-17 4 -12 1 -5 4 1-1 7 3 13-1 17 2 15 8 8 10 2 6 -5 10 -12 6 -17 9Z" fill="#c99574" stroke="#b58060" strokeWidth=".7" strokeLinejoin="round"/>
      <path d="M-16-1 -11-3 -6 0 1-4 7 0 13-3 17-1" fill="none" stroke="#a56a4b" strokeWidth={feature.kind==='slot'?2.7:1.9} strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M-14-5 -10-7 -5-3 1-7 7-3 14-5M-14 7 -9 4 -4 7 2 3 8 7 14 4" fill="none" stroke="#f0d9b9" strokeWidth=".95" strokeLinecap="round"/>
    </>}
  </g>;
}
// The Colorado River enters Marble Canyon below Glen Canyon Dam and follows
// the Grand Canyon west to Lake Mead. The NPS defines the Grand Canyon reach
// from Lees Ferry to the Grand Wash Cliffs (277 river miles); its lower part
// is often flooded by Lake Mead. Use the same mapped USGS/NLDI river line as
// the blue water layer, rather than drawing a fabricated straight canyon.
// https://www.nps.gov/grca/faqs.htm
const sameCoordinate=(a:number[],b:number[])=>a[0]===b[0]&&a[1]===b[1];
const canyonStart=coloradoRiver.coordinates.findIndex(point=>sameCoordinate(point,coloradoRiver.anchors.glenCanyonDam));
const canyonEnd=coloradoRiver.coordinates.findIndex(point=>sameCoordinate(point,coloradoRiver.anchors.lakeMeadEntrance));
if(canyonStart<0||canyonEnd<=canyonStart)throw new Error('Colorado canyon reach missing geographic anchors');
export const grandCanyonReliefPoints=coloradoRiver.coordinates.slice(canyonStart,canyonEnd+1).map(point=>projectRoadPoint(point as [number,number]));
const canyonRibbonPath=grandCanyonReliefPoints.map((p,i)=>`${i===0?'M':'L'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
function canyonBankSites(points:Point[]) {
  // Sample the meandering real river at regular arc distances. Suppress
  // graphics that would crowd nearby bends or another cross-section at the
  // statewide scale. Local tangents make strata follow the direction of flow.
  const cumulative=[0];
  for(let i=1;i<points.length;i++)cumulative.push(cumulative.at(-1)!+Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y));
  const end=cumulative.at(-1)!;
  const sample=(distance:number)=>{
    const d=Math.max(0,Math.min(end,distance)),i=cumulative.findIndex(n=>n>=d);
    if(i<=0)return points[0];
    const a=points[i-1],b=points[i],t=(d-cumulative[i-1])/(cumulative[i]-cumulative[i-1]||1);
    return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
  };
  const sites:(Point&{angle:number})[]=[];
  for(let distance=26;distance<end-27;distance+=45){
    const point=sample(distance),before=sample(distance-8),after=sample(distance+8);
    if(sites.some(site=>Math.hypot(site.x-point.x,site.y-point.y)<29))continue;
    sites.push({...point,angle:Math.atan2(after.y-before.y,after.x-before.x)*180/Math.PI});
  }
  return sites;
}
export const grandCanyonBankSites=canyonBankSites(grandCanyonReliefPoints);
function GrandCanyonRelief(){
  return <g data-terrain-kind="canyon" data-terrain-name="Grand Canyon" data-grand-canyon-relief="true">
    <title>Marble Canyon and Grand Canyon · layered canyon relief following the mapped Colorado River from Glen Canyon Dam to Lake Mead</title>
    <g data-grand-canyon-ribbon="true" fill="none" strokeLinejoin="round" strokeLinecap="butt">
      <path d={canyonRibbonPath} stroke="#debc9b" strokeWidth="24" opacity=".55"/>
      <path d={canyonRibbonPath} stroke="#c99a76" strokeWidth="17" opacity=".50"/>
      <path d={canyonRibbonPath} stroke="#e8c9a7" strokeWidth="10" opacity=".85"/>
      <path d={canyonRibbonPath} stroke="#b77f5d" strokeWidth="5" opacity=".34"/>
    </g>
    {grandCanyonBankSites.map((site,i)=><g key={i} data-grand-canyon-bank="true" transform={`translate(${site.x.toFixed(2)},${site.y.toFixed(2)}) rotate(${site.angle.toFixed(1)})`} opacity=".74">
      {/* Paired stepped sandstone bands on both banks. Leave the central
          channel clear for the real blue river stroke drawn above the relief. */}
      <path d="M-11-8 -8-13 -3-11 2-15 7-12 12-13 13-6 7-7 2-5 -4-7 -8-5Z" fill="#d2a282" stroke="#ae7958" strokeWidth=".65" strokeLinejoin="round"/>
      <path d="M-11 8 -8 13 -3 11 2 15 7 12 12 13 13 6 7 7 2 5 -4 7 -8 5Z" fill="#d9af8d" stroke="#b88662" strokeWidth=".65" strokeLinejoin="round"/>
      <path d="M-9-9 -5-11 -1-8 3-12 8-9 11-10M-9 9 -5 11 -1 8 3 12 8 9 11 10" fill="none" stroke="#f1d9ba" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M-9-6 -5-8 0-6 4-8 10-6M-9 6 -5 8 0 6 4 8 10 6" fill="none" stroke="#966646" strokeWidth=".85" strokeLinecap="round"/>
    </g>)}
  </g>;
}
export const TerrainRelief=memo(function TerrainRelief(){
  return <g aria-label="Stylized relief of actual mountain ranges and canyons" pointerEvents="none">
    {mountainShapes.map(shape=><g key={shape.name} data-terrain-kind="mountain" data-terrain-name={shape.name}>
      <title>{`${shape.name} · generalized mountain relief`}</title>
      <polygon points={shape.points.map(p=>`${p.x},${p.y}`).join(' ')} fill="#dbe0d3" opacity=".48"/>
      {rangePeaks(shape.points,shape.label).map((point,index)=><MountainPeak key={index} {...point} size={16+(index%4)*1.6} snow={shape.name==='Uinta Mountains'||shape.name==='Wasatch Range'}/>)}
      {!hiddenTerrainLabels.has(shape.name)&&<text x={shape.label.x} y={shape.label.y+28} textAnchor="middle" className="geography terrain-label">{shape.name.toUpperCase()}</text>}
    </g>)}
    {mountainRanges.map(range=>{
      const a=projectRoadPoint(range.ridge[0] as [number,number]),b=projectRoadPoint(range.ridge[1] as [number,number]);
      const count=Math.max(1,Math.min(7,Math.round(Math.hypot(b.x-a.x,b.y-a.y)/19)));
      return <g key={range.name} data-terrain-kind="mountain" data-terrain-name={range.name}>
        <title>{`${range.name} · USGS mapped range, generalized relief`}</title>
        {Array.from({length:count},(_,index)=>{
          const t=(index+.5)/count;
          return <MountainPeak key={index} x={a.x+(b.x-a.x)*t} y={a.y+(b.y-a.y)*t} size={15+(index%3)*2} snow={['La Sal Mountains','Henry Mountains','Abajo Mountains','Oquirrh Mountains'].includes(range.name)}/>;
        })}
      </g>;
    })}
    {canyonFeatures.map(feature=>feature.id==='grand-canyon'?<GrandCanyonRelief key={feature.id}/>:<CanyonSymbol key={feature.id} feature={feature}/>)}
  </g>;
});
