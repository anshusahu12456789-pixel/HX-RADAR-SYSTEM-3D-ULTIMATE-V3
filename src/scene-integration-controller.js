export function createSceneIntegrationController(options = {}) {
  const {
    sceneManager,
    animationController,
    scenes = {},
    logEvent
  } = options;

  if (!sceneManager || !animationController) {
    throw new Error(
      "Scene manager and animation controller are required"
    );
  }

  const registeredScenes = new Map();
  let connected = false;

  function report(message, type = "INFO") {
    if (typeof logEvent === "function") {
      logEvent(message, type);
    }
  }

  function registerScene(name, scene) {
    if (!name || !scene) {
      throw new Error(
        "A scene name and scene object are required"
      );
    }

    if (registeredScenes.has(name)) {
      throw new Error(
        `Scene already integrated: ${name}`
      );
    }

    const unregister = sceneManager.register(name, scene);

    registeredScenes.set(name, unregister);

    report(`${name} scene registered`);

    return true;
  }

  function registerAll() {
    for (const [name, scene] of Object.entries(scenes)) {
      if (scene) {
        registerScene(name, scene);
      }
    }

    connected = true;

    report("3D scene systems integrated");
  }

  function update(deltaTime, currentTime) {
    if (!connected) return;

    sceneManager.update(deltaTime, currentTime);
  }

  function resize() {
    if (!connected) return;

    sceneManager.resize();
  }

  function getScene(name) {
    return sceneManager.get(name);
  }

  function getRegisteredScenes() {
    return [...registeredScenes.keys()];
  }

  function dispose() {
    for (const unregister of registeredScenes.values()) {
      unregister();
    }

    registeredScenes.clear();
    connected = false;

    report("3D scene integration disposed");
  }

  return {
    registerScene,
    registerAll,
    update,
    resize,
    getScene,
    getRegisteredScenes,
    dispose,

    get connected() {
      return connected;
    }
  };
}
