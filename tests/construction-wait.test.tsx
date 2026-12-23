import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {ConstructionConeDialog} from '../components/construction-cone-dialog';
import {createGame,roll,move,allowed,waitAtConstruction,dismissConstructionChoice,reviewConstructionChoice,passConstruction,endTurn,beginConeMove,nearbyCones} from '../lib/game';
import {scenarioCards} from '../lib/scenarios';
const before='fillmore-nephi-2',cone='yuba-i15-exit',after='nephi-salina-3';
function gameAtCone(){
 const g=createGame(2,0,'Jim');g.players[0].pos=before;g.players[0].road='Freeway';g.players[0].cards=[1];g.players[1].cones=[cone];g.phase='roll';return g;
}
const props={busy:false,onWait:()=>{},onDismiss:()=>{},onMoveCone:()=>{},onPass:()=>{}};
const g=gameAtCone();roll(g,3);
assert.ok(nearbyCones(g).includes(cone));assert.ok(!allowed(g).some(e=>e.to===cone));
const markup=renderToStaticMarkup(<ConstructionConeDialog {...props} game={g}/>);
for(const text of ['Wait here · end turn','You cannot pass the cone on this roll','5:','6:','Construction Pass:','Waiting does not draw a scenario card.','Keep driving · choose another route'])assert.ok(markup.includes(text),text);
assert.ok(!markup.includes('Pass through to '));
dismissConstructionChoice(g);assert.equal(g.constructionPromptDismissed,true);reviewConstructionChoice(g);assert.equal(g.constructionPromptDismissed,false);
const p=g.players[0],deck=g.scenarioDeck.length,rollValue=g.roll;waitAtConstruction(g);
assert.equal(g.turn,1);assert.equal(p.pos,before);assert.equal(p.road,'Freeway');assert.equal(g.left,0);assert.equal(g.scenarioDeck.length,deck);assert.equal(g.roll,rollValue);assert.ok(g.log[0].includes('waited beside'));
endTurn(g);assert.equal(g.turn,0);roll(g,5);
assert.ok(allowed(g).some(e=>e.to===cone));assert.match(renderToStaticMarkup(<ConstructionConeDialog {...props} game={g}/>),/Pass through to/);
passConstruction(g,cone);assert.equal(p.pos,cone);assert.equal(g.left,4);assert.equal(g.scenarioDeck.length,deck);
const six=gameAtCone();roll(six,6);assert.match(renderToStaticMarkup(<ConstructionConeDialog {...props} game={six}/>),/Move this cone to another black dot/);beginConeMove(six,cone);assert.equal(six.phase,'relocate');assert.equal(six.left,6);
const pass=gameAtCone(),id=scenarioCards.find(c=>c.effect==='construction-pass')!.id;pass.players[0].hand=[id];roll(pass,2);assert.match(renderToStaticMarkup(<ConstructionConeDialog {...props} game={pass}/>),/Use Construction Pass · pass through/);passConstruction(pass,cone,id);assert.equal(pass.players[0].pos,cone);assert.equal(pass.players[0].hand.length,0);
const trapped=gameAtCone();trapped.players[0].pos=cone;trapped.players[1].cones=[cone, 'nephi'];roll(trapped,4);move(trapped,before);
assert.equal(trapped.phase,'move','Arrival between two blocked dots must leave the human a construction choice');
assert.equal(trapped.left,3);assert.equal(trapped.turn,0);
waitAtConstruction(trapped);assert.equal(trapped.turn,1);assert.equal(trapped.players[0].pos,before);
const noCone=gameAtCone();noCone.players[1].cones=[];roll(noCone,3);assert.throws(()=>waitAtConstruction(noCone),/Stop next to/);
console.log('Construction wait, no card/relocation, next-turn pass on 5, cone move on 6, held pass and blocked arrival prompt verified.');
