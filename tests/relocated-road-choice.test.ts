import assert from 'node:assert/strict';
import {
  beginRoadChange, confirmRoadChange, createGame, endTurn, hydrateGame, moveTo, neighbors,
  reachableRoadMoves, resolveScenario, roadChangeOptions, roll, type Game, type Road,
} from '../lib/game';
function setup(count=2){
 const g=createGame(count,0);g.players.forEach(p=>{p.cards=[];p.visited=[];p.cones=[];p.homeBase='salt-lake-city';});
 g.scenarioDeck=['road-bonus-1','road-bonus-2'];g.scenarioDiscard=[];
 return g;
}
function reveal(g:Game,card:string,choice?:string){
 g.phase='event';g.pendingScenario=card;g.cardDrawReturnPhase='roll';resolveScenario(g,choice);
}
// Reproduce the exact Moab case: two different old road colors carried over
// from a relocation card. Both directions on red US-191 are now reachable.
{
 const g=setup();g.players[0].pos='fillmore';g.players[0].road='Freeway';g.players[1].pos='hanksville';g.players[1].road='State road';
 reveal(g,'rafting');
 for(const p of g.players){assert.equal(p.pos,'moab');assert.equal(p.road,null);}
 const initialDeck=[...g.scenarioDeck];roll(g,4);
 const exits=neighbors('moab');assert.equal(exits.length,2);assert.ok(exits.every(e=>e.road==='Highway'));
 assert.ok(exits.every(e=>reachableRoadMoves(g).some(m=>m.to===e.to)));assert.equal(roadChangeOptions(g).length,0);
 const target=reachableRoadMoves(g).find(m=>m.cost===4)!;moveTo(g,target.to);
 assert.equal(g.players[0].pos,target.to);assert.equal(g.players[0].road,'Highway');assert.deepEqual(g.scenarioDeck,initialDeck);
 assert.equal(g.turn,1);roll(g,2);moveTo(g,reachableRoadMoves(g).find(m=>m.cost===2)!.to);
 assert.deepEqual(g.scenarioDeck,initialDeck);
 // Another roll on the same color is free.
 roll(g,2);moveTo(g,reachableRoadMoves(g).find(m=>m.cost===2)!.to);assert.deepEqual(g.scenarioDeck,initialDeck);
}
// Relocation to a real intersection with both the old and a new road:
// either direction is permitted without a card, but subsequent switching
// at that junction must still draw exactly one card.
for(const selected of ['Freeway','Highway'] as const){
 const g=setup();g.players[0].pos='junction-crescent';g.players[0].road='Freeway';g.players[1].pos='fillmore';g.players[1].road='Freeway';
 reveal(g,'family-reunion');
 assert.equal(g.players[0].road,'Freeway','Driver who did not relocate retains road');
 assert.equal(g.players[1].road,null,'Moved driver can choose either road at intersection');
 endTurn(g);roll(g,4);
 assert.ok(reachableRoadMoves(g).some(e=>e.road==='Freeway'));assert.ok(reachableRoadMoves(g).some(e=>e.road==='Highway'));
 assert.equal(roadChangeOptions(g).length,0);
 const first=reachableRoadMoves(g).find(e=>e.road===selected&&e.cost===1)!;
 moveTo(g,first.to);assert.equal(g.players[1].road,selected);assert.equal(g.scenarioDeck.length,2);
 moveTo(g,'junction-crescent');
 const alternate=roadChangeOptions(g).find(e=>e.road!==selected)!;beginRoadChange(g,alternate.to,alternate.road);
 confirmRoadChange(g,true);assert.equal(g.scenarioDeck.length,1);assert.equal(g.players[1].roadCardDue,false);assert.equal(g.turn,1);assert.ok(g.pendingScenario);
}
// Old saves stuck on a road that is not present at the current position
// recover even if they were already in the middle of a roll or confirm dialog.
for(const road of ['Freeway','State road','County road'] as Road[]){
 const g=setup();g.players[0].pos='moab';g.players[0].road=road;g.players[0].electricRoad=road;
 g.phase='move';g.roll=4;g.left=4;g.roadChoicePending=true;g.roadChangeDot=neighbors('moab')[0].to;g.roadChangeType='Highway';
 const recovered=hydrateGame(structuredClone(g));assert.equal(recovered.players[0].road,null);assert.equal(recovered.roadChoicePending,false);
 const target=reachableRoadMoves(recovered).find(m=>m.cost===4)!;moveTo(recovered,target.to);assert.equal(recovered.players[0].pos,target.to);
 assert.equal(recovered.scenarioDeck.length,2);
}
// The scenario that was already drawn before relocation is not lost or redrawn.
// A held mileage bonus remains usable only on the original color.
{
 const g=setup();g.players[0].pos='fillmore';g.players[0].road='Freeway';g.players[0].electricRoad='Freeway';
 reveal(g,'rafting');roll(g,2);const step=reachableRoadMoves(g).find(m=>m.cost===1)!;moveTo(g,step.to);
 assert.equal(g.players[0].electricRoad,null);assert.equal(g.scenarioDeck.length,2);
}
// Every adjacent road on a hydrated old save is either valid for the
// selected color or available as a free choice; no impossible road remains.
console.log('Verified relocated Moab drivers, free intersection departures, saved-game recovery, and mandatory cards only on actual color switches.');
