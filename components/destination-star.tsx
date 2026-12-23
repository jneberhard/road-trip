// The star is presentation only: its containing map group retains the original
// location ID and hit target, so every destination remains a single road space.
import {availableMoveColor,availableMoveOutline} from '../lib/map-display';
import {destinationStarColor,destinationStarRadius,destinationStarColorForType} from '../lib/destination-marker';
export {destinationStarColor,destinationStarColorForType};

const starPoints = Array.from({length: 10}, (_, index) => {
  const angle = index * Math.PI / 5 - Math.PI / 2;
  const radius = index % 2 === 0 ? destinationStarRadius : destinationStarRadius * .44;
  return `${(Math.cos(angle) * radius).toFixed(3)},${(Math.sin(angle) * radius).toFixed(3)}`;
}).join(' ');

export function DestinationStar({x, y, highlight, home = false, type, destinationId, moveAvailable=false}: {
  x: number;
  y: number;
  highlight?: string;
  moveAvailable?: boolean;
  home?: boolean;
  type?: string;
  destinationId?: number;
}) {
  return <g transform={`translate(${x},${y})`} pointerEvents="none">
    {highlight && <circle r={destinationStarRadius+1.2} fill="#fffef5" stroke={highlight} strokeWidth="1.5"/>}
    <polygon data-destination-star="true" points={starPoints} fill={destinationStarColorForType(type,destinationId)}
      stroke={type === 'education' ? '#76550a' : home ? '#713e27' : '#fffef5'} strokeWidth={home ? .9 : .6} strokeLinejoin="round"/>
    {moveAvailable&&<circle data-move-dot="true" data-star-move-dot="true" cx={0} cy={0} r={3.6} fill={availableMoveColor} stroke={availableMoveOutline} strokeWidth={.55}/>}
  </g>;
}

export function DestinationLegendIcon({type}:{type?:string}={}) {
  return <svg aria-hidden="true" width="15" height="15" viewBox="-10 -10 20 20">
    <DestinationStar x={0} y={0} type={type}/>
  </svg>;
}
