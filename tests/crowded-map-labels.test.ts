import assert from 'node:assert/strict';
import {spaces,neighbors,displayJunctionIds,boardJunctionIds} from '../lib/game';
import {placedMapLabels,resolveMapLabelPosition,blackDotLocationIds} from '../lib/map-display';
const lehi=placedMapLabels.find(l=>l.id==='lehi')!;
assert.equal(lehi.anchorX,spaces.lehi.x);assert.equal(lehi.anchorY,spaces.lehi.y);
assert.ok(Math.hypot(lehi.x-lehi.anchorX,lehi.y-lehi.anchorY)<=21);
assert.deepEqual(resolveMapLabelPosition(lehi,{x:lehi.anchorX+55,y:lehi.anchorY+50}),{x:lehi.x,y:lehi.y});
assert.ok(displayJunctionIds.has('spanish-fork'));
for(const id of ['junction-i15-us6','junction-us6-spanish-fork']){
 assert.ok(boardJunctionIds.has(id));
 assert.equal(neighbors(id).length,3);
 assert.ok(blackDotLocationIds.has(id));
 assert.ok(!displayJunctionIds.has(id));
}
console.log('Passed: Lehi label nearby; Spanish Fork shows one diamond while both real access nodes stay playable.');
