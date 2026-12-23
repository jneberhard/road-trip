import assert from 'node:assert/strict';
import cards from '../lib/cards.json';
import {getTriviaKeys,revisedTriviaKeyFor,gradeTriviaAnswer} from '../lib/trivia-grading';
const replacements:[number,number,RegExp,string][]=[
 [1,1,/Utah/,'Bear River'],[1,3,/Utah county/,'Summit County'],
 [30,1,/Utah/,'Crystal Hot Springs'],[30,2,/Utah/,'Monroe'],[30,3,/Utah/,'Calcite'],
 [39,1,/Utah/,'Ancestral Puebloans'],[39,2,/Utah/,'Blanding'],[39,3,/Utah/,'Grand Gulch'],
 [40,1,/Utah county/,'Millard County'],[40,2,/western Utah/,'Great Basin'],[40,3,/Utah state park/,'Territorial Statehouse'],
 [41,1,/Utah’s Canyonlands/,'1000 feet'],[41,2,/Moab, Utah/,'Colorado River'],[41,3,/Utah county/,'San Juan County'],[41,6,/Utah county/,'Rich County'],
 [48,1,/in Utah/,'Footloose and High School Musical'],[48,2,/Mexican Hat, Utah/,'Sombrero'],
 [51,1,/Utah/,'Navajo sandstone'],[51,2,/Utah/,'Angels Landing'],[51,3,/southern Utah/,'Water'],
 [68,1,/Utah/,'1963'],[68,2,/Utah marina/,'Halls Crossing']
];
for(const [id,q,pattern,answer] of replacements){
 const entry=getTriviaKeys(id)[q-1];
 assert.match(entry.question,pattern,id+':'+q+' Utah-specific prompt');
 assert.ok(gradeTriviaAnswer(entry,answer).passed,id+':'+q+' Utah answer');
 assert.ok(entry.originalQuestion||entry.priorQuestions?.length,id+':'+q+' old prompt retained');
}
assert.equal(cards.length,80);assert.equal(cards.reduce((n,c)=>n+c.questions.length,0),479);
const rejectedStandalone=[/how did evanston wyoming get its name/i,/why was evanston founded/i,/how hot are the hot springs/i,/what heats the water at lava hot springs/i,/highest peak in great basin national park/i,/when did the people stop inhabiting mesa verde/i,/why was mesa verde abandoned/i,/how deep is the grand canyon/i,/higher elevation.*north rim or south rim/i,/what are the rocks of the wave made of/i,/reservations to hike the wave/i,/how many electrical generators does the glen canyon dam have/i];
for(const card of cards)for(const q of card.questions)for(const p of rejectedStandalone)assert.ok(!p.test(q),'Out-of-state-only question still live: '+q);
assert.equal(revisedTriviaKeyFor(1,'How did Evanston Wyoming get its name?')?.answer,'Summit County');
assert.equal(revisedTriviaKeyFor(23,'What kind of natural attraction is the Muddy Puddy (Muddy Potty)?')?.answer,'Midway, Utah');
console.log('All 80 cards and 479 prompts maintained; formerly out-of-state destination slots now test Utah geography, history, and attractions.');
