import {memo} from 'react';
import {mappedLakes,sevierLakeShape} from '../lib/game';
import {lakeLabelPositions} from '../lib/map-water';

export const MapLakePolygons=memo(function MapLakePolygons() {
  const lakes=[...mappedLakes,{name:'Sevier Lake',rings:[sevierLakeShape]}];
  return <g aria-label="Lakes and reservoirs" pointerEvents="none">
    {lakes.map(lake=><g key={lake.name} data-lake={lake.name}>
      <title>{`${lake.name} · generalized mapped shoreline`}</title>
      <path d={lake.rings.map(ring=>ring.length?'M'+ring.map(point=>`${point.x},${point.y}`).join('L')+'Z':'').join(' ')}
        fill="#a9d2dd" fillRule="evenodd" stroke="#6ca8b9" strokeWidth=".9" strokeLinejoin="round" opacity=".95"/>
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
