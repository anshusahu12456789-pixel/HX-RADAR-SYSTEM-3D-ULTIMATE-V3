export function createSceneManager() {
  const scenes = new Map();

  function register(name, sceneSystem) {
    if (!name || !sceneSystem) {
      throw new Error(
        "Scene name and scene system are required"
      );
    }

    if (scenes.has(name)) {
      throw new Error(
        `Scene already registered: ${name}`
      );
    }

    scenes.set(name, sceneSystem);

    return () => {
      const scene = scenes.get(name);

      if (scene && typeof scene.dispose === "function") {
        scene.dispose();
      }

      scenes.delete(name);
    };
  }

  function get(name) {
    return scenes.get(name) || null;
  }

  function update(deltaTime, currentTime) {
    for (const scene of scenes.values()) {
      if (typeof scene.update === "function") {
        scene.update(deltaTime, currentTime);
      }
    }
  }

  function resize() {
    for (const scene of scenes.values()) {
      if (typeof scene.resize === "function") {
        scene.resize();
      }
    }
  }

  function disposeAll() {
    for (const scene of scenes.values()) {
      if (typeof scene.dispose === "function") {
        scene.dispose();
      }
    }

    scenes.clear();
  }

  return {
    register,
    get,
    update,
    resize,
    disposeAll,

    get names() {
      return [...scenes.keys()];
    }
  };
}
