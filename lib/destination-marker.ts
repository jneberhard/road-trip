// Visual categories only. These do not alter destination card difficulty,
// movement cost, trivia, cone eligibility or road color.
export const destinationStarRadius = 8;
export const destinationStarColor = '#7737b6';
export const educationDestinationStarColor = '#ffd529';
export const stateParkDestinationStarColor = '#d44444';
// Park cards and named stops within Utah State Parks' system.
// Bear Lake, This Is the Place, Antelope Island, Camp Floyd, Scofield,
// Soldier Hollow (Wasatch Mountain), Starvation, Yuba, Snow Canyon,
// Coral Pink Sand Dunes, Goosenecks, Goblin Valley, Dead Horse Point,
// Edge of the Cedars, Fremont Indian. https://stateparks.utah.gov/parks/
export const stateParkDestinationIds = new Set([10,14,15,16,20,24,27,30,53,60,64,69,70,71,72]);
export function destinationStarColorForType(type?:string,destinationId?:number){
  if(type==='education')return educationDestinationStarColor;
  if(type==='state-park'||(destinationId!==undefined&&stateParkDestinationIds.has(destinationId)))return stateParkDestinationStarColor;
  return destinationStarColor;
}
