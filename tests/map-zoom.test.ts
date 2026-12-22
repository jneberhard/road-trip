import assert from 'node:assert/strict';
import {getWheelAnchor,restoreWheelAnchor,wheelMapZoom,minMapZoom,maxMapZoom} from '../lib/map-zoom';

assert.ok(wheelMapZoom(1,-240,0,700)>1.5);
assert.ok(wheelMapZoom(2,240,0,700)<2);
assert.equal(wheelMapZoom(1,800,0,700),minMapZoom);
assert.equal(wheelMapZoom(5,-800,0,700),maxMapZoom);
assert.equal(wheelMapZoom(2,-3,1,700),wheelMapZoom(2,-48,0,700));
assert.equal(wheelMapZoom(2,-1,2,700),wheelMapZoom(2,-700,0,700));
const viewport={scrollLeft:100,scrollTop:200,clientLeft:0,clientTop:0,getBoundingClientRect:()=>({left:40,top:50})} as unknown as HTMLDivElement;
const board={clientWidth:1000,clientHeight:1200} as SVGSVGElement;
const anchor=getWheelAnchor(viewport,board,240,300);
assert.deepEqual(anchor,{x:.3,y:.375,offsetX:200,offsetY:250});
restoreWheelAnchor(viewport,{clientWidth:2000,clientHeight:2400} as SVGSVGElement,anchor);
assert.equal(viewport.scrollLeft,400);
assert.equal(viewport.scrollTop,650);
console.log('Passed: wheel direction, delta normalization, zoom limits and cursor anchoring.');
