import assert from 'node:assert/strict';
import {
 allowed, beginRoadChange, cancelScenario, confirmRoadChange, createGame, discardHeldCard,
 endTurn, hydrateGame, keepCardPrivate, move, moveTo, neighbors, playChangeRoadCard, resolveScenario,
 roll, showCardToPlayer, type Game,
} from '../lib/game';
const junction='junction-crescent';
const freeway=neighbors(junction).find(e=>e.road==='Freeway')!;
const highway=neighbors(junction).find(e=>e.road==='Highway')!;
function setup(card:string,travel=false){
 const g=createGame(2,0);
 const p=g.players[0];
 p.road='Freeway';p.pos=travel?freeway.to:junction;p.cards=[1];p.visited=[];p.cones=[];
 g.players[1].cones=[];g.scenarioDeck=[card];g.scenarioDiscard=[];g.phase='roll';
 roll(g,4);
 if(travel)moveTo(g,junction);
 assert.equal(g.movedThisTurn,travel);
 beginRoadChange(g,highway.to,'Highway');confirmRoadChange(g,true);
 assert.equal(g.turn,0,'Resolve against the current driver, never the next driver');
 assert.equal(g.pendingScenario,card);assert.equal(g.scenarioDeck.length,0);
 assert.equal(p.roadCardDue,false);assert.equal(p.reservedRoadCard,undefined);
 assert.equal(g.cardDrawReturnPhase,travel?'end':'move');
 return g;
}
// A change on space #1 (already at the junction) uses the existing roll.
{
 const g=setup('road-bonus-1');assert.equal(g.phase,'event');assert.equal(g.left,4);
 assert.throws(()=>roll(g,4));assert.throws(()=>move(g,highway.to));
 resolveScenario(g,undefined);assert.equal(g.turn,0);assert.equal(g.phase,'move');assert.equal(g.left,6);
 assert.equal(g.players[0].road,'Highway');assert.ok(allowed(g).some(e=>e.to===highway.to));
 move(g,highway.to);assert.equal(g.left,5);assert.equal(g.movedThisTurn,true);
}
// After driving to a junction, reveal before the other driver's turn. Bonus
// belongs to the drawing driver, never the next player.
{
 const g=setup('road-bonus-1',true);assert.equal(g.left,3);resolveScenario(g,undefined);
 assert.equal(g.turn,1);assert.equal(g.phase,'roll');assert.equal(g.players[0].nextRollBonus,2);
 roll(g,4);assert.equal(g.left,4);endTurn(g);roll(g,4);
 assert.equal(g.turn,0);assert.equal(g.left,6);assert.equal(g.movedThisTurn,false);
 assert.equal(g.players[0].nextRollBonus,0);assert.ok(allowed(g).some(e=>e.to===highway.to));
}
// Relocation is immediate for the drawing player and its friend; the next
// departure is free regardless of road color.
for(const traveled of [false,true]){
 const g=setup('rafting',traveled);resolveScenario(g,undefined);
 assert.equal(g.players[0].pos,'moab');assert.equal(g.players[1].pos,'moab');
 assert.equal(g.players[0].road,null);assert.equal(g.players[1].road,null);
 assert.equal(g.turn,traveled?1:0);assert.equal(g.phase,traveled?'roll':'move');
}
// A card can itself end the turn even when drawn at the opening junction.
{
 const g=setup('flat-tire');resolveScenario(g,undefined);assert.equal(g.turn,1);assert.equal(g.phase,'roll');
}
// Private hold, sharing, hand limit, and cancellation follow the same rule.
for(const traveled of [false,true]){
 let g=setup('construction-pass-1',traveled);
 assert.equal(g.phase,'card-reveal');keepCardPrivate(g,'construction-pass-1');assert.equal(g.turn,traveled?1:0);assert.equal(g.phase,traveled?'roll':'move');
 g=setup('construction-pass-1',traveled);showCardToPlayer(g,'construction-pass-1',1);assert.equal(g.turn,traveled?1:0);assert.equal(g.cardReveals[0].recipientSeat,1);
 g=setup('snowstorm',traveled);g.players[0].hand=['christmas'];cancelScenario(g,'christmas');assert.equal(g.turn,traveled?1:0);assert.equal(g.phase,traveled?'roll':'move');
 // A fully occupied hand is handled before changing the active driver.
 g=setup('construction-pass-1',traveled);g.players[0].hand=['construction-pass-2','birthday','christmas'];g.phase='hand';discardHeldCard(g,'construction-pass-1');assert.equal(g.turn,traveled?1:0);
}
// Held Change Road Card preserves the turn even after driving to the junction.
{
 const g=createGame(2,0),p=g.players[0];p.pos=freeway.to;p.road='Freeway';p.cards=[1];p.hand=['change-road-1'];g.scenarioDeck=['road-bonus-1'];g.phase='roll';roll(g,4);move(g,junction);
 playChangeRoadCard(g,'change-road-1','Highway');assert.equal(g.cardDrawReturnPhase,'move');resolveScenario(g,undefined);
 assert.equal(g.turn,0);assert.equal(g.phase,'move');assert.equal(g.left,5);
}
// Saved games already carrying a reserved card still resolve it exactly once.
{
 const g=createGame(2,0),p=g.players[0];p.pos=junction;p.road='Highway';p.roadCardDue=true;p.reservedRoadCard='road-bonus-2';g.phase='roll';g.scenarioDeck=['snowstorm'];
 const restored=hydrateGame(structuredClone(g));roll(restored,4);assert.equal(restored.phase,'event');assert.equal(restored.pendingScenario,'road-bonus-2');assert.deepEqual(restored.scenarioDeck,['snowstorm']);
 resolveScenario(restored,undefined);roll(restored,4);assert.equal(restored.left,6);
}
{
 const g=setup('new-car',true);resolveScenario(g,undefined);assert.equal(g.players[0].doubleNextTurn,true);roll(g,4);assert.equal(g.players[1].doubleTurn,false);endTurn(g);roll(g,4);assert.equal(g.players[0].doubleTurn,true);move(g,highway.to);assert.equal(g.left,3.5);
}
console.log('Immediate scenarios at the first junction or after driving; active driver, benefits, hold/cancel, relocation, held card and saved-game compatibility verified.');
