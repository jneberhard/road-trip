import {regionalVerifiedRouteMarkers,statewideVerifiedRouteMarkers} from '../lib/verified-route-markers';

/** Route shields are geographic annotations only; they never create a road,
 * destination, clickable target or movement space. Keep below star/dot layers. */
export function RoadRouteMarkerLayer({visible,regional=false}:{visible:boolean;regional?:boolean}){
  if(!visible)return null;
  const markers=regional?regionalVerifiedRouteMarkers:statewideVerifiedRouteMarkers;
  return <g aria-label="Verified road route markers" data-road-route-marker-layer={regional?'regional':'statewide'} pointerEvents="none">
    {markers.map(marker=>{
      const {id,label,kind,anchor,position,scale,width,height,segment,routeId}=marker;
      const color=kind==='US'?'#d44444':'#27834d',w=width/scale,h=height/scale,left=-w/2,right=w/2,top=-h/2,bottom=h/2;
      return <g key={id} data-verified-route-marker={label} data-marker-road={segment.road}
        data-road-from={segment.a} data-road-to={segment.b} data-route-source-id={routeId}>
        <line x1={anchor.x} y1={anchor.y} x2={position.x} y2={position.y} stroke={color} strokeWidth={.65*scale} opacity=".80"/>
        <g transform={`translate(${position.x},${position.y}) scale(${scale})`} pointerEvents="none">
          {kind==='US'
            ?<path d={`M${left+.6} ${top}Q${left} ${top} ${left} ${top+.9}L${left} ${bottom-1.5}Q0 ${bottom+1.4} ${right} ${bottom-1.5}L${right} ${top+.9}Q${right} ${top} ${right-.6} ${top}Z`}
              fill="#fffdf7" stroke={color} strokeWidth=".8" strokeLinejoin="round"/>
            :<rect x={left} y={top} width={w} height={h} rx="1.3" fill="#f3f8ee" stroke={color} strokeWidth=".8"/>}
          <text x="0" y={kind==='US'?-.2:0} dominantBaseline="central" textAnchor="middle" fontSize="4.1" fontWeight="800" fontFamily="Arial, sans-serif" letterSpacing=".05" fill={color}>{label}</text>
          <title>{`${label} · verified road reference`}</title>
        </g>
      </g>;
    })}
  </g>;
}
