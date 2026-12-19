import assert from 'node:assert/strict';
import { answer, botTurn, createGame, defaultStopMix, destinations } from '../lib/game.ts';
import { blackDotLocationIds } from '../lib/map-display.ts';

const typeOf=(id:number)=>destinations.find(stop=>stop.id===id)?.type;
const g=createGame(6,0);
assert.deepEqual(g.stopMix,{easy:2,hard:1,education:0});

function missHardStop(stock:number[]){
  const test=createGame(6,0),driver=test.players[0];
  const original=driver.cards.find(id=>typeOf(id)==='hard')!;
  test.stock=stock.filter(id=>!test.players.some(p=>p.cards.includes(id)));
  const expected=test.stock.find(id=>typeOf(id)==='hard')??original;
  test.phase='question';test.pending=original;test.questionDeadline=Date.now()+60000;
  answer(test,false);
  assert.equal(driver.cards.length,3);
  assert.equal(driver.cards.filter(id=>typeOf(id)==='hard').length,1);
  assert.ok(driver.cards.includes(expected));
}
missHardStop(destinations.map(stop=>stop.id)); // matching replacement
missHardStop(destinations.filter(stop=>stop.type==='easy').map(stop=>stop.id)); // other categories only
missHardStop([]); // deck exhausted

const completed:number[]=[];
for(let i=0;i<30;i++){
  let seed=(20261219+i*9973+15*318)>>>0;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const test=createGame(6,0,'Driver 1',false,defaultStopMix);
  assert.equal(new Set(test.players.flatMap(driver=>driver.cards)).size,18);
  for(const driver of test.players)driver.bot=true;
  for(let tick=0;tick<5000&&test.phase!=='won';tick++){
    if(test.phase==='question')answer(test,Math.random()>=.15);
    else botTurn(test,blackDotLocationIds);
    for(const driver of test.players){
      assert.deepEqual(driver.cards.map(typeOf).sort(),['easy','easy','hard']);
    }
  }
  assert.equal(test.phase,'won',`Simulation ${i} didn't finish`);
  const winner=test.players[test.winner!];
  assert.equal(winner.visited.length,3);
  assert.equal(winner.pos,winner.homeBase);
  const cones=test.players.flatMap(driver=>driver.cones);
  assert.equal(new Set(cones).size,12);
  completed.push(test.round);
}
completed.sort((a,b)=>a-b);
console.log(`Passed: 30/30 six-driver three-stop games, median ${(completed[14]+completed[15])/2} rounds, range ${completed[0]}–${completed.at(-1)}; no stop count/category drift.`);
