export function createRadarAlertController(options = {}) {
  const warningDistance = options.warningDistance ?? 10;
  const criticalDistance = options.criticalDistance ?? 5;
  const maximumHistory = options.maximumHistory ?? 100;

  const alerts = [];
  const listeners = new Set();

  let lastAlertKey = null;

  function notify(alert) {
    for (const listener of listeners) {
      try {
        listener({ ...alert });
      } catch (error) {
        console.error("Radar alert listener failed:", error);
      }
    }
  }

  function createAlert(level, message, reading) {
    const alert = {
      id: crypto.randomUUID(),
      level,
      message,
      distance: reading.distance,
      angle: reading.angle,
      timestamp: Date.now(),
      acknowledged: false
    };

    alerts.push(alert);

    if (alerts.length > maximumHistory) {
      alerts.shift();
    }

    notify(alert);

    return alert;
  }

  function evaluate(reading) {
    if (
      !reading ||
      !Number.isFinite(reading.distance) ||
      !Number.isFinite(reading.angle)
    ) {
      return null;
    }

    if (!reading.detection) {
      lastAlertKey = null;
      return null;
    }

    let level = "INFO";

    if (reading.distance <= criticalDistance) {
      level = "CRITICAL";
    } else if (reading.distance <= warningDistance) {
      level = "WARNING";
    }

    const key = `${level}:${Math.round(reading.distance)}`;

    if (key === lastAlertKey) {
      return null;
    }

    lastAlertKey = key;

    return createAlert(
      level,
      `Detection recorded at ${reading.distance.toFixed(1)} cm`,
      reading
    );
  }

  function acknowledge(id) {
    const alert = alerts.find(item => item.id === id);

    if (!alert) return false;

    alert.acknowledged = true;
    return true;
  }

  function getAlerts() {
    return alerts.map(alert => ({ ...alert }));
  }

  function clear() {
    alerts.length = 0;
    lastAlertKey = null;
  }

  function subscribe(listener) {
    if (typeof listener !== "function") {
      throw new TypeError("A listener function is required");
    }

    listeners.add(listener);

    return () => listeners.delete(listener);
  }

  function dispose() {
    listeners.clear();
    alerts.length = 0;
    lastAlertKey = null;
  }

  return {
    evaluate,
    acknowledge,
    getAlerts,
    clear,
    subscribe,
    dispose
  };
      }
