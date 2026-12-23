import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {RollDieDialog} from '../components/roll-die-dialog';
import {createGame,roll,endTurn,type Game} from '../lib/game';

const g=createGame(2,1,'Jim');
const props={game:g,mine:true,blocked:false,busy:false,onRoll:()=>{},onViewBoard:()=>{}};
const markup=(overrides:Partial<typeof props>={})=>renderToStaticMarkup(<RollDieDialog {...props} {...overrides}/>);
assert.equal(markup(),'','Do not open during initial cone placement');
g.phase='roll';
assert.match(markup(),/Jim, roll the die!/);
assert.match(markup(),/aria-labelledby="roll-dialog-title"/);
assert.match(markup(),/Roll the die/);
assert.match(markup(),/View board first/);
assert.match(markup({busy:true}),/disabled=""/);
assert.equal(markup({mine:false}),'','Online guests must not roll another player’s die');
assert.equal(markup({blocked:true}),'','Do not overlay setup, a card, or a shared reveal');
for(const phase of ['lobby','cones','move','relocate','event','hand','card-reveal','question','destination-choice','won'] as Game['phase'][]){
 g.phase=phase;
 assert.equal(markup(),'',`Do not show a roll prompt in ${phase}`);
}
g.phase='roll';
g.turn=2;
assert.equal(markup(),'','Computers roll automatically');
g.turn=0;
roll(g,4);
assert.equal(g.roll,4);
assert.equal(markup(),'','Close automatically after rolling');
endTurn(g);
assert.equal(g.turn,1);
assert.match(markup(),new RegExp(g.players[1].name+', roll the die!'));
console.log('Roll prompt only appears on the active human roll phase, with a disabled busy action and no overlap with other dialogs.');
