import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {SaltLakeRegionalMap} from '../components/salt-lake-regional-map';
import {spaces,neighbors,roadMapSegments,isInterstateSegment,boardJunctionIds,projectRoadPoint,displayJunctionIds,createGame,hydrateGame} from '../lib/game';
import {blackDotLocationIds,numberedBlackDots} from '../lib/map-display';
import {saltLakeRegionalIds} from '../lib/slc-detail';
import belt from '../lib/slc-i215-belt.json';
import bangerter from '../lib/slc-bangerter.json';
import malad from '../lib/malad-i15-through.json';
import sr30 from '../lib/sr30-real-junction.json';
for(const {a,b,coordinates} of belt.segments){
 const segment=roadMapSegments.find(s=>s.a===a&&s.b===b&&s.road==='Freeway')!;
 assert.ok(segment,a+' → '+b);
 assert.ok(isInterstateSegment(a,b));assert.ok(neighbors(a).some(e=>e.to===b&&e.road==='Freeway'));
 assert.ok(saltLakeRegionalIds.has(a)&&saltLakeRegionalIds.has(b));
 const p=projectRoadPoint(coordinates[0] as [number,number]),q=projectRoadPoint(coordinates.at(-1)! as [number,number]);
 assert.deepEqual(segment.points[0],p);assert.deepEqual(segment.points.at(-1),q);
}
for(const id of ['junction-i215-i80-east','junction-i215-i15-south','junction-i215-i80-west','junction-i215-i15-north']){
 assert.ok(boardJunctionIds.has(id)&&blackDotLocationIds.has(id));
 assert.ok(neighbors(id).filter(e=>e.road==='Freeway').length>=3);
}
const bangerterStart='junction-i15-sr154',exit='junction-sr154-11400-south',mineJoin='salt-lake-city-bingham-canyon-mine-3';
assert.ok(neighbors('draper').some(e=>e.to===bangerterStart&&e.road==='Freeway'));
assert.ok(neighbors(bangerterStart).some(e=>e.to===exit&&e.road==='State road'));
assert.ok(neighbors(exit).some(e=>e.to===mineJoin&&e.road==='County road'));
assert.ok(neighbors(mineJoin).some(e=>e.to==='bingham-canyon-mine'));
assert.deepEqual({x:spaces[bangerterStart].x,y:spaces[bangerterStart].y},projectRoadPoint(bangerter.junction as [number,number]));
const html=renderToStaticMarkup(<SaltLakeRegionalMap game={null} mine={false} busy={false} moves={[]} alternateMoves={[]} zoom={1} clickMapDot={()=>{}} onDestination={()=>{}} onCone={()=>{}}/>);
for(const name of ['I-215','I-15','SR-154'])assert.ok(html.includes('data-regional-interstate-shield="'+name+'"'),name);
for(const name of ['I-215','I-15']){
 const re=new RegExp('data-regional-interstate-shield="'+name+'"[^>]*>.*?<rect[^>]*fill="#287fbe"','g');
 assert.ok([...html.matchAll(re)].length>=2,name+' blue shields');
}
for(const {a,b} of belt.segments){
 const part=html.match(new RegExp('data-road-from="'+a+'" data-road-to="'+b+'"[^>]*>.*?</g>'))?.[0];assert.ok(part?.includes('stroke="#287fbe"'),a+' '+b);
}
assert.ok(!spaces['i84-idaho-border']);
assert.deepEqual({x:spaces['i84-sr30-junction'].x,y:spaces['i84-sr30-junction'].y},projectRoadPoint(sr30.junction as [number,number]));
assert.equal(numberedBlackDots.get('hub:i84-sr30-junction')?.number,16);
assert.equal(neighbors('i84-sr30-junction').filter(e=>e.road==='Freeway').length,2);
assert.ok(neighbors('i84-sr30-junction').some(e=>e.road==='State road'));
assert.ok(![...numberedBlackDots.values()].some(d=>d.number===15));
assert.deepEqual({x:spaces['malad-city'].x,y:spaces['malad-city'].y},projectRoadPoint(malad.junction as [number,number]));
assert.equal(neighbors('malad-city').length,2);
for(const [id,n] of [['tremonton',14],['preston',20]] as const){
 assert.equal(numberedBlackDots.get('hub:'+id)?.number,n);
 assert.ok(!displayJunctionIds.has(id)&&blackDotLocationIds.has(id));
}
assert.ok(neighbors('tremonton').length>=3);
const legacy=createGame(1,0);legacy.players[0].pos='i84-idaho-border';legacy.players[0].cones=['i84-idaho-border'];hydrateGame(legacy,blackDotLocationIds);
assert.equal(legacy.players[0].pos,'i84-sr30-junction');assert.ok(blackDotLocationIds.has(legacy.players[0].cones[0]));
console.log('Full playable blue I-215 belt, true I15 shield anchors, Bangerter mine connection, I84/SR30 junction and Malad mainline verified.');
