import assert from 'node:assert/strict';
import {neighbors,roadMapSegments,spaces} from '../lib/game';
import {destinationMarkerPositions,paintedRoadSegments,placedMapLabels,roadColors} from '../lib/map-display';
import {destinationStarRadius} from '../lib/destination-marker';

const destination='bonneville-salt-flats';
const exit=neighbors(destination)[0].to;
const junction=spaces[exit],anchor=spaces[destination];
const actual=roadMapSegments.find(segment=>segment.a===exit&&segment.b===destination)!;
const display=paintedRoadSegments.find(segment=>segment.a===exit&&segment.b===destination)!;
const star=destinationMarkerPositions.get(destination)!;
assert.equal(neighbors(destination).length,1,'Keep a single move to the destination');
assert.equal(actual.road,'County road');
assert.equal(display.road,'County road');
assert.equal(display.estimatedMinutes,actual.estimatedMinutes);
assert.equal(roadColors[display.road],'#565b53');
assert.ok(display.visuallyExaggerated);
assert.equal(display.points.length,actual.points.length,'Display exaggerates the existing geometry, not a second road');
assert.deepEqual(display.points[0],{x:junction.x,y:junction.y});
assert.deepEqual(display.points.at(-1),{x:star.x,y:star.y});
assert.deepEqual(actual.points.at(-1),{x:anchor.x,y:anchor.y},'Keep the real parking position for gameplay');
assert.equal(anchor.x,star.anchorX);assert.equal(anchor.y,star.anchorY);
assert.ok(junction.y-star.y>=destinationStarRadius*2+6,'Visible separation exceeds star diameter');
type P={x:number;y:number};
function pointSegmentDistance(p:P,a:P,b:P){
 const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t);
}
const closestBlue=Math.min(...paintedRoadSegments.filter(segment=>segment.road==='Freeway').flatMap(segment=>segment.points.slice(1).map((point,i)=>pointSegmentDistance(star,segment.points[i],point))));
assert.ok(closestBlue>=destinationStarRadius+10,'Purple star must not obscure any blue interstate');
const label=placedMapLabels.find(label=>label.location===destination)!;
assert.equal(label.anchorX,star.x);assert.equal(label.anchorY,star.y);
console.log(`Passed: one rendered charcoal spur, ${closestBlue.toFixed(1)} map-unit clearance from I-80, true graph and parking intact.`);
