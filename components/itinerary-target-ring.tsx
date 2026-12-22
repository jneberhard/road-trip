// Indicates an itinerary goal independently of the normal move/road-change
// color rings. A target remains a purple destination star, not a move.
export function ItineraryTargetRing({id,x,y,regional=false}:{id:string;x:number;y:number;regional?:boolean}){
  const radius=regional?4.75:12.3,stroke=regional ? .65 : 1.7;
  return <g data-itinerary-highlight={id} aria-hidden="true" pointerEvents="none">
    <circle cx={x} cy={y} r={radius} fill="none" stroke="#fffdf6" strokeWidth={stroke*2.1}/>
    <circle cx={x} cy={y} r={radius} fill="none" stroke="#ca8500" strokeWidth={stroke} strokeDasharray={regional?'1 .65':'3 2'}/>
    <circle cx={x} cy={y} r={radius+stroke*1.4} fill="none" stroke="#ca8500" strokeWidth={stroke*.45} opacity=".85"/>
  </g>;
}
