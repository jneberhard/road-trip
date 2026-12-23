'use client';

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowLeft, Check, LockKeyhole, RotateCcw, Save } from 'lucide-react';
import { bookCliffsShape, destinationHubs, destinations, hubs, homeBases, interstateRouteMarkers,  projectRoadPoint, riverLabels,  saltFlatsShape, spaces, stateBoundaryShapes, stateLabels, type Road } from '../../../lib/game';
import { paintedRoadSegments, destinationHubIds, destinationMarkerPositions, hiddenBlackDots, hiddenHubDots, placedMapLabels, resolveMapLabelPosition, roadColors, roadStrokeWidth, roadDotRadius, roadDotColor, roadDotPosition, roadDotHitRadius, mapLabelLines } from '../../../lib/map-display';
import { defaultMapSettings, type MapSettings } from '../../../lib/map-settings';
import { DestinationLegendIcon, DestinationStar, destinationStarColorForType } from '../../../components/destination-star';
import {TerrainRelief} from '../../../components/map-terrain';
import {MapLakePolygons,MapLakeLabels,MapRiverLines} from '../../../components/map-water';
import {RoadDotHoverCard,roadDotPreviewAt,roadDotLabel,type RoadDotPreview} from '../../../components/road-dot-hover-card';
import {RoadRouteMarkerLayer} from '../../../components/road-route-marker-layer';
import {boardBounds,boardViewBox} from '../../../lib/map-bounds';
import {getWheelAnchor,restoreWheelAnchor,wheelMapZoom,maxMapZoom,type MapZoomAnchor} from '../../../lib/map-zoom';

const roads: Road[] = ['Freeway', 'Highway', 'State road', 'County road'];
const mapPosition = (id: string) => spaces[id];

