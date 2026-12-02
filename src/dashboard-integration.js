export function createDashboardIntegration(options = {}) {
  const {
    getElement,
    state,
    eventBus,
    logEvent
  } = options;

  if (
    typeof getElement !== "function" ||
    !state ||
    !eventBus
  ) {
    throw new Error(
      "Dashboard integration dependencies are required"
    );
  }

  let unsubscribeState = null;
  const unsubscribeEvents = [];

  function setText(id, value) {
    const element = getElement(id);

    if (element) {
      element.textContent = String(value);
    }
  }

  function renderState(snapshot) {
    setText(
      "system-status",
      snapshot.application.status
    );

    setText(
      "connection-status",
      snapshot.connection.connected
        ? "CONNECTED"
        : "DISCONNECTED"
    );

    setText(
      "radar-distance",
      snapshot.radar.distance ?? "--"
    );

    setText(
      "radar-angle",
      snapshot.radar.angle ?? "--"
    );

    setText(
      "detection-count",
      snapshot.radar.detectionCount
    );

    setText(
      "observation-count",
      snapshot.radar.observationCount
    );

    setText(
      "display-mode",
      snapshot.display.mode
    );
  }

  function handleEvent(name, callback) {
    const unsubscribe = eventBus.on(name, callback);

    unsubscribeEvents.push(unsubscribe);
  }

  function initialize() {
    if (unsubscribeState) return;

    unsubscribeState = state.subscribe(renderState);

    renderState(state.getState());

    handleEvent("connection:connected", data => {
      state.update("connection", {
        connected: true,
        port: data?.port ?? null
      });

      if (typeof logEvent === "function") {
        logEvent("HC-05 connected");
      }
    });

    handleEvent("connection:disconnected", () => {
      state.update("connection", {
        connected: false,
        port: null
      });
    });

    handleEvent("radar:reading", reading => {
      state.update("radar", {
        distance: reading.distance,
        angle: reading.angle,
        observationCount:
          state.getState().radar.observationCount + 1
      });
    });

    handleEvent("radar:detection", () => {
      const current = state.getState().radar;

      state.update("radar", {
        detectionCount: current.detectionCount + 1
      });
    });

    handleEvent("display:mode-changed", mode => {
      state.update("display", { mode });
    });

    if (typeof logEvent === "function") {
      logEvent("Dashboard integration initialized");
    }
  }

  function dispose() {
    if (unsubscribeState) {
      unsubscribeState();
      unsubscribeState = null;
    }

    for (const unsubscribe of unsubscribeEvents) {
      unsubscribe();
    }

    unsubscribeEvents.length = 0;
  }

  return {
    initialize,
    renderState,
    dispose
  };
      }
