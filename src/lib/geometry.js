export function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

export function pickRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

export function getPolygonBounds(polygon) {
  return polygon.reduce(
    (bounds, point) => ({
      minX: Math.min(bounds.minX, point.x),
      maxX: Math.max(bounds.maxX, point.x),
      minY: Math.min(bounds.minY, point.y),
      maxY: Math.max(bounds.maxY, point.y),
    }),
    { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity },
  );
}

// Ray-casting test for a point inside an arbitrary polygon.
export function isPointInPolygon(point, polygon) {
  let inside = false;

  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
    const currentPoint = polygon[index];
    const previousPoint = polygon[previous];
    const intersects =
      currentPoint.y > point.y !== previousPoint.y > point.y &&
      point.x <
        ((previousPoint.x - currentPoint.x) * (point.y - currentPoint.y)) /
          (previousPoint.y - currentPoint.y) +
          currentPoint.x;

    if (intersects) inside = !inside;
  }

  return inside;
}

export function randomPointInPolygon(polygon) {
  const bounds = getPolygonBounds(polygon);

  // The supplied park is a broad, simple polygon. This cap also keeps a broken
  // config from locking up the prototype if an invalid polygon is entered.
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const point = {
      x: randomBetween(bounds.minX, bounds.maxX),
      y: randomBetween(bounds.minY, bounds.maxY),
    };

    if (isPointInPolygon(point, polygon)) return point;
  }

  return pickRandom(polygon);
}

export function distanceBetween(first, second) {
  return Math.hypot(second.x - first.x, second.y - first.y);
}

export function pointInAnyPolygon(point, polygons) {
  return polygons.some((polygon) => isPointInPolygon(point, polygon));
}

function orientation(first, second, third) {
  const value =
    (second.y - first.y) * (third.x - second.x) -
    (second.x - first.x) * (third.y - second.y);
  if (Math.abs(value) < 0.00001) return 0;
  return value > 0 ? 1 : -1;
}

function isPointOnSegment(first, second, point) {
  return (
    point.x <= Math.max(first.x, second.x) &&
    point.x >= Math.min(first.x, second.x) &&
    point.y <= Math.max(first.y, second.y) &&
    point.y >= Math.min(first.y, second.y)
  );
}

export function doSegmentsIntersect(firstStart, firstEnd, secondStart, secondEnd) {
  const first = orientation(firstStart, firstEnd, secondStart);
  const second = orientation(firstStart, firstEnd, secondEnd);
  const third = orientation(secondStart, secondEnd, firstStart);
  const fourth = orientation(secondStart, secondEnd, firstEnd);

  if (first !== second && third !== fourth) return true;
  if (first === 0 && isPointOnSegment(firstStart, firstEnd, secondStart)) return true;
  if (second === 0 && isPointOnSegment(firstStart, firstEnd, secondEnd)) return true;
  if (third === 0 && isPointOnSegment(secondStart, secondEnd, firstStart)) return true;
  if (fourth === 0 && isPointOnSegment(secondStart, secondEnd, firstEnd)) return true;
  return false;
}

export function doesSegmentCrossPolygon(start, end, polygon) {
  if (isPointInPolygon(start, polygon) || isPointInPolygon(end, polygon)) return true;

  return polygon.some((point, index) => {
    const next = polygon[(index + 1) % polygon.length];
    return doSegmentsIntersect(start, end, point, next);
  });
}

export function isPointWalkable(point, park) {
  const insideLawn = pointInAnyPolygon(point, park.walkableAreas.map((area) => area.polygon));
  const insideObstacle = pointInAnyPolygon(point, park.obstacles.map((obstacle) => obstacle.polygon));
  return insideLawn && !insideObstacle;
}

export function randomWalkablePoint(park) {
  const lawn = pickRandom(park.walkableAreas).polygon;

  for (let attempt = 0; attempt < 160; attempt += 1) {
    const candidate = randomPointInPolygon(lawn);
    if (isPointWalkable(candidate, park)) return candidate;
  }

  return pickRandom(park.navigationNodes);
}

