export function createRadarCoordinateSystem(options = {}) {
  let range = options.range ?? 20;

  function setRange(value) {
    if (!Number.isFinite(value) || value <= 0) {
      return false;
    }

    range = value;
    return true;
  }

  function toRadarPosition(distance, angle, width, height) {
    if (
      !Number.isFinite(distance) ||
      !Number.isFinite(angle) ||
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      distance < 0 ||
      width <= 0 ||
      height <= 0
    ) {
      return null;
    }

    const radius = Math.min(width, height) / 2;

    const normalizedDistance = Math.min(
      distance / range,
      1
    );

    const radians = (angle * Math.PI) / 180;

    const x = Math.sin(radians) * radius * normalizedDistance;
    const y = -Math.cos(radians) * radius * normalizedDistance;

    return {
      x: width / 2 + x,
      y: height / 2 + y,
      normalizedDistance,
      withinRange: distance <= range
    };
  }

  function toSensorReading(x, y, width, height) {
    if (
      ![x, y, width, height].every(Number.isFinite) ||
      width <= 0 ||
      height <= 0
    ) {
      return null;
    }

    const dx = x - width / 2;
    const dy = height / 2 - y;

    const radius = Math.min(width, height) / 2;
    const pixelDistance = Math.hypot(dx, dy);

    const distance = (pixelDistance / radius) * range;

    const angle = (
      Math.atan2(dx, dy) * 180 / Math.PI + 360
    ) % 360;

    return {
      distance,
      angle,
      withinRange: distance <= range
    };
  }

  return {
    setRange,
    toRadarPosition,
    toSensorReading,

    getRange() {
      return range;
    }
  };
}
