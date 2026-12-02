export function createApplicationIntegration(options = {}) {
  const {
    sceneIntegration,
    radarSystem,
    hardwareIntegration,
    telemetryPipeline,
    animationController,
    logEvent
  } = options;

  const required = {
    sceneIntegration,
    radarSystem,
    hardwareIntegration,
    telemetryPipeline,
    animationController
  };

  for (const [name, system] of Object.entries(required)) {
    if (!system) {
      throw new Error(
        `${name} is required for application integration`
      );
    }
  }

  let started = false;
  let disposed = false;

  function report(message, type = "INFO") {
    if (typeof logEvent === "function") {
      logEvent(message, type);
    }
  }

  function start() {
    if (disposed) {
      throw new Error(
        "Application integration has been disposed"
      );
    }

    if (started) return;

    sceneIntegration.registerAll();

    animationController.register(
      "integrated-scenes",
      (deltaTime, currentTime) => {
        sceneIntegration.update(deltaTime, currentTime);
      }
    );

    radarSystem.start();

    animationController.start();

    started = true;

    report("HX RADAR SYSTEM 3D integration started");
  }

  function handleTelemetry(rawLine) {
    if (!started || disposed) {
      return {
        accepted: false,
        reason: "Application is not running"
      };
    }

    return telemetryPipeline.handleLine(rawLine);
  }

  function resize() {
    if (!started || disposed) return;

    sceneIntegration.resize();
  }

  async function shutdown() {
    if (disposed) return;

    try {
      await hardwareIntegration.disconnect();
    } catch (error) {
      report(error.message, "ERROR");
    }

    radarSystem.stop();

    animationController.stop();
    animationController.clear();

    sceneIntegration.dispose();
    radarSystem.dispose();

    started = false;
    disposed = true;

    report("HX RADAR SYSTEM 3D integration stopped");
  }

  return {
    start,
    handleTelemetry,
    resize,
    shutdown,

    get started() {
      return started;
    },

    get disposed() {
      return disposed;
    }
  };
}
