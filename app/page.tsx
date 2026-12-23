'use client';
import {useCallback,useEffect,useLayoutEffect,useRef,useState,type MouseEvent as ReactMouseEvent,type PointerEvent as ReactPointerEvent} from 'react';
import {Car,Map as MapIcon,BookOpen,Flag,Users,ArrowRight,Mountain,Check,Copy,RotateCcw,X,Navigation,ChevronRight,Maximize2,Minimize2,LocateFixed} from 'lucide-react';
import cards from '../lib/cards.json';
import {scenarioCards} from '../lib/scenarios';
import {continueTrivia,expireTriviaQuestion,beginConeMove,beginRoadChange,bookCliffsShape,botTurn,cancelScenario,changeRoad,chooseDestination,colors,confirmRoadChange,createGame,defaultStopMix,destinations,destinationHubs,discardHeldCard,dismissCardReveal,dismissConstructionChoice,reviewConstructionChoice,waitAtConstruction,edges,endTurn,homeBases,hydrateGame,hubs,isConstruction,interstateRouteMarkers,keepCardPrivate,moveTo,nearbyCones,passConstruction,placeCone,playChangeRoadCard,playConstructionPass,projectRoadPoint,reachableRoadMoves,relocateCone,resolveScenario,riverLabels,roadChangeOptions,roadRouteName,roll,saltFlatsShape,showCardToPlayer,spaces,stateBoundaryShapes,stateLabels,stayOnRoad,submitTriviaAnswer,switchableRoads,displayJunctionIds,type Game,type Road,type StopMix} from '../lib/game';
import { paintedRoadSegments,blackDotLocationIds,overviewMapLabelIds,destinationHubIds,destinationMarkerPositions,hiddenBlackDots,hiddenHubDots,numberedBlackDots,placedMapLabels,resolveMapLabelPosition,roadColors,roadStrokeWidth,availableMoveColor,availableMoveOutline,roadDotRadius,roadDotColor,roadDotPosition,roadDotHitRadius,playerCarScale,mapLabelLines} from '../lib/map-display';
import {defaultMapSettings} from '../lib/map-settings';
import {DestinationLegendIcon,DestinationStar,destinationStarColorForType} from '../components/destination-star';
import {TerrainRelief} from '../components/map-terrain';
import {MapLakePolygons,MapLakeLabels,MapRiverLines} from '../components/map-water';
import {RoadRouteMarkerLayer} from '../components/road-route-marker-layer';
import {boardBounds,boardViewBox} from '../lib/map-bounds';
import {getWheelAnchor,restoreWheelAnchor,wheelMapZoom,minMapZoom,maxMapZoom,type MapZoomAnchor} from '../lib/map-zoom';
import {saltLakeDetailCenter,saltLakeRegionalBounds,saltLakeRegionalIds,saltLakeRegionalPoint,saltLakePortalContainsLocation,insideSaltLakeDetailArea} from '../lib/slc-detail';
import {SaltLakeRegionalMap,SaltLakePortal} from '../components/salt-lake-regional-map';
import {ItineraryTargetRing} from '../components/itinerary-target-ring';
import {itineraryFocus} from '../lib/itinerary-focus';
import {TriviaQuestionDialog,TriviaResultDialog} from '../components/trivia-question-dialog';
import {RollDieDialog} from '../components/roll-die-dialog';
import {ConstructionConeDialog} from '../components/construction-cone-dialog';
import {CurrentRoadStatus,RoadColorBadge,currentRouteName} from '../components/current-road-status';
import {RoadDotHoverCard,roadDotPreviewAt,roadDotLabel,type RoadDotPreview} from '../components/road-dot-hover-card';
type Session={code:string;token:string;seat:number};
const getCard=(id:number)=>cards.find(card=>card.id===id)!;
const destinationCardByLocation=new Map(destinations.flatMap(destination=>destinationHubs(destination).map(location=>[location,destination.id] as const)));
const stopTypeLabel=(id:number)=>id<=32?'Easy':id<=72?'Hard':'Education';
export default function Home(){
 const [game,setGame]=useState<Game|null>(null),[session,setSession]=useState<Session|null>(null),[ready,setReady]=useState(false);
 const [humans,setHumans]=useState(1),[bots,setBots]=useState(2),[stopMix,setStopMix]=useState<StopMix>({...defaultStopMix}),[name,setName]=useState(''),[code,setCode]=useState('');
 const [tab,setTab]=useState('board'),[error,setError]=useState(''),[busy,setBusy]=useState(false),[setup,setSetup]=useState(false),[selected,setSelected]=useState<number|null>(null),[search,setSearch]=useState(''),[zoom,setZoom]=useState(1),[secondsLeft,setSecondsLeft]=useState(60),[schoolChoices,setSchoolChoices]=useState<string[]>([]),[mapDragging,setMapDragging]=useState(false),[hoveredDot,setHoveredDot]=useState<string|null>(null),[mapFullscreen,setMapFullscreen]=useState(false),[mapEdits,setMapEdits]=useState(defaultMapSettings),[labelOverride,setLabelOverride]=useState<boolean|null>(null);
 const busyRef=useRef(false);const gRef=useRef(game);gRef.current=game;const mapScrollRef=useRef<HTMLDivElement>(null);const mapPanRef=useRef<{pointerId:number;x:number;y:number;left:number;top:number;moved:boolean}|null>(null);const suppressMapClick=useRef(false);
 const mapToggleRef=useRef<HTMLButtonElement>(null);
 const boardPanelRef=useRef<HTMLElement>(null);
 const [highlightedDestination,setHighlightedDestination]=useState<number|null>(null),[highlightedHomeBase,setHighlightedHomeBase]=useState<string|null>(null);
 function clearMapHighlight(){setHighlightedDestination(null);setHighlightedHomeBase(null);}
 const mapCenterRef=useRef<{x:number;y:number}|null>(null);
 const wheelAnchorRef=useRef<MapZoomAnchor|null>(null);
 const zoomRef=useRef(1);
 const [slcPinned,setSlcPinned]=useState(false);
 const [destinationPreview,setDestinationPreview]=useState<{location:string;id:number;x:number;y:number}|null>(null);
 const [roadDotPreview,setRoadDotPreview]=useState<RoadDotPreview|null>(null);
 function clearDestinationPreview(){setDestinationPreview(null);setRoadDotPreview(null);}
 function hoverDestination(event:ReactPointerEvent<HTMLDivElement>){
  if(event.pointerType==='touch'||event.buttons!==0)return;
  const element=event.target instanceof Element?event.target.closest('[data-map-location]'):null;
  const location=element?.getAttribute('data-map-location');
  const id=location?destinationCardByLocation.get(location):undefined;
  if(!location){clearDestinationPreview();return;}
  if(id===undefined){
   setDestinationPreview(null);
   const next=roadDotPreviewAt(location,event.clientX,event.clientY,window.innerWidth,window.innerHeight);
   setRoadDotPreview(old=>old?.location===location?old:next);
   return;
  }
  setRoadDotPreview(null);
  const x=Math.max(8,Math.min(window.innerWidth-236,event.clientX+15));
  const y=Math.max(8,Math.min(window.innerHeight-192,event.clientY+17));
  setDestinationPreview(old=>old?.location===location?old:{location,id,x,y});
 }
 function leaveDestination(event:ReactPointerEvent<HTMLDivElement>){
  const from=event.target instanceof Element?event.target.closest('[data-map-location]'):null;
  const to=event.relatedTarget instanceof Element?event.relatedTarget.closest('[data-map-location]'):null;
  if(from&&from!==to)clearDestinationPreview();
 }
 function focusDestination(event:React.FocusEvent<HTMLDivElement>){
  const element=event.target instanceof Element?event.target.closest('[data-map-location]'):null;
  const location=element?.getAttribute('data-map-location');
  const id=location?destinationCardByLocation.get(location):undefined;
  if(!location||!element)return;
  const rect=element.getBoundingClientRect();
  if(id===undefined){
   setDestinationPreview(null);
   setRoadDotPreview(roadDotPreviewAt(location,rect.right,rect.top,window.innerWidth,window.innerHeight));
   return;
  }
  setRoadDotPreview(null);
  setDestinationPreview({location,id,x:Math.max(8,Math.min(window.innerWidth-236,rect.right+12)),y:Math.max(8,Math.min(window.innerHeight-192,rect.top))});
 }

 const slcRestoreRef=useRef<{zoom:number;center:{x:number;y:number}|null;labels:boolean|null}|null>(null);
 const activeMapBounds=slcPinned?saltLakeRegionalBounds:boardBounds;
 function pinSlcDetail(focus?:{x:number;y:number}){
  clearDestinationPreview();
  if(slcPinned){if(focus)centerOnPoint(focus);return;}
  preserveMapCenter();
  slcRestoreRef.current={zoom,center:mapCenterRef.current,labels:labelOverride};
  wheelAnchorRef.current=null;mapCenterRef.current=focus??saltLakeDetailCenter;
  setHoveredDot(null);setSlcPinned(true);setLabelOverride(true);
  zoomRef.current=1;setZoom(1);
 }
 function unpinSlcDetail(){
  clearDestinationPreview();
  const previous=slcRestoreRef.current;
  slcRestoreRef.current=null;setHoveredDot(null);setSlcPinned(false);wheelAnchorRef.current=null;
  if(!previous){mapCenterRef.current=null;zoomRef.current=1;setZoom(1);return;}
  setLabelOverride(previous.labels);
  mapCenterRef.current=previous.center;
  zoomRef.current=previous.zoom;setZoom(previous.zoom);
 }
 function clearSlcDetail(){clearDestinationPreview();slcRestoreRef.current=null;setSlcPinned(false);setHoveredDot(null);}
 function boardPoint(clientX:number,clientY:number){
  const matrix=mapScrollRef.current?.querySelector('svg')?.getScreenCTM();
  return matrix?new DOMPoint(clientX,clientY).matrixTransform(matrix.inverse()):null;
 }
 const centerOnPoint=useCallback((point:{x:number;y:number})=>{
  const viewport=mapScrollRef.current, board=viewport?.querySelector('svg');
  if(!viewport||!board)return;
  viewport.scrollLeft=(point.x-activeMapBounds.x)/activeMapBounds.width*board.clientWidth-viewport.clientWidth/2;
  viewport.scrollTop=(point.y-activeMapBounds.y)/activeMapBounds.height*board.clientHeight-viewport.clientHeight/2;
 },[activeMapBounds]);
 const preserveMapCenter=useCallback(()=>{
  const viewport=mapScrollRef.current, board=viewport?.querySelector('svg');
  if(!viewport||!board)return;
  mapCenterRef.current={x:activeMapBounds.x+activeMapBounds.width*(viewport.scrollLeft+viewport.clientWidth/2)/board.clientWidth,y:activeMapBounds.y+activeMapBounds.height*(viewport.scrollTop+Math.min(viewport.clientHeight,board.clientHeight)/2)/board.clientHeight};
 },[activeMapBounds]);
 function changeZoom(next:number) {
  preserveMapCenter();
  wheelAnchorRef.current=null;
  setLabelOverride(null);
  zoomRef.current=next;
  setZoom(next);
 }
 function resetMap() {
  clearMapHighlight();
  clearSlcDetail();
  mapCenterRef.current=null;
  wheelAnchorRef.current=null;
  zoomRef.current=1;
  setZoom(1);
  setLabelOverride(null);
  mapScrollRef.current?.scrollTo(0,0);
 }
 function focusDriver(id:string) {
  if(saltLakePortalContainsLocation(id)||slcPinned&&saltLakeRegionalIds.has(id)){pinSlcDetail(saltLakeRegionalPoint(id));return;}
  const point=destinationMarkerPositions.get(id)??mapPosition(id);
  if(slcPinned){clearSlcDetail();mapCenterRef.current=point;wheelAnchorRef.current=null;zoomRef.current=2.5;setLabelOverride(null);setZoom(2.5);return;}
  if(zoom>=2.5)centerOnPoint(point);
  else {mapCenterRef.current=point;wheelAnchorRef.current=null;zoomRef.current=2.5;setLabelOverride(null);setZoom(2.5);}
 }
 function findItineraryDestination(id:number){
  const target=itineraryFocus(id,viewPlayer?.pos);
  if(!target)return;
  setHighlightedHomeBase(null);setHighlightedDestination(id);
  focusMapTarget(target.focus);
 }
 function findHomeBase(id:string){
  if(!spaces[id]||!homeBases.includes(id as typeof homeBases[number]))return;
  setHighlightedDestination(null);setHighlightedHomeBase(id);
  focusMapTarget(id);
 }
 function focusMapTarget(focus:string){
  setSelected(null);clearDestinationPreview();setHoveredDot(null);
  if(saltLakePortalContainsLocation(focus))pinSlcDetail(saltLakeRegionalPoint(focus));
  else {
   const point=destinationMarkerPositions.get(focus)??mapPosition(focus);
   if(slcPinned){clearSlcDetail();mapCenterRef.current=point;wheelAnchorRef.current=null;zoomRef.current=2.5;setLabelOverride(null);setZoom(2.5);}
   else if(zoom>=2.5)centerOnPoint(point);
   else {mapCenterRef.current=point;wheelAnchorRef.current=null;zoomRef.current=2.5;setLabelOverride(null);setZoom(2.5);}
  }
  // On mobile the itinerary is below the map. Move the page to the board
  // rather than merely changing an off-screen scrollable SVG.
  requestAnimationFrame(()=>{
   const panel=boardPanelRef.current,viewport=mapScrollRef.current;
   if(!panel||!viewport)return;
   // Center within the *visible browser area*, not the full scrollable map
   // height: a tall map can extend below a laptop or phone screen.
   const top=panel.getBoundingClientRect().top;
   if(Math.abs(top)>12)panel.scrollIntoView({block:'start',behavior:'instant'});
   const board=viewport.querySelector('svg'),matrix=board?.getScreenCTM();
   if(!board||!matrix)return;
   const point=board.hasAttribute('data-salt-lake-regional-map')?saltLakeRegionalPoint(focus):destinationMarkerPositions.get(focus)??spaces[focus];
   const visible=viewport.getBoundingClientRect(),screen=new DOMPoint(point.x,point.y).matrixTransform(matrix);
   const visibleTop=Math.max(0,visible.top),visibleBottom=Math.min(window.innerHeight,visible.bottom);
   const visibleLeft=Math.max(0,visible.left),visibleRight=Math.min(window.innerWidth,visible.right);
   if(visibleBottom>visibleTop&&visibleRight>visibleLeft){viewport.scrollLeft+=screen.x-(visibleLeft+visibleRight)/2;viewport.scrollTop+=screen.y-(visibleTop+visibleBottom)/2;}
   const target=board.querySelector(`[data-itinerary-highlight="${focus}"]`);
   if(target){const box=target.getBoundingClientRect();if(box.top<0||box.bottom>window.innerHeight||box.left<0||box.right>window.innerWidth)target.scrollIntoView({block:'center',inline:'center',behavior:'instant'});}
  });
 }
 function toggleMapFullscreen() {
  preserveMapCenter();
  setMapFullscreen(value=>!value);
 }
 useLayoutEffect(()=>{
  zoomRef.current=zoom;
  const viewport=mapScrollRef.current,board=viewport?.querySelector('svg');
  if(wheelAnchorRef.current&&viewport&&board){restoreWheelAnchor(viewport,board,wheelAnchorRef.current);wheelAnchorRef.current=null;}
  else if(mapCenterRef.current){centerOnPoint(mapCenterRef.current);mapCenterRef.current=null;}
 },[zoom,mapFullscreen,slcPinned,centerOnPoint]);
 useEffect(()=>{
  const viewport=mapScrollRef.current;
  if(!viewport)return;
  const wheel=(event:WheelEvent)=>{
   const board=viewport.querySelector('svg');
   if(!board||!board.clientWidth||!board.clientHeight||!event.deltaY)return;
   event.preventDefault();
   const next=wheelMapZoom(zoomRef.current,event.deltaY,event.deltaMode,viewport.clientHeight);
   if(next===zoomRef.current)return;
   mapCenterRef.current=null;
   wheelAnchorRef.current=getWheelAnchor(viewport,board,event.clientX,event.clientY);
   zoomRef.current=next;
   setLabelOverride(null);
   setZoom(next);
  };
  viewport.addEventListener('wheel',wheel,{passive:false});
  return()=>viewport.removeEventListener('wheel',wheel);
 },[tab]);
 useEffect(()=>{
  if(!mapFullscreen)return;
  const overflow=document.body.style.overflow;
  document.body.style.setProperty('overflow','hidden');
  function escape(event:KeyboardEvent){
   if(event.key==='Escape'&&!document.querySelector('[aria-modal="true"]')){
    preserveMapCenter();setMapFullscreen(false);mapToggleRef.current?.focus();
   }
  }
  window.addEventListener('keydown',escape);
  return()=>{window.removeEventListener('keydown',escape);document.body.style.setProperty('overflow',overflow);};
 },[mapFullscreen,preserveMapCenter]);
 function mapPosition(id:string){return roadDotPosition(id)}
 function startMapPan(event:ReactPointerEvent<HTMLDivElement>){if(event.button!==0||!event.isPrimary||(event.pointerType==='touch'&&zoom<=1))return;const element=event.currentTarget;if(element.scrollWidth<=element.clientWidth&&element.scrollHeight<=element.clientHeight)return;mapPanRef.current={pointerId:event.pointerId,x:event.clientX,y:event.clientY,left:element.scrollLeft,top:element.scrollTop,moved:false};}
 function moveMapPan(event:ReactPointerEvent<HTMLDivElement>){const pan=mapPanRef.current;if(!pan||pan.pointerId!==event.pointerId)return;const dx=event.clientX-pan.x,dy=event.clientY-pan.y;if(Math.abs(dx)+Math.abs(dy)>4&&!pan.moved){pan.moved=true;setMapDragging(true);event.currentTarget.setPointerCapture(event.pointerId)}if(pan.moved){event.currentTarget.scrollLeft=pan.left-dx;event.currentTarget.scrollTop=pan.top-dy;}}
 function finishMapPan(event:ReactPointerEvent<HTMLDivElement>){const pan=mapPanRef.current;if(!pan||pan.pointerId!==event.pointerId)return;if(pan.moved){suppressMapClick.current=true;window.setTimeout(()=>{suppressMapClick.current=false},0)}mapPanRef.current=null;setMapDragging(false);if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);}
 function savedLocalGame(){
  try{const saved=localStorage.getItem('utah-game');if(saved){const local=hydrateGame(JSON.parse(saved) as Game,blackDotLocationIds);if(!local.online)return local;}}catch{}
  return null;
 }
 useEffect(()=>{
  let restored:Session|null=null;
  try{
   const saved=localStorage.getItem('utah-session'),candidate=saved?JSON.parse(saved) as Session:null;
   if(candidate&&/^[A-Z2-9]{6}$/.test(candidate.code)&&typeof candidate.token==='string'&&candidate.token&&Number.isInteger(candidate.seat)&&candidate.seat>=0&&candidate.seat<8)restored=candidate;
  }catch{}
  if(restored)setSession(restored);
  else setGame(savedLocalGame());
  setReady(true);
  let active=true;
  const refreshMap=()=>fetch('/api/map').then(response=>response.ok?response.json() as Promise<{settings?:typeof defaultMapSettings}>:null).then(data=>{if(active&&data?.settings)setMapEdits(data.settings)}).catch(()=>{});
  refreshMap();const timer=setInterval(refreshMap,15000);
  return()=>{active=false;clearInterval(timer)};
 },[]);
 useEffect(()=>{
  if(!ready)return;
  try{
   if(session)localStorage.setItem('utah-session',JSON.stringify(session));
   else localStorage.removeItem('utah-session');
   if(game&&!game.online&&!session)localStorage.setItem('utah-game',JSON.stringify(game));
  }catch{
   // Play remains available when browser storage is disabled.
  }
 },[game,ready,session]);
 async function request(action:string,extra:Record<string,unknown>={}){
  if(busyRef.current)return;busyRef.current=true;setBusy(true);if(action!=='get')setError('');
  try{
   const r=await fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...session,rev:gRef.current?.rev,...extra})});
   const d=await r.json() as {game?:Game;error?:string;token?:string;code?:string;seat:number};
   if(d.game)setGame(hydrateGame(d.game,blackDotLocationIds));
   if(!r.ok){
    if(action==='get'&&(r.status===403||r.status===404)){setSession(null);setGame(savedLocalGame());setSetup(true);}
    throw Error(d.error||'The request failed.');
   }
   if(d.token&&d.code){const next={token:d.token,code:d.code,seat:d.seat};setSession(current=>current&&current.code===next.code&&current.token===next.token&&current.seat===next.seat?current:next);}
   if(action==='create'||action==='join'){clearMapHighlight();setSetup(false);setTab('board');}
  }
  catch(e){setError(e instanceof Error?e.message:'Connection failed. Please try again.');}finally{busyRef.current=false;setBusy(false)}
 }
 useEffect(()=>{if(!session)return;request('get');const timer=setInterval(()=>request('get'),2500);return()=>clearInterval(timer)},[session?.code,session?.token]);
 useEffect(()=>{if(!game||game.phase!=='question'||game.questionDeadline===null)return;const tick=()=>{const current=gRef.current;if(!current||current.phase!=='question'||current.questionDeadline!==game.questionDeadline||current.submittedTriviaAnswer)return;const remaining=Math.max(0,Math.ceil((current.questionDeadline!-Date.now())/1000));setSecondsLeft(remaining);if(remaining===0&&!busyRef.current){if(session)request('expire-question');else{const g=structuredClone(gRef.current!);expireTriviaQuestion(g);setGame(g)}}};tick();const timer=setInterval(tick,250);return()=>clearInterval(timer)},[game?.phase,game?.questionDeadline,session?.code]);
 useEffect(()=>{if(game?.phase==='event'&&game.pendingScenario&&scenarioCards.find(c=>c.id===game.pendingScenario)?.effect==='schools')setSchoolChoices(destinations.filter(d=>d.type==='education').slice(0,game.players.length).map(d=>d.hub))},[game?.pendingScenario,game?.players.length]);
 useEffect(()=>{if(!game||!game.players[game.turn]?.bot||!['cones','roll','move','question','trivia-result','destination-choice','event','hand','card-reveal','relocate'].includes(game.phase))return;const t=setTimeout(()=>{if(session)request('bot');else setGame(old=>{if(!old)return old;let g=structuredClone(old);botTurn(g,blackDotLocationIds);return g})},1100);return()=>clearTimeout(t)},[game,session]);
 function act(action:string,to?:string,correct?:boolean,scenarioId?:string){if(session){request(action,{to,correct,scenarioId,...(action==='cone'||action==='begin-cone-move'||action==='pass-construction'?{edge:to}:{}),...(action==='relocate-cone'?{targetEdge:to}:{})});return;}if(!game)return;try{const g=structuredClone(game);if(action==='roll')roll(g);if(action==='move')moveTo(g,to!);if(action==='end')endTurn(g);if(action==='continue-trivia')continueTrivia(g);if(action==='cone')placeCone(g,to!,blackDotLocationIds);if(action==='begin-cone-move')beginConeMove(g,to!);if(action==='pass-construction')passConstruction(g,to!,scenarioId);if(action==='dismiss-construction')dismissConstructionChoice(g);if(action==='review-construction')reviewConstructionChoice(g);if(action==='wait-construction')waitAtConstruction(g);if(action==='stay-road')stayOnRoad(g);if(action==='relocate-cone')relocateCone(g,to!,blackDotLocationIds);setGame(g)}catch(e){setError(String(e))}}
 function scenarioAction(action:string,value?:string,road?:Road){if(session){request(action,{scenarioId:action==='resolve-scenario'?undefined:value,choice:action==='resolve-scenario'?value:undefined,road});return}if(!game)return;try{const g=structuredClone(game);if(action==='switch-road')changeRoad(g,road!);if(action==='play-change-road')playChangeRoadCard(g,value!,road!);if(action==='play-construction-pass')playConstructionPass(g,value!);if(action==='discard-held')discardHeldCard(g,value!);if(action==='resolve-scenario')resolveScenario(g,value,blackDotLocationIds);if(action==='cancel-scenario')cancelScenario(g,value!);if(action==='expire-question')expireTriviaQuestion(g);setGame(g)}catch(e){setError(String(e))}}
 function submitAnswer(response:string){if(session){request('submit-trivia-answer',{triviaAnswer:response});return;}if(!game)return;try{const g=structuredClone(game);submitTriviaAnswer(g,response);setError('');setGame(g)}catch(e){setError(e instanceof Error?e.message:String(e))}}
 function destinationChoice(play:boolean){if(session){request('choose-destination',{play});return}if(!game)return;try{const g=structuredClone(game);chooseDestination(g,play);setGame(g)}catch(e){setError(String(e))}}
 function drawnCardAction(action:'keep-card-private'|'show-card',id:string,recipientSeat?:number){if(session){request(action,{scenarioId:id,recipientSeat});return}if(!game)return;try{const g=structuredClone(game);if(action==='keep-card-private')keepCardPrivate(g,id);else if(recipientSeat!==undefined)showCardToPlayer(g,id,recipientSeat);setGame(g)}catch(e){setError(String(e))}}
 function dismissReveal(revealId:string){if(session){request('dismiss-card-reveal',{revealId});return}if(!game)return;try{const g=structuredClone(game);dismissCardReveal(g,revealId,g.turn);setGame(g)}catch(e){setError(String(e))}}
 function askRoadChange(to:string,road:Road){if(session){request('begin-road-change',{to,road});return}if(!game)return;try{const g=structuredClone(game);beginRoadChange(g,to,road);setGame(g)}catch(e){setError(String(e))}}
 function decideRoadChange(confirm:boolean){if(session){request('confirm-road-change',{confirm});return}if(!game)return;try{const g=structuredClone(game);confirmRoadChange(g,confirm);setGame(g)}catch(e){setError(String(e))}}
 function changePlayerCount(h:number,b:number){setHumans(h);setBots(b);const total=h+b;setStopMix(m=>({easy:Math.min(m.easy,Math.floor(32/total)),hard:Math.min(m.hard,Math.floor(40/total)),education:Math.min(m.education,Math.floor(8/total))}))}
 function startLocal(){try{clearMapHighlight();const next=createGame(humans,bots,name.trim()||'You',false,stopMix);setSession(null);setGame(next);setSetup(false);setError('');setTab('board')}catch(e){setError(e instanceof Error?e.message:'Could not start the game.')}}
 const saltFlatsCenter=projectRoadPoint([-113.73,40.81]);const p=game?.players[game.turn];const mine=!!game&&(!session||game.turn===session.seat)&&!p?.bot;const viewPlayer=game?.players[session?.seat??game.turn];const moves=game?reachableRoadMoves(game):[];const alternateMoves=game?roadChangeOptions(game):[];const constructionPrompt=!!game&&game.phase==='move'&&mine&&!setup&&selected===null&&!(session&&game.cardReveals?.[0])&&!game.roadChoicePending&&!game.constructionPromptDismissed&&nearbyCones(game).length>0;
 function clickMapDot(id:string){if(!mine||busy||game?.phase!=='move')return;const moveEdge=moves.find(edge=>edge.to===id);if(moveEdge){act('move',id);return;}const changeEdge=alternateMoves.find(edge=>edge.to===id);if(changeEdge)askRoadChange(id,changeEdge.road);}
 function handleMapClick(event:ReactMouseEvent<HTMLDivElement>) {
  if(suppressMapClick.current){event.preventDefault();event.stopPropagation();return;}
  const target=event.target instanceof Element?event.target:null;
  const marker=target?.closest('[data-map-location]');
  const exact=marker?.getAttribute('data-map-location');
  if(!slcPinned&&target?.closest('[data-slc-square]')){event.preventDefault();event.stopPropagation();pinSlcDetail();return;}
  if(!mine||busy||!game||!['cones','relocate','move'].includes(game.phase))return;
  const conePhase=game.phase==='cones'||game.phase==='relocate';
  const choices=(conePhase?[...blackDotLocationIds].filter(id=>!occupiedCones.has(id)):[...new Set([...moves,...alternateMoves].map(edge=>edge.to))]).filter(id=>slcPinned?saltLakeRegionalIds.has(id):!saltLakePortalContainsLocation(id));
  const select=(id:string)=>{event.preventDefault();event.stopPropagation();clearDestinationPreview();setError('');if(conePhase)act(game.phase==='cones'?'cone':'relocate-cone',id);else clickMapDot(id);};
  // Respect the actual clicked marker, even at a crowded intersection.
  if(exact&&choices.includes(exact)){select(exact);return;}
  if(exact&&game.phase==='move'&&nearbyCones(game).includes(exact)){event.preventDefault();event.stopPropagation();setError('');act('review-construction');return;}
  // A deliberate click on a different visible marker is not a request to
  // drive to whatever nearby eligible location happens to be closest.
  if(exact){if(game.phase==='move'&&!destinationHubIds.has(exact)){event.preventDefault();event.stopPropagation();setError('Choose a highlighted, connected dot for this roll.');}return;}
  const board=event.currentTarget.querySelector('svg'),matrix=board?.getScreenCTM();
  if(!matrix)return;
  const tapRadius=window.matchMedia('(pointer: coarse)').matches?22:12;
  let nearest:string|undefined,best=tapRadius;
  for(const id of choices){
   if(!conePhase&&!moves.some(move=>move.to===id))continue;
   const point=slcPinned?saltLakeRegionalPoint(id):destinationMarkerPositions.get(id)??mapPosition(id);
   const screen=new DOMPoint(point.x,point.y).matrixTransform(matrix);
   const distance=Math.hypot(screen.x-event.clientX,screen.y-event.clientY);
   if(distance<=best){nearest=id;best=distance;}
  }
  if(nearest)select(nearest);
 }
 const occupiedCones=new Set(game?.players.flatMap(driver=>driver.cones));
 const inConePhase=!!game&&mine&&(game.phase==='cones'||game.phase==='relocate');
 const highlightedLocations=new Set(highlightedHomeBase?[highlightedHomeBase]:highlightedDestination===null?[]:destinationHubs(highlightedDestination));
 const relevantLabels=new Set(viewPlayer?.cards.filter(id=>!viewPlayer?.visited.includes(id)).flatMap(id=>{
  const destination=destinations.find(d=>d.id===id);return destination?destinationHubs(destination):[];
 }));
 if(viewPlayer){relevantLabels.add(viewPlayer.pos);relevantLabels.add(viewPlayer.homeBase);}
 const lastDriverLocation=useRef<string|null>(null);
 useEffect(()=>{
  if(!game||!mine||tab!=='board'||!['roll','move'].includes(game.phase))return;
  const current=game.players[game.turn]?.pos;
  if(!current)return;
  const key=game.turn+':'+current;
  if(lastDriverLocation.current===key)return;
  lastDriverLocation.current=key;
  if(saltLakePortalContainsLocation(current)&&!slcPinned)pinSlcDetail(saltLakeRegionalPoint(current));
  else if(slcPinned&&!saltLakeRegionalIds.has(current))focusDriver(current);
 },[game?.turn,game?.players[game?.turn??0]?.pos,game?.phase,mine,tab]);
 const activeLabelIds=new Set([...moves,...alternateMoves].map(edge=>edge.to));
 const showDetail=labelOverride??zoom>=2;
 const showDestinations=labelOverride??zoom>=1.5;
 const showTowns=labelOverride??zoom>=3;
 async function copyInvite(){if(!session)return;try{await navigator.clipboard.writeText(`Join my Tour of Utah game: ${location.origin}\nGame code: ${session.code}`);setError('Game invitation copied.')}catch{setError(`Share this site link and game code ${session.code}.`)}}
 return <div className="app"><header><a className="brand" href="/" aria-label="Tour of Utah home"><img className="brand-logo" src="/tour-of-utah-logo.svg" width={254} height={64} alt="Tour of Utah — The Road Trip Game"/></a><nav><button className={tab==='board'?'active':''} onClick={()=>setTab('board')}><MapIcon size={17}/>Game board</button><button className={tab==='cards'?'active':''} onClick={()=>{clearDestinationPreview();setTab('cards')}}><Flag size={17}/>Destinations</button><a href="/rules" target="_blank"><BookOpen size={17}/>Rule book</a></nav><button className="outline" onClick={()=>setSetup(true)}><Users size={16}/>New game</button></header>
 <div className="intro"><div><p className="eyebrow">A LITTLE LUCK. A LOT OF OPEN ROAD.</p><h1>Your next adventure is a roll away.</h1><p>From the Wasatch peaks to red rock country. Take the scenic route.</p></div><div className="edition"><Mountain size={26}/><span>UTAH EXPLORER<br/><b>FIRST EDITION</b></span></div></div>
  <RollDieDialog game={game} mine={mine} blocked={!ready||setup||selected!==null||!!(session&&game?.cardReveals?.[0])} busy={busy} error={error} onRoll={()=>{setError('');setTab('board');act('roll')}} onViewBoard={()=>setTab('board')}/>
  {game?.phase==='destination-choice'&&game.pendingDestination!==null&&mine&&<div className="modal-backdrop"><section className="modal" role="dialog" aria-modal="true"><div className="modal-body"><p className="eyebrow">YOUR DESTINATION CARD</p><h2>Play {getCard(game.pendingDestination).name} now?</h2><p>This destination can be a regular road dot. Play your card to answer its trivia question, or pass through and keep moving.</p><div className="setup-actions"><button className="primary full" disabled={busy} onClick={()=>destinationChoice(true)}>Play the destination card <ArrowRight size={17}/></button><button className="outline full" disabled={busy} onClick={()=>destinationChoice(false)}>Treat it like a black dot and continue</button></div></div></section></div>}
  {game?.phase==='card-reveal'&&game.pendingScenario&&mine&&<div className="modal-backdrop"><section className="modal" role="dialog" aria-modal="true"><div className="modal-body"><p className="eyebrow">PRIVATE HOLD CARD</p><h2>{scenarioCards.find(card=>card.id===game.pendingScenario)?.title}</h2><p>{scenarioCards.find(card=>card.id===game.pendingScenario)?.text}</p><p>Keep this card private, or show it to another driver. {game.cardDrawReturnPhase==='end'?'Your turn ends after this choice.':game.cardDrawReturnPhase==='move'?'Then continue your current roll.':''}</p><div className="setup-actions"><button className="outline full" disabled={busy} onClick={()=>drawnCardAction('keep-card-private',game.pendingScenario!)}>Keep it private</button>{game.players.map((driver,index)=>index!==game.turn&&(!session||!driver.bot)&&<button className="primary full" key={index} disabled={busy} onClick={()=>drawnCardAction('show-card',game.pendingScenario!,index)}>Show it to {driver.name}</button>)}</div></div></section></div>}
  {session&&game?.phase!=='card-reveal'&&game?.cardReveals?.[0]&&<div className="modal-backdrop"><section className="modal" role="dialog" aria-modal="true"><div className="modal-body"><p className="eyebrow">A DRIVER SHARED A CARD WITH YOU</p><h2>{scenarioCards.find(card=>card.id===game.cardReveals[0].cardId)?.title}</h2><p>{scenarioCards.find(card=>card.id===game.cardReveals[0].cardId)?.text}</p><p className="small">{game.players[game.cardReveals[0].ownerSeat]?.name} chose to show you this hold card.</p><button className="primary full" disabled={busy} onClick={()=>dismissReveal(game.cardReveals[0].id)}>Got it <Check size={17}/></button></div></section></div>}
  {game?.phase==='question'&&game.pending!==null&&<TriviaQuestionDialog key={game.turn+':'+game.round+':'+game.pending+':'+game.pendingQuestion} destinationName={getCard(game.pending).name} question={game.pendingQuestion||'Share one thing you know about this place.'} secondsLeft={secondsLeft} driverName={p?.name??'Driver'} mine={mine} busy={busy} error={mine?error:''} onSubmit={submitAnswer}/>}
  {game?.phase==='trivia-result'&&game.triviaResult&&<TriviaResultDialog destinationName={getCard(game.triviaResult.cardId).name} result={game.triviaResult} driverName={p?.name??'Driver'} mine={mine} busy={busy} error={mine?error:''} onContinue={()=>act('continue-trivia')}/>}
  {game?.phase==='event'&&game.pendingScenario&&<div className="modal-backdrop"><section className="modal" role="dialog" aria-modal="true"><div className="modal-body"><p className="eyebrow">IMMEDIATE SCENARIO</p><h2>{scenarioCards.find(c=>c.id===game.pendingScenario)?.title}</h2><p>{scenarioCards.find(c=>c.id===game.pendingScenario)?.text}</p>{game.cardDrawReturnPhase==='end'&&<p className="small">You already drove to this junction. Resolve this card now, then end your turn. Any roll or one-turn mileage effect applies on your next turn.</p>}{game.cardDrawReturnPhase==='move'&&<p className="small">Resolve this card now and continue your current roll if the card allows.</p>}
   {scenarioCards.find(c=>c.id===game.pendingScenario)?.effect==='travel-friend'&&scenarioCards.find(c=>c.id===game.pendingScenario)?.friend==='choose'&&game.players.length>1?<div className="setup-actions">{game.players.map((player,i)=>i!==game.turn&&<button className="outline full" key={i} disabled={busy||!mine} onClick={()=>scenarioAction('resolve-scenario',String(i))}>Take {player.name} with you</button>)}</div>:scenarioCards.find(c=>c.id===game.pendingScenario)?.effect==='schools'?<div className="setup-actions"><p className="small">Choose a different school for every driver.</p>{game.players.map((player,i)=><label key={i}>{player.name}<select disabled={!mine||busy} value={schoolChoices[i]||''} onChange={e=>setSchoolChoices(values=>values.map((value,index)=>index===i?e.target.value:value))}>{destinations.filter(d=>d.type==='education'&&!schoolChoices.some((chosen,index)=>index!==i&&chosen===d.hub)).map(d=><option key={d.id} value={d.hub}>{getCard(d.id).name}</option>)}</select></label>)}<button className="primary full" disabled={busy||!mine||schoolChoices.length!==game.players.length||new Set(schoolChoices).size!==schoolChoices.length} onClick={()=>scenarioAction('resolve-scenario',JSON.stringify(schoolChoices))}>Send the drivers to school <ArrowRight size={17}/></button></div>:scenarioCards.find(c=>c.id===game.pendingScenario)?.effect==='ski'?<div className="setup-actions">{[['park-city','Park City'],['snowbird','Snowbird'],['logan','Beaver Mountain'],['cedar-city','Brian Head']].map(([id,label])=><button className="outline full" key={id} disabled={busy||!mine} onClick={()=>scenarioAction('resolve-scenario',id)}>{label}</button>)}</div>:scenarioCards.find(c=>c.id===game.pendingScenario)?.effect==='speeding-ticket'&&p?.hand.length?<div className="setup-actions">{p.hand.map(id=><button className="outline full" key={id} disabled={busy||!mine} onClick={()=>scenarioAction('resolve-scenario',id)}>{scenarioCards.find(c=>c.id===id)?.title||id}</button>)}</div>:scenarioCards.find(c=>c.id===game.pendingScenario)?.effect==='business-trip'&&game.players.length>1?<div className="setup-actions">{game.players.map((player,i)=>i!==game.turn&&<button className="outline full" key={i} disabled={busy||!mine} onClick={()=>scenarioAction('resolve-scenario',String(i))}>Send {player.name}</button>)}</div>:<button className="primary full" disabled={busy||!mine} onClick={()=>scenarioAction('resolve-scenario')}>{game.players.length===1&&scenarioCards.find(c=>c.id===game.pendingScenario)?.effect==='business-trip'?'Resolve solo scenario':'Resolve scenario'} <ArrowRight size={17}/></button>}
   {p?.hand.filter(id=>scenarioCards.find(c=>c.id===id)?.effect==='cancel-event').map(id=><button className="text-btn" key={id} disabled={busy||!mine} onClick={()=>scenarioAction('cancel-scenario',id)}>Cancel this event with {scenarioCards.find(c=>c.id===id)?.title}</button>)}{!mine&&<p className="small">Waiting for the active driver to resolve this card.</p>}</div></section></div>}
  {constructionPrompt&&p&&game&&<ConstructionConeDialog game={game} busy={busy} error={error} onWait={()=>{setError('');act('wait-construction')}} onDismiss={()=>{setError('');act('dismiss-construction')}} onMoveCone={id=>{setError('');act('begin-cone-move',id)}} onPass={(id,cardId)=>{setError('');act('pass-construction',id,undefined,cardId)}}/>}
  {mine&&game?.phase==='move'&&game.roadChoicePending&&game.roadChangeDot&&game.roadChangeType&&<div className="modal-backdrop"><section className="modal" role="dialog" aria-modal="true"><div className="modal-body"><p className="eyebrow">ROAD CHANGE</p><h2>Switch to {game.roadChangeType}?</h2><div className="road-change-labels"><span>Current road</span><RoadColorBadge road={p?.road??null} route={p?currentRouteName(p):undefined}/><span>New road</span><RoadColorBadge road={game.roadChangeType} route={p?roadRouteName(p.pos,game.roadChangeDot,game.roadChangeType):undefined}/></div><p>You chose {spaces[game.roadChangeDot].name}. Switching colors draws a scenario card. {game.movedThisTurn?'Resolve it now, then your turn ends.':'Resolve it now, then continue driving if the card allows.'}</p><div className="setup-actions"><button className="primary full" disabled={busy} onClick={()=>decideRoadChange(true)}>Draw and play card now</button><button className="outline full" disabled={busy} onClick={()=>decideRoadChange(false)}>Stay on {p?.road} and keep moving</button></div></div></section></div>}
 {error&&<div className="notice" role="status">{error}<button aria-label="Dismiss message" onClick={()=>setError('')}><X size={16}/></button></div>}
  {tab==='board'?<main className="game-layout"><section ref={boardPanelRef} className="board-panel"><div className="panel-top"><div><span className="live-dot"/>{game?.phase==='won'?'TRIP COMPLETE':game?.phase==='lobby'?'WAITING AT THE START':game?.phase==='cones'?`${p?.name??'DRIVER'} PLACING CONES`:game?.phase==='event'?'SCENARIO CARD':game?.phase==='hand'?'HAND LIMIT':game?'ON THE ROAD':'EXPLORE THE BOARD'}</div><span>{slcPinned?'SALT LAKE COUNTY · REGIONAL MAP':session?`ROOM ${session.code}`:'UTAH, NEIGHBORING STATES & THE FOUR CORNERS'}</span></div><div className={`map-wrap play-map${showDetail?' shows-detail':''}${showDestinations?' shows-destinations':''}${mapFullscreen?" map-fullscreen":""}`}>
  <div className="play-map-toolbar">
   <p className="play-map-hint">{inConePhase?'Tap an outlined dot to set a cone.':mine&&game?.phase==='move'?'Click any yellow dot within your roll. Other road colors require a card.':mine&&game?.phase==='roll'?'Roll the die to reveal the yellow movement dots.':slcPinned?'Regional road map · Back to Utah to leave.':'Select the Salt Lake square for its detailed map.'}</p>
   {(highlightedDestination!==null||highlightedHomeBase!==null)&&<span className="itinerary-map-target" role="status"><span className="itinerary-target-swatch" aria-hidden="true"/><span>Highlighted: <strong>{highlightedHomeBase?spaces[highlightedHomeBase].name+' · Home base':getCard(highlightedDestination!).name}</strong></span><button type="button" aria-label={highlightedHomeBase?'Clear highlighted home base':'Clear highlighted destination'} onClick={clearMapHighlight}><X size={14}/></button></span>}
   <span className="map-navigation-hint">Wheel: zoom · Left-drag: pan · Salt Lake square: regional map</span><div className="play-map-controls" role="group" aria-label="Map controls">
    <button aria-pressed={showDestinations} onClick={()=>setLabelOverride(!showDestinations)} aria-label={showDestinations?'Show fewer map labels':'Show all map labels'} title={showDestinations?'Show fewer labels':'Show all labels'}>Labels</button>
    {p&&<button onClick={()=>focusDriver(p.pos)} aria-label="Find active driver" title={`Find ${p.name}`}><LocateFixed size={17}/></button>}
    <button onClick={()=>changeZoom(Math.max(minMapZoom,zoom-.5))} disabled={zoom<=minMapZoom} aria-label="Zoom out" title="Zoom out">−</button>
    <button onClick={()=>changeZoom(Math.min(maxMapZoom,zoom+.5))} disabled={zoom>=maxMapZoom} aria-label="Zoom in" title="Zoom in">+</button>
    <button className="slc-detail-toggle" aria-pressed={slcPinned} onClick={()=>slcPinned?unpinSlcDetail():pinSlcDetail()} aria-label={slcPinned?'Back to Utah map':'Salt Lake County map'} title={slcPinned?'Return to previous Utah map view':'Open separate regional map'}>{slcPinned?'← Back to Utah':'SLC map'}</button>
    <button onClick={resetMap} aria-label="Reset map view" title="Reset map view"><RotateCcw size={16}/></button>
    <button ref={mapToggleRef} onClick={toggleMapFullscreen} aria-pressed={mapFullscreen} aria-label={mapFullscreen?"Exit full-screen map":"Expand map"} title={mapFullscreen?"Exit full-screen map":"Expand map"}>{mapFullscreen?<Minimize2 size={16}/>:<Maximize2 size={16}/>}</button>
   </div>
  </div>
  <div className="map-board-viewport">
  {game&&p&&!['lobby','cones','won'].includes(game.phase)&&<CurrentRoadStatus driver={p} moving={mine&&game.phase==='move'} regional={slcPinned}/>}
  <div ref={mapScrollRef} className={`map-scroll${mapDragging?' is-dragging':''}`} onPointerDown={event=>{clearDestinationPreview();startMapPan(event)}} onPointerOver={hoverDestination} onPointerOut={leaveDestination} onPointerLeave={clearDestinationPreview} onFocus={focusDestination} onBlur={clearDestinationPreview} onScroll={clearDestinationPreview} onPointerMove={moveMapPan} onPointerUp={finishMapPan} onPointerCancel={finishMapPan} onLostPointerCapture={finishMapPan} onClickCapture={handleMapClick} onDragStart={event=>event.preventDefault()} style={{touchAction:zoom>1?'none':'pan-y pinch-zoom',cursor:mapDragging?'grabbing':'grab'}}>{slcPinned?<SaltLakeRegionalMap game={game} mine={mine} busy={busy} moves={moves} alternateMoves={alternateMoves} zoom={zoom} clickMapDot={clickMapDot} onDestination={setSelected} highlightedLocations={highlightedLocations} onCone={id=>act(game?.phase==='cones'?'cone':'relocate-cone',id)}/>:<svg data-utah-map="true" role="group" aria-label="Road trip game board with destinations and real road routes across Utah and nearby states" viewBox={boardViewBox} style={{width:`${zoom*100}%`,maxWidth:'none'}}>
  <rect x="0" y="0" width="920" height="1110" fill="#f3f2e9"/><TerrainRelief/>{<g key={bookCliffsShape.name}><polygon points={bookCliffsShape.points.map(point=>point.x+','+point.y).join(' ')} fill="#d9d1b6" stroke="#b9ad8d" strokeWidth="1.5" opacity=".53"><title>Book Cliffs · just north of Green River</title></polygon><text x={bookCliffsShape.label.x} y={bookCliffsShape.label.y} textAnchor="middle" dominantBaseline="middle" className="geography terrain-label">BOOK CLIFFS</text></g>}<polygon points={saltFlatsShape.map(point=>point.x+','+point.y).join(' ')} fill="#dfe0e1" stroke="#cfd1d3" strokeWidth="1.2" opacity=".95"><title>Bonneville Salt Flats within Utah</title></polygon><MapRiverLines/><MapLakePolygons/>{riverLabels.map(label=><text data-river-label={label.name} key={label.name} x={label.x} y={label.y} textAnchor="middle" className="geography water-label">{label.name}</text>)}{stateBoundaryShapes.flatMap((state,stateIndex)=>state.rings.map((ring,ringIndex)=><polyline key={`state-${stateIndex}-${ringIndex}`} points={ring.map(point=>`${point.x},${point.y}`).join(' ')} fill="none" stroke="#919b89" strokeWidth="1.7" strokeLinejoin="round" opacity=".78"><title>{`${state.name} state boundary · U.S. Census Bureau TIGERweb`}</title></polyline>))}{stateLabels.map(label=><text key={label.name} x={label.x} y={label.y} textAnchor="middle" className="geography">{label.name}</text>)}
  <g data-road-casings="true" pointerEvents="none">{paintedRoadSegments.map((segment,i)=>{const width=roadStrokeWidth(segment);return <polyline key={i} data-road-casing="true" points={segment.points.map(p=>`${p.x},${p.y}`).join(' ')} fill="none" stroke="#f3f2e9" strokeWidth={width+1.1} strokeLinecap="round" strokeLinejoin="round"/>})}</g>
  {paintedRoadSegments.map((segment,i)=>{const type=segment.road,width=roadStrokeWidth(segment),points=segment.points.map(p=>`${p.x},${p.y}`).join(' '),marker=interstateRouteMarkers.find(item=>(item.a===segment.a&&item.b===segment.b)||(item.a===segment.b&&item.b===segment.a));return <g key={`road-${i}`}><polyline points={points} fill="none" stroke={roadColors[type]} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={1} data-road-centerline="true" data-road-type={segment.road} data-road-from={segment.a} data-road-to={segment.b} data-legible-bonneville-spur={segment.visuallyExaggerated?"true":undefined}><title>{`${spaces[segment.a].name} ↔ ${spaces[segment.b].name} · ${type}${segment.visuallyExaggerated?' · one move; short access road enlarged for legibility':''}${segment.estimatedMinutes===undefined?'':` · ~${Math.max(1,Math.round(segment.estimatedMinutes))} min`}`}</title></polyline>{marker&&(()=>{const a=mapPosition(marker.a),b=mapPosition(marker.b),x=(a.x+b.x)/2+marker.offsetX,y=(a.y+b.y)/2+marker.offsetY;return <g data-interstate-shield={marker.route} transform={`translate(${x},${y}) scale(.72)`} pointerEvents="none"><path d="M-9-7Q0-9 9-7L7.8 0Q6.8 5 0 9Q-6.8 5-7.8 0Z" fill="#fffef5" stroke="#173c68" strokeWidth=".8"/><path d="M-7-5.7Q0-7.1 7-5.7L6.6-3H-6.6Z" fill="#d5413d"/><path d="M-6.6-2.5H6.6L5.8 0Q5.2 4 0 7Q-5.2 4-5.8 0Z" fill={roadColors.Freeway}/><text x="0" y="2.3" textAnchor="middle" fontSize="5.1" fontWeight="800" fill="#fff">I-{marker.route}</text><title>{`Interstate ${marker.route}`}</title></g>})()}</g>})}
  <RoadRouteMarkerLayer visible={zoom>=2}/>

  {Object.values(spaces).filter(s=>!s.hub&&!saltLakePortalContainsLocation(s.id)).map(s=>{const reachable=!!mine&&game?.phase==='move'&&moves.some(e=>e.to===s.id),changeEdge=!!mine&&game?.phase==='move'?alternateMoves.find(e=>e.to===s.id):undefined,showBlackDot=!hiddenBlackDots.has(`space:${s.id}`),dotInfo=numberedBlackDots.get(`space:${s.id}`);return <g key={s.id} data-map-location={s.id} aria-label={roadDotLabel(s.id)?.heading+": "+s.name} onClick={()=>clickMapDot(s.id)} onMouseEnter={()=>{if(reachable||changeEdge||dotInfo)setHoveredDot(s.id)}} onMouseLeave={()=>setHoveredDot(current=>current===s.id?null:current)} style={{cursor:reachable||changeEdge||dotInfo?'pointer':'default'}}><circle cx={mapPosition(s.id).x} cy={mapPosition(s.id).y} r={reachable||changeEdge?roadDotHitRadius(s.id):0} fill="transparent" pointerEvents={reachable||changeEdge?'all':'none'}/>{displayJunctionIds.has(s.id)&&!reachable&&!changeEdge&&<rect x={-3} y={-3} width={6} height={6} rx={.5} transform={`translate(${s.x},${s.y}) rotate(45)`} fill="#17221c" stroke="#fffef5" strokeWidth={1} pointerEvents="none"/>}{(reachable||changeEdge||showBlackDot)&&<circle cx={mapPosition(s.id).x} cy={mapPosition(s.id).y} data-regular-road-dot={reachable||changeEdge?undefined:'true'} data-move-dot={reachable||changeEdge?'true':undefined} r={reachable||changeEdge?Math.min(3.3,roadDotHitRadius(s.id)-.2):roadDotRadius} fill={reachable?availableMoveColor:changeEdge?roadColors[changeEdge.road]:roadDotColor} stroke={reachable?availableMoveOutline:changeEdge?roadColors[changeEdge.road]:'none'} strokeWidth={(reachable||changeEdge) ? .4 : 0} pointerEvents="none"/>}{showBlackDot&&<circle cx={mapPosition(s.id).x} cy={mapPosition(s.id).y} r={roadDotHitRadius(s.id)} fill="transparent" pointerEvents="all"/>}</g>})}
  {destinations.flatMap(d=>destinationHubs(d).map(hub=>({destination:d,hub}))).filter(({hub})=>!saltLakePortalContainsLocation(hub)).map(({destination:d,hub})=>{const s=spaces[hub],marker=destinationMarkerPositions.get(hub)??{x:s.x,y:s.y,anchorX:s.x,anchorY:s.y},color=destinationStarColorForType(d.type,d.id),home=game?.players.some(driver=>driver.homeBase===hub),reachable=!!mine&&game?.phase==='move'&&moves.some(e=>e.to===hub),changeEdge=!!mine&&game?.phase==='move'?alternateMoves.find(e=>e.to===hub):undefined;return <g key={'destination-'+d.id+'-'+hub}><g className="hub" data-map-location={hub} onClick={()=>reachable?act('move',hub):changeEdge?askRoadChange(hub,changeEdge.road):setSelected(d.id)} onMouseEnter={()=>reachable&&setHoveredDot(hub)} onMouseLeave={()=>setHoveredDot(current=>current===hub?null:current)} style={{cursor:'pointer'}}><circle cx={marker.x} cy={marker.y} r={reachable||changeEdge?12:9} fill="transparent" pointerEvents="all"/><DestinationStar x={marker.x} y={marker.y} type={d.type} destinationId={d.id} moveAvailable={reachable} highlight={!reachable&&changeEdge?roadColors[changeEdge.road]:undefined} home={home}/><title>{reachable?'Click to drive to '+s.name:'Destination '+d.id+': '+getCard(d.id).name+(hub==='halls-crossing'?' · Dot #271':'')+' · '+d.type+(home?' · home base':'')}</title></g></g>})}
  {hubs.filter(([id])=>!saltLakePortalContainsLocation(id)&&!destinationHubIds.has(id)&&(!hiddenHubDots.has(id)||homeBases.includes(id as typeof homeBases[number])||activeLabelIds.has(id))).map(([id,label])=>{const home=game?.players.some(driver=>driver.homeBase===id),reachable=!!mine&&game?.phase==='move'&&moves.some(e=>e.to===id),changeEdge=!!mine&&game?.phase==='move'?alternateMoves.find(e=>e.to===id):undefined,showBlackDot=!hiddenBlackDots.has(`hub:${id}`),dotInfo=numberedBlackDots.get(`hub:${id}`);return <g key={id} className="hub" data-map-location={id} aria-label={roadDotLabel(id)?.heading+": "+label} onClick={()=>clickMapDot(id)} onMouseEnter={()=>{if(reachable||changeEdge||dotInfo)setHoveredDot(id)}} onMouseLeave={()=>setHoveredDot(current=>current===id?null:current)} style={{cursor:reachable||changeEdge||dotInfo?'pointer':'default'}}><circle cx={mapPosition(id).x} cy={mapPosition(id).y} r={reachable||changeEdge?roadDotHitRadius(id):0} fill="transparent" pointerEvents={reachable||changeEdge?'all':'none'}/>{displayJunctionIds.has(id)&&!reachable&&!changeEdge&&!homeBases.includes(id as typeof homeBases[number])&&<rect x={-3} y={-3} width={6} height={6} rx={.5} transform={`translate(${mapPosition(id).x},${mapPosition(id).y}) rotate(45)`} fill="#17221c" stroke="#fffef5" strokeWidth={1} pointerEvents="none"/>}{(reachable||changeEdge||home||homeBases.includes(id as typeof homeBases[number])||showBlackDot)&&<circle cx={mapPosition(id).x} cy={mapPosition(id).y} data-regular-road-dot={reachable||changeEdge?undefined:'true'} data-move-dot={reachable||changeEdge?'true':undefined} r={reachable||changeEdge?Math.min(3.3,roadDotHitRadius(id)-.2):roadDotRadius} fill={reachable?availableMoveColor:changeEdge?roadColors[changeEdge.road]:roadDotColor} stroke={reachable?availableMoveOutline:changeEdge?roadColors[changeEdge.road]:'none'} strokeWidth={(reachable||changeEdge) ? .4 : 0} pointerEvents="none"/>}{(showBlackDot||homeBases.includes(id as typeof homeBases[number]))&&<circle cx={mapPosition(id).x} cy={mapPosition(id).y} r={roadDotHitRadius(id)} fill="transparent" pointerEvents="all"/>}</g>})}
  {game?.players.flatMap((driver,index)=>driver.cones.filter(id=>spaces[id]&&!saltLakePortalContainsLocation(id)).map((id,coneIndex)=>{const point=mapPosition(id);return <g key={`cone-${index}-${coneIndex}`} data-map-location={id} aria-label={`Construction cone at ${spaces[id].name}`} transform={`translate(${point.x},${point.y})`}><circle r="7" fill="#d96132" stroke="#fff9ec" strokeWidth="1.7"/><path d="M0-4 3.5 2.5H-3.5Z" fill="#fff9ec"/></g>}))}
  {game?.players.flatMap((driver,index)=>driver.cones.filter(id=>id.includes('|')).map((key,coneIndex)=>{const [a,b]=key.split('|'),point={x:(mapPosition(a).x+mapPosition(b).x)/2,y:(mapPosition(a).y+mapPosition(b).y)/2};return <g key={`legacy-cone-${index}-${coneIndex}`} transform={`translate(${point.x},${point.y})`}><title>Construction cone from a saved game</title><circle r="7" fill="#d96132" stroke="#fff9ec" strokeWidth="1.7"/><path d="M0-4 3.5 2.5H-3.5Z" fill="#fff9ec"/></g>}))}
  <MapLakeLabels/><text aria-label="Bonneville Salt Flats terrain" x={saltFlatsCenter.x} y={saltFlatsCenter.y} className="geography salt-label" textAnchor="middle" pointerEvents="none" style={{fontSize:5.5,letterSpacing:'.8px'}}><tspan x={saltFlatsCenter.x} dy="-3">SALT</tspan><tspan x={saltFlatsCenter.x} dy="6">FLATS</tspan></text>
  {blackDotLocationIds.size>0&&[...blackDotLocationIds].filter(id=>!saltLakePortalContainsLocation(id)).map(id=>{const selecting=!!game&&mine&&(game.phase==='cones'||game.phase==='relocate')&&!occupiedCones.has(id),point=mapPosition(id);return <g key={`cone-dot-${id}`} data-map-location={selecting?id:undefined} aria-label={selecting?roadDotLabel(id)?.heading:undefined} onClick={event=>{if(!selecting)return;event.stopPropagation();act(game.phase==='cones'?'cone':'relocate-cone',id)}} style={{cursor:selecting?'crosshair':'default'}}><circle cx={point.x} cy={point.y} r={selecting?Math.min(4.5,roadDotHitRadius(id)):0} fill={selecting?'#fff5d4':'transparent'} stroke={selecting?'#d96132':'none'} strokeWidth="1.5" pointerEvents={selecting?'all':'none'}/></g>})}
 {game?.players.map((p,i)=>{if(saltLakePortalContainsLocation(p.pos))return null;const s=spaces[p.pos],destinationMarker=destinationMarkerPositions.get(p.pos),center=destinationMarker??mapPosition(p.pos),offsets=[[-2,-1.5],[2,-1.5],[-2,1.5],[2,1.5],[-4,-2.5],[4,-2.5],[-4,2.5],[4,2.5]], [dx,dy]=offsets[i]??[0,0];return <g key={`p${i}`} data-map-driver={i} pointerEvents="none" transform={`translate(${center.x+dx/zoom},${center.y+dy/zoom}) scale(${playerCarScale(game.turn===i,false,zoom)})`}>{game.turn===i&&<circle r="15" fill="none" stroke="#283e32" strokeWidth="2" strokeDasharray="3 2"/>}<title>{`${p.name} · car at ${s.name}`}</title><ellipse cx="0" cy="1" rx="10" ry="7" fill="#14251d55"/><path d="M-5-10 Q-7-9-8-5 L-9 3 Q-9 7-6 8 L6 8 Q9 7 9 3 L8-5 Q7-9 5-10Z" fill={colors[i]} stroke="#fffdf3" strokeWidth="1.8"/><path d="M-5-5 Q-4-8-2-8H2Q4-8 5-5L6-1H-6Z" fill="#dff1ee" stroke="#28473e" strokeWidth=".8"/><path d="M-5 1H5L4 5H-4Z" fill="#eaf2e9" stroke="#28473e" strokeWidth=".7"/><rect x="-9.5" y="-5" width="2.5" height="4" rx="1" fill="#17221c"/><rect x="7" y="-5" width="2.5" height="4" rx="1" fill="#17221c"/><rect x="-9.5" y="4" width="2.5" height="4" rx="1" fill="#17221c"/><rect x="7" y="4" width="2.5" height="4" rx="1" fill="#17221c"/><rect x="-4" y="-10" width="2.5" height="1.2" rx=".6" fill="#fff7c2"/><rect x="1.5" y="-10" width="2.5" height="1.2" rx=".6" fill="#fff7c2"/></g>})}
  {hoveredDot&&!saltLakePortalContainsLocation(hoveredDot)&&!destinationHubIds.has(hoveredDot)&&game?.phase==='move'&&mine&&moves.some(e=>e.to===hoveredDot)&&spaces[hoveredDot]&&<g transform={`translate(${(destinationMarkerPositions.get(hoveredDot)??mapPosition(hoveredDot)).x},${(destinationMarkerPositions.get(hoveredDot)??mapPosition(hoveredDot)).y})`} pointerEvents="none"><path d="M-6-6 6 6 M6-6-6 6" fill="none" stroke="#fffef5" strokeWidth="5" strokeLinecap="round"/><path d="M-6-6 6 6 M6-6-6 6" fill="none" stroke="#27382e" strokeWidth="2.2" strokeLinecap="round"/></g>}
  <defs><marker id="map-label-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 6 3 0 6Z" fill="#506352"/></marker></defs><g className="map-place-names">{placedMapLabels.filter(label=>!saltLakePortalContainsLocation(label.location)&&((showDetail&&(!label.detail||showTowns))||(showDestinations&&label.id.startsWith('destination-'))||overviewMapLabelIds.has(label.location)||relevantLabels.has(label.location)||activeLabelIds.has(label.location)||highlightedLocations.has(label.location))).map(label=>{const anchor={x:label.anchorX,y:label.anchorY},position=resolveMapLabelPosition(label,mapEdits.labelPositions?.[label.id],mapEdits.labelPositions),distance=Math.hypot(position.x-anchor.x,position.y-anchor.y);return <g key={label.id}>{(label.color||label.id==='cortez'?distance>18:label.detail?distance>24:distance>60)&&<line x1={position.x} y1={position.y} x2={anchor.x} y2={anchor.y} stroke={label.color?destinationStarColorForType((destinationCardByLocation.get(label.location)??0)>=73?'education':undefined,destinationCardByLocation.get(label.location)):"#506352"} strokeWidth={label.color?".55":".8"} opacity=".6" markerEnd={label.color?undefined:"url(#map-label-arrow)"} pointerEvents="none"/>}<text data-town-label={label.detail?label.location:undefined} data-destination-label={label.id.startsWith('destination-')?label.location:undefined} aria-label={label.text} style={{fill:label.color,...(mapLabelLines(label.text).length>1?{fontSize:'3.6px'}:{})}} x={position.x} y={position.y} textAnchor="middle" dominantBaseline="middle" className={label.home?'start-place-name':label.id.startsWith('destination-')?'destination-place-name':label.detail?'town-place-name':undefined}>{mapLabelLines(label.text).length===1?label.text:mapLabelLines(label.text).map((line,index)=><tspan key={index} x={position.x} y={position.y+(index-.5)*4.6}>{line}</tspan>)}</text></g>})}</g>
  <text x={boardBounds.x+8} y="1094" className="map-note" paintOrder="stroke" stroke="#f3f2e9" strokeWidth="4">ROAD DATA: OSM/OSRM · UGRC · STATE BOUNDARIES: U.S. CENSUS · RELIEF/WATER: USGS, OSM · NOT FOR NAVIGATION</text>
  {[...highlightedLocations].filter(id=>!saltLakePortalContainsLocation(id)).map(id=>{const point=destinationMarkerPositions.get(id)??spaces[id];return point?<ItineraryTargetRing key={id} id={id} x={point.x} y={point.y}/>:null})}
  {/* Put the actual eligible click targets above nearby dots, labels, and stars.
      Keep the visual mark and hit geometry on the same displayed center. */}
  {mine&&game?.phase==='move'&&[...new Set([...moves,...alternateMoves].map(edge=>edge.to))].filter(id=>!saltLakePortalContainsLocation(id)).map(id=>{
    const point=destinationMarkerPositions.get(id)??mapPosition(id),edge=moves.find(e=>e.to===id),alternate=alternateMoves.find(e=>e.to===id);
    return <g key={'move-target-'+id} data-map-location={id} data-move-target={id} role="button" tabIndex={0} aria-label={edge?'Drive to '+spaces[id].name:'Switch to '+alternate?.road+' toward '+spaces[id].name} onClick={()=>clickMapDot(id)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();clickMapDot(id);}}} style={{cursor:'pointer'}}><circle cx={point.x} cy={point.y} r={destinationHubIds.has(id)?9:roadDotHitRadius(id)} fill="transparent" pointerEvents="all"/></g>;
  })}
  <SaltLakePortal open={()=>pinSlcDetail()} game={game} moves={mine?moves:[]} alternateMoves={mine?alternateMoves:[]}/>
  </svg>}</div>
  {roadDotPreview&&<RoadDotHoverCard preview={roadDotPreview}/>}
  {destinationPreview&&<aside role="tooltip" className="destination-hover-card" style={{left:destinationPreview.x,top:destinationPreview.y}} data-destination-hover={destinationPreview.id}><strong>{spaces[destinationPreview.location]?.name??getCard(destinationPreview.id).name}</strong><img src={`/destinations/${String(destinationPreview.id).padStart(2,'0')}.png`} alt={getCard(destinationPreview.id).name}/>{spaces[destinationPreview.location]?.name!==getCard(destinationPreview.id).name&&<small>{getCard(destinationPreview.id).name}</small>}</aside>}
  </div></div><div className="legend">{Object.entries(roadColors).map(([n,c])=><span key={n}><i style={{background:c}}/>{n}</span>)}<span><b className="barrel-icon">▤</b>Player cones</span><span><b style={{color:availableMoveColor,textShadow:"0 0 1px #806006"}}>●</b> Available move</span><span>● Road junction · Travel spaces ≈ 15–20 min (shorter near junctions)</span><span><DestinationLegendIcon/>Destination (one space)</span><span><DestinationLegendIcon type="education"/>Educational destination</span><span><DestinationLegendIcon type="state-park"/>State park</span><span><DestinationLegendIcon type="national-site"/>National park / monument</span><span>Destination labels: Easy 1–32 blue · Hard 33–72 red · Education 73–80 green</span><a href="https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html" target="_blank" rel="noreferrer">State boundaries: Census TIGERweb ↗</a><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">Road data: OpenStreetMap · ODbL · OSRM ↗</a><a href="https://gis.utah.gov/products/sgid/transportation/road-centerlines/" target="_blank" rel="noreferrer">Local road segments: UGRC ↗</a></div></section>
  <aside>{game&&p?<>
  <section className="turn-card">
   <p className="eyebrow">{game.phase==='won'?'HOME SWEET HOME':game.phase==='lobby'?'YOUR ROAD TRIP CREW':game.phase==='cones'?'START-UP · PLACE CONES':`ROUND ${game.round} · ${p.bot?'COMPUTER TURN':mine?'YOUR TURN':'WAITING FOR DRIVER'}`}</p>
   <h2>{game.phase==='won'?`${game.players[game.winner!].name} wins!`:game.phase==='lobby'?'Gather your drivers':game.phase==='cones'?`${p.name}, place your cones.`:game.phase==='relocate'?'Move the cone.':game.phase==='hand'?'Your scenario hand is full.':`${p.name}, let’s roll.`}</h2>
   <p>{game.phase==='lobby'?'Share your room code to fill the human seats.':game.phase==='won'?'Trip complete.':game.phase==='cones'?'Choose any two open black dots on the map.':game.phase==='relocate'?'Choose an open black dot for the cone.':game.phase==='hand'?'Discard a card to continue driving.':<>{spaces[p.pos].name} · <button type="button" className="home-base-inline" aria-label={`Find ${p.name}’s home base: ${spaces[p.homeBase].name}`} onClick={()=>findHomeBase(p.homeBase)}>Home base: {spaces[p.homeBase].name} <LocateFixed size={13}/></button></>}</p>
   {!['lobby','cones','won'].includes(game.phase)&&<div className="sidebar-road-status"><small>Current road</small><RoadColorBadge road={p.road} route={currentRouteName(p)}/></div>}
   {game.phase==='lobby'?<><div className="room-code">{session?.code}</div><button className="primary" onClick={copyInvite}><Copy size={17}/>Copy invitation</button><p className="small">{game.connectedHumans??0} of {game.humans} human drivers joined. Guests also need access to this site.</p>{session?.seat===0&&<button className="outline full" disabled={busy||(game.connectedHumans??0)<game.humans} onClick={()=>request('start')}>Begin cone placement <ArrowRight size={17}/></button>}</>:game.phase==='won'?<button className="primary" onClick={()=>setSetup(true)}>Plan another trip <ArrowRight size={18}/></button>:game.phase==='cones'?<><div className="roll-area"><div className="die">{p.cones.length}/2</div><div><strong>{2-p.cones.length} cone{p.cones.length===1?'':'s'} left to place</strong><span>Current driver: {p.name}</span></div></div><p className="small route-prompt">Click any highlighted black dot. Each driver places two cones before the first roll; no two cones can share a dot.</p>{!mine&&<p className="small">Waiting for this driver to place cones.</p>}</>:game.phase==='relocate'?<><div className="roll-area"><div className="die">⚅</div><div><strong>Roll of 6: move the cone</strong><span>Your movement points are unchanged.</span></div></div><p className="small route-prompt">Select an orange-highlighted black dot for the cone.</p></>:<>
    {game.phase!=='hand'&&<><div className="roll-area"><div className="die">{game.roll?['','⚀','⚁','⚂','⚃','⚄','⚅'][game.roll]:'⚄'}</div><div><strong>{game.phase==='move'?`${game.left} spaces left`:'Ready for the road'}</strong><span>{game.phase==='move'&&game.roll===5?'A 5 passes construction cones':game.phase==='move'?'Choose your route. Play a scenario now when changing road colors.':'Roll, then choose your route.'}</span></div></div>
    <button className="primary" disabled={busy||!mine||game.phase!=='roll'} onClick={()=>act('roll')}>{p.bot?'Computer is driving…':!mine?'Waiting for your turn':game.phase==='move'?'Choose your road below':'Roll the die'}<ArrowRight size={18}/></button></>}
    {mine&&game.phase==='move'&&<><p className="small route-prompt">Yellow dots are free to drive to within your remaining roll. Only a confirmed switch to a different road color draws a scenario card.</p><div className="route-choices">{moves.map(e=><button disabled={busy} key={e.to} onClick={()=>act('move',e.to)}><span style={{color:roadColors[e.road]}}>●</span><span>{spaces[e.to].name}<small>{e.cost} {e.cost===1?'space':'spaces'} · {roadRouteName(e.a,e.b,e.road)??e.road}{isConstruction(game,e)?' · cone crossing':''}</small></span><ChevronRight size={16}/></button>)}</div>{alternateMoves.length>0&&<><p className="small route-prompt">Change road color (optional) · {game.movedThisTurn?'play card now, then end turn':'play card now, then keep driving if allowed'}</p><div className="route-choices">{alternateMoves.map(e=><button disabled={busy} key={`${e.to}-${e.road}`} onClick={()=>askRoadChange(e.to,e.road)}><span style={{color:roadColors[e.road]}}>●</span><span>{spaces[e.to].name}<small>{roadRouteName(e.a,e.b,e.road)??e.road} · switch color (one card)</small></span><ChevronRight size={16}/></button>)}</div></>}{p.hand.length>0&&<><p className="small route-prompt">Held cards · up to 3</p><div className="route-choices">{p.hand.map(id=>{const c=scenarioCards.find(card=>card.id===id)!;return <div key={id} className="hand-card"><strong>{c.title}</strong><small>{c.text}</small>{c.effect==='switch-road'&&switchableRoads(game).map(road=><button key={road} disabled={busy} onClick={()=>scenarioAction('play-change-road',id,road)}>Play · switch to {road}</button>)}{c.effect==='construction-pass'&&nearbyCones(game).length>0&&<button disabled={busy||game.roll===5} onClick={()=>scenarioAction('play-construction-pass',id)}>Use pass on the next cone</button>}</div>})}</div></>}{nearbyCones(game).length>0&&<div className="construction-sidebar"><p><b>Construction ahead.</b> Roll a 5 or 6, or use a Construction Pass. You can stay here until your next turn.</p><button className="outline full" disabled={busy} onClick={()=>act('review-construction')}>See construction options</button><button className="text-btn" disabled={busy} onClick={()=>act('wait-construction')}>Wait here · end turn</button></div>}<button className="text-btn" disabled={busy} onClick={()=>act('end')}>End turn here</button></>}
    {mine&&game.phase==='hand'&&<><p className="small route-prompt">Your hand is full. Keep at most three hold cards: discard one you already hold or the new card.</p><div className="route-choices">{p.hand.map(id=><button disabled={busy} key={id} onClick={()=>scenarioAction('discard-held',id)}><span>−</span><span>Discard {scenarioCards.find(c=>c.id===id)?.title}<small>Keep the newly drawn card</small></span><ChevronRight size={16}/></button>)}{game.pendingScenario&&<button disabled={busy} onClick={()=>scenarioAction('discard-held',game.pendingScenario!)}><span>−</span><span>Discard new {scenarioCards.find(c=>c.id===game.pendingScenario)?.title}<small>Keep your current three cards</small></span><ChevronRight size={16}/></button>}</div></>}
   </>}
  </section>
  <section className="itinerary"><div className="section-title"><h3>{session?'Your itinerary':`${viewPlayer?.name}’s itinerary`}</h3><span>{viewPlayer?.visited.length} / {viewPlayer?.cards.length}</span></div>{viewPlayer?.cards.map((id,i)=><div className={`itinerary-destination${highlightedDestination===id?' is-highlighted':''}`} key={id}><button className="destination-row" aria-pressed={highlightedDestination===id} aria-label={`Find ${getCard(id).name} on map`} title="Highlight on map" onClick={()=>findItineraryDestination(id)}><span className={viewPlayer.visited.includes(id)?'stamp done':'stamp'}>{viewPlayer.visited.includes(id)?<Check size={16}/>:String(i+1).padStart(2,'0')}</span><span><strong>{getCard(id).name}</strong><small>{viewPlayer.visited.includes(id)?'Visited':`Destination ${id} · ${id<=32?'Easy':id<=72?'Hard':'Education'}`}</small></span><LocateFixed size={16}/></button><button type="button" className="itinerary-card-button" aria-label={`View ${getCard(id).name} card`} title="View destination card" onClick={()=>setSelected(id)}><BookOpen size={16}/></button></div>)}{viewPlayer&&<button type="button" className={`home-goal home-base-goal${highlightedHomeBase===viewPlayer.homeBase?' is-highlighted':''}`} aria-label={`Find home base: ${spaces[viewPlayer.homeBase].name} on map`} aria-pressed={highlightedHomeBase===viewPlayer.homeBase} title="Highlight home base on map" onClick={()=>findHomeBase(viewPlayer.homeBase)}><Flag size={17}/><span>Return to your assigned home base: <b>{spaces[viewPlayer.homeBase].name}</b></span><LocateFixed size={16}/></button>}{viewPlayer&&(viewPlayer.hand?.length??0)>0&&<div className="hand-summary"><strong>Held scenario cards ({viewPlayer.hand?.length??0}/3)</strong>{viewPlayer.hand?.map(id=><span key={id}>{scenarioCards.find(c=>c.id===id)?.title}</span>)}</div>}</section>
  <section className="crew"><div className="section-title"><h3>On the road</h3><span>{game.players.length} DRIVERS</span></div>{game.players.map((v,i)=><div className={`driver ${game.turn===i?'current':''}`} key={i}><Car size={20} color={colors[i]}/><span><strong>{v.name}</strong><small>{v.bot?'Computer':`Human${session?.seat===i?' · you':''}`}</small><button className="home-base-inline" type="button" aria-label={`Find ${v.name}’s home base: ${spaces[v.homeBase].name}`} onClick={()=>findHomeBase(v.homeBase)}>Home: {spaces[v.homeBase].name}</button></span><b>{v.visited.length}<small>/{v.cards.length}</small></b></div>)}</section><section className="trip-log"><h3>Trip journal</h3>{game.log.slice(0,5).map((s,i)=><p key={i}>{s}</p>)}</section></>:<section className="turn-card"><p className="eyebrow">THE OPEN ROAD IS CALLING</p><h2>Pack a little curiosity.</h2><p>Choose your stop mix, place cones, then travel the Utah road network.</p><button className="primary" onClick={()=>setSetup(true)}>Start your road trip <ArrowRight size={18}/></button></section>}
  <div className="tip"><Navigation size={20}/><p><b>Good to know</b>Switch road colors only at a connected junction and draw a scenario card. Most open-road moves represent about 15–20 minutes.</p></div></aside></main>:<main className="library"><div className="library-heading"><div><p className="eyebrow">YOUR UTAH COLLECTION</p><h2>Every stop has a story.</h2><p>80 playable destinations</p></div><input aria-label="Search destinations" placeholder="Find a destination…" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="card-grid">{cards.filter(c=>c.name.toLowerCase().includes(search.toLowerCase())).map(c=><button className="library-card" key={c.id} onClick={()=>setSelected(c.id)}><div className="card-art"><img src={`/destinations/${String(c.id).padStart(2,'0')}.png`} alt={c.name}/><span>#{String(c.id).padStart(2,'0')}</span></div><small>{destinations.some(d=>d.id===c.id)?'ON THE GAME BOARD':'LIBRARY ONLY'}</small><h3>{c.name}</h3><p>{stopTypeLabel(c.id)} stop</p><span className="text-btn">Explore card <ArrowRight size={15}/></span></button>)}</div></main>}
 <footer className="site-footer"><span>TOUR OF UTAH <b>•</b> Made for the journey.</span><span>1–8 drivers · Human & computer play · First edition · <a href="/admin/map">Map admin</a></span></footer>
  {(!ready||(session&&!game&&!setup&&!error))&&<div className="modal-backdrop"><section className="modal"><div className="modal-body" role="status"><h2>Resuming your road trip…</h2></div></section></div>}
 {ready&&(setup||(!game&&(!session||error)))&&<div className="modal-backdrop"><section className="modal setup" role="dialog" aria-modal="true" aria-labelledby="setup-title">{game&&<button className="close" aria-label="Close setup" onClick={()=>setSetup(false)}><X/></button>}<div className="setup-art"><Mountain size={47}/><span>LET’S TAKE THE LONG WAY HOME</span></div><div className="modal-body"><p className="eyebrow">WELCOME TO TOUR OF UTAH</p><h2 id="setup-title">Build your road trip.</h2><p>A solo adventure, a family game night, or a convoy of friends.</p><label>Your driver name<input maxLength={24} placeholder="e.g. Canyon Cruiser" value={name} onChange={e=>setName(e.target.value)}/></label><div className="setup-grid"><label>Human drivers<select value={humans} onChange={e=>changePlayerCount(+e.target.value,Math.min(bots,8-(+e.target.value)))}>{Array.from({length:8},(_,i)=><option key={i} value={i+1}>{i+1} {i===0?'human':'humans'}</option>)}</select></label><label>Computer drivers<select value={bots} onChange={e=>changePlayerCount(humans,+e.target.value)}>{Array.from({length:9-humans},(_,i)=><option key={i} value={i}>{i} {i===1?'computer':'computers'}</option>)}</select></label></div><p className="eyebrow stop-heading">PLAYER 1 CHOOSES THE TRIP</p><p>Three stops per driver is a good starting point for a group game. Easy stops are closer to Salt Lake City. Choose more for a longer trip.</p><div className="setup-grid stop-grid">{([['easy','Easy stops',32],['hard','Hard stops',40],['education','Education stops',8]] as const).map(([type,label,pool])=><label key={type}>{label}<select value={stopMix[type]} onChange={e=>setStopMix(m=>({...m,[type]:+e.target.value}))}>{Array.from({length:Math.floor(pool/(humans+bots))+1},(_,i)=><option key={i} value={i}>{i}</option>)}</select></label>)}</div><p className="small">{stopMix.easy+stopMix.hard+stopMix.education} stops per driver · Cards are dealt randomly with no duplicates.</p><div className="setup-actions"><button className="primary" onClick={startLocal}>Play on this device <ArrowRight size={17}/></button><button className="outline full" disabled={busy} onClick={()=>request('create',{humans,bots,stopMix,name:name.trim()||'Host'})}>Create online room <Users size={17}/></button></div><p className="small">{humans+bots} drivers total · Local play saves automatically</p><div className="join"><label>Have a game code?<div><input aria-label="Game code" placeholder="ABC123" maxLength={6} value={code} onChange={e=>setCode(e.target.value.toUpperCase())}/><button className="dark" disabled={busy||code.length!==6} onClick={()=>request('join',{code,name:name.trim()||'Driver',token:session?.code===code?session.token:undefined})}>Join <ArrowRight size={16}/></button></div></label></div>{error&&<p className="modal-error" role="alert">{error}</p>}<a className="rules-link" href="/rules" target="_blank"><BookOpen size={15}/>Read the rule book</a></div></section></div>}
 {selected!==null&&<div className="modal-backdrop" onClick={()=>setSelected(null)}><section className="modal card-detail" role="dialog" aria-modal="true" aria-labelledby="card-title" onClick={e=>e.stopPropagation()}><button className="close" aria-label="Close card" onClick={()=>setSelected(null)}><X/></button><div className="card-art"><img src={`/destinations/${String(selected).padStart(2,'0')}.png`} alt={getCard(selected).name}/><span>DESTINATION #{selected}</span></div><div className="modal-body"><p className="eyebrow">{stopTypeLabel(selected)} · PLAYABLE DESTINATION</p><h2 id="card-title">{getCard(selected).name}</h2>{destinations.find(d=>d.id===selected)&&<p className="gateway">Collect at {destinationHubs(selected).map(hub=>spaces[hub].name).join(' or ')}</p>}<p>{getCard(selected).description||'Reach this destination to answer a trivia question.'}</p><h3>Trivia at the destination</h3><p className="small">When a player arrives, one trivia question is chosen and asked.</p></div></section></div>}
 </div>;
}
