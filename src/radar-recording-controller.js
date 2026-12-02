export function createRadarRecordingController() {
  let recording = false;
  let observations = [];

  function start() {
    recording = true;

    return {
      recording,
      startedAt: new Date().toISOString()
    };
  }

  function stop() {
    recording = false;

    return {
      recording,
      totalObservations: observations.length
    };
  }

  function addObservation(reading) {
    if (!recording || !reading) {
      return false;
    }

    const distance = Number(reading.distance);
    const angle = Number(reading.angle);

    if (
      !Number.isFinite(distance) ||
      !Number.isFinite(angle)
    ) {
      return false;
    }

    observations.push({
      timestamp: new Date().toISOString(),
      distance,
      angle,
      detection: Boolean(reading.detection)
    });

    return true;
  }

  function getObservations() {
    return observations.map(item => ({ ...item }));
  }

  function getStatus() {
    return {
      recording,
      totalObservations: observations.length
    };
  }

  function clear() {
    if (recording) {
      throw new Error(
        "Stop recording before clearing observations"
      );
    }

    observations = [];
  }

  function exportJSON() {
    return JSON.stringify(
      {
        application: "HX RADAR SYSTEM 3D ULTIMATE",
        exportedAt: new Date().toISOString(),
        totalObservations: observations.length,
        observations
      },
      null,
      2
    );
  }

  return {
    start,
    stop,
    addObservation,
    getObservations,
    getStatus,
    clear,
    exportJSON
  };
}
