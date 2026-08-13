import { useEffect, useState } from 'react';

/**
 * A deliberately simple, asset-driven entrance: hold the closed-gate artwork,
 * swap to its open-gate counterpart, let the rear-view cutout walk in, then
 * hand the viewer directly to the fixed park camera.
 */
export function OpeningSequence({ config, onComplete }) {
  const [phase, setPhase] = useState('closed');

  useEffect(() => {
    const openTimer = window.setTimeout(
      () => setPhase('open'),
      config.opening.closedGateHold,
    );
    const completeTimer = window.setTimeout(onComplete, config.opening.duration);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(completeTimer);
    };
  }, [config.opening.closedGateHold, config.opening.duration, onComplete]);

  const entryDuration = config.opening.duration - config.opening.closedGateHold;
  const style = {
    '--closed-gate': `url(${config.assets.openingClosedGate})`,
    '--open-gate': `url(${config.assets.openingOpenGate})`,
    '--entry-dog': `url(${config.assets.openingRearDog})`,
    '--entry-dog-height': config.opening.entryDog.height,
    '--entry-dog-width': `${parseFloat(config.opening.entryDog.height) * config.opening.entryDog.aspectRatio}vh`,
    '--entry-dog-start-bottom': config.opening.entryDog.startBottom,
    '--entry-dog-end-bottom': config.opening.entryDog.endBottom,
    '--entry-dog-start-scale': config.opening.entryDog.startScale,
    '--entry-dog-end-scale': config.opening.entryDog.endScale,
    '--entry-duration': `${entryDuration}ms`,
  };

  return (
    <section className={`opening-sequence opening-sequence--${phase}`} style={style} aria-hidden="true">
      <div className="opening-sequence__frame opening-sequence__frame--closed" />
      <div className="opening-sequence__frame opening-sequence__frame--open" />
      <div className="opening-entry-shadow" />
      <div className="opening-entry-dog" />
    </section>
  );
}
