import {memo} from 'react';
import {mappedLakes,sevierLakeShape,riverShapes} from '../lib/game';
import {lakeLabelPositions} from '../lib/map-water';

export const MapLakePolygons=memo(function MapLakePolygons() {
  const lakes=[...mappedLakes,{name:'Sevier Lake',rings:[sevierLakeShape]}];
  return <g aria-label="Lakes and reservoirs" pointerEvents="none">
    {lakes.map(lake=><g key={lake.name} data-lake={lake.name}>
      <title>{lake.name==='Sevier Lake'?'Sevier Lake · intermittent terminal playa; mapped lakebed':lake.name==='Great Salt Lake'?'Great Salt Lake · mapped historical average shoreline; water level varies':`${lake.name} · generalized mapped shoreline`}</title>
      <path d={lake.rings.map(ring=>ring.length?'M'+ring.map(point=>`${point.x},${point.y}`).join('L')+'Z':'').join(' ')}
        fill={lake.name==='Sevier Lake'?'#d8e0df':'#a9d2dd'} fillRule="evenodd" stroke={lake.name==='Sevier Lake'?'#9eacad':'#6ca8b9'} strokeWidth=".9" strokeLinejoin="round" opacity="1"/>
    </g>)}
  </g>;
});

export const MapLakeLabels=memo(function MapLakeLabels(){
  return <g pointerEvents="none">
    {lakeLabelPositions.map(lake=><text key={lake.name} data-lake-label={lake.name} x={lake.x} y={lake.y}
      textAnchor="middle" dominantBaseline="middle" className="geography lake-label">
      <title>{lake.name}</title>
      {lake.words.map((line,index)=><tspan key={line} x={lake.x} dy={index===0?-(lake.words.length-1)*3.5:7}>{line}</tspan>)}
    </text>)}
  </g>;
});

// Draw centerlines beneath the lake polygons so mapped reservoir flow paths
// do not appear as a separate stripe of water across the reservoir surface.
export const MapRiverLines=memo(function MapRiverLines(){
  return <g aria-label="Rivers" pointerEvents="none">
    {riverShapes.map(river=><polyline data-river={river.name} key={river.name}
      points={river.points.map(point=>`${point.x},${point.y}`).join(' ')}
      fill="none" stroke="#4f9baa" strokeWidth={river.name==='Colorado River'?1.65:1.15} strokeLinecap="round" strokeLinejoin="round" opacity=".88">
      <title>{`${river.name} · generalized mapped river course`}</title>
    </polyline>)}
  </g>;
});
