import { useEffect, useRef, useState } from 'react';
import {
  distanceBetween,
  findParkPath,
  findReachableParkTarget,
  isPointInPolygon,
  pickRandom,
  randomBetween,
  randomWalkablePoint,
} from './geometry';

const ACTIONS = ['WALK', 'SNIFF', 'PAUSE', 'RUN', 'SIT', 'REST'];

function getRegion(point, regions) {
  return regions.find((region) => isPointInPolygon(point, region.polygon))?.id ?? 'center';
}

function addToRecent(list, item, limit) {
  return [...list.filter((entry) => entry !== item), item].slice(-limit);
}

function addToHistory(list, item, limit) {
  return [...list, item].slice(-limit);
}

function weightedPick(weights) {
  const total = Object.values(weights).reduce((sum, weight) => sum + Math.max(0, weight), 0);
  let threshold = Math.random() * total;

  for (const action of ACTIONS) {
    threshold -= Math.max(0, weights[action]);
    if (threshold <= 0) return action;
  }

  return 'WALK';
}

function getAdjustedWeights(config, needs, recentActions, regionTrail) {
  const weights = { ...config.behavior.weights };
  const { curiosity, energy } = needs;

  weights.SNIFF *= 0.55 + curiosity * 1.2;
  weights.WALK *= 0.75 + curiosity * 0.5 + energy * 0.25;
  weights.RUN *= 0.25 + energy * 1.35;
  weights.PAUSE *= 0.8 + (1 - energy) * 0.35;
  weights.SIT *= 0.35 + (1 - energy) * 0.9;
  weights.REST *= 0.2 + (1 - energy) * 1.05;

  recentActions.forEach((action, index) => {
    const recencyPenalty = index === recentActions.length - 1 ? 0.18 : 0.55;
    weights[action] *= recencyPenalty;
  });

  // If the dog has lingered in one broad part of the lawn, favour movement.
  if (regionTrail.length >= config.behavior.softNeeds.maxRegionStreak) {
    const stayedInOneRegion = regionTrail.every((region) => region === regionTrail.at(-1));
    if (stayedInOneRegion) {
      weights.WALK *= 1.45;
      weights.RUN *= 1.2;
      weights.SNIFF *= 1.2;
    }
  }

  return weights;
}

function choosePoint(points, state, config) {
  // A manually positioned interaction point remains authoritative visually,
  // but it is only selected when the current lightweight waypoint map can
  // actually reach it without crossing an obstacle.
  const reachable = points.filter(
    (point) => findReachableParkTarget(state.position, point, config) !== null,
  );
  if (!reachable.length) return null;

  const currentRegion = getRegion(state.position, config.regions);
  const regionStreak = state.regionTrail.filter((region) => region === currentRegion).length;
  const unused = reachable.filter((point) => !state.recentTargets.includes(point.id));
  const pool = unused.length ? unused : reachable;
  const elsewhere = pool.filter((point) => point.region !== currentRegion);
  const targetPool = regionStreak >= config.behavior.softNeeds.maxRegionStreak && elsewhere.length ? elsewhere : pool;
  return pickRandom(targetPool);
}

function chooseWanderTarget(state, config, nearby = false) {
  if (nearby) {
    const candidates = Array.from({ length: 30 }, () => randomWalkablePoint(config)).filter(
      (point) => {
        const distance = distanceBetween(state.position, point);
        return distance >= 7 && distance <= 18 && findParkPath(state.position, point, config).length > 0;
      },
    );
    if (candidates.length) return pickRandom(candidates);
  }

  const candidates = Array.from({ length: 45 }, () => randomWalkablePoint(config)).filter(
    (point) => findParkPath(state.position, point, config).length > 0,
  );
  if (!candidates.length) return null;
  const currentRegion = getRegion(state.position, config.regions);
  const differentRegions = candidates.filter((point) => getRegion(point, config.regions) !== currentRegion);
  const shouldTravel = state.regionTrail.filter((region) => region === currentRegion).length >= 2;
  return pickRandom(shouldTravel && differentRegions.length ? differentRegions : candidates);
}

