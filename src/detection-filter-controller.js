export function createDetectionFilterController(options = {}) {
  const windowSize = Math.max(
    1,
    Math.floor(options.windowSize || 5)
  );

  const samples = [];

  function addSample(value) {
    if (
      typeof value !== "number" ||
      !Number.isFinite(value)
    ) {
      return null;
    }

    samples.push(value);

    if (samples.length > windowSize) {
      samples.shift();
    }

    return getAverage();
  }

  function getAverage() {
    if (samples.length === 0) {
      return null;
    }

    const total = samples.reduce(
      (sum, value) => sum + value,
      0
    );

    return total / samples.length;
  }

  function filterReading(reading) {
    if (!reading || typeof reading !== "object") {
      return null;
    }

    const distance = Number(reading.distance);

    if (!Number.isFinite(distance)) {
      return null;
    }

    const filteredDistance = addSample(distance);

    if (filteredDistance === null) {
      return null;
    }

    return {
      ...reading,
      distance: Number(
        filteredDistance.toFixed(2)
      )
    };
  }

  function reset() {
    samples.length = 0;
  }

  function getSamples() {
    return [...samples];
  }

  return {
    addSample,
    getAverage,
    filterReading,
    reset,
    getSamples,

    get sampleCount() {
      return samples.length;
    }
  };
}
