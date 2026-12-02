export function createSensorCalibrationController(options = {}) {
  let distanceOffset = options.distanceOffset ?? 0;
  let angleOffset = options.angleOffset ?? 0;

  function calibrateDistance(value) {
    if (!Number.isFinite(value)) {
      throw new TypeError(
        "Distance offset must be a finite number"
      );
    }

    distanceOffset = value;
  }

  function calibrateAngle(value) {
    if (!Number.isFinite(value)) {
      throw new TypeError(
        "Angle offset must be a finite number"
      );
    }

    angleOffset = value;
  }

  function correctReading(reading) {
    if (!reading || typeof reading !== "object") {
      throw new TypeError(
        "A sensor reading is required"
      );
    }

    const distance = Number(reading.distance);
    const angle = Number(reading.angle);

    if (
      !Number.isFinite(distance) ||
      !Number.isFinite(angle)
    ) {
      throw new TypeError(
        "Reading contains invalid values"
      );
    }

    return {
      ...reading,

      distance: Math.max(
        0,
        distance + distanceOffset
      ),

      angle: Math.min(
        180,
        Math.max(
          0,
          angle + angleOffset
        )
      )
    };
  }

  function reset() {
    distanceOffset = 0;
    angleOffset = 0;
  }

  function getSettings() {
    return {
      distanceOffset,
      angleOffset
    };
  }

  return {
    calibrateDistance,
    calibrateAngle,
    correctReading,
    reset,
    getSettings
  };
    }
