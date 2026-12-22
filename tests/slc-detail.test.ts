import assert from 'node:assert/strict';
import {neighbors,spaces} from '../lib/game';
import {insideSaltLakeDetailArea,saltLakeDetailArea,saltLakePortalContainsLocation,saltLakeRegionalBounds,saltLakeRegionalIds,saltLakeRegionalLabels,saltLakeRegionalPoint} from '../lib/slc-detail';
for(const id of ['salt-lake-city','sandy','draper','bingham-canyon-mine','hogle-zoo','living-planet-aquarium']){
  assert.ok(insideSaltLakeDetailArea(spaces[id]),id+' inside approximate Salt Lake County bounds');
  assert.ok(saltLakePortalContainsLocation(id));assert.ok(saltLakeRegionalIds.has(id));
}
for(const id of ['ogden','provo','park-city','lehi'])assert.ok(!insideSaltLakeDetailArea(spaces[id]),id+' outside county portal');
assert.ok(saltLakeDetailArea.width>50&&saltLakeDetailArea.height>60);
const bounds=saltLakeRegionalBounds;
for(const id of Object.keys(spaces).filter(saltLakePortalContainsLocation))for(const edge of neighbors(id)){
  assert.ok(saltLakeRegionalIds.has(edge.to),'immediate county entry/exit preserved '+edge.to);
  const p=saltLakeRegionalPoint(edge.to);
  assert.ok(p.x>=bounds.x&&p.x<=bounds.x+bounds.width&&p.y>=bounds.y&&p.y<=bounds.y+bounds.height,'entry/exit fits in regional view');
}
assert.ok(saltLakeRegionalLabels.size>20,'Region labels county plus neighboring towns');
for(const label of saltLakeRegionalLabels.values()){
  assert.ok(label.x>=bounds.x&&label.x<=bounds.x+bounds.width);
  assert.ok(label.y>=bounds.y&&label.y<=bounds.y+bounds.height);
}
console.log('Passed: county portal, distinct regional map bounds, all immediate entry/exit points and independent local labels.');
