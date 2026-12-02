export function createRadarDashboardController(options = {}) {
  const {
    integrator,
    getElement,
    logEvent
  } = options;

  if (
    !integrator ||
    typeof integrator.getSnapshot !== "function"
  ) {
    throw new TypeError(
      "A radar data integrator is required"
    );
  }

  if (typeof getElement !== "function") {
    throw new TypeError(
      "A dashboard element lookup function is required"
    );
  }

  function setText(id, value) {
    const element = getElement(id);

    if (element) {
      element.textContent = String(value);
    }
  }

  function formatNumber(value, digits = 1) {
    return Number.isFinite(value)
      ? value.toFixed(digits)
      : "--";
  }

  function refresh() {
    const snapshot = integrator.getSnapshot();

    const reading = snapshot.latestReading;
    const stats = snapshot.statistics;
    const sensor = snapshot.sensor;

    setText(
      "radar-distance",
      reading
        ? `${formatNumber(reading.distance)} cm`
        : "-- cm"
    );

    setText(
      "radar-angle",
      reading
        ? `${formatNumber(reading.angle)}°`
        : "--°"
    );

    setText(
      "radar-observation-count",
      snapshot.processedReadings
    );

    setText(
      "radar-detection-count",
      stats.detectionCount
    );

    setText(
      "radar-average-distance",
      stats.averageDistance === null
        ? "-- cm"
        : `${formatNumber(stats.averageDistance)} cm`
    );

    setText(
      "radar-minimum-distance",
      stats.minimumDistance === null
        ? "-- cm"
        : `${formatNumber(stats.minimumDistance)} cm`
    );

    setText(
      "radar-maximum-distance",
      stats.maximumDistance === null
        ? "-- cm"
        : `${formatNumber(stats.maximumDistance)} cm`
    );

    setText(
      "radar-sensor-health",
      sensor.health
    );

    setText(
      "radar-valid-readings",
      sensor.validReadings
    );

    setText(
      "radar-invalid-readings",
      sensor.invalidReadings
    );

    for (const [zoneName, zone] of Object.entries(
      snapshot.zones
    )) {
      setText(
        `zone-${zoneName.toLowerCase()}-observations`,
        zone.observations
      );

      setText(
        `zone-${zoneName.toLowerCase()}-detections`,
        zone.detections
      );
    }

    return snapshot;
  }

  function clearDisplayedValues() {
    const ids = [
      "radar-distance",
      "radar-angle",
      "radar-average-distance",
      "radar-minimum-distance",
      "radar-maximum-distance"
    ];

    for (const id of ids) {
      setText(id, "--");
    }

    if (typeof logEvent === "function") {
      logEvent(
        "Radar displayed values cleared",
        "INFO"
      );
    }
  }

  function handleReading(reading) {
    const result = integrator.processReading(reading);

    if (!result.accepted) {
      if (typeof logEvent === "function") {
        logEvent(
          `Reading rejected: ${result.reason}`,
          "WARNING"
        );
      }

      return result;
    }

    refresh();

    return result;
  }

  return {
    refresh,
    handleReading,
    clearDisplayedValues
  };
}
