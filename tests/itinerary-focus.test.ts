import assert from 'node:assert/strict';
import {destinationHubs,spaces} from '../lib/game';
import {itineraryFocus} from '../lib/itinerary-focus';

const temple=itineraryFocus(13,'salt-lake-city');
assert.deepEqual(temple,{locations:['temple-square'],focus:'temple-square'});
const canyonHubs=destinationHubs(41);
assert.equal(canyonHubs.length,2);
for(const hub of canyonHubs){
 assert.ok(spaces[hub]);
 const target=itineraryFocus(41,hub);
 assert.deepEqual(target?.locations,canyonHubs);
 assert.equal(target?.focus,hub);
}
assert.equal(itineraryFocus(9999,'salt-lake-city'),null);
console.log('Passed: single-stop itinerary focus, all Grand Canyon hubs and closest graph endpoint, invalid card safety.');
