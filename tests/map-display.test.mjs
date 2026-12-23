import assert from 'node:assert/strict';
import { build } from 'esbuild';

const result = await build({
  stdin: { contents: "export * from './lib/map-display'; export {defaultMapSettings} from './lib/map-settings'; export {destinationStarRadius} from './lib/destination-marker'; export { destinations, destinationHubs, edges, neighbors, homeBases, roadMapSegments, spaces } from './lib/game';", resolveDir: process.cwd() },
  bundle: true, platform: 'node', format: 'esm', write: false,
});
const map = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`);
const labels = map.placedMapLabels.filter(label => label.color);
const expectedColors = { easy: '#2478cc', hard: '#d54b3f', education: '#318b57' };
let maxGap = 0;
for (const destination of map.destinations) for (const hub of map.destinationHubs(destination)) {
  const matches = labels.filter(label => label.id === `destination-${destination.id}-${hub}`);
  assert.equal(matches.length, 1, `${hub}: exactly one label`);
  const label = matches[0], marker = map.destinationMarkerPositions.get(hub);
  assert.equal(label.color, expectedColors[destination.type], `${hub}: label category color`);
  assert.equal(label.anchorX, marker.x);
  assert.equal(label.anchorY, marker.y);
  const box = map.destinationLabelBox(label.x,label.y,label.text);
  const gap = Math.hypot(Math.max(0, box.left-marker.x,marker.x-box.right), Math.max(0, box.top-marker.y,marker.y-box.bottom));
  assert.ok(gap <= 22, `${hub}: label is too distant (${gap})`);
  if(['timpanogos-cave','mount-timpanogos'].includes(hub)){assert.equal(map.mapLabelLines(label.text).length,2);assert.ok(gap<=14,hub+' compact label beside its star');}
  maxGap = Math.max(maxGap, gap);
  if (hub.startsWith('grand-canyon')) { assert.ok(label.x < marker.x); assert.equal(label.y, marker.y); }
  if (hub === 'navajo-mountain' || hub === 'rainbow-bridge') { assert.equal(label.x, marker.x); assert.ok(label.y < marker.y); }
  if (hub === 'hole-in-rock') { assert.equal(label.x, marker.x); assert.equal(label.y - marker.y, 12); }
}
function overlap(a,b){const p=map.destinationLabelBox(a.x,a.y,a.text),q=map.destinationLabelBox(b.x,b.y,b.text);return p.left<q.right+2&&p.right>q.left-2&&p.top<q.bottom+2&&p.bottom>q.top-2;}
const overlaps = [];
for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) {
  const a = labels[i], b = labels[j];
  if (overlap(a,b)) overlaps.push(`${a.text} / ${b.text}`);
}
assert.deepEqual(overlaps, [], 'Destination labels must not overlap');
console.log(`Passed: all ${labels.length} destination labels present, matching category label colors, nearby (maximum text-edge gap ${maxGap.toFixed(1)}), and non-overlapping; requested placements preserved.`);

// Destination cards must not send players to an island in the game graph.
const reachable = new Set([map.homeBases[0]]);
const queue = [...reachable];
for (const start of queue) for (const {to} of map.neighbors(start)) {
  if (!reachable.has(to)) { reachable.add(to); queue.push(to); }
}
assert.deepEqual(Object.keys(map.spaces).filter(id => !reachable.has(id)), [], 'Every road space must be reachable');
for (const id of ['tooele-spiral-jetty-9', 'tooele-spiral-jetty-10']) assert.ok(!map.spaces[id]);
const jettySegment = map.roadMapSegments.find(segment => segment.a === 'golden-spike' && segment.b === 'golden-spike-spiral-jetty-1');
assert.ok(jettySegment, 'Draw the same connection used for travel to Spiral Jetty');
assert.equal(jettySegment.road, 'County road');
console.log(`Passed: all ${reachable.size} road spaces reachable, including Spiral Jetty via Golden Spike.`);

const firstFreeway = map.paintedRoadSegments.findIndex(segment => segment.road === 'Freeway');
assert.ok(firstFreeway > 0);
assert.equal(map.paintedRoadSegments.length, map.roadMapSegments.length);
assert.ok(map.paintedRoadSegments.slice(firstFreeway).every(segment => segment.road === 'Freeway'));
assert.equal(map.roadColors.Freeway, '#287fbe');

const markers=[...map.destinationMarkerPositions.values()];
for(let i=0;i<markers.length;i++) for(let j=i+1;j<markers.length;j++){
 const a=markers[i],b=markers[j];
 assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=2*map.destinationStarRadius+1, `${a.hub}/${b.hub}: enlarged stars overlap`);
}
const saved=map.defaultMapSettings.labelPositions;
const resolved=labels.map(label=>({...label,...map.resolveMapLabelPosition(label,saved[label.id],saved)}));
for(let i=0;i<resolved.length;i++) for(let j=i+1;j<resolved.length;j++){
 const a=resolved[i],b=resolved[j];
 assert.ok(!overlap(a,b),`${a.location}/${b.location}: saved names overlap`);
}
assert.ok(map.blackDotLocationIds.size>=430,'Maintain ample cone-eligible road spaces despite intentionally removed duplicate dots');
assert.equal(new Set([...map.numberedBlackDots.values()].map(dot=>dot.number)).size,map.numberedBlackDots.size,'Visible dot numbers must be unique');
for(const id of map.destinationHubIds)assert.ok(!map.blackDotLocationIds.has(id),'Destination stars cannot accept construction cones');
console.log('Passed: enlarged stars remain separate; overlapping saved label positions automatically repaired.');
const towns=map.placedMapLabels.filter(label=>label.detail);
// Goshen Movie Set, Scofield Reservoir, and Snow College intentionally replace their redundant town stops.
assert.ok(towns.length>=27,'High zoom retains the additional towns except explicitly merged stops');
assert.ok(!towns.some(label=>label.location==='goshen'||label.location==='scofield'||label.location==='ephraim'||label.location==='dutch-john'),'Merged town stops no longer add redundant labels');
for(const id of ['beaver','payson','farmington','kaysville','sandy','draper','lehi','hurricane','myton']){
  assert.ok(towns.some(label=>label.id===id),id);
  assert.ok(!map.overviewMapLabelIds.has(id),id);
}
console.log(`Passed: ${towns.length} extra high-zoom town names generated.`);
