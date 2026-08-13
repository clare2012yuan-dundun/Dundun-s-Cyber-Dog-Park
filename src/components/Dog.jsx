function getDepthScale(y, depthScale) {
  const progress = Math.min(
    1,
    Math.max(0, (y - depthScale.yStart) / (depthScale.yEnd - depthScale.yStart)),
  );

  return depthScale.far + (depthScale.near - depthScale.far) * progress;
}

export function Dog({ dog, src, visual }) {
  const spriteHeight = visual.baseSpriteHeightVh * visual.dogScale;
  const spriteWidth = spriteHeight * visual.spriteAspectRatio;

  const style = {
    left: `${dog.x}%`,
    top: `${dog.y}%`,
    '--direction': dog.direction,
    '--depth-scale': getDepthScale(dog.y, visual.depthScale),
    '--travel-time': `${dog.transitionMs}ms`,
    '--sprite-height': `${spriteHeight}vh`,
    '--sprite-width': `${spriteWidth}vh`,
    '--foot-anchor-y': visual.footAnchorY,
    '--dog-ground-offset': visual.dogGroundOffset,
    '--shadow-offset-y': visual.shadowOffsetY,
    '--shadow-scale-x': visual.shadowScaleX,
    '--shadow-scale-y': visual.shadowScaleY,
    '--shadow-width': `${spriteWidth * visual.shadowWidthRatio}vh`,
    '--shadow-height': visual.shadowHeight,
    '--shadow-blur': visual.shadowBlur,
    '--shadow-opacity': visual.shadowOpacity,
    '--walk-bob-up': `-${visual.walkBobAmount}`,
    '--walk-bob-speed': visual.walkBobSpeed,
    '--pose-transition-ms': visual.poseTransitionMs,
    '--pause-wiggle-speed': visual.pauseWiggleSpeed,
    '--sniff-nod-speed': visual.sniffNodSpeed,
    '--sit-breathe-speed': visual.sitBreatheSpeed,
    '--rest-breathe-speed': visual.restBreatheSpeed,
  };

  return (
    <div
      className={`dog-anchor ${dog.isMoving ? 'dog-anchor--moving' : ''} ${dog.motion === 'run' ? 'dog-anchor--running' : ''}`}
      style={style}
      aria-label="An autonomous dog exploring the park"
      role="img"
    >
      <div className="dog-ground-shadow" aria-hidden="true" />
      <div className={`dog-puppet dog-puppet--${dog.pose}`}>
        <div className="dog-paper-frame">
          <img className="dog-cutout" src={src} alt="" draggable="false" />
        </div>
      </div>
    </div>
  );
}
