import assert from 'node:assert/strict';
import {
  allowed, boardJunctionIds, createGame, hydrateGame, move, neighbors,
  projectRoadPoint, roadChangeOptions, roadMapSegments, roll, spaces,
} from '../lib/game';

// Keep the old dot ID for already-saved players and cones.
const junction = 'price-nine-mile-canyon-1';
const destination = 'nine-mile-canyon';
assert.ok(boardJunctionIds.has(junction));
const outward = neighbors(junction).filter(edge => edge.road === 'County road');
const through = neighbors(junction).filter(edge => edge.road === 'Highway');
assert.equal(outward.length, 1, 'Exactly one spur branches off the highway');
assert.equal(through.length, 2, 'US-6/191 stays connected both directions');
const visited = new Set([junction]);
const spur = [junction];
let minutes = 0;
let current = outward[0].to;
while (true) {
  assert.ok(!visited.has(current), 'Spur is not a loop');
  visited.add(current);
  const previous = spur.at(-1)!;
  spur.push(current);
  const segment = roadMapSegments.find(item => item.a === previous && item.b === current);
  assert.ok(segment);
  assert.equal(segment.road, 'County road');
  assert.ok(segment.estimatedMinutes! >= 15 && segment.estimatedMinutes! <= 20);
  minutes += segment.estimatedMinutes!;
  const first = segment.points[0], last = segment.points.at(-1)!;
  assert.ok(Math.hypot(first.x - spaces[previous].x, first.y - spaces[previous].y) < .01);
  assert.ok(Math.hypot(last.x - spaces[current].x, last.y - spaces[current].y) < .01);
  const next = neighbors(current).filter(edge => edge.to !== previous);
  if (current === destination) {
    assert.equal(next.length, 0, 'Destination is a dead end');
    break;
  }
  assert.equal(next.length, 1);
  assert.equal(next[0].road, 'County road');
  current = next[0].to;
}
assert.equal(spur.length - 1, 6);
assert.ok(minutes > 100 && minutes < 110);
const trailhead = projectRoadPoint([-110.1666944, 39.78546111]);
assert.ok(Math.hypot(spaces[destination].x - trailhead.x, spaces[destination].y - trailhead.y) < .1);
const highwayQueue = ['price'];
const highwaySeen = new Set(highwayQueue);
for (const node of highwayQueue) for (const {to,road} of neighbors(node)) {
  if ((road === 'Highway' || road === 'Freeway') && !highwaySeen.has(to)) {
    highwaySeen.add(to);
    highwayQueue.push(to);
  }
}
assert.ok(highwaySeen.has(junction));
assert.ok(highwaySeen.has('green-river'));
assert.ok(!highwaySeen.has(destination));
const game = createGame(1, 0), driver = game.players[0];
driver.pos = junction; driver.road = 'Highway'; game.phase = 'roll';
roll(game, 4);
assert.ok(!allowed(game).some(edge => edge.to === outward[0].to));
assert.ok(roadChangeOptions(game).some(edge => edge.to === outward[0].to));
driver.road = 'County road';
move(game, outward[0].to);
assert.equal(driver.pos, outward[0].to);
assert.equal(game.left, 3);
const old = createGame(1, 0);
old.players[0].pos = junction;
old.players[0].cones = [junction];
hydrateGame(old);
assert.equal(old.players[0].pos, junction);
assert.deepEqual(old.players[0].cones, [junction]);
console.log('Passed Nine Mile Canyon: connected 6-step county-road side trip, BLM trailhead, through-highway intact, mandatory card before entry, old dot saves retained.');
