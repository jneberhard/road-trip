import assert from 'node:assert/strict';
import {spaces} from '../lib/game';
import {insideSaltLakeDetailArea,saltLakeDetailArea,saltLakeDetailLabels,saltLakePreviewBounds} from '../lib/slc-detail';
for(const id of ['salt-lake-city','sandy','draper','bingham-canyon-mine','hogle-zoo','living-planet-aquarium']) assert.ok(insideSaltLakeDetailArea(spaces[id]),id+' inside approximate Salt Lake County bounds');
for(const id of ['ogden','provo','park-city','lehi']) assert.ok(!insideSaltLakeDetailArea(spaces[id]),id+' outside county hover');
assert.ok(saltLakeDetailArea.width>50&&saltLakeDetailArea.height>60);
assert.ok(saltLakeDetailLabels.size>10,'County preview has dense region labels independently of overview');
for(const label of saltLakeDetailLabels.values()){
 assert.ok(label.x>=saltLakePreviewBounds.x&&label.x<=saltLakePreviewBounds.x+saltLakePreviewBounds.width);
 assert.ok(label.y>=saltLakePreviewBounds.y&&label.y<=saltLakePreviewBounds.y+saltLakePreviewBounds.height);
}
console.log('Passed: county-sized geographic hover region, dense local labels and preview bounds.');
