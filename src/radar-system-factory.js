import {
  createRadarHistoryController
} from "./radar-history-controller.js";

import {
  createRadarStatisticsController
} from "./radar-statistics-controller.js";

import {
  createRadarZoneController
} from "./radar-zone-controller.js";

import {
  createRadarSensorMonitor
} from "./radar-sensor-monitor.js";

import {
  createRadarSessionController
} from "./radar-session-controller.js";

import {
  createRadarAlertController
} from "./radar-alert-controller.js";

import {
  createRadarDisplayController
} from "./radar-display-controller.js";

import {
  createRadarDataIntegrator
} from "./radar-data-integrator.js";

import {
  createRadarDashboardController
} from "./radar-dashboard-controller.js";

import {
  createRadarExportController
} from "./radar-export-controller.js";


export function createRadarSystem(options = {}) {
  const {
    getElement,
    logEvent,
    dataController,
    radarScene,
    analytics
  } = options;

  const history = createRadarHistoryController();

  const statistics =
    createRadarStatisticsController();

  const zones =
    createRadarZoneController();

  const sensorMonitor =
    createRadarSensorMonitor();

  const session =
    createRadarSessionController();

  const alerts =
    createRadarAlertController();

  const display =
    createRadarDisplayController();

  const integrator = createRadarDataIntegrator({
    history,
    statistics,
    zones,
    session,
    sensorMonitor,
    alertController: alerts,
    dataController,
    radarScene,
    analytics,
    logEvent
  });

  const dashboard = getElement
    ? createRadarDashboardController({
        integrator,
        getElement,
        logEvent
      })
    : null;

  const exporter = createRadarExportController({
    history,
    session
  });

  function start() {
    session.start();

    if (typeof logEvent === "function") {
      logEvent("Radar monitoring session started");
    }
  }

  function stop() {
    session.stop();

    if (typeof logEvent === "function") {
      logEvent("Radar monitoring session stopped");
    }
  }

  function reset() {
    history.clear();
    zones.reset();
    sensorMonitor.reset();
    session.reset();
    alerts.clear();

    if (typeof logEvent === "function") {
      logEvent("Radar system data reset", "WARNING");
    }
  }

  function dispose() {
    if (typeof alerts.dispose === "function") {
      alerts.dispose();
    }
  }

  return {
    history,
    statistics,
    zones,
    sensorMonitor,
    session,
    alerts,
    display,
    integrator,
    dashboard,
    exporter,

    start,
    stop,
    reset,
    dispose
  };
}
