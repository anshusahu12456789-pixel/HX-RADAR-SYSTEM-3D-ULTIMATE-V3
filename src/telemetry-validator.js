export function createTelemetryValidator(options = {}) {
  const minDistance = options.minDistance ?? 0;
  const maxDistance = options.maxDistance ?? 20;

  const minAngle = options.minAngle ?? 0;
  const maxAngle = options.maxAngle ?? 180;

  function isValidNumber(value) {
    return (
      typeof value === "number" &&
      Number.isFinite(value)
    );
  }

  function validate(reading) {
    if (
      !reading ||
      typeof reading !== "object"
    ) {
      return {
        valid: false,
        reason: "Invalid telemetry object"
      };
    }

    const distance = Number(reading.distance);
    const angle = Number(reading.angle);

    if (
      !isValidNumber(distance) ||
      !isValidNumber(angle)
    ) {
      return {
        valid: false,
        reason: "Distance or angle is not numeric"
      };
    }

    if (
      distance < minDistance ||
      distance > maxDistance
    ) {
      return {
        valid: false,
        reason: "Distance is outside the configured range"
      };
    }

    if (
      angle < minAngle ||
      angle > maxAngle
    ) {
      return {
        valid: false,
        reason: "Angle is outside the configured range"
      };
    }

    return {
      valid: true,
      reading: {
        ...reading,
        distance,
        angle
      }
    };
  }

  return {
    validate
  };
}
