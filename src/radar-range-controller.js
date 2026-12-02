export function createRadarRangeController(options = {}) {
  const minimumRange = options.minimumRange ?? 5;
  const maximumRange = options.maximumRange ?? 20;

  let currentRange = options.initialRange ?? 20;

  currentRange = Math.max(
    minimumRange,
    Math.min(currentRange, maximumRange)
  );

  function setRange(value) {
    if (!Number.isFinite(value)) {
      return false;
    }

    currentRange = Math.max(
      minimumRange,
      Math.min(value, maximumRange)
    );

    return true;
  }

  function increaseRange(step = 5) {
    setRange(currentRange + step);
    return currentRange;
  }

  function decreaseRange(step = 5) {
    setRange(currentRange - step);
    return currentRange;
  }

  function normalizeDistance(distance) {
    if (!Number.isFinite(distance) || distance < 0) {
      return null;
    }

    return Math.min(distance / currentRange, 1);
  }

  function isWithinRange(distance) {
    return (
      Number.isFinite(distance) &&
      distance >= 0 &&
      distance <= currentRange
    );
  }

  function getRange() {
    return currentRange;
  }

  function getState() {
    return {
      minimumRange,
      maximumRange,
      currentRange
    };
  }

  return {
    setRange,
    increaseRange,
    decreaseRange,
    normalizeDistance,
    isWithinRange,
    getRange,
    getState
  };
      }
