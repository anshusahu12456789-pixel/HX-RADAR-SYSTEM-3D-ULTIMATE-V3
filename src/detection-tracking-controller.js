export function createDetectionTrackingController(options = {}) {
  const expiryTime = options.expiryTime ?? 5000;

  const tracks = new Map();

  let nextId = 1;

  function updateDetection(reading) {
    if (!reading || typeof reading !== "object") {
      return null;
    }

    const distance = Number(reading.distance);
    const angle = Number(reading.angle);

    if (
      !Number.isFinite(distance) ||
      !Number.isFinite(angle)
    ) {
      return null;
    }

    const id = reading.id ?? "sensor-1";
    const now = Date.now();

    let track = tracks.get(id);

    if (!track) {
      track = {
        id: `TRACK-${nextId++}`,
        sourceId: id,
        firstSeen: now,
        history: []
      };

      tracks.set(id, track);
    }

    track.distance = distance;
    track.angle = angle;
    track.lastSeen = now;

    track.history.push({
      timestamp: new Date(now).toISOString(),
      distance,
      angle
    });

    if (track.history.length > 100) {
      track.history.shift();
    }

    return getTrack(track.sourceId);
  }

  function getTrack(sourceId) {
    const track = tracks.get(sourceId);

    if (!track) return null;

    return {
      ...track,
      history: track.history.map(item => ({ ...item }))
    };
  }

  function getAllTracks() {
    return [...tracks.values()].map(track => ({
      ...track,
      history: track.history.map(item => ({ ...item }))
    }));
  }

  function removeExpired() {
    const now = Date.now();

    for (const [id, track] of tracks) {
      if (
        now - track.lastSeen > expiryTime
      ) {
        tracks.delete(id);
      }
    }
  }

  function clear() {
    tracks.clear();
    nextId = 1;
  }

  return {
    updateDetection,
    getTrack,
    getAllTracks,
    removeExpired,
    clear,

    get count() {
      return tracks.size;
    }
  };
}