export default function MapAdminPage() {
  const [password, setPassword] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [error, setError] = useState('');
  const [settings, setSettings] = useState<MapSettings>(defaultMapSettings);
  const [zoom, setZoom] = useState(1);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [mapPanning, setMapPanning] = useState(false);
  const [roadDotPreview,setRoadDotPreview]=useState<RoadDotPreview|null>(null);
  const [editingLabel,setEditingLabel] = useState<string|null>(null);
  const dragRef = useRef<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const wheelAnchor = useRef<MapZoomAnchor|null>(null);
  const zoomRef = useRef(1);
  const panRef = useRef<{ id: number; x: number; y: number; left: number; top: number; moved: boolean } | null>(null);

  useEffect(() => {
    if (!authenticated) return;
    fetch('/api/map').then(async response => {
      const data = await response.json() as { settings?: MapSettings; error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not load the shared map.');
      setSettings({ ...defaultMapSettings, ...(data.settings ?? {}), labelPositions: data.settings?.labelPositions ?? {} });
    }).catch(reason => setError(reason instanceof Error ? reason.message : 'Could not load the shared map.'));
  }, [authenticated]);

  useLayoutEffect(()=>{
    zoomRef.current=zoom;
    const viewport=scrollRef.current,board=viewport?.querySelector('svg');
    if(wheelAnchor.current&&viewport&&board){restoreWheelAnchor(viewport,board,wheelAnchor.current);wheelAnchor.current=null;}
  },[zoom]);

  useEffect(()=>{
    const viewport=scrollRef.current;
    if(!authenticated||!viewport)return;
    const wheel=(event:WheelEvent)=>{
      const board=viewport.querySelector('svg');
      if(!board||!event.deltaY||!board.clientWidth||!board.clientHeight)return;
      event.preventDefault();
      if(dragRef.current)return;
      const next=wheelMapZoom(zoomRef.current,event.deltaY,event.deltaMode,viewport.clientHeight,.75,maxMapZoom);
      if(next===zoomRef.current)return;
      wheelAnchor.current=getWheelAnchor(viewport,board,event.clientX,event.clientY);
      zoomRef.current=next;
      setZoom(next);
    };
    viewport.addEventListener('wheel',wheel,{passive:false});
    return()=>viewport.removeEventListener('wheel',wheel);
  },[authenticated]);

  async function authenticate(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch('/api/admin/map', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'authenticate', password }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not sign in.');
      setAuthenticated(true);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not sign in.'); }
    finally { setBusy(false); }
  }

  async function save() {
    setBusy(true); setError(''); setSaved(false);
    try {
      const response = await fetch('/api/admin/map', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password, settings }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || 'Could not save the map.');
      setSaved(true); window.setTimeout(() => setSaved(false), 3500);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not save the map.'); }
    finally { setBusy(false); }
  }

  function pointFromEvent(event: ReactPointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: boardBounds.x+Math.max(0, Math.min(boardBounds.width, (event.clientX - box.left) * boardBounds.width / box.width)), y: boardBounds.y+Math.max(0, Math.min(boardBounds.height, (event.clientY - box.top) * boardBounds.height / box.height)) };
  }
  function onMapPointerMove(event: ReactPointerEvent<SVGSVGElement>) {
    if (dragRef.current) {
      const point = pointFromEvent(event), id = dragRef.current;
      if (id.startsWith('label|')) {
        const labelId = id.slice(6);
        setSettings(previous => ({ ...previous, labelPositions: { ...previous.labelPositions, [labelId]: point } }));
      }
    }
  }
  function panStart(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary || (event.pointerType==='touch'&&zoom<=1)) return;
    if (event.currentTarget.scrollWidth<=event.currentTarget.clientWidth&&event.currentTarget.scrollHeight<=event.currentTarget.clientHeight) return;
    panRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY, left: event.currentTarget.scrollLeft, top: event.currentTarget.scrollTop, moved: false };
  }
  function panMove(event: ReactPointerEvent<HTMLDivElement>) {
    const pan = panRef.current; if (!pan || pan.id !== event.pointerId) return;
    const dx = event.clientX - pan.x, dy = event.clientY - pan.y;
    if (Math.abs(dx) + Math.abs(dy) > 4 && !pan.moved) { pan.moved = true; setMapPanning(true); event.currentTarget.setPointerCapture(event.pointerId); }
    if (pan.moved) { event.currentTarget.scrollLeft = pan.left - dx; event.currentTarget.scrollTop = pan.top - dy; }
  }
  function panEnd(event: ReactPointerEvent<HTMLDivElement>) {
    if (!panRef.current || panRef.current.id !== event.pointerId) return;
    panRef.current = null; setMapPanning(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  if (!authenticated) return <main className="admin-login"><form onSubmit={authenticate}><div className="admin-mark"><LockKeyhole size={24}/></div><p className="eyebrow">TOUR OF UTAH · ADMINISTRATION</p><h1>Map editor</h1><p>Sign in to edit the map used by every game.</p><label>Admin password<input type="password" value={password} autoFocus onChange={event => setPassword(event.target.value)} autoComplete="current-password" /></label>{error && <p className="admin-error">{error}</p>}<button className="primary" disabled={busy || !password}>{busy ? 'Checking…' : 'Open map editor'} <LockKeyhole size={16}/></button><a href="/">Return to game</a></form></main>;

  return <main className="map-admin">
    <header className="admin-header"><a href="/" className="admin-back"><ArrowLeft size={17}/> Game</a><div><p className="eyebrow">TOUR OF UTAH · ADMINISTRATION</p><h1>Map editor</h1></div><button className="primary admin-save" onClick={save} disabled={busy}>{saved ? <><Check size={16}/> Saved to shared map</> : <><Save size={16}/> Save for deployed game</>}</button></header>
    <section className="admin-layout"><aside className="admin-controls"><h2>Edit map labels</h2><p>Road colors, travel dots, and junctions are fixed to the game’s road network. Scroll to zoom, drag the map to pan, or drag a label and save. Destination labels that cover a star or another destination name are automatically repositioned.</p><div className="admin-road-legend">{roads.map(road => <div key={road}><i style={{ background: roadColors[road] }}/>{road}</div>)}<div><DestinationLegendIcon/>Destination (one space)</div><div><DestinationLegendIcon type="education"/>Educational destination</div><div><DestinationLegendIcon type="state-park"/>State park</div><div><DestinationLegendIcon type="national-site"/>National park / monument</div></div><button className="outline full" onClick={() => setSettings(defaultMapSettings)}><RotateCcw size={15}/> Reset unsaved edits</button>{error && <p className="admin-error">{error}</p>}{saved && <p className="admin-success">Map saved. The game board refreshes the shared map automatically.</p>}</aside>
      <div className="admin-board"><div className="admin-map-tools"><button onClick={() => setZoom(Math.min(maxMapZoom, zoom + .25))}>+</button><button onClick={() => setZoom(Math.max(.75, zoom - .25))}>−</button><button aria-label="Reset map view" onClick={() => { setZoom(1); if (scrollRef.current) { scrollRef.current.scrollLeft = 0; scrollRef.current.scrollTop = 0; } }}><RotateCcw size={14}/></button></div>
        <div ref={scrollRef} className={`map-scroll admin-map-scroll${mapPanning ? ' is-dragging' : ''}`} onPointerDown={event=>{setRoadDotPreview(null);panStart(event)}} onPointerOver={event=>{
          if(event.pointerType==='touch'||event.buttons!==0)return;
          const id=event.target instanceof Element?event.target.closest('[data-map-location]')?.getAttribute('data-map-location'):null;
          const next=id?roadDotPreviewAt(id,event.clientX,event.clientY,window.innerWidth,window.innerHeight):null;
          setRoadDotPreview(old=>old?.location===id?old:next);
        }} onPointerOut={event=>{
          const a=event.target instanceof Element?event.target.closest('[data-map-location]'):null;
          const b=event.relatedTarget instanceof Element?event.relatedTarget.closest('[data-map-location]'):null;
          if(a&&a!==b)setRoadDotPreview(null);
        }} onPointerLeave={()=>setRoadDotPreview(null)} onScroll={()=>setRoadDotPreview(null)} onPointerMove={panMove} onPointerUp={panEnd} onPointerCancel={panEnd} onLostPointerCapture={panEnd} onDragStart={event=>event.preventDefault()} style={{ touchAction: zoom > 1 ? 'none' : 'pan-x pan-y', cursor: mapPanning ? 'grabbing' : 'grab', userSelect:'none' }}>
          <svg viewBox={boardViewBox} style={{ width: `${zoom * 100}%`, maxWidth: 'none' }} onPointerMove={onMapPointerMove} onPointerUp={() => { dragRef.current = null; setEditingLabel(null); }} onPointerCancel={() => { dragRef.current = null; setEditingLabel(null); }}>
            <rect width="920" height="1110" fill="#f3f2e9"/>
            <TerrainRelief/>
            <polygon points={bookCliffsShape.points.map(point => `${point.x},${point.y}`).join(' ')} fill="#d9d1b6" stroke="#b9ad8d" strokeWidth="1.5" opacity=".53"/>
            <polygon points={saltFlatsShape.map(point => `${point.x},${point.y}`).join(' ')} fill="#dfe0e1" stroke="#cfd1d3" strokeWidth="1.2"/>
            <MapRiverLines/><MapLakePolygons/>
            {stateBoundaryShapes.flatMap((state, si) => state.rings.map((ring, ri) => <polyline key={`${si}-${ri}`} points={ring.map(point => `${point.x},${point.y}`).join(' ')} fill="none" stroke="#919b89" strokeWidth="1.7" opacity=".78"/>))}
            {stateLabels.map(label => <text key={label.name} x={label.x} y={label.y} textAnchor="middle" className="geography">{label.name}</text>)}
            {riverLabels.map(label => <text data-river-label={label.name} key={label.name} x={label.x} y={label.y} textAnchor="middle" className="geography water-label">{label.name}</text>)}
            <text x={bookCliffsShape.label.x} y={bookCliffsShape.label.y} textAnchor="middle" dominantBaseline="middle" className="geography terrain-label">BOOK CLIFFS</text>
            <text aria-label="Bonneville Salt Flats terrain" x={projectRoadPoint([-113.73,40.81]).x} y={projectRoadPoint([-113.73,40.81]).y} textAnchor="middle" className="geography salt-label"><tspan x={projectRoadPoint([-113.73,40.81]).x} dy="-3">SALT</tspan><tspan x={projectRoadPoint([-113.73,40.81]).x} dy="6">FLATS</tspan></text>
            <MapLakeLabels/>
            <g data-road-casings="true" pointerEvents="none">{paintedRoadSegments.map((segment,i)=>{const width=roadStrokeWidth(segment);return <polyline key={i} data-road-casing="true" points={segment.points.map(p=>`${p.x},${p.y}`).join(' ')} fill="none" stroke="#f3f2e9" strokeWidth={width+1.1} strokeLinecap="round" strokeLinejoin="round"/>})}</g>
            {paintedRoadSegments.map((segment, index) => { const type = segment.road, width = roadStrokeWidth(segment), points = segment.points.map(p => `${p.x},${p.y}`).join(' '), marker = interstateRouteMarkers.find(item => (item.a === segment.a && item.b === segment.b) || (item.a === segment.b && item.b === segment.a)); return <g key={index}><polyline points={points} fill="none" stroke={roadColors[type]} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={1} data-road-centerline="true" data-road-type={segment.road} data-road-from={segment.a} data-road-to={segment.b} pointerEvents="none" data-legible-bonneville-spur={segment.visuallyExaggerated?"true":undefined}/><title>{`${spaces[segment.a].name} ↔ ${spaces[segment.b].name} · ${type}${segment.visuallyExaggerated?' · one move; short access road enlarged for legibility':''}`}</title>{marker && (() => { const a = mapPosition(marker.a), b = mapPosition(marker.b), x = (a.x + b.x) / 2 + marker.offsetX, y = (a.y + b.y) / 2 + marker.offsetY; return <g data-interstate-shield={marker.route} transform={`translate(${x},${y}) scale(.72)`} pointerEvents="none"><path d="M-9-7Q0-9 9-7L7.8 0Q6.8 5 0 9Q-6.8 5-7.8 0Z" fill="#fffef5" stroke="#173c68" strokeWidth=".8"/><path d="M-7-5.7Q0-7.1 7-5.7L6.6-3H-6.6Z" fill="#d5413d"/><path d="M-6.6-2.5H6.6L5.8 0Q5.2 4 0 7Q-5.2 4-5.8 0Z" fill={roadColors.Freeway}/><text x="0" y="2.3" textAnchor="middle" fontSize="5.1" fontWeight="800" fill="#fff">I-{marker.route}</text><title>{`Interstate ${marker.route}`}</title></g>; })()}</g>; })}
            <RoadRouteMarkerLayer visible={zoom>=2}/>

            {Object.values(spaces).filter(space => !space.hub && !hiddenBlackDots.has(`space:${space.id}`)).map(space => { const {x,y} = roadDotPosition(space.id); return <g key={space.id} data-map-location={space.id} aria-label={roadDotLabel(space.id)?.heading+": "+space.name}><circle cx={x} cy={y} r={roadDotHitRadius(space.id)} fill="transparent" pointerEvents="all"></circle><circle cx={x} cy={y} data-regular-road-dot="true" r={roadDotRadius} fill={roadDotColor} stroke="none" pointerEvents="none"/></g>})}
            {hubs.filter(([id]) => !destinationHubIds.has(id) && (homeBases.includes(id as typeof homeBases[number])||(!hiddenHubDots.has(id)&&!hiddenBlackDots.has('hub:'+id)))).map(([id, name, x, y]) => { const point = roadDotPosition(id); return <g key={id} data-map-location={id} aria-label={roadDotLabel(id)?.heading+": "+name}><circle cx={point.x} cy={point.y} r={7} fill="transparent" pointerEvents="all"></circle><circle cx={point.x} cy={point.y} data-regular-road-dot="true" r={roadDotRadius} fill={roadDotColor} stroke="none" pointerEvents="none"/></g>})}
            {destinations.flatMap(destination => destinationHubs(destination).map(id => ({ destination, id }))).map(({ destination, id }) => { const base = destinationMarkerPositions.get(id) ?? spaces[id], point = base; return <g key={`${destination.id}-${id}`}><circle cx={point.x} cy={point.y} r="9" fill="transparent" pointerEvents="all"><title>{`Destination ${destination.id}: ${spaces[id].name}${id === 'halls-crossing' ? ' · Dot #271' : ''}`}</title></circle><DestinationStar x={point.x} y={point.y} type={destination.type} destinationId={destination.id}/></g>; })}
            <g className="map-place-names">{placedMapLabels.map(label => { const anchor = { x: label.anchorX, y: label.anchorY }, dx = anchor.x - label.anchorX, dy = anchor.y - label.anchorY, automatic = { x: label.x + dx, y: label.y + dy }, position = editingLabel===label.id ? settings.labelPositions?.[label.id] ?? automatic : resolveMapLabelPosition(label,settings.labelPositions?.[label.id],settings.labelPositions), distance = Math.hypot(position.x - anchor.x, position.y - anchor.y), labelKey = `label|${label.id}`; return <g key={label.id} className="admin-map-label" onPointerDown={event => { event.stopPropagation(); dragRef.current = labelKey; setEditingLabel(label.id); event.currentTarget.ownerSVGElement?.setPointerCapture(event.pointerId); }}><rect x={position.x - Math.max(12, label.text.length * (label.color ? 1.4 : 2.1))} y={position.y - 7} width={Math.max(24, label.text.length * (label.color ? 2.8 : 4.2))} height="14" fill="transparent" pointerEvents="all"/><text aria-label={label.text} style={{fill:label.color,...(mapLabelLines(label.text).length>1?{fontSize:'3.6px'}:{})}} x={position.x} y={position.y} textAnchor="middle" dominantBaseline="middle" className={label.home ? 'start-place-name' : label.id.startsWith('destination-') ? 'destination-place-name' : label.detail ? 'town-place-name' : undefined}>{mapLabelLines(label.text).length===1?label.text:mapLabelLines(label.text).map((line,index)=><tspan key={index} x={position.x} y={position.y+(index-.5)*4.6}>{line}</tspan>)}</text>{distance > 60 && <line x1={position.x} y1={position.y} x2={anchor.x} y2={anchor.y} stroke="#506352" strokeWidth=".8" opacity=".72" pointerEvents="none"/>}</g>; })}</g>
            <text x={boardBounds.x+8} y="1094" className="map-note" paintOrder="stroke" stroke="#f3f2e9" strokeWidth="4">ROAD DATA: OSM/OSRM · UGRC · STATE BOUNDARIES: U.S. CENSUS · RELIEF/WATER: USGS, OSM · NOT FOR NAVIGATION</text>
          </svg>
        </div>
        {roadDotPreview&&<RoadDotHoverCard preview={roadDotPreview}/>}
      </div>
    </section>
  </main>;
}
