'use client';
import {useState} from 'react';
import {ArrowRight,Check} from 'lucide-react';
import {triviaAnswerMaxLength} from '../lib/game';
type Props={
 destinationName:string;question:string;secondsLeft:number;submittedAnswer:string|null;driverName:string;
 mine:boolean;busy:boolean;error?:string;onSubmit:(response:string)=>void;onGrade:(correct:boolean)=>void;
};
export function TriviaQuestionDialog({destinationName,question,secondsLeft,submittedAnswer,driverName,mine,busy,error,onSubmit,onGrade}:Props){
 const [draft,setDraft]=useState('');
 const canSubmit=mine&&!busy&&secondsLeft>0&&!!draft.trim();
 return <div className="modal-backdrop"><section className="modal trivia-dialog" role="dialog" aria-modal="true" aria-labelledby="trivia-title">
  <div className="modal-body">
   <p className="eyebrow">DESTINATION TRIVIA · {destinationName}</p>
   <h2 id="trivia-title">{submittedAnswer?'Review the answer':'Answer within 60 seconds.'}</h2>
   {!submittedAnswer&&<div className="die timer-die" aria-label={secondsLeft+' seconds remaining'}>{secondsLeft}</div>}
   <p className="trivia-question">{question}</p>
   {submittedAnswer?<><p className="eyebrow">{driverName.toUpperCase()}’S ANSWER</p><div className="trivia-submitted-answer" data-trivia-submitted="true">{submittedAnswer}</div>
    <p className="small">Answer submitted. The timer has stopped. The group decides whether it is correct (in solo play, grade your own answer).</p>
    {mine?<div className="setup-actions"><button className="primary" disabled={busy} onClick={()=>onGrade(true)}>Correct — collect the destination <Check size={17}/></button><button className="outline full" disabled={busy} onClick={()=>onGrade(false)}>Incorrect — draw a new destination <ArrowRight size={17}/></button></div>:<p className="small">Waiting for {driverName} to record the group’s decision.</p>}
   </>:mine?<form className="trivia-answer-form" onSubmit={event=>{event.preventDefault();if(canSubmit)onSubmit(draft)}}>
    <label htmlFor="trivia-answer">Your answer</label>
    <textarea id="trivia-answer" name="trivia-answer" rows={3} maxLength={triviaAnswerMaxLength} autoComplete="off" placeholder="Type your answer here…" value={draft} onChange={event=>setDraft(event.target.value)} disabled={secondsLeft===0} required autoFocus/>
    <p className="small">Submit before the timer runs out. Then the group will judge your answer.</p>
    <button className="primary full" type="submit" disabled={!canSubmit}>Submit answer <ArrowRight size={17}/></button>
   </form>:<p className="small">Waiting for {driverName} to submit an answer. The timer keeps running.</p>}
   <p className="small">A wrong answer or timeout means drawing a replacement destination of the same type, if one is available.</p>
   {error&&<p className="modal-error" role="alert">{error}</p>}
  </div>
 </section></div>;
}
