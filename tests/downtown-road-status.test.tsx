import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {createGame,roll,reachableRoadMoves,moveTo,roadChangeOptions,beginRoadChange,confirmRoadChange,neighbors,spaces,roadRouteName,hydrateGame} from '../lib/game';
import {blackDotLocationIds,numberedBlackDots} from '../lib/map-display';
import {saltLakeRegionalMarkerPositions,saltLakeRegionalIds,saltLakeRegionalPoint} from '../lib/slc-detail';
import {CurrentRoadStatus,currentRouteName,RoadColorBadge} from '../components/current-road-status';
const downtown='salt-lake-city',south='interstate-access-salt-lake-city--salt-lake-city-bingham-canyon-mine-1--2',north='junction-i15-sr268',west='junction-i215-i80-west',east='junction-i215-i80-east',belt='junction-i215-i15-south';
for(const id of ['interstate-access-salt-lake-city--salt-lake-city-bingham-canyon-mine-1--1','interstate-access-salt-lake-city--salt-lake-city-spanish-fork-1--1','interstate-access-park-city-salt-lake-city-2--salt-lake-city--1','junction-slc-400w-sr268','salt-lake-city-spanish-fork-1','salt-lake-city-spanish-fork-2']){
 assert.ok(!spaces[id],id);const g=createGame(1,0);g.players[0].pos=id;g.players[0].cones=[id];hydrateGame(g,blackDotLocationIds);assert.ok(spaces[g.players[0].pos]);assert.ok(blackDotLocationIds.has(g.players[0].cones[0]));
}
for(const n of [523,552,540,623])assert.ok(![...numberedBlackDots.values()].some(x=>x.number===n));
assert.deepEqual(neighbors(downtown).filter(e=>e.road==='Freeway').map(e=>e.to).sort(),[north,south,west].sort());
assert.deepEqual(neighbors(south).filter(e=>e.road==='Freeway').map(e=>e.to).sort(),[downtown,east,belt].sort());
assert.equal(roadRouteName(downtown,south,'Freeway'),'I-15 / I-80');
assert.equal(roadRouteName(south,east,'Freeway'),'I-80');
assert.equal(roadRouteName(downtown,west,'Freeway'),'I-80');
assert.equal(roadRouteName(north,downtown,'Freeway'),'I-15');
for(const path of [[north,downtown,south,east],[west,downtown,south,belt,'sandy','draper','junction-i15-sr154','lehi']]){
 for(let i=0;i<path.length-1;i++){
  const g=createGame(2,0);const p=g.players[0];p.pos=path[i];p.road='Freeway';p.cards=[1];g.phase='roll';roll(g,4);
  const expected=path.slice(i+1,i+5);for(let j=0;j<expected.length;j++){const target=reachableRoadMoves(g).find(e=>e.to===expected[j]);assert.ok(target);assert.ok(target.cost<=j+1);let from=path[i];for(const to of target.path){assert.ok(neighbors(from).some(e=>e.to===to&&e.road==='Freeway'));from=to;}assert.equal(from,expected[j]);if(path[0]===north)assert.deepEqual(target.path,expected.slice(0,j+1));}
  const deck=g.scenarioDeck.length;moveTo(g,expected.at(-1)!);assert.equal(p.pos,expected.at(-1));assert.equal(g.scenarioDeck.length,deck);
 }
}
const g=createGame(2,0);const p=g.players[0];p.pos=north;p.road='Freeway';p.cards=[1];g.phase='roll';roll(g,4);moveTo(g,downtown);assert.equal(currentRouteName(p),'I-15');
let html=renderToStaticMarkup(<CurrentRoadStatus driver={p} moving regional/>);assert.match(html,/Blue · Interstate \/ freeway/);assert.match(html,/I-15/);assert.match(html,/Other colors: switch with a card/);
assert.ok(roadChangeOptions(g).some(e=>e.to==='temple-square'&&e.road==='County road'));
const deck=g.scenarioDeck.length;beginRoadChange(g,'temple-square','County road');confirmRoadChange(g,true);assert.equal(p.road,'County road');assert.equal(currentRouteName(p),undefined);assert.equal(g.scenarioDeck.length,deck-1);
html=renderToStaticMarkup(<RoadColorBadge road={p.road}/>);assert.match(html,/Gray · County \/ local road/);
assert.match(renderToStaticMarkup(<RoadColorBadge road={null}/>),/No road selected/);
for(const [id,star] of saltLakeRegionalMarkerPositions)for(const dot of blackDotLocationIds)if(saltLakeRegionalIds.has(dot)){const p=saltLakeRegionalPoint(dot);assert.ok(Math.hypot(p.x-star.x,p.y-star.y)>=4.2,id+' obscures '+dot);}
console.log('Downtown: four retired dots and two unnumbered duplicates; real shared I-15/I-80 merges, north/south/east/west movement, one-card local switch, route status and old saves verified.');
