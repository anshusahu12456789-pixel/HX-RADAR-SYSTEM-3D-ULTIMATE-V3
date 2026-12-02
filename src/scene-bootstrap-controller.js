export function createSceneBootstrapController(options = {}) {
  const {
    getElement,
    sceneManager,
    animationController,
    factories = {},
    logEvent
  } = options;

  if (
    typeof getElement !== "function" ||
    !sceneManager ||
    !animationController
  ) {
    throw new Error(
      "Scene bootstrap dependencies are required"
    );
  }

  const sceneDefinitions = [
    {
      name: "earth",
      elementId: "earth-view"
    },
    {
      name: "satellite",
      elementId: "satellite-view"
    },
    {
      name: "aircraft",
      elementId: "fighter-view"
    },
    {
      name: "radar",
      elementId: "radar-view"
    }
  ];

  const unregisterFunctions = [];
  const resizeFunctions = [];

  let initialized = false;

  function report(message, type = "INFO") {
    if (typeof logEvent === "function") {
      logEvent(message, type);
    }
  }

  function initialize() {
    if (initialized) return true;

    const createdScenes = [];

    try {
      for (const definition of sceneDefinitions) {
        const factory = factories[definition.name];

        if (typeof factory !== "function") {
          report(
            `${definition.name} scene factory is unavailable`,
            "WARNING"
          );
          continue;
        }

        const element = getElement(definition.elementId);

        if (!element) {
          report(
            `${definition.elementId} element was not found`,
            "WARNING"
          );
          continue;
        }

        const scene = factory(element);

        if (!scene || typeof scene !== "object") {
          throw new Error(
            `Invalid scene returned by ${definition.name}`
          );
        }

        const unregister = sceneManager.register(
          definition.name,
          scene
        );

        unregisterFunctions.push(unregister);

        if (typeof scene.resize === "function") {
          resizeFunctions.push(scene.resize);
        }

        createdScenes.push(definition.name);

        report(`${definition.name} scene initialized`);
      }

      if (createdScenes.length === 0) {
        throw new Error(
          "No 3D scenes could be initialized"
        );
      }

      initialized = true;

      animationController.register(
        "scene-bootstrap",
        (deltaTime, currentTime) => {
          sceneManager.update(deltaTime, currentTime);
        }
      );

      report(
        `Initialized scenes: ${createdScenes.join(", ")}`
      );

      return true;
    } catch (error) {
      dispose();

      report(
        `Scene initialization failed: ${error.message}`,
        "ERROR"
      );

      return false;
    }
  }

  function resize() {
    for (const resizeScene of resizeFunctions) {
      try {
        resizeScene();
      } catch (error) {
        report(
          `Scene resize failed: ${error.message}`,
          "ERROR"
        );
      }
    }
  }

  function dispose() {
    for (const unregister of unregisterFunctions.reverse()) {
      try {
        unregister();
      } catch (error) {
        report(
          `Scene cleanup failed: ${error.message}`,
          "ERROR"
        );
      }
    }

    unregisterFunctions.length = 0;
    resizeFunctions.length = 0;
    initialized = false;
  }

  return {
    initialize,
    resize,
    dispose,

    get initialized() {
      return initialized;
    }
  };
  }
