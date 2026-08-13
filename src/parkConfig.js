/**
 * Coordinates are percentages of the park image: x moves left-to-right and y
 * moves top-to-bottom. Dog coordinates always describe the bottom-centre paw
 * contact point. This is the single edit-friendly map for the ambient park.
 */
export const parkConfig = {
  assets: {
    // Main passive park view.
    mainPark: '/assets/park-grass.png',
    mainDog: '/assets/dog-paper-cutout-v2.png',

    // Purpose-built entrance sequence assets. Keep these separate from the
    // main scene so a fork can replace either dog image independently.
    openingClosedGate: '/assets/opening-gate-closed.png',
    openingOpenGate: '/assets/opening-gate-open.png',
    openingRearDog: '/assets/dog-opening-back.png',
    ambience: '/assets/park-ambience.mp3',
  },

  dogVisual: {
    // Primary customization controls for a forked dog asset.
    // Halving this value halves the rendered dog everywhere in the main park.
    dogScale: 0.23,
    baseSpriteHeightVh: 31,
    spriteAspectRatio: 1180 / 1240,
    footAnchorY: '100%',
    dogGroundOffset: '-2px',

    // Separate contact shadow: this grounds the paper edge without trying to
    // realistically composite the whole photo into the scene.
    shadowOffsetY: '2px',
    shadowScaleX: 0.88,
    shadowScaleY: 0.9,
    shadowWidthRatio: 0.72,
    shadowHeight: '4px',
    shadowBlur: '2.5px',
    shadowOpacity: 0.24,

    walkBobAmount: '0.65px',
    walkBobSpeed: '900ms',
    poseTransitionMs: '680ms',
    pauseWiggleSpeed: '2700ms',
    sniffNodSpeed: '1650ms',
    sitBreatheSpeed: '3300ms',
    restBreatheSpeed: '3900ms',
    depthScale: {
      yStart: 43,
      yEnd: 67,
      far: 0.88,
      near: 1.06,
    },
  },

  opening: {
    // Closed gate → open gate + rear-view dog entering → direct cut to park.
    duration: 4200,
    closedGateHold: 850,
    entryDog: {
      height: '26vh',
      aspectRatio: 1024 / 1536,
      startBottom: '11%',
      endBottom: '39%',
      startScale: 1.08,
      endScale: 0.5,
    },
  },

  // The real park entry/spawn inside the main fixed camera.
  entrance: { x: 77, y: 56.5, label: 'east gate', region: 'right' },

  // Large grass lawn, held inside the fence and away from the foreground path.
  walkableAreas: [
    {
      id: 'main-lawn',
      polygon: [
        { x: 13, y: 48 },
        { x: 27, y: 46 },
        { x: 48, y: 43 },
        { x: 69, y: 43 },
        { x: 86, y: 48 },
        { x: 91, y: 54 },
        { x: 93, y: 60 },
        { x: 66, y: 67 },
        { x: 42, y: 70 },
        { x: 20, y: 68 },
        { x: 12, y: 62 },
      ],
    },
  ],

  // Slightly expanded shapes make the lightweight route planner steer around
  // the visual objects instead of clipping through their edges.
  obstacles: [
    {
      id: 'tree-planter',
      type: 'hard',
      polygon: [
        { x: 56, y: 45 }, { x: 63, y: 45 }, { x: 65, y: 50 }, { x: 55, y: 50 },
      ],
    },
    {
      id: 'tunnel',
      type: 'hard',
      polygon: [
        { x: 15, y: 56 }, { x: 22, y: 58 }, { x: 23, y: 68 }, { x: 14, y: 62 },
      ],
    },
    {
      id: 'left-ramp',
      type: 'hard',
      polygon: [
        { x: 29, y: 52 }, { x: 33, y: 53 }, { x: 33, y: 57 }, { x: 26, y: 60},
      ],
    },
    {
      id: 'right-ramp',
      type: 'hard',
      polygon: [
        { x: 80, y: 50 }, { x: 86, y: 50 }, { x: 87, y: 58 }, { x: 77, y: 57 },
      ],
    },
    {
      id: 'left-bench',
      type: 'hard',
      polygon: [
        { x: 13, y: 43 }, { x: 20, y: 43 }, { x: 21, y: 49 }, { x: 14, y: 51 },
      ],
    },
    {
      id: 'right-benches',
      type: 'hard',
      polygon: [
        { x: 77, y: 41 }, { x: 85, y: 42 }, { x: 86, y: 48 }, { x: 76, y: 46 },
      ],
    },
    {
      id: 'middle-flowers',
      type: 'hard',
      polygon: [
        { x: 43, y: 53 }, { x: 53, y: 54 }, { x: 56, y: 62 }, { x: 39, y: 60 },
      ],
    },
    {
      id: 'back-left-flowers',
      type: 'soft',
      polygon: [
        { x: 26, y: 47 }, { x: 31, y: 47 }, { x: 31, y: 50 }, { x: 25, y: 50 },
      ],
    },
    {
      id: 'right-border-flowers',
      type: 'soft',
      polygon: [
        { x: 69, y: 49 }, { x: 77, y: 49 }, { x: 77, y: 54 }, { x: 68, y: 54 },
      ],
    },
  ],

  interactionPoints: {
    sniff: [
      { id: 'tunnel-edge', x: 25, y: 59, label: 'tunnel edge', region: 'left' },
      { id: 'ramp-grass', x: 35.5, y: 56.5, label: 'ramp grass', region: 'left' },
      { id: 'left-flowers', x: 32.5, y: 50.5, label: 'small flowers', region: 'left' },
      { id: 'tree-edge', x: 65, y: 50.5, label: 'tree planter', region: 'center' },
      { id: 'middle-flowers-west', x: 39.5, y: 65, label: 'flower patch', region: 'center' },
      { id: 'middle-flowers-east', x: 58, y: 57.5, label: 'flower patch', region: 'center' },
      { id: 'right-flowers', x: 67, y: 53.5, label: 'border flowers', region: 'right' },
      { id: 'right-fence', x: 87, y: 59, label: 'fence edge', region: 'right' },
      { id: 'back-fence', x: 53, y: 45, label: 'back fence', region: 'back' },
    ],
    rest: [
      { id: 'left-bench-shade', x: 27, y: 49, label: 'bench shade', region: 'left' },
      { id: 'tree-shade', x: 65.5, y: 55.5, label: 'tree shade', region: 'center' },
      { id: 'open-lawn', x: 36, y: 57.5, label: 'open lawn', region: 'left' },
      { id: 'right-bench', x: 78, y: 48.5, label: 'quiet bench', region: 'right' },
    ],
    special: [
      { id: 'open-centre', x: 59, y: 57.5, label: 'open centre', region: 'center' },
      { id: 'north-lawn', x: 45, y: 48, label: 'north lawn', region: 'back' },
      { id: 'east-lawn', x: 80, y: 57.5, label: 'east lawn', region: 'right' },
    ],
  },

  regions: [
    { id: 'back', polygon: [{ x: 25, y: 43 }, { x: 79, y: 43 }, { x: 79, y: 51 }, { x: 25, y: 51 }] },
    { id: 'left', polygon: [{ x: 12, y: 43 }, { x: 38, y: 43 }, { x: 38, y: 70 }, { x: 12, y: 70 }] },
    { id: 'center', polygon: [{ x: 38, y: 43 }, { x: 68, y: 43 }, { x: 68, y: 70 }, { x: 38, y: 70 }] },
    { id: 'right', polygon: [{ x: 68, y: 43 }, { x: 93, y: 43 }, { x: 93, y: 70 }, { x: 68, y: 70 }] },
  ],

  // Nodes let the navigation take an obvious detour around planters, flower
  // beds, tunnel, and ramps without requiring a full path-finding engine.
  navigationNodes: [
    { id: 'west-back', x: 34, y: 50 },
    { id: 'west-front', x: 25, y: 62 },
    { id: 'centre-back', x: 47, y: 49 },
    { id: 'centre-west', x: 39, y: 57.5 },
    { id: 'centre-east', x: 62, y: 57.5 },
    { id: 'tree-east', x: 67, y: 55 },
    { id: 'east-back', x: 77, y: 54.25 },
    { id: 'east-front', x: 74, y: 57.5 },
  ],

  navigation: {
    obstaclePadding: 0,
    // 20% slower than the prior 3.7 / 7.6 pacing. Keep the run-to-walk
    // relationship intact so short runs remain a distinct burst of energy.
    walkSpeed: 2.96, // percentage points per second
    runSpeed: 6.08,
    walkDuration: { min: 3000, max: 8000 },
    runDuration: { min: 1000, max: 2500 },
    interactionArrivalSpeedMultiplier: 0.72,
  },

  behavior: {
    weights: {
      WALK: 35,
      SNIFF: 25,
      PAUSE: 15,
      RUN: 12,
      SIT: 8,
      REST: 5,
    },
    durations: {
      pause: [1000, 3000],
      sniff: [1000, 3000],
      sit: [2000, 5000],
      rest: [4000, 8000],
    },
    transitionTiming: {
      // A short still moment makes interaction arrivals read as an intentional
      // stop instead of an immediate switch from travel to pose.
      arrivalSettle: [350, 560],
      departureSettle: [220, 380],
    },
    softNeeds: {
      curiosity: 0.62,
      energy: 0.72,
      recentActionLimit: 4,
      recentTargetLimit: 3,
      maxRegionStreak: 2,
    },
  },

  ambience: {
    volume: 0.22,
  },

  // Normal visitors never see this. Use ?debug in a local URL, or set true.
  debug: {
    enabled: new URLSearchParams(window.location.search).has('debug'),
  },
};
