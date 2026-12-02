export function createRadarSessionController() {
  let currentSession = null;

  const sessions = [];

  function start() {
    if (currentSession) {
      return false;
    }

    currentSession = {
      id: crypto.randomUUID(),
      startedAt: Date.now(),
      endedAt: null,
      observations: 0,
      detections: 0
    };

    return true;
  }

  function recordObservation(reading) {
    if (!currentSession) return false;

    if (
      !reading ||
      !Number.isFinite(reading.distance) ||
      !Number.isFinite(reading.angle)
    ) {
      return false;
    }

    currentSession.observations++;

    if (reading.detection === true) {
      currentSession.detections++;
    }

    return true;
  }

  function stop() {
    if (!currentSession) return null;

    currentSession.endedAt = Date.now();

    const completed = {
      ...currentSession,
      duration:
        currentSession.endedAt - currentSession.startedAt
    };

    sessions.push(completed);
    currentSession = null;

    return { ...completed };
  }

  function getCurrent() {
    if (!currentSession) return null;

    return {
      ...currentSession,
      duration: Date.now() - currentSession.startedAt
    };
  }

  function getHistory() {
    return sessions.map(session => ({ ...session }));
  }

  function clearHistory() {
    sessions.length = 0;
  }

  function reset() {
    currentSession = null;
    sessions.length = 0;
  }

  return {
    start,
    stop,
    recordObservation,
    getCurrent,
    getHistory,
    clearHistory,
    reset
  };
}
