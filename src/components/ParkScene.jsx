import { useCallback, useState } from 'react';
import { AmbientAudio } from './AmbientAudio';
import { DebugOverlay } from './DebugOverlay';
import { Dog } from './Dog';
import { OpeningSequence } from './OpeningSequence';
import { useDogBehaviorController } from '../lib/dogBehaviorController';
import { parkConfig } from '../parkConfig';

export function ParkScene() {
  const [opening, setOpening] = useState(true);
  const finishOpening = useCallback(() => setOpening(false), []);
  const { dog, activity, debug } = useDogBehaviorController(parkConfig, !opening);

  return (
    <main
      className={`park-scene ${opening ? 'park-scene--opening' : 'park-scene--settling'}`}
      style={{ '--park-background': `url(${parkConfig.assets.mainPark})` }}
    >
      <div className="park-scene__vignette" aria-hidden="true" />
      {!opening && <Dog dog={dog} src={parkConfig.assets.mainDog} visual={parkConfig.dogVisual} />}
      {opening && <OpeningSequence config={parkConfig} onComplete={finishOpening} />}
      <AmbientAudio src={parkConfig.assets.ambience} volume={parkConfig.ambience.volume} />
      <DebugOverlay config={parkConfig} dog={dog} activity={activity} director={debug} />
    </main>
  );
}
