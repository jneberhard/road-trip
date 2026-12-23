import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {SaltLakeRegionalMap} from '../components/salt-lake-regional-map';
import {createGame} from '../lib/game';
import {playerCarScale} from '../lib/map-display';
import {maxMapZoom} from '../lib/map-zoom';
assert.equal(playerCarScale(true),.88);
assert.equal(playerCarScale(false),.64);
assert.equal(playerCarScale(true,true),1.3);
assert.equal(playerCarScale(false,true),1.3);
for(const zoom of [1,1.5,2,6,12])for(const regional of [false,true])for(const active of [false,true]){
 assert.ok(Math.abs(playerCarScale(active,regional,zoom)*zoom-playerCarScale(active,regional))<1e-9);
}
const game=createGame(2,0);game.players[0].pos='temple-square';game.players[1].pos='salt-lake-city';
const markup=renderToStaticMarkup(<SaltLakeRegionalMap game={game} mine busy={false} moves={[]} alternateMoves={[]} zoom={maxMapZoom} clickMapDot={()=>{}} onDestination={()=>{}} onCone={()=>{}} highlightedLocations={new Set()}/>);
assert.match(markup,/width:1200%/);
for(const i of [0,1]){
 const match=markup.match(new RegExp('data-regional-driver="'+i+'" transform="translate\\([^"]+\\) scale\\(([^)]+)\\)"'));
 assert.ok(match);
 assert.ok(Math.abs(Number(match[1])*maxMapZoom-1.3)<1e-9);
}
console.log('Double-size active/inactive cars with constant on-screen size, regional player markers and 12x zoom render verified.');
