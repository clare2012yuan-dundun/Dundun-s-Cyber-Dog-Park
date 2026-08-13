# Cyborg Dog Park

A passive React ambient artwork: one photographic paper-cutout dog indefinitely
explores a fixed, miniature-feeling city park.

## Run locally

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite.

## Tune the park

All editable visual, navigation, and behavior data is in `src/parkConfig.js`:

- `dogVisual` contains sprite scale, grounding, shadow, and puppet-motion controls.
- `walkableAreas`, `obstacles`, `interactionPoints`, `regions`, and
  `navigationNodes` describe the invisible park logic map.
- `behavior` contains behavior weights, durations, and soft-needs settings.
- `opening` contains the short arrival sequence settings.

Coordinates are percent values for the dog’s paws: `x` moves left-to-right and `y` moves top-to-bottom.

## Replace artwork

Replace `public/assets/park-grass.png` for the background and
`public/assets/dog-paper-cutout-v2.png` for the main transparent dog image.
Optionally replace `public/assets/dog-entry-back.png` for the short opening
arrival shot. Keep the filenames, or update `assets` in `src/parkConfig.js`.

`dogVisual` in `src/parkConfig.js` contains all visual tuning, including `dogScale`, `dogGroundOffset`, the foot anchor, the contact-shadow controls, and walking-bob amount.

## Debug map

Append `?debug` to the local URL (for example, `http://localhost:5173/?debug`)
to reveal walkable areas, obstacle masks, interaction points, regions, live
pathing, the dog foot anchor, and the current ambient state. It is off by default.
