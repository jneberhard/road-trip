'use client';
import {TrafficCone,ArrowRight,Clock3} from 'lucide-react';
import {nearbyCones,neighbors,spaces,type Game} from '../lib/game';
import {scenarioCards} from '../lib/scenarios';
import {roadDotLabel} from './road-dot-hover-card';

type Props={game:Game;busy:boolean;error?:string;onWait:()=>void;onDismiss:()=>void;onMoveCone:(id:string)=>void;onPass:(id:string,cardId?:string)=>void};
export function ConstructionConeDialog({game,busy,error,onWait,onDismiss,onMoveCone,onPass}:Props){
 const p=game.players[game.turn];
 const heldPasses=p.hand.filter(id=>scenarioCards.find(card=>card.id===id)?.effect==='construction-pass');
 const savedPass=p.passCount>0;
 const rollAllows=game.roll===5||game.roll===6;
 return <div className="modal-backdrop"><section className="modal construction-dialog" role="dialog" aria-modal="true" aria-labelledby="construction-title">
  <div className="modal-body">
   <p className="eyebrow">ROUND {game.round} · CONSTRUCTION ZONE</p>
   <div className="construction-heading"><TrafficCone size={32} aria-hidden="true"/><h2 id="construction-title">Construction ahead</h2></div>
   <p className="construction-status"><b>{p.name}, you rolled a {game.roll}.</b> {rollAllows?game.roll===5?'You may pass the cone this turn.':'You may pass the cone or move one cone to another black dot.':savedPass?'Your activated Construction Pass lets you cross.':heldPasses.length?'Use a Construction Pass to get past this cone.':'You cannot pass the cone on this roll.'}</p>
   <div className="construction-rules">
    <strong>How to get past a cone</strong>
    <p><b>1–4:</b> Wait for a future turn, use a Construction Pass, or drive another way.</p>
    <p><b>5:</b> Pass through the cone, using your normal movement allowance.</p>
    <p><b>6:</b> Pass through or move one cone to an unused black dot without spending a movement point.</p>
    <p><b>Construction Pass:</b> Spend one saved card to pass one cone on any roll. It does not move the cone.</p>
   </div>
   <div className="setup-actions">
    {nearbyCones(game).map(dotId=>{
     const edge=neighbors(p.pos).find(e=>e.to===dotId);
     if(!edge)return null;
     const canTravel=!p.road||p.road===edge.road;
     const enough=game.left>=((p.doubleTurn||p.electricRoad===edge.road)?.5:1);
     const number=roadDotLabel(dotId)?.heading;
     return <div className="hand-card construction-options" key={dotId}>
      <strong>{number&&number!=='Road space'?number+' · ':''}{spaces[dotId]?.name??dotId} · {edge.road}</strong>
      {!canTravel&&<small>Turning onto this road still requires a road-color change and scenario card.</small>}
      {game.roll===6&&!game.coneMovedThisTurn&&<button disabled={busy} onClick={()=>onMoveCone(dotId)}>Move this cone to another black dot</button>}
      {canTravel&&(rollAllows||savedPass)&&<button disabled={busy||!enough} onClick={()=>onPass(dotId)}>Pass through to {spaces[dotId].name} <ArrowRight size={15}/></button>}
      {!rollAllows&&!savedPass&&heldPasses.map(id=><button key={id} disabled={busy||!enough||!canTravel} onClick={()=>onPass(dotId,id)}>Use Construction Pass · pass through</button>)}
     </div>;
    })}
    <button className="primary full" disabled={busy} onClick={onWait}>Wait here · end turn <Clock3 size={18}/></button>
    <p className="small construction-wait-hint">Your car stays beside the cone and keeps its road color. Roll again on your next turn. Waiting does not draw a scenario card.</p>
    <button className="outline full" disabled={busy} onClick={onDismiss}>Keep driving · choose another route</button>
   </div>
   {error&&<p className="modal-error" role="alert">{error}</p>}
  </div>
 </section></div>;
}
