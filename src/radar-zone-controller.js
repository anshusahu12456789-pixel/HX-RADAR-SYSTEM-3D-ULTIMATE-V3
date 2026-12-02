export function createRadarZoneController() {
  const zones = {
    FRONT: { observations: 0, detections: 0 },
    RIGHT: { observations: 0, detections: 0 },
    REAR: { observations: 0, detections: 0 },
    LEFT: { observations: 0, detections: 0 }
  };

  function getZone(angle) {
    if (!Number.isFinite(angle)) {
      return null;
    }

    const normalized = (
      (angle % 360) + 360
    ) % 360;

    if (normalized >= 315 || normalized < 45) {
      return "FRONT";
    }

    if (normalized < 135) {
      return "RIGHT";
    }

    if (normalized < 225) {
      return "REAR";
    }

    return "LEFT";
  }

  function record(reading) {
    if (
      !reading ||
      !Number.isFinite(reading.angle) ||
      !Number.isFinite(reading.distance)
    ) {
      return null;
    }

    const zone = getZone(reading.angle);

    zones[zone].observations++;

    if (reading.detection === true) {
      zones[zone].detections++;
    }

    return zone;
  }

  function getStatistics() {
    return Object.fromEntries(
      Object.entries(zones).map(([name, values]) => [
        name,
        { ...values }
      ])
    );
  }

  function reset() {
    for (const zone of Object.values(zones)) {
      zone.observations = 0;
      zone.detections = 0;
    }
  }

  return {
    getZone,
    record,
    getStatistics,
    reset
  };
}
