export function createRadarVisualEffects(options = {}) {
  const maximumEffects = options.maximumEffects ?? 100;

  const effects = [];

  let animationSpeed = options.animationSpeed ?? 1;

  function addDetection(position) {
    if (
      !position ||
      !Number.isFinite(position.x) ||
      !Number.isFinite(position.y)
    ) {
      return false;
    }

    effects.push({
      x: position.x,
      y: position.y,
      age: 0,
      lifetime: 1.5,
      type: "detection"
    });

    if (effects.length > maximumEffects) {
      effects.shift();
    }

    return true;
  }

  function update(deltaTime) {
    if (!Number.isFinite(deltaTime) || deltaTime < 0) {
      return;
    }

    for (const effect of effects) {
      effect.age += deltaTime * animationSpeed;
    }

    for (let index = effects.length - 1; index >= 0; index--) {
      if (effects[index].age >= effects[index].lifetime) {
        effects.splice(index, 1);
      }
    }
  }

  function getEffects() {
    return effects.map(effect => ({
      ...effect,
      opacity: Math.max(
        0,
        1 - effect.age / effect.lifetime
      ),
      pulse: Math.sin(
        (effect.age / effect.lifetime) * Math.PI
      )
    }));
  }

  function setAnimationSpeed(value) {
    if (!Number.isFinite(value) || value < 0) {
      return false;
    }

    animationSpeed = Math.min(value, 5);
    return true;
  }

  function clear() {
    effects.length = 0;
  }

  return {
    addDetection,
    update,
    getEffects,
    setAnimationSpeed,
    clear,

    get count() {
      return effects.length;
    }
  };
}
