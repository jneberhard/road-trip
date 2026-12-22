import assert from 'node:assert/strict';
import {renderToStaticMarkup} from 'react-dom/server';
import {buildVerifiedRouteMarkers,regionalVerifiedRouteMarkers,statewideVerifiedRouteMarkers} from '../lib/verified-route-markers';
import {RoadRouteMarkerLayer} from '../components/road-route-marker-layer';
import {roadMapSegments} from '../lib/game';
import {destinationMarkerPositions} from '../lib/map-display';
import {saltLakeRegionalBounds} from '../lib/slc-detail';
import {destinationStarRadius} from '../lib/destination-marker';

assert.ok(statewideVerifiedRouteMarkers.length>=45);
assert.ok(regionalVerifiedRouteMarkers.length>=3);
for(const label of ['US-6','US-89','US-40','US-191','SR-12','SR-63','SR-28','SR-95','SR-276','SR-102','SR-83','SR-303','US-89A','US-160','WY-89']){
 assert.ok(statewideVerifiedRouteMarkers.some(marker=>marker.label===label),label);
}
const markers=[...statewideVerifiedRouteMarkers,...regionalVerifiedRouteMarkers];
for(const marker of markers){
 assert.equal(marker.segment.road,marker.kind==='US'?'Highway':'State road',marker.label);
 assert.ok(roadMapSegments.includes(marker.segment),'Label on real playable road geometry');
 assert.ok(Math.hypot(marker.officialAnchor.x-marker.anchor.x,marker.officialAnchor.y-marker.anchor.y)<=.421,marker.label+' verify official anchor on same road');
 assert.ok(marker.anchor.x!==marker.position.x||marker.anchor.y!==marker.position.y);
 if(marker.routeId.startsWith('OSRM:')){
   assert.equal(marker.routeId.slice(5).replace(' ','-'),marker.label,'Neighbor OSRM step reference matches shield label');
 }else{
   assert.ok(marker.routeId.endsWith('PM')||marker.routeId.endsWith('NM'));
   assert.equal(Number(marker.routeId.slice(0,4)),marker.number,'UDOT route ID matches shield label');
 }
}
for(const marker of statewideVerifiedRouteMarkers){
 for(const star of destinationMarkerPositions.values()){
  const dx=Math.max(0,Math.abs(marker.position.x-star.x)-marker.width/2),dy=Math.max(0,Math.abs(marker.position.y-star.y)-marker.height/2);
  assert.ok(Math.hypot(dx,dy)>=destinationStarRadius,marker.label+' must avoid destination star '+star.hub);
 }
}
for(const marker of regionalVerifiedRouteMarkers){
 const b=saltLakeRegionalBounds;
 assert.ok(marker.position.x>=b.x&&marker.position.x<=b.x+b.width&&marker.position.y>=b.y&&marker.position.y<=b.y+b.height,marker.label);
}
assert.equal(renderToStaticMarkup(<svg><RoadRouteMarkerLayer visible={false}/></svg>),'<svg></svg>');
const detail=renderToStaticMarkup(<svg><RoadRouteMarkerLayer visible={true}/></svg>);
assert.equal((detail.match(/data-verified-route-marker=/g)||[]).length,statewideVerifiedRouteMarkers.length);
assert.ok(detail.includes('SR-63')&&detail.includes('US-89')&&detail.includes('#d44444')&&detail.includes('#27834d'));
assert.equal(buildVerifiedRouteMarkers(false,[]).length,0,'Never render a marker when matching road geometry is absent');
console.log(`Passed: ${statewideVerifiedRouteMarkers.length} statewide and ${regionalVerifiedRouteMarkers.length} regional verified route shields, correct colors, no star overlap, strictly detail-only rendering.`);
