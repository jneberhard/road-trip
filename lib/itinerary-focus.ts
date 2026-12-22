import {destinationHubs,neighbors,spaces} from './game';

// A card can have more than one valid stop (e.g. the two Grand Canyon rims).
// Center the map on the one closest by actual playable graph distance, not
// straight-line distance across an impassable canyon or lake.
export function itineraryFocus(cardId:number,from?:string){
  const locations=destinationHubs(cardId).filter(id=>!!spaces[id]);
  if(!locations.length)return null;
  if(!from||!spaces[from]||locations.length===1)return {locations,focus:locations[0]};
  const wanted=new Set(locations),queue=[from],seen=new Set(queue);
  for(const id of queue){
    if(wanted.has(id))return {locations,focus:id};
    for(const edge of neighbors(id))if(!seen.has(edge.to)){seen.add(edge.to);queue.push(edge.to);}
  }
  return {locations,focus:locations[0]};
}