/**
 * An intentionally modest autonomous director. It varies a weighted behavior
 * stream forever, remembers recent actions/targets, and asks the park map for
 * a short, obstacle-aware waypoint route when a direct walk is blocked.
 */
export function useDogBehaviorController(config, enabled) {
  const initialDog = {
    x: config.entrance.x,
    y: config.entrance.y,
    direction: -1,
    pose: 'neutral',
    isMoving: false,
    transitionMs: 0,
    motion: 'walk',
  };
  const dogPositionRef = useRef(initialDog);
  const directorRef = useRef({
    position: config.entrance,
    curiosity: config.behavior.softNeeds.curiosity,
    energy: config.behavior.softNeeds.energy,
    recentActions: [],
    recentTargets: [],
    regionTrail: [config.entrance.region],
  });
  const [dog, setDog] = useState(initialDog);
  const [activity, setActivity] = useState({ state: 'WAITING', target: null, path: [] });

  useEffect(() => {
    if (!enabled) return undefined;

    let active = true;
    const timers = new Set();

    const wait = (duration) =>
      new Promise((resolve) => {
        const timer = window.setTimeout(() => {
          timers.delete(timer);
          resolve();
        }, duration);
        timers.add(timer);
      });

    const updateDog = (updater) => {
      if (!active) return;
      setDog((current) => {
        const next = updater(current);
        dogPositionRef.current = next;
        return next;
      });
    };

    const setPose = (pose) => updateDog((current) => ({ ...current, pose, isMoving: false, transitionMs: 0 }));

    const travelTo = async (destination, motion = 'walk', target = null, easeIntoArrival = false) => {
      const director = directorRef.current;
      if (!destination) return false;
      const route = findReachableParkTarget(director.position, destination, config);
      if (!route) {
        setActivity({ state: 'REPLAN', target, path: [] });
        return false;
      }
      const { destination: arrival, path } = route;
      setActivity({ state: motion === 'run' ? 'RUN' : 'WALK', target, path });

      const totalDistance = path.reduce(
        (sum, point, index) => sum + distanceBetween(index ? path[index - 1] : director.position, point),
        0,
      );
      const configuredSpeed = motion === 'run' ? config.navigation.runSpeed : config.navigation.walkSpeed;
      const travelTime = (totalDistance / configuredSpeed) * 1000;
      const min = motion === 'run' ? config.navigation.runDuration.min : config.navigation.walkDuration.min;
      const max = motion === 'run' ? config.navigation.runDuration.max : config.navigation.walkDuration.max;
      const totalDuration = Math.min(max, Math.max(min, travelTime * randomBetween(0.9, 1.12)));

      let from = director.position;
      for (let index = 0; index < path.length; index += 1) {
        const point = path[index];
        // Debug draws from the live anchor, so keep only the remaining route.
        // This avoids showing already-travelled waypoints as a misleading
        // backward line after the dog reaches a detour node.
        setActivity({ state: motion === 'run' ? 'RUN' : 'WALK', target, path: path.slice(index) });
        const segmentDistance = distanceBetween(from, point);
        const baseSegmentDuration = (segmentDistance / totalDistance) * totalDuration;
        const isFinalSegment = index === path.length - 1;
        const segmentDuration = Math.max(
          280,
          isFinalSegment && easeIntoArrival
            ? baseSegmentDuration / config.navigation.interactionArrivalSpeedMultiplier
            : baseSegmentDuration,
        );
        const nextDog = {
          ...dogPositionRef.current,
          x: point.x,
          y: point.y,
          direction: point.x < from.x ? -1 : 1,
          pose: 'neutral',
          isMoving: true,
          transitionMs: segmentDuration,
          motion,
        };
        dogPositionRef.current = nextDog;
        setDog(nextDog);
        await wait(segmentDuration);
        if (!active) return false;
        from = point;
      }

      director.position = arrival;
      director.regionTrail = addToHistory(
        director.regionTrail,
        getRegion(arrival, config.regions),
        config.behavior.softNeeds.maxRegionStreak + 1,
      );
      updateDog((current) => ({ ...current, x: arrival.x, y: arrival.y, isMoving: false, transitionMs: 0 }));
      return true;
    };

    const adjustNeeds = (action, target) => {
      const director = directorRef.current;
      const changes = {
        WALK: { curiosity: -0.06, energy: -0.06 },
        SNIFF: { curiosity: -0.24, energy: -0.03 },
        PAUSE: { curiosity: 0.05, energy: 0.05 },
        RUN: { curiosity: -0.1, energy: -0.16 },
        SIT: { curiosity: 0.08, energy: 0.16 },
        REST: { curiosity: 0.1, energy: 0.33 },
      }[action];
      director.curiosity = Math.min(1, Math.max(0, director.curiosity + changes.curiosity));
      director.energy = Math.min(1, Math.max(0, director.energy + changes.energy));
      director.recentActions = addToRecent(
        director.recentActions,
        action,
        config.behavior.softNeeds.recentActionLimit,
      );
      if (target?.id) {
        director.recentTargets = addToRecent(
          director.recentTargets,
          target.id,
          config.behavior.softNeeds.recentTargetLimit,
        );
      }
    };

    const doWalk = async () => {
      const target = chooseWanderTarget(directorRef.current, config);
      if (!target) return false;
      if (!(await travelTo(target, 'walk', target))) return false;
      adjustNeeds('WALK', target);
      return true;
    };

    const doRun = async () => {
      const target = chooseWanderTarget(directorRef.current, config, true);
      if (!target) return false;
      if (!(await travelTo(target, 'run', target))) return false;
      adjustNeeds('RUN', target);
      return true;
    };

    const doPause = async () => {
      setActivity({ state: 'PAUSE', target: null, path: [] });
      setPose('pause');
      await wait(randomBetween(...config.behavior.durations.pause));
      if (!active) return false;
      setPose('neutral');
      adjustNeeds('PAUSE');
      return true;
    };

    const doSniff = async () => {
      const target = choosePoint(config.interactionPoints.sniff, directorRef.current, config);
      if (!target) return false;
      if (!(await travelTo(target, 'walk', target, true))) return false;
      setActivity({ state: 'SNIFF', target, path: [] });
      await wait(randomBetween(...config.behavior.transitionTiming.arrivalSettle));
      setPose('sniff');
      await wait(randomBetween(...config.behavior.durations.sniff));
      if (!active) return false;
      setPose('neutral');
      await wait(randomBetween(...config.behavior.transitionTiming.departureSettle));
      adjustNeeds('SNIFF', target);
      return true;
    };

    const doSettle = async (action) => {
      const target = choosePoint(config.interactionPoints.rest, directorRef.current, config);
      if (!target) return false;
      if (!(await travelTo(target, 'walk', target, true))) return false;
      setActivity({ state: action, target, path: [] });
      await wait(randomBetween(...config.behavior.transitionTiming.arrivalSettle));
      setPose(action === 'REST' ? 'rest' : 'sit');
      await wait(randomBetween(...config.behavior.durations[action.toLowerCase()]));
      if (!active) return false;
      setPose('neutral');
      await wait(randomBetween(...config.behavior.transitionTiming.departureSettle));
      adjustNeeds(action, target);
      return true;
    };

    const performAction = async (action) => {
      if (action === 'WALK') return doWalk();
      if (action === 'SNIFF') return doSniff();
      if (action === 'PAUSE') return doPause();
      if (action === 'RUN') return doRun();
      return doSettle(action);
    };

    const run = async () => {
      await wait(350);
      while (active) {
        const director = directorRef.current;
        director.curiosity = Math.min(1, director.curiosity + 0.035);
        const action = weightedPick(
          getAdjustedWeights(config, director, director.recentActions, director.regionTrail),
        );
        const complete = await performAction(action);
        if (complete && active) await wait(randomBetween(350, 850));
      }
    };

    run();
    return () => {
      active = false;
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, [config, enabled]);

  const director = directorRef.current;
  return {
    dog,
    activity,
    debug: {
      curiosity: director.curiosity,
      energy: director.energy,
      recentActions: director.recentActions,
      recentTargets: director.recentTargets,
    },
  };
}