export function isClearRoute(start, end, park) {
  return (
    isPointWalkable(start, park) &&
    isPointWalkable(end, park) &&
    !park.obstacles.some((obstacle) => doesSegmentCrossPolygon(start, end, obstacle.polygon))
  );
}

/**
 * Tiny waypoint planner: direct paths win; otherwise try one or two lawn nodes
 * that make a visible detour around the few fixed park objects.
 */
export function findParkPath(start, destination, park) {
  if (isClearRoute(start, destination, park)) return [destination];

  const nodes = park.navigationNodes.filter((node) => isPointWalkable(node, park));
  const vertices = [start, ...nodes, destination];
  const destinationIndex = vertices.length - 1;
  const distances = Array(vertices.length).fill(Infinity);
  const previous = Array(vertices.length).fill(null);
  const visited = new Set();
  distances[0] = 0;

  // Dijkstra over the small, fully checked visibility graph. This keeps the
  // existing lightweight nodes, while allowing a safe route to use more than
  // two waypoints after a map edit closes a local direct corridor.
  while (visited.size < vertices.length) {
    let currentIndex = -1;
    let currentDistance = Infinity;
    for (let index = 0; index < vertices.length; index += 1) {
      if (!visited.has(index) && distances[index] < currentDistance) {
        currentDistance = distances[index];
        currentIndex = index;
      }
    }

    if (currentIndex === -1 || currentIndex === destinationIndex) break;
    visited.add(currentIndex);

    for (let nextIndex = 1; nextIndex < vertices.length; nextIndex += 1) {
      if (visited.has(nextIndex) || nextIndex === currentIndex) continue;
      if (!isClearRoute(vertices[currentIndex], vertices[nextIndex], park)) continue;

      const nextDistance = currentDistance + distanceBetween(vertices[currentIndex], vertices[nextIndex]);
      if (nextDistance < distances[nextIndex]) {
        distances[nextIndex] = nextDistance;
        previous[nextIndex] = currentIndex;
      }
    }
  }

  if (!Number.isFinite(distances[destinationIndex])) return [];

  const path = [];
  for (let index = destinationIndex; index !== 0; index = previous[index]) {
    path.unshift(vertices[index]);
  }
  return path;
}

function pathDistance(start, path) {
  return path.reduce(
    (total, point, index) => total + distanceBetween(index ? path[index - 1] : start, point),
    0,
  );
}

/**
 * Resolve an interaction target without rewriting its manually tuned map
 * coordinate. If a target is intentionally inside a *soft* flower boundary,
 * the dog stops at the closest reachable grass edge and interacts from there.
 * Hard-obstacle targets remain unreachable by design.
 */
export function findReachableParkTarget(start, target, park) {
  const directPath = findParkPath(start, target, park);
  if (directPath.length) return { destination: target, path: directPath };

  const insideHardObstacle = park.obstacles.some(
    (obstacle) => obstacle.type === 'hard' && isPointInPolygon(target, obstacle.polygon),
  );
  const insideSoftObstacle = park.obstacles.some(
    (obstacle) => obstacle.type === 'soft' && isPointInPolygon(target, obstacle.polygon),
  );
  if (insideHardObstacle || !insideSoftObstacle) return null;

  const candidates = [];
  for (const radius of [0.75, 1.25, 1.75, 2.25, 3]) {
    for (let step = 0; step < 24; step += 1) {
      const angle = (Math.PI * 2 * step) / 24;
      const candidate = {
        x: target.x + Math.cos(angle) * radius,
        y: target.y + Math.sin(angle) * radius,
      };
      if (!isPointWalkable(candidate, park)) continue;

      const path = findParkPath(start, candidate, park);
      if (!path.length) continue;
      candidates.push({ destination: candidate, path, score: radius * 20 + pathDistance(start, path) });
    }
  }

  if (!candidates.length) return null;
  return candidates.reduce((best, candidate) => (candidate.score < best.score ? candidate : best));
}
