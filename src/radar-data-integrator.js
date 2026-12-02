export function createRadarDataIntegrator(options = {}) {
  const {
    history,
    statistics,
    zones,
    session,
    sensorMonitor,
    alertController,
    dataController,
    radarScene,
    analytics,
    logEvent
  } = options;

  const required = [
    ["history", history],
    ["statistics", statistics],
    ["zones", zones],
    ["session", session],
    ["sensorMonitor", sensorMonitor]
  ];

  for (const [name, dependency] of required) {
    if (!dependency) {
      throw new Error(
        `Missing radar integration dependency: ${name}`
      );
    }
  }

  let processedReadings = 0;
  let lastReading = null;

  function processReading(reading) {
    if (
      !reading ||
      !Number.isFinite(reading.distance) ||
      !Number.isFinite(reading.angle) ||
      reading.distance < 0 ||
      reading.angle < 0 ||
      reading.angle > 360
    ) {
      return {
        accepted: false,
        reason: "Invalid sensor reading"
      };
    }

    const observation = {
      distance: reading.distance,
      angle: reading.angle,
      detection: reading.detection === true
    };

    if (!sensorMonitor.recordReading(observation)) {
      return {
        accepted: false,
        reason: "Sensor monitor rejected reading"
      };
    }

    history.addObservation(observation);
    zones.record(observation);
    session.recordObservation(observation);

    const alert = alertController
      ? alertController.evaluate(observation)
      : null;

    if (dataController) {
      dataController.update(observation);
    }

    if (radarScene && observation.detection) {
      radarScene.addDetection(
        observation.distance,
        observation.angle
      );
    }

    if (analytics) {
      analytics.update(observation);
    }

    processedReadings++;
    lastReading = {
      ...observation,
      timestamp: Date.now()
    };

    if (typeof logEvent === "function") {
      logEvent(
        `Sensor reading: ${observation.distance.toFixed(1)} cm, angle ${observation.angle.toFixed(1)}°`,
        "SENSOR"
      );
    }

    return {
      accepted: true,
      observation: { ...lastReading },
      alert
    };
  }

  function getSnapshot() {
    const observations = history.getHistory();

    return {
      processedReadings,
      latestReading: lastReading
        ? { ...lastReading }
        : null,
      statistics: statistics.calculate(observations),
      zones: zones.getStatistics(),
      sensor: sensorMonitor.getStatus(),
      session: session.getCurrent(),
      alerts: alertController
        ? alertController.getAlerts()
        : []
    };
  }

  function resetCounters() {
    processedReadings = 0;
    lastReading = null;
  }

  return {
    processReading,
    getSnapshot,
    resetCounters
  };
}
