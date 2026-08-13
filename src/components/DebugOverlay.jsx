import { isPointWalkable } from '../lib/geometry';

function pointsToString(points) {
  return points.map((point) => `${point.x},${point.y}`).join(' ');
}

export function DebugOverlay({ config, dog, activity, director }) {
  if (!config.debug.enabled) return null;

  const target = activity.target;
  return (
    <aside className="debug-overlay" aria-live="polite">
      <svg className="debug-map" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {config.walkableAreas.map((area) => (
          <polygon key={area.id} className="debug-walkable" points={pointsToString(area.polygon)} />
        ))}
        {config.regions.map((region) => (
          <polygon key={region.id} className="debug-region" points={pointsToString(region.polygon)} />
        ))}
        {config.obstacles.map((obstacle) => (
          <polygon key={obstacle.id} className={`debug-obstacle debug-obstacle--${obstacle.type}`} points={pointsToString(obstacle.polygon)} />
        ))}
        {Object.entries(config.interactionPoints).flatMap(([kind, points]) =>
          points.map((point) => <circle key={point.id} className={`debug-point debug-point--${kind}`} cx={point.x} cy={point.y} r="0.48" />),
        )}
        {config.navigationNodes.map((node) => (
          <rect
            key={node.id}
            className={`debug-navigation-node ${isPointWalkable(node, config) ? '' : 'debug-navigation-node--invalid'}`}
            x={node.x - 0.42}
            y={node.y - 0.42}
            width="0.84"
            height="0.84"
          />
        ))}
        {activity.path.length > 0 && (
          <polyline className="debug-path" points={pointsToString([{ x: dog.x, y: dog.y }, ...activity.path])} />
        )}
        <circle className="debug-dog-anchor" cx={dog.x} cy={dog.y} r="0.7" />
      </svg>
      <div className="debug-readout">
        <strong>{activity.state}</strong>
        <span>{target?.label ?? 'free exploring'}</span>
        <span>curiosity {director.curiosity.toFixed(2)} · energy {director.energy.toFixed(2)}</span>
      </div>
    </aside>
  );
}
