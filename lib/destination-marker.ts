// Visual categories only. These do not alter destination card difficulty,
// movement cost, trivia, cone eligibility or road color.
export const destinationStarRadius = 7.2;
export const destinationStarColor = '#7737b6';
export const educationDestinationStarColor = '#ffd529';
export const stateParkDestinationStarColor = '#d44444';
export const nationalParkDestinationStarColor = '#27834d';
// Park cards and named stops within Utah State Parks' system.
// Bear Lake, This Is the Place, Antelope Island, Camp Floyd, Scofield,
// Soldier Hollow (Wasatch Mountain), Starvation, Yuba, Snow Canyon,
// Coral Pink Sand Dunes, Goosenecks, Goblin Valley, Dead Horse Point,
// Edge of the Cedars, Fremont Indian. https://stateparks.utah.gov/parks/
export const stateParkDestinationIds = new Set([10,14,15,16,20,24,27,30,53,60,64,69,70,71,72]);
// National parks and named national monuments represented by destination
// cards. Includes Capitol Reef and Timpanogos Cave even without NP/NM in
// the card title. Historic sites and tribal parks keep their own color.
export const nationalParkDestinationIds = new Set([8,35,36,37,38,39,40,41,42,43,44,45,52,61,62,63]);
export function destinationStarColorForType(type?:string,destinationId?:number){
  if(type==='education')return educationDestinationStarColor;
  if(type==='state-park'||(destinationId!==undefined&&stateParkDestinationIds.has(destinationId)))return stateParkDestinationStarColor;
  if(type==='national-site'||(destinationId!==undefined&&nationalParkDestinationIds.has(destinationId)))return nationalParkDestinationStarColor;
  return destinationStarColor;
}
