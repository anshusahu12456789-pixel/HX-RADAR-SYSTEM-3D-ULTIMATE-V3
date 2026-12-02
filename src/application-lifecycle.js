export function createApplicationLifecycle(options = {}) {
  const {
    logEvent
  } = options;

  const systems = [];
  const cleanupFunctions = [];

  let state = "STOPPED";

  function report(message, type = "INFO") {
    if (typeof logEvent === "function") {
      logEvent(message, type);
    }
  }

  function register(name, initialize) {
    if (state !== "STOPPED") {
      throw new Error(
        "Systems can only be registered before startup"
      );
    }

    if (
      typeof name !== "string" ||
      typeof initialize !== "function"
    ) {
      throw new TypeError(
        "A system name and initializer are required"
      );
    }

    systems.push({
      name,
      initialize
    });
  }

  async function start() {
    if (state === "RUNNING") return true;

    if (state === "STARTING" || state === "STOPPING") {
      return false;
    }

    state = "STARTING";

    report("Application initialization started");

    try {
      for (const system of systems) {
        report(`Initializing ${system.name}`);

        const cleanup = await system.initialize();

        if (typeof cleanup === "function") {
          cleanupFunctions.push(cleanup);
        }
      }

      state = "RUNNING";

      report("All application systems initialized");

      return true;
    } catch (error) {
      report(
        `Initialization failed: ${error.message}`,
        "ERROR"
      );

      await stop();

      return false;
    }
  }

  async function stop() {
    if (state === "STOPPED") return;

    state = "STOPPING";

    for (const cleanup of cleanupFunctions.reverse()) {
      try {
        await cleanup();
      } catch (error) {
        report(
          `Cleanup failed: ${error.message}`,
          "ERROR"
        );
      }
    }

    cleanupFunctions.length = 0;

    state = "STOPPED";

    report("Application shutdown completed");
  }

  return {
    register,
    start,
    stop,

    get state() {
      return state;
    },

    get registeredSystems() {
      return systems.map(system => system.name);
    }
  };
          }
