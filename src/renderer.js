import {
  initializeClock,
  createEventLogger
} from "./clock-system.js";

import {
  createApplicationState
} from "./application-state.js";

import {
  createApplicationEventBus
} from "./application-event-bus.js";

import {
  createApplicationLifecycle
} from "./application-lifecycle.js";

import {
  createApplicationErrorHandler
} from "./application-error-handler.js";

import {
  createApplicationConfig
} from "./application-config.js";


const getElement = id =>
  document.getElementById(id);


const logger = createEventLogger(getElement);
const state = createApplicationState();
const eventBus = createApplicationEventBus();
const config = createApplicationConfig();

const errorHandler = createApplicationErrorHandler({
  eventBus,
  logEvent: logger.logEvent
});

const lifecycle = createApplicationLifecycle({
  logEvent: logger.logEvent
});


function updateStatus(message) {
  const status = getElement("system-status");

  if (status) {
    status.textContent = message;
  }
}


function initializeDashboard() {
  logger.logEvent(
    "HX RADAR SYSTEM 3D ULTIMATE initializing"
  );

  updateStatus("INITIALIZING");

  lifecycle.register("Live clock", () => {
    const clock = initializeClock(getElement);

    return () => clock.stop();
  });

  lifecycle.register("Application state", () => {
    state.update("application", {
      started: true,
      status: "ONLINE"
    });

    return () => {
      state.update("application", {
        started: false,
        status: "OFFLINE"
      });
    };
  });

  lifecycle.register("Event system", () => {
    eventBus.emit("application:initialized", {
      name: config.get().application.name,
      timestamp: new Date().toISOString()
    });

    return () => {
      eventBus.emit("application:shutdown");
    };
  });

  eventBus.on("application:error", error => {
    logger.logEvent(
      error.message,
      "ERROR"
    );
  });

  eventBus.on("application:initialized", () => {
    logger.logEvent(
      "Application event system ready"
    );
  });

  lifecycle.start()
    .then(success => {
      if (success) {
        updateStatus("SYSTEM ONLINE");

        logger.logEvent(
          "Dashboard foundation initialized"
        );
      } else {
        updateStatus("INITIALIZATION ERROR");
      }
    })
    .catch(error => {
      errorHandler.report(
        error,
        "APPLICATION STARTUP"
      );

      updateStatus("SYSTEM ERROR");
    });
}


window.addEventListener("error", event => {
  errorHandler.report(
    event.error || event.message,
    "RENDERER"
  );
});

window.addEventListener("unhandledrejection", event => {
  errorHandler.report(
    event.reason,
    "ASYNC"
  );
});

window.addEventListener("beforeunload", () => {
  lifecycle.stop();
});


if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeDashboard,
    { once: true }
  );
} else {
  initializeDashboard();
}


window.hxRadarApp = {
  state,
  eventBus,
  config,
  logger,
  errorHandler,
  lifecycle
};
