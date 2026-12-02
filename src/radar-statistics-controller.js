export function createRadarStatisticsController() {
  function calculate(observations = []) {
    const valid = observations.filter(item =>
      item &&
      Number.isFinite(item.distance) &&
      Number.isFinite(item.angle)
    );

    if (valid.length === 0) {
      return {
        totalObservations: 0,
        detectionCount: 0,
        averageDistance: null,
        minimumDistance: null,
        maximumDistance: null,
        averageAngle: null,
        latestObservation: null
      };
    }

    const distances = valid.map(item => item.distance);
    const angles = valid.map(item => item.angle);

    const average = values =>
      values.reduce((sum, value) => sum + value, 0) /
      values.length;

    return {
      totalObservations: valid.length,

      detectionCount: valid.filter(
        item => item.detection === true
      ).length,

      averageDistance: average(distances),

      minimumDistance: Math.min(...distances),

      maximumDistance: Math.max(...distances),

      averageAngle: average(angles),

      latestObservation: {
        ...valid[valid.length - 1]
      }
    };
  }

  return {
    calculate
  };
}
