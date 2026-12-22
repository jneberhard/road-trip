import assert from 'node:assert/strict';
import {spaces,neighbors,displayJunctionIds,boardJunctionIds} from '../lib/game';
import {placedMapLabels,resolveMapLabelPosition,blackDotLocationIds,numberedBlackDots,roadDotPosition} from '../lib/map-display';
const lehi=placedMapLabels.find(l=>l.id==='lehi')!;
assert.equal(lehi.anchorX,roadDotPosition("lehi").x);assert.equal(lehi.anchorY,roadDotPosition("lehi").y);
assert.ok(Math.hypot(lehi.x-lehi.anchorX,lehi.y-lehi.anchorY)<=21);
assert.deepEqual(resolveMapLabelPosition(lehi,{x:lehi.anchorX+55,y:lehi.anchorY+50}),{x:lehi.x,y:lehi.y});
assert.ok(boardJunctionIds.has('spanish-fork')&&!displayJunctionIds.has('spanish-fork'));
for(const id of ['junction-i15-us6','junction-us6-spanish-fork']){
 assert.ok(boardJunctionIds.has(id));
 assert.equal(neighbors(id).length,3);
 assert.ok(blackDotLocationIds.has(id));
 assert.ok(!displayJunctionIds.has(id));
}
console.log('Passed: Lehi label nearby; Spanish Fork has round markers while both real access nodes stay playable.');

assert.equal(numberedBlackDots.get('hub:myton')?.number,56);
assert.equal(neighbors('myton').length,2);
assert.ok(!displayJunctionIds.has('myton'));
assert.ok(!displayJunctionIds.has('junction-us40-myton'),'Adjacent highway split should not obscure dot 56 with a diamond');
assert.ok(!spaces['junction-us40-myton'],'The overlapping highway access has been merged into dot 56');

for(const [id,number] of [['price-scofield-2',245],['price-nine-mile-canyon-1',347]] as const){
 assert.equal(numberedBlackDots.get('space:'+id)?.number,number);
 assert.ok(neighbors(id).length>=3,'Real branching gameplay stays intact');
 assert.ok(boardJunctionIds.has(id)&&!displayJunctionIds.has(id),'Requested circle display only');
}

const fairfield=placedMapLabels.find(l=>l.id==='fairfield')!;
assert.equal(fairfield.anchorX,spaces['camp-floyd'].x);assert.equal(fairfield.anchorY,spaces['camp-floyd'].y);
assert.ok(Math.hypot(fairfield.x-fairfield.anchorX,fairfield.y-fairfield.anchorY)<=21);
assert.deepEqual(resolveMapLabelPosition(fairfield,{x:fairfield.anchorX+48,y:fairfield.anchorY+48}),{x:fairfield.x,y:fairfield.y});

assert.equal(numberedBlackDots.get('space:spanish-fork-nephi-1')?.number,116);
assert.ok(!displayJunctionIds.has('spanish-fork-nephi-1'));
assert.ok(boardJunctionIds.has('spanish-fork-nephi-1'));
assert.ok(boardJunctionIds.has('nephi')&&boardJunctionIds.has('spanish-fork'));
assert.equal(displayJunctionIds.size,0,'All road junctions render round');

for(const id of ['junction-i15-i70']){
 assert.ok(boardJunctionIds.has(id));
 assert.ok(!displayJunctionIds.has(id));
 assert.ok(neighbors(id).length>=3);
}

assert.equal(numberedBlackDots.get('space:junction-us89-sr20')?.number,556);
assert.ok(boardJunctionIds.has('junction-us89-sr20')&&!displayJunctionIds.has('junction-us89-sr20'));
assert.equal(neighbors('junction-us89-sr20').length,3);

assert.equal(numberedBlackDots.get('space:junction-us89-sr12')?.number,555);
assert.ok(boardJunctionIds.has('junction-us89-sr12')&&!displayJunctionIds.has('junction-us89-sr12'));
assert.ok(!displayJunctionIds.has('parowan'));

assert.equal(numberedBlackDots.get('hub:hurricane')?.number,52);
assert.ok(boardJunctionIds.has('interstate-access-hurricane--hurricane-enterprise-1--1')&&!displayJunctionIds.has('hurricane'));

assert.equal(numberedBlackDots.get('space:junction-us89-hancock')?.number,557);
assert.ok(boardJunctionIds.has('junction-us89-hancock')&&!displayJunctionIds.has('junction-us89-hancock'));

assert.equal(numberedBlackDots.get('space:junction-us89-house-rock')?.number,558);
assert.ok(boardJunctionIds.has('junction-us89-house-rock')&&!displayJunctionIds.has('junction-us89-house-rock'));

assert.equal(numberedBlackDots.get('hub:enterprise')?.number,53);
assert.ok(boardJunctionIds.has('enterprise')&&!displayJunctionIds.has('enterprise'));

assert.equal(numberedBlackDots.get('hub:delta')?.number,7);
assert.ok(boardJunctionIds.has('delta')&&!displayJunctionIds.has('delta'));
