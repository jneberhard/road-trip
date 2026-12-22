// The star is presentation only: its containing map group retains the original
// location ID and hit target, so every destination remains a single road space.
export const destinationStarColor = '#7737b6';

const starPoints = Array.from({length: 10}, (_, index) => {
  const angle = index * Math.PI / 5 - Math.PI / 2;
  const radius = index % 2 === 0 ? 4.2 : 1.85;
  return `${(Math.cos(angle) * radius).toFixed(3)},${(Math.sin(angle) * radius).toFixed(3)}`;
}).join(' ');

export function DestinationStar({x, y, highlight, home = false}: {
  x: number;
  y: number;
  highlight?: string;
  home?: boolean;
}) {
  return <g transform={`translate(${x},${y})`} pointerEvents="none">
    {highlight && <circle r="5.5" fill="#fffef5" stroke={highlight} strokeWidth="1.5"/>}
    <polygon data-destination-star="true" points={starPoints} fill={destinationStarColor}
      stroke={home ? '#713e27' : '#fffef5'} strokeWidth={home ? .9 : .6} strokeLinejoin="round"/>
  </g>;
}

export function DestinationLegendIcon() {
  return <svg aria-hidden="true" width="15" height="15" viewBox="-5 -5 10 10">
    <DestinationStar x={0} y={0}/>
  </svg>;
}
