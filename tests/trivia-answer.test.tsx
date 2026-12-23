import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {createGame,chooseDestination,submitTriviaAnswer,continueTrivia,expireTriviaQuestion,hydrateGame,destinations,triviaAnswerMaxLength} from '../lib/game';
import {getTriviaKeys,gradeTriviaAnswer,triviaKeyFor} from '../lib/trivia-grading';
import {TriviaQuestionDialog,TriviaResultDialog} from '../components/trivia-question-dialog';
import cards from '../lib/cards.json';

let count=0;
for(const card of cards){
 const keys=getTriviaKeys(card.id);
 assert.equal(keys.length,card.questions.length,card.name);
 for(const q of card.questions){
  const key=triviaKeyFor(card.id,q);assert.ok(key,card.name+': '+q);
  assert.ok(key.required>0&&key.groups.length>=key.required);
  assert.ok(gradeTriviaAnswer(key,key.answer).passed,card.name+': '+q);
  assert.ok(!gradeTriviaAnswer(key,'I do not know').passed,q);
  count++;
 }
}
assert.equal(count,479);
const interstate=getTriviaKeys(1)[5];
assert.equal(gradeTriviaAnswer(interstate,'I-15 and I-70').percent,50);
assert.ok(gradeTriviaAnswer(interstate,'I-15 and I-70').passed);
assert.equal(gradeTriviaAnswer(interstate,'I-15, I-15, I-15, I-15').percent,25);
assert.equal(gradeTriviaAnswer(interstate,'15, 70, 80, 84').percent,100);
assert.equal(gradeTriviaAnswer(interstate,'115, 170, 180, 184').percent,0);
const corners=getTriviaKeys(67)[0];
assert.equal(gradeTriviaAnswer(corners,'New Mexcio, Utah').percent,50);
assert.ok(!gradeTriviaAnswer(corners,'California and Nevada').passed);
assert.equal(gradeTriviaAnswer(corners,'not Utah, Nevada').percent,0);
assert.ok(gradeTriviaAnswer(getTriviaKeys(8)[0],'one and a half miles').passed);
assert.ok(gradeTriviaAnswer(getTriviaKeys(13)[0],'forty years').passed);
assert.ok(!gradeTriviaAnswer(getTriviaKeys(13)[0],'one hundred forty years').passed);
assert.ok(gradeTriviaAnswer(getTriviaKeys(77)[3],'nineteen eighty-four').passed);
assert.ok(gradeTriviaAnswer(getTriviaKeys(35)[3],'five').passed);
assert.ok(!gradeTriviaAnswer(getTriviaKeys(35)[3],'fifty-five').passed);
assert.ok(gradeTriviaAnswer(getTriviaKeys(17)[3],'Zoin').passed);
assert.ok(!gradeTriviaAnswer(getTriviaKeys(49)[1],'no idea').passed);
assert.ok(!gradeTriviaAnswer(getTriviaKeys(3)[5],'Woodward Park City, Alta').passed,'Do not double-credit overlapping names');
const initial=(id=1,idx=5)=>{
 const g=createGame(2,0);g.players[0].cards=[id];g.stock=g.stock.filter(n=>n!==id);g.players[1].cards=g.players[1].cards.filter(n=>n!==id);g.players[0].pos=destinations.find(d=>d.id===id)!.hub;
 g.phase='destination-choice';g.pendingDestination=id;g.destinationChoiceReturnPhase='move';chooseDestination(g,true);g.pendingQuestion=cards.find(c=>c.id===id)!.questions[idx];return g;
};
const g=initial(),id=g.pending!,deadline=g.questionDeadline!;
assert.ok(deadline>Date.now());
assert.throws(()=>submitTriviaAnswer(g,'  '),/Enter an answer/);
assert.throws(()=>submitTriviaAnswer(g,'a'.repeat(triviaAnswerMaxLength+1)),/Enter an answer/);
assert.equal(g.questionDeadline,deadline);
submitTriviaAnswer(g,'  I-15 and I-70  ');
assert.equal(g.phase,'trivia-result');assert.equal(g.turn,0);assert.ok(g.players[0].visited.includes(id),'Award immediately with exactly 50%');
assert.equal(g.triviaResult?.response,'I-15 and I-70');assert.equal(g.triviaResult?.percent,50);assert.equal(g.questionDeadline,null);
assert.throws(()=>submitTriviaAnswer(g,'Changed it'),/No destination question/);
const restored=hydrateGame(JSON.parse(JSON.stringify(g)));assert.equal(restored.triviaResult?.percent,50);assert.equal(restored.questionDeadline,null);assert.deepEqual(restored.players[0].visited,[id]);
continueTrivia(restored);assert.equal(restored.phase,'roll');assert.equal(restored.turn,1);assert.equal(restored.triviaResult,null);assert.deepEqual(restored.players[0].visited,[id]);
const incorrect=initial();const incorrectId=incorrect.pending!;submitTriviaAnswer(incorrect,'Wrong answer');assert.equal(incorrect.phase,'trivia-result');assert.equal(incorrect.triviaResult?.passed,false);assert.ok(!incorrect.players[0].visited.includes(incorrectId));assert.ok(!incorrect.players[0].cards.includes(incorrectId));continueTrivia(incorrect);
const expired=initial();expired.questionDeadline=Date.now()-1;assert.throws(()=>submitTriviaAnswer(expired,'Late answer'),/expired/);const expiredId=expired.pending!;expireTriviaQuestion(expired);assert.ok(!expired.players[0].visited.includes(expiredId));assert.equal(expired.triviaResult?.timedOut,true);continueTrivia(expired);
const legacy=initial();delete (legacy as Partial<typeof legacy>).submittedTriviaAnswer;assert.equal(hydrateGame(legacy).submittedTriviaAnswer,null);assert.ok(legacy.questionDeadline);
const changed=initial();changed.pendingQuestion='There are 4 interstates in Utah. What are they?';changed.submittedTriviaAnswer='I-15 and I-70';changed.questionDeadline=null;hydrateGame(changed);assert.equal(changed.phase,'question');assert.equal(changed.pendingQuestion,interstate.question);assert.equal(changed.submittedTriviaAnswer,null);assert.ok(changed.questionDeadline!>Date.now());
const oldSubmitted=initial(1,0);oldSubmitted.submittedTriviaAnswer='Bear River';oldSubmitted.questionDeadline=null;hydrateGame(oldSubmitted);assert.equal(oldSubmitted.phase,'trivia-result');assert.equal(oldSubmitted.triviaResult?.passed,true);
const props={destinationName:'Example',question:'What is this place?',secondsLeft:60,driverName:'Jim',mine:true,busy:false,onSubmit:()=>{}};
const enter=renderToStaticMarkup(<TriviaQuestionDialog {...props}/>);
assert.match(enter,/<label for="trivia-answer">Your answer<\/label>/);assert.match(enter,/<textarea id="trivia-answer"/);assert.match(enter,/Submit answer/);assert.match(enter,/50%/);assert.ok(!enter.includes('ANSWER KEY'));
const guest=renderToStaticMarkup(<TriviaQuestionDialog {...props} mine={false}/>);assert.ok(!guest.includes('<textarea'));assert.match(guest,/Waiting for Jim to submit/);
const resultProps={destinationName:'Example',driverName:'Jim',result:g.triviaResult!,mine:true,busy:false,onContinue:()=>{}};
const review=renderToStaticMarkup(<TriviaResultDialog {...resultProps}/>);assert.match(review,/50%/);assert.match(review,/Destination collected/);assert.match(review,/ANSWER KEY/);assert.match(review,/Continue/);assert.ok(!review.includes('Correct — collect'));
const other=renderToStaticMarkup(<TriviaResultDialog {...resultProps} mine={false}/>);assert.match(other,/Waiting for Jim to continue/);
console.log('Validated all '+count+' answer keys, accepted facts, numeric bounds, spelling tolerance, exact 50% award, duplicate/incorrect answers, expiry, saved-game migration and result UI.');
