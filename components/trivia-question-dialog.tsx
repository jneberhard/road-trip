'use client';
import {useState} from 'react';
import {ArrowRight,Check,X} from 'lucide-react';
import {triviaAnswerMaxLength,type TriviaResult} from '../lib/game';
import {triviaPassingPercent} from '../lib/trivia-grading';
type Props={
 destinationName:string;question:string;secondsLeft:number;driverName:string;
 mine:boolean;busy:boolean;error?:string;onSubmit:(response:string)=>void;
};
export function TriviaQuestionDialog({destinationName,question,secondsLeft,driverName,mine,busy,error,onSubmit}:Props){
 const [draft,setDraft]=useState('');
 const canSubmit=mine&&!busy&&secondsLeft>0&&!!draft.trim();
 return <div className="modal-backdrop"><section className="modal trivia-dialog" role="dialog" aria-modal="true" aria-labelledby="trivia-title">
  <div className="modal-body">
   <p className="eyebrow">DESTINATION TRIVIA · {destinationName}</p>
   <h2 id="trivia-title">Answer within 60 seconds.</h2>
   <div className="die timer-die" aria-label={secondsLeft+' seconds remaining'}>{secondsLeft}</div>
   <p className="trivia-question">{question}</p>
   {mine?<form className="trivia-answer-form" onSubmit={event=>{event.preventDefault();if(canSubmit)onSubmit(draft)}}>
    <label htmlFor="trivia-answer">Your answer</label>
    <textarea id="trivia-answer" name="trivia-answer" rows={3} maxLength={triviaAnswerMaxLength} autoComplete="off" placeholder="Type your answer here…" value={draft} onChange={event=>setDraft(event.target.value)} disabled={secondsLeft===0||busy} required autoFocus/>
    <p className="small">Your answer is graded automatically. Get at least {triviaPassingPercent}% of the key facts correct to collect this card. For a list, separate answers with commas.</p>
    <button className="primary full" type="submit" disabled={!canSubmit}>Submit answer <ArrowRight size={17}/></button>
   </form>:<p className="small">Waiting for {driverName} to submit an answer. The timer keeps running.</p>}
   <p className="small">A score below {triviaPassingPercent}% or timeout means drawing a replacement destination of the same type, if one is available.</p>
   {error&&<p className="modal-error" role="alert">{error}</p>}
  </div>
 </section></div>;
}
export function TriviaResultDialog({destinationName,result,driverName,mine,busy,error,onContinue}:{
 destinationName:string;result:TriviaResult;driverName:string;mine:boolean;busy:boolean;error?:string;onContinue:()=>void;
}){
 return <div className="modal-backdrop"><section className="modal trivia-dialog trivia-result-dialog" role="dialog" aria-modal="true" aria-labelledby="trivia-result-title">
  <div className="modal-body">
   <p className="eyebrow">DESTINATION TRIVIA · {destinationName}</p>
   <div className={'trivia-result-score '+(result.passed?'passed':'missed')} aria-label={result.percent+' percent'}>
    {result.passed?<Check aria-hidden="true" size={28}/>:<X aria-hidden="true" size={28}/>}<strong>{result.percent}%</strong>
   </div>
   <h2 id="trivia-result-title">{result.passed?'Destination collected!':result.timedOut?'Time ran out':'Not quite this time'}</h2>
   <p><b>{driverName}</b> matched {result.matched} of {result.required} required {result.required===1?'fact':'facts'}. {result.passed?'The card has been awarded automatically.':'A new destination replaces this one if available.'}</p>
   <p className="trivia-question">{result.question}</p>
   {result.response&&<><p className="eyebrow">SUBMITTED ANSWER</p><div className="trivia-submitted-answer">{result.response}</div></>}
   <p className="eyebrow trivia-answer-key-label">ANSWER KEY</p>
   <div className="trivia-answer-key" data-trivia-answer-key>{result.expected}</div>
   {mine?<button className="primary full" type="button" disabled={busy} onClick={onContinue}>Continue <ArrowRight size={17}/></button>:<p className="small">Waiting for {driverName} to continue.</p>}
   {error&&<p className="modal-error" role="alert">{error}</p>}
  </div>
 </section></div>;
}
