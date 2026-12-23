'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowRight} from 'lucide-react';
import type {Game} from '../lib/game';

type Props={
 game:Pick<Game,'phase'|'turn'|'round'|'players'>|null;
 mine:boolean;blocked:boolean;busy:boolean;error?:string;
 onRoll:()=>void;onViewBoard:()=>void;
};

// A prompt follows the actual roll phase, rather than the round number alone.
// Extra turns and turns following scenario cards must also prompt for a roll.
export function RollDieDialog({game,mine,blocked,busy,error,onRoll,onViewBoard}:Props){
 const driver=game?.players[game.turn];
 if(!game||game.phase!=='roll'||!mine||!driver||driver.bot||blocked)return null;
 return <RollPrompt key={game.round+':'+game.turn} driverName={driver.name} round={game.round} busy={busy} error={error} onRoll={onRoll} onViewBoard={onViewBoard}/>;
}

function RollPrompt({driverName,round,busy,error,onRoll,onViewBoard}:{
 driverName:string;round:number;busy:boolean;error?:string;onRoll:()=>void;onViewBoard:()=>void;
}){
 const [dismissed,setDismissed]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
  const element=dialog.current;
  if(!dismissed&&element&&!element.open)element.showModal();
  return()=>{if(element?.open)element.close()};
 },[dismissed]);
 function viewBoard(){setDismissed(true);onViewBoard();}
 if(dismissed)return null;
 return <dialog className="modal roll-dialog" ref={dialog} aria-modal="true" aria-labelledby="roll-dialog-title" aria-describedby="roll-dialog-hint" onCancel={event=>{event.preventDefault();viewBoard()}}>
  <div className="modal-body">
   <p className="eyebrow">ROUND {round} · YOUR TURN</p>
   <h2 id="roll-dialog-title">{driverName}, roll the die!</h2>
   <div className="die roll-dialog-die" aria-hidden="true">⚄</div>
   <p id="roll-dialog-hint">Roll to see how many spaces you can drive. Your available moves will turn yellow on the map.</p>
   <div className="setup-actions">
    <button className="primary" type="button" disabled={busy} autoFocus onClick={onRoll}>Roll the die <ArrowRight size={18}/></button>
    <button className="outline full" type="button" onClick={viewBoard}>View board first</button>
   </div>
   {error&&<p className="modal-error" role="alert">{error}</p>}
  </div>
 </dialog>;
}
