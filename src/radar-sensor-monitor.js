export function createRadarSensorMonitor(options = {}) {
  const staleAfter = options.staleAfter ?? 5000;

  let lastReadingTime = null;
  let lastReading = null;

  let validReadings = 0;
  let invalidReadings = 0;

  let responseTime = null;

  function recordReading(reading, receivedAt = Date.now()) {
    if (
      !reading ||
      !Number.isFinite(reading.distance) ||
      !Number.isFinite(reading.angle) ||
      !Number.isFinite(receivedAt)
    ) {
      invalidReadings++;
      return false;
    }

    lastReading = {
      distance: reading.distance,
      angle: reading.angle,
      detection: Boolean(reading.detection)
    };

    lastReadingTime = receivedAt;
    validReadings++;

    return true;
  }

  function recordResponseTime(milliseconds) {
    if (
      Number.isFinite(milliseconds) &&
      milliseconds >= 0
    ) {
      responseTime = milliseconds;
    }
  }

  function getHealth(now = Date.now()) {
    if (lastReadingTime === null) {
      return "NO_DATA";
    }

    const age = Math.max(0, now - lastReadingTime);

    if (age > staleAfter) {
      return "STALE";
    }

    return "HEALTHY";
  }

  function getStatus(now = Date.now()) {
    return {
      health: getHealth(now),
      lastReading: lastReading
        ? { ...lastReading }
        : null,
      lastReadingTime,
      readingAge: lastReadingTime === null
        ? null
        : Math.max(0, now - lastReadingTime),
      validReadings,
      invalidReadings,
      responseTime
    };
  }

  function resetCounters() {
    validReadings = 0;
    invalidReadings = 0;
  }

  function reset() {
    lastReadingTime = null;
    lastReading = null;
    responseTime = null;
    resetCounters();
  }

  return {
    recordReading,
    recordResponseTime,
    getHealth,
    getStatus,
    resetCounters,
    reset
  };
}
